import { BrowserWindow, ipcMain } from "electron";
import type { LoginConfirmationWaiter } from "@modules/crm/infrastructure/adapters/playwright/crm-connection";
import { IpcChannels } from "../../ipc/channels";

function broadcast(channel: string): void {
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(channel);
  }
}

let unconsumedClicks = 0;
let resolvePendingClick: (() => void) | null = null;
let listenerRegistered = false;

function ensureClickListener(): void {
  if (listenerRegistered) {
    return;
  }
  listenerRegistered = true;
  ipcMain.on(IpcChannels.LOGIN_CONFIRM, () => {
    if (resolvePendingClick) {
      const resolve = resolvePendingClick;
      resolvePendingClick = null;
      resolve();
    } else {
      unconsumedClicks += 1;
    }
  });
}

function waitForNextClick(): Promise<void> {
  if (unconsumedClicks > 0) {
    unconsumedClicks -= 1;
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    resolvePendingClick = resolve;
  });
}

export function notifyLoginRequiredElectron(): void {
  ensureClickListener();
  unconsumedClicks = 0;
  broadcast(IpcChannels.LOGIN_REQUIRED);
}

export const waitForManualLoginConfirmationElectron: LoginConfirmationWaiter = async (checkSuccess) => {
  ensureClickListener();

  for (;;) {
    await waitForNextClick();

    if (checkSuccess()) {
      broadcast(IpcChannels.LOGIN_SUCCEEDED);
      return;
    }

    broadcast(IpcChannels.LOGIN_FAILED);
  }
};
