import { cn } from "@/lib/utils"

export interface ExecutionDotsProps {
  executions: number
  max?: number
  onDotClick?: (index: number) => void
  className?: string
}

export function ExecutionDots({
  executions,
  max = 3,
  onDotClick,
  className
}: ExecutionDotsProps): React.JSX.Element {
  const slots = Array.from({ length: max }, (_, index) => index)

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {slots.map((index) => {
        const filled = index < executions
        const dotClassName = cn(
          "size-3 shrink-0 rounded-full border-2 transition-colors",
          filled ? "border-green-500 bg-green-500" : "border-muted-foreground"
        )

        if (!onDotClick) {
          return <span key={index} className={dotClassName} />
        }

        return (
          <button
            key={index}
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onDotClick(index)
            }}
            aria-label={`Marcar ${index + 1}ª execução do dia`}
            className={cn(dotClassName, "cursor-pointer")}
          />
        )
      })}
    </div>
  )
}
