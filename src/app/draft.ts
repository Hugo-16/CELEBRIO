import type { Lang } from '../i18n/langs'
import { emptyContent } from './backend/defaults'
import type { InviteContent } from './backend/types'
import { findTemplate } from '../content/templates'

/** Rascunho do assistente de criação, guardado no navegador até a conta ser criada */
export type Draft = {
  step: number
  category: string
  templateId: string
  baseLang: Lang
  languages: Lang[]
  content: InviteContent
  marketing: boolean
}

const KEY = 'celebrio:rascunho'

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Draft) : null
  } catch {
    return null
  }
}

export function saveDraft(d: Draft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* navegação privada: segue sem salvar */
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignora */
  }
}

export function newDraft(lang: Lang, templateId?: string, category?: string): Draft {
  const t = findTemplate(templateId)
  return {
    step: 0,
    category: t?.category ?? category ?? 'casamento',
    templateId: t?.id ?? '',
    baseLang: lang,
    languages: [lang],
    content: emptyContent(t?.theme),
    marketing: false,
  }
}
