import { InviteCard } from '../../components/InviteCard'
import { findTemplate } from '../../content/templates'
import glicinias from '../../assets/convites/abertura-glicinias.webp'
import { useT } from '../../i18n'
import { OPENING_TEXT_MAX, type InviteContent, type OpeningLight } from '../backend'
import { openingKind, videoOpeningOf } from '../invite/openings'
import { Choice, Field } from '../ui'
import { HexColor } from './TypographyEditor'

type Env = InviteContent['envelope']

/** Escolha da abertura do convite, a cor dela e o que vai escrito no cartão (criação e painel) */
export function OpeningEditor({ envelope: e, templateId, names, onChange }: { envelope: Env; templateId: string; names: string[]; onChange: (e: Env) => void }) {
  const t = useT()
  const template = findTemplate(templateId)
  const kind = openingKind(e)
  const set = (patch: Partial<Env>) => onChange({ ...e, ...patch })
  // "sem abertura" fica guardado no estilo: ao escolher uma abertura de novo, volta o laço
  const style = e.style === 'none' ? 'ribbon' : e.style
  const { title, opening } = videoOpeningOf(template)
  const ribbon = opening.ribbon
  const cards = [
    { id: 'video', on: kind === 'video', title, text: t('opening.videoText'), image: opening.poster, pick: () => set({ style, opening: '' }) },
    { id: 'glicinias', on: kind === 'glicinias', title: t('opening.wisteria'), text: t('opening.wisteriaText'), image: glicinias, pick: () => set({ style, opening: 'glicinias' }) },
    { id: 'none', on: kind === 'none', title: t('opening.none'), text: t('opening.noneText'), image: template?.art?.opening.last, pick: () => set({ style: 'none' }) },
  ]
  return (
    <div className="opn">
      <div className="opn__cards" role="radiogroup" aria-label={t('opening.choose')}>
        {cards.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={o.on} className={`opn__card ${o.on ? 'is-on' : ''}`} onClick={o.pick} data-opening={o.id}>
            <span className="opn__img" style={o.image ? { backgroundImage: `url(${o.image})` } : undefined} aria-hidden="true">
              {!o.image && template && <InviteCard template={template} decorative />}
            </span>
            <span className="opn__title">{o.title}</span>
            <span className="opn__text">{o.text}</span>
          </button>
        ))}
      </div>

      {kind === 'video' && ribbon && <HexColor label={t('opening.ribbonColor')} value={e.ribbonColor} fallback={ribbon.color} onChange={(ribbonColor) => set({ ribbonColor })} />}
      {kind === 'glicinias' && <HexColor label={t('opening.flowerColor')} value={e.flowerColor} fallback="#ffffff" onChange={(flowerColor) => set({ flowerColor })} />}
      {kind !== 'none' && (
        <Choice<Env['mark']>
          label={t('opening.mark')}
          value={e.mark}
          onChange={(mark) => set({ mark, text: mark === 'custom' && !e.text ? names.filter(Boolean).join(' & ').slice(0, OPENING_TEXT_MAX) : e.text })}
          columns={4}
          options={(['names', 'initials', 'custom', 'none'] as const).map((v) => ({ value: v, label: t(`envelope.mark.${v}`) }))}
        />
      )}
      {kind !== 'none' && e.mark === 'custom' && (
        <Field label={t('opening.text')} value={e.text} maxLength={OPENING_TEXT_MAX} placeholder={t('opening.textPh')} onChange={(text) => set({ text })} />
      )}
      {kind === 'video' && (
        <Choice<OpeningLight>
          label={t('editor.light.label')}
          value={e.light}
          onChange={(light) => set({ light })}
          columns={3}
          options={(['off', 'warm', 'cool'] as const).map((v) => ({ value: v, label: t(`editor.light.${v}`) }))}
        />
      )}
    </div>
  )
}
