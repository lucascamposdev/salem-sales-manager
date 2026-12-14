import { app } from "electron";
import { clearCrmSession } from "./clear-crm-session";

export function logout(): void {
  clearCrmSession();
  app.quit();
}
