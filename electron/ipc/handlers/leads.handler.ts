import { ipcMain } from "electron";
import {
  leadsOpenInChromeRequestSchema,
  leadsOpenInChromeResponseSchema,
  leadsUpdateTemperatureRequestSchema,
  leadsUpdateTemperatureResponseSchema,
} from "@shared/ipc/schemas/leads.schema";
import {
  leadsMoveStageRequestSchema,
  leadsMoveStageResponseSchema,
} from "@shared/ipc/schemas/lead-stage-move.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { updateLeadTemperature } from "../../main/leads-runner";
import { openLeadInChrome } from "../../main/open-lead-in-chrome";
import { moveLeadStage } from "../../main/stage-move-runner";
import { IpcChannels } from "../channels";

export function registerLeadsHandlers(): void {
  ipcMain.handle(
    IpcChannels.LEADS_UPDATE_TEMPERATURE,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof leadsUpdateTemperatureResponseSchema.parse>>> => {
      try {
        const input = leadsUpdateTemperatureRequestSchema.parse(rawPayload);
        const temperatureTitle = await updateLeadTemperature(input.leadId, input.leadExternalId, input.temperature);
        const data = leadsUpdateTemperatureResponseSchema.parse(temperatureTitle);
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.LEADS_OPEN_IN_CHROME,
    (_event, rawPayload): IpcResult<ReturnType<typeof leadsOpenInChromeResponseSchema.parse>> => {
      try {
        const input = leadsOpenInChromeRequestSchema.parse(rawPayload);
        openLeadInChrome(input.leadExternalId);
        const data = leadsOpenInChromeResponseSchema.parse(undefined);
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.LEADS_MOVE_STAGE,
    async (_event, rawPayload): Promise<IpcResult<ReturnType<typeof leadsMoveStageResponseSchema.parse>>> => {
      try {
        const input = leadsMoveStageRequestSchema.parse(rawPayload);
        const finalStageTitle = await moveLeadStage(
          input.leadId,
          input.leadExternalId,
          input.steps,
          () => undefined,
          () => undefined,
        );
        const data = leadsMoveStageResponseSchema.parse({ finalStageTitle });
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );
}
