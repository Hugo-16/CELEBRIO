/**
 * Fichas de modelos novos (modelos/<id>/ficha*.json), lidas pela página de rascunho.
 * O formato está explicado em .agents/skills/convites-casamento/references/ficha.md.
 */
import type { ArtPieces, TemplateLook } from '../../content/templates'

export type Cores = {
  papel: string
  tinta: string
  destaque: string
  /** faixas (contagem, traje, fotos) */
  faixa: string
  /** folhagem, flores e metal dos desenhos do rascunho */
  folha: string
  flor: string
  metal: string
}

export type PecaFicha = {
  /** desenho pronto do rascunho (lista em esbocos.ts) */
  desenho?: string
  /** desenho próprio, em SVG completo; vale mais que `desenho` */
  svg?: string
  /** o que a imagem final vai mostrar, em uma frase */
  descricao: string
  /** prompt pronto para o Nano Banana 3 */
  prompt?: string
}

export type TipoAbertura = 'portas' | 'envelope' | 'cortina' | 'flores' | 'veu' | 'propria'

export type AberturaFicha = {
  tipo: TipoAbertura
  /** o que fecha o convite (portas e envelope) */
  fecho?: 'laco' | 'lacre' | 'fita' | 'cordao' | 'nenhum'
  corFecho?: string
  /** cor do tecido, das flores ou do envelope */
  cor?: string
  /** fundo atrás do convite fechado */
  fundo?: string
  /** só no tipo `propria`: um SVG (720x1280) por momento */
  quadros?: string[]
  /** legenda de cada momento */
  passos: string[]
  /** como vai ser feita: vídeo (duas imagens + Veo) ou código */
  tecnica: string
  segundos?: number
  descricao: string
  /** imagens da abertura e seus prompts */
  fechado?: PecaFicha
  aberto?: PecaFicha & { cantos?: Canto[] }
  /** capa alternativa para o modo Dia (quando o modelo tem botão Dia / Noite) */
  abertoDia?: PecaFicha & { cantos?: Canto[] }
  /** cores dos textos na capa nos modos Noite e Dia */
  tintaNoite?: string
  tintaDia?: string
  promptVideo?: string
  /** região de abertura-fim.jpg que vira a capa (px do vídeo), depois de medida */
  zoom?: { x: number; y: number; width: number; height: number }
}

export type Canto = 'sup-esq' | 'sup-dir' | 'inf-esq' | 'inf-dir'

export type Ficha = {
  id: string
  nome: string
  versao: string
  resumo: string
  cores: Cores
  nomes?: [string, string]
  /** identidade visual própria do modelo (evita repetir o molde do Laço de Cetim) */
  look?: TemplateLook
  abertura: AberturaFicha
  pecas: Partial<Record<PecaId, PecaFicha>>
  /** o que cada seção leva da inspiração, em uma frase */
  secoes?: Partial<Record<SecaoId, string>>
}

/** peça da ficha (nome do arquivo) → campo do modelo, onde aparece e formato pedido */
export const PECAS = {
  papel: { campo: 'paper', nome: 'Papel', onde: 'Fundo do convite inteiro, repetido', formato: 'Quadrado 1:1, sem emenda' },
  'papel-oliva': { campo: 'countdownPaper', nome: 'Papel fibroso da contagem', onde: 'Fundo do bloco de contagem regressiva', formato: 'Quadrado 1:1, sem emenda' },
  linho: { campo: 'linen', nome: 'Tecido das faixas / RSVP', onde: 'Fundo da confirmação, traje e fotos', formato: 'Vertical 9:16' },
  'moldura-renda': { campo: 'photoLaceFrame', nome: 'Moldura de renda bordada', onde: 'Ao redor da foto importada pelo casal', formato: 'Vertical 4:5, centro e borda transparentes' },
  'papel-rasgado': { campo: 'torn', nome: 'Borda das faixas', onde: 'Passagem entre o papel e as faixas', formato: 'Faixa larga 8:1, fundo transparente' },
  divisor: { campo: 'divider', nome: 'Divisor', onde: 'Embaixo do título de cada seção', formato: 'Faixa 4:1, fundo transparente' },
  arabesco: { campo: 'corner', nome: 'Canto', onde: 'Cantos de cima da contagem e da confirmação', formato: 'Quadrado, só o canto esquerdo, transparente' },
  aliancas: { campo: 'rings', nome: 'Ilustração da programação', onde: 'Topo da programação', formato: 'Horizontal, fundo transparente' },
  'ramo-programacao': { campo: 'programVine', nome: 'Ramo crescente da programação', onde: 'Lateral da programação, cresce ao rolar', formato: 'Vertical 1:4, fundo transparente' },
  'icone-local': { campo: 'venueIcon', nome: 'Ilustração do local (topo)', onde: 'Topo de Data e local', formato: 'Horizontal 4:3, fundo transparente' },
  'local-moldura': { campo: 'venueFrame', nome: 'Local em moldura verde-oliva', onde: 'Centro de Data e local', formato: 'Horizontal 4:3, fundo transparente' },
  'icone-hospedagem': { campo: 'staysIcon', nome: 'Ícone de hospedagem', onde: 'Topo de Hospedagem', formato: 'Quadrado 1:1, fundo transparente' },
  'flores-presentes': { campo: 'giftsFlorals', nome: 'Arranjo de presentes', onde: 'Base do cartão de Presentes', formato: 'Faixa 4:1, fundo transparente' },
  casal: { campo: 'couple', nome: 'Traje / Convidados', onde: 'Topo da seção Traje', formato: 'Vertical, fundo transparente' },
  'casal-noivas': { campo: 'coupleBrides', nome: 'Casal: duas noivas', onde: 'Seção Traje, se o casal escolher', formato: 'Vertical, fundo transparente' },
  'casal-noivos': { campo: 'coupleGrooms', nome: 'Casal: dois noivos', onde: 'Seção Traje, se o casal escolher', formato: 'Vertical, fundo transparente' },
  buque: { campo: 'bouquet', nome: 'Imagem da confirmação', onde: 'Centro de Confirmar presença', formato: 'Vertical, fundo branco puro' },
  rodape: { campo: 'footerArt', nome: 'Paisagem do encerramento', onde: 'Base do Encerramento', formato: 'Panorâmica 16:9, borda superior suave' },
} as const satisfies Record<string, { campo: keyof ArtPieces; nome: string; onde: string; formato: string }>

export type PecaId = keyof typeof PECAS
export const PECA_IDS = Object.keys(PECAS) as PecaId[]

/** imagem que se gera: as da abertura/capa e as peças */
export type ImagemId = 'fechado' | 'aberto' | 'aberto-dia' | PecaId

type Secao = {
  nome: string
  /** seção do convite mostrada no celular (data-sec em InviteView.tsx) */
  tela?: string
  /** imagens que nascem nesta seção; a chave da seção é a pasta dos originais */
  proprias: ImagemId[]
  /** peças gerais que também aparecem aqui: não são geradas de novo */
  usa: PecaId[]
}

/** seções na ordem do convite; cada imagem pertence a uma só */
export const SECOES = {
  abertura: { nome: 'Abertura', proprias: ['fechado'], usa: [] },
  capa: { nome: 'Capa', tela: 'inicio', proprias: ['aberto', 'aberto-dia'], usa: [] },
  geral: { nome: 'Peças gerais', proprias: ['papel', 'papel-oliva', 'linho', 'papel-rasgado', 'divisor', 'arabesco'], usa: [] },
  contagem: { nome: 'Contagem regressiva', tela: 'countdown', proprias: [], usa: ['papel-oliva', 'linho', 'papel-rasgado', 'divisor', 'arabesco'] },
  historia: { nome: 'Nossa história', tela: 'story', proprias: ['moldura-renda'], usa: ['papel'] },
  local: { nome: 'Data e local', tela: 'venues', proprias: ['icone-local', 'local-moldura'], usa: ['papel', 'divisor'] },
  hospedagem: { nome: 'Hospedagem', tela: 'stays', proprias: ['icone-hospedagem'], usa: ['papel', 'divisor'] },
  programacao: { nome: 'Programação', tela: 'program', proprias: ['aliancas', 'ramo-programacao'], usa: ['papel', 'divisor'] },
  traje: { nome: 'Traje', tela: 'dress', proprias: ['casal', 'casal-noivas', 'casal-noivos'], usa: ['linho', 'papel-rasgado', 'divisor'] },
  presentes: { nome: 'Presentes', tela: 'gifts', proprias: ['flores-presentes'], usa: ['papel', 'divisor'] },
  confirmacao: { nome: 'Confirmação de presença', tela: 'rsvp', proprias: ['buque'], usa: ['papel', 'divisor', 'arabesco'] },
  perguntas: { nome: 'Perguntas', tela: 'faq', proprias: [], usa: ['papel', 'divisor'] },
  fotos: { nome: 'Fotos dos convidados', tela: 'photos', proprias: [], usa: ['linho', 'papel-rasgado', 'divisor'] },
  final: { nome: 'Encerramento', tela: 'footer', proprias: ['rodape'], usa: [] },
} as const satisfies Record<string, Secao>

export type SecaoId = keyof typeof SECOES
export const listaDeSecoes = Object.entries(SECOES) as [SecaoId, Secao][]

const fichas = import.meta.glob<Ficha>('/modelos/*/ficha*.json', { eager: true, import: 'default' })
const imagens = import.meta.glob<string>('/src/assets/convites/*/{pecas/*.webp,abertura-*.jpg}', { eager: true, import: 'default', query: '?url' })

/** [endereço curto, ficha]: "exemplo-lacre-oliva/ficha-b" */
export const listaDeFichas = Object.entries(fichas)
  .map(([caminho, ficha]) => [caminho.replace('/modelos/', '').replace('.json', ''), ficha] as const)
  .sort((a, b) => a[0].localeCompare(b[0]))

/** imagem final já preparada, se existir (o rascunho troca o desenho por ela) */
export const imagemPronta = (id: string, arquivo: string): string | undefined => imagens[`/src/assets/convites/${id}/${arquivo}`]
