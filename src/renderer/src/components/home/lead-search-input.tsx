import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { FiSearch } from "react-icons/fi"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { LeadDetailDialog } from "@/components/home/lead-detail-dialog"
import type { LeadSearchResult } from "@shared/ipc/schemas/stage.schema"
import type { StageLead } from "@shared/ipc/schemas/stage.schema"

export function LeadSearchInput(): React.JSX.Element {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<LeadSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)
  const [selectedLead, setSelectedLead] = useState<StageLead | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed === "") {
      setResults([])
      setOpen(false)
      return
    }

    let cancelled = false
    setLoading(true)
    window.api.stage
      .searchLeads({ query: trimmed })
      .then((data) => {
        if (cancelled) {
          return
        }
        setResults(data)
        setOpen(true)
        setHighlightedIndex(0)
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }
        toast.error(error instanceof Error ? error.message : "Erro ao buscar leads.")
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [query])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function openLead(leadId: number): void {
    window.api.stage
      .getLead({ leadId })
      .then((lead) => {
        setSelectedLead(lead)
        setOpen(false)
      })
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Erro ao carregar o lead.")
      })
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
    if (!open || results.length === 0) {
      return
    }

    if (event.key === "ArrowDown") {
      event.preventDefault()
      setHighlightedIndex((current) => Math.min(current + 1, results.length - 1))
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      setHighlightedIndex((current) => Math.max(current - 1, 0))
    } else if (event.key === "Enter") {
      event.preventDefault()
      const lead = results[highlightedIndex]
      if (lead) {
        openLead(lead.id)
      }
    } else if (event.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative w-80">
      <div className="relative">
        <FiSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Buscar lead por nome ou empresa..."
          className="pl-8"
        />
        {loading && (
          <Spinner className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full right-0 left-0 z-50 mt-1 max-h-80 overflow-y-auto rounded-md border border-border bg-popover text-popover-foreground shadow-md">
          {results.map((lead, index) => (
            <button
              type="button"
              key={lead.id}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => openLead(lead.id)}
              onMouseEnter={() => setHighlightedIndex(index)}
              className={cn(
                "flex w-full flex-col gap-0.5 px-3 py-2 text-left",
                index === highlightedIndex ? "bg-accent" : "hover:bg-accent"
              )}
            >
              <span className="truncate text-sm text-foreground">{lead.company}</span>
              <span className="truncate text-xs text-muted-foreground">{lead.name}</span>
            </button>
          ))}
        </div>
      )}

      <LeadDetailDialog
        lead={selectedLead}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setSelectedLead(null)
          }
        }}
      />
    </div>
  )
}
