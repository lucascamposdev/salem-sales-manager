import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function WhiteSvgImage({ className, ...props }: ImgHTMLAttributes<HTMLImageElement>): React.JSX.Element {
  return <img className={cn("brightness-0 invert", className)} {...props} />;
}
