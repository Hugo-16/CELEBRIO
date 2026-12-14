import { Fragment, type ReactNode } from 'react'
import { siteConfig } from '../../config/site'
import { formatDate, formatMoney, translate, type Lang } from '../../i18n'

/**
 * Texto com marcações simples, usado nas páginas legais e em avisos curtos:
 *   {chave}        → vars[chave] (texto ou elemento)
 *   [texto](href)  → link (rotas #/… abrem no próprio site)
 *   **texto**      → negrito
 */
export function rich(text: string, vars: Record<string, ReactNode> = {}, linkTarget?: '_blank'): ReactNode {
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

/** E-mail para assuntos de privacidade (cai no e-mail de contato) */
export const privacyEmail = () => siteConfig.legal.privacyEmail || siteConfig.contact.email

/** Campos da empresa que ainda estão vazios em src/config/site.ts */
export function missingLegalFields() {
  const { legal } = siteConfig
  const fields = { company: legal.companyName, cnpj: legal.cnpj, address: legal.address, email: privacyEmail(), dpo: legal.dpoName, forum: legal.forum }
  return Object.entries(fields)
    .filter(([, v]) => !v)
    .map(([k]) => k)
}

/** Valores dos marcadores {company}, {email}… dos textos legais */
export function legalVars(lang: Lang): Record<string, ReactNode> {
  const { legal } = siteConfig
  const todo = (key: string) => <mark className="legal__todo">{translate(`legal.missing.${key}`, undefined, lang)}</mark>
  const email = privacyEmail()
  return {
    company: legal.companyName || todo('company'),
    cnpj: legal.cnpj || todo('cnpj'),
    address: legal.address || todo('address'),
    dpo: legal.dpoName || todo('dpo'),
    forum: legal.forum || todo('forum'),
    email: email ? <a href={`mailto:${email}`}>{email}</a> : todo('email'),
    price: formatMoney(siteConfig.pricing.invitePrice, siteConfig.pricing.currency, lang),
    updated: formatDate(legal.updatedAt, lang),
    site: siteConfig.url || (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''),
  }
}
