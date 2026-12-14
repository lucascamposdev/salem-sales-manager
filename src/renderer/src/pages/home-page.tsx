import { useEffect, useState } from "react"
import { toast } from "sonner"
import { HomeContent } from "@/components/home/home-content"
import { LeadSearchInput } from "@/components/home/lead-search-input"
import { StageView } from "@/components/home/stage-view"
import { homeDataBus } from "@/lib/home-data-bus"
import type { SelectedStage } from "@/components/home/filter-row"
import type { HomeGetDataResponse } from "@shared/ipc/schemas/home.schema"

type HomeView = { kind: "overview" } | { kind: "stage"; selection: SelectedStage }

export interface HomePageProps {
  resetToken: number
}

export function HomePage({ resetToken }: HomePageProps): React.JSX.Element {
  const [homeData, setHomeData] = useState<HomeGetDataResponse | null>(null)
  const [view, setView] = useState<HomeView>({ kind: "overview" })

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

  useEffect(() => {
    loadHomeData()
    return homeDataBus.subscribe(loadHomeData)
  }, [])

  useEffect(() => {
    setView({ kind: "overview" })
  }, [resetToken])

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center bg-card  gap-2 border-b border-border p-3">
        <h1 className="font-pixel text-3xl">/Home</h1>
        <div className="ml-auto">
          <LeadSearchInput />
        </div>
      </div>
      {view.kind === "overview" && (
        <HomeContent
          filters={homeData?.filters ?? []}
          onSelectStage={(selection) => setView({ kind: "stage", selection })}
        />
      )}
      {view.kind === "stage" && (
        <StageView selection={view.selection} onBack={() => setView({ kind: "overview" })} />
      )}
    </div>
  )
}
