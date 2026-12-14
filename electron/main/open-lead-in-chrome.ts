import { spawn } from "node:child_process";

const CRM_LEADS_BASE_URL = "https://mktlab.app/crm/leads";

export function openLeadInChrome(leadExternalId: string): void {
  const url = `${CRM_LEADS_BASE_URL}/${leadExternalId}`;
  spawn("cmd.exe", ["/c", "start", "", "chrome", url], { detached: true, stdio: "ignore" }).unref();
}
