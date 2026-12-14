import type { NoteContentBlock } from "@shared/ipc/schemas/notes.schema"

export function noteContentToPlainText(blocks: NoteContentBlock[]): string {
  return blocks.map((block) => block.children.map((child) => child.text).join("")).join("\n")
}

export function plainTextToNoteContent(text: string): NoteContentBlock[] {
  const lines = text.split("\n")
  return lines.map((line) => ({
    id: Math.random().toString(36).slice(2, 12),
    type: "p",
    children: [{ text: line }]
  }))
}
