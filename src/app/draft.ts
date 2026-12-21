import type { Lang } from '../i18n/langs'
import { emptyContent, normalizeContent } from './backend/defaults'
import type { InviteContent } from './backend/types'
import { findReadyTemplate, templatesByCategory } from '../content/templates'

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
    return withReadyTemplate({
      step: typeof d.step === 'number' ? d.step : 0,
      category: d.category || 'casamento',
      templateId: d.templateId ?? '',
      baseLang: d.baseLang,
      languages: Array.isArray(d.languages) && d.languages.length ? d.languages : [d.baseLang],
      content: normalizeContent(d.content),
      marketing: Boolean(d.marketing),
      pickModel: typeof d.pickModel === 'boolean' ? d.pickModel : !d.templateId,
    })
  } catch {
    return null
  }
}

/** Rascunho com um modelo que saiu do site: passa para um modelo pronto, sem perder o que foi preenchido */
function withReadyTemplate(d: Draft): Draft {
  if (findReadyTemplate(d.templateId)?.category === d.category) return d
  const category = templatesByCategory(d.category).length ? d.category : 'casamento'
  const t = templatesByCategory(category)[0]
  return { ...d, category, templateId: t?.id ?? '', content: { ...d.content, palette: t?.theme ?? d.content.palette }, step: 0, pickModel: true }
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
  const chosen = findReadyTemplate(templateId)
  // sem modelo escolhido, já começa com o primeiro do evento marcado
  const t = chosen ?? templatesByCategory(category ?? '')[0] ?? templatesByCategory('casamento')[0]
  return {
    step: 0,
    category: t?.category ?? 'casamento',
    templateId: t?.id ?? '',
    baseLang: lang,
    languages: [lang],
    content: emptyContent(t?.theme),
    marketing: false,
    pickModel: !chosen,
  }
}
