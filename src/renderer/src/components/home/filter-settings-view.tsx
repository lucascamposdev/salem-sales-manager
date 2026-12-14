import { useEffect, useState } from "react"
import { toast } from "sonner"
import { FaSyncAlt } from "react-icons/fa"
import { Button } from "@/components/ui/button"
import { ColorPicker } from "@/components/ui/color-picker"
import { Switch } from "@/components/ui/switch"
import { SyncOverlay } from "@/components/sync-overlay"
import { SyncResultDialog } from "@/components/sync-result-dialog"
import { SYNC_OVERLAY_FADE_MS } from "@/lib/sync-animation"
import { homeDataBus } from "@/lib/home-data-bus"
import type { CrmSyncResponse } from "@shared/ipc/schemas/crm.schema"
import type { FilterSetting } from "@shared/ipc/schemas/filters.schema"

export function FilterSettingsView(): React.JSX.Element {
  const [filters, setFilters] = useState<FilterSetting[]>([])
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncSummary, setSyncSummary] = useState<CrmSyncResponse | null>(null)
  const [resultDialogOpen, setResultDialogOpen] = useState(false)
  const [appVersion, setAppVersion] = useState<string | null>(null)

  function loadFilters(): void {
    window.api.filters
      .list()
      .then(setFilters)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os filtros."
        )
      })
  }

  useEffect(() => {
    loadFilters()
    window.api.app
      .getVersion()
      .then(({ version }) => setAppVersion(version))
      .catch(() => setAppVersion(null))
  }, [])

  async function updateFilter(
    filter: FilterSetting,
    patch: Partial<Pick<FilterSetting, "color" | "active">>
  ): Promise<void> {
    const updated = { ...filter, ...patch }
    setFilters((current) =>
      current.map((item) => (item.id === filter.id ? updated : item))
    )

    try {
      await window.api.filters.update({
        id: updated.id,
        color: updated.color,
        active: updated.active
      })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao atualizar o filtro."
      )
    }
  }

  function showResult(summary: CrmSyncResponse): void {
    setTimeout(() => {
      setSyncSummary(summary)
      setResultDialogOpen(true)
      loadFilters()
      homeDataBus.notify()
    }, SYNC_OVERLAY_FADE_MS)
  }

  async function runSync(): Promise<void> {
    setIsSyncing(true)
    try {
      const summary = await window.api.crm.sync()
      setIsSyncing(false)
      showResult(summary)
    } catch (error) {
      setIsSyncing(false)
      toast.error(
        error instanceof Error
          ? error.message
          : "Erro desconhecido. Tente novamente."
      )
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-10 overflow-y-auto p-6">
      <div className="flex flex-col gap-3">
        <h2>Filtros</h2>
        <hr />
        <div className="flex flex-col divide-y divide-border rounded-md border border-border">
          {filters.map((filter) => (
            <div key={filter.id} className="flex items-center gap-4 p-3">
              <ColorPicker
                value={filter.color}
                onChange={(color) => void updateFilter(filter, { color })}
              />
              <span className="flex-1 text-sm text-foreground">
                {filter.name}
              </span>
              <Switch
                checked={filter.active}
                onCheckedChange={(active) =>
                  void updateFilter(filter, { active })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h2>Sincronização de Dados</h2>
        <hr />
        <Button
          onClick={() => void runSync()}
          disabled={isSyncing}
          className="w-fit"
        >
          <FaSyncAlt />
          Sincronizar
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <h2>Sobre</h2>
        <hr />
        <span className="text-sm text-muted-foreground">
          Versão {appVersion ?? "..."}
        </span>
      </div>

      <SyncOverlay show={isSyncing} />
      <SyncResultDialog
        open={resultDialogOpen}
        onOpenChange={setResultDialogOpen}
        summary={syncSummary}
      />
    </div>
  )
}
