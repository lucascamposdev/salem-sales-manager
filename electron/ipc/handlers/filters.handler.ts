import { join } from "node:path";
import { ipcMain } from "electron";
import {
  filtersListRequestSchema,
  filtersListResponseSchema,
  filtersUpdateRequestSchema,
} from "@shared/ipc/schemas/filters.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "../../main/resolve-crm-data-directory";
import { IpcChannels } from "../channels";

export function registerFiltersHandlers(): void {
  ipcMain.handle(
    IpcChannels.FILTERS_LIST,
    (_event, rawPayload): IpcResult<ReturnType<typeof filtersListResponseSchema.parse>> => {
      try {
        filtersListRequestSchema.parse(rawPayload);
        const dataDirectory = resolveCrmDataDirectory();
        const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
        try {
          const data = filtersListResponseSchema.parse(store.listFilterSettings());
          return { ok: true, data };
        } finally {
          store.close();
        }
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(IpcChannels.FILTERS_UPDATE, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = filtersUpdateRequestSchema.parse(rawPayload);
      const dataDirectory = resolveCrmDataDirectory();
      const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
      try {
        store.setFilterSettings(input.id, { color: input.color, active: input.active });
        return { ok: true, data: undefined };
      } finally {
        store.close();
      }
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });
}
