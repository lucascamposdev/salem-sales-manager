import type { SalemSalesManagerApi } from "@shared/ipc/preload-api.types";

declare global {
  interface Window {
    api: SalemSalesManagerApi;
  }
}

export {};
