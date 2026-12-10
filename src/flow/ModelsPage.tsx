import { useMemo, useState } from 'react'
import { inviteStyles, type EventCategory, type InviteStyle } from '../content/events'
import { copy } from '../content/copy'
import { templatesByCategory } from '../content/templates'
import { paths, replaceHash } from '../lib/router'
import { InvitePreviewDialog } from '../components/InvitePreviewDialog'
import { ArrowRight } from '../components/Icons'
import { FlowLayout } from './FlowLayout'
import { TemplateCard } from './TemplateCard'

type Props = { category: EventCategory; initialStyle?: InviteStyle }

/** Etapa 2: modelos de uma categoria, com filtros de estilo */
export function ModelsPage({ category, initialStyle }: Props) {
  const all = useMemo(() => templatesByCategory(category.id), [category.id])
  const valid = inviteStyles.some((s) => s.id === initialStyle) ? initialStyle : undefined
  const [style, setStyle] = useState<InviteStyle | undefined>(valid)
  const [preview, setPreview] = useState<number | null>(null)

  const list = style ? all.filter((t) => t.styles.includes(style)) : all
  const countFor = (s: InviteStyle) => all.filter((t) => t.styles.includes(s)).length

  const choose = (s?: InviteStyle) => {
    setStyle(s)
    // o filtro fica no endereço, para compartilhar ou voltar a ele
    replaceHash(paths.models(category.id, s))
  }

  return (
    <FlowLayout
      step={1}
      category={category.id}
      back={{ href: paths.events(), label: 'Trocar o tipo de evento' }}
      eyebrow={`Convites de ${category.phrase}`}
      title={
        <>
          Modelos para <span className="script flow__script">{category.name.toLowerCase()}</span>
        </>
      }
      lead="Ficamos muito felizes em fazer parte desse momento! Veja os modelos, filtre pelo estilo que combina com você e toque em um convite para vê-lo no celular."
      docTitle={`Convites de ${category.phrase}`}
    >
      <div className="filters" role="group" aria-label="Filtrar por estilo">
        <button type="button" className="chip" aria-pressed={!style} onClick={() => choose(undefined)}>
          Todos <span className="chip__count">{all.length}</span>
        </button>
        {inviteStyles.map((s) => {
          const n = countFor(s.id)
          return (
            <button
              key={s.id}
              type="button"
              className="chip"
              aria-pressed={style === s.id}
              onClick={() => choose(style === s.id ? undefined : s.id)}
              disabled={n === 0}
            >
              {s.label} <span className="chip__count">{n}</span>
            </button>
          )
        })}
      </div>

      <p className="flow__count" aria-live="polite">
        {list.length === 1 ? '1 modelo encontrado' : `${list.length} modelos encontrados`}
      </p>

      {list.length > 0 ? (
        <ul className="tgrid" role="list">
          {list.map((t, i) => (
            <li key={t.id}>
              <TemplateCard template={t} onPreview={() => setPreview(i)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flow__empty">
          <p>Ainda estamos desenhando modelos neste estilo para {category.phrase}.</p>
          <button type="button" className="btn" onClick={() => choose(undefined)}>
            Ver todos os modelos
          </button>
        </div>
      )}

      <p className="gallery__note flow__note">
        <span className="badge">Demonstração</span> {copy.gallery.note}
      </p>

      <InvitePreviewDialog
        items={list}
        index={preview}
        onIndexChange={setPreview}
        actions={(t) => (
          <a href={paths.detail(t.category, t.id)} className="btn btn--primary">
            Escolher este modelo
            <ArrowRight />
          </a>
        )}
      />
    </FlowLayout>
  )
}
