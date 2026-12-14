import { StageCard } from "@/components/home/stage-card"
import { FilterStagePieChart } from "@/components/home/filter-stage-pie-chart"
import type { HomeFilterSummary } from "@shared/ipc/schemas/home.schema"
import { FaFilter } from "react-icons/fa6"

export interface SelectedStage {
  filterId: number
  filterName: string
  filterColor: string
  stageId: number
  stageTitle: string
}

export interface FilterRowProps {
  filter: HomeFilterSummary
  onSelectStage: (selection: SelectedStage) => void
}

export function FilterRow({
  filter,
  onSelectStage
}: FilterRowProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center  gap-3">
        <div className="flex items-center gap-3">
          <FaFilter style={{ color: filter.color }} />
          <span className="font-pixel text-3xl font-medium text-foreground">
            {filter.name}
          </span>
        </div>
      </div>

      <hr />

      <div className="flex gap-10">
        <FilterStagePieChart stages={filter.stages} />

        <div className="flex flex-row flex-wrap gap-3 ">
          {filter.stages.map((stage) => (
            <StageCard
              key={stage.id}
              title={stage.title}
              leadCount={stage.leadCount}
              onClick={() =>
                onSelectStage({
                  filterId: filter.id,
                  filterName: filter.name,
                  filterColor: filter.color,
                  stageId: stage.id,
                  stageTitle: stage.title
                })
              }
            />
          ))}
        </div>
      </div>
    </div>
  )
}
