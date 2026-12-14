import { join } from "node:path";
import { ipcMain } from "electron";
import {
  executionsAddRequestSchema,
  executionsListRequestSchema,
  executionsListResponseSchema,
  executionsRemoveAllRequestSchema,
  executionsRemoveRequestSchema,
  executionsSetExecutionsRequestSchema,
} from "@shared/ipc/schemas/executions.schema";
import { executionsSaveLeadExecutionRequestSchema } from "@shared/ipc/schemas/lead-execution.schema";
import { toSerializableIpcError } from "@shared/ipc/ipc-error";
import type { IpcResult } from "@shared/ipc/ipc-result";
import { createCrmDataStore } from "@modules/crm/infrastructure/persistence/crm-data-store";
import { resolveCrmDataDirectory } from "../../main/resolve-crm-data-directory";
import { IpcChannels } from "../channels";

function withStore<T>(run: (store: ReturnType<typeof createCrmDataStore>) => T): T {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    return run(store);
  } finally {
    store.close();
  }
}

export function registerExecutionsHandlers(): void {
  ipcMain.handle(
    IpcChannels.EXECUTIONS_LIST,
    (_event, rawPayload): IpcResult<ReturnType<typeof executionsListResponseSchema.parse>> => {
      try {
        const input = executionsListRequestSchema.parse(rawPayload);
        const data = executionsListResponseSchema.parse(
          withStore((store) => store.listExecutionQueue(input.period)),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(IpcChannels.EXECUTIONS_ADD, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = executionsAddRequestSchema.parse(rawPayload);
      withStore((store) => store.addToExecutionQueue(input.leadIds));
      return { ok: true, data: undefined };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });

  ipcMain.handle(IpcChannels.EXECUTIONS_REMOVE, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = executionsRemoveRequestSchema.parse(rawPayload);
      withStore((store) => store.removeFromExecutionQueue(input.period, input.leadId));
      return { ok: true, data: undefined };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });

  ipcMain.handle(IpcChannels.EXECUTIONS_REMOVE_ALL, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = executionsRemoveAllRequestSchema.parse(rawPayload);
      withStore((store) => store.removeFromAllExecutionQueues(input.leadId));
      return { ok: true, data: undefined };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });

  ipcMain.handle(IpcChannels.EXECUTIONS_SET_EXECUTIONS, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = executionsSetExecutionsRequestSchema.parse(rawPayload);
      withStore((store) => store.setExecutionExecutions(input.period, input.leadId, input.executions));
      return { ok: true, data: undefined };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });

  ipcMain.handle(IpcChannels.EXECUTIONS_SAVE_LEAD_EXECUTION, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = executionsSaveLeadExecutionRequestSchema.parse(rawPayload);
      withStore((store) => store.enqueueLeadExecutionUpdate(input.leadId, JSON.stringify(input.payload)));
      return { ok: true, data: undefined };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });
}
