import { join } from "node:path";
import { ipcMain } from "electron";
import { homeGetDataRequestSchema, homeGetDataResponseSchema } from "@shared/ipc/schemas/home.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "../../main/resolve-crm-data-directory";
import { IpcChannels } from "../channels";

export function registerHomeHandlers(): void {
  ipcMain.handle(
    IpcChannels.HOME_GET_DATA,
    (_event, rawPayload): IpcResult<ReturnType<typeof homeGetDataResponseSchema.parse>> => {
      try {
        homeGetDataRequestSchema.parse(rawPayload);
        const dataDirectory = resolveCrmDataDirectory();
        const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
        try {
          const data = homeGetDataResponseSchema.parse(store.getHomeData());
          return { ok: true, data };
        } finally {
          store.close();
        }
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
