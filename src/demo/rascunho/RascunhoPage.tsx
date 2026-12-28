import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { emptyContent } from '../../app/backend/defaults'
import type { PublicInvite } from '../../app/backend/types'
import { InviteView } from '../../app/invite/InviteView'
import { PhoneFrame } from '../../components/PhoneFrame'
import { findTemplate, templates, type ArtPieces, type InviteTemplate } from '../../content/templates'
import { dataUrl, esbocoDaAbertura, esbocoDaCapa, esbocoDaCapaDia, esbocoDaPeca, H, W } from './esbocos'
import { PECA_IDS, PECAS, imagemPronta, listaDeFichas, listaDeSecoes, type Ficha, type ImagemId, type SecaoId } from './ficha'

type Linha = { num: number; id: ImagemId; secao: SecaoId; nome: string; onde: string; formato: string; descricao: string; prompt?: string; pronta: boolean; previa: string }

/** tudo o que precisa ser gerado, na ordem de gerar; o número é o mesmo das etiquetas nos celulares */
function linhasDe(f: Ficha): Linha[] {
  const a = f.abertura
  const linhas: Omit<Linha, 'num' | 'secao'>[] = []
  const inicio = imagemPronta(f.id, 'abertura-inicio.jpg')
  const fim = imagemPronta(f.id, 'abertura-fim.jpg')
  const fimDia = imagemPronta(f.id, 'abertura-fim-dia.jpg')
  if (a.fechado) linhas.push({ id: 'fechado', nome: 'Convite fechado', onde: 'Primeira tela, antes do toque', formato: 'Vertical 9:16', ...a.fechado, pronta: !!inicio, previa: inicio ?? dataUrl(esbocoDaAbertura(f, 0)) })
  if (a.aberto) linhas.push({ id: 'aberto', nome: a.abertoDia ? 'Convite aberto (Noite)' : 'Convite aberto', onde: 'Fim da abertura e fundo da capa', formato: 'Vertical 9:16, na maior resolução', ...a.aberto, pronta: !!fim, previa: fim ?? dataUrl(esbocoDaCapa(f)) })
  if (a.abertoDia) linhas.push({ id: 'aberto-dia', nome: 'Convite aberto (Dia)', onde: 'Cena de dia no botão Sol / Lua da capa', formato: 'Vertical 9:16, mesmo enquadramento do aberto', ...a.abertoDia, pronta: !!fimDia, previa: fimDia ?? dataUrl(esbocoDaCapaDia(f)) })
  for (const id of PECA_IDS) {
    const p = f.pecas[id]
    if (!p) continue
    const img = imagemPronta(f.id, `pecas/${id}.webp`)
    linhas.push({ id, nome: PECAS[id].nome, onde: PECAS[id].onde, formato: PECAS[id].formato, ...p, pronta: !!img, previa: img ?? dataUrl(esbocoDaPeca(f, id)) })
  }
  // agrupa por seção, na ordem do convite
  return listaDeSecoes
    .flatMap(([secao, s]) => s.proprias.flatMap((id) => linhas.filter((l) => l.id === id).map((l) => ({ ...l, secao }))))
    .map((l, i) => ({ ...l, num: i + 1 }))
}

/** modelo provisório: o convite de verdade, com os desenhos no lugar das imagens que faltam */
function modeloDe(chave: string, f: Ficha, linhas: Linha[]): InviteTemplate {
  const id = `rascunho:${chave}`
  const pronto = findTemplate(id)
  if (pronto) return pronto
  const imagem = (peca: ImagemId) => linhas.find((l) => l.id === peca)?.previa
  const pieces: ArtPieces = {}
  for (const p of PECA_IDS) {
    const src = imagem(p)
    if (src) pieces[PECAS[p].campo] = src
  }
  const capa = imagem('aberto') ?? dataUrl(esbocoDaCapa(f))
  const capaDia = imagem('aberto-dia')
  const medida = imagemPronta(f.id, 'abertura-fim.jpg') ? f.abertura.zoom : undefined
  const modelo: InviteTemplate = {
    ...findTemplate('laco-cetim')!,
    id,
    name: f.nome,
    title: f.nome,
    ready: false,
    look: f.look,
    art: {
      thumb: '',
      opening: {
        video: '',
        poster: '',
        last: capa,
        frame: { width: W, height: H, fps: 24 },
        label: [[0, 0, 1, 0, 1, 0]],
        // sem medida ainda: a imagem inteira (o cálculo do zoom não aceita escala 1 exata)
        zoom: medida ?? { x: 0.36, y: 0.64, width: W * 0.999, height: H * 0.999 },
      },
      pieces,
      ...(capaDia && {
        dayNight: {
          day: capaDia,
          night: capa,
          nightInk: f.abertura.tintaNoite ?? '#F4F1EA',
          dayInk: f.abertura.tintaDia ?? f.cores.tinta,
        },
      }),
    },
  }
  templates.push(modelo)
  return modelo
}

function conviteDe(f: Ficha, modelo: InviteTemplate): PublicInvite['invite'] {
  const c = emptyContent('marfim')
  c.colors = { paper: f.cores.papel, ink: f.cores.tinta, accent: f.cores.destaque, soft: f.cores.faixa }
  c.names = [...(f.nomes ?? ['Beatriz', 'Henrique'])]
  c.date = '2027-09-18'
  c.city = 'Belo Horizonte'
  c.venues.ceremony = { name: 'Igreja de Santa Clara', time: '16h', address: 'Rua das Flores, 120', maps: '' }
  c.venues.reception = { name: 'Casa Marfim', time: '18h', address: 'Alameda dos Ipês, 45', maps: '', enabled: true }
  c.story.text = 'Nos conhecemos numa tarde de chuva e nunca mais nos despedimos.'
  if (f.look?.photoFrame === 'lace') {
    c.story.photo = dataUrl(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D7D0C1"/><stop offset="100%" stop-color="#A89F8D"/></linearGradient></defs><rect width="400" height="500" fill="url(#bg)"/><circle cx="165" cy="185" r="46" fill="#6E6658"/><circle cx="238" cy="198" r="42" fill="#827868"/><path d="M90 500C105 330 140 270 200 270C260 270 295 330 310 500Z" fill="#5D5649"/><text x="200" y="455" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#F4F1EA" opacity="0.88">Foto do casal</text></svg>`,
    )
  }
  c.stays = [{ name: 'Pousada do Vale', description: 'A dez minutos da festa.', link: '' }]
  c.faq = [{ q: 'Posso levar acompanhante?', a: 'O nome de cada convidado está no convite.' }]
  c.program.items = [
    { time: '16h', kind: 'ceremony', title: '', description: '' },
    { time: '18h', kind: 'dinner', title: '', description: '' },
    { time: '20h', kind: 'party', title: '', description: '' },
  ]
  c.dress = { title: 'Traje social', note: 'Evite branco e tons de marfim.', colors: [f.cores.destaque, f.cores.folha, f.cores.metal], photo: '', frame: 'classic' }
  c.gifts = { title: '', text: 'Sua presença é o nosso maior presente.', pixKey: '', holder: '', links: [] }
  c.rsvp.mode = 'celebrio'
  return { id: modelo.id, slug: 'rascunho', category: 'casamento', templateId: modelo.id, baseLang: 'pt-BR', languages: ['pt-BR'], content: c, translations: {}, openLink: false, paid: true, rsvpPaid: true, showTables: false, tables: [] }
}

/* ---------- etiquetas numeradas por cima do celular ---------- */
type Marca = { chave: string; num: number; x: number; y: number }
/** onde cada peça aparece no convite; x/y = ponto da caixa em que vai a etiqueta */
const ALVOS: { peca: ImagemId; seletor: string; x: number; y: number }[] = [
  { peca: 'aberto', seletor: '.iv-cover__art', x: 0.13, y: 0.17 },
  { peca: 'papel', seletor: '.iv-sec:not(.iv-sec--tinted)', x: 0.94, y: 0.4 },
  { peca: 'papel-oliva', seletor: '.iv-count--solid', x: 0.92, y: 0.25 },
  { peca: 'moldura-renda', seletor: '.iv-pic--lace', x: 0.85, y: 0.18 },
  { peca: 'linho', seletor: '.iv-sec--tinted, .iv-rsvp--clean', x: 0.94, y: 0.6 },
  { peca: 'papel-rasgado', seletor: '.iv-sec--tinted', x: 0.2, y: 0 },
  { peca: 'papel-rasgado', seletor: '.iv-sec--tinted:not(:has(+ .iv-foot))', x: 0.2, y: 1 },
  { peca: 'divisor', seletor: '.iv-divider--art', x: 0.5, y: 0.5 },
  { peca: 'arabesco', seletor: '.iv-corner--art', x: 0.5, y: 0.5 },
  { peca: 'aliancas', seletor: '.iv-rings--art', x: 0.5, y: 0.5 },
  { peca: 'ramo-programacao', seletor: '.iv-vine__art-wrap', x: 0.5, y: 0.5 },
  { peca: 'icone-local', seletor: '.iv-sec-icon--venue', x: 0.5, y: 0.5 },
  { peca: 'local-moldura', seletor: '.iv-venue-frame', x: 0.5, y: 0.5 },
  { peca: 'icone-hospedagem', seletor: '.iv-sec-icon--stays', x: 0.5, y: 0.5 },
  { peca: 'flores-presentes', seletor: '.iv-gifts-florals', x: 0.5, y: 0.5 },
  { peca: 'casal', seletor: '.iv-couple', x: 0.5, y: 0.5 },
  { peca: 'buque', seletor: '.iv-bouquet', x: 0.5, y: 0.5 },
  { peca: 'rodape', seletor: '.iv-foot__scenic', x: 0.5, y: 0.65 },
]

function Celular({ convite, secao, titulo, nota, linhas, numeros }: { convite: PublicInvite['invite']; secao: string; titulo: string; nota: string; linhas: Linha[]; numeros: boolean }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [marcas, setMarcas] = useState<Marca[]>([])
  const foco = useMemo(() => ({ sec: secao, n: 1 }), [secao])
  useEffect(() => {
    const medir = () => {
      const tela = caixa.current?.querySelector('.phone__screen')
      if (!tela) return
      const r = tela.getBoundingClientRect()
      const achadas = ALVOS.flatMap(({ peca, seletor, x, y }) => {
        const linha = linhas.find((l) => l.id === peca)
        if (!linha) return []
        return [...tela.querySelectorAll(`.iv__scroll ${seletor}`)].flatMap((el, i) => {
          const b = el.getBoundingClientRect()
          const px = Math.round(b.left + b.width * x - r.left)
          const py = Math.round(b.top + b.height * y - r.top)
          return py > 14 && py < r.height - 60 ? [{ chave: `${peca}${y}${i}`, num: linha.num, x: px, y: py }] : []
        })
      })
      setMarcas((antes) => (JSON.stringify(antes) === JSON.stringify(achadas) ? antes : achadas))
    }
    medir()
    const t = window.setInterval(medir, 200)
    return () => window.clearInterval(t)
  }, [linhas])
  return (
    <figure className="ras-cel">
      <div ref={caixa} className="ras-cel__caixa">
        <PhoneFrame>
          <InviteView invite={convite} guest={null} lang="pt-BR" onLangChange={() => {}} mode="editor" focus={foco} />
        </PhoneFrame>
        {numeros && (
          <div className="ras-marcas" aria-hidden="true">
            {marcas.map((m) => (
              <span key={m.chave} className="ras-num" style={{ left: m.x, top: m.y }}>
                {m.num}
              </span>
            ))}
          </div>
        )}
      </div>
      <figcaption>
        <b>{titulo}</b>
        <span>{nota}</span>
      </figcaption>
    </figure>
  )
}

/** abertura que anda sozinha quando a pessoa toca */
function AberturaViva({ ficha }: { ficha: Ficha }) {
  const [p, setP] = useState(0)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const tocar = () => {
    cancelAnimationFrame(raf.current)
    const dur = (ficha.abertura.segundos ?? 5) * 1000
    const t0 = performance.now()
    const passo = (t: number) => {
      const k = Math.min(1, (t - t0) / dur)
      setP(k)
      if (k < 1) raf.current = requestAnimationFrame(passo)
    }
    raf.current = requestAnimationFrame(passo)
  }
  return (
    <figure className="ras-quadro">
      <button type="button" className="ras-quadro__tela" onClick={tocar} aria-label="Testar o movimento da abertura">
        <span dangerouslySetInnerHTML={{ __html: esbocoDaAbertura(ficha, p) }} />
        {(p === 0 || p === 1) && <span className="ras-quadro__toque">{p ? 'Ver de novo' : 'Toque para testar'}</span>}
      </button>
      <figcaption>
        <b>Movimento</b> cerca de {ficha.abertura.segundos ?? 5} segundos
      </figcaption>
    </figure>
  )
}

function Rascunho({ chave, ficha }: { chave: string; ficha: Ficha }) {
  const linhas = useMemo(() => linhasDe(ficha), [ficha])
  const convite = useMemo(() => conviteDe(ficha, modeloDe(chave, ficha, linhas)), [chave, ficha, linhas])
  const [numeros, setNumeros] = useState(true)
  const [copiado, setCopiado] = useState('')
  const a = ficha.abertura
  const faltam = linhas.filter((l) => !l.pronta).length
  const momentos = a.passos.map((texto, i) => ({ texto, p: a.passos.length > 1 ? i / (a.passos.length - 1) : 0 }))
  const secoes = listaDeSecoes.map(([id, s]) => ({
    id,
    nome: s.nome,
    tela: s.tela,
    ideia: ficha.secoes?.[id],
    proprias: linhas.filter((l) => l.secao === id),
    usadas: linhas.filter((l) => (s.usa as ImagemId[]).includes(l.id)),
  }))
  const citar = (ls: Linha[]) => ls.map((l) => `${l.num} ${l.nome}`).join(', ')
  const copiar = (id: string, texto: string) => void navigator.clipboard?.writeText(texto).then(() => setCopiado(id))
  const botao = (id: string, texto: string) => (
    <button type="button" className="ras-botao" onClick={() => copiar(id, texto)}>
      {copiado === id ? 'Copiado' : 'Copiar prompt'}
    </button>
  )
  return (
    <main className="ras" data-pronto>
      <header className="ras-topo">
        <div>
          <p className="ras-selo">Rascunho {ficha.versao}</p>
          <h1>{ficha.nome}</h1>
          <p className="ras-resumo">{ficha.resumo}</p>
        </div>
        <div className="ras-topo__lado">
          <ul className="ras-cores">
            {Object.entries(ficha.cores).map(([nome, cor]) => (
              <li key={nome}>
                <span style={{ background: cor } as CSSProperties} />
                {nome}
                <code>{cor}</code>
              </li>
            ))}
          </ul>
          <p className="ras-conta">
            {faltam ? `${faltam} de ${linhas.length} imagens ainda por gerar` : 'Todas as imagens estão prontas'}
          </p>
        </div>
      </header>

      <section id="abertura">
        <h2>Abertura</h2>
        <p className="ras-nota">
          {a.descricao} <b>Como será feita:</b> {a.tecnica}
        </p>
        <div className="ras-quadros">
          {momentos.map(({ texto, p }, i) => (
            <figure key={texto} className="ras-quadro">
              <div className="ras-quadro__tela" dangerouslySetInnerHTML={{ __html: esbocoDaAbertura(ficha, p) }} />
              <figcaption>
                <b>{i + 1}</b> {texto}
              </figcaption>
            </figure>
          ))}
          <AberturaViva ficha={ficha} />
        </div>
      </section>

      <section id="mapa">
        <div className="ras-linha">
          <h2>Cada seção do convite e suas peças</h2>
          <button type="button" className="ras-botao" aria-pressed={numeros} onClick={() => setNumeros(!numeros)}>
            {numeros ? 'Esconder números' : 'Mostrar números'}
          </button>
        </div>
        <p className="ras-nota">É o convite de verdade da Celebrio, com desenhos no lugar das imagens. Dá para rolar dentro de cada celular.</p>
        <div className="ras-celulares">
          {secoes.map(
            (s) =>
              s.tela && (
                <Celular
                  key={s.id}
                  convite={convite}
                  secao={s.tela}
                  titulo={s.nome}
                  nota={s.proprias.length ? `Imagem própria: ${citar(s.proprias)}` : 'Sem imagem própria'}
                  linhas={linhas}
                  numeros={numeros}
                />
              ),
          )}
        </div>
      </section>

      <section id="lista">
        <h2>Imagens para gerar, por seção</h2>
        <p className="ras-nota">Siga os números. Cada imagem é gerada uma vez só, mesmo quando aparece em várias seções.</p>
        {secoes.map((s) => (
          <article key={s.id} className="ras-secao">
            <h3>{s.nome}</h3>
            {s.ideia && <p>{s.ideia}</p>}
            {s.usadas.length > 0 && (
              <p className="ras-lista__onde">
                {s.proprias.length ? 'Também usa' : 'Nada a gerar aqui. Usa'} das peças gerais: {citar(s.usadas)}.
              </p>
            )}
            {!s.proprias.length && !s.usadas.length && <p className="ras-lista__onde">Nada a gerar aqui.</p>}
            <ol className="ras-lista">
              {s.proprias.map((l) => (
                <li key={l.id}>
                  <span className="ras-num">{l.num}</span>
                  <span className="ras-lista__previa">
                    <img src={l.previa} alt="" />
                  </span>
                  <div>
                    <h4>
                      {l.nome} <em className={l.pronta ? 'is-pronta' : ''}>{l.pronta ? 'imagem pronta' : 'desenho de rascunho'}</em>
                    </h4>
                    <p>{l.descricao}</p>
                    <p className="ras-lista__onde">
                      {l.onde}. {l.formato}. Salvar como{' '}
                      <code>
                        {s.id}/{l.id}.png
                      </code>
                    </p>
                  </div>
                  {l.prompt && botao(l.id, l.prompt)}
                </li>
              ))}
              {s.id === 'abertura' && a.promptVideo && (
                <li>
                  <span className="ras-num">V</span>
                  <span className="ras-lista__previa" />
                  <div>
                    <h4>Vídeo da abertura</h4>
                    <p>Feito por último, a partir das imagens do convite fechado e do convite aberto já aprovadas.</p>
                    <p className="ras-lista__onde">
                      Salvar como <code>abertura/abertura.mp4</code>
                    </p>
                  </div>
                  {botao('video', a.promptVideo)}
                </li>
              )}
            </ol>
          </article>
        ))}
      </section>
    </main>
  )
}

export function RascunhoPage() {
  const pedida = new URLSearchParams(window.location.search).get('ficha')
  const atual = listaDeFichas.find(([k]) => k === pedida || k === `${pedida}/ficha`)
  const irmas = atual ? listaDeFichas.filter(([k]) => k.split('/')[0] === atual[0].split('/')[0]) : listaDeFichas
  return (
    <>
      <nav className="ras-nav" aria-label="Rascunhos">
        {atual && <a href="?">Todos</a>}
        {irmas.map(([k, f]) => (
          <a key={k} href={`?ficha=${encodeURIComponent(k)}`} aria-current={k === atual?.[0] ? 'page' : undefined}>
            {f.nome} · {f.versao}
          </a>
        ))}
      </nav>
      {atual ? (
        <Rascunho chave={atual[0]} ficha={atual[1]} />
      ) : (
        <main className="ras">
          <h1>Rascunhos de convites</h1>
          <p className="ras-nota">{pedida ? `Não achei a ficha "${pedida}". ` : ''}Escolha um rascunho acima. Cada um vem de modelos/&lt;nome&gt;/ficha.json.</p>
        </main>
      )}
    </>
  )
}
