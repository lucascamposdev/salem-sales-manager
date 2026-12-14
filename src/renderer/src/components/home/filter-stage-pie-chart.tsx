import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import type { HomeStageSummary } from "@shared/ipc/schemas/home.schema"

const CATEGORICAL_COLORS = [
  "#F0C94E", // yellow
  "#41caa1", // aqua
  "#9d7ae2", // violet
  "#6FB1E8", // blue
  "#7BC96F", // green
  "#E87272", // red
  "#F2915E", // orange
  "#E87FAE"
]
const OVERFLOW_COLOR = "#898781"

function colorForIndex(index: number): string {
  return CATEGORICAL_COLORS[index] ?? OVERFLOW_COLOR
}

const PIE_ANIMATION_MS = 800

export interface FilterStagePieChartProps {
  stages: HomeStageSummary[]
}

export function FilterStagePieChart({
  stages
}: FilterStagePieChartProps): React.JSX.Element | null {
  const data = stages
    .map((stage, index) => ({
      name: stage.title,
      value: stage.leadCount,
      color: colorForIndex(index)
    }))
    .filter((entry) => entry.value > 0)

  if (data.length === 0) {
    return null
  }

  return (
    <div className="h-56 min-w-50 max-w-lg">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="45%"
            outerRadius="80%"
            paddingAngle={0}
            stroke="var(--card)"
            strokeWidth={0}
            animationDuration={PIE_ANIMATION_MS}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "var(--popover)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              fontSize: 12
            }}
            itemStyle={{ color: "var(--popover-foreground)" }}
            labelStyle={{ color: "var(--popover-foreground)" }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
