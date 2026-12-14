import { useState } from "react"
import { FiChevronRight, FiFileText, FiPlus } from "react-icons/fi"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { NoteEditorDialog } from "@/components/home/note-editor-dialog"
import { NoteViewerDialog } from "@/components/home/note-viewer-dialog"
import type { NoteSummary } from "@shared/ipc/schemas/notes.schema"
import type { StageLead } from "@shared/ipc/schemas/stage.schema"

export interface LeadNotesTabProps {
  lead: StageLead
  notes: NoteSummary[]
  loading: boolean
  onReload?: () => void
  readOnly?: boolean
}

export function LeadNotesTab({
  lead,
  notes,
  loading,
  onReload,
  readOnly = false
}: LeadNotesTabProps): React.JSX.Element {
  const [editorOpen, setEditorOpen] = useState(false)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [selectedNote, setSelectedNote] = useState<NoteSummary | null>(null)

  function openCreate(): void {
    setSelectedNote(null)
    setEditorOpen(true)
  }

  function openNote(note: NoteSummary): void {
    setSelectedNote(note)
    if (readOnly) {
      setViewerOpen(true)
    } else {
      setEditorOpen(true)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center gap-2">
        <h3 className="shrink-0 text-lg font-semibold text-foreground">Notas</h3>
        {!readOnly && (
          <div className="ml-auto">
            <Button size="sm" onClick={openCreate}>
              <FiPlus className="size-3.5" />
              Criar Anotação
            </Button>
          </div>
        )}
      </div>

      <div className="w-full overflow-hidden rounded-md border border-border">
        <table className="w-full table-fixed border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th
                className={cn(
                  "px-3 py-2 text-left text-sm font-semibold text-foreground",
                  readOnly ? "w-[64%]" : "w-[46%]"
                )}
              >
                Nome
              </th>
              {!readOnly && (
                <th className="w-[26%] px-3 py-2 text-left text-sm font-semibold text-foreground">
                  Criada por
                </th>
              )}
              <th
                className={cn(
                  "px-3 py-2 text-left text-sm font-semibold text-foreground",
                  readOnly ? "w-[30%]" : "w-[22%]"
                )}
              >
                Data de criação
              </th>
              <th className="w-[6%] px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={readOnly ? 3 : 4}
                  className="px-3 py-8 text-center text-sm text-muted-foreground"
                >
                  <span className="inline-flex items-center gap-2">
                    <Spinner className="size-4" />
                    Buscando anotações no CRM...
                  </span>
                </td>
              </tr>
            ) : notes.length === 0 ? (
              <tr>
                <td
                  colSpan={readOnly ? 3 : 4}
                  className="px-3 py-6 text-center text-sm text-muted-foreground"
                >
                  Nenhuma anotação ainda.
                </td>
              </tr>
            ) : (
              notes.map((note) => (
                <tr
                  key={note.id}
                  onClick={() => openNote(note)}
                  className="cursor-pointer border-b border-border/60 last:border-b-0 hover:bg-accent"
                >
                  <td className="truncate px-3 py-2.5">
                    <span className="flex min-w-0 items-center gap-2">
                      <FiFileText className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate">{note.title}</span>
                    </span>
                  </td>
                  {!readOnly && (
                    <td className="truncate px-3 py-2.5 text-muted-foreground">
                      {note.createdByName ?? "—"}
                    </td>
                  )}
                  <td className="truncate px-3 py-2.5 text-muted-foreground">
                    {new Date(note.createdAt).toLocaleString("pt-BR")}
                  </td>
                
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {readOnly ? (
        <NoteViewerDialog
          open={viewerOpen}
          onOpenChange={setViewerOpen}
          leadId={lead.id}
          note={selectedNote}
        />
      ) : (
        <NoteEditorDialog
          open={editorOpen}
          onOpenChange={setEditorOpen}
          leadId={lead.id}
          leadExternalId={lead.externalId}
          note={selectedNote}
          onSaved={() => onReload?.()}
        />
      )}
    </div>
  )
}
