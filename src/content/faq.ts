import type { Text } from '../i18n'

/**
 * Perguntas frequentes, em todos os idiomas (lidas com tx()).
 * `{price}`, `{rsvpPrice}` e `{customPrice}` são trocados pelos valores de config/site.ts → pricing, já formatados.
 */
export const faq: { id: string; q: Text; a: Text }[] = [
  {
    id: 'o-que-e',
    q: {
      'pt-BR': 'O que é um convite digital da Celebrio?',
      es: '¿Qué es una invitación digital de Celebrio?',
      en: 'What is a Celebrio digital invitation?',
      it: "Che cos'è un invito digitale Celebrio?",
      fr: "Qu'est-ce qu'un faire-part numérique Celebrio ?",
    },
    a: {
      'pt-BR':
        'É um convite pensado para ser aberto no celular, seja de casamento, aniversário, chá, formatura ou outra celebração: uma página com os nomes, a data, o local e os detalhes da festa, com a mesma delicadeza de um convite de papel.',
      'pt-PT':
        'É um convite pensado para ser aberto no telemóvel, seja de casamento, aniversário, chá, graduação ou outra celebração: uma página com os nomes, a data, o local e os detalhes da festa, com a mesma delicadeza de um convite em papel.',
      es: 'Es una invitación pensada para abrirse en el móvil, ya sea de boda, cumpleaños, baby shower, graduación u otra celebración: una página con los nombres, la fecha, el lugar y los detalles de la fiesta, con la misma delicadeza de una invitación de papel.',
      en: "It's an invitation designed to be opened on a phone, whether for a wedding, birthday, shower, graduation or any other celebration: a page with the names, date, venue and party details, with all the delicacy of a paper invitation.",
      it: "È un invito pensato per essere aperto sullo smartphone, che sia per un matrimonio, un compleanno, un baby shower, una laurea o un'altra celebrazione: una pagina con i nomi, la data, il luogo e i dettagli della festa, con la stessa delicatezza di un invito di carta.",
      fr: "C'est un faire-part pensé pour être ouvert sur le téléphone, qu'il s'agisse d'un mariage, d'un anniversaire, d'une baby shower, d'une remise de diplôme ou d'une autre célébration : une page avec les prénoms, la date, le lieu et les détails de la fête, avec toute la délicatesse d'un faire-part papier.",
    },
  },
  {
    id: 'modelos',
    q: {
      'pt-BR': 'Os modelos mostrados já estão disponíveis?',
      es: '¿Los modelos que se muestran ya están disponibles?',
      en: 'Are the designs shown available now?',
      it: 'I modelli mostrati sono già disponibili?',
      fr: 'Les modèles présentés sont-ils déjà disponibles ?',
    },
    a: {
      'pt-BR':
        'Sim. Todos os modelos podem ser escolhidos e personalizados agora mesmo. Os nomes, datas e locais que aparecem nesta página são apenas exemplos.',
      'pt-PT':
        'Sim. Todos os modelos podem ser escolhidos e personalizados desde já. Os nomes, datas e locais que aparecem nesta página são apenas exemplos.',
      es: 'Sí. Todos los modelos se pueden elegir y personalizar ahora mismo. Los nombres, fechas y lugares que aparecen en esta página son solo ejemplos.',
      en: 'Yes. Every design can be chosen and personalized right now. The names, dates and venues on this page are just examples.',
      it: 'Sì. Tutti i modelli si possono scegliere e personalizzare fin da subito. I nomi, le date e i luoghi di questa pagina sono solo esempi.',
      fr: 'Oui. Tous les modèles peuvent être choisis et personnalisés dès maintenant. Les prénoms, dates et lieux de cette page ne sont que des exemples.',
    },
  },
  {
    id: 'aplicativo',
    q: {
      'pt-BR': 'Meus convidados precisam instalar algum aplicativo?',
      'pt-PT': 'Os meus convidados precisam de instalar alguma aplicação?',
      es: '¿Mis invitados necesitan instalar alguna aplicación?',
      en: 'Do my guests need to install an app?',
      it: "I miei ospiti devono installare un'app?",
      fr: 'Mes invités doivent-ils installer une application ?',
    },
    a: {
      'pt-BR': 'Não. O convite é aberto por um link, direto no navegador do celular ou do computador.',
      'pt-PT': 'Não. O convite abre-se através de um link, diretamente no navegador do telemóvel ou do computador.',
      es: 'No. La invitación se abre con un enlace, directamente en el navegador del móvil o del ordenador.',
      en: 'No. The invitation opens from a link, right in the browser on a phone or computer.',
      it: "No. L'invito si apre da un link, direttamente nel browser dello smartphone o del computer.",
      fr: "Non. Le faire-part s'ouvre grâce à un lien, directement dans le navigateur du téléphone ou de l'ordinateur.",
    },
  },
  {
    id: 'personalizar',
    q: {
      'pt-BR': 'É possível personalizar cores, textos e fotos?',
      es: '¿Se pueden personalizar los colores, los textos y las fotos?',
      en: 'Can I personalize colors, text and photos?',
      it: 'Posso personalizzare colori, testi e foto?',
      fr: 'Puis-je personnaliser les couleurs, les textes et les photos ?',
    },
    a: {
      'pt-BR':
        'Sim. No assistente de criação você preenche nomes, data, local e mensagem e escolhe as cores do convite; depois, no seu painel, pode ajustar os textos e acrescentar fotos. Tudo aparece na prévia antes de publicar.',
      'pt-PT':
        'Sim. No assistente de criação preenche os nomes, a data, o local e a mensagem e escolhe as cores do convite; depois, no seu painel, pode ajustar os textos e acrescentar fotografias. Tudo aparece na pré-visualização antes de publicar.',
      es: 'Sí. En el asistente de creación completas los nombres, la fecha, el lugar y el mensaje, y eliges los colores de la invitación; después, en tu panel, puedes ajustar los textos y añadir fotos. Todo aparece en la vista previa antes de publicar.',
      en: "Yes. In the creation assistant you fill in the names, date, venue and message and choose the invitation's colors; then, in your dashboard, you can fine-tune the text and add photos. Everything shows in the preview before you publish.",
      it: "Sì. Nell'assistente di creazione inserisci nomi, data, luogo e messaggio e scegli i colori dell'invito; poi, nel tuo pannello, puoi rifinire i testi e aggiungere foto. Tutto appare nell'anteprima prima della pubblicazione.",
      fr: "Oui. Dans l'assistant de création, vous saisissez les prénoms, la date, le lieu et le message, et vous choisissez les couleurs du faire-part ; ensuite, dans votre espace, vous pouvez ajuster les textes et ajouter des photos. Tout s'affiche dans l'aperçu avant la publication.",
    },
  },
  {
    id: 'confirmacao',
    q: {
      'pt-BR': 'A Celebrio tem confirmação de presença?',
      es: '¿Celebrio tiene confirmación de asistencia?',
      en: 'Does Celebrio include RSVPs?',
      it: 'Celebrio prevede la conferma di partecipazione?',
      fr: 'Celebrio propose-t-il la confirmation de présence ?',
    },
    a: {
      'pt-BR':
        'Sim, como serviço opcional por mais {rsvpPrice}, em pagamento único. Os convidados confirmam presença no próprio convite, e as respostas ficam reunidas no seu painel. Se você já usa outro site para isso, pode colocar o link dele no convite sem custo extra.',
      'pt-PT':
        'Sim, como serviço opcional por mais {rsvpPrice}, num pagamento único. Os convidados confirmam a presença no próprio convite, e as respostas ficam reunidas no seu painel. Se já usa outro site para isso, pode colocar o link dele no convite sem custo extra.',
      es: 'Sí, como servicio opcional por {rsvpPrice} más, en un pago único. Los invitados confirman su asistencia en la propia invitación, y las respuestas quedan reunidas en tu panel. Si ya usas otro sitio para eso, puedes poner su enlace en la invitación sin costo extra.',
      en: 'Yes, as an optional service for {rsvpPrice} more, paid once. Guests RSVP right on the invitation, and their replies are gathered in your dashboard. If you already use another site for RSVPs, you can add its link to the invitation at no extra cost.',
      it: "Sì, come servizio facoltativo con {rsvpPrice} in più, in un pagamento unico. Gli ospiti confermano la partecipazione direttamente dall'invito e le risposte vengono raccolte nel tuo pannello. Se usi già un altro sito, puoi inserire il suo link nell'invito senza costi extra.",
      fr: "Oui, en option pour {rsvpPrice} de plus, en paiement unique. Les invités confirment leur présence directement sur le faire-part, et les réponses sont réunies dans votre espace. Si vous utilisez déjà un autre site, vous pouvez ajouter son lien au faire-part sans frais supplémentaires.",
    },
  },
  {
    id: 'preco',
    q: {
      'pt-BR': 'Quanto custa?',
      es: '¿Cuánto cuesta?',
      en: 'How much does it cost?',
      it: 'Quanto costa?',
      fr: 'Combien ça coûte ?',
    },
    a: {
      'pt-BR':
        'Um pagamento único de {price} por convite, feito na hora de publicar. Você pode criar o convite e ver a prévia de graça antes de pagar, e não há assinatura nem mensalidade. A confirmação de presença é opcional e custa mais {rsvpPrice}.',
      'pt-PT':
        'Um pagamento único de {price} por convite, feito no momento de publicar. Pode criar o convite e vê-lo em pré-visualização gratuitamente antes de pagar, e não há assinatura nem mensalidade. A confirmação de presença é opcional e custa mais {rsvpPrice}.',
      es: 'Un pago único de {price} por invitación, al momento de publicarla. Puedes crear la invitación y verla en vista previa gratis antes de pagar, y no hay suscripción ni cuotas mensuales. La confirmación de asistencia es opcional y cuesta {rsvpPrice} más.',
      en: 'A one-time payment of {price} per invitation, made when you publish it. You can create your invitation and preview it for free before paying, and there is no subscription. RSVPs are optional and cost {rsvpPrice} more.',
      it: "Un pagamento unico di {price} per invito, al momento della pubblicazione. Puoi creare l'invito e vederne l'anteprima gratuitamente prima di pagare, e non c'è nessun abbonamento. La conferma di partecipazione è facoltativa e costa {rsvpPrice} in più.",
      fr: "Un paiement unique de {price} par faire-part, au moment de le publier. Vous pouvez créer votre faire-part et le prévisualiser gratuitement avant de payer, sans aucun abonnement. La confirmation de présence est en option, pour {rsvpPrice} de plus.",
    },
  },
  {
    id: 'sob-medida',
    q: {
      'pt-BR': 'E se eu quiser um convite que não está no site?',
      es: '¿Y si quiero una invitación que no está en el sitio?',
      en: "What if I want an invitation that isn't on the site?",
      it: 'E se voglio un invito che non è sul sito?',
      fr: "Et si je veux un faire-part qui n'est pas sur le site ?",
    },
    a: {
      'pt-BR':
        'A gente cria um convite sob medida, do zero, por {customPrice}. Ele já vem com a confirmação de presença e com todos os outros serviços que são cobrados à parte nos modelos prontos. É só falar com a gente, na sua língua, e contar a sua ideia.',
      'pt-PT':
        'Criamos um convite à medida, de raiz, por {customPrice}. Já inclui a confirmação de presença e todos os outros serviços que são cobrados à parte nos modelos prontos. Basta falar connosco, na sua língua, e contar a sua ideia.',
      es: 'Creamos una invitación a medida, desde cero, por {customPrice}. Ya incluye la confirmación de asistencia y todos los demás servicios que se cobran aparte en los modelos listos. Solo tienes que escribirnos, en tu idioma, y contarnos tu idea.',
      en: "We'll create a custom-made invitation from scratch for {customPrice}. It already includes RSVPs and every other service that costs extra with the ready-made designs. Just write to us, in your own language, and tell us your idea.",
      it: 'Creiamo un invito su misura, da zero, a {customPrice}. Include già la conferma di partecipazione e tutti gli altri servizi che nei modelli pronti si pagano a parte. Basta scriverci, nella tua lingua, e raccontarci la tua idea.',
      fr: "Nous créons un faire-part sur mesure, à partir de zéro, pour {customPrice}. Il comprend déjà la confirmation de présence et tous les autres services facturés en plus avec les modèles prêts à l'emploi. Écrivez-nous, dans votre langue, et racontez-nous votre idée.",
    },
  },
]
