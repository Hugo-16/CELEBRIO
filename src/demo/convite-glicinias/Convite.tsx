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
  const [revelada, setRevelada] = useState(false)
  return (
    <InteractiveFloralCurtain initials={iniciais} onOpened={() => setRevelada(true)}>
      <main className="cg">
        <Capa revelada={revelada} />
      </main>
    </InteractiveFloralCurtain>
  )
}
