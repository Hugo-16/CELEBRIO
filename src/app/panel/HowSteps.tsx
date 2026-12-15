import { useT } from '../../i18n'

/** "Como funciona" em 3 passos numerados, para as telas do painel não ficarem vazias */
export function HowSteps({ base }: { base: string }) {
  const t = useT()
  return (
    <section className="how3" aria-labelledby={`${base}-how`}>
      <h2 id={`${base}-how`} className="how3__title">
        {t(`${base}.title`)}
      </h2>
      <ol className="how3__list">
        {[0, 1, 2].map((i) => (
          <li key={i}>
            <span className="how3__n" aria-hidden="true">
              {i + 1}
            </span>
            <span>{t(`${base}.steps.${i}`)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
