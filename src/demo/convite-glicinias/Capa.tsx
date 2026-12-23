import { useCallback, useState, type CSSProperties } from 'react'
import moldura from './assets/moldura.webp'
import { Bordado } from './Bordado'
import { Cetim } from './Cetim'
import { convite } from './convite'
import { MOLDURA } from './moldura'

/**
 * Capa em camadas independentes, de trás para a frente:
 * pano, moldura e textos bordados. `revelada`: a cortina de abertura já saiu, e o cetim se alisa.
 */
export function Capa({ revelada }: { revelada: boolean }) {
  const [aberta, setAberta] = useState(false)
  const abrir = useCallback(() => setAberta(true), [])
  return (
    <section className={`cg-capa ${aberta ? 'is-aberta' : ''}`}>
      <div className="cg-cetim">
        <Cetim alisar={revelada} aoAbrir={abrir} />
        <Moldura />
        <Texto />
      </div>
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
