import type { Lang } from '../langs'
import ptBR from './pt-BR'
import ptPT from './pt-PT'
import es from './es'
import en from './en'
import it from './it'
import fr from './fr'

export const siteDict: Record<Lang, unknown> = { 'pt-BR': ptBR, 'pt-PT': ptPT, es, en, it, fr }
