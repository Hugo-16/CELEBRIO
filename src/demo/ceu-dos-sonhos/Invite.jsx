import { useEffect, useRef } from 'react'
import { CONVITE } from './config'
import ceuImg from './assets/ceu.webp'
import ursinhoImg from './assets/ursinho.webp'

const isPlaceholder = (v) => !v || /^\s*\[.*\]\s*$/.test(v)

function whatsappHref() {
  const text = encodeURIComponent(CONVITE.mensagemWhatsapp)
  if (isPlaceholder(CONVITE.whatsapp)) return `https://wa.me/?text=${text}`
  let digits = CONVITE.whatsapp.replace(/\D/g, '')
  if (digits.length === 10 || digits.length === 11) digits = '55' + digits
  return `https://wa.me/${digits}?text=${text}`
}
const mapsHref = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONVITE.endereco)}`

/* ───────── Ícones e ornamentos (traço fino dourado) ───────── */
const Icon = {
  star: (
    <path d="M12 2.8l2.1 6.2 6.4.2-5.1 3.9 1.9 6.2L12 15.6l-5.3 3.7 1.9-6.2L3.5 9.2l6.4-.2z" />
  ),
  date: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <path d="M12 12.6l.8 1.7 1.8.2-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.2z" />
    </>
  ),
  time: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.2V12l3.2 2" />
    </>
  ),
  place: (
    <>
      <path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
}

const Ico = ({ name }) => (
  <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
    {Icon[name]}
  </svg>
)

const Sprig = ({ flip }) => (
  <svg className={`sprig ${flip ? 'flip' : ''}`} viewBox="0 0 120 40" aria-hidden="true">
    <path className="stem" d="M4 30 C 34 26, 62 20, 116 8" />
    <ellipse cx="26" cy="22" rx="8" ry="3.4" transform="rotate(-28 26 22)" />
    <ellipse cx="30" cy="33" rx="8" ry="3.4" transform="rotate(22 30 33)" />
    <ellipse cx="52" cy="16" rx="8.5" ry="3.6" transform="rotate(-35 52 16)" />
    <ellipse cx="58" cy="28" rx="8.5" ry="3.6" transform="rotate(14 58 28)" />
    <ellipse cx="80" cy="9" rx="8" ry="3.4" transform="rotate(-38 80 9)" />
    <ellipse cx="86" cy="21" rx="8" ry="3.4" transform="rotate(6 86 21)" />
  </svg>
)

const Divider = () => (
  <div className="divider" aria-hidden="true">
    <Sprig flip />
    <svg viewBox="0 0 24 24" className="divider-star">
      <path d="M12 1.5l1.6 7.4 7.4 1.6-7.4 1.6L12 19.5l-1.6-7.4L3 10.5l7.4-1.6z" />
    </svg>
    <Sprig />
  </div>
)

function Card({ icon, label, value, wide }) {
  const empty = isPlaceholder(value)
  return (
    <div className={`card ${wide ? 'wide' : ''}`}>
      <Ico name={icon} />
      <span className="card-label">{label}</span>
      <span className={`card-value ${empty ? 'is-empty' : ''}`}>{value}</span>
    </div>
  )
}

function Btn({ href, children, disabled, note }) {
  if (disabled) {
    return (
      <div className="btn-wrap">
        <span className="btn is-disabled" aria-disabled="true">
          {children}
        </span>
        {note && <small className="btn-note">{note}</small>}
      </div>
    )
  }
  return (
    <div className="btn-wrap">
      <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    </div>
  )
}

export default function Invite({ origin, revealing, onReplay }) {
  const rootRef = useRef(null)

  // Seções aparecem suavemente ao rolar
  useEffect(() => {
    const els = rootRef.current.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in')
            io.unobserve(en.target)
          }
        }),
      { threshold: 0.15 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const showGift = CONVITE.listaPresentes !== ''

  return (
    <main
      ref={rootRef}
      className={`invite ${revealing ? 'is-revealing' : ''}`}
      style={{ '--ox': `${origin?.x ?? window.innerWidth / 2}px`, '--oy': `${origin?.y ?? window.innerHeight / 2}px` }}
    >
      <div className="invite-sky" style={{ backgroundImage: `url(${ceuImg})` }} aria-hidden="true" />
      <div className="invite-wash" aria-hidden="true" />
      <div className="invite-sparkles" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} style={{ '--x': `${(i * 37) % 100}%`, '--y': `${(i * 61) % 100}%`, '--d': `${(i % 7) * 0.6}s` }} />
        ))}
      </div>

      <div className="invite-content">
        <header className="hero reveal is-in">
          <div className="hero-bear">
            <span className="hero-glow" />
            <img src={ursinhoImg} alt="Ursinho com lanterna" />
          </div>
          <p className="eyebrow">Chá de Bebê · O Céu dos Sonhos</p>
          <h1>Uma doce espera, um amor infinito!</h1>
          <p className="lead">
            Estamos preparando um momento muito especial para celebrar a chegada do nosso pequeno. E queremos
            compartilhar essa alegria com você!
          </p>
        </header>

        <section className="cards reveal" aria-label="Informações do evento">
          <Card icon="star" label="Nome do bebê" value={CONVITE.nomeBebe} wide />
          <Card icon="date" label="Data" value={CONVITE.data} />
          <Card icon="time" label="Horário" value={CONVITE.horario} />
          <Card icon="place" label="Local" value={CONVITE.endereco} wide />
        </section>

        <Divider />

        <section className="block reveal">
          <h2>Esperamos você!</h2>
          <p>Sua presença vai deixar este dia ainda mais iluminado.</p>
          <Btn href={whatsappHref()}>
            <svg viewBox="0 0 24 24" className="btn-ico" aria-hidden="true">
              <path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.1L3.3 20.8l4.6-1.2A8.7 8.7 0 1 0 12 3.2z" />
              <path d="M8.9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.4.7 1.6 2 3 2.5.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .6-.4 1.4-1.3 1.6-.8.2-2.1.1-4-1.1-2.2-1.4-3.2-3.4-3.4-4-.2-.8 0-1.9.3-2.4z" />
            </svg>
            CONFIRMAR PRESENÇA
          </Btn>
        </section>

        <Divider />

        <section className="block reveal">
          <h2>Onde será nossa celebração?</h2>
          <p className={`address ${isPlaceholder(CONVITE.endereco) ? 'is-empty' : ''}`}>{CONVITE.endereco}</p>
          <Btn href={mapsHref()} disabled={isPlaceholder(CONVITE.endereco)} note="O endereço ainda será informado.">
            <svg viewBox="0 0 24 24" className="btn-ico" aria-hidden="true">
              {Icon.place}
            </svg>
            VER LOCALIZAÇÃO
          </Btn>
        </section>

        {showGift && (
          <>
            <Divider />
            <section className="block reveal">
              <h2>Um carinho para o nosso pequeno</h2>
              <p>Se quiser nos presentear, preparamos uma listinha com muito carinho.</p>
              <Btn
                href={CONVITE.listaPresentes}
                disabled={isPlaceholder(CONVITE.listaPresentes)}
                note="A lista de presentes estará disponível em breve."
              >
                <svg viewBox="0 0 24 24" className="btn-ico" aria-hidden="true">
                  <rect x="3.5" y="9" width="17" height="11.5" rx="1.5" />
                  <path d="M2.5 9h19v-3.5h-19zM12 5.5v15M12 5.5C10.5 2.5 7 2.8 7.4 4.6 7.8 6 12 5.5 12 5.5zm0 0c1.5-3 5-2.7 4.6-.9-.4 1.4-4.6.9-4.6.9z" />
                </svg>
                VER LISTA DE PRESENTES
              </Btn>
            </section>
          </>
        )}

        <footer className="foot reveal">
          <svg viewBox="0 0 24 24" className="foot-moon" aria-hidden="true">
            <path d="M15.5 3.2A8.8 8.8 0 1 0 20.8 15 7.2 7.2 0 0 1 15.5 3.2z" />
          </svg>
          <p>Com amor, aguardamos você sob o nosso céu dos sonhos.</p>
          <button type="button" className="replay" onClick={onReplay}>
            ✦ ver a capa novamente
          </button>
        </footer>
      </div>
    </main>
  )
}
