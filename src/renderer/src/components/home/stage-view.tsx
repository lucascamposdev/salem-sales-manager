import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { FiArrowLeft } from "react-icons/fi"
import { FaFilter } from "react-icons/fa6"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LeadCard } from "@/components/home/lead-card"
import { LeadDetailDialog } from "@/components/home/lead-detail-dialog"
import { TagBadge } from "@/components/home/tag-badge"
import type { SelectedStage } from "@/components/home/filter-row"
import type { StageLead } from "@shared/ipc/schemas/stage.schema"

interface TagSummary {
  id: number
  title: string
  color: string | null
  count: number
}

export interface StageViewProps {
  selection: SelectedStage
  onBack: () => void
}

export function StageView({
  selection,
  onBack
}: StageViewProps): React.JSX.Element {
  const [leads, setLeads] = useState<StageLead[]>([])
  const [selectedTagId, setSelectedTagId] = useState<number | null>(null)
  const [selectedLead, setSelectedLead] = useState<StageLead | null>(null)
  const [searchText, setSearchText] = useState("")
  const [now] = useState(() => Date.now())

  useEffect(() => {
    window.api.stage
      .getLeads({ stageId: selection.stageId, filterId: selection.filterId })
      .then(setLeads)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os leads da stage."
        )
      })
  }, [selection.stageId, selection.filterId])

  const tagSummaries = useMemo<TagSummary[]>(() => {
    const byId = new Map<number, TagSummary>()

    for (const lead of leads) {
      for (const tag of lead.tags) {
        const existing = byId.get(tag.id)
        if (existing) {
          existing.count += 1
        } else {
          byId.set(tag.id, {
            id: tag.id,
            title: tag.title,
            color: tag.color,
            count: 1
          })
        }
      }
    }

    return [...byId.values()].sort((a, b) => a.title.localeCompare(b.title))
  }, [leads])

  const visibleLeads = useMemo(() => {
    let result = selectedTagId === null ? leads : leads.filter((lead) => lead.tags.some((tag) => tag.id === selectedTagId))

    const query = searchText.trim().toLowerCase()
    if (query !== "") {
      result = result.filter(
        (lead) => lead.company.toLowerCase().includes(query) || lead.name.toLowerCase().includes(query)
      )
    }

    return [...result].sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
  }, [leads, selectedTagId, searchText])

  function toggleTagFilter(tagId: number): void {
    setSelectedTagId((current) => (current === tagId ? null : tagId))
  }

  return (
    <div className="flex flex-1 flex-col gap-10 overflow-y-auto p-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <FiArrowLeft className="size-4" />
        </Button>
        <div className="flex flex-col">
          <span className="font-pixel text-3xl text-foreground">
            {selection.stageTitle}
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <FaFilter style={{ color: selection.filterColor }} />
            {selection.filterName}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <span>
          <h1 className="font-pixel text-3xl">Tags</h1>
        </span>
        {tagSummaries.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tagSummaries.map((tag) => (
              <div key={tag.id} className="flex items-center gap-1.5">
                <TagBadge
                  title={tag.title}
                  color={tag.color}
                  selected={selectedTagId === tag.id}
                  onClick={() => toggleTagFilter(tag.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h5 className="font-pixel text-3xl">Leads</h5>

        <div className="flex items-center gap-3">
          <Input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Buscar por empresa ou nome..."
            className="max-w-sm"
          />
          <span className="ml-auto shrink-0 text-sm text-muted-foreground">
            {visibleLeads.length} {visibleLeads.length === 1 ? "Resultado" : "Resultados"}
          </span>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
          {visibleLeads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} now={now} onClick={() => setSelectedLead(lead)} />
          ))}
        </div>
      </div>

      <LeadDetailDialog lead={selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)} />
    </div>
  )
}
