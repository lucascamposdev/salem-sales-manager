import { ipcMain } from "electron";
import {
  notesCreateRequestSchema,
  notesCreateResponseSchema,
  notesGetDetailRequestSchema,
  notesGetDetailResponseSchema,
  notesListRequestSchema,
  notesListResponseSchema,
  notesUpdateRequestSchema,
  notesUpdateResponseSchema,
} from "@shared/ipc/schemas/notes.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createLeadNote, getLeadNotes, getNoteDetail, updateLeadNote } from "../../main/notes-runner";
import { IpcChannels } from "../channels";

export function registerNotesHandlers(): void {
  ipcMain.handle(
    IpcChannels.NOTES_LIST,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof notesListResponseSchema.parse>>> => {
      try {
        const input = notesListRequestSchema.parse(rawPayload);
        const data = notesListResponseSchema.parse(await getLeadNotes(input.leadId, input.leadExternalId));
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.NOTES_GET_DETAIL,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof notesGetDetailResponseSchema.parse>>> => {
      try {
        const input = notesGetDetailRequestSchema.parse(rawPayload);
        const data = notesGetDetailResponseSchema.parse(await getNoteDetail(input.noteId, input.leadId));
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.NOTES_CREATE,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof notesCreateResponseSchema.parse>>> => {
      try {
        const input = notesCreateRequestSchema.parse(rawPayload);
        const data = notesCreateResponseSchema.parse(
          await createLeadNote(input.leadId, input.leadExternalId, input.title, input.content),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.NOTES_UPDATE,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof notesUpdateResponseSchema.parse>>> => {
      try {
        const input = notesUpdateRequestSchema.parse(rawPayload);
        const data = notesUpdateResponseSchema.parse(
          await updateLeadNote(input.noteId, input.leadId, input.title, input.content),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
