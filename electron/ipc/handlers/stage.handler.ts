import { join } from "node:path";
import { ipcMain } from "electron";
import {
  stageGetLeadRequestSchema,
  stageGetLeadResponseSchema,
  stageGetLeadsRequestSchema,
  stageGetLeadsResponseSchema,
  stageSearchLeadsRequestSchema,
  stageSearchLeadsResponseSchema,
} from "@shared/ipc/schemas/stage.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "../../main/resolve-crm-data-directory";
import { IpcChannels } from "../channels";

export function registerStageHandlers(): void {
  ipcMain.handle(
    IpcChannels.STAGE_GET_LEADS,
    (_event, rawPayload): IpcResult<ReturnType<typeof stageGetLeadsResponseSchema.parse>> => {
      try {
        const input = stageGetLeadsRequestSchema.parse(rawPayload);
        const dataDirectory = resolveCrmDataDirectory();
        const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
        try {
          const data = stageGetLeadsResponseSchema.parse(store.getStageLeads(input.stageId, input.filterId));
          return { ok: true, data };
        } finally {
          store.close();
        }
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.STAGE_GET_LEAD,
    (_event, rawPayload): IpcResult<ReturnType<typeof stageGetLeadResponseSchema.parse>> => {
      try {
        const input = stageGetLeadRequestSchema.parse(rawPayload);
        const dataDirectory = resolveCrmDataDirectory();
        const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
        try {
          const data = stageGetLeadResponseSchema.parse(store.getLeadById(input.leadId));
          return { ok: true, data };
        } finally {
          store.close();
        }
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.STAGE_SEARCH_LEADS,
    (_event, rawPayload): IpcResult<ReturnType<typeof stageSearchLeadsResponseSchema.parse>> => {
      try {
        const input = stageSearchLeadsRequestSchema.parse(rawPayload);
        const dataDirectory = resolveCrmDataDirectory();
        const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
        try {
          const data = stageSearchLeadsResponseSchema.parse(store.searchLeads(input.query));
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
