import { ipcMain } from "electron";
import { logout } from "../../main/logout";
import { IpcChannels } from "../channels";

export function registerAuthHandlers(): void {
  ipcMain.on(IpcChannels.AUTH_LOGOUT, () => {
    logout();
  });
}
