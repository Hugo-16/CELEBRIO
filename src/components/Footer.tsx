import { siteConfig } from '../config/site'
import { Logo } from './Logo'
import { Ornament } from './Ornament'
import './Footer.css'

const YEAR = new Date().getFullYear()

export function Footer() {
  const { contact, social } = siteConfig
  const hasContact = Boolean(contact.email || contact.whatsapp)
  return (
    <footer className="footer">
      <div className="container">
        <Ornament type="line" className="footer__line" />
        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#inicio" className="footer__logo" aria-label={`${siteConfig.brand.name}, voltar ao início`}>
              <Logo />
            </a>
            <p className="footer__desc">{siteConfig.brand.descriptor}.</p>
          </div>

          <nav aria-label="Rodapé" className="footer__nav">
            <p className="footer__label">Navegação</p>
            <ul>
              {siteConfig.nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href}>{n.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          {(hasContact || social.length > 0) && (
            <div className="footer__nav">
              <p className="footer__label">Contato</p>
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
            © {YEAR} {siteConfig.brand.name}. Modelos exibidos são demonstrações.
          </p>
          <a href="#inicio">Voltar ao topo ↑</a>
        </div>
      </div>
    </footer>
  )
}
