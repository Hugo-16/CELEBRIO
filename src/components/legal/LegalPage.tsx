import { useEffect, useState } from 'react'
import { siteConfig } from '../../config/site'
import { formatDate, useLang, useT, type Lang } from '../../i18n'
import { paths } from '../../lib/router'
import type { LegalTexts } from '../../content/legal/types'
import { isBlank, legalVars, rich } from './rich'
import './Legal.css'

export type LegalDocName = 'privacy' | 'terms'

// um arquivo por idioma, carregado só quando a página é aberta
const loaders = import.meta.glob<{ default: LegalTexts }>(['../../content/legal/*.ts', '!../../content/legal/types.ts'])
const loaderFor = (lang: Lang) => loaders[`../../content/legal/${lang}.ts`] ?? loaders['../../content/legal/pt-BR.ts']

/** Política de Privacidade (#/privacidade) e Termos de Uso (#/termos) */
export function LegalPage({ doc, section }: { doc: LegalDocName; section?: string }) {
  const t = useT()
  const { lang } = useLang()
  const [texts, setTexts] = useState<{ lang: Lang; data: LegalTexts } | null>(null)

  useEffect(() => {
    let alive = true
    loaderFor(lang)().then((m) => alive && setTexts({ lang, data: m.default }))
    return () => {
      alive = false
    }
  }, [lang])

  const data = texts?.data[doc]
  useEffect(() => {
    if (data) document.title = `${data.title} · ${siteConfig.brand.name}`
  }, [data])

  // âncora de seção (#/privacidade?secao=cookies)
  useEffect(() => {
    if (!data || !section) return
    requestAnimationFrame(() => document.getElementById(`legal-${section}`)?.scrollIntoView({ block: 'start' }))
  }, [data, section])

  if (!texts || !data) {
    return (
      <section className="legal container">
        <p className="legal__loading">{t('legal.loading')}</p>
      </section>
    )
  }

  const vars = legalVars(texts.lang)
  // parágrafos e seções que ficaram vazios (dados da empresa ainda em branco) não aparecem
  const intro = data.intro.filter((p) => !isBlank(p, vars))
  const sections = data.sections
    .map((s) => ({ ...s, body: s.body.filter((p) => !isBlank(p, vars)) }))
    .filter((s) => s.body.length > 0)
  const other: LegalDocName = doc === 'privacy' ? 'terms' : 'privacy'

  return (
    <article className="legal container">
      <header className="legal__head">
        <h1 className="legal__title">{data.title}</h1>
        <p className="legal__updated">{t('legal.updated', { date: formatDate(siteConfig.legal.updatedAt, texts.lang) })}</p>
        {texts.data.translationNote && <p className="legal__note">{texts.data.translationNote}</p>}
        {intro.map((p, i) => (
          <p key={i} className="legal__intro">
            {rich(p, vars)}
          </p>
        ))}
      </header>

      <nav className="legal__toc" aria-label={t('legal.contents')}>
        <p className="legal__toc-title">{t('legal.contents')}</p>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#legal-${s.id}`}
                onClick={(e) => {
                  // o hash do endereço é a rota; rola sem trocar de página
                  e.preventDefault()
                  document.getElementById(`legal-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map((s) => (
        <section key={s.id} id={`legal-${s.id}`} className="legal__section">
          <h2>{s.title}</h2>
          <Body paragraphs={s.body} vars={vars} />
        </section>
      ))}

      <footer className="legal__foot">
        <a href={doc === 'privacy' ? paths.terms() : paths.privacy()}>{t(`legal.${other}`)}</a>
        <a href={paths.account()}>{t('legal.myData')}</a>
      </footer>
    </article>
  )
}

/** Parágrafos; linhas seguidas que começam com "- " viram uma lista */
function Body({ paragraphs, vars }: { paragraphs: string[]; vars: Record<string, React.ReactNode> }) {
  const blocks: (string | string[])[] = []
  for (const p of paragraphs) {
    if (p.startsWith('- ')) {
      const prev = blocks[blocks.length - 1]
      if (Array.isArray(prev)) prev.push(p.slice(2))
      else blocks.push([p.slice(2)])
    } else blocks.push(p)
  }
  return (
    <>
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i}>
            {b.map((li, j) => (
              <li key={j}>{rich(li, vars)}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{rich(b, vars)}</p>
        ),
      )}
    </>
  )
}
