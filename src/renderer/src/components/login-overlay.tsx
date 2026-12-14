import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { SYNC_OVERLAY_FADE_MS } from "@/lib/sync-animation"

export interface LoginOverlayProps {
  show: boolean
  onConfirm: () => void
}

export function LoginOverlay({
  show,
  onConfirm
}: LoginOverlayProps): React.JSX.Element | null {
  const [mounted, setMounted] = useState(show)
  const [visible, setVisible] = useState(show)

  useEffect(() => {
    if (show) {
      setMounted(true)
      const raf = requestAnimationFrame(() => setVisible(true))
      return () => cancelAnimationFrame(raf)
    }

    setVisible(false)
    const timeout = setTimeout(() => setMounted(false), SYNC_OVERLAY_FADE_MS)
    return () => clearTimeout(timeout)
  }, [show])

  if (!mounted) {
    return null
  }

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm transition-opacity",
        visible ? "opacity-100" : "opacity-0"
      )}
      style={{ transitionDuration: `${SYNC_OVERLAY_FADE_MS}ms` }}
      aria-live="polite"
      aria-busy={show}
    >
      <div className="flex flex-col items-center gap-4">
        <span className="font-sans text-lg text-foreground">
          Aguardando autenticação pelo navegador
        </span>
        <Button onClick={onConfirm}>Pronto, fiz o login!</Button>
      </div>
    </div>
  )
}
