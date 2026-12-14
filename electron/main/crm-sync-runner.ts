import { join } from "node:path";
import { BrowserWindow } from "electron";
import type { BrowserContext } from "playwright";
import { syncCrmData, type CrmSyncSummary } from "@modules/crm/application/sync-crm-data";
import { retryForever } from "@modules/crm/infrastructure/adapters/playwright/http-retry";
import type { CrmSyncProgressEvent } from "@shared/ipc/schemas/crm.schema";
import { IpcChannels } from "../ipc/channels";
import { withCrmConnection } from "./crm-connection-queue";

function broadcastSyncProgress(event: CrmSyncProgressEvent): void {
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(IpcChannels.CRM_SYNC_PROGRESS, event);
  }
}

function runSyncWithProgress(context: BrowserContext, databaseFilePath: string): Promise<CrmSyncSummary> {
  return syncCrmData(context, databaseFilePath, broadcastSyncProgress);
}

function withSyncRetry<T>(run: () => Promise<T>): Promise<T> {
  return retryForever(run, () => {
    broadcastSyncProgress({ phase: "error", message: "Erro ao sincronizar, tentando novamente." });
  });
}

export async function runCrmSync(): Promise<CrmSyncSummary> {
  return withSyncRetry(() =>
    withCrmConnection((connection, dataDirectory) =>
      runSyncWithProgress(connection.context, join(dataDirectory, "crm-data.sqlite")),
    ),
  );
}

export async function runCrmAutoSyncAfterLogin(): Promise<CrmSyncSummary | null> {
  return withSyncRetry(() =>
    withCrmConnection(async (connection, dataDirectory) => {
      if (!connection.didLogin) {
        return null;
      }

      return runSyncWithProgress(connection.context, join(dataDirectory, "crm-data.sqlite"));
    }),
  );
}
