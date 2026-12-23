import type { CSSProperties } from 'react'
import cetim from './assets/cetim.webp'
import gliciniaDireita from './assets/glicinia-direita.webp'
import gliciniaEsquerda from './assets/glicinia-esquerda.webp'
import { convite } from './convite'

/** Capa: glicínias nos cantos de cima e o cetim como cartão dos nomes e da data. */
export function Capa() {
  const { frase, nomes, data, cidade } = convite
  return (
    <section className="cg-capa">
      <div className="cg-cetim">
        <img className="cg-cetim__pano" src={cetim} alt="" width={1248} height={1807} />
        <div className="cg-cetim__texto">
          <p className="cg-frase">{frase}</p>
          <h1 className="cg-nomes" style={{ '--cg-letras': Math.max(...nomes.map((n) => n.length)) } as CSSProperties}>
            <span>{nomes[0]}</span> <span className="cg-nomes__e">&amp;</span> <span>{nomes[1]}</span>
          </h1>
          <time className="cg-data" dateTime={data.iso}>
            <span>{data.dia}</span> <span>{data.mes}</span> <span>{data.ano}</span>
          </time>
          <p className="cg-cidade">{cidade}</p>
        </div>
      </div>
      <img className="cg-flor cg-flor--esquerda" src={gliciniaEsquerda} alt="" width={512} height={1530} />
      <img className="cg-flor cg-flor--direita" src={gliciniaDireita} alt="" width={676} height={1025} />
    </section>
  )
}
