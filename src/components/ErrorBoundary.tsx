import { Component, type ReactNode } from 'react'
import { translate } from '../i18n'

/**
 * Se uma página quebrar, mostra um aviso com saída em vez de deixar a tela em
 * branco. Trocar de página (hash) tenta de novo, então "voltar" funciona.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidMount() {
    window.addEventListener('hashchange', this.reset)
  }

  componentWillUnmount() {
    window.removeEventListener('hashchange', this.reset)
  }

  componentDidCatch(error: unknown) {
    console.error(error)
  }

  reset = () => {
    if (this.state.failed) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="pnl-msg" role="alert" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <p>{translate('common.error')}</p>
        <p style={{ marginTop: '1rem' }}>
          <a href="#/">{translate('common.back')}</a>
          {' · '}
          <a href={window.location.href} onClick={() => window.location.reload()}>
            ↻
          </a>
        </p>
      </div>
    )
  }
}
