import type { IconType } from "react-icons"
import { FiMoon, FiSun, FiSunrise } from "react-icons/fi"
import type { ExecutionPeriod } from "@shared/ipc/schemas/executions.schema"

export interface PeriodMeta {
  label: string
  icon: IconType
}

export const PERIOD_META: Record<ExecutionPeriod, PeriodMeta> = {
  MORNING: { label: "Manhã", icon: FiSunrise },
  AFTERNOON: { label: "Tarde", icon: FiSun },
  EVENING: { label: "Noite", icon: FiMoon }
}

export const PERIOD_ORDER: ExecutionPeriod[] = ["MORNING", "AFTERNOON", "EVENING"]
