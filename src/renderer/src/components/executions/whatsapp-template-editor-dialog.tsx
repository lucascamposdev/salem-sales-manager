import { useEffect, useState } from "react"
import { toast } from "sonner"
import { FiEdit2, FiTrash2 } from "react-icons/fi"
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
import type { WhatsappTemplate } from "@shared/ipc/schemas/whatsapp-templates.schema"

export interface WhatsappTemplateEditorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  template: WhatsappTemplate | null
  onSaved: () => void
}

export function WhatsappTemplateEditorDialog({
  open,
  onOpenChange,
  template,
  onSaved
}: WhatsappTemplateEditorDialogProps): React.JSX.Element {
  const isEditMode = template !== null
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!open) {
      return
    }
    setTitle(template?.title ?? "")
    setContent(template?.content ?? "")
  }, [open, template])

  function resetAndClose(): void {
    onOpenChange(false)
  }

  async function handleSave(): Promise<void> {
    if (title.trim() === "") {
      toast.error("Dê um título para o template.")
      return
    }
    if (content.trim() === "") {
      toast.error("Escreva a mensagem do template.")
      return
    }

    setSaving(true)
    try {
      if (isEditMode && template) {
        await window.api.whatsappTemplates.update({
          id: template.id,
          title,
          content
        })
        toast.success("Template atualizado com sucesso.")
      } else {
        await window.api.whatsappTemplates.create({ title, content })
        toast.success("Template criado com sucesso.")
      }
      onSaved()
      resetAndClose()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao salvar o template."
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(): Promise<void> {
    if (!template) {
      return
    }
    setDeleting(true)
    try {
      await window.api.whatsappTemplates.delete({ id: template.id })
      toast.success("Template excluído.")
      onSaved()
      resetAndClose()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao excluir o template."
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && resetAndClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Editar template" : "Criar template"}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <FiEdit2 className="size-4 shrink-0 text-muted-foreground" />
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Título do template"
            />
          </div>
          <Textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Digite a mensagem... use {{company}}, {{name}} ou {{firstName}} pra inserir dados do lead"
            className="min-h-48"
          />
          <div className="flex items-center justify-between gap-2">
            {isEditMode ? (
              <Button
                variant="destructive"
                onClick={() => void handleDelete()}
                disabled={saving || deleting}
              >
                {deleting ? (
                  <Spinner className="size-4" />
                ) : (
                  <>
                    <FiTrash2 className="size-3.5" />
                    Excluir
                  </>
                )}
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={resetAndClose}
                disabled={saving || deleting}
              >
                Voltar
              </Button>
              <Button
                onClick={() => void handleSave()}
                disabled={saving || deleting}
                className="w-20"
              >
                {saving ? <Spinner className="size-4" /> : "Salvar"}
              </Button>
            </div>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
