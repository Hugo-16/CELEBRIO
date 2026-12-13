import { useReducedMotion } from '../hooks/useReducedMotion'
import { isTouchDevice } from '../lib/motion'
import FoldText from './reactbits/FoldText'
import './FoldTitle.css'

/**
 * Título de seção que se "desdobra" como papel ao entrar na tela
 * (FoldText, do React Bits). Movimento curto, dobra pela borda de cima e
 * sombra de vinco bem leve, para lembrar um convite sendo aberto.
 * Com prefers-reduced-motion o texto aparece direto, sem animação.
 */
export function FoldTitle({ text }: { text: string }) {
  const reduced = useReducedMotion()
  if (reduced || isTouchDevice()) return <>{text}</>

  return (
    <FoldText
      key={text}
      text={text}
      className="fold-title"
      splitBy="word"
      hinge="top"
      foldStyle="paper"
      trigger="scroll"
      duration={0.9}
      stagger={0.07}
      foldAngle={80}
      perspective={900}
      creaseShading={0.28}
      ease="power2.out"
      fontSize="inherit"
      fontWeight="inherit"
    />
  )
}
