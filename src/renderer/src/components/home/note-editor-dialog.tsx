import { useEffect, useState } from "react"
import { toast } from "sonner"
import { FiEdit2 } from "react-icons/fi"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { noteContentToPlainText, plainTextToNoteContent } from "@/lib/note-content"
import type { NoteContentBlock, NoteSummary } from "@shared/ipc/schemas/notes.schema"

export interface NoteDraftSave {
  noteId: string | null
  title: string
  content: NoteContentBlock[]
}

export interface NoteEditorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leadId: number
  leadExternalId: string
  note: NoteSummary | null
  onSaved?: () => void
  draftContent?: { title: string; content: NoteContentBlock[] } | undefined
  onSaveDraft?: (input: NoteDraftSave) => void
}

export function NoteEditorDialog({
  open,
  onOpenChange,
  leadId,
  leadExternalId,
  note,
  onSaved,
  draftContent,
  onSaveDraft
}: NoteEditorDialogProps): React.JSX.Element {
  const isEditMode = note !== null
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }

    if (note === null) {
      setTitle("")
      setContent("")
      return
    }

    if (draftContent) {
      setTitle(draftContent.title)
      setContent(noteContentToPlainText(draftContent.content))
      return
    }

    setLoading(true)
    window.api.notes
      .getDetail({ noteId: note.id, leadId })
      .then((detail) => {
        setTitle(detail.title)
        setContent(noteContentToPlainText(detail.content))
      })
      .catch((error: unknown) => {
        toast.error(error instanceof Error ? error.message : "Erro ao carregar a anotação.")
      })
      .finally(() => setLoading(false))
  }, [open, note, leadId, draftContent])

  async function handleSave(): Promise<void> {
    if (title.trim() === "") {
      toast.error("Dê um título para a anotação.")
      return
    }

    const blocks = plainTextToNoteContent(content)

    if (onSaveDraft) {
      onSaveDraft({ noteId: isEditMode && note ? note.id : null, title, content: blocks })
      onSaved?.()
      onOpenChange(false)
      return
    }

    setSaving(true)
    try {
      if (isEditMode && note) {
        await window.api.notes.update({ noteId: note.id, leadId, title, content: blocks })
        toast.success("Anotação atualizada com sucesso.")
      } else {
        await window.api.notes.create({ leadId, leadExternalId, title, content: blocks })
        toast.success("Anotação criada com sucesso.")
      }
      onSaved?.()
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao salvar a anotação.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Editar anotação" : "Criar anotação"}</DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <FiEdit2 className="size-4 shrink-0 text-muted-foreground" />
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Título da anotação"
              disabled={loading}
            />
          </div>
          {isEditMode && note && (
            <span className="text-xs text-muted-foreground">
              Anotação criada em: {new Date(note.createdAt).toLocaleString("pt-BR")}
            </span>
          )}
          <div className="relative">
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Comece a escrever..."
              disabled={loading}
              className="min-h-48"
            />
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-md bg-card/90 backdrop-blur-sm">
                <Spinner className="size-5 text-foreground" />
                <span className="text-sm text-muted-foreground">Carregando conteúdo da nota...</span>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Voltar
            </Button>
            <Button onClick={() => void handleSave()} disabled={loading || saving} className="w-20">
              {saving ? <Spinner className="size-4" /> : "Salvar"}
            </Button>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
