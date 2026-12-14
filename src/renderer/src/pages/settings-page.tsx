import { FilterSettingsView } from "@/components/home/filter-settings-view"

export function SettingsPage(): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center bg-card gap-2 border-b border-border p-3">
        <h1 className="font-pixel text-3xl">/Configurações</h1>
      </div>
      <FilterSettingsView />
    </div>
  )
}
