import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { noteContentToPlainText } from "@/lib/note-content"
import type { NoteSummary } from "@shared/ipc/schemas/notes.schema"

export interface NoteViewerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leadId: number
  note: NoteSummary | null
}

export function NoteViewerDialog({
  open,
  onOpenChange,
  leadId,
  note
}: NoteViewerDialogProps): React.JSX.Element {
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open || !note) {
      return
    }

    setLoading(true)
    window.api.notes
      .getDetail({ noteId: note.id, leadId })
      .then((detail) => setContent(noteContentToPlainText(detail.content)))
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Erro ao carregar a anotação.")
      })
      .finally(() => setLoading(false))
  }, [open, note, leadId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{note?.title}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-3">
          {note && (
            <span className="text-xs text-muted-foreground">
              Anotação criada em: {new Date(note.createdAt).toLocaleString("pt-BR")}
            </span>
          )}
          <div className="relative min-h-48 rounded-md border border-input bg-card px-3 py-2 text-sm whitespace-pre-wrap text-foreground">
            {loading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-md bg-card/90 backdrop-blur-sm">
                <Spinner className="size-5 text-foreground" />
                <span className="text-sm text-muted-foreground">Carregando conteúdo da nota...</span>
              </div>
            ) : (
              content
            )}
          </div>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Fechar
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
