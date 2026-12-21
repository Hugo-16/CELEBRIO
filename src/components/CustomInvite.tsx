import { siteConfig } from '../config/site'
import { FUNNEL, track } from '../lib/analytics'
import { customInviteContact } from '../lib/platform'
import { formatCustomPrice } from '../lib/price'
import { useLang, useT } from '../i18n'
import { ArrowRight, Check } from './Icons'
import './CustomInvite.css'

/**
 * Convite sob medida: criado do zero pela equipe, combinado por conversa.
 * Fica depois dos modelos e do "Como funciona", para não competir com o
 * produto principal. Sem nenhum contato configurado, a seção não aparece.
 */
export function CustomInvite() {
  const t = useT()
  const { lang } = useLang()
  const contact = customInviteContact()
  if (!contact) return null
  const whatsapp = contact.channel === 'whatsapp'
  const { email } = siteConfig.contact

  return (
    <section id="sob-medida" className="section custom-invite" aria-labelledby="sob-medida-title">
      <div className="container">
        <div className="custom-invite__card" data-reveal>
          <div className="custom-invite__intro">
            <p className="eyebrow custom-invite__eyebrow">{t('site.custom.eyebrow')}</p>
            <h2 id="sob-medida-title" className="custom-invite__title">
              {t('site.custom.title')} <span className="script">{t('site.custom.script')}</span>
            </h2>
            <p className="custom-invite__text">{t('site.custom.text')}</p>
          </div>

          <div className="custom-invite__offer">
            <p className="custom-invite__label">{t('site.custom.price')}</p>
            <p className="custom-invite__price">{formatCustomPrice(lang)}</p>
            <h3 className="custom-invite__includes">{t('site.custom.includesTitle')}</h3>
            <ul className="custom-invite__list" role="list">
              {(['design', 'rsvp', 'extras'] as const).map((id) => (
                <li key={id}>
                  <Check />
                  <span>{t(`site.custom.${id}`)}</span>
                </li>
              ))}
            </ul>
            <a
              href={contact.href}
              className="btn btn--primary custom-invite__cta"
              onClick={() => track(FUNNEL.customContact, { canal: contact.channel })}
              {...(whatsapp ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {t(`site.custom.${contact.channel}`)}
              <ArrowRight />
            </a>
            <p className="custom-invite__note">
              {t('site.custom.language')}
              {!whatsapp && <span className="custom-invite__mail">{t('site.custom.emailAt', { email })}</span>}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
