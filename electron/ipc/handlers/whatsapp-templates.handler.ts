import { join } from "node:path";
import { ipcMain } from "electron";
import {
  whatsappTemplatesCreateRequestSchema,
  whatsappTemplatesCreateResponseSchema,
  whatsappTemplatesDeleteRequestSchema,
  whatsappTemplatesDeleteResponseSchema,
  whatsappTemplatesListResponseSchema,
  whatsappTemplatesUpdateRequestSchema,
  whatsappTemplatesUpdateResponseSchema,
} from "@shared/ipc/schemas/whatsapp-templates.schema";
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

export function registerWhatsappTemplatesHandlers(): void {
  ipcMain.handle(
    IpcChannels.WHATSAPP_TEMPLATES_LIST,
    (): IpcResult<ReturnType<typeof whatsappTemplatesListResponseSchema.parse>> => {
      try {
        const data = whatsappTemplatesListResponseSchema.parse(
          withStore((store) => store.listWhatsappTemplates()),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.WHATSAPP_TEMPLATES_CREATE,
    (_event, rawPayload): IpcResult<ReturnType<typeof whatsappTemplatesCreateResponseSchema.parse>> => {
      try {
        const input = whatsappTemplatesCreateRequestSchema.parse(rawPayload);
        const data = whatsappTemplatesCreateResponseSchema.parse(
          withStore((store) => store.createWhatsappTemplate(input.title, input.content)),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(
    IpcChannels.WHATSAPP_TEMPLATES_UPDATE,
    (_event, rawPayload): IpcResult<ReturnType<typeof whatsappTemplatesUpdateResponseSchema.parse>> => {
      try {
        const input = whatsappTemplatesUpdateRequestSchema.parse(rawPayload);
        const data = whatsappTemplatesUpdateResponseSchema.parse(
          withStore((store) => store.updateWhatsappTemplate(input.id, input.title, input.content)),
        );
        return { ok: true, data };
      } catch (error) {
        return { ok: false, error: toSerializableIpcError(error) };
      }
    },
  );

  ipcMain.handle(IpcChannels.WHATSAPP_TEMPLATES_DELETE, (_event, rawPayload): IpcResult<undefined> => {
    try {
      const input = whatsappTemplatesDeleteRequestSchema.parse(rawPayload);
      withStore((store) => store.deleteWhatsappTemplate(input.id));
      const data = whatsappTemplatesDeleteResponseSchema.parse(undefined);
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: toSerializableIpcError(error) };
    }
  });
}
