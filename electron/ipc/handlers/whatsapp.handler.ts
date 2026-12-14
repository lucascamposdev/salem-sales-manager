import { ipcMain } from "electron";
import {
  whatsappTestConnectionRequestSchema,
  whatsappTestConnectionResponseSchema,
} from "@shared/ipc/schemas/whatsapp.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createWApiProvider } from "@modules/whatsapp/infrastructure/adapters/wapi/wapi-provider";
import { IpcChannels } from "../channels";

export function registerWhatsappHandlers(): void {
  ipcMain.handle(
    IpcChannels.WHATSAPP_TEST_CONNECTION,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof whatsappTestConnectionResponseSchema.parse>>> => {
      try {
        const input = whatsappTestConnectionRequestSchema.parse(rawPayload);
        const provider = createWApiProvider({ token: input.token, instanceId: input.instanceId });
        const status = await provider.getConnectionStatus();
        const data = whatsappTestConnectionResponseSchema.parse({ connected: status === "CONNECTED" });
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
