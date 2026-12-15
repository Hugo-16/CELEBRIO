import { useMemo, useState } from 'react'
import { inviteStyles, styleLabel, type EventCategory, type InviteStyle } from '../content/events'
import { templatesByCategory } from '../content/templates'
import { paths, replaceHash } from '../lib/router'
import { saveSelection } from '../lib/platform'
import { tx, useLang, useT } from '../i18n'
import { InvitePreviewDialog } from '../components/InvitePreviewDialog'
import { ArrowRight } from '../components/Icons'
import { FlowLayout } from './FlowLayout'
import { TemplateCard } from './TemplateCard'
import { Slotted } from './Slotted'
import { PriceAll } from '../components/PriceAll'

type Props = { category: EventCategory; initialStyle?: InviteStyle }

/** quantidade de modelos a partir da qual os filtros de estilo aparecem */
const FILTERS_FROM = 10

/** Etapa 2: modelos de uma categoria, com filtros de estilo */
export function ModelsPage({ category, initialStyle }: Props) {
  const t = useT()
  const { lang } = useLang()
  const phrase = tx(category.phrase, lang)
  const eyebrow = t('site.flow.models.eyebrow', { event: phrase })
  const all = useMemo(() => templatesByCategory(category.id), [category.id])
  const valid = inviteStyles.some((s) => s.id === initialStyle) ? initialStyle : undefined
  const [style, setStyle] = useState<InviteStyle | undefined>(valid)
  const [preview, setPreview] = useState<number | null>(null)

  const list = style ? all.filter((tpl) => tpl.styles.includes(style)) : all
  const countFor = (s: InviteStyle) => all.filter((tpl) => tpl.styles.includes(s)).length

  const choose = (s?: InviteStyle) => {
    setStyle(s)
    // o filtro fica no endereço, para compartilhar ou voltar a ele
    replaceHash(paths.models(category.id, s))
  }

  return (
    <FlowLayout
      step={1}
      category={category.id}
      back={{ href: paths.events(), label: t('site.flow.models.back') }}
      eyebrow={eyebrow}
      title={
        <Slotted text={t('site.flow.models.title')}>
          <span className="script flow__script">{tx(category.title, lang)}</span>
        </Slotted>
      }
      lead={t('site.flow.models.lead')}
      docTitle={eyebrow.charAt(0).toLocaleUpperCase(lang) + eyebrow.slice(1)}
    >
      <PriceAll className="models__price" />
      {/* com poucos modelos, filtros só atrapalham: aparecem quando o catálogo crescer */}
      {all.length >= FILTERS_FROM && (
        <div className="filters" role="group" aria-label={t('site.flow.models.filter')}>
          <button type="button" className="chip" aria-pressed={!style} onClick={() => choose(undefined)}>
            {t('site.flow.models.all')} <span className="chip__count">{all.length}</span>
          </button>
          {inviteStyles.map((s) => {
            const n = countFor(s.id)
            return (
              <button key={s.id} type="button" className="chip" aria-pressed={style === s.id} onClick={() => choose(style === s.id ? undefined : s.id)} disabled={n === 0}>
                {styleLabel(s.id)} <span className="chip__count">{n}</span>
              </button>
            )
          })}
        </div>
      )}

      <p className="flow__count" aria-live="polite">
        {list.length === 1 ? t('site.flow.models.foundOne') : t('site.flow.models.foundOther', { n: list.length })}
      </p>

      {list.length > 0 ? (
        <ul className="tgrid" role="list">
          {list.map((tpl, i) => (
            <li key={tpl.id}>
              <TemplateCard template={tpl} onPreview={() => setPreview(i)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flow__empty">
          <p>{t('site.flow.models.empty', { event: phrase })}</p>
          <button type="button" className="btn" onClick={() => choose(undefined)}>
            {t('site.flow.models.seeAll')}
          </button>
        </div>
      )}

      <p className="gallery__note flow__note">
        <span className="badge">{t('site.gallery.badge')}</span> {t('site.gallery.note')}
      </p>

      <InvitePreviewDialog
        items={list}
        index={preview}
        onIndexChange={setPreview}
        actions={(tpl) => (
          <a href={paths.create(tpl.id, tpl.category)} className="btn btn--primary" onClick={() => saveSelection(tpl)}>
            {t('site.flow.models.choose')}
            <ArrowRight />
          </a>
        )}
      />
    </FlowLayout>
  )
}
