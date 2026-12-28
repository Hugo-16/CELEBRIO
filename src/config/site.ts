/**
 * Configuração central da Celebrio.
 *
 * Tudo que é informação comercial ou de contato fica aqui. Enquanto um campo
 * estiver vazio (''), o site simplesmente não exibe o item correspondente,
 * em vez de mostrar um link inventado ou quebrado.
 */
/**
 * Tradução do conteúdo dos convites (DeepL + seletor de idioma no convite).
 * Desligada por enquanto a pedido do Hugo (14/dez): o convite aparece só no
 * idioma em que foi escrito. O site continua em 6 idiomas.
 */
export const INVITE_TRANSLATION = false

export const siteConfig = {
  brand: {
    name: 'Celebrio',
    wordmark: 'CELEBRIO',
    /** descrição curta: o texto de cada idioma fica em src/i18n/site → site.brand.descriptor */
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

  /**
   * Música do convite de exemplo no celular da página inicial: arquivo em
   * public/musica/ (ex.: 'musica/convite-exemplo.mp3'). Vazio = sem música.
   * Toca quando o visitante toca em "Toque para abrir" (o navegador não deixa
   * tocar som antes de um toque) e a clave de sol no canto corta o som.
   */
  heroMusic: 'musica/convite-exemplo.mp3',

  /**
   * Dados da empresa usados na Política de Privacidade, nos Termos de Uso e
   * no rodapé. Campo vazio simplesmente não aparece (o trecho da frase que o
   * usa some), em vez de inventar dados.
   */
  legal: {
    companyName: '', // razão social, ex.: 'Celebrio Convites Digitais Ltda.'
    cnpj: '', // ex.: '00.000.000/0001-00'
    address: '', // endereço completo da sede
    /** Encarregado pelo tratamento de dados (DPO), art. 41 da LGPD */
    dpoName: '',
    /** e-mail para pedidos sobre dados pessoais; vazio = usa contact.email */
    privacyEmail: '',
    /** foro escolhido nos Termos de Uso, ex.: 'São Paulo/SP' */
    forum: '',
    /** data da última atualização dos documentos (AAAA-MM-DD) */
    updatedAt: '2026-12-21',
  },

  contact: {
    email: 'celebrio.offical@gmail.com',
    /** WhatsApp Business, ex.: 'https://wa.me/55XXXXXXXXXXX'. Vazio = o convite sob medida usa o e-mail */
    whatsapp: '',
  },

  /** Redes sociais. Só aparecem no rodapé quando preenchidas. */
  social: [
    // { label: 'Instagram', url: 'https://instagram.com/...' },
    // { label: 'Pinterest', url: 'https://pinterest.com/...' },
  ] as { label: string; url: string }[],

  /**
   * Navegação principal (âncoras da página inicial). O rótulo de cada item
   * vem do dicionário do site: site.nav.<id> (src/i18n/site).
   */
  nav: [
    { id: 'home', href: '#inicio' },
    { id: 'models', href: '#modelos' },
    { id: 'how', href: '#como-funciona' },
    { id: 'faq', href: '#perguntas' },
  ],

  /**
   * Preço único: todos os modelos custam o mesmo valor, sem variações. A
   * confirmação de presença é um adicional opcional (rsvpPrice). Quem cobra é o
   * servidor: mude também supabase/functions/_shared/price.ts.
   */
  pricing: {
    invitePrice: 57.9,
    rsvpPrice: 17.9,
    photosPrice: 25.3,
    /**
     * Convite sob medida, criado do zero pela equipe. É combinado por conversa
     * (WhatsApp ou e-mail), não passa pelo pagamento do site, e já inclui tudo
     * que é cobrado à parte nos outros convites.
     */
    customPrice: 298.7,
    currency: 'BRL',
  },

  /** Efeitos visuais opcionais */
  effects: {
    ribbonTrail: true,
  },
} as const

export type SiteConfig = typeof siteConfig
