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
    descriptor: 'Convites digitais para todas as celebrações',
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
    { label: 'Escolha seu evento', href: '#/convites' },
    { label: 'Modelos', href: '#modelos' },
    { label: 'Como funciona', href: '#como-funciona' },
    { label: 'Sobre', href: '#sobre' },
    { label: 'Perguntas frequentes', href: '#perguntas' },
  ],

  /**
   * Etapas futuras da plataforma. Enquanto um recurso estiver desligado, a
   * etapa "Personalização" mostra um aviso claro de "em breve", com os
   * contatos acima (quando preenchidos). Ao integrar um serviço, preencha a
   * URL e ligue o recurso: o botão passa a levar o cliente para lá com o
   * modelo escolhido (veja src/lib/platform.ts).
   */
  /** Preço único: todos os modelos custam o mesmo valor, sem variações */
  pricing: {
    invitePrice: 57.9,
    currency: 'BRL',
  },

  platform: {
    /** Editor de personalização. A URL recebe ?modelo=<id>&evento=<categoria> */
    personalization: { enabled: false, url: '' },
    /** Contratação e pagamento. A URL recebe os mesmos parâmetros */
    checkout: { enabled: false, url: '' },
    /** Confirmação de presença dos convidados */
    rsvp: { enabled: false },
  },

  /** Efeitos visuais opcionais */
  effects: {
    ribbonTrail: true,
  },
} as const

export type SiteConfig = typeof siteConfig
