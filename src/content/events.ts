import type { Motif } from './motifs'

/**
 * Categorias de evento. Para criar uma nova categoria, acrescente um item
 * aqui (o `id` vira o endereço: #/convites/<id>) e cadastre modelos com o
 * mesmo `category` em content/templates.ts.
 */
export type EventCategory = {
  id: string
  name: string
  /** frase curta exibida no cartão da categoria */
  tagline: string
  /** ilustração em traço fino usada no cartão */
  motif: Motif
  /** como o evento aparece em frases: "convites de casamento" */
  phrase: string
}

export const eventCategories: EventCategory[] = [
  { id: 'casamento', name: 'Casamento', tagline: 'O grande sim, do primeiro convite à festa.', motif: 'rings', phrase: 'casamento' },
  { id: 'noivado', name: 'Noivado', tagline: 'Para anunciar o pedido e reunir quem torceu por vocês.', motif: 'diamond', phrase: 'noivado' },
  { id: 'aniversario', name: 'Aniversário', tagline: 'Mais um ano de histórias para comemorar.', motif: 'balloons', phrase: 'aniversário' },
  { id: 'cha-de-bebe', name: 'Chá de bebê', tagline: 'Carinho e expectativa para quem está chegando.', motif: 'mobile', phrase: 'chá de bebê' },
  { id: 'cha-revelacao', name: 'Chá revelação', tagline: 'Um segredo guardado até o momento certo.', motif: 'reveal', phrase: 'chá revelação' },
  { id: 'cha-de-panela', name: 'Chá de panela', tagline: 'Para montar a casa nova cercada de amigos.', motif: 'teapot', phrase: 'chá de panela' },
  { id: 'formatura', name: 'Formatura', tagline: 'A conquista de anos de dedicação.', motif: 'cap', phrase: 'formatura' },
  { id: 'batizado', name: 'Batizado', tagline: 'Um momento de fé, bênção e família.', motif: 'olive', phrase: 'batizado' },
  { id: 'eventos-especiais', name: 'Eventos especiais', tagline: 'Bodas, jantares, lançamentos e outras ocasiões.', motif: 'sparkle', phrase: 'eventos especiais' },
]

export const findCategory = (id: string | undefined) => eventCategories.find((c) => c.id === id)

/** Estilos usados nos filtros da etapa "Escolha o modelo" */
export const inviteStyles = [
  { id: 'classico', label: 'Clássico' },
  { id: 'minimalista', label: 'Minimalista' },
  { id: 'romantico', label: 'Romântico' },
  { id: 'moderno', label: 'Moderno' },
  { id: 'floral', label: 'Floral' },
  { id: 'luxuoso', label: 'Luxuoso' },
] as const

export type InviteStyle = (typeof inviteStyles)[number]['id']

export const styleLabel = (id: InviteStyle) => inviteStyles.find((s) => s.id === id)?.label ?? id
