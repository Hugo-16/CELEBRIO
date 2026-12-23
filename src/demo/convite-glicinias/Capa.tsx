import { useCallback, useState, type CSSProperties } from 'react'
import moldura from './assets/moldura.webp'
import gliciniaDireita from './assets/glicinia-direita.webp'
import gliciniaEsquerda from './assets/glicinia-esquerda.webp'
import ramoDireitaPerto from './assets/ramo-direita-perto.webp'
import ramoDireita from './assets/ramo-direita.webp'
import ramoEsquerdaPerto from './assets/ramo-esquerda-perto.webp'
import ramoEsquerda from './assets/ramo-esquerda.webp'
import { Bordado } from './Bordado'
import { Cetim } from './Cetim'
import { convite } from './convite'
import { Glicinia } from './Glicinia'
import { MOLDURA } from './moldura'

/**
 * Capa em camadas independentes, de trás para a frente:
 * pano, moldura, textos bordados, ramos de baixo, glicínias de cima.
 * `viva`: a cortina de abertura começou a sair (liga a brisa). `revelada`: ela já saiu (o cetim se alisa).
 */
export function Capa({ viva, revelada }: { viva: boolean; revelada: boolean }) {
  const [aberta, setAberta] = useState(false)
  const abrir = useCallback(() => setAberta(true), [])
  return (
    <section className={`cg-capa ${aberta ? 'is-aberta' : ''}`}>
      <div className="cg-cetim">
        <Cetim alisar={revelada} aoAbrir={abrir} />
        <Moldura />
        <Texto />
      </div>
      <img className="cg-ramo cg-ramo--esquerda" src={ramoEsquerda} alt="" width={760} height={700} />
      <img className="cg-ramo cg-ramo--direita" src={ramoDireita} alt="" width={760} height={700} />
      <img className="cg-ramo cg-ramo--esquerda cg-ramo--perto" src={ramoEsquerdaPerto} alt="" width={460} height={380} />
      <img className="cg-ramo cg-ramo--direita cg-ramo--perto" src={ramoDireitaPerto} alt="" width={460} height={460} />
      <Glicinia src={gliciniaEsquerda} lado="esquerda" largura={563} altura={1606} fase={0.4} viva={viva} />
      <Glicinia src={gliciniaDireita} lado="direita" largura={744} altura={1076} fase={2.9} viva={viva} />
    </section>
  )
}

/** fio dourado aplicado ao pano; a máscara o revela como se fosse sendo costurado */
function Moldura() {
  return (
    <svg className="cg-moldura" viewBox="0 0 1248 1807" aria-hidden="true">
      <mask id="cg-costura" maskUnits="userSpaceOnUse" x="0" y="0" width="1248" height="1807">
        {MOLDURA.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </mask>
      <image href={moldura} width="1248" height="1807" mask="url(#cg-costura)" />
    </svg>
  )
}

function Texto() {
  const { frase, nomes, data, cidade } = convite
  return (
    <div className="cg-texto">
      <p className="cg-frase">
        <Bordado reforco={0.1}>{frase}</Bordado>
      </p>
      <h1 className="cg-nomes" style={{ '--cg-letras': Math.max(...nomes.map((n) => n.length)) } as CSSProperties}>
        <span className="cg-nomes__um">
          <Bordado>{nomes[0]}</Bordado>
        </span>{' '}
        <span className="cg-nomes__e">
          <Bordado reforco={0.08}>&amp;</Bordado>
        </span>{' '}
        <span className="cg-nomes__dois">
          <Bordado>{nomes[1]}</Bordado>
        </span>
      </h1>
      <time className="cg-data" dateTime={data.iso}>
        {[data.dia, data.mes, data.ano].map((t) => (
          <span key={t}>
            <Bordado reforco={0.1}>{t}</Bordado>
          </span>
        ))}
      </time>
      <p className="cg-cidade">
        <Bordado reforco={0.1}>{cidade}</Bordado>
      </p>
    </div>
  )
}
