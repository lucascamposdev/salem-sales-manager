import { FiGitBranch, FiLayers, FiUsers, FiFilter } from "react-icons/fi"
import type { IconType } from "react-icons"

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import type {
  CrmSyncResponse,
  EntitySyncCounts
} from "@shared/ipc/schemas/crm.schema"

interface EntityConfig {
  key: keyof CrmSyncResponse
  singular: string
  plural: string
  icon: IconType
}

const ENTITIES: EntityConfig[] = [
  {
    key: "pipelines",
    singular: "Pipeline",
    plural: "Pipelines",
    icon: FiGitBranch
  },
  { key: "stages", singular: "Etapa", plural: "Etapas", icon: FiLayers },
  { key: "leads", singular: "Lead", plural: "Leads", icon: FiUsers },
  { key: "filters", singular: "Filter", plural: "Filters", icon: FiFilter }
]

function withGrammar(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural
}

interface StatLineProps {
  sign: "+" | "-" | ""
  count: number
  colorClassName: string
  label: string
}

function StatLine({
  sign,
  count,
  colorClassName,
  label
}: StatLineProps): React.JSX.Element {
  return (
    <div className={cn("flex items-baseline gap-2 text-sm", colorClassName)}>
      <span
        className={cn("inline-block w-9 text-right shrink-0 ", colorClassName)}
      >
        {sign}
        {count}
      </span>
      <span>{label}</span>
    </div>
  )
}

export interface SyncResultDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  summary: CrmSyncResponse | null
}

function hasAnyChange(summary: CrmSyncResponse): boolean {
  return ENTITIES.some(({ key }) => {
    const counts = summary[key]
    return counts.created > 0 || counts.updated > 0 || counts.removed > 0
  })
}

export function SyncResultDialog({
  open,
  onOpenChange,
  summary
}: SyncResultDialogProps): React.JSX.Element | null {
  if (!summary) {
    return null
  }

  const changed = hasAnyChange(summary)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="unroll" showClose={false}>
        <div className="flex flex-col animate-sync-content-fade">
          <DialogHeader>
            <DialogTitle className="text-center">Sincronização</DialogTitle>
          </DialogHeader>
          <DialogBody>
            {!changed ? (
              <p className="text-sm text-foreground">Dados atualizados.</p>
            ) : (
              <div className="flex flex-col gap-5">
                {ENTITIES.map(({ key, singular, plural, icon: Icon }) => {
                  const counts: EntitySyncCounts = summary[key]
                  if (
                    counts.created === 0 &&
                    counts.updated === 0 &&
                    counts.removed === 0
                  ) {
                    return null
                  }

                  return (
                    <div key={key} className="flex flex-col">
                      <span className="flex items-center gap-3">
                        <div className="bg-muted p-2 rounded-t">
                          <Icon className="size-4 bg-muted" />
                        </div>
                        <h3 className="font-header text-lg text-foreground">
                          {plural}
                        </h3>
                      </span>
                      <hr className="mb-2" />
                      {counts.created > 0 && (
                        <StatLine
                          sign="+"
                          count={counts.created}
                          colorClassName="text-green-300"
                          label={`${withGrammar(counts.created, singular, plural)} ${withGrammar(counts.created, "criado", "criados")}`}
                        />
                      )}
                      {counts.removed > 0 && (
                        <StatLine
                          sign="-"
                          count={counts.removed}
                          colorClassName="text-red-300"
                          label={`${withGrammar(counts.removed, singular, plural)} ${withGrammar(counts.removed, "removido", "removidos")}`}
                        />
                      )}
                      {counts.updated > 0 && (
                        <StatLine
                          sign=""
                          count={counts.updated}
                          colorClassName="text-blue-300"
                          label={`${withGrammar(counts.updated, singular, plural)} ${withGrammar(counts.updated, "atualizado", "atualizados")}`}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </DialogBody>
        </div>
      </DialogContent>
    </Dialog>
  )
}
