import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { SYNC_OVERLAY_FADE_MS } from "@/lib/sync-animation"
import { FaSyncAlt } from "react-icons/fa"
import {
  FiAlertTriangle,
  FiFilter,
  FiGitBranch,
  FiLayers,
  FiLink,
  FiUsers
} from "react-icons/fi"
import type { IconType } from "react-icons"
import type { CrmSyncPhase, CrmSyncProgressEvent } from "@shared/ipc/schemas/crm.schema"

export interface SyncOverlayProps {
  show: boolean
}

const ICONS_BY_PHASE: Record<CrmSyncPhase, IconType> = {
  pipelines: FiGitBranch,
  filters: FiFilter,
  stages: FiLayers,
  leads: FiUsers,
  error: FiAlertTriangle
}

const CONNECTING_STEP = "Conectando ao CRM..."

export function SyncOverlay({
  show
}: SyncOverlayProps): React.JSX.Element | null {
  const [mounted, setMounted] = useState(show)
  const [visible, setVisible] = useState(show)
  const [currentStep, setCurrentStep] = useState<CrmSyncProgressEvent | null>(
    null
  )

  useEffect(() => {
    if (show) {
      setMounted(true)
      const raf = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(raf)
    }

    setVisible(false)
    const timeout = setTimeout(() => setMounted(false), SYNC_OVERLAY_FADE_MS)
    return () => clearTimeout(timeout)
  }, [show])

  useEffect(() => {
    if (!show) {
      setCurrentStep(null)
      return
    }
    setCurrentStep(null)
    return window.api.crm.onSyncProgress(setCurrentStep)
  }, [show])

  if (!mounted) {
    return null
  }

  const Icon = currentStep ? ICONS_BY_PHASE[currentStep.phase] : FiLink
  const isError = currentStep?.phase === "error"
  const message = currentStep?.message ?? CONNECTING_STEP

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm transition-opacity",
        visible ? "opacity-100" : "opacity-0"
      )}
      style={{ transitionDuration: `${SYNC_OVERLAY_FADE_MS}ms` }}
      aria-live="polite"
      aria-busy={show}
    >
      <div className="flex max-w-md flex-col items-center gap-4">
        <div className="flex items-center gap-4">
          <FaSyncAlt className="size-5 animate-spin text-foreground" />
          <span className="font-pixel text-3xl text-foreground">
            Sincronizando Dados
          </span>
        </div>

        <span
          className={cn(
            "flex items-center gap-2 text-sm",
            isError ? "text-red-400" : "text-muted-foreground"
          )}
        >
          <Icon className="size-3.5 shrink-0" />
          <span className="truncate">{message}</span>
        </span>
      </div>
    </div>
  )
}
