/**
 * Desenhos do rascunho: SVG simples no lugar das imagens que ainda não foram geradas.
 * Mostram lugar, tamanho, cor e assunto de cada peça; não tentam parecer foto.
 */
import type { AberturaFicha, Canto, Cores, Ficha, PecaId } from './ficha'

export const W = 720
export const H = 1280

const svg = (w: number, h: number, corpo: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${corpo}</svg>`
export const dataUrl = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`
const n = (v: number) => Math.round(v * 10) / 10
const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** trecho [a, b] do andamento p, suavizado */
const fase = (p: number, a: number, b: number) => {
  const k = clamp((p - a) / (b - a))
  return k * k * (3 - 2 * k)
}

/* ---------- peças de desenho ---------- */
function flor(x: number, y: number, r: number, cor: string, miolo: string, petalas = 6) {
  const p = (raio: number, dist: number, op: number, giro: number) =>
    Array.from({ length: petalas }, (_, i) => `<ellipse cx="0" cy="${n(-dist)}" rx="${n(raio * 0.62)}" ry="${n(raio)}" transform="rotate(${n((360 / petalas) * i + giro)})" fill="${cor}" fill-opacity="${op}" stroke="${miolo}" stroke-opacity=".45" stroke-width="${n(Math.max(0.8, r * 0.025))}"/>`).join('')
  return `<g transform="translate(${n(x)} ${n(y)})">${p(r * 0.55, r * 0.5, 0.85, 0)}${p(r * 0.36, r * 0.28, 0.95, 28)}<circle r="${n(r * 0.14)}" fill="${miolo}"/></g>`
}
const folha = (x: number, y: number, len: number, ang: number, cor: string) =>
  `<path d="M0 0C${n(len * 0.3)} ${n(-len * 0.3)} ${n(len * 0.75)} ${n(-len * 0.22)} ${n(len)} 0C${n(len * 0.75)} ${n(len * 0.22)} ${n(len * 0.3)} ${n(len * 0.3)} 0 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})" fill="${cor}" fill-opacity=".8" stroke="${cor}" stroke-width="1"/>`

/** ramo reto de comprimento `len` na direção `ang`, com folhas aos pares */
function ramo(x: number, y: number, len: number, ang: number, cor: string, folhas = 6) {
  let s = `<path d="M0 0Q${n(len / 2)} ${n(-len * 0.08)} ${n(len)} 0" fill="none" stroke="${cor}" stroke-width="${n(Math.max(1.2, len * 0.012))}"/>`
  for (let i = 1; i <= folhas; i++) {
    const t = i / folhas
    const l = len * 0.2 * (1.15 - t * 0.5)
    const yy = -len * 0.16 * t * (1 - t)
    s += folha(len * t * 0.94, yy, l, -42, cor) + folha(len * t * 0.94, yy, l, 42, cor)
  }
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(ang)})">${s}</g>`
}
const arranjo = (c: Cores, k: number) =>
  ramo(20 * k, 20 * k, 260 * k, 4, c.folha, 7) + ramo(20 * k, 20 * k, 300 * k, 86, c.folha, 8) + ramo(30 * k, 30 * k, 190 * k, 42, c.folha, 5) + flor(75 * k, 75 * k, 72 * k, c.flor, c.metal) + flor(168 * k, 52 * k, 44 * k, c.flor, c.metal) + flor(50 * k, 172 * k, 48 * k, c.flor, c.metal)

function laco(x: number, y: number, k: number, cor: string) {
  const asa = 'M0 0C-40 -70 -150 -95 -175 -55C-190 -20 -120 25 0 0Z'
  const ponta = 'M-8 8C-40 80 -90 150 -130 235L-92 262L-60 250C-40 170 -10 90 6 12Z'
  const risco = 'stroke="#000" stroke-opacity=".28" stroke-width="2.5"'
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k * 10) / 10})" fill="${cor}" ${risco}><path d="${ponta}"/><path d="${ponta}" transform="scale(-1 1)"/><path d="${asa}"/><path d="${asa}" transform="scale(-1 1)"/><rect x="-24" y="-24" width="48" height="46" rx="14"/></g>`
}
const lacre = (x: number, y: number, r: number, cor: string) =>
  `<g transform="translate(${n(x)} ${n(y)})"><path d="${Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2
    const d = r * (1 + 0.035 * Math.sin(i * 0.94) + 0.03 * Math.sin(i * 0.47))
    return `${i ? 'L' : 'M'}${n(Math.cos(a) * d)} ${n(Math.sin(a) * d)}`
  }).join('')}Z" fill="${cor}" stroke="${cor}" stroke-width="${n(r * 0.2)}" stroke-linejoin="round"/><circle r="${n(r * 0.72)}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="3"/>${ramo(-r * 0.4, r * 0.3, r * 0.95, -38, 'rgba(255,255,255,.55)', 4)}</g>`

function voluta(cor: string, larg: number) {
  return `<g fill="none" stroke="${cor}" stroke-width="${larg}" stroke-linecap="round"><path d="M20 300C20 120 120 20 300 20"/><path d="M20 300c0 45 60 45 60 5c0 -24 -32 -24 -32 -2"/><path d="M300 20c45 0 45 60 5 60c-24 0 -24 -32 -2 -32"/><path d="M52 190C90 180 125 140 110 105C98 80 62 95 76 120"/><path d="M190 52C180 90 140 125 105 110C80 98 95 62 120 76"/><path d="M110 110C150 150 190 150 205 120M110 110C150 150 150 190 120 205"/></g>`
}

/* ---------- peças do convite ---------- */
type Desenho = (c: Cores) => string

const grao = (id: string, freq: string, forca: number) =>
  `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .3 0 0 0 0 .26 0 0 0 0 .2 0 0 0 ${forca} 0"/></filter>`
const rasgo = (y: number) => {
  let d = `M0 150V${y}`
  for (let x = 0; x <= 1200; x += 24) d += `L${x} ${n(y + Math.sin(x * 0.7) * 9 + Math.sin(x * 0.043) * 14 + Math.sin(x * 2.1) * 5)}`
  return `${d}V150Z`
}

const DESENHOS: Record<string, Desenho> = {
  // fundos
  papel: (c) => svg(1024, 1024, `${grao('g', '.035', 0.16)}<rect width="1024" height="1024" fill="${c.papel}"/><rect width="1024" height="1024" filter="url(#g)"/>`),
  'papel-oliva': (c) => svg(1024, 1024, `${grao('go', '.045', 0.22)}<rect width="1024" height="1024" fill="${c.destaque}"/><rect width="1024" height="1024" filter="url(#go)"/>`),
  'moldura-renda': (c) =>
    svg(600, 750, `<ellipse cx="300" cy="375" rx="265" ry="330" fill="none" stroke="#FFFFFF" stroke-width="26" stroke-dasharray="14 10"/><ellipse cx="300" cy="375" rx="250" ry="315" fill="none" stroke="#FFFFFF" stroke-width="14"/><ellipse cx="300" cy="375" rx="242" ry="307" fill="none" stroke="${c.metal}" stroke-opacity=".4" stroke-width="3"/>`),
  linho: (c) =>
    svg(720, 1280, `<defs><pattern id="t" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 2h8M0 6h8M2 0v8M6 0v8" stroke="#000" stroke-opacity=".09" stroke-width="1.4"/></pattern></defs><rect width="720" height="1280" fill="${c.faixa}"/><rect width="720" height="1280" fill="url(#t)"/>`),
  seda: (c) =>
    svg(720, 1280, `<defs><linearGradient id="s" x1="0" y1="0" x2="180" y2="90" gradientUnits="userSpaceOnUse" spreadMethod="reflect"><stop stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs><rect width="720" height="1280" fill="${c.faixa}"/><rect width="720" height="1280" fill="url(#s)"/>`),
  liso: (c) => svg(720, 1280, `<rect width="720" height="1280" fill="${c.faixa}"/>`),
  // borda das faixas: o papel ocupa a parte de baixo
  'papel-rasgado': (c) => svg(1200, 150, `<path d="${rasgo(58)}" fill="#fff" fill-opacity=".85"/><path d="${rasgo(76)}" fill="${c.papel}"/>`),
  renda: (c) =>
    svg(1200, 150, `<path d="M0 150V80H1200V150Z" fill="${c.papel}"/>${Array.from({ length: 20 }, (_, i) => `<g transform="translate(${30 + i * 60} 80)"><circle r="30" fill="${c.papel}"/><circle r="20" fill="none" stroke="${c.metal}" stroke-width="2" stroke-dasharray="4 5"/><circle r="7" fill="${c.faixa}"/></g>`).join('')}`),
  ondas: (c) => svg(1200, 150, `<path d="M0 150V80C100 30 200 30 300 80S500 130 600 80S800 30 900 80S1100 130 1200 80V150Z" fill="${c.papel}"/>`),
  // ornamentos
  flores: (c) => svg(1200, 300, ramo(560, 150, 470, 180, c.folha, 6) + ramo(640, 150, 470, 0, c.folha, 6) + flor(535, 158, 58, c.flor, c.metal) + flor(665, 158, 58, c.flor, c.metal) + flor(600, 138, 84, c.flor, c.metal)),
  folhas: (c) => svg(1200, 300, ramo(596, 150, 500, 180, c.folha, 7) + ramo(604, 150, 500, 0, c.folha, 7) + `<circle cx="600" cy="150" r="12" fill="${c.metal}"/>`),
  laco: (c) => svg(1200, 300, `<path d="M60 110H1140" stroke="${c.destaque}" stroke-width="16"/>${laco(600, 110, 0.7, c.destaque)}`),
  linha: (c) => svg(1200, 300, `<path d="M120 150H540M660 150H1080" stroke="${c.metal}" stroke-width="5"/><path d="M600 110L640 150L600 190L560 150Z" fill="none" stroke="${c.metal}" stroke-width="5"/>`),
  arabesco: (c) => svg(400, 400, voluta(c.metal, 7)),
  'canto-flores': (c) => svg(400, 400, arranjo(c, 1.15)),
  'canto-folhas': (c) => svg(400, 400, ramo(24, 24, 340, 3, c.folha, 6) + ramo(24, 24, 340, 87, c.folha, 6) + ramo(30, 30, 200, 45, c.folha, 6)),
  aliancas: (c) => svg(800, 500, `<g fill="none" stroke="${c.metal}"><ellipse cx="310" cy="290" rx="165" ry="140" stroke-width="24"/><ellipse cx="490" cy="290" rx="165" ry="140" stroke-width="24"/></g>${ramo(430, 150, 230, -28, c.folha, 6)}${flor(420, 140, 52, c.flor, c.metal)}`),
  casal: (c) =>
    svg(600, 760, `<g fill="${c.papel}" stroke="${c.tinta}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M330 235C390 225 430 250 435 300L445 700H335L325 420Z"/><path d="M390 470V700"/><circle cx="365" cy="165" r="48"/><path d="M225 285C190 330 200 380 215 410C150 520 90 620 60 710H360C350 600 320 500 290 410C305 370 300 310 275 285Z"/><circle cx="250" cy="215" r="44"/><path d="M215 190C150 260 130 400 110 520" fill="none"/><path d="M270 320L380 300M225 330C250 380 300 370 330 350" fill="none"/></g>${flor(170, 450, 38, c.flor, c.metal)}`),
  buque: (c) =>
    svg(600, 700, `<rect width="600" height="700" fill="#fff"/>${ramo(300, 330, 270, -140, c.folha, 7)}${ramo(300, 330, 270, -40, c.folha, 7)}${ramo(300, 330, 290, -90, c.folha, 7)}<path d="M300 380L255 640M300 380L300 660M300 380L345 640" stroke="${c.folha}" stroke-width="9"/>${flor(210, 270, 88, c.flor, c.metal)}${flor(392, 270, 88, c.flor, c.metal)}${flor(300, 190, 84, c.flor, c.metal)}${flor(300, 330, 98, c.flor, c.metal)}${laco(300, 470, 0.5, c.destaque)}`),
  lacre: (c) => svg(600, 600, `<rect width="600" height="600" fill="#fff"/>${lacre(300, 300, 190, c.destaque)}`),
  'icone-local': (c) =>
    svg(800, 600, `<g fill="none" stroke="${c.destaque}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M180 480V290a220 220 0 0 1 440 0v190"/><path d="M235 480V310a165 165 0 0 1 330 0v170" stroke-opacity=".55"/><path d="M130 480H670"/><path d="M320 480V365a80 80 0 0 1 160 0v115" fill="${c.faixa}" fill-opacity=".45"/></g>${ramo(165, 315, 160, -72, c.folha, 5)}${ramo(635, 315, 160, -108, c.folha, 5)}`),
  'icone-hospedagem': (c) =>
    svg(500, 500, `<g fill="none" stroke="${c.destaque}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M110 390H390"/><path d="M150 390C150 345 350 345 350 390" fill="${c.faixa}" fill-opacity=".5"/><path d="M250 355V200"/><path d="M180 270C180 298 320 298 320 270Z" fill="${c.faixa}" fill-opacity=".45"/><path d="M250 185C210 155 185 190 190 230"/><path d="M250 185C290 155 315 190 310 230"/><path d="M250 185V130" stroke="${c.metal}"/></g>`),
  'flores-presentes': (c) =>
    svg(1200, 300, ramo(550, 185, 430, 174, c.folha, 6) + ramo(650, 185, 430, 6, c.folha, 6) + flor(470, 168, 56, c.flor, c.metal) + flor(730, 168, 56, c.flor, c.metal) + flor(600, 150, 74, c.flor, c.metal)),
  'convidados-aquarela': (c) =>
    svg(720, 760, `<g opacity=".92"><path d="M115 690C125 480 145 360 195 315C245 360 265 480 275 690Z" fill="${c.folha}" fill-opacity=".68" stroke="${c.tinta}" stroke-width="4"/><circle cx="195" cy="235" r="38" fill="${c.faixa}" stroke="${c.tinta}" stroke-width="4"/><path d="M285 690L300 325C340 305 390 305 425 325L440 690H372L362 495L352 690Z" fill="${c.tinta}" fill-opacity=".86"/><circle cx="362" cy="225" r="40" fill="${c.faixa}" stroke="${c.tinta}" stroke-width="4"/><path d="M465 690C478 475 502 355 548 318C595 355 615 475 628 690Z" fill="${c.metal}" fill-opacity=".65" stroke="${c.tinta}" stroke-width="4"/><circle cx="548" cy="238" r="36" fill="${c.faixa}" stroke="${c.tinta}" stroke-width="4"/></g>`),
  'cachorrinho-flores': (c) =>
    svg(720, 560, `<g stroke="${c.tinta}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="360" cy="400" rx="115" ry="95" fill="#E3C492"/><circle cx="360" cy="235" r="92" fill="#E8CA98"/><path d="M275 200C235 235 230 305 262 325C285 335 295 290 295 255Z" fill="#C9A26B"/><path d="M445 200C485 235 490 305 458 325C435 335 425 290 425 255Z" fill="#C9A26B"/><circle cx="328" cy="220" r="9" fill="${c.tinta}"/><circle cx="392" cy="220" r="9" fill="${c.tinta}"/><ellipse cx="360" cy="255" rx="16" ry="11" fill="${c.tinta}"/><path d="M342 276Q360 294 378 276" fill="none"/></g>${ramo(250, 315, 220, -4, c.folha, 5)}${flor(310, 305, 34, c.flor, c.metal)}${flor(410, 305, 32, c.flor, c.metal)}`),
  'local-moldura-oliva': (c) =>
    svg(800, 620, `<rect x="28" y="28" width="744" height="564" rx="28" fill="${c.destaque}" stroke="${c.tinta}" stroke-width="6"/><rect x="52" y="52" width="696" height="516" rx="18" fill="none" stroke="${c.metal}" stroke-width="4" stroke-dasharray="10 6"/><rect x="76" y="76" width="648" height="468" rx="12" fill="${c.papel}"/><path d="M76 435Q260 390 400 412T724 428V544H76Z" fill="${c.folha}" fill-opacity=".42"/><g fill="#E3D9C5" stroke="${c.tinta}" stroke-opacity=".45" stroke-width="3"><rect x="235" y="250" width="330" height="190" rx="4"/><path d="M215 250L400 175L585 250Z" fill="#D5C8B0"/><path d="M350 440V345a50 50 0 0 1 100 0V440Z" fill="${c.destaque}" fill-opacity=".35"/></g><path d="M145 450Q162 245 178 450Z" fill="${c.destaque}"/><path d="M620 450Q638 250 656 450Z" fill="${c.destaque}"/>`),
  'arco-programacao': (c) =>
    svg(800, 480, `<g fill="none" stroke="${c.destaque}" stroke-width="6" stroke-linecap="round"><path d="M250 430V245a150 150 0 0 1 300 0V430"/><path d="M285 430V255a115 115 0 0 1 230 0V430" stroke-opacity=".5"/><path d="M190 430H610"/></g>${ramo(135, 360, 175, -62, c.folha, 6)}${ramo(665, 360, 175, -118, c.folha, 6)}${flor(400, 95, 34, c.flor, c.metal)}`),
  'paisagem-rodape': (c) =>
    svg(1200, 520, `<defs><linearGradient id="fFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c.papel}" stop-opacity="0"/><stop offset="45%" stop-color="${c.folha}" stop-opacity=".18"/><stop offset="100%" stop-color="${c.destaque}" stop-opacity=".42"/></linearGradient></defs><rect width="1200" height="520" fill="url(#fFade)"/><path d="M0 320Q260 220 560 290T1200 265V520H0Z" fill="${c.folha}" fill-opacity=".34"/><path d="M0 390Q340 315 680 375T1200 355V520H0Z" fill="${c.destaque}" fill-opacity=".46"/><path d="M120 460Q142 195 164 460Z" fill="${c.destaque}" fill-opacity=".72"/><path d="M185 470Q202 255 218 470Z" fill="${c.folha}" fill-opacity=".7"/><path d="M975 465Q998 205 1022 465Z" fill="${c.destaque}" fill-opacity=".72"/><path d="M1045 475Q1062 265 1080 475Z" fill="${c.folha}" fill-opacity=".7"/>`),
  'ramo-programacao': (c) =>
    svg(240, 960, `<path d="M120 24C148 210 92 410 120 600C146 760 98 860 120 936" fill="none" stroke="${c.destaque}" stroke-width="6" stroke-linecap="round"/>${ramo(120, 150, 96, -145, c.folha, 3)}${ramo(120, 210, 92, -35, c.folha, 3)}${ramo(120, 440, 102, -142, c.folha, 3)}${ramo(120, 500, 96, -38, c.folha, 3)}${ramo(120, 740, 100, -145, c.folha, 3)}${ramo(120, 800, 96, -35, c.folha, 3)}${flor(120, 175, 22, c.flor, c.metal)}${flor(120, 470, 22, c.flor, c.metal)}${flor(120, 770, 22, c.flor, c.metal)}`),
}

const PADRAO: Record<PecaId, string> = {
  papel: 'papel',
  'papel-oliva': 'papel-oliva',
  linho: 'linho',
  'moldura-renda': 'moldura-renda',
  'papel-rasgado': 'papel-rasgado',
  divisor: 'flores',
  arabesco: 'arabesco',
  aliancas: 'aliancas',
  'ramo-programacao': 'ramo-programacao',
  'icone-local': 'icone-local',
  'local-moldura': 'local-moldura-oliva',
  'icone-hospedagem': 'icone-hospedagem',
  'flores-presentes': 'flores-presentes',
  casal: 'casal',
  'casal-noivas': 'casal',
  'casal-noivos': 'casal',
  buque: 'buque',
  rodape: 'paisagem-rodape',
}

export function esbocoDaPeca(ficha: Ficha, id: PecaId): string {
  const peca = ficha.pecas[id]
  const nome = peca?.desenho ?? PADRAO[id]
  if (peca?.svg) return peca.svg
  const desenho = DESENHOS[nome]
  if (!desenho) throw new Error(`Ficha ${ficha.id}: desenho "${nome}" não existe (peça ${id}). Use um destes: ${Object.keys(DESENHOS).join(', ')}; ou mande o campo svg.`)
  return desenho(ficha.cores)
}

/* ---------- capa (convite aberto) ---------- */
export function esbocoDaCapa(ficha: Ficha): string {
  const c = ficha.cores
  const aberto = ficha.abertura.aberto
  if (aberto?.svg) return aberto.svg
  const gira: Record<Canto, string> = {
    'sup-esq': '',
    'sup-dir': `translate(${W} 0) scale(-1 1)`,
    'inf-esq': `translate(0 ${H}) scale(1 -1)`,
    'inf-dir': `translate(${W} ${H}) scale(-1 -1)`,
  }
  const cantos = (aberto?.cantos ?? ['sup-esq', 'sup-dir', 'inf-esq', 'inf-dir']).map((k) => `<g transform="${gira[k]}">${arranjo(c, 0.92)}</g>`).join('')
  return svg(W, H, `${grao('gc', '.035', 0.14)}<rect width="${W}" height="${H}" fill="${c.papel}"/><rect width="${W}" height="${H}" filter="url(#gc)"/><rect x="26" y="26" width="${W - 52}" height="${H - 52}" fill="none" stroke="${c.metal}" stroke-opacity=".6" stroke-width="2.5"/>${cantos}`)
}

export function esbocoDaCapaDia(ficha: Ficha): string {
  const abertoDia = ficha.abertura.abertoDia
  if (abertoDia?.svg) return abertoDia.svg
  return esbocoDaCapa(ficha)
}

/* ---------- abertura, no andamento p (0 = fechado, 1 = capa) ---------- */
const nomesNoCartao = (x: number, y: number, w: number, h: number, ficha: Ficha, extra = '') =>
  `<g ${extra}><rect x="${n(x - w / 2)}" y="${n(y - h / 2)}" width="${w}" height="${h}" fill="${ficha.cores.papel}" stroke="#000" stroke-opacity=".18" stroke-width="2"/><text x="${n(x)}" y="${n(y + 12)}" text-anchor="middle" font-family="Allura, cursive" font-size="${n((w * 1.9) / Math.max(12, (ficha.nomes ?? ['Beatriz', 'Henrique']).join(' & ').length))}" fill="${ficha.cores.destaque}">${(ficha.nomes ?? ['Beatriz', 'Henrique']).join(' &amp; ').replace(/[<>]/g, '')}</text></g>`

function fechoDe(a: AberturaFicha, c: Cores, x: number, y: number, meiaLargura: number) {
  const cor = a.corFecho ?? c.destaque
  const faixa = (h: number) => `<rect x="${x - meiaLargura}" y="${y - h / 2}" width="${meiaLargura * 2}" height="${h}" fill="${cor}"/>`
  switch (a.fecho ?? 'nenhum') {
    case 'laco':
      return faixa(84) + laco(x, y, 1.1, cor)
    case 'fita':
      return faixa(60)
    case 'cordao':
      return faixa(9) + laco(x, y, 0.5, cor)
    case 'lacre':
      return lacre(x, y, 74, cor)
    default:
      return ''
  }
}

export function esbocoDaAbertura(ficha: Ficha, p: number): string {
  const a = ficha.abertura
  const c = ficha.cores
  const capa = esbocoDaCapa(ficha)
  /** a capa dentro de um retângulo que cresce até a tela toda */
  const capaEm = (x: number, y: number, w: number, h: number, k: number) => {
    const m = (v: number, fim: number) => n(v + (fim - v) * k)
    return `<image href="${dataUrl(capa)}" x="${m(x, 0)}" y="${m(y, 0)}" width="${m(w, W)}" height="${m(h, H)}" preserveAspectRatio="xMidYMid slice"/>`
  }
  const fundo = `<rect width="${W}" height="${H}" fill="${a.fundo ?? c.faixa}"/>`
  const cai = fase(p, 0, 0.4)
  const cheio = fase(p, 0.78, 1)

  if (a.tipo === 'propria') {
    const q = a.quadros ?? []
    if (!q.length) throw new Error(`Ficha ${ficha.id}: abertura "propria" precisa de "quadros" (SVG de 720x1280).`)
    const pos = p * (q.length - 1)
    const i = Math.min(q.length - 1, Math.floor(pos))
    const camada = (s: string, op: number) => `<image href="${dataUrl(s)}" width="${W}" height="${H}" opacity="${n(op * 10) / 10}"/>`
    return svg(W, H, camada(q[i], 1) + (q[i + 1] ? camada(q[i + 1], pos - i) : ''))
  }

  if (a.tipo === 'portas') {
    const x0 = 70
    const y0 = 196
    const pw = 290
    const ph = 890
    const vira = fase(p, 0.36, 0.66)
    const sx = Math.cos(vira * Math.PI * 0.6)
    const relevo = (esp: boolean) => `<g transform="${esp ? `translate(${pw} 0) scale(-1 1)` : ''}"><g transform="translate(18 18) scale(.72)">${voluta('rgba(0,0,0,.2)', 7)}</g><g transform="translate(18 ${ph - 18}) scale(.72 -.72)">${voluta('rgba(0,0,0,.2)', 7)}</g></g>`
    const porta = (lado: 'e' | 'd') => {
      const e = lado === 'e'
      const t = e ? `translate(${x0} ${y0}) scale(${n(sx * 100) / 100} 1)` : `translate(${x0 + pw * 2} ${y0}) scale(${n(sx * 100) / 100} 1) translate(${-pw} 0)`
      return `<g transform="${t}"><rect width="${pw}" height="${ph}" fill="${a.cor ?? c.papel}" stroke="#000" stroke-opacity=".22" stroke-width="2"/>${sx > 0 ? relevo(!e) : ''}</g>`
    }
    return svg(
      W,
      H,
      `${fundo}<rect x="${x0 + 8}" y="${y0 + 12}" width="${pw * 2}" height="${ph}" fill="#000" opacity=".14"/>${capaEm(x0, y0, pw * 2, ph, cheio)}<g opacity="${n(1 - cheio)}">${porta('e')}${porta('d')}</g>${nomesNoCartao(360, 388, 250, 120, ficha, `opacity="${n(1 - fase(p, 0.36, 0.5))}"`)}<g transform="translate(0 ${n(cai * 900)})" opacity="${n(1 - fase(p, 0.3, 0.42))}">${fechoDe(a, c, 360, 650, pw)}</g>`,
    )
  }

  if (a.tipo === 'envelope') {
    const cor = a.cor ?? c.papel
    const aba = fase(p, 0.28, 0.5)
    const sobe = fase(p, 0.5, 0.78)
    const x = 60
    const y = 430
    const w = 600
    const h = 420
    const escala = 1 - 2 * aba
    const abaSvg = `<path d="M${x} ${y}L360 ${n(y + 250 * escala)}L${x + w} ${y}Z" fill="${cor}" stroke="#000" stroke-opacity=".25" stroke-width="2"/>`
    const corpo = `<path d="M${x} ${y}L360 ${y + 235}L${x + w} ${y}V${y + h}H${x}Z" fill="${cor}" stroke="#000" stroke-opacity=".22" stroke-width="2"/>`
    const cartaoY = y + 20 - sobe * 330
    const cartao = capaEm(x + 24, cartaoY, w - 48, 380, cheio)
    return svg(
      W,
      H,
      `${fundo}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity=".12"/>${escala < 0 ? abaSvg : ''}${cheio ? '' : cartao}${corpo}${escala >= 0 ? abaSvg : ''}${cheio ? cartao : ''}<g transform="translate(0 ${n(cai * 900)})" opacity="${n(1 - fase(p, 0.26, 0.4))}">${fechoDe(a, c, 360, y + 245, w / 2)}</g>`,
    )
  }

  // cortina, flores e véu: a capa já está inteira atrás
  const abre = fase(p, 0.15, 1)
  let frente = ''
  if (a.tipo === 'cortina') {
    const cor = a.cor ?? c.destaque
    const dobras = Array.from({ length: 7 }, (_, i) => `<rect x="${i * 53}" width="27" height="${H}" fill="#000" opacity=".16"/><rect x="${i * 53 + 32}" width="10" height="${H}" fill="#fff" opacity=".16"/>`).join('')
    const pano = `<rect width="371" height="${H}" fill="${cor}"/>${dobras}`
    frente = `<g transform="translate(${n(-abre * 380)} 0)">${pano}</g><g transform="translate(${n(W + abre * 380)} 0) scale(-1 1)">${pano}</g><rect y="22" width="${W}" height="16" rx="8" fill="${c.metal}" opacity="${n(1 - fase(p, 0.85, 1))}"/>`
  } else if (a.tipo === 'flores') {
    const cor = a.cor ?? c.flor
    for (let i = 0; i < 11; i++) {
      const x = -10 + i * 74
      const lado = x < W / 2 ? -1 : 1
      const len = 820 + ((i * 263) % 430)
      let cacho = `<path d="M0 0V${len}" stroke="${c.folha}" stroke-width="4"/>${folha(0, 40, 90, 60, c.folha)}${folha(0, 90, 80, 125, c.folha)}`
      for (let y = 80; y < len; y += 46) {
        const r = 46 * (1 - (y / len) * 0.62)
        cacho += `<circle cx="${n(Math.sin(y) * r * 0.5)}" cy="${y}" r="${n(r * 0.72)}" fill="${cor}" stroke="${c.metal}" stroke-opacity=".5" stroke-width="1.5"/><circle cx="${n(-Math.sin(y) * r * 0.6)}" cy="${y + 20}" r="${n(r * 0.6)}" fill="${cor}" stroke="${c.metal}" stroke-opacity=".5" stroke-width="1.5"/>`
      }
      frente += `<g transform="translate(${n(x + lado * abre * 460)} -20)">${cacho}</g>`
    }
  } else {
    const cor = a.cor ?? '#ffffff'
    frente = `<g transform="translate(0 ${n(-abre * (H + 80))})"><rect width="${W}" height="${H + 40}" fill="${cor}" opacity=".78"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${40 + i * 82} 0C${10 + i * 82} 400 ${80 + i * 82} 800 ${36 + i * 82} ${H + 40}" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="14"/>`).join('')}<path d="M0 ${H + 40}${Array.from({ length: 12 }, () => 'q30 40 60 0').join('')}" fill="${cor}" stroke="${c.metal}" stroke-width="2"/></g>`
  }
  const medalhao = nomesNoCartao(360, 560, 270, 130, ficha, `opacity="${n(1 - fase(p, 0.02, 0.2))}"`)
  return svg(W, H, capaEm(0, 0, W, H, 1) + frente + medalhao)
}
