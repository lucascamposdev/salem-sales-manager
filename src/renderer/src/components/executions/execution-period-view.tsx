import { useEffect, useState } from "react"
import { toast } from "sonner"
import { FiChevronDown, FiPlay, FiSearch, FiTrash2 } from "react-icons/fi"
import { FaPlay } from "react-icons/fa"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle
} from "@/components/ui/sheet"
import { ExecutionDots } from "@/components/executions/execution-dots"
import { SingleLeadCallDialog } from "@/components/executions/single-lead-call-dialog"
import { LeadDetailDialog } from "@/components/home/lead-detail-dialog"
import type {
  ExecutionPeriod,
  ExecutionQueueLead
} from "@shared/ipc/schemas/executions.schema"
import type { StageLead } from "@shared/ipc/schemas/stage.schema"

export interface ExecutionPeriodViewProps {
  period: ExecutionPeriod
  reloadToken: number
}

export function ExecutionPeriodView({
  period,
  reloadToken
}: ExecutionPeriodViewProps): React.JSX.Element {
  const [leads, setLeads] = useState<ExecutionQueueLead[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedLead, setSelectedLead] = useState<StageLead | null>(null)
  const [actionSheetLead, setActionSheetLead] =
    useState<ExecutionQueueLead | null>(null)
  const [callLead, setCallLead] = useState<ExecutionQueueLead | null>(null)
  const [queueRunning, setQueueRunning] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  function loadLeads(): void {
    setLoading(true)
    window.api.executions
      .list({ period })
      .then(setLeads)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar a fila de execução."
        )
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadLeads()
  }, [period, reloadToken])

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

  async function removeFromAllQueues(leadId: number): Promise<void> {
    setActionSheetLead(null)
    setLeads((current) => current.filter((item) => item.id !== leadId))
    try {
      await window.api.executions.removeAll({ leadId })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao remover o lead."
      )
      loadLeads()
    }
  }

  function startQueue(): void {
    const pending = leads.filter((lead) => lead.executions === 0)
    if (pending.length === 0) {
      return
    }
    setQueueRunning(true)
    setCallLead(pending[0]!)
  }

  function handleLeadSaved(savedLeadId: number): void {
    const updated = leads.map((lead) =>
      lead.id === savedLeadId ? { ...lead, executions: 1 } : lead
    )
    setLeads(updated)

    if (!queueRunning) {
      setCallLead(null)
      return
    }

    const next = updated.find((lead) => lead.executions === 0) ?? null
    setCallLead(next)
    if (!next) {
      setQueueRunning(false)
      toast.success("Fila de execução concluída!")
    }
  }

  const executedCount = leads.filter((lead) => lead.executions === 1).length
  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredLeads =
    normalizedQuery === ""
      ? leads
      : leads.filter(
          (lead) =>
            lead.company.toLowerCase().includes(normalizedQuery) ||
            lead.name.toLowerCase().includes(normalizedQuery)
        )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-6">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {loading
            ? "Carregando..."
            : `${executedCount} / ${leads.length} leads executados`}
        </span>
        <div className="flex items-center gap-2">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar por empresa ou nome..."
              className="w-64 pl-8"
            />
          </div>
          <Button
            onClick={startQueue}
            disabled={leads.filter((lead) => lead.executions === 0).length === 0}
            className="bg-sky-700 text-white hover:bg-sky-800"
          >
            <FiPlay className="size-3.5" />
            Iniciar Fila
          </Button>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Nenhum lead na fila.
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted-foreground">
          Nenhum lead encontrado.
        </div>
      ) : (
        <div className="shrink-0 overflow-hidden rounded-md border border-border">
          <table className="w-full table-fixed border-collapse text-sm">
            <tbody>
              {filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => void openLeadDetail(lead.id)}
                  className="h-20 cursor-pointer border-b border-border/60 bg-card transition-colors last:border-b-0 hover:bg-accent"
                >
                  <td className="w-10 px-2">
                    <div className="flex h-20 items-center justify-center">
                      <ExecutionDots executions={lead.executions} max={1} />
                    </div>
                  </td>
                  <td className="min-w-0 px-3 py-2 border">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-foreground">
                        {lead.company}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {lead.name}
                      </span>
                    </div>
                  </td>
                  <td className="w-16 px-3 text-right border">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        setActionSheetLead(lead)
                      }}
                      aria-label="Ações"
                      className="shrink-0 rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <FiChevronDown className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <LeadDetailDialog
        lead={selectedLead}
        onOpenChange={(open) => !open && setSelectedLead(null)}
      />

      <SingleLeadCallDialog
        lead={callLead}
        period={period}
        onLeadSaved={handleLeadSaved}
        onOpenChange={(open) => {
          if (!open) {
            setCallLead(null)
            setQueueRunning(false)
          }
        }}
      />

      <Sheet
        open={actionSheetLead !== null}
        onOpenChange={(open) => !open && setActionSheetLead(null)}
      >
        <SheetContent side="bottom" className="mx-auto max-w-sm rounded-t-lg">
          <SheetHeader>
            <SheetTitle>{actionSheetLead?.company}</SheetTitle>
          </SheetHeader>
          <button
            type="button"
            onClick={() => {
              setCallLead(actionSheetLead)
              setActionSheetLead(null)
            }}
            className="flex text-sky-600 items-center gap-2 rounded-md p-3 text-left text-sm font-medium transition-colors hover:bg-accent"
          >
            <FaPlay className="size-3" />
            Executar Lead
          </button>
          <button
            type="button"
            onClick={() =>
              actionSheetLead && void removeFromAllQueues(actionSheetLead.id)
            }
            className="flex items-center gap-2 rounded-md p-3 text-left text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
          >
            <FiTrash2 className="size-4" />
            Remover de todas as filas
          </button>
        </SheetContent>
      </Sheet>
    </div>
  )
}
