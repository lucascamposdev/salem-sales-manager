import { ipcMain } from "electron";
import {
  crmAutoSyncRequestSchema,
  crmAutoSyncResponseSchema,
  crmSyncRequestSchema,
  crmSyncResponseSchema,
} from "@shared/ipc/schemas/crm.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { runCrmAutoSyncAfterLogin, runCrmSync } from "../../main/crm-sync-runner";
import { IpcChannels } from "../channels";

export function registerCrmHandlers(): void {
  ipcMain.handle(
    IpcChannels.CRM_SYNC,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof crmSyncResponseSchema.parse>>> => {
      try {
        crmSyncRequestSchema.parse(rawPayload);
        const summary = await runCrmSync();
        const data = crmSyncResponseSchema.parse(summary);
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.CRM_AUTO_SYNC,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof crmAutoSyncResponseSchema.parse>>> => {
      try {
        crmAutoSyncRequestSchema.parse(rawPayload);
        const summary = await runCrmAutoSyncAfterLogin();
        const data = crmAutoSyncResponseSchema.parse(summary);
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
