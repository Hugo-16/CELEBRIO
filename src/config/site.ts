/**
 * Configuração central da Celebrio.
 *
 * Tudo que é informação comercial ou de contato fica aqui. Enquanto um campo
 * estiver vazio (''), o site simplesmente não exibe o item correspondente,
 * em vez de mostrar um link inventado ou quebrado.
 */
export const siteConfig = {
  brand: {
    name: 'Celebrio',
    wordmark: 'CELEBRIO',
    descriptor: 'Convites digitais para casamentos',
  },

  /** Endereço público do site (usado em metatags quando definido) */
  url: '',

  /**
   * Estado comercial atual. Enquanto for 'pre-lancamento', textos e selos
   * deixam claro que os modelos são demonstrações.
   */
  status: 'pre-lancamento' as 'pre-lancamento' | 'lancado',

  /**
   * Link para quem quer acompanhar o lançamento (lista de espera, formulário,
   * WhatsApp, Instagram...). Vazio = o botão "Acompanhar o lançamento" não aparece.
   */
  launchSignupUrl: '',

  contact: {
    email: '', // ex.: 'ola@celebrio.com.br'
    whatsapp: '', // ex.: 'https://wa.me/55XXXXXXXXXXX'
  },

  /** Redes sociais. Só aparecem no rodapé quando preenchidas. */
  social: [
    // { label: 'Instagram', url: 'https://instagram.com/...' },
    // { label: 'Pinterest', url: 'https://pinterest.com/...' },
  ] as { label: string; url: string }[],

  /** Navegação principal (âncoras da página inicial) */
  nav: [
    { label: 'Início', href: '#inicio' },
    { label: 'Modelos', href: '#modelos' },
    { label: 'Como funciona', href: '#como-funciona' },
    { label: 'Sobre', href: '#sobre' },
    { label: 'Perguntas frequentes', href: '#perguntas' },
  ],

  /** Efeitos visuais opcionais */
  effects: {
    ribbonTrail: true,
  },
} as const

export type SiteConfig = typeof siteConfig
