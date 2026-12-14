import { ipcMain } from "electron";
import { integrationsSnapshotSchema } from "@shared/ipc/schemas/integrations.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { getIntegrationsSnapshot } from "../../main/integrations-runner";
import { IpcChannels } from "../channels";

export function registerIntegrationsHandlers(): void {
  ipcMain.handle(
    IpcChannels.INTEGRATIONS_LIST,
    (): IpcResult<ReturnType<typeof integrationsSnapshotSchema.parse>> => {
      try {
        const data = integrationsSnapshotSchema.parse(getIntegrationsSnapshot());
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
