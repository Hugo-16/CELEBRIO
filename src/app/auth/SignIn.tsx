import { useEffect, useState } from 'react'
import { useT } from '../../i18n'
import { navigate, paths } from '../../lib/router'
import { rich } from '../../components/legal/rich'
import { FUNNEL, track } from '../../lib/analytics'
import { backend, isDemo } from '../backend'
import { useSession } from '../session'
import { Field } from '../ui'

type AuthMode = 'login' | 'signup' | 'reset'

/** Entrar ou criar conta: Google (principal) ou e-mail e senha */
export function SignIn({ returnTo }: { returnTo: string }) {
  const t = useT()
  const { ready, user } = useSession()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    document.title = `${t('auth.title')} · Celebrio`
  }, [t])

  useEffect(() => {
    if (ready && user) navigate(returnTo)
  }, [ready, user, returnTo])

  const google = async () => {
    setState('busy')
    setErrorMsg('')
    try {
      track(FUNNEL.signinDone, { metodo: 'google' })
      await backend.auth.signInWithGoogle(returnTo)
    } catch {
      setState('error')
    }
  }

  const byPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.includes('@')) return
    setState('busy')
    setErrorMsg('')
    try {
      if (mode === 'reset') {
        await backend.auth.resetPassword(email.trim(), returnTo)
        setState('sent')
        return
      }
      if (password.length < 6) {
        setErrorMsg('A senha precisa ter pelo menos 6 caracteres.')
        setState('error')
        return
      }
      const r =
        mode === 'signup'
          ? await backend.auth.signUpWithPassword(email.trim(), password, returnTo)
          : await backend.auth.signInWithPassword(email.trim(), password)
      if (r.signedIn) {
        track(FUNNEL.signinDone, { metodo: mode === 'signup' ? 'cadastro-email' : 'email-senha' })
        setState('idle')
      } else {
        setState('sent')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error && err.message.toLowerCase().includes('invalid') ? 'E-mail ou senha incorretos.' : '')
      setState('error')
    }
  }

  return (
    <section className="auth container">
      <div className="auth__card">
        <p className="auth__brand">CELEBRIO</p>
        <h1 className="auth__title">{mode === 'signup' ? 'Criar sua conta' : mode === 'reset' ? 'Recuperar senha' : t('auth.title')}</h1>
        <p className="auth__lead">{t('auth.lead')}</p>

        {state === 'sent' ? (
          <div className="auth__sent" role="status">
            <p>{t('auth.sent', { email })}</p>
            <button type="button" className="btn btn--small" onClick={() => setState('idle')}>
              {t('auth.otherEmail')}
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="auth__google" onClick={google} disabled={state === 'busy'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18">
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
                <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
                <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
                <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
              </svg>
              {t('auth.google')}
            </button>
            <p className="auth__or">
              <span>{t('auth.or')}</span>
            </p>
            <div className="chips__row" style={{ justifyContent: 'center', marginBottom: '0.75rem' }}>
              <button
                type="button"
                className={`chip ${mode === 'login' ? 'is-on' : ''}`}
                onClick={() => {
                  setMode('login')
                  setState('idle')
                  setErrorMsg('')
                }}
              >
                Entrar
              </button>
              <button
                type="button"
                className={`chip ${mode === 'signup' ? 'is-on' : ''}`}
                onClick={() => {
                  setMode('signup')
                  setState('idle')
                  setErrorMsg('')
                }}
              >
                Criar conta
              </button>
            </div>
            <form onSubmit={byPassword} className="auth__form">
              <Field label={t('auth.email')} type="email" required value={email} onChange={setEmail} autoComplete="email" placeholder="voce@email.com" />
              {mode !== 'reset' && (
                <Field
                  label={mode === 'signup' ? 'Criar senha' : 'Senha'}
                  type="password"
                  required
                  value={password}
                  onChange={setPassword}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  placeholder="Mínimo de 6 caracteres"
                />
              )}
              <button type="submit" className="btn btn--primary" disabled={state === 'busy'}>
                {state === 'busy'
                  ? t('common.loading')
                  : mode === 'signup'
                    ? 'Criar conta com e-mail'
                    : mode === 'reset'
                      ? 'Enviar link de recuperação'
                      : 'Entrar com e-mail'}
              </button>
            </form>
            {mode === 'login' && (
              <p className="fld__hint" style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="iv-link"
                  style={{ border: 0, background: 'none', cursor: 'pointer', font: 'inherit', textDecoration: 'underline' }}
                  onClick={() => {
                    setMode('reset')
                    setState('idle')
                    setErrorMsg('')
                  }}
                >
                  Esqueci minha senha
                </button>
              </p>
            )}
          </>
        )}
        {state === 'error' && <p className="wiz__error">{errorMsg || t('common.error')}</p>}
        {isDemo && <p className="wiz__demo">{t('auth.demo')}</p>}
        <p className="auth__terms">
          {rich(t('legal.signup'), {
            terms: (
              <a href={paths.terms()} target="_blank" rel="noopener">
                {t('legal.terms')}
              </a>
            ),
            privacy: (
              <a href={paths.privacy()} target="_blank" rel="noopener">
                {t('legal.privacy')}
              </a>
            ),
          })}
        </p>
      </div>
    </section>
  )
}
