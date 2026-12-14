import type { IntegrationJobType } from "@shared/ipc/schemas/integrations.schema"

export interface JobTypeMeta {
  label: string
  colorClassName: string
}

export const JOB_TYPE_META: Record<IntegrationJobType, JobTypeMeta> = {
  FETCH_NOTES: { label: "Buscando Anotações", colorClassName: "text-yellow-500" },
  SYNC_TAGS: { label: "Integrando Tags", colorClassName: "text-orange-600" },
  UPDATE_LEAD_EXECUTION: { label: "Atualizando Execução do Lead", colorClassName: "text-sky-600" }
}
