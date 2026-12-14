import { useState } from "react"
import { FiPlus, FiSettings } from "react-icons/fi"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from "@/components/ui/tooltip"
import { AddLeadsDialog } from "@/components/executions/add-leads-dialog"
import { ExecutionPeriodView } from "@/components/executions/execution-period-view"
import { ExecutionSettingsView } from "@/components/executions/execution-settings-view"
import { PERIOD_META, PERIOD_ORDER } from "@/components/executions/period-meta"

type ExecutionsView = "list" | "settings"

export function ExecutionsPage(): React.JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)
  const [view, setView] = useState<ExecutionsView>("list")

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex items-center bg-card gap-2 border-b border-border p-3">
        <h1 className="font-pixel text-3xl">/Execuções</h1>
        <div className="ms-auto flex items-center gap-2">
          <Button onClick={() => setDialogOpen(true)} className="font-bold">
            <FiPlus className="size-3.5" />
            Adicionar Leads
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setView("settings")}
              >
                <FiSettings className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Configurações de Execuções</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {view === "list" ? (
        <Tabs
          defaultValue="MORNING"
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="border-b border-border p-3">
            <TabsList>
              {PERIOD_ORDER.map((period) => {
                const { label, icon: Icon } = PERIOD_META[period]
                return (
                  <TabsTrigger key={period} value={period} className="gap-1.5">
                    <Icon className="size-3.5" />
                    {label}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </div>

          {PERIOD_ORDER.map((period) => (
            <TabsContent
              key={period}
              value={period}
              className="flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <ExecutionPeriodView period={period} reloadToken={reloadToken} />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <ExecutionSettingsView onBack={() => setView("list")} />
      )}

      <AddLeadsDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdded={() => setReloadToken((token) => token + 1)}
      />
    </div>
  )
}
