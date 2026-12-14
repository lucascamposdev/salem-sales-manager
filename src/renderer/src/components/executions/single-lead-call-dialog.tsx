import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { AnimatePresence, motion } from "motion/react"
import {
  FiChevronRight,
  FiExternalLink,
  FiFileText,
  FiMic,
  FiMicOff,
  FiPhone,
  FiPhoneOff,
  FiPlus,
  FiX
} from "react-icons/fi"
import { PiCheckFatFill } from "react-icons/pi"
import { FaWhatsapp } from "react-icons/fa"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogOverlay,
  DialogTitle
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { renderWhatsappTemplate } from "@/lib/whatsapp-template"
import { TemperatureControl } from "@/components/home/temperature-control"
import { StageMoveControl } from "@/components/home/stage-move-control"
import { TagBadge } from "@/components/home/tag-badge"
import {
  NoteEditorDialog,
  type NoteDraftSave
} from "@/components/home/note-editor-dialog"
import { ExecutionDots } from "@/components/executions/execution-dots"
import { webphoneClient, type WebphoneState } from "@/lib/webphone-client"
import {
  LEAD_TEMPERATURE_OPTIONS,
  type LeadTemperatureOption
} from "@shared/ipc/schemas/leads.schema"
import type {
  ExecutionPeriod,
  ExecutionQueueLead
} from "@shared/ipc/schemas/executions.schema"
import type {
  NoteContentBlock,
  NoteSummary
} from "@shared/ipc/schemas/notes.schema"
import type { StageLead, StageLeadTag } from "@shared/ipc/schemas/stage.schema"
import type { StageMoveStep } from "@shared/ipc/schemas/lead-stage-move.schema"
import type { WhatsappTemplate } from "@shared/ipc/schemas/whatsapp-templates.schema"

export interface SingleLeadCallDialogProps {
  lead: ExecutionQueueLead | null
  period: ExecutionPeriod
  onLeadSaved: (leadId: number) => void
  onOpenChange: (open: boolean) => void
}

type CallPhase =
  | "idle"
  | "connecting"
  | "starting"
  | "ringing"
  | "active"
  | "ended"

const ENDED_MESSAGE_MS = 2000
const MAX_CALL_ATTEMPTS = 3

interface DraftNoteEdit {
  title: string
  content: NoteContentBlock[]
}

interface DraftNewNote {
  tempId: string
  title: string
  content: NoteContentBlock[]
}

interface DisplayNoteRow {
  key: string
  id: string
  title: string
  createdAt: string
}

function formatElapsed(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

interface TagMultiSelectControlProps {
  tags: StageLeadTag[]
  onConfirm: (tags: StageLeadTag[]) => void
}

function TagMultiSelectControl({
  tags,
  onConfirm
}: TagMultiSelectControlProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [allTags, setAllTags] = useState<StageLeadTag[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (!open) {
      return
    }
    setSelectedIds(new Set(tags.map((tag) => tag.id)))
    setLoading(true)
    window.api.tags
      .list()
      .then(setAllTags)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : "Erro ao carregar as tags."
        )
      })
      .finally(() => setLoading(false))
  }, [open, tags])

  function toggle(tagId: number): void {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(tagId)) {
        next.delete(tagId)
      } else {
        next.add(tagId)
      }
      return next
    })
  }

  function handleConfirm(): void {
    onConfirm(allTags.filter((tag) => selectedIds.has(tag.id)))
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Selecionar tags"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm border border-input text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <FiPlus className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-68 flex-col gap-2 p-2">
        <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-4">
              <Spinner className="size-4 text-muted-foreground" />
            </div>
          ) : allTags.length === 0 ? (
            <span className="px-2 py-1 text-xs text-muted-foreground">
              Nenhuma tag cadastrada.
            </span>
          ) : (
            allTags.map((tag) => (
              <label
                key={tag.id}
                className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-0.5 hover:bg-accent"
              >
                <CheckboxPrimitive.Root
                  checked={selectedIds.has(tag.id)}
                  onCheckedChange={() => toggle(tag.id)}
                  className="flex size-4 shrink-0 items-center justify-center rounded-sm border border-input outline-none transition-colors data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CheckboxPrimitive.Indicator className="flex items-center justify-center">
                    <PiCheckFatFill className="size-3" />
                  </CheckboxPrimitive.Indicator>
                </CheckboxPrimitive.Root>
                <TagBadge
                  title={tag.title}
                  color={tag.color}
                  className="w-52 justify-start"
                />
              </label>
            ))
          )}
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedIds(new Set())}
          >
            Limpar
          </Button>
          <Button size="sm" onClick={handleConfirm}>
            Confirmar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

interface LeadCallContentProps {
  lead: ExecutionQueueLead
  period: ExecutionPeriod
  onSaved: (leadId: number) => void
}

function LeadCallContent({
  lead,
  period,
  onSaved
}: LeadCallContentProps): React.JSX.Element {
  const [fullLead, setFullLead] = useState<StageLead | null>(null)
  const [notes, setNotes] = useState<NoteSummary[]>([])
  const [notesLoading, setNotesLoading] = useState(true)
  const [phase, setPhase] = useState<CallPhase>("idle")
  const [webphoneState, setWebphoneState] = useState<WebphoneState | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [completedAttempts, setCompletedAttempts] = useState(0)
  const [autoStartCalls, setAutoStartCalls] = useState(false)
  const [callSequenceStopped, setCallSequenceStopped] = useState(false)
  const externalVoipIdRef = useRef<string | null>(null)
  const countedThisAttemptRef = useRef(false)
  const autoStartedRef = useRef(false)

  const [detailsOpen, setDetailsOpen] = useState(false)

  const [draftTags, setDraftTags] = useState<StageLeadTag[]>([])
  const [draftTemperature, setDraftTemperature] =
    useState<LeadTemperatureOption | null>(null)
  const [draftStageMoveSteps, setDraftStageMoveSteps] = useState<
    StageMoveStep[] | null
  >(null)

  const [draftNoteEdits, setDraftNoteEdits] = useState<
    Map<string, DraftNoteEdit>
  >(new Map())
  const [draftNewNotes, setDraftNewNotes] = useState<DraftNewNote[]>([])
  const [noteEditorOpen, setNoteEditorOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<NoteSummary | null>(null)
  const [editingDraftContent, setEditingDraftContent] = useState<
    { title: string; content: NoteContentBlock[] } | undefined
  >(undefined)

  const [templates, setTemplates] = useState<WhatsappTemplate[]>([])
  const [messageTemplate, setMessageTemplate] = useState("")
  const [messageText, setMessageText] = useState("")
  const [whatsappToken, setWhatsappToken] = useState("")
  const [whatsappInstanceId, setWhatsappInstanceId] = useState("")
  const [alwaysSendWhatsappMessage, setAlwaysSendWhatsappMessage] =
    useState(true)
  const [confirmNoMessageOpen, setConfirmNoMessageOpen] = useState(false)
  const hasWhatsappToken =
    whatsappToken.trim().length > 0 && whatsappInstanceId.trim().length > 0

  const [savingExecution, setSavingExecution] = useState(false)

  useEffect(() => {
    window.api.stage
      .getLead({ leadId: lead.id })
      .then(setFullLead)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : "Erro ao carregar o lead."
        )
      })
    window.api.settings
      .get()
      .then((settings) => {
        setAutoStartCalls(settings.autoStartCalls)
        setWhatsappToken(settings.whatsappToken)
        setWhatsappInstanceId(settings.whatsappInstanceId)
        setAlwaysSendWhatsappMessage(settings.whatsappAlwaysSendMessage)
      })
      .catch(() => {
        // Não crítico — se não carregar, a ligação automática simplesmente fica desligada.
      })
    window.api.whatsappTemplates
      .list()
      .then(setTemplates)
      .catch(() => {
        // Não crítico — sem templates carregados, o Select fica só vazio.
      })
  }, [lead.id])

  useEffect(() => {
    if (!fullLead) {
      return
    }
    setDraftTags(fullLead.tags)
    setDraftTemperature(
      LEAD_TEMPERATURE_OPTIONS.find(
        (option) => option.title === fullLead.temperatureTitle
      ) ?? null
    )
  }, [fullLead?.id])

  useEffect(() => {
    if (!fullLead) {
      return
    }
    setNotesLoading(true)
    window.api.notes
      .list({ leadId: fullLead.id, leadExternalId: fullLead.externalId })
      .then(setNotes)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar as anotações."
        )
      })
      .finally(() => setNotesLoading(false))
  }, [fullLead?.id, fullLead?.externalId])

  useEffect(() => {
    return webphoneClient.subscribe((nextState) => {
      setWebphoneState(nextState)
      if (nextState.status === "ringing") {
        setPhase("ringing")
      } else if (nextState.status === "active") {
        setPhase("active")
      } else if (nextState.status === "ended") {
        setPhase("ended")
        if (!countedThisAttemptRef.current) {
          countedThisAttemptRef.current = true
          setCompletedAttempts((current) =>
            Math.min(current + 1, MAX_CALL_ATTEMPTS)
          )
        }
      } else if (nextState.status === "failed") {
        toast.error(nextState.error ?? "Falha na ligação.")
        setPhase("idle")
      }
    })
  }, [])

  useEffect(() => {
    if (phase !== "active") {
      return
    }
    setElapsedSeconds(0)
    const interval = setInterval(() => {
      setElapsedSeconds((current) => current + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [phase])

  useEffect(() => {
    if (phase !== "ended") {
      return
    }
    const timeout = setTimeout(() => {
      const finished = completedAttempts >= MAX_CALL_ATTEMPTS
      if (autoStartCalls && !callSequenceStopped && !finished) {
        void startCall()
        return
      }
      setPhase("idle")
      if (finished) {
        setDetailsOpen(true)
      }
    }, ENDED_MESSAGE_MS)
    return () => clearTimeout(timeout)
  }, [phase, completedAttempts, autoStartCalls, callSequenceStopped])

  useEffect(() => {
    if (!fullLead || !autoStartCalls || autoStartedRef.current) {
      return
    }
    if (phase !== "idle" || completedAttempts > 0) {
      return
    }
    autoStartedRef.current = true
    void startCall()
  }, [fullLead, autoStartCalls, phase, completedAttempts])

  useEffect(() => {
    return () => {
      webphoneClient.hangup()
      const externalVoipId = externalVoipIdRef.current
      if (externalVoipId) {
        window.api.calls.hangup({ externalVoipId }).catch(() => {})
      }
      webphoneClient.disconnect()
    }
  }, [])

  function endCall(): void {
    webphoneClient.hangup()
    const externalVoipId = externalVoipIdRef.current
    if (externalVoipId) {
      window.api.calls.hangup({ externalVoipId }).catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao encerrar a ligação no CRM."
        )
      })
    }
    setPhase("ended")
  }

  function finishLeadExecution(): void {
    if (!fullLead) {
      return
    }
    const leadId = fullLead.id

    if (
      phase === "connecting" ||
      phase === "starting" ||
      phase === "ringing" ||
      phase === "active"
    ) {
      endCall()
    }
    webphoneClient.disconnect()
    externalVoipIdRef.current = null
    setPhase("idle")

    window.api.executions
      .setExecutions({ period, leadId, executions: 1 })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao marcar o lead como executado."
        )
      })
      .finally(() => {
        onSaved(leadId)
      })
  }

  function finishCallSequence(): void {
    setCallSequenceStopped(true)
    if (
      phase === "connecting" ||
      phase === "starting" ||
      phase === "ringing" ||
      phase === "active"
    ) {
      endCall()
    }
    setDetailsOpen(true)
  }

  async function startCall(): Promise<void> {
    if (!fullLead?.number) {
      toast.error("Este lead não tem telefone cadastrado.")
      return
    }
    const phone = fullLead.number.replace(/\D/g, "")
    countedThisAttemptRef.current = false
    setPhase("connecting")
    try {
      const sipConfig = await window.api.calls.getSipConfig()
      await webphoneClient.connect(sipConfig)
      setPhase("starting")
      const result = await window.api.calls.start({
        phone,
        leadExternalId: fullLead.externalId
      })
      externalVoipIdRef.current = result.externalVoipId
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Erro ao iniciar a ligação."
      toast.error(message)
      setPhase("idle")
    }
  }

  function handleSelectTemplate(value: string): void {
    setMessageTemplate(value)
    const template = templates.find((item) => String(item.id) === value)
    if (template && fullLead) {
      setMessageText(
        renderWhatsappTemplate(template.content, {
          company: fullLead.company,
          name: fullLead.name
        })
      )
    }
  }

  function handleOpenDetails(): void {
    if (!fullLead) {
      return
    }
    window.api.leads
      .openInChrome({ leadExternalId: fullLead.externalId })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao abrir a página do lead."
        )
      })
    setDetailsOpen(true)
  }

  function openNoteForCreate(): void {
    setEditingNote(null)
    setEditingDraftContent(undefined)
    setNoteEditorOpen(true)
  }

  function openNoteForEdit(row: DisplayNoteRow): void {
    const draftNew = draftNewNotes.find((draft) => draft.tempId === row.id)
    if (draftNew) {
      setEditingNote({
        id: draftNew.tempId,
        title: draftNew.title,
        createdByName: null,
        createdAt: row.createdAt,
        updatedAt: row.createdAt
      })
      setEditingDraftContent({
        title: draftNew.title,
        content: draftNew.content
      })
      setNoteEditorOpen(true)
      return
    }

    const original = notes.find((note) => note.id === row.id)
    if (!original) {
      return
    }
    setEditingNote(original)
    setEditingDraftContent(draftNoteEdits.get(row.id))
    setNoteEditorOpen(true)
  }

  function handleSaveNoteDraft({
    noteId,
    title,
    content
  }: NoteDraftSave): void {
    if (noteId === null) {
      const tempId = `draft-${Math.random().toString(36).slice(2, 10)}`
      setDraftNewNotes((current) => [...current, { tempId, title, content }])
      return
    }

    const isDraftNew = draftNewNotes.some((draft) => draft.tempId === noteId)
    if (isDraftNew) {
      setDraftNewNotes((current) =>
        current.map((draft) =>
          draft.tempId === noteId ? { ...draft, title, content } : draft
        )
      )
      return
    }

    setDraftNoteEdits((current) => {
      const next = new Map(current)
      next.set(noteId, { title, content })
      return next
    })
  }

  function handleSaveExecution(): void {
    if (
      hasWhatsappToken &&
      alwaysSendWhatsappMessage &&
      messageText.trim().length === 0
    ) {
      setConfirmNoMessageOpen(true)
      return
    }
    proceedSaveExecution()
  }

  function proceedSaveExecution(): void {
    if (!fullLead) {
      return
    }

    const originalTags = fullLead.tags
    const tagsToAdd = draftTags
      .filter((tag) => !originalTags.some((original) => original.id === tag.id))
      .map(({ id, title }) => ({ id, title }))
    const tagsToRemove = originalTags
      .filter((original) => !draftTags.some((tag) => tag.id === original.id))
      .map(({ id, title }) => ({ id, title }))

    const originalTemperatureCode =
      LEAD_TEMPERATURE_OPTIONS.find(
        (option) => option.title === fullLead.temperatureTitle
      )?.code ?? null
    const draftTemperatureCode = draftTemperature?.code ?? null
    const temperatureChanged = draftTemperatureCode !== originalTemperatureCode

    const notesToCreate = draftNewNotes.map(({ title, content }) => ({
      title,
      content
    }))
    const notesToUpdate = [...draftNoteEdits.entries()].map(
      ([noteId, { title, content }]) => ({
        noteId,
        title,
        content
      })
    )

    const stageMoveSteps = draftStageMoveSteps ?? []

    const trimmedMessage = messageText.trim()
    const whatsappMessage =
      hasWhatsappToken && trimmedMessage.length > 0
        ? { phone: fullLead.number ?? "", message: trimmedMessage }
        : null

    const hasChanges =
      tagsToAdd.length > 0 ||
      tagsToRemove.length > 0 ||
      temperatureChanged ||
      notesToCreate.length > 0 ||
      notesToUpdate.length > 0 ||
      stageMoveSteps.length > 0 ||
      whatsappMessage !== null

    if (!hasChanges) {
      finishLeadExecution()
      return
    }

    setSavingExecution(true)
    window.api.executions
      .saveLeadExecution({
        leadId: fullLead.id,
        leadExternalId: fullLead.externalId,
        payload: {
          tagsToAdd,
          tagsToRemove,
          temperature: temperatureChanged ? draftTemperatureCode : null,
          notesToCreate,
          notesToUpdate,
          stageMoveSteps,
          whatsappMessage
        }
      })
      .then(() => {
        toast.success("Alterações enviadas para a fila de execução.")
        finishLeadExecution()
      })
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao salvar a execução do lead."
        )
      })
      .finally(() => setSavingExecution(false))
  }

  const displayNotes: DisplayNoteRow[] = [
    ...notes.map((note) => ({
      key: note.id,
      id: note.id,
      title: draftNoteEdits.get(note.id)?.title ?? note.title,
      createdAt: note.createdAt
    })),
    ...draftNewNotes.map((draft) => ({
      key: draft.tempId,
      id: draft.tempId,
      title: draft.title,
      createdAt: new Date().toISOString()
    }))
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <>
      <div className="flex h-[23rem] w-[23rem] max-h-[85vh] shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-lg">
        <div className="flex items-center gap-2 border-b border-border p-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="truncate text-base text-foreground">
              {fullLead?.company ?? lead.company}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {fullLead?.name ?? lead.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {fullLead?.number ?? "-"}
            </p>
          </div>
          {phase === "active" && (
            <div className="flex items-center gap-1">
              <span className="size-2 shrink-0 rounded-full bg-green-500" />
              <span className="text-xs text-muted-foreground">
                {formatElapsed(elapsedSeconds)}
              </span>
            </div>
          )}
          <DialogPrimitive.Close
            aria-label="Fechar"
            className="rounded-xs p-1 text-muted-foreground opacity-70 transition-opacity hover:opacity-100"
          >
            <FiX className="size-4" />
          </DialogPrimitive.Close>
        </div>

        <div className="relative flex flex-1 flex-col items-center justify-center gap-4 p-6">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Acessar Lead no CRM"
                onClick={handleOpenDetails}
                className="absolute top-3 right-3 rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <FiExternalLink className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Acessar Lead no CRM</TooltipContent>
          </Tooltip>

          {phase === "idle" && (
            <button
              type="button"
              aria-label="Ligar"
              onClick={() => void startCall()}
              className="flex size-14 items-center justify-center rounded-full bg-green-600 text-foreground transition-colors hover:bg-green-600/90 cursor-pointer"
            >
              <FiPhone className="size-5" />
            </button>
          )}
          {(phase === "connecting" || phase === "starting") && (
            <span className="text-sm text-muted-foreground">
              {phase === "connecting" ? "Conectando..." : "Chamando..."}
            </span>
          )}
          {phase === "ringing" && (
            <span className="text-sm text-muted-foreground">Chamando...</span>
          )}
          {phase === "active" && (
            <div className="flex items-center justify-center gap-6">
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Desligar"
                  onClick={endCall}
                  className="flex size-11 items-center justify-center rounded-full bg-red-600 text-white transition-colors hover:bg-red-700"
                >
                  <FiPhoneOff className="size-4" />
                </button>
                <span className="text-xs text-muted-foreground">Desligar</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Mutar"
                  aria-pressed={webphoneState?.muted ?? false}
                  onClick={() => webphoneClient.toggleMute()}
                  className="flex size-11 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-accent"
                >
                  {webphoneState?.muted ? (
                    <FiMicOff className="size-4" />
                  ) : (
                    <FiMic className="size-4" />
                  )}
                </button>
                <span className="text-xs text-muted-foreground">Mutar</span>
              </div>
            </div>
          )}
          {phase === "ended" && (
            <span className="text-sm text-muted-foreground">
              Chamada encerrada.
            </span>
          )}
        </div>

        <div className="flex flex-col items-center justify-center gap-2 border-t border-border p-3">
          <div className="flex flex-col items-center gap-2">
            <ExecutionDots
              executions={completedAttempts}
              max={MAX_CALL_ATTEMPTS}
              className="pt-2"
            />
            <button
              type="button"
              aria-label="Ver lead"
              onClick={() => setDetailsOpen(true)}
              className="flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <FiChevronRight className="size-4" />
            </button>
          </div>
          {autoStartCalls &&
            completedAttempts > 0 &&
            completedAttempts < MAX_CALL_ATTEMPTS && (
              <Button variant="outline" size="sm" onClick={finishCallSequence}>
                Finalizar Ligações
              </Button>
            )}
        </div>
      </div>

      <AnimatePresence>
        {detailsOpen && fullLead && (
          <motion.div
            key="details"
            layout
            initial={{ opacity: 0, x: -32, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -32, scale: 0.95 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[35rem] w-[35rem] max-h-[85vh] shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card p-4 text-card-foreground shadow-lg"
          >
            <Tabs
              defaultValue="details"
              className="flex flex-1 flex-col gap-3 overflow-hidden"
            >
              <TabsList className="w-fit">
                <TabsTrigger value="details">Principal</TabsTrigger>
                <TabsTrigger value="whatsapp">Whatsapp</TabsTrigger>
              </TabsList>

              <TabsContent
                value="details"
                className="flex flex-1 flex-col gap-5 overflow-y-auto"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Tags</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {draftTags.map((tag) => (
                      <TagBadge
                        key={tag.id}
                        title={tag.title}
                        color={tag.color}
                      />
                    ))}
                    <TagMultiSelectControl
                      tags={draftTags}
                      onConfirm={setDraftTags}
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xs text-muted-foreground">Etapa</span>
                  <StageMoveControl
                    currentStageTitle={fullLead.stageTitle}
                    displayStageTitle={
                      draftStageMoveSteps && draftStageMoveSteps.length > 0
                        ? draftStageMoveSteps[draftStageMoveSteps.length - 1]!
                            .targetStageTitle
                        : fullLead.stageTitle
                    }
                    onPlanReady={setDraftStageMoveSteps}
                  />
                </div>

                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xs text-muted-foreground">
                    Temperatura
                  </span>
                  <TemperatureControl
                    currentTitle={draftTemperature?.title ?? null}
                    onSelect={setDraftTemperature}
                  />
                </div>

                <div className="flex flex-1 flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className="shrink-0 text-base font-semibold text-foreground">
                      Notas
                    </h3>
                    <div className="ml-auto">
                      <Button size="sm" onClick={openNoteForCreate} variant="outline">
                        <FiPlus className="size-3.5" />
                        Adicionar Nota
                      </Button>
                    </div>
                  </div>

                  <div className="w-full h-38 overflow-y-scroll rounded-md border border-border">
                    <table className="w-full table-fixed border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/40">
                          <th className="px-3 py-2 text-left text-sm font-semibold text-foreground">
                            Nome
                          </th>
                          <th className="w-32 px-3 py-2 text-left text-sm font-semibold text-foreground">
                            Data de criação
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {notesLoading ? (
                          <tr>
                            <td
                              colSpan={2}
                              className="px-3 py-8 text-center text-sm text-muted-foreground"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Spinner className="size-4" />
                                Buscando anotações no CRM...
                              </span>
                            </td>
                          </tr>
                        ) : displayNotes.length === 0 ? (
                          <tr>
                            <td
                              colSpan={2}
                              className="px-3 py-6 text-center text-sm text-muted-foreground"
                            >
                              Nenhuma anotação ainda.
                            </td>
                          </tr>
                        ) : (
                          displayNotes.map((row) => (
                            <tr
                              key={row.key}
                              onClick={() => openNoteForEdit(row)}
                              className="cursor-pointer border-b border-border/60 last:border-b-0 hover:bg-accent"
                            >
                              <td className="truncate px-3 py-2.5">
                                <span className="flex min-w-0 items-center gap-2">
                                  <FiFileText className="size-3.5 shrink-0 text-muted-foreground" />
                                  <span className="truncate">{row.title}</span>
                                </span>
                              </td>
                              <td className="truncate px-3 py-2.5 text-muted-foreground">
                                {new Date(row.createdAt).toLocaleString(
                                  "pt-BR"
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabsContent>

              <TabsContent
                value="whatsapp"
                className="flex flex-1 flex-col overflow-y-auto"
              >
                {hasWhatsappToken ? (
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex gap-3">
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-xs text-muted-foreground">
                          Mensagem Whatsapp
                        </span>
                        <Select
                          value={messageTemplate}
                          onValueChange={handleSelectTemplate}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um template (opcional)" />
                          </SelectTrigger>
                          <SelectContent>
                            {templates.map((template) => (
                              <SelectItem
                                key={template.id}
                                value={String(template.id)}
                              >
                                {template.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Textarea
                      value={messageText}
                      onChange={(event) => {
                        setMessageText(event.target.value)
                        setMessageTemplate("")
                      }}
                      placeholder="Digite a mensagem..."
                      className="min-h-24 flex-1 text-muted-foreground"
                    />
                  </div>
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                    <FaWhatsapp className="size-12 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Configure a conexão do Whatsapp
                    </span>
                  </div>
                )}
              </TabsContent>
            </Tabs>

            <div className="flex justify-end pt-3">
              <Button
                onClick={handleSaveExecution}
                disabled={savingExecution}
                variant="execute"
              >
                <PiCheckFatFill />
                {savingExecution ? (
                  <Spinner className="size-4" />
                ) : (
                  "Executar"
                )}
              </Button>
            </div>

            <NoteEditorDialog
              open={noteEditorOpen}
              onOpenChange={setNoteEditorOpen}
              leadId={fullLead.id}
              leadExternalId={fullLead.externalId}
              note={editingNote}
              draftContent={editingDraftContent}
              onSaveDraft={handleSaveNoteDraft}
            />

            <Dialog
              open={confirmNoMessageOpen}
              onOpenChange={setConfirmNoMessageOpen}
            >
              <DialogContent showClose={false}>
                <DialogHeader>
                  <DialogTitle>Executar sem mensagem?</DialogTitle>
                </DialogHeader>
                <DialogBody className="flex flex-col gap-4">
                  <p className="text-sm text-muted-foreground">
                    Nenhuma mensagem escrita para o lead, deseja continuar?
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setConfirmNoMessageOpen(false)}
                    >
                      Não
                    </Button>
                    <Button
                      onClick={() => {
                        setConfirmNoMessageOpen(false)
                        proceedSaveExecution()
                      }}
                    >
                      Sim
                    </Button>
                  </div>
                </DialogBody>
              </DialogContent>
            </Dialog>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export function SingleLeadCallDialog({
  lead,
  period,
  onLeadSaved,
  onOpenChange
}: SingleLeadCallDialogProps): React.JSX.Element {
  return (
    <Dialog
      open={lead !== null}
      onOpenChange={(open) => !open && onOpenChange(false)}
    >
      {lead && (
        <DialogPrimitive.Portal>
          <DialogOverlay />
          <DialogPrimitive.Content
            className={cn(
              "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
              "duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out",
              "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={lead.id}
                layout
                className="flex items-start gap-4"
                initial={{ opacity: 0, x: 48 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -48 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <LeadCallContent
                  lead={lead}
                  period={period}
                  onSaved={onLeadSaved}
                />
              </motion.div>
            </AnimatePresence>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      )}
    </Dialog>
  )
}
