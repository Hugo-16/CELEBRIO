import type { Lang } from '../i18n/langs'
import { emptyContent, normalizeContent } from './backend/defaults'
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
  /** a pessoa chegou sem modelo escolhido: a criação começa pela escolha do modelo */
  pickModel: boolean
}

const KEY = 'celebrio:rascunho'

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Partial<Draft>
    // rascunhos de versões antigas do site não têm os campos novos: completa com os padrões
    if (!d || typeof d !== 'object' || !d.baseLang) return null
    return {
      step: typeof d.step === 'number' ? d.step : 0,
      category: d.category || 'casamento',
      templateId: d.templateId ?? '',
      baseLang: d.baseLang,
      languages: Array.isArray(d.languages) && d.languages.length ? d.languages : [d.baseLang],
      content: normalizeContent(d.content),
      marketing: Boolean(d.marketing),
      pickModel: typeof d.pickModel === 'boolean' ? d.pickModel : !d.templateId,
    }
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
    pickModel: !t,
  }
}
