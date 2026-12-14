import type { BrowserContext } from "playwright";
import { requestJson, requestOk } from "./http-retry";

const API_BASE_URL = "https://mktlab.app/crm/api";

export interface ApiTag {
  id: string;
  title: string;
  color: string;
}

export async function fetchAllTags(context: BrowserContext, boardExternalId: string): Promise<ApiTag[]> {
  const url = `${API_BASE_URL}/tags/board/${boardExternalId}/list`;
  const data = await requestJson<{ tags: ApiTag[] }>(() => context.request.post(url, { data: {} }), url);
  return data.tags;
}

export async function addTagToLead(context: BrowserContext, leadExternalId: string, tagId: string): Promise<void> {
  const url = `${API_BASE_URL}/tags/lead/${leadExternalId}/add`;
  await requestOk(() => context.request.post(url, { data: { tagId } }), url);
}

export async function removeTagFromLead(context: BrowserContext, leadExternalId: string, tagId: string): Promise<void> {
  const url = `${API_BASE_URL}/tags/lead/${leadExternalId}/remove`;
  await requestOk(() => context.request.delete(url, { data: { tagId } }), url);
}
