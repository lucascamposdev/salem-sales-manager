import { WhiteSvgImage } from "@/components/icons/white-svg-image"

export function Navbar(): React.JSX.Element {
  return (
    <nav className="flex h-16 shrink-0 items-center justify-end gap-2 px-5">
      <WhiteSvgImage src="/ui/salem_logo.svg" alt="" className="h-10 w-10" />
    </nav>
  )
}
