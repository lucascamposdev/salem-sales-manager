import { FilterRow, type SelectedStage } from "@/components/home/filter-row"
import type { HomeFilterSummary } from "@shared/ipc/schemas/home.schema"

export interface HomeContentProps {
  filters: HomeFilterSummary[]
  onSelectStage: (selection: SelectedStage) => void
}

export function HomeContent({
  filters,
  onSelectStage
}: HomeContentProps): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
      
      {filters.map((filter) => (
        <FilterRow
          key={filter.id}
          filter={filter}
          onSelectStage={onSelectStage}
        />
      ))}
    </div>
  )
}
