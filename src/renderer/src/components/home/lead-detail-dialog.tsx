import { useEffect, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { formatRelativeTimeAgo } from "@/lib/relative-time"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { LeadNotesTab } from "@/components/home/lead-notes-tab"
import { TagBadge } from "@/components/home/tag-badge"
import { ExecutionDots } from "@/components/executions/execution-dots"
import { PERIOD_ORDER } from "@/components/executions/period-meta"
import {
  getPendingTagMutation,
  getResolvedTags,
  takeFailedTagMutationError,
  trackTagMutation
} from "@/lib/lead-tag-mutation-state"
import {
  getPendingTemperatureMutation,
  getResolvedTemperatureTitle,
  takeFailedTemperatureMutationError,
  trackTemperatureMutation
} from "@/lib/lead-temperature-mutation-state"
import { AddTagControl } from "@/components/home/add-tag-control"
import { TemperatureControl } from "@/components/home/temperature-control"
import { StageMoveControl } from "@/components/home/stage-move-control"
import {
  getPendingStageMutation,
  getResolvedStageTitle,
  takeFailedStageMutationError,
  trackStageMutation
} from "@/lib/lead-stage-mutation-state"
import type { LeadTemperatureOption } from "@shared/ipc/schemas/leads.schema"
import type { StageMoveStep } from "@shared/ipc/schemas/lead-stage-move.schema"
import type {
  LeadExecutionsByPeriod,
  StageLead,
  StageLeadTag
} from "@shared/ipc/schemas/stage.schema"
import type { NoteSummary } from "@shared/ipc/schemas/notes.schema"
import { FaBuilding } from "react-icons/fa"
import { FiExternalLink, FiHelpCircle } from "react-icons/fi"

export interface LeadDetailDialogProps {
  lead: StageLead | null
  onOpenChange: (open: boolean) => void
}

interface LeadInfoCardProps {
  label: string
  value: React.ReactNode
  className?: string
}

function LeadInfoCard({
  label,
  value,
  className
}: LeadInfoCardProps): React.JSX.Element {
  return (
    <div className={cn("flex flex-col rounded text-center ", className)}>
      <span className="rounded text-xs text-muted-foreground">{label}</span>
      <span className="text-lg font-medium text-foreground mb-5">{value}</span>
      <hr className="w-90 mx-auto" />
    </div>
  )
}

export function LeadInfoCardMinimal({
  label,
  value,
  className
}: LeadInfoCardProps): React.JSX.Element {
  return (
    <div
      className={cn("flex flex-col items-center gap-1 text-center", className)}
    >
      <span className="rounded text-xs text-muted-foreground">{label}</span>
      <span className="text-sm text-muted-foreground">{value}</span>
    </div>
  )
}

export interface LeadBadgeFieldProps {
  label: string
  value: string
  badgeClassName?: string | undefined
  className?: string
}

export function LeadBadgeField({
  label,
  value,
  badgeClassName,
  className
}: LeadBadgeFieldProps): React.JSX.Element {
  return (
    <div
      className={cn("flex flex-col items-center gap-1 text-center", className)}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          "inline-flex w-fit items-center rounded-md border px-2 py-1 text-sm",
          badgeClassName ?? "border-border bg-muted text-muted-foreground"
        )}
      >
        {value}
      </span>
    </div>
  )
}

function LeadExecutionsCard({
  executions
}: {
  executions: LeadExecutionsByPeriod
}): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <span className="text-xs text-muted-foreground">Execuções</span>
      <div className="flex gap-2">
        {PERIOD_ORDER.map((period) => (
          <ExecutionDots key={period} executions={executions[period]} max={1} />
        ))}
      </div>
    </div>
  )
}

export function LeadDetailDialog({
  lead,
  onOpenChange
}: LeadDetailDialogProps): React.JSX.Element {
  const [notes, setNotes] = useState<NoteSummary[]>([])
  const [notesLoading, setNotesLoading] = useState(true)
  const [inExecutionQueue, setInExecutionQueue] = useState(false)
  const [addingToQueue, setAddingToQueue] = useState(false)
  const [tags, setTags] = useState<StageLeadTag[]>([])
  const [temperatureTitle, setTemperatureTitle] = useState<string | null>(null)
  const [stageTitle, setStageTitle] = useState("")
  const [savingChanges, setSavingChanges] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setInExecutionQueue(lead?.inExecutionQueue ?? false)
  }, [lead?.id, lead?.inExecutionQueue])

  useEffect(() => {
    if (!lead) {
      return
    }

    setNow(Date.now())
    setTags(getResolvedTags(lead.id) ?? lead.tags)
    setTemperatureTitle(
      getResolvedTemperatureTitle(lead.id) ?? lead.temperatureTitle
    )
    setStageTitle(getResolvedStageTitle(lead.id) ?? lead.stageTitle)

    const tagError = takeFailedTagMutationError(lead.id)
    if (tagError) {
      toast.error(tagError)
    }

    const temperatureError = takeFailedTemperatureMutationError(lead.id)
    if (temperatureError) {
      toast.error(temperatureError)
    }

    const stageError = takeFailedStageMutationError(lead.id)
    if (stageError) {
      toast.error(stageError)
    }

    const pendingTag = getPendingTagMutation(lead.id)
    const pendingTemperature = getPendingTemperatureMutation(lead.id)
    const pendingStage = getPendingStageMutation(lead.id)

    if (pendingTag) {
      setSavingChanges(true)
      void pendingTag
        .then(setTags)
        .catch((error: unknown) => {
          toast.error(error instanceof Error ? error.message : "Erro ao atualizar as tags do lead.")
        })
        .finally(() => setSavingChanges(false))
    } else if (pendingTemperature) {
      setSavingChanges(true)
      void pendingTemperature
        .then(setTemperatureTitle)
        .catch((error: unknown) => {
          toast.error(error instanceof Error ? error.message : "Erro ao atualizar a temperatura do lead.")
        })
        .finally(() => setSavingChanges(false))
    } else if (pendingStage) {
      setSavingChanges(true)
      void pendingStage
        .then(setStageTitle)
        .catch((error: unknown) => {
          toast.error(error instanceof Error ? error.message : "Erro ao mover o lead de etapa.")
        })
        .finally(() => setSavingChanges(false))
    } else {
      setSavingChanges(false)
    }
  }, [lead?.id])

  function handleToggleTag(currentLead: StageLead, tag: StageLeadTag): void {
    const alreadyOnLead = tags.some((leadTag) => leadTag.id === tag.id)
    setSavingChanges(true)
    const promise = alreadyOnLead
      ? window.api.tags.removeFromLead({
          leadId: currentLead.id,
          leadExternalId: currentLead.externalId,
          tagId: tag.id
        })
      : window.api.tags.addToLead({
          leadId: currentLead.id,
          leadExternalId: currentLead.externalId,
          tagId: tag.id
        })
    trackTagMutation(currentLead.id, promise)
    void promise
      .then(setTags)
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Erro ao atualizar as tags do lead.")
      })
      .finally(() => setSavingChanges(false))
  }

  function handleSelectTemperature(
    currentLead: StageLead,
    option: LeadTemperatureOption
  ): void {
    setSavingChanges(true)
    const promise = window.api.leads.updateTemperature({
      leadId: currentLead.id,
      leadExternalId: currentLead.externalId,
      temperature: option.code
    })
    trackTemperatureMutation(currentLead.id, promise)
    void promise
      .then(setTemperatureTitle)
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Erro ao atualizar a temperatura do lead.")
      })
      .finally(() => setSavingChanges(false))
  }

  function handleMoveStage(currentLead: StageLead, steps: StageMoveStep[]): void {
    setSavingChanges(true)
    const promise = window.api.leads
      .moveStage({
        leadId: currentLead.id,
        leadExternalId: currentLead.externalId,
        steps
      })
      .then((result) => result.finalStageTitle)
    trackStageMutation(currentLead.id, promise)
    void promise
      .then(setStageTitle)
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Erro ao mover o lead de etapa.")
      })
      .finally(() => setSavingChanges(false))
  }

  async function addToExecutionQueue(currentLead: StageLead): Promise<void> {
    setAddingToQueue(true)
    try {
      await window.api.executions.add({ leadIds: [currentLead.id] })
      setInExecutionQueue(true)
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Erro ao adicionar o lead à fila de execução."
      )
    } finally {
      setAddingToQueue(false)
    }
  }

  function loadNotes(currentLead: StageLead): void {
    setNotesLoading(true)
    window.api.notes
      .list({ leadId: currentLead.id, leadExternalId: currentLead.externalId })
      .then(setNotes)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar as anotações."
        )
      })
      .finally(() => setNotesLoading(false))
  }

  useEffect(() => {
    if (!lead) {
      return
    }
    loadNotes(lead)
  }, [lead?.id, lead?.externalId])

  return (
    <Dialog open={lead !== null} onOpenChange={onOpenChange}>
      {lead && (
        <DialogContent className="flex h-[38rem] max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden">
          {savingChanges && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-2 bg-background/70 backdrop-blur-sm">
              <Spinner className="size-6 text-foreground" />
              <span className="text-sm text-muted-foreground">
                Salvando alterações...
              </span>
            </div>
          )}
          <DialogHeader>
            <DialogTitle>
              <span className="flex gap-3">
                <FaBuilding /> {lead.company}
              </span>
            </DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-1 flex-col overflow-hidden">
            <Tabs
              defaultValue="details"
              className="flex flex-1 flex-col gap-4 overflow-hidden"
            >
              <TabsList className="w-fit">
                <TabsTrigger value="details">Detalhes</TabsTrigger>
                <TabsTrigger value="notes">Notas</TabsTrigger>
              </TabsList>

              <TabsContent
                value="details"
                className="flex flex-1 flex-col gap-10 overflow-y-auto"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Tags</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {tags.map((tag) => (
                      <TagBadge
                        key={tag.id}
                        title={tag.title}
                        color={tag.color}
                      />
                    ))}
                    <AddTagControl
                      tags={tags}
                      onToggleTag={(tag) => handleToggleTag(lead, tag)}
                    />
                  </div>
                </div>

                <LeadInfoCard label="Nome" value={lead.name} />

                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col items-center gap-1 text-center">
                    <span className="text-xs text-muted-foreground">Etapa</span>
                    <StageMoveControl
                      currentStageTitle={stageTitle}
                      onPlanReady={(steps) => handleMoveStage(lead, steps)}
                    />
                  </div>
                  <LeadExecutionsCard executions={lead.executions} />

                  <div className="flex flex-col items-center gap-1 text-center">
                    <span className="text-xs text-muted-foreground">
                      Temperatura
                    </span>
                    <TemperatureControl
                      currentTitle={temperatureTitle}
                      onSelect={(option) =>
                        handleSelectTemperature(lead, option)
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <LeadInfoCardMinimal
                    label="Telefone"
                    value={lead.number ?? "-"}
                  />
                  <div className="flex justify-center">
                    <div className="flex flex-col items-center gap-1 text-center">
                      <span className="text-xs text-muted-foreground">CRM</span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Acessar página do Lead"
                            onClick={() => {
                              window.api.leads
                                .openInChrome({
                                  leadExternalId: lead.externalId
                                })
                                .catch((error: unknown) => {
                                  toast.error(
                                    error instanceof Error
                                      ? error.message
                                      : "Erro ao abrir a página do lead."
                                  )
                                })
                            }}
                            className="rounded-sm p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <FiExternalLink className="size-4" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>Acessar página do Lead</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-1 text-center">
                    <span className="flex items-center gap-1 rounded text-xs text-muted-foreground">
                      Atualizado Há
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <FiHelpCircle className="size-3 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          Representa a última movimentação de etapa do lead
                        </TooltipContent>
                      </Tooltip>
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {formatRelativeTimeAgo(lead.updatedAt, now) ?? "-"}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end absolute bottom-0 right-0 m-5">
                  <Button
                    onClick={() => void addToExecutionQueue(lead)}
                    disabled={inExecutionQueue || addingToQueue}
                    size="sm"
                    variant="outline"
                  >
                    {inExecutionQueue
                      ? "Está na Fila de Execução "
                      : "Adicionar à Fila de Execução"}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent
                value="notes"
                className="flex flex-1 flex-col overflow-y-auto"
              >
                <LeadNotesTab
                  lead={lead}
                  notes={notes}
                  loading={notesLoading}
                  onReload={() => loadNotes(lead)}
                />
              </TabsContent>
            </Tabs>
          </DialogBody>
        </DialogContent>
      )}
    </Dialog>
  )
}
