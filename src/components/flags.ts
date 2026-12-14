import type { Lang } from '../i18n'
import br from '../assets/flags/br.svg'
import pt from '../assets/flags/pt.svg'
import es from '../assets/flags/es.svg'
import us from '../assets/flags/us.svg'
import it from '../assets/flags/it.svg'
import fr from '../assets/flags/fr.svg'

/** Bandeira redonda de cada idioma (flag-icons, MIT; ver CREDITOS.md) */
export const FLAGS: Record<Lang, string> = { 'pt-BR': br, 'pt-PT': pt, es, en: us, it, fr }
