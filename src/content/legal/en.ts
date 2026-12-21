import type { LegalTexts } from './types'

const texts: LegalTexts = {
  translationNote:
    'This is a translation provided for convenience. Celebrio operates under Brazilian law, and the Portuguese (Brazil) version prevails in case of any discrepancy.',
  privacy: {
    title: 'Privacy Policy',
    intro: [
      'This policy explains which personal data Celebrio processes, why, who it is shared with and how you can exercise your rights, under the Brazilian General Data Protection Law (Law 13,709/2018, "LGPD").',
      '[[Celebrio is operated by {company}[[, CNPJ {cnpj}]][[, registered at {address}]] ("Celebrio", "we").]]',
    ],
    sections: [
      {
        id: 'quem',
        title: '1. Who is responsible for the data',
        body: [
          'Celebrio is the **controller** of your account data and payment data.',
          'For guest data, the hosts (the couple or whoever organizes the event) decide whom to invite and what to ask. Celebrio processes this data to provide the service to the hosts and follows their instructions, such as deleting a guest or an invitation.',
          '[[Data Protection Officer (DPO): {dpo}[[, at {email}]].]]',
        ],
      },
      {
        id: 'dados',
        title: '2. What data we process',
        body: [
          '**Host account:** name, e-mail, profile picture and Google account identifier (when you sign in with Google), or just your e-mail (when you sign in with the link sent by e-mail).',
          '**Invitation content:** names of those celebrating, date, city, venues, texts, photos, music, gift details (such as a Pix key and account holder name) and the name and e-mail of anyone you invite to edit the invitation with you.',
          '**Guests:** names, whether the person is a child and their age range, the RSVP answer, dietary restrictions and notes, transport needs, arrival and departure dates, where they are staying and booking number, menu choice, answers to the hosts’ questions, message to the hosts, table, and photos sent to the album with the sender’s name. If the hosts provide it, also the WhatsApp number for each invitation, used only to open the chat in the hosts’ own WhatsApp with the invitation link (Celebrio does not send messages to guests) and to mark who has already received it.',
          '**Payment:** payment is made on Mercado Pago. We only receive the outcome (approved, pending or declined), the amount and the transaction number. We never receive or store card details.',
          '**WhatsApp:** the number you choose to give at checkout, and whether or not you agreed to receive news from Celebrio, with the date and wording of that consent.',
          '**Technical data:** IP address, date and time of access and browser information logged by our hosting providers, plus what is kept in your own browser (see the cookies section).',
        ],
      },
      {
        id: 'finalidades',
        title: '3. Why we use it and on what legal basis',
        body: [
          '- Creating and keeping your account, building, publishing and displaying the invitation, receiving RSVPs and the photo album: **performance of a contract** (LGPD art. 7, V).',
          '- Processing payments, issuing tax documents and complying with legal and regulatory duties, including keeping access logs for 6 months (Brazilian Internet Civil Framework, art. 15): **legal obligation** (art. 7, II).',
          '- Keeping the service secure, preventing fraud and abuse and improving how it works: **legitimate interest** (art. 7, IX), always in line with what you would expect.',
          '- Dietary restrictions and notes that may reveal health data (such as allergies or intolerances): **specific, highlighted consent** from the person answering (art. 11, I), requested in the RSVP form itself.',
          '- Sending updates about your order to the WhatsApp number given at checkout: **performance of a contract** (art. 7, V).',
          '- Sending Celebrio’s own news and offers on WhatsApp (for example, for your next celebration): **consent** (art. 7, I), only if you tick the box, which starts unticked. You can opt out at any time by replying STOP to any message or unticking the option in [My data](#/minha-conta), free of charge and without affecting your invitation.',
          'We do not sell personal data, we do not run third-party targeted advertising and we do not use guest data for any other purpose. News messages only go to hosts who asked for them.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '4. Who we share it with',
        body: [
          'Only with providers needed for the service to work, who process the data under our instructions:',
          '- **Supabase** (database, sign-in and file storage);',
          '- **Google** (sign-in with a Google account, when you choose it);',
          '- **Mercado Pago** (payment; payment data follows Mercado Pago’s privacy policy);',
          '- **GitHub** (hosting of the website pages);',
          '- **PostHog** (site usage analytics, only if you accept on the cookie notice);',
          '- **WhatsApp (Meta)** (sending updates and, to those who agreed, news);',
          '- **DeepL** (automatic translation of the invitation text, only when this feature is enabled).',
          'Some of these providers store data outside Brazil. In those cases, the international transfer is based on LGPD art. 33, with contractual safeguards.',
          'We may also share data when required by law or by order of a competent authority.',
        ],
      },
      {
        id: 'publico',
        title: '5. What is visible on the invitation',
        body: [
          'A published invitation can be opened by anyone who has the link. Uploaded photos, music and images can be reached through the file address. Each guest gets an individual link; RSVP answers are shown only to the hosts.',
          'So share the link only with the people you invited, and don’t put anything on the invitation you wouldn’t want visible to someone with the link.',
        ],
      },
      {
        id: 'retencao',
        title: '6. How long we keep it',
        body: [
          'Account and invitation data are kept for as long as your account exists. You can delete a guest or an invitation at any time in the dashboard, and delete your whole account in [My data](#/minha-conta).',
          'When you delete your account, we immediately delete the account, invitations, guests, answers and photos. Providers’ backup copies are replaced in their normal cycles.',
          'We keep only what the law requires, for as long as it requires: access logs (6 months) and payment records and tax documents. Transaction data is also kept by Mercado Pago under its own policy.',
          'Your WhatsApp number is kept while the account exists or until you delete it in [My data](#/minha-conta). If you opt out of news, we stop sending it right away and keep only the record of when you agreed and when you opted out, as proof of consent.',
        ],
      },
      {
        id: 'direitos',
        title: '7. Your rights',
        body: [
          'Under the LGPD (art. 18), you may at any time request:',
          '- confirmation that we process your data, and access to it;',
          '- correction of incomplete, inaccurate or outdated data;',
          '- anonymization, blocking or deletion of unnecessary data or data processed unlawfully;',
          '- data portability;',
          '- deletion of data processed on the basis of consent, and withdrawal of consent;',
          '- information about who we share data with and about the possibility of not consenting.',
          '**Hosts:** in [My data](#/minha-conta) you can download a copy of everything we keep about your invitations and delete your account. There you can also change your WhatsApp number and choose whether to receive news.',
          '**Guests:** you can ask the hosts to correct or delete your answer[[, or write to {email}. Please include the invitation link so we can find your data]].',
          'We reply within 15 days. If you are not satisfied, you can also complain to Brazil’s National Data Protection Authority (ANPD), at gov.br/anpd.',
        ],
      },
      {
        id: 'criancas',
        title: '8. Children and teenagers',
        body: [
          'Host accounts are for people aged 18 or over only. Children’s names and age ranges are added only by the responsible adult who answers the RSVP, and are used solely to organize the event, in the child’s best interest (LGPD art. 14).',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Security',
        body: [
          'We use encrypted connections (HTTPS), database access rules that restrict each invitation to its hosts, and hard-to-guess individual links for guests. No system is completely immune to failure; if a security incident could cause relevant risk or harm, we will notify those affected and the ANPD, as the law requires.',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookies and browser storage',
        body: [
          'Celebrio does not use advertising cookies. We keep in your browser (local storage) what is essential for the site to work:',
          '- your sign-in session, so you stay signed in;',
          '- the language you chose;',
          '- the draft of an invitation you haven’t saved yet;',
          '- a note that you have seen the cookie notice and your choice about the analytics tool.',
          'Because they are essential, these items do not require consent. You can clear them in your browser settings, but you will be signed out and lose the draft. When you sign in with Google or pay on Mercado Pago, you visit their pages, which have their own cookie policies.',
          '**Analytics tool (only with your permission):** if you click “Accept” on the cookie notice, we use PostHog (servers in the European Union) to count visits and see at which step people give up creating an invitation, with click maps and recordings of browsing on the site. Nobody is identified by name or email, what you type is masked, addresses are sent without invitation codes, and nothing is collected in the dashboard or on invitations opened by guests. If you click “Decline”, none of this is loaded. You can change your mind at any time under “Cookie preferences” in the site footer.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Changes to this policy',
        body: [
          'We may update this policy to reflect changes in the service or the law. The date of the last update is shown at the top of the page; important changes will be announced on the site or by e-mail.',
        ],
      },
      {
        id: 'contato',
        title: '12. Contact',
        body: ['[[For anything about privacy or personal data: {email}.]]'],
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    intro: [
      'These terms govern the use of the Celebrio website and platform[[, operated by {company}[[, CNPJ {cnpj}]][[, registered at {address}]]]]. By creating an account or buying an invitation, you agree to them and to the [Privacy Policy](#/privacidade).',
    ],
    sections: [
      {
        id: 'servico',
        title: '1. The service',
        body: [
          'Celebrio offers digital invitations for celebrations. You choose a design, customize the texts, photos and music, publish the invitation and share the link with your guests, who can RSVP and send photos. In the dashboard you follow the answers and organize guests and tables.',
        ],
      },
      {
        id: 'conta',
        title: '2. Your account',
        body: [
          'To create an account you must be at least 18 and provide a valid e-mail. Access is through your Google account or a link sent to your e-mail; you are responsible for keeping that e-mail secure. You can invite someone else to edit the invitation with you; they will have access to the invitation and the guests’ data.',
        ],
      },
      {
        id: 'preco',
        title: '3. Price and payment',
        body: [
          'Creating and editing the invitation is free. To publish it, there is a one-time payment of {price} per invitation, with no subscription. RSVPs through Celebrio are an optional service charged separately: {rsvpPrice} more per invitation, also a one-time payment, which can be added when publishing or later. Payment is made through Mercado Pago (Pix, card or boleto), and the invitation is published as soon as Mercado Pago confirms approval. The price that applies is the one shown on the site at the time of purchase.',
        ],
      },
      {
        id: 'arrependimento',
        title: '4. Right of withdrawal and refunds',
        body: [
          'You may cancel the purchase within 7 days of payment without giving a reason (art. 49 of the Brazilian Consumer Protection Code). [[Just write to {email} identifying the invitation. ]]The full amount is refunded through the same payment method, and the invitation goes back to draft.',
          'If the invitation cannot be published because of a failure on our side, we refund the amount paid.',
        ],
      },
      {
        id: 'conteudo',
        title: '5. The content you put on the invitation',
        body: [
          'The texts, photos, music and data you put on the invitation remain yours. You authorize us to store them, adapt them to the design and show them to anyone with the link, only to provide the service.',
          'You confirm that you have the right to use that content (including other people’s music and photos) and that you are allowed to provide your guests’ data. You are responsible for what you publish.',
        ],
      },
      {
        id: 'proibido',
        title: '6. Prohibited uses',
        body: [
          'You may not use Celebrio to:',
          '- publish content that is illegal, offensive, discriminatory or that infringes others’ rights;',
          '- send spam, scams or malicious links;',
          '- try to access other people’s invitations, accounts or data, or disrupt the platform.',
          'We may take down content that breaches these terms or the law and, in serious or repeated cases, close the account.',
        ],
      },
      {
        id: 'propriedade',
        title: '7. Intellectual property',
        body: [
          'The designs, illustrations, animations, the Celebrio brand and the platform’s code belong to Celebrio or its licensors. Your purchase gives you the right to use the design for your invitation within the platform, but not to copy or resell it.',
        ],
      },
      {
        id: 'disponibilidade',
        title: '8. Availability',
        body: [
          'We work to keep the platform online at all times, but there may be interruptions for maintenance or because of provider failures. A published invitation remains available for as long as your account exists. We recommend keeping a copy of the guest list and answers, which you can download in the dashboard.',
        ],
      },
      {
        id: 'responsabilidade',
        title: '9. Liability',
        body: [
          'Celebrio is liable for damage it causes in providing the service, under the Brazilian Consumer Protection Code. We are not liable for content published by users, for the organization of the event itself, or for the use of the link by people you sent it to.',
        ],
      },
      {
        id: 'encerramento',
        title: '10. Closing your account',
        body: [
          'You can delete your account at any time in [My data](#/minha-conta). Your invitations and guest data are then deleted and the links stop working. Amounts paid more than 7 days earlier are not refunded when you close the account on your own initiative.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Changes to these terms',
        body: [
          'We may update these terms. The date of the last update is shown at the top of the page. Changes will not affect invitations already paid for in a way that is detrimental to you.',
        ],
      },
      {
        id: 'lei',
        title: '12. Governing law and jurisdiction',
        body: [
          'These terms are governed by Brazilian law.[[ The courts of {forum} have jurisdiction, without prejudice to the consumer’s right to bring proceedings in the courts of their own domicile.]]',
        ],
      },
      {
        id: 'contato',
        title: '13. Contact',
        body: ['[[Questions, refund requests or complaints: {email}.]]'],
      },
    ],
  },
}

export default texts
