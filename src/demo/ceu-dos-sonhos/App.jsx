import { useCallback, useEffect, useRef, useState } from 'react'
import Cover from './Cover.jsx'
import Invite from './Invite.jsx'

// Fases: cover (capa interativa) → opening (≈1,6 s: lanterna, conjunto some em fade, crossfade) → invite
export default function App() {
  const [phase, setPhase] = useState('cover')
  const [origin, setOrigin] = useState(null)
  const [showInvite, setShowInvite] = useState(false)
  const timers = useRef([])

  useEffect(() => {
    document.documentElement.classList.toggle('lock', phase !== 'invite')
  }, [phase])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const handleOpen = useCallback((o) => {
    setOrigin(o)
    setPhase('opening')
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    timers.current.push(setTimeout(() => setShowInvite(true), reduced ? 150 : 550))
    timers.current.push(
      setTimeout(() => {
        window.scrollTo(0, 0)
        setPhase('invite')
      }, reduced ? 700 : 1650),
    )
  }, [])

  const replay = useCallback(() => {
    window.scrollTo(0, 0)
    setShowInvite(false)
    setPhase('cover')
  }, [])

  return (
    <>
      {showInvite && <Invite origin={origin} revealing={phase === 'opening'} onReplay={replay} />}
      {phase !== 'invite' && <Cover phase={phase} onOpen={handleOpen} />}
    </>
  )
}
