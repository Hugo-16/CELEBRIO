/** Textos do site em português do Brasil (língua de origem: define as chaves). */
const dict = {
  common: {
    language: 'Idioma',
  },
  /**
   * Site institucional e fluxo "Escolha seu convite". Tudo fica sob `site.`
   * para não colidir com as chaves do app (src/i18n/app).
   */
  site: {
    meta: {
      title: 'Celebrio · Convites digitais',
    },
    brand: {
      descriptor: 'Convites digitais para todas as celebrações',
      backHome: '{brand}, voltar ao início',
    },
    nav: {
      home: 'Início',
      events: 'Escolha seu evento',
      models: 'Modelos',
      how: 'Como funciona',
      about: 'Sobre',
      faq: 'Perguntas frequentes',
    },
    header: {
      mainNav: 'Principal',
      menuNav: 'Menu',
      openMenu: 'Abrir menu',
      closeMenu: 'Fechar menu',
      cta: 'Escolher meu convite',
      signIn: 'Entrar',
    },
    styles: {
      classico: 'Clássico',
      minimalista: 'Minimalista',
      romantico: 'Romântico',
      moderno: 'Moderno',
      floral: 'Floral',
      luxuoso: 'Luxuoso',
    },
    palettes: {
      creme: 'Papel creme com detalhes em vinho',
      champanhe: 'Papel champanhe com tinta vinho',
      porcelana: 'Papel porcelana com detalhes em índigo',
      indigo: 'Fundo índigo com letras em creme',
      vinho: 'Fundo vinho com letras em creme',
    },
    hero: {
      eyebrow: 'Convites digitais para todas as celebrações',
      title: 'O convite é o primeiro capítulo',
      titleScript: 'da sua celebração.',
      lead: 'Na Celebrio, criamos convites digitais elegantes para casamentos, aniversários, chás, formaturas e todos os momentos que merecem ser lembrados.',
      primaryCta: 'Escolher meu convite',
      secondaryCta: 'Como funciona',
      phoneLabel: 'Prévia de convite digital no celular: modelo {name}, com dados de exemplo',
    },
    events: {
      eyebrow: 'Escolha seu evento',
      title: 'Qual momento você vai celebrar?',
      lead: 'Encontre o convite perfeito para tornar sua celebração ainda mais especial.',
      invite: 'Vamos encontrar o convite perfeito para sua celebração?',
      countOne: '1 modelo',
      countOther: '{n} modelos',
    },
    gallery: {
      eyebrow: 'Modelos',
      title: 'Estilos para cada história',
      lead: 'Uma prévia dos convites que desenhamos para casamentos, aniversários, chás, formaturas, batizados e outras celebrações. Toque em um modelo para ver o convite em tamanho maior.',
      all: 'Ver todos os eventos e modelos',
      note: 'Modelos de demonstração. Nomes, datas e locais são exemplos.',
      badge: 'Demonstração',
      preview: 'Ver prévia',
      previewOf: 'do modelo {name}',
    },
    how: {
      eyebrow: 'Como funciona',
      title: 'Simples de escolher',
      lead: 'Esta é a experiência que criamos para você.',
      steps: {
        choose: {
          title: 'Escolha o evento e o modelo',
          text: 'Comece pelo tipo de celebração e encontre o estilo que mais combina com ela: clássico, floral, moderno, luxuoso...',
        },
        personalize: {
          title: 'Personalize os detalhes',
          text: 'Nomes, data, local, horário e as palavras que você quer dizer aos convidados.',
        },
        share: {
          title: 'Compartilhe o convite',
          text: 'Envie um link por mensagem. Cada convidado abre no próprio celular, sem instalar nada.',
        },
      },
    },
    about: {
      eyebrow: 'Sobre a Celebrio',
      title: 'Papelaria fina, agora no digital',
      p1: 'A Celebrio nasceu do encanto pelos convites de papel: o toque do papel-cartão, as flores desenhadas à mão, a caligrafia com o nome de quem celebra.',
      p2: 'Queremos levar esse cuidado para o celular, com convites leves, bonitos de abrir e fáceis de compartilhar, sem perder a emoção de receber um convite de verdade. Ficamos muito felizes em fazer parte de cada um desses momentos!',
      sign: 'com carinho, Celebrio',
    },
    benefits: {
      eyebrow: 'Por que digital',
      title: 'Delicado no visual, prático no dia a dia',
      items: {
        mobile: { title: 'Feito para o celular', text: 'Leitura confortável em telas pequenas, com toque e rolagem naturais.' },
        yours: { title: 'Com a sua cara', text: 'Cores, flores e tipografia que traduzem o estilo da celebração.' },
        share: { title: 'Fácil de compartilhar', text: 'Um link que segue por mensagem, e-mail ou redes, para convidados perto ou longe.' },
      },
      extrasLabel: 'Para organizar a celebração',
      extrasBadge: 'No seu painel',
      extras: {
        rsvp: { title: 'Confirmação de presença', text: 'Respostas dos convidados reunidas em um só lugar.' },
        guests: { title: 'Lista de convidados', text: 'Organização de grupos e acompanhamento dos envios.' },
      },
    },
    featured: {
      eyebrow: 'Convite em destaque',
      title: 'Um convite que se revela',
      lead: 'O envelope se abre, o papel aparece e os detalhes da celebração ficam ao alcance de um toque.',
      replay: 'Ver a abertura de novo',
      model: 'Modelo',
      palette: 'Paleta',
      paletteValue: 'ameixa profundo e amarelo suave',
      reading: 'Leitura',
      readingValue: 'pensada para telas de celular',
      phoneLabel: 'Convite de demonstração do modelo {name} aberto no celular',
    },
    faq: {
      eyebrow: 'Perguntas frequentes',
      title: 'Antes de dizer sim',
    },
    finalCta: {
      title: 'Que o convite seja o primeiro carinho',
      script: 'do grande dia.',
      text: 'Vamos encontrar o convite perfeito para sua celebração?',
      primary: 'Escolher meu convite',
      follow: 'Acompanhar o lançamento',
    },
    footer: {
      nav: 'Rodapé',
      navigation: 'Navegação',
      contact: 'Contato',
      demo: 'Modelos exibidos são demonstrações.',
      top: 'Voltar ao topo ↑',
    },
    price: {
      label: 'Valor do convite',
    },
    invite: {
      sectionTitle: 'A celebração',
      moreText:
        'Esta área mostra como informações extras, como mapa, traje, lista de presentes ou recados, podem aparecer no convite.',
      sampleNote: 'Convite de demonstração · dados de exemplo',
    },
    preview: {
      close: 'Fechar prévia',
      title: 'Modelo {name}',
      hint: 'Role dentro do celular para ver o convite completo.',
      prev: 'Modelo anterior',
      next: 'Próximo modelo',
      count: '{n} de {total}',
    },
    flow: {
      steps: {
        nav: 'Etapas da escolha do convite',
        event: 'Evento',
        model: 'Modelo',
        details: 'Detalhes',
        personalize: 'Personalização',
        stepOf: 'Etapa {n} de {total}:',
        done: '(concluída)',
      },
      notFound: {
        title: 'Não encontramos esta página',
        lead: 'O endereço pode ter mudado. Vamos encontrar o convite perfeito para sua celebração?',
        docTitle: 'Página não encontrada',
        toModels: 'Ver os modelos desta categoria',
        toEvents: 'Escolher o tipo de evento',
      },
      events: {
        back: 'Voltar ao início',
        docTitle: 'Escolha seu evento',
      },
      models: {
        back: 'Trocar o tipo de evento',
        eyebrow: 'Convites de {event}',
        title: 'Modelos para {event}',
        lead: 'Ficamos muito felizes em fazer parte desse momento! Veja os modelos, filtre pelo estilo que combina com você e toque em um convite para vê-lo no celular.',
        filter: 'Filtrar por estilo',
        all: 'Todos',
        foundOne: '1 modelo encontrado',
        foundOther: '{n} modelos encontrados',
        empty: 'Ainda estamos desenhando modelos neste estilo para {event}.',
        seeAll: 'Ver todos os modelos',
        choose: 'Escolher este modelo',
      },
      card: {
        view: 'Visualizar o convite {name}',
        styles: 'Estilos',
        preview: 'Visualizar convite',
      },
      detail: {
        back: 'Voltar aos modelos de {event}',
        title: 'Modelo {name}',
        lead: 'Ótima escolha! Confira os detalhes do convite com calma antes de seguir.',
        phoneLabel: 'Convite {name} no celular, com dados de exemplo',
        event: 'Evento',
        style: 'Estilo',
        colors: 'Cores',
        format: 'Formato',
        formatValue: 'Convite digital para celular, aberto por um link',
        includesTitle: 'O que vai no convite',
        includesNames: 'Nomes de quem celebra',
        includesName: 'Nome de quem celebra ou título do evento',
        includesDate: 'Data, dia da semana e horário',
        includesPlace: 'Local da celebração',
        includesMessage: 'Mensagem para os convidados',
        includesExtras: 'Informações extras, como traje, mapa ou recados',
        continue: 'Continuar com este modelo',
        others: 'Ver outros modelos',
        othersTitle: 'Outros modelos de {event}',
      },
    },
    contact: {
      whatsapp: 'Olá, Celebrio! Gostei do modelo "{name}" para {event} e quero saber mais.',
      emailSubject: 'Convite {name} ({event})',
    },
  },
}

export default dict
export type DictSite = typeof dict
