export interface StageCardProps {
  title: string
  leadCount: number
  onClick: () => void
}

import { FaRegFolderOpen } from "react-icons/fa6"
export function StageCard({
  title,
  leadCount,
  onClick
}: StageCardProps): React.JSX.Element {
  return (
    <div
      onClick={onClick}
      className="relative overflow-hidden flex w-30 h-25 cursor-pointer flex-col justify-between gap-6 rounded-md border border-border bg-card p-3 transition-colors hover:bg-accent"
    >
      <span className="text-sm font-medium text-foreground">{title}</span>
      <span className="self-end text-xs text-muted-foreground">
        {leadCount}
      </span>

      <span className="absolute -left-1 -bottom-2 opacity-5">
        <FaRegFolderOpen size={65} />
      </span>
    </div>
  )
}
