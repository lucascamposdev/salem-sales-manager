import { useEffect, useState } from "react"
import { toast } from "sonner"
import { FiHelpCircle, FiPlus } from "react-icons/fi"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip"
import { WhatsappTemplateEditorDialog } from "@/components/executions/whatsapp-template-editor-dialog"
import { WHATSAPP_TEMPLATE_PLACEHOLDERS } from "@/lib/whatsapp-template"
import type { WhatsappTemplate } from "@shared/ipc/schemas/whatsapp-templates.schema"

export interface WhatsappTemplatesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WhatsappTemplatesDialog({
  open,
  onOpenChange
}: WhatsappTemplatesDialogProps): React.JSX.Element {
  const [templates, setTemplates] = useState<WhatsappTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [editorOpen, setEditorOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] =
    useState<WhatsappTemplate | null>(null)

  function openCreate(): void {
    setSelectedTemplate(null)
    setEditorOpen(true)
  }

  function openEdit(template: WhatsappTemplate): void {
    setSelectedTemplate(template)
    setEditorOpen(true)
  }

  function loadTemplates(): void {
    setLoading(true)
    window.api.whatsappTemplates
      .list()
      .then(setTemplates)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os templates."
        )
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!open) {
      return
    }
    loadTemplates()
  }, [open])

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <div className="relative">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="Ajuda sobre placeholders"
                  className="absolute top-3 right-3 z-10 rounded-sm p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <FiHelpCircle className="size-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="w-72 p-3">
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="pb-1 text-left font-semibold text-foreground">
                        Placeholder
                      </th>
                      <th className="pb-1 text-left font-semibold text-foreground">
                        Exibe
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {WHATSAPP_TEMPLATE_PLACEHOLDERS.map((placeholder) => (
                      <tr key={placeholder.token}>
                        <td className="py-1 pr-2 font-mono text-foreground">
                          {placeholder.token}
                        </td>
                        <td className="py-1 text-muted-foreground">
                          {placeholder.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TooltipContent>
            </Tooltip>

            <DialogHeader>
              <DialogTitle>Templates de WhatsApp</DialogTitle>
            </DialogHeader>
            <DialogBody className="flex flex-col gap-3">
              <div className="flex items-center justify-end">
                <Button size="sm" onClick={openCreate}>
                  <FiPlus className="size-3.5" />
                  Criar Template
                </Button>
              </div>

              <div className="w-full overflow-hidden rounded-md border border-border">
                <table className="w-full table-fixed border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="px-3 py-2 text-left text-sm font-semibold text-foreground">
                        Título
                      </th>
                      <th className="w-40 px-3 py-2 text-left text-sm font-semibold text-foreground">
                        Data de criação
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td
                          colSpan={2}
                          className="px-3 py-8 text-center text-sm text-muted-foreground"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Spinner className="size-4" />
                            Carregando templates...
                          </span>
                        </td>
                      </tr>
                    ) : templates.length === 0 ? (
                      <tr>
                        <td
                          colSpan={2}
                          className="px-3 py-6 text-center text-sm text-muted-foreground"
                        >
                          Nenhum template criado ainda.
                        </td>
                      </tr>
                    ) : (
                      templates.map((template) => (
                        <tr
                          key={template.id}
                          onClick={() => openEdit(template)}
                          className="cursor-pointer border-b border-border/60 last:border-b-0 hover:bg-accent"
                        >
                          <td className="truncate px-3 py-2.5">
                            {template.title}
                          </td>
                          <td className="truncate px-3 py-2.5 text-muted-foreground">
                            {new Date(template.createdAt).toLocaleString(
                              "pt-BR"
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </DialogBody>
          </div>
        </DialogContent>
      </Dialog>

      <WhatsappTemplateEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        template={selectedTemplate}
        onSaved={loadTemplates}
      />
    </>
  )
}
