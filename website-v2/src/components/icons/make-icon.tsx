import type { SVGProps } from "react"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string
  strokeWidth?: number
}

/** An icon component. Same props as a lucide-react icon (className, aria-hidden, strokeWidth, …). */
export type IconComponent = ((props: IconProps) => React.JSX.Element) & { displayName?: string }

/** Hugeicons "Stroke Rounded" are drawn for a 1.5 stroke (the user chose this set and width on 2026-12-16). */
export const DEFAULT_STROKE = 1.5

/** Wrap one Hugeicons icon so it can replace a lucide-react icon without changing the call site. */
export function makeIcon(icon: IconSvgElement, name: string): IconComponent {
  const Icon = ({ size = 24, strokeWidth = DEFAULT_STROKE, ...rest }: IconProps) => (
    <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} {...rest} />
  )
  Icon.displayName = name
  return Icon
}
