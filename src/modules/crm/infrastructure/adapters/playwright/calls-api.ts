import type { BrowserContext } from "playwright";
import { requestJson } from "./http-retry";

const API_BASE_URL = "https://mktlab.app/crm/api";

export interface ApiSipCredentials {
  extension: string;
  password: string;
  domain: string;
}

export interface ApiCallRecord {
  id: string;
  externalVoipId: string | null;
}

async function getJson<T>(context: BrowserContext, url: string): Promise<T> {
  return requestJson<T>(() => context.request.get(url), url);
}

export async function fetchSipCredentials(context: BrowserContext): Promise<ApiSipCredentials> {
  return getJson<ApiSipCredentials>(context, `${API_BASE_URL}/api4com-provider/sip-credentials`);
}

export async function startCall(
  context: BrowserContext,
  input: { phone: string; leadExternalId: string },
): Promise<ApiCallRecord> {
  const response = await context.request.post(`${API_BASE_URL}/calls`, {
    data: {
      phone: input.phone,
      targetType: "LEAD",
      targetId: input.leadExternalId,
      tenantContactId: null,
      provider: "API4COM",
    },
  });
  if (!response.ok()) {
    throw new Error(`Falha ao iniciar a ligação: HTTP ${String(response.status())}`);
  }
  return (await response.json()) as ApiCallRecord;
}

export async function hangupCall(context: BrowserContext, externalVoipId: string): Promise<void> {
  const response = await context.request.post(
    `${API_BASE_URL}/api4com-provider/calls/${externalVoipId}/hangup`,
    { data: {} },
  );
  if (!response.ok()) {
    throw new Error(`Falha ao encerrar a ligação: HTTP ${String(response.status())}`);
  }
}
