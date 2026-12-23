import { useState } from 'react'
import { InteractiveFloralCurtain } from '../../components/floral-curtain'
import { Capa } from './Capa'
import { convite } from './convite'

const [um, dois] = convite.nomes
const iniciais: [string, string] = [um[0], dois[0]]

/**
 * A cortina de glicínias (components/floral-curtain, usada como está) cobre a tela
 * interna. O convidado mexe nas flores, toca para entrar e, quando elas saem de
 * cena, o cetim se desamassa. Depois de aberta, a cortina sai da página.
 */
export function Convite() {
  const [momento, setMomento] = useState<'fechado' | 'abrindo' | 'aberto'>('fechado')
  return (
    <InteractiveFloralCurtain initials={iniciais} onOpenStart={() => setMomento('abrindo')} onOpened={() => setMomento('aberto')}>
      <main className="cg">
        <Capa viva={momento !== 'fechado'} revelada={momento === 'aberto'} />
      </main>
    </InteractiveFloralCurtain>
  )
}
