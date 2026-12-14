import { useEffect, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { JOB_TYPE_META } from "@/components/integrations/job-type-meta"
import { LeadDetailDialog } from "@/components/home/lead-detail-dialog"
import type { IntegrationQueueJob, IntegrationsSnapshot } from "@shared/ipc/schemas/integrations.schema"
import type { StageLead } from "@shared/ipc/schemas/stage.schema"

const EXIT_DURATION_MS = 320

interface RowState {
  job: IntegrationQueueJob
  leaving: boolean
}

function IntegrationDot({
  active,
  phase,
  failing
}: {
  active: boolean
  phase: IntegrationsSnapshot["phase"]
  failing: boolean
}): React.JSX.Element {
  const filled = active && phase === "running"
  const pending = active && phase === "cooldown"

  return (
    <span className="relative flex size-3 shrink-0 items-center justify-center">
      {filled && (
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-500 opacity-75" />
      )}
      <span
        className={cn(
          "relative size-3 shrink-0 rounded-full border-2 transition-colors",
          filled && "border-green-500 bg-green-500",
          pending && "border-yellow-500 bg-yellow-500",
          !filled && !pending && failing && "border-red-500",
          !filled && !pending && !failing && "border-muted-foreground"
        )}
      />
    </span>
  )
}

export function IntegrationsPage(): React.JSX.Element {
  const [snapshot, setSnapshot] = useState<IntegrationsSnapshot | null>(null)
  const [rows, setRows] = useState<RowState[]>([])
  const [selectedLead, setSelectedLead] = useState<StageLead | null>(null)

  useEffect(() => {
    window.api.integrations
      .list()
      .then(setSnapshot)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar a fila de integrações."
        )
      })

    return window.api.integrations.onQueueUpdated(setSnapshot)
  }, [])

  useEffect(() => {
    if (snapshot === null) return
    setRows((current) => {
      const remaining = new Map(snapshot.jobs.map((job) => [job.id, job]))
      const merged: RowState[] = []

      for (const row of current) {
        if (row.leaving) {
          merged.push(row)
          continue
        }
        const stillQueued = remaining.get(row.job.id)
        if (stillQueued) {
          merged.push({ job: stillQueued, leaving: false })
          remaining.delete(row.job.id)
        } else {
          merged.push({ job: row.job, leaving: true })
          setTimeout(() => {
            setRows((latest) => latest.filter((item) => item.job.id !== row.job.id))
          }, EXIT_DURATION_MS)
        }
      }

      for (const job of snapshot.jobs) {
        if (remaining.has(job.id)) {
          merged.push({ job, leaving: false })
        }
      }

      return merged
    })
  }, [snapshot])

  async function openLeadDetail(leadId: number): Promise<void> {
    try {
      const lead = await window.api.stage.getLead({ leadId })
      if (lead) {
        setSelectedLead(lead)
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao carregar o lead."
      )
    }
  }

  const jobCount = snapshot?.jobs.length ?? 0

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center bg-card gap-2 border-b border-border p-3">
        <h1 className="font-pixel text-3xl">/Integrações</h1>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-6">
        <span className="text-xs text-muted-foreground">
          {snapshot === null
            ? "Carregando..."
            : `${jobCount} job${jobCount === 1 ? "" : "s"} na fila`}
        </span>

        {rows.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Nenhuma integração pendente.
          </div>
        ) : (
          <div className="flex shrink-0 flex-col overflow-hidden rounded-md border border-border">
            {rows.map((row) => (
              <div
                key={row.job.id}
                onClick={() =>
                  row.job.leadId !== null && void openLeadDetail(row.job.leadId)
                }
                className={cn(
                  "grid grid-cols-[3rem_1fr_20rem] border-b border-border/60 bg-card transition-all duration-300 last:border-b-0",
                  row.job.leadId !== null && "cursor-pointer hover:bg-accent",
                  row.leaving
                    ? "max-h-0 scale-95 opacity-0"
                    : cn(
                        "scale-100 opacity-100 animate-in fade-in slide-in-from-top-2",
                        row.job.attempts > 0 ? "max-h-28" : "max-h-20"
                      )
                )}
              >
                <div className="flex items-center justify-center overflow-hidden">
                  <IntegrationDot
                    active={row.job.id === snapshot?.activeJobId}
                    phase={snapshot?.phase ?? null}
                    failing={row.job.attempts > 0 && row.job.id !== snapshot?.activeJobId}
                  />
                </div>
                <div className="flex min-w-0 flex-col justify-center overflow-hidden px-3 py-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {row.job.company}
                  </span>
                  {row.job.name && (
                    <span className="truncate text-xs text-muted-foreground">
                      {row.job.name}
                    </span>
                  )}
                  <span
                    className={cn(
                      "text-xs font-medium",
                      JOB_TYPE_META[row.job.jobType].colorClassName
                    )}
                  >
                    {JOB_TYPE_META[row.job.jobType].label}
                  </span>
                  {row.job.attempts > 0 && (
                    <span className="truncate text-xs font-medium text-red-500">
                      Falhou {row.job.attempts}x — tentando novamente
                    </span>
                  )}
                </div>
                <div className="flex min-w-0 items-center justify-end overflow-hidden px-3 py-2 text-right">
                  {row.job.id === snapshot?.activeJobId && snapshot?.activeStep && (
                    <span
                      className={cn(
                        "truncate text-xs font-medium",
                        snapshot.activeStep.startsWith("Erro")
                          ? "text-red-500"
                          : "text-muted-foreground"
                      )}
                    >
                      {snapshot.activeStep}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <LeadDetailDialog
        lead={selectedLead}
        onOpenChange={(open) => !open && setSelectedLead(null)}
      />
    </div>
  )
}
