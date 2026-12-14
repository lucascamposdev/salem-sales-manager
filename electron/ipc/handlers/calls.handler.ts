import { ipcMain } from "electron";
import {
  callsHangupRequestSchema,
  callsHangupResponseSchema,
  callsSipConfigSchema,
  callsStartRequestSchema,
  callsStartResponseSchema,
} from "@shared/ipc/schemas/calls.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { getSipConfig, hangupCall, startCall } from "../../main/calls-runner";
import { IpcChannels } from "../channels";

export function registerCallsHandlers(): void {
  ipcMain.handle(
    IpcChannels.CALLS_GET_SIP_CONFIG,
    async (): Promise<IpcResult<ReturnType<typeof callsSipConfigSchema.parse>>> => {
      try {
        const data = callsSipConfigSchema.parse(await getSipConfig());
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.CALLS_START,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof callsStartResponseSchema.parse>>> => {
      try {
        const input = callsStartRequestSchema.parse(rawPayload);
        const data = callsStartResponseSchema.parse(await startCall(input.phone, input.leadExternalId));
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.CALLS_HANGUP,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof callsHangupResponseSchema.parse>>> => {
      try {
        const input = callsHangupRequestSchema.parse(rawPayload);
        await hangupCall(input.externalVoipId);
        return { ok: true, data: undefined };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
