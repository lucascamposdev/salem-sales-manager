import { FiLink, FiLogOut, FiHome, FiSettings } from "react-icons/fi"
import { FaRegClock } from "react-icons/fa6"
import { WhiteSvgImage } from "@/components/icons/white-svg-image"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AppRoute } from "@/App"

export interface SidebarProps {
  userName: string | null
  route: AppRoute
  onNavigate: (route: AppRoute) => void
}

const NAV_ITEMS: { route: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { route: "home", label: "Home", icon: FiHome },
  { route: "executions", label: "Execuções", icon: FaRegClock },
  { route: "integrations", label: "Integrações", icon: FiLink },
  { route: "settings", label: "Configurações", icon: FiSettings }
]

export function Sidebar({ userName, route, onNavigate }: SidebarProps): React.JSX.Element {
  return (
    <aside className="flex bg-card h-screen w-53 shrink-0 flex-col border-r px-4">
      <div className="flex flex-col items-center pt-5 gap-2">
        <WhiteSvgImage src="ui/salem_logo.svg" className="w-15 rounded"/>
        {userName !== null && (
          <span className="text-center font-pixel text-xl text-foreground">
            {userName.split(" ")[0]}{" "}
            {userName.split(" ")[1] && userName.split(" ")[1]}
          </span>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 pt-6">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <Button
              key={item.route}
              variant="ghost"
              onClick={() => onNavigate(item.route)}
              className={cn(
                "w-full justify-start gap-2",
                route === item.route && "bg-accent text-accent-foreground"
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Button>
          )
        })}
      </nav>

      <div className="pb-4">
        <Button
          variant="ghost"
          className="w-full justify-center gap-2"
          onClick={() => window.api.auth.logout()}
        >
          <FiLogOut className="size-4" />
          Sair
        </Button>
      </div>
    </aside>
  )
}
