import { z } from "zod"
import { createIpcResultSchema } from "../ipc-result"

export const LEAD_TEMPERATURE_CODES = ["HOT", "WARM", "COLD"] as const
export const leadTemperatureCodeSchema = z.enum(LEAD_TEMPERATURE_CODES)
export type LeadTemperatureCode = z.infer<typeof leadTemperatureCodeSchema>

export interface LeadTemperatureOption {
  code: LeadTemperatureCode
  title: string
}

export const LEAD_TEMPERATURE_OPTIONS: LeadTemperatureOption[] = [
  { code: "COLD", title: "Frio" },
  { code: "WARM", title: "Morno" },
  { code: "HOT", title: "Quente" }
]

export const leadsUpdateTemperatureRequestSchema = z.object({
  leadId: z.number().int(),
  leadExternalId: z.string(),
  temperature: leadTemperatureCodeSchema
})
export const leadsUpdateTemperatureResponseSchema = z.string()
export const leadsUpdateTemperatureResultSchema = createIpcResultSchema(
  leadsUpdateTemperatureResponseSchema
)

export type LeadsUpdateTemperatureRequest = z.infer<
  typeof leadsUpdateTemperatureRequestSchema
>
export type LeadsUpdateTemperatureResponse = z.infer<
  typeof leadsUpdateTemperatureResponseSchema
>

export const leadsOpenInChromeRequestSchema = z.object({
  leadExternalId: z.string()
})
export const leadsOpenInChromeResponseSchema = z.undefined()
export const leadsOpenInChromeResultSchema = createIpcResultSchema(
  leadsOpenInChromeResponseSchema
)

export type LeadsOpenInChromeRequest = z.infer<
  typeof leadsOpenInChromeRequestSchema
>
