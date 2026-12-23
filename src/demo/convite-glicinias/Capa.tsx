import { useCallback, useState, type CSSProperties } from 'react'
import gliciniaDireita from './assets/glicinia-direita.webp'
import gliciniaEsquerda from './assets/glicinia-esquerda.webp'
import ramoDireitaPerto from './assets/ramo-direita-perto.webp'
import ramoDireita from './assets/ramo-direita.webp'
import ramoEsquerdaPerto from './assets/ramo-esquerda-perto.webp'
import ramoEsquerda from './assets/ramo-esquerda.webp'
import { Cetim } from './Cetim'
import { convite } from './convite'
import { Glicinia } from './Glicinia'
import { FILETE, MOLDURA } from './moldura'

/**
 * Capa em camadas independentes, de trás para a frente:
 * pano, moldura, textos, ramos de baixo, glicínias de cima.
 */
export function Capa() {
  const [aberta, setAberta] = useState(false)
  const abrir = useCallback(() => setAberta(true), [])
  return (
    <section className={`cg-capa ${aberta ? 'is-aberta' : ''}`}>
      <div className="cg-cetim">
        <Cetim aoAbrir={abrir} />
        <Moldura />
        {/* a luz do relevo não pode ir junto do multiply, por isso o texto tem duas camadas */}
        <Texto luz />
        <Texto />
      </div>
      <img className="cg-ramo cg-ramo--esquerda" src={ramoEsquerda} alt="" width={760} height={700} />
      <img className="cg-ramo cg-ramo--direita" src={ramoDireita} alt="" width={760} height={700} />
      <img className="cg-ramo cg-ramo--esquerda cg-ramo--perto" src={ramoEsquerdaPerto} alt="" width={460} height={380} />
      <img className="cg-ramo cg-ramo--direita cg-ramo--perto" src={ramoDireitaPerto} alt="" width={460} height={460} />
      <Glicinia src={gliciniaEsquerda} lado="esquerda" largura={563} altura={1606} fase={0.4} />
      <Glicinia src={gliciniaDireita} lado="direita" largura={744} altura={1076} fase={2.9} />
    </section>
  )
}

/** arco dourado: um traço fino e um filete interno, cada um com seu brilho de relevo */
function Moldura() {
  const tracos = (classe: string) => (
    <g className={classe}>
      {MOLDURA.map((d) => (
        <path key={d} d={d} pathLength={1} />
      ))}
      <g className="cg-moldura__filete">
        {FILETE.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </g>
  )
  return (
    <svg className="cg-moldura" viewBox="0 0 1248 1807" aria-hidden="true">
      {tracos('cg-moldura__luz')}
      {tracos('cg-moldura__ouro')}
    </svg>
  )
}

function Texto({ luz = false }: { luz?: boolean }) {
  const { frase, nomes, data, cidade } = convite
  const Nomes = luz ? 'div' : 'h1'
  return (
    <div className={`cg-texto ${luz ? 'cg-texto--luz' : ''}`} aria-hidden={luz || undefined}>
      <p className="cg-frase">{frase}</p>
      <Nomes className="cg-nomes" style={{ '--cg-letras': Math.max(...nomes.map((n) => n.length)) } as CSSProperties}>
        <span className="cg-nomes__um">{nomes[0]}</span> <span className="cg-nomes__e">&amp;</span> <span className="cg-nomes__dois">{nomes[1]}</span>
      </Nomes>
      <time className="cg-data" dateTime={data.iso}>
        <span>{data.dia}</span> <span>{data.mes}</span> <span>{data.ano}</span>
      </time>
      <p className="cg-cidade">{cidade}</p>
    </div>
  )
}
