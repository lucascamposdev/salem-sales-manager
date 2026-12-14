import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Spinner } from "@/components/ui/spinner"
import { TagBadge } from "@/components/home/tag-badge"
import type { StageLeadTag } from "@shared/ipc/schemas/stage.schema"
import { FiPlus } from "react-icons/fi"

export interface AddTagControlProps {
  tags: StageLeadTag[]
  onToggleTag: (tag: StageLeadTag) => void
}

export function AddTagControl({
  tags,
  onToggleTag
}: AddTagControlProps): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [allTags, setAllTags] = useState<StageLeadTag[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }
    setLoading(true)
    window.api.tags
      .list()
      .then(setAllTags)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error ? error.message : "Erro ao carregar as tags."
        )
      })
      .finally(() => setLoading(false))
  }, [open])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Adicionar tag"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm border border-input text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <FiPlus className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="flex max-h-72 w-56 flex-col gap-1 overflow-y-auto p-2"
      >
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <Spinner className="size-4 text-muted-foreground" />
          </div>
        ) : allTags.length === 0 ? (
          <span className="px-2 py-1 text-xs text-muted-foreground">
            Nenhuma tag cadastrada.
          </span>
        ) : (
          allTags.map((tag) => (
            <TagBadge
              key={tag.id}
              title={tag.title}
              color={tag.color}
              selected={tags.some((leadTag) => leadTag.id === tag.id)}
              onClick={() => {
                setOpen(false)
                onToggleTag(tag)
              }}
              className="w-full justify-start"
            />
          ))
        )}
      </PopoverContent>
    </Popover>
  )
}
