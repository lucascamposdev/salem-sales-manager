import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface ColorPickerProps {
  value: string
  onChange: (color: string) => void
  className?: string
}

export function ColorPicker({ value, onChange, className }: ColorPickerProps): React.JSX.Element {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-2 rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground transition-colors hover:bg-accent",
            className
          )}
        >
          <span
            className="size-4 rounded-full border border-border"
            style={{ backgroundColor: value }}
          />
          {value}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-32 cursor-pointer rounded-md border border-border bg-transparent"
        />
      </PopoverContent>
    </Popover>
  )
}
