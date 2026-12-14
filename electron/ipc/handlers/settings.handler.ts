import { join } from "node:path";
import { ipcMain } from "electron";
import {
  settingsGetRequestSchema,
  settingsGetResponseSchema,
  settingsUpdateRequestSchema,
} from "@shared/ipc/schemas/settings.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "../../main/resolve-crm-data-directory";
import { IpcChannels } from "../channels";

export function registerSettingsHandlers(): void {
  ipcMain.handle(
    IpcChannels.SETTINGS_GET,
    (_event, rawPayload): IpcResult<ReturnType<typeof settingsGetResponseSchema.parse>> => {
      try {
        settingsGetRequestSchema.parse(rawPayload);
        const dataDirectory = resolveCrmDataDirectory();
        const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
        try {
          const data = settingsGetResponseSchema.parse({
            defaultLeadCount: store.getDefaultLeadCount(),
            autoStartCalls: store.getAutoStartCalls(),
            whatsappToken: store.getWhatsappToken(),
            whatsappInstanceId: store.getWhatsappInstanceId(),
            whatsappAlwaysSendMessage: store.getWhatsappAlwaysSendMessage(),
          });
          return { ok: true, data };
        } finally {
          store.close();
        }
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(IpcChannels.SETTINGS_UPDATE, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = settingsUpdateRequestSchema.parse(rawPayload);
      const dataDirectory = resolveCrmDataDirectory();
      const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
      try {
        store.setDefaultLeadCount(input.defaultLeadCount);
        store.setAutoStartCalls(input.autoStartCalls);
        store.setWhatsappToken(input.whatsappToken);
        store.setWhatsappInstanceId(input.whatsappInstanceId);
        store.setWhatsappAlwaysSendMessage(input.whatsappAlwaysSendMessage);
        return { ok: true, data: undefined };
      } finally {
        store.close();
      }
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });
}
