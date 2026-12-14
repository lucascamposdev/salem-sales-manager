import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SyncOverlay } from "@/components/sync-overlay"
import { LoginOverlay } from "@/components/login-overlay"
import { SyncResultDialog } from "@/components/sync-result-dialog"
import { Sidebar } from "@/components/layout/sidebar"
import { HomePage } from "@/pages/home-page"
import { ExecutionsPage } from "@/pages/executions-page"
import { IntegrationsPage } from "@/pages/integrations-page"
import { SettingsPage } from "@/pages/settings-page"
import { SYNC_OVERLAY_FADE_MS } from "@/lib/sync-animation"
import { homeDataBus } from "@/lib/home-data-bus"
import type { CrmSyncResponse } from "@shared/ipc/schemas/crm.schema"
import type { HomeGetDataResponse } from "@shared/ipc/schemas/home.schema"

export type AppRoute = "home" | "executions" | "integrations" | "settings"

export function App(): React.JSX.Element {
  const [route, setRoute] = useState<AppRoute>("home")
  const [homeResetToken, setHomeResetToken] = useState(0)
  const [homeData, setHomeData] = useState<HomeGetDataResponse | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [syncSummary, setSyncSummary] = useState<CrmSyncResponse | null>(null)
  const [resultDialogOpen, setResultDialogOpen] = useState(false)

  function loadHomeData(): void {
    window.api.home
      .getData()
      .then(setHomeData)
      .catch((error: unknown) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os dados da home."
        )
      })
  }

  function showResult(summary: CrmSyncResponse): void {
    setTimeout(() => {
      setSyncSummary(summary)
      setResultDialogOpen(true)
      loadHomeData()
      homeDataBus.notify()
    }, SYNC_OVERLAY_FADE_MS)
  }

  useEffect(() => {
    loadHomeData()

    const offLoginRequired = window.api.login.onRequired(() => {
      setIsSyncing(false)
      setShowLogin(true)
    })
    const offLoginFailed = window.api.login.onFailed(() => {
      toast.error("A autenticação não foi realizada. Tente novamente.")
    })
    const offLoginSucceeded = window.api.login.onSucceeded(() => {
      setShowLogin(false)
      setIsSyncing(true)
      toast.success("Login realizado com sucesso!")
    })

    async function runAutoCheck(): Promise<void> {
      try {
        const summary = await window.api.crm.autoSync()
        setIsSyncing(false)
        if (summary) {
          showResult(summary)
        }
      } catch (error) {
        setIsSyncing(false)
        setShowLogin(false)
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro desconhecido. Tente novamente."
        )
      }
    }

    void runAutoCheck()

    return () => {
      offLoginRequired()
      offLoginFailed()
      offLoginSucceeded()
    }
  }, [])

  function handleNavigate(nextRoute: AppRoute): void {
    if (nextRoute === "home") {
      setHomeResetToken((token) => token + 1)
    }
    setRoute(nextRoute)
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
        <Sidebar userName={homeData?.userName ?? null} route={route} onNavigate={handleNavigate} />
        {route === "home" && <HomePage resetToken={homeResetToken} />}
        {route === "executions" && <ExecutionsPage />}
        {route === "integrations" && <IntegrationsPage />}
        {route === "settings" && <SettingsPage />}
        <SyncOverlay show={isSyncing} />
        <LoginOverlay show={showLogin} onConfirm={() => window.api.login.confirm()} />
        <SyncResultDialog open={resultDialogOpen} onOpenChange={setResultDialogOpen} summary={syncSummary} />
        <Toaster />
      </div>
    </TooltipProvider>
  )
}
