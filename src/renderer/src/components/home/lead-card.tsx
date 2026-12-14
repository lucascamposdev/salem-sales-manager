import { FiCalendar } from "react-icons/fi"
import { cn } from "@/lib/utils"
import { formatRelativeTimeAgo } from "@/lib/relative-time"
import { LeadTagPill } from "@/components/home/lead-tag-pill"
import type { StageLead } from "@shared/ipc/schemas/stage.schema"

const TEMPERATURE_STYLES: Record<string, string> = {
  Frio: "text-blue-600 bg-blue-50 border-blue-200 hover:bg-blue-100",
  Morno: "text-yellow-600 bg-yellow-50 border-yellow-200 hover:bg-yellow-100",
  Quente: "text-red-600 bg-red-50 border-red-200 hover:bg-red-100"
}

export interface LeadCardProps {
  lead: StageLead
  onClick: () => void
  now: number
}

export function LeadCard({ lead, onClick, now }: LeadCardProps): React.JSX.Element {
  const temperatureStyle = lead.temperatureTitle
    ? TEMPERATURE_STYLES[lead.temperatureTitle]
    : undefined

  return (
    <div
      onClick={onClick}
      className="flex h-48 cursor-pointer flex-col overflow-hidden rounded-md border border-border bg-card shadow-sm transition-colors hover:bg-accent"
    >
      <div className="flex flex-1 flex-col gap-2 p-3">
        {lead.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 overflow-hidden -ml-1">
            {lead.tags.map((tag) => (
              <LeadTagPill key={tag.id} title={tag.title} color={tag.color} />
            ))}
          </div>
        )}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-foreground">
              {lead.company}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              {lead.name}
            </span>
          </div>
        </div>

        {lead.temperatureTitle && (
          <div className="flex">
            <span
              className={cn(
                "inline-flex h-6 font-bold w-[3.6875rem] shrink-0 items-center justify-center rounded-md border px-1.5 text-xs leading-none whitespace-nowrap transition-colors duration-150",
                temperatureStyle
              )}
            >
              {lead.temperatureTitle}
            </span>
          </div>
        )}
      </div>

      <div className="flex w-full items-center gap-1.5 border-t border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground">
        <FiCalendar className="size-3 shrink-0" />
        <span className="truncate">{formatRelativeTimeAgo(lead.updatedAt, now) ?? "-"}</span>
      </div>
    </div>
  )
}
