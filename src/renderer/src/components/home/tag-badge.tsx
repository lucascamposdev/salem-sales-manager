import { cn } from "@/lib/utils"

const FALLBACK_COLOR = "#9ca3af"

export interface TagBadgeProps {
  title: string
  color: string | null
  selected?: boolean
  onClick?: () => void
  className?: string
}

export function TagBadge({
  title,
  color,
  selected = false,
  onClick,
  className
}: TagBadgeProps): React.JSX.Element {
  return (
    <span
      onClick={onClick}
      className={cn(
        "inline-flex h-6 min-w-0 shrink-0 items-center gap-1.5 rounded-sm border bg-white px-3 text-sm leading-none whitespace-nowrap text-gray-600",
        selected ? "opacity-50" : "",
        onClick && "cursor-pointer",
        className
      )}
    >
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color ?? FALLBACK_COLOR }}
      />
      <span className="truncate">{title}</span>
    </span>
  )
}
