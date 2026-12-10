import type { CSSProperties, JSX } from 'react'

export type RibbonsProps = {
  colors?: string[]
  shape?: 'lens' | 'comet' | 'even'
  thickness?: number
  length?: number
  spread?: number
  stiffness?: number
  bounce?: number
  wave?: number
  softness?: number
  opacity?: number
  fade?: boolean
  backgroundColor?: string
  dpr?: number
  className?: string
  style?: CSSProperties
}

export default function Ribbons(props: RibbonsProps): JSX.Element
