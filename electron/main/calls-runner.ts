import {
  fetchSipCredentials,
  hangupCall as hangupCallApi,
  startCall as startCallApi,
  type ApiCallRecord,
  type ApiSipCredentials,
} from "@modules/crm/infrastructure/adapters/playwright/calls-api";
import { withCrmConnection } from "./crm-connection-queue";

export async function getSipConfig(): Promise<ApiSipCredentials> {
  return withCrmConnection((connection) => fetchSipCredentials(connection.context));
}

export async function startCall(phone: string, leadExternalId: string): Promise<ApiCallRecord> {
  return withCrmConnection((connection) => startCallApi(connection.context, { phone, leadExternalId }));
}

export async function hangupCall(externalVoipId: string): Promise<void> {
  return withCrmConnection((connection) => hangupCallApi(connection.context, externalVoipId));
}
