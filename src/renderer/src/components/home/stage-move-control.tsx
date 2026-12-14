import { useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  LOSS_REASONS,
  NO_SHOW_REASON_OPTIONS,
  STAGE_TITLES,
  UNSELECTABLE_TARGET_STAGES,
  findStagePath,
  getStageTransitionKind,
  type LossReason,
  type NoShowReasonCode,
  type StageMoveStep,
  type StageTitle,
  type StageTransitionKind
} from "@shared/ipc/schemas/lead-stage-move.schema"

export interface StageMoveControlProps {
  currentStageTitle: string
  displayStageTitle?: string
  onPlanReady: (steps: StageMoveStep[]) => void
}

interface PendingHop {
  stageTitle: StageTitle
  kind: StageTransitionKind
}

type WizardFormState =
  | { kind: "DISQUALIFY"; reason: LossReason | ""; description: string }
  | { kind: "SCHEDULE_MEETING"; meetingDateTime: string }
  | { kind: "NO_SHOW"; noShowReason: NoShowReasonCode | ""; noShowNotes: string }

function isKnownStage(value: string): value is StageTitle {
  return (STAGE_TITLES as readonly string[]).includes(value)
}

function emptyFormFor(kind: StageTransitionKind): WizardFormState | null {
  if (kind === "DISQUALIFY") {
    return { kind: "DISQUALIFY", reason: "Sem interesse", description: "" }
  }
  if (kind === "SCHEDULE_MEETING") {
    return { kind: "SCHEDULE_MEETING", meetingDateTime: "" }
  }
  if (kind === "NO_SHOW") {
    return { kind: "NO_SHOW", noShowReason: "", noShowNotes: "" }
  }
  return null
}

function buildStep(hop: PendingHop, collected: Map<string, WizardFormState>): StageMoveStep {
  if (hop.kind === "PLAIN") {
    return { kind: "PLAIN", targetStageTitle: hop.stageTitle }
  }

  const data = collected.get(hop.stageTitle)
  if (hop.kind === "DISQUALIFY" && data?.kind === "DISQUALIFY") {
    return {
      kind: "DISQUALIFY",
      targetStageTitle: hop.stageTitle,
      reason: data.reason as LossReason,
      description: data.description.trim() === "" ? undefined : data.description
    }
  }
  if (hop.kind === "SCHEDULE_MEETING" && data?.kind === "SCHEDULE_MEETING") {
    return {
      kind: "SCHEDULE_MEETING",
      targetStageTitle: hop.stageTitle,
      meetingDateTime: new Date(data.meetingDateTime).toISOString()
    }
  }
  if (hop.kind === "NO_SHOW" && data?.kind === "NO_SHOW") {
    return {
      kind: "NO_SHOW",
      targetStageTitle: hop.stageTitle,
      noShowReason: data.noShowReason as NoShowReasonCode,
      noShowNotes: data.noShowNotes.trim() === "" ? undefined : data.noShowNotes
    }
  }
  throw new Error(`Dados não coletados pro hop especial "${hop.stageTitle}".`)
}

export function StageMoveControl({
  currentStageTitle,
  displayStageTitle,
  onPlanReady
}: StageMoveControlProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [wizardOpen, setWizardOpen] = useState(false)
  const [pendingHops, setPendingHops] = useState<PendingHop[]>([])
  const [specialIndices, setSpecialIndices] = useState<number[]>([])
  const [wizardStepPos, setWizardStepPos] = useState(0)
  const [collected, setCollected] = useState<Map<string, WizardFormState>>(new Map())
  const [form, setForm] = useState<WizardFormState | null>(null)

  function handlePick(target: StageTitle): void {
    setOpen(false)

    if (target === currentStageTitle || UNSELECTABLE_TARGET_STAGES.has(target)) {
      return
    }
    if (!isKnownStage(currentStageTitle)) {
      toast.error("Etapa atual desconhecida — não é possível calcular o caminho.")
      return
    }

    const path = findStagePath(currentStageTitle, target)
    if (!path || path.length === 0) {
      return
    }

    const hops: PendingHop[] = path.map((stageTitle) => ({
      stageTitle,
      kind: getStageTransitionKind(stageTitle)
    }))
    const specials = hops.reduce<number[]>((acc, hop, index) => {
      if (hop.kind !== "PLAIN") {
        acc.push(index)
      }
      return acc
    }, [])

    if (specials.length === 0) {
      onPlanReady(hops.map((hop) => buildStep(hop, new Map())))
      return
    }

    setPendingHops(hops)
    setSpecialIndices(specials)
    setWizardStepPos(0)
    setCollected(new Map())
    setForm(emptyFormFor(hops[specials[0]!]!.kind))
    setWizardOpen(true)
  }

  function closeWizard(): void {
    setWizardOpen(false)
    setPendingHops([])
    setSpecialIndices([])
    setWizardStepPos(0)
    setCollected(new Map())
    setForm(null)
  }

  function validateForm(): boolean {
    if (!form) {
      return false
    }
    if (form.kind === "DISQUALIFY" && form.reason === "") {
      toast.error("Escolha o motivo da perda.")
      return false
    }
    if (form.kind === "SCHEDULE_MEETING" && form.meetingDateTime === "") {
      toast.error("Escolha a data/hora da reunião.")
      return false
    }
    if (form.kind === "NO_SHOW" && form.noShowReason === "") {
      toast.error("Escolha o motivo do no-show.")
      return false
    }
    return true
  }

  function handleWizardNext(): void {
    if (!form) {
      return
    }
    if (!validateForm()) {
      return
    }

    const currentHop = pendingHops[specialIndices[wizardStepPos]!]!
    const nextCollected = new Map(collected)
    nextCollected.set(currentHop.stageTitle, form)

    const isLastSpecial = wizardStepPos === specialIndices.length - 1
    if (isLastSpecial) {
      const steps = pendingHops.map((hop) => buildStep(hop, nextCollected))
      closeWizard()
      onPlanReady(steps)
      return
    }

    const nextPos = wizardStepPos + 1
    setCollected(nextCollected)
    setWizardStepPos(nextPos)
    setForm(emptyFormFor(pendingHops[specialIndices[nextPos]!]!.kind))
  }

  function handleWizardBack(): void {
    if (wizardStepPos === 0) {
      return
    }
    const prevPos = wizardStepPos - 1
    const prevHop = pendingHops[specialIndices[prevPos]!]!
    setWizardStepPos(prevPos)
    setForm(collected.get(prevHop.stageTitle) ?? emptyFormFor(prevHop.kind))
  }

  const currentHopForDisplay = pendingHops[specialIndices[wizardStepPos] ?? -1]

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" className="cursor-pointer">
            <span className="inline-flex w-fit items-center rounded-md border border-border bg-muted px-2 py-1 text-sm text-muted-foreground">
              {displayStageTitle ?? currentStageTitle}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent align="center" className="flex w-56 flex-col gap-1 p-2">
          {STAGE_TITLES.map((stageTitle) => {
            const isCurrent = stageTitle === currentStageTitle
            const isUnselectable = UNSELECTABLE_TARGET_STAGES.has(stageTitle) && !isCurrent
            return (
              <span
                key={stageTitle}
                onClick={() => !isUnselectable && handlePick(stageTitle)}
                className={cn(
                  "inline-flex w-full items-center justify-center rounded-md border border-border bg-muted px-2 py-1 text-sm text-muted-foreground",
                  isCurrent || isUnselectable ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-accent"
                )}
              >
                {stageTitle}
              </span>
            )
          })}
        </PopoverContent>
      </Popover>

      <Dialog open={wizardOpen} onOpenChange={(next) => !next && closeWizard()}>
        {currentHopForDisplay && form && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                Mover para &quot;{currentHopForDisplay.stageTitle}&quot;
                {specialIndices.length > 1 && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    (passo {wizardStepPos + 1} de {specialIndices.length})
                  </span>
                )}
              </DialogTitle>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-3">
              {form.kind === "DISQUALIFY" && (
                <>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Motivo da perda</span>
                    <Select
                      value={form.reason}
                      onValueChange={(value) => setForm({ ...form, reason: value as LossReason })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o motivo" />
                      </SelectTrigger>
                      <SelectContent>
                        {LOSS_REASONS.map((reason) => (
                          <SelectItem key={reason} value={reason}>
                            {reason}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Descrição (opcional)</span>
                    <Textarea
                      value={form.description}
                      onChange={(event) => setForm({ ...form, description: event.target.value })}
                      placeholder="Escreva aqui o que te levou a desqualificar esse lead."
                      className="min-h-24"
                    />
                  </div>
                </>
              )}

              {form.kind === "SCHEDULE_MEETING" && (
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Data/hora da reunião</span>
                  <Input
                    type="datetime-local"
                    value={form.meetingDateTime}
                    onChange={(event) => setForm({ ...form, meetingDateTime: event.target.value })}
                  />
                </div>
              )}

              {form.kind === "NO_SHOW" && (
                <>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Motivo do no-show</span>
                    <Select
                      value={form.noShowReason}
                      onValueChange={(value) => setForm({ ...form, noShowReason: value as NoShowReasonCode })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o motivo" />
                      </SelectTrigger>
                      <SelectContent>
                        {NO_SHOW_REASON_OPTIONS.map((option) => (
                          <SelectItem key={option.code} value={option.code}>
                            {option.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Observações (opcional)</span>
                    <Textarea
                      value={form.noShowNotes}
                      onChange={(event) => setForm({ ...form, noShowNotes: event.target.value })}
                      placeholder="Se necessário, escreva aqui o contexto do no-show."
                      className="min-h-24"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={wizardStepPos === 0 ? closeWizard : handleWizardBack}>
                  {wizardStepPos === 0 ? "Cancelar" : "Voltar"}
                </Button>
                <Button onClick={handleWizardNext}>
                  {wizardStepPos === specialIndices.length - 1 ? "Confirmar" : "Avançar"}
                </Button>
              </div>
            </DialogBody>
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
