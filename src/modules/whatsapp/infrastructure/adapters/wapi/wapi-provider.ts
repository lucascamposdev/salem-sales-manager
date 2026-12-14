import type { WhatsAppProvider } from "@modules/whatsapp/domain/whatsapp-provider.interface";
import type {
  ConnectionStatus,
  SendMessageParams,
  SendMessageResult,
  WhatsAppCapabilities,
} from "@modules/whatsapp/domain/whatsapp.types";

const BASE_URL = "https://api.w-api.app/v1";

export interface WApiConfig {
  token: string;
  instanceId: string;
}

export class WApiRequestError extends Error {
  constructor(
    public readonly status: number,
    path: string,
  ) {
    super(`W-API retornou HTTP ${status} em ${path}`);
    this.name = "WApiRequestError";
  }
}

async function wapiRequest<T>(
  config: WApiConfig,
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set("instanceId", config.instanceId);

  const response = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${config.token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!response.ok) {
    throw new WApiRequestError(response.status, path);
  }

  return (await response.json()) as T;
}

export function createWApiProvider(config: WApiConfig): WhatsAppProvider {
  return {
    getCapabilities(): WhatsAppCapabilities {
      return {
        supportsDeliveryStatus: false,
        supportsReadReceipt: false,
      };
    },

    async connect(): Promise<void> {
      await wapiRequest(config, "GET", "/instance/restart");
    },

    async disconnect(): Promise<void> {
      await wapiRequest(config, "GET", "/instance/disconnect");
    },

    async getConnectionStatus(): Promise<ConnectionStatus> {
      const result = await wapiRequest<{ connected: boolean }>(config, "GET", "/instance/status-instance");
      return result.connected ? "CONNECTED" : "DISCONNECTED";
    },

    async sendText(params: SendMessageParams): Promise<SendMessageResult> {
      const result = await wapiRequest<{ messageId: string }>(config, "POST", "/message/send-text", {
        phone: params.phone,
        message: params.message,
        messageId: params.externalId,
      });
      return {
        messageId: result.messageId,
        status: "SENT",
        provider: "wapi",
      };
    },
  };
}
