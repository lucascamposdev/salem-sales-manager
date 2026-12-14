export interface LeadTagPillProps {
  title: string
  color: string | null
}

export function LeadTagPill({ title, color }: LeadTagPillProps): React.JSX.Element {
  return (
    <span className="inline-flex max-w-[120px] items-center gap-1.5 rounded border border-gray-200/60 bg-white px-[7px] py-px">
      <span
        className="size-1.5 shrink-0 rounded-full"
        style={{ backgroundColor: color ?? "#9ca3af" }}
      />
      <span className="truncate text-[10px] leading-[10px] font-['Arial'] text-gray-600">
        {title}
      </span>
    </span>
  )
}
