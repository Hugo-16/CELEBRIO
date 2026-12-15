import { analyticsAvailable, reopenConsent } from '../lib/analytics'
import { siteConfig } from '../config/site'
import { useT } from '../i18n'
import { paths } from '../lib/router'
import { Logo } from './Logo'
import { Ornament } from './Ornament'
import './Footer.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const t = useT()
  const { contact, social } = siteConfig
  const hasContact = Boolean(contact.email || contact.whatsapp)
  return (
    <footer className="footer">
      <div className="container">
        <Ornament type="line" className="footer__line" />
        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#inicio" className="footer__logo" aria-label={t('site.brand.backHome', { brand: siteConfig.brand.name })}>
              <Logo />
            </a>
            <p className="footer__desc">{t('site.brand.descriptor')}.</p>
          </div>

          <nav aria-label={t('site.footer.nav')} className="footer__nav">
            <p className="footer__label">{t('site.footer.navigation')}</p>
            <ul>
              {siteConfig.nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href}>{t(`site.nav.${n.id}`)}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t('legal.footerTitle')} className="footer__nav">
            <p className="footer__label">{t('legal.footerTitle')}</p>
            <ul>
              <li>
                <a href={paths.privacy()}>{t('legal.privacy')}</a>
              </li>
              <li>
                <a href={paths.terms()}>{t('legal.terms')}</a>
              </li>
              <li>
                <a href={paths.privacy('cookies')}>Cookies</a>
              </li>
              {analyticsAvailable && (
                <li>
                  <button type="button" className="footer__link-btn" onClick={reopenConsent}>
                    {t('legal.cookie.prefs')}
                  </button>
                </li>
              )}
              <li>
                <a href={paths.account()}>{t('legal.myData')}</a>
              </li>
            </ul>
          </nav>

          {(hasContact || social.length > 0) && (
            <div className="footer__nav">
              <p className="footer__label">{t('site.footer.contact')}</p>
              <ul>
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                )}
                {contact.whatsapp && (
                  <li>
                    <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  </li>
                )}
                {social.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="footer__bottom">
          <p>
            © {YEAR} {siteConfig.legal.companyName || siteConfig.brand.name}
            {siteConfig.legal.cnpj && ` · CNPJ ${siteConfig.legal.cnpj}`}. {t('site.footer.demo')}
          </p>
          <a href="#inicio">{t('site.footer.top')}</a>
        </div>
      </div>
    </footer>
  )
}
