import { Fragment, type ReactNode } from 'react'
import { siteConfig } from '../../config/site'
import { formatDate, formatMoney, type Lang } from '../../i18n'

/**
 * Texto com marcações simples, usado nas páginas legais e em avisos curtos:
 *   {chave}        → vars[chave] (texto ou elemento)
 *   [texto](href)  → link (rotas #/… abrem no próprio site)
 *   **texto**      → negrito
 *   [[trecho]]     → trecho opcional: some inteiro se algum {chave} dentro
 *                    dele estiver vazio (pode ter [[…]] dentro de [[…]])
 */
export function rich(text: string, vars: Record<string, ReactNode> = {}, linkTarget?: '_blank'): ReactNode {
  text = dropEmptyOptionals(text, vars)
  const out: ReactNode[] = []
  const re = /\{(\w+)\}|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const key = `r${i++}`
    if (m[1] !== undefined) {
      out.push(<Fragment key={key}>{m[1] in vars ? vars[m[1]] : m[0]}</Fragment>)
    } else if (m[2] !== undefined) {
      const external = /^https?:/.test(m[3])
      out.push(
        <a key={key} href={m[3]} {...(external || linkTarget ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {m[2]}
        </a>,
      )
    } else {
      out.push(<strong key={key}>{m[4]}</strong>)
    }
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

const isEmpty = (v: ReactNode) => v === '' || v === null || v === undefined || v === false

/** Resolve os trechos [[…]] de dentro para fora */
export function dropEmptyOptionals(text: string, vars: Record<string, ReactNode>): string {
  const inner = /\[\[((?:(?!\[\[|\]\]).)*)\]\]/s
  let m: RegExpExecArray | null
  while ((m = inner.exec(text))) {
    const keys = [...m[1].matchAll(/\{(\w+)\}/g)].map((k) => k[1])
    const keep = keys.every((k) => !(k in vars) || !isEmpty(vars[k]))
    text = text.slice(0, m.index) + (keep ? m[1] : '') + text.slice(m.index + m[0].length)
  }
  return text
}

/** Parágrafo que fica vazio depois de tirar os trechos opcionais */
export const isBlank = (text: string, vars: Record<string, ReactNode>) => dropEmptyOptionals(text, vars).trim() === ''

/** E-mail para assuntos de privacidade (cai no e-mail de contato) */
export const privacyEmail = () => siteConfig.legal.privacyEmail || siteConfig.contact.email

/**
 * Valores dos marcadores {company}, {email}… dos textos legais. Campo vazio
 * fica '' e o trecho [[…]] que o usa some do texto (nada é inventado).
 */
export function legalVars(lang: Lang): Record<string, ReactNode> {
  const { legal } = siteConfig
  const email = privacyEmail()
  return {
    company: legal.companyName,
    cnpj: legal.cnpj,
    address: legal.address,
    dpo: legal.dpoName,
    forum: legal.forum,
    email: email ? <a href={`mailto:${email}`}>{email}</a> : '',
    price: formatMoney(siteConfig.pricing.invitePrice, siteConfig.pricing.currency, lang),
    photosPrice: formatMoney(siteConfig.pricing.photosPrice, siteConfig.pricing.currency, lang),
    rsvpPrice: formatMoney(siteConfig.pricing.rsvpPrice, siteConfig.pricing.currency, lang),
    updated: formatDate(legal.updatedAt, lang),
    site: siteConfig.url || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''),
  }
}
