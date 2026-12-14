import { z } from "zod";
import { createIpcResultSchema } from "../ipc-result";

export const noteContentBlockSchema = z.object({
  id: z.string(),
  type: z.string(),
  children: z.array(z.object({ text: z.string() })),
});

export const noteSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  createdByName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const noteDetailSchema = noteSummarySchema.extend({
  content: z.array(noteContentBlockSchema),
});

export const notesListRequestSchema = z.object({
  leadId: z.number().int(),
  leadExternalId: z.string(),
});
export const notesListResponseSchema = z.array(noteSummarySchema);
export const notesListResultSchema = createIpcResultSchema(notesListResponseSchema);

export const notesGetDetailRequestSchema = z.object({
  noteId: z.string(),
  leadId: z.number().int(),
});
export const notesGetDetailResponseSchema = noteDetailSchema;
export const notesGetDetailResultSchema = createIpcResultSchema(notesGetDetailResponseSchema);

export const notesCreateRequestSchema = z.object({
  leadId: z.number().int(),
  leadExternalId: z.string(),
  title: z.string().min(1),
  content: z.array(noteContentBlockSchema),
});
export const notesCreateResponseSchema = noteDetailSchema;
export const notesCreateResultSchema = createIpcResultSchema(notesCreateResponseSchema);

export const notesUpdateRequestSchema = z.object({
  noteId: z.string(),
  leadId: z.number().int(),
  title: z.string().min(1),
  content: z.array(noteContentBlockSchema),
});
export const notesUpdateResponseSchema = noteDetailSchema;
export const notesUpdateResultSchema = createIpcResultSchema(notesUpdateResponseSchema);

export type NoteContentBlock = z.infer<typeof noteContentBlockSchema>;
export type NoteSummary = z.infer<typeof noteSummarySchema>;
export type NoteDetail = z.infer<typeof noteDetailSchema>;
export type NotesListRequest = z.infer<typeof notesListRequestSchema>;
export type NotesGetDetailRequest = z.infer<typeof notesGetDetailRequestSchema>;
export type NotesCreateRequest = z.infer<typeof notesCreateRequestSchema>;
export type NotesUpdateRequest = z.infer<typeof notesUpdateRequestSchema>;
