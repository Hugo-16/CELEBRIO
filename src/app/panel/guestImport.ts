import type { Lang } from '../../i18n/langs'
import type { Guest } from '../backend'
import { normalizeWhatsapp } from '../phone'

/**
 * Colunas da planilha modelo, nesta ordem:
 * nomes (separados por vírgula) · WhatsApp · nome do convite · acompanhante (sim/não)
 */
export type ImportRow = {
  names: string[]
  label: string
  phoneRaw: string
  /** só dígitos com código do país; null = número que não deu para usar */
  phone: string | null
  plusOne: boolean
  /** já existe um convite com esse WhatsApp ou esses nomes */
  duplicate: boolean
}

/** Números das linhas de exemplo do modelo: se ficarem na planilha, são ignoradas */
export const EXAMPLE_PHONES = ['5511912345678', '5521998765432']

const YES = /^(s|sim|si|sí|y|yes|oui|o|x|1|true|verdadeiro|vrai|vero)$/i
const HEADER = /nome|name|nombre|nom\b|convid|invit|guest|whatsapp|telefone|phone/i
const phoneLike = (s: string) => (s.match(/\d/g)?.length ?? 0) >= 8 && !/[a-zà-ü]/i.test(s.replace(/^\+/, ''))

const key = (names: string[]) =>
  names
    .map((n) => n.toLowerCase().replace(/\s+/g, ' ').trim())
    .sort()
    .join('|')

export function rowsToImport(rows: string[][], lang: Lang, existing: Guest[]): ImportRow[] {
  const phones = new Set(existing.map((g) => g.phone).filter(Boolean))
  const names = new Set(existing.map((g) => key(g.people.map((p) => p.name))))
  const out: ImportRow[] = []
  rows.forEach((raw, i) => {
    let cells = raw.map((c) => (c ?? '').trim())
    // cabeçalho: primeira linha com títulos e sem telefone
    if (i === 0 && HEADER.test(cells[0] ?? '') && !phoneLike(cells[1] ?? '')) return
    // linha colada sem separador: "Ana Souza 11 91234-5678"
    if (cells.filter(Boolean).length === 1) {
      const m = /^(.*?)[\s,;:–-]*(\+?[\d\s().-]{8,})$/.exec(cells.find(Boolean)!)
      cells = m && phoneLike(m[2]) ? [m[1], m[2]] : [cells.find(Boolean)!]
    }
    // telefone na primeira coluna e nome na segunda
    if (phoneLike(cells[0] ?? '') && !phoneLike(cells[1] ?? '')) cells = [cells[1] ?? '', cells[0], ...cells.slice(2)]
    const [nameCell = '', phoneRaw = '', label = '', plus = ''] = cells
    const list = nameCell
      .split(/[,;/&+\n]/)
      .map((n) => n.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
    if (!list.length && !label) return
    const phone = phoneRaw ? normalizeWhatsapp(phoneRaw, lang) : ''
    if (phone && EXAMPLE_PHONES.includes(phone)) return
    const people = list.length ? list : [label]
    const k = key(people)
    const duplicate = Boolean((phone && phones.has(phone)) || names.has(k))
    if (phone) phones.add(phone)
    names.add(k)
    out.push({
      names: people,
      label: list.length ? label : '',
      phoneRaw,
      phone: phone || (phoneRaw ? null : ''),
      plusOne: YES.test(plus.trim()),
      duplicate,
    })
  })
  return out
}

export function importToGuest(r: ImportRow, inviteId: string, token: string): Guest {
  return {
    id: crypto.randomUUID(),
    inviteId,
    token,
    label: r.label.slice(0, 200),
    people: r.names.map((name) => ({ name: name.slice(0, 120), kid: false })),
    plusOne: r.plusOne,
    kids: false,
    tableId: null,
    phone: r.phone || null,
    sentAt: null,
    viaOpenLink: false,
    response: null,
    createdAt: new Date().toISOString(),
  }
}
