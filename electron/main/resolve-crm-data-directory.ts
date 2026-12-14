import { join } from "node:path";
import { app } from "electron";

export function resolveCrmDataDirectory(): string {
  if (process.env.ELECTRON_RENDERER_URL) {
    return join(process.cwd(), "data");
  }
  return app.getPath("userData");
}
