import * as JsSIP from "jssip"
import type { RTCSession } from "jssip/lib/RTCSession"
import type { RTCSessionEvent } from "jssip/lib/UA"
import type { CallsSipConfig } from "@shared/ipc/schemas/calls.schema"

export type WebphoneStatus =
  | "idle"
  | "connecting"
  | "registered"
  | "ringing"
  | "active"
  | "ended"
  | "failed"

export interface WebphoneState {
  status: WebphoneStatus
  muted: boolean
  error?: string | undefined
}

type Listener = (state: WebphoneState) => void

let ua: JsSIP.UA | null = null
let session: RTCSession | null = null
let remoteAudio: HTMLAudioElement | null = null
let listeners: Listener[] = []
let state: WebphoneState = { status: "idle", muted: false }

const REGISTER_TIMEOUT_MS = 8000

function setState(patch: Partial<WebphoneState>): void {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener(state))
}

function getRemoteAudioElement(): HTMLAudioElement {
  if (!remoteAudio) {
    remoteAudio = document.createElement("audio")
    remoteAudio.autoplay = true
    document.body.appendChild(remoteAudio)
  }
  return remoteAudio
}

function attachRemoteStream(rtcSession: RTCSession): void {
  const pc = rtcSession.connection
  if (!pc) {
    return
  }
  const remoteStream = new MediaStream()
  pc.getReceivers().forEach((receiver) => {
    if (receiver.track) {
      remoteStream.addTrack(receiver.track)
    }
  })
  pc.addEventListener("track", (event) => {
    remoteStream.addTrack(event.track)
  })
  getRemoteAudioElement().srcObject = remoteStream
}

function bindSessionEvents(rtcSession: RTCSession): void {
  rtcSession.on("peerconnection", () => attachRemoteStream(rtcSession))
  rtcSession.on("confirmed", () => setState({ status: "active" }))
  rtcSession.on("ended", () => {
    session = null
    setState({ status: "ended", muted: false })
  })
  rtcSession.on("failed", (event) => {
    session = null
    setState({ status: "failed", muted: false, error: String(event.cause) })
  })
}

function handleIncomingSession(event: RTCSessionEvent): void {
  if (event.originator !== "remote") {
    return
  }
  session = event.session
  bindSessionEvents(session)
  setState({ status: "ringing" })
  session.answer({ mediaConstraints: { audio: true, video: false } })
}

export const webphoneClient = {
  subscribe(listener: Listener): () => void {
    listeners.push(listener)
    listener(state)
    return () => {
      listeners = listeners.filter((current) => current !== listener)
    }
  },

  connect(config: CallsSipConfig): Promise<void> {
    if (ua?.isRegistered()) {
      return Promise.resolve()
    }

    return new Promise((resolve, reject) => {
      setState({ status: "connecting", error: undefined })

      const socket = new JsSIP.WebSocketInterface(`wss://${config.domain}:6443`)
      const newUa = new JsSIP.UA({
        uri: `sip:${config.extension}@${config.domain}`,
        password: config.password,
        sockets: [socket],
        register: true,
      })

      const timeout = setTimeout(() => {
        newUa.stop()
        reject(new Error("Tempo esgotado ao registrar o softphone."))
      }, REGISTER_TIMEOUT_MS)

      newUa.on("registered", () => {
        clearTimeout(timeout)
        setState({ status: "registered" })
        resolve()
      })
      newUa.on("registrationFailed", (event) => {
        clearTimeout(timeout)
        const message = `Falha ao registrar o softphone: ${String(event.cause)}`
        setState({ status: "failed", error: message })
        reject(new Error(message))
      })
      newUa.on("newRTCSession", handleIncomingSession)

      ua = newUa
      newUa.start()
    })
  },

  hangup(): void {
    session?.terminate()
    session = null
  },

  toggleMute(): void {
    if (!session) {
      return
    }
    if (state.muted) {
      session.unmute({ audio: true })
      setState({ muted: false })
    } else {
      session.mute({ audio: true })
      setState({ muted: true })
    }
  },

  disconnect(): void {
    session?.terminate()
    session = null
    ua?.stop()
    ua = null
    remoteAudio?.remove()
    remoteAudio = null
    setState({ status: "idle", muted: false, error: undefined })
  },
}
