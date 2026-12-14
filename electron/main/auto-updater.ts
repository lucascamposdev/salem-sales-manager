import { app } from "electron";
import { autoUpdater } from "electron-updater";

export function startAutoUpdater(): void {
  if (!app.isPackaged) {
    return;
  }

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.checkForUpdatesAndNotify().catch((error: unknown) => {
    console.error("[auto-updater] falha ao checar atualizações:", error);
  });
}
