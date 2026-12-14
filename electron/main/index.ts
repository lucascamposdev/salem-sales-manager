import { join } from "node:path";
import { app, BrowserWindow } from "electron";
import { registerAppHandlers } from "../ipc/handlers/app.handler";
import { registerAuthHandlers } from "../ipc/handlers/auth.handler";
import { registerCallsHandlers } from "../ipc/handlers/calls.handler";
import { registerCrmHandlers } from "../ipc/handlers/crm.handler";
import { registerExecutionsHandlers } from "../ipc/handlers/executions.handler";
import { registerFiltersHandlers } from "../ipc/handlers/filters.handler";
import { registerHomeHandlers } from "../ipc/handlers/home.handler";
import { registerIntegrationsHandlers } from "../ipc/handlers/integrations.handler";
import { registerLeadsHandlers } from "../ipc/handlers/leads.handler";
import { registerNotesHandlers } from "../ipc/handlers/notes.handler";
import { registerSettingsHandlers } from "../ipc/handlers/settings.handler";
import { registerStageHandlers } from "../ipc/handlers/stage.handler";
import { registerTagsHandlers } from "../ipc/handlers/tags.handler";
import { registerWhatsappHandlers } from "../ipc/handlers/whatsapp.handler";
import { registerWhatsappTemplatesHandlers } from "../ipc/handlers/whatsapp-templates.handler";
import { startAutoUpdater } from "./auto-updater";
import { clearCrmSession } from "./clear-crm-session";
import { startIntegrationsRunner } from "./integrations-runner";
import { runStartupChecks } from "./startup-checks";
import { createMainWindow } from "./windows/main-window";

function configurePlaywrightBrowsersPath(): void {
  if (app.isPackaged) {
    process.env.PLAYWRIGHT_BROWSERS_PATH = join(process.resourcesPath, "ms-playwright");
  }
}

function bootstrap(): void {
  configurePlaywrightBrowsersPath();
  registerAppHandlers();
  registerAuthHandlers();
  registerCallsHandlers();
  registerCrmHandlers();
  registerExecutionsHandlers();
  registerFiltersHandlers();
  registerHomeHandlers();
  registerIntegrationsHandlers();
  registerLeadsHandlers();
  registerNotesHandlers();
  registerSettingsHandlers();
  registerStageHandlers();
  registerTagsHandlers();
  registerWhatsappHandlers();
  registerWhatsappTemplatesHandlers();
  createMainWindow();
  startIntegrationsRunner();
  runStartupChecks();
  startAutoUpdater();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
}

void app.whenReady().then(bootstrap);

app.on("window-all-closed", () => {
  app.quit();
});

app.on("before-quit", () => {
  clearCrmSession();
});
