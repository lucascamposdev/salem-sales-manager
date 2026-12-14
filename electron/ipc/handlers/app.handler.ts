import { app, ipcMain } from "electron";
import {
  appEchoRequestSchema,
  appEchoResponseSchema,
  appGetVersionRequestSchema,
  appGetVersionResponseSchema,
} from "@shared/ipc/schemas/app.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { IpcChannels } from "../channels";

export function registerAppHandlers(): void {
  ipcMain.handle(IpcChannels.APP_GET_VERSION, (_event, rawPayload): IpcResult<{ version: string }> => {
    try {
      appGetVersionRequestSchema.parse(rawPayload);
      const data = appGetVersionResponseSchema.parse({ version: app.getVersion() });
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });

  ipcMain.handle(
    IpcChannels.APP_ECHO,
    (_event, rawPayload): IpcResult<{ message: string; receivedAt: string }> => {
      try {
        const payload = appEchoRequestSchema.parse(rawPayload);
        const data = appEchoResponseSchema.parse({
          message: payload.message,
          receivedAt: new Date().toISOString(),
        });
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
