import type { BrowserContext } from "playwright";
import { requestOk } from "./http-retry";

const API_BASE_URL = "https://mktlab.app/crm/api";

export async function updateLeadTemperature(
  context: BrowserContext,
  leadExternalId: string,
  temperature: string,
): Promise<void> {
  const url = `${API_BASE_URL}/leads/${leadExternalId}/update`;
  await requestOk(() => context.request.put(url, { data: { temperature } }), url);
}

export interface MoveLeadColumnExtra {
  noShowReason?: string | undefined;
  noShowNotes?: string | undefined;
}

export async function moveLeadColumn(
  context: BrowserContext,
  leadExternalId: string,
  toColumnId: string,
  extra?: MoveLeadColumnExtra,
): Promise<void> {
  const url = `${API_BASE_URL}/leads/${leadExternalId}/move`;
  await requestOk(
    () =>
      context.request.post(url, {
        data: { toColumnId, newIndex: 0, ...extra },
      }),
    url,
  );
}

export async function disqualifyLead(
  context: BrowserContext,
  leadExternalId: string,
  reason: string,
  description?: string,
): Promise<void> {
  const url = `${API_BASE_URL}/leads/${leadExternalId}/disqualify`;
  await requestOk(() => context.request.post(url, { data: { reason, description } }), url);
}

export interface CreateCustomFieldValueForLeadInput {
  cardCustomFieldsId: string;
  columnId: string;
  cardId: string;
  listValues?: string[];
  dateValue?: string;
}

export async function createCustomFieldValueForLead(
  context: BrowserContext,
  input: CreateCustomFieldValueForLeadInput,
): Promise<void> {
  const url = `${API_BASE_URL}/custom-field-value/create-for-lead`;
  await requestOk(() => context.request.post(url, { data: input }), url);
}
