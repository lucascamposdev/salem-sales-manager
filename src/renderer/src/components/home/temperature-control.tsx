import { useState } from "react"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { LEAD_TEMPERATURE_OPTIONS, type LeadTemperatureOption } from "@shared/ipc/schemas/leads.schema"

export const TEMPERATURE_STYLES: Record<string, string> = {
  Frio: "text-blue-600 bg-blue-50 border-blue-200",
  Morno: "text-yellow-600 bg-yellow-50 border-yellow-200",
  Quente: "text-red-600 bg-red-50 border-red-200"
}

export interface TemperatureControlProps {
  currentTitle: string | null
  onSelect: (option: LeadTemperatureOption) => void
}

export function TemperatureControl({
  currentTitle,
  onSelect
}: TemperatureControlProps): React.JSX.Element {
  const [open, setOpen] = useState(false)

  function handlePick(option: LeadTemperatureOption): void {
    setOpen(false)
    if (option.title === currentTitle) {
      return
    }
    onSelect(option)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="cursor-pointer">
          <span
            className={cn(
              "inline-flex w-fit items-center rounded-md border px-2 py-1 text-sm",
              currentTitle
                ? TEMPERATURE_STYLES[currentTitle]
                : "border-border bg-muted text-muted-foreground"
            )}
          >
            {currentTitle ?? "-"}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="center" className="flex w-28 flex-col gap-1 p-2">
        {LEAD_TEMPERATURE_OPTIONS.map((option) => (
          <span
            key={option.code}
            onClick={() => handlePick(option)}
            className={cn(
              "inline-flex w-full cursor-pointer items-center justify-center rounded-md border px-2 py-1 text-sm",
              TEMPERATURE_STYLES[option.title],
              option.title === currentTitle ? "opacity-50" : ""
            )}
          >
            {option.title}
          </span>
        ))}
      </PopoverContent>
    </Popover>
  )
}
