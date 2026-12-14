import * as React from "react"
import { LuLoaderCircle } from "react-icons/lu"
import { cn } from "@/lib/utils"

function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof LuLoaderCircle>): React.JSX.Element {
  return (
    <LuLoaderCircle
      role="status"
      aria-label="Carregando"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
