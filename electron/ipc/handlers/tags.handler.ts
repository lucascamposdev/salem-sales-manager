import { join } from "node:path";
import { ipcMain } from "electron";
import {
  tagsAddToLeadRequestSchema,
  tagsAddToLeadResponseSchema,
  tagsListResponseSchema,
  tagsRemoveFromLeadRequestSchema,
  tagsRemoveFromLeadResponseSchema,
} from "@shared/ipc/schemas/tags.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "../../main/resolve-crm-data-directory";
import { addLeadTag, removeLeadTag } from "../../main/tags-runner";
import { IpcChannels } from "../channels";

function withStore<T>(run: (store: ReturnType<typeof createCrmDataStore>) => T): T {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    return run(store);
  } finally {
    store.close();
  }
}

export function registerTagsHandlers(): void {
  ipcMain.handle(
    IpcChannels.TAGS_LIST,
    (): IpcResult<ReturnType<typeof tagsListResponseSchema.parse>> => {
      try {
        const data = tagsListResponseSchema.parse(withStore((store) => store.listAllTags()));
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.TAGS_ADD_TO_LEAD,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof tagsAddToLeadResponseSchema.parse>>> => {
      try {
        const input = tagsAddToLeadRequestSchema.parse(rawPayload);
        const data = tagsAddToLeadResponseSchema.parse(
          await addLeadTag(input.leadId, input.leadExternalId, input.tagId),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.TAGS_REMOVE_FROM_LEAD,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof tagsRemoveFromLeadResponseSchema.parse>>> => {
      try {
        const input = tagsRemoveFromLeadRequestSchema.parse(rawPayload);
        const data = tagsRemoveFromLeadResponseSchema.parse(
          await removeLeadTag(input.leadId, input.leadExternalId, input.tagId),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
