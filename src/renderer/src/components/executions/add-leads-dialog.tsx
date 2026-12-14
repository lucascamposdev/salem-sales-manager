import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { LeadTagPill } from "@/components/home/lead-tag-pill"
import { formatRelativeTimeParts } from "@/lib/relative-time"
import type {
  HomeFilterSummary,
  HomeStageSummary
} from "@shared/ipc/schemas/home.schema"
import type { StageLead, StageLeadTag } from "@shared/ipc/schemas/stage.schema"

export interface AddLeadsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdded: () => void
}

type LeadSortOrder = "ALPHA_ASC" | "ALPHA_DESC" | "UPDATED_ASC" | "UPDATED_DESC"

const DEFAULT_SORT_ORDER: LeadSortOrder = "UPDATED_DESC"

const LEAD_SORT_OPTIONS: { value: LeadSortOrder; label: string }[] = [
  { value: "ALPHA_ASC", label: "Alfabética - A-Z" },
  { value: "ALPHA_DESC", label: "Alfabética - Z-A" },
  { value: "UPDATED_ASC", label: "Atualizado Há - Mais Antigos" },
  { value: "UPDATED_DESC", label: "Atualizado Há - Mais Novos" }
]

function selectFirstN(leads: StageLead[], count: number): Set<number> {
  return new Set(leads.slice(0, Math.max(0, count)).map((lead) => lead.id))
}

function sortLeads(leads: StageLead[], order: LeadSortOrder): StageLead[] {
  const sorted = [...leads]
  switch (order) {
    case "ALPHA_ASC":
      return sorted.sort((a, b) => a.company.localeCompare(b.company))
    case "ALPHA_DESC":
      return sorted.sort((a, b) => b.company.localeCompare(a.company))
    case "UPDATED_ASC":
      return sorted.sort((a, b) =>
        (a.updatedAt ?? "").localeCompare(b.updatedAt ?? "")
      )
    case "UPDATED_DESC":
      return sorted.sort((a, b) =>
        (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")
      )
  }
}

function collectUniqueTags(leads: StageLead[]): StageLeadTag[] {
  const byId = new Map<number, StageLeadTag>()
  for (const lead of leads) {
    for (const tag of lead.tags) {
      byId.set(tag.id, tag)
    }
  }
  return [...byId.values()].sort((a, b) => a.title.localeCompare(b.title))
}

export function AddLeadsDialog({
  open,
  onOpenChange,
  onAdded
}: AddLeadsDialogProps): React.JSX.Element {
  const [filters, setFilters] = useState<HomeFilterSummary[]>([])
  const [filterId, setFilterId] = useState("")
  const [stageId, setStageId] = useState("")
  const [tagId, setTagId] = useState("")
  const [sortOrder, setSortOrder] = useState<LeadSortOrder>(DEFAULT_SORT_ORDER)
  const [companySearch, setCompanySearch] = useState("")
  const [leadCount, setLeadCount] = useState(25)
  const [stageLeads, setStageLeads] = useState<StageLead[]>([])
  const [loadingLeads, setLoadingLeads] = useState(false)
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<number>>(new Set())
  const [submitting, setSubmitting] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!open) {
      return
    }

    setNow(Date.now())
    setFilterId("")
    setStageId("")
    setTagId("")
    setSortOrder(DEFAULT_SORT_ORDER)
    setCompanySearch("")
    setStageLeads([])
    setSelectedLeadIds(new Set())

    window.api.home
      .getData()
      .then((data) => setFilters(data.filters))
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os filtros."
        )
      })

    window.api.settings
      .get()
      .then((settings) => setLeadCount(settings.defaultLeadCount))
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar as configurações."
        )
      })
  }, [open])

  const tagOptions = useMemo(() => collectUniqueTags(stageLeads), [stageLeads])

  const visibleLeads = useMemo(() => {
    const notQueued = stageLeads.filter((lead) => !lead.inExecutionQueue)

    const byTag =
      tagId === ""
        ? notQueued
        : notQueued.filter((lead) =>
            lead.tags.some((tag) => String(tag.id) === tagId)
          )

    const search = companySearch.trim().toLowerCase()
    const bySearch =
      search === ""
        ? byTag
        : byTag.filter((lead) => lead.company.toLowerCase().includes(search))

    return sortLeads(bySearch, sortOrder)
  }, [stageLeads, tagId, companySearch, sortOrder])

  useEffect(() => {
    setSelectedLeadIds(selectFirstN(visibleLeads, leadCount))
  }, [visibleLeads, leadCount])

  const selectedFilter = filters.find(
    (filter) => String(filter.id) === filterId
  )
  const stageOptions: HomeStageSummary[] = selectedFilter?.stages ?? []

  function handleFilterChange(value: string): void {
    setFilterId(value)
    setStageId("")
    setTagId("")
    setStageLeads([])
  }

  function handleStageChange(value: string): void {
    setStageId(value)
    setTagId("")
    if (filterId === "") {
      return
    }

    setLoadingLeads(true)
    window.api.stage
      .getLeads({ stageId: Number(value), filterId: Number(filterId) })
      .then(setStageLeads)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os leads da etapa."
        )
      })
      .finally(() => setLoadingLeads(false))
  }

  function toggleLead(leadId: number): void {
    setSelectedLeadIds((current) => {
      const next = new Set(current)
      if (next.has(leadId)) {
        next.delete(leadId)
      } else {
        next.add(leadId)
      }
      return next
    })
  }

  async function handleConfirm(): Promise<void> {
    if (selectedLeadIds.size === 0) {
      toast.error("Selecione ao menos um lead.")
      return
    }

    setSubmitting(true)
    try {
      await window.api.executions.add({ leadIds: [...selectedLeadIds] })
      onAdded()
      onOpenChange(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao adicionar os leads."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[42rem] max-h-[85vh] w-full max-w-6xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Adicionar Leads</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-1 flex-col gap-4 overflow-hidden">
          <div className="flex items-start gap-3">
            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs text-muted-foreground">Filtro</span>
              <Select value={filterId} onValueChange={handleFilterChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um filtro" />
                </SelectTrigger>
                <SelectContent>
                  {filters.map((filter) => (
                    <SelectItem key={filter.id} value={String(filter.id)}>
                      {filter.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs text-muted-foreground">Etapa</span>
              <Select
                value={stageId}
                onValueChange={handleStageChange}
                disabled={filterId === ""}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma etapa" />
                </SelectTrigger>
                <SelectContent>
                  {stageOptions.map((stage) => (
                    <SelectItem key={stage.id} value={String(stage.id)}>
                      {stage.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                Tag (opcional)
              </span>
              <Select
                value={tagId === "" ? "all" : tagId}
                onValueChange={(value) =>
                  setTagId(value === "all" ? "" : value)
                }
                disabled={stageId === ""}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todas as tags" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as tags</SelectItem>
                  {tagOptions.map((tag) => (
                    <SelectItem key={tag.id} value={String(tag.id)}>
                      {tag.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs text-muted-foreground">Ordem</span>
              <Select
                value={sortOrder}
                onValueChange={(value) => setSortOrder(value as LeadSortOrder)}
                disabled={stageId === ""}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a ordem" />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Selecionar</span>
              <Input
                type="number"
                min={0}
                value={leadCount}
                onChange={(event) =>
                  setLeadCount(Number(event.target.value) || 0)
                }
                className="w-32"
              />
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                Buscar por Empresa
              </span>
              <Input
                type="text"
                placeholder="Nome da empresa..."
                value={companySearch}
                onChange={(event) => setCompanySearch(event.target.value)}
              />
            </div>
          </div>

          {stageId !== "" && (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto rounded-md border border-border">
              {loadingLeads ? (
                <div className="flex flex-1 items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
                  <Spinner className="size-4" />
                  Carregando leads...
                </div>
              ) : (
                <table className="w-full table-fixed border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="w-10 px-3 py-2" />
                      <th className="px-3 py-2 text-left text-sm font-semibold text-foreground">
                        Empresa
                      </th>
                      <th className="w-32 px-3 py-2 text-center text-sm font-semibold text-foreground">
                        Atualizado Há
                      </th>
                      <th className="w-96 px-3 py-2 text-left text-sm font-semibold text-foreground">
                        Tags
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => toggleLead(lead.id)}
                        className="cursor-pointer border-b border-border/60 last:border-b-0 hover:bg-accent"
                      >
                        <td className="px-3 py-2.5">
                          <Checkbox
                            checked={selectedLeadIds.has(lead.id)}
                            onClick={(event) => event.stopPropagation()}
                            onCheckedChange={() => toggleLead(lead.id)}
                          />
                        </td>
                        <td className="truncate px-3 py-2.5 text-foreground">
                          {lead.company}
                        </td>
                        <td className="truncate px-3 py-2.5 text-muted-foreground text-center">
                          {formatRelativeTimeParts(lead.updatedAt, now) ?? "-"}
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex flex-wrap gap-1.5 overflow-hidden">
                            {lead.tags.map((tag) => (
                              <LeadTagPill
                                key={tag.id}
                                title={tag.title}
                                color={tag.color}
                              />
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {selectedLeadIds.size} selecionado(s)
            </span>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Voltar
              </Button>
              <Button
                onClick={() => void handleConfirm()}
                disabled={submitting}
                className="w-24"
              >
                {submitting ? <Spinner className="size-4" /> : "Confirmar"}
              </Button>
            </div>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
