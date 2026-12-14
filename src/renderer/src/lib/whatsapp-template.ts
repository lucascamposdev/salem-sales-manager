const PLACEHOLDER_PATTERN = /\{\{(company|name|firstName)\}\}/g

export interface WhatsappTemplateLeadData {
  company: string
  name: string
}

export function renderWhatsappTemplate(
  content: string,
  lead: WhatsappTemplateLeadData
): string {
  const firstName = lead.name.trim().split(/\s+/)[0] ?? lead.name
  const values: Record<string, string> = {
    company: lead.company,
    name: lead.name,
    firstName
  }
  return content.replace(
    PLACEHOLDER_PATTERN,
    (match, key: string) => values[key] ?? match
  )
}

export const WHATSAPP_TEMPLATE_PLACEHOLDERS = [
  { token: "{{company}}", description: "Nome da empresa do lead" },
  { token: "{{name}}", description: "Nome completo do lead" },
  { token: "{{firstName}}", description: "Primeiro nome do lead" }
] as const
