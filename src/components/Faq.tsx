import { faq } from '../content/faq'
import { tx, useLang, useT } from '../i18n'
import { formatCustomPrice, formatInvitePrice, formatRsvpPrice } from '../lib/price'
import { Plus } from './Icons'
import { FoldTitle } from './FoldTitle'
import './Faq.css'

export function Faq() {
  const t = useT()
  const { lang } = useLang()
  const price = formatInvitePrice(lang)
  const rsvpPrice = formatRsvpPrice(lang)
  return (
    <section id="perguntas" className="section faq" aria-labelledby="faq-title">
      <div className="container faq__grid">
        <div className="section-head" data-reveal>
          <p className="eyebrow">{t('site.faq.eyebrow')}</p>
          <h2 id="faq-title" className="section-title">
            <FoldTitle text={t('site.faq.title')} />
          </h2>
        </div>
        <div className="faq__list" data-reveal>
          {faq.map((item) => (
            <details key={item.id} className="faq__item" name="faq">
              <summary>
                <span>{tx(item.q, lang)}</span>
                <span className="faq__icon" aria-hidden="true">
                  <Plus />
                </span>
              </summary>
              <p className="faq__answer">{tx(item.a, lang).replace('{price}', price).replace('{rsvpPrice}', rsvpPrice).replace('{customPrice}', formatCustomPrice(lang))}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
