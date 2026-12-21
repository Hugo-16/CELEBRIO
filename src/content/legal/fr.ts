import type { LegalTexts } from './types'

const texts: LegalTexts = {
  translationNote:
    'Ceci est une traduction fournie à titre indicatif. Celebrio est soumise au droit brésilien et, en cas de divergence, la version en portugais (Brésil) prévaut.',
  privacy: {
    title: 'Politique de confidentialité',
    intro: [
      'Cette politique explique quelles données personnelles Celebrio traite, dans quel but, avec qui elles sont partagées et comment exercer vos droits, conformément à la Loi générale brésilienne sur la protection des données personnelles (Loi 13.709/2018, « LGPD »).',
      '[[Celebrio est exploitée par {company}[[, CNPJ {cnpj}]][[, dont le siège est situé {address}]] (« Celebrio », « nous »).]]',
    ],
    sections: [
      {
        id: 'quem',
        title: '1. Qui est responsable des données',
        body: [
          'Celebrio est le **responsable du traitement** des données de votre compte et des paiements.',
          'Pour les données des invités, ce sont les hôtes (le couple ou la personne qui organise l’événement) qui décident qui inviter et quoi demander. Celebrio traite ces données pour fournir le service aux hôtes et suit leurs instructions, comme supprimer un invité ou une invitation.',
          '[[Délégué à la protection des données (DPO) : {dpo}[[, à l’adresse {email}]].]]',
        ],
      },
      {
        id: 'dados',
        title: '2. Quelles données nous traitons',
        body: [
          '**Compte des hôtes :** nom, e-mail, photo de profil et identifiant du compte Google (si vous vous connectez avec Google) ou seulement l’e-mail (si vous vous connectez avec le lien envoyé par e-mail).',
          '**Contenu de l’invitation :** noms des personnes qui célèbrent, date, ville, lieux, textes, photos, musiques, informations pour les cadeaux (comme la clé Pix et le nom du titulaire) et le nom et l’e-mail de la personne que vous invitez à modifier l’invitation avec vous.',
          '**Invités :** noms, si la personne est un enfant et sa tranche d’âge, la réponse de présence, les restrictions alimentaires et remarques, le besoin de transport, les dates d’arrivée et de départ, le lieu d’hébergement et le numéro de réservation, le plat choisi au menu, les réponses aux questions des hôtes, le message aux hôtes, la table et les photos envoyées à l’album avec le nom de l’expéditeur. Si les hôtes l’indiquent, également le numéro WhatsApp de chaque invitation, utilisé uniquement pour ouvrir la conversation dans le WhatsApp des hôtes eux-mêmes avec le lien de l’invitation (Celebrio n’envoie aucun message aux invités) et pour indiquer qui l’a déjà reçue.',
          '**Paiement :** le paiement s’effectue sur Mercado Pago. Nous recevons uniquement le résultat (approuvé, en attente ou refusé), le montant et le numéro de transaction. Nous ne recevons ni ne conservons aucune donnée de carte.',
          '**WhatsApp :** le numéro que vous indiquez, si vous le souhaitez, lors du paiement, et votre choix de recevoir ou non les nouveautés de Celebrio, avec la date et le texte de ce consentement.',
          '**Données techniques :** adresse IP, date et heure d’accès et informations sur le navigateur enregistrées par nos hébergeurs, ainsi que ce qui est conservé dans votre propre navigateur (voir la section sur les cookies).',
        ],
      },
      {
        id: 'finalidades',
        title: '3. Pourquoi nous les utilisons et sur quelle base légale',
        body: [
          '- Créer et gérer votre compte, composer, publier et afficher l’invitation, recevoir les réponses et l’album photo : **exécution du contrat** (art. 7, V, de la LGPD).',
          '- Traiter le paiement, émettre les documents fiscaux et respecter les obligations légales et réglementaires, y compris la conservation des journaux d’accès pendant 6 mois (Marco Civil da Internet brésilien, art. 15) : **obligation légale** (art. 7, II).',
          '- Assurer la sécurité, prévenir la fraude et les abus et améliorer le service : **intérêt légitime** (art. 7, IX), toujours de manière compatible avec vos attentes.',
          '- Restrictions alimentaires et remarques pouvant révéler des données de santé (comme des allergies ou intolérances) : **consentement spécifique et mis en évidence** de la personne qui répond (art. 11, I), demandé dans le formulaire de réponse lui-même.',
          '- Envoyer des avis concernant votre commande au WhatsApp indiqué lors du paiement : **exécution du contrat** (art. 7, V).',
          '- Envoyer les nouveautés et offres de Celebrio sur WhatsApp (par exemple pour votre prochaine célébration) : **consentement** (art. 7, I), uniquement si vous cochez la case, décochée par défaut. Vous pouvez vous désinscrire à tout moment en répondant STOP à n’importe quel message ou en décochant l’option dans [Mes données](#/minha-conta), gratuitement et sans effet sur votre invitation.',
          'Nous ne vendons pas de données personnelles, ne faisons pas de publicité ciblée pour des tiers et n’utilisons les données des invités à aucune autre fin. Les messages de nouveautés ne sont envoyés qu’aux hôtes qui les ont demandés.',
        ],
      },
      {
        id: 'compartilhamento',
        title: '4. Avec qui nous les partageons',
        body: [
          'Uniquement avec les prestataires nécessaires au fonctionnement du service, qui traitent les données selon nos instructions :',
          '- **Supabase** (base de données, connexion et stockage des fichiers) ;',
          '- **Google** (connexion avec un compte Google, si vous choisissez cette option) ;',
          '- **Mercado Pago** (paiement ; les données de paiement suivent la politique de confidentialité de Mercado Pago) ;',
          '- **GitHub** (hébergement des pages du site) ;',
          '- **PostHog** (mesure d’audience du site, uniquement si vous l’acceptez dans l’avis sur les cookies) ;',
          '- **WhatsApp (Meta)** (envoi des avis et, à ceux qui l’ont accepté, des nouveautés) ;',
          '- **DeepL** (traduction automatique du texte de l’invitation, uniquement lorsque cette fonction est activée).',
          'Certains de ces prestataires conservent des données hors du Brésil. Dans ce cas, le transfert international repose sur l’art. 33 de la LGPD, avec des garanties contractuelles de protection.',
          'Nous pouvons aussi partager des données lorsque la loi ou une décision d’une autorité compétente l’exige.',
        ],
      },
      {
        id: 'publico',
        title: '5. Ce qui est visible sur l’invitation',
        body: [
          'L’invitation publiée peut être ouverte par toute personne disposant du lien. Les photos, musiques et images envoyées sont accessibles via l’adresse du fichier. Chaque invité reçoit un lien individuel ; les réponses de présence ne sont visibles que par les hôtes.',
          'Partagez donc le lien uniquement avec vos invités et ne mettez pas sur l’invitation d’informations que vous ne voulez pas rendre visibles à quiconque possède le lien.',
        ],
      },
      {
        id: 'retencao',
        title: '6. Durée de conservation',
        body: [
          'Les données du compte et des invitations sont conservées tant que votre compte existe. Vous pouvez supprimer un invité ou une invitation à tout moment depuis le tableau de bord, et supprimer tout votre compte dans [Mes données](#/minha-conta).',
          'Lorsque vous supprimez votre compte, nous supprimons immédiatement le compte, les invitations, les invités, les réponses et les photos. Les sauvegardes des prestataires sont remplacées selon leurs cycles habituels.',
          'Nous conservons pendant la durée légale uniquement ce qui est obligatoire : journaux d’accès (6 mois) et enregistrements de paiement et documents fiscaux. Les données de la transaction sont également conservées par Mercado Pago, selon sa propre politique.',
          'Le numéro WhatsApp est conservé tant que le compte existe ou jusqu’à ce que vous le supprimiez dans [Mes données](#/minha-conta). Si vous vous désinscrivez des nouveautés, nous arrêtons immédiatement de les envoyer et conservons seulement la trace de la date d’acceptation et de désinscription, comme preuve du consentement.',
        ],
      },
      {
        id: 'direitos',
        title: '7. Vos droits',
        body: [
          'Selon la LGPD (art. 18), vous pouvez demander à tout moment :',
          '- la confirmation que nous traitons vos données et l’accès à celles-ci ;',
          '- la correction de données incomplètes, inexactes ou obsolètes ;',
          '- l’anonymisation, le blocage ou la suppression de données inutiles ou traitées de manière non conforme à la loi ;',
          '- la portabilité des données ;',
          '- la suppression des données traitées sur la base du consentement et le retrait du consentement ;',
          '- des informations sur les destinataires des données et sur la possibilité de ne pas consentir.',
          '**Hôtes :** dans [Mes données](#/minha-conta), vous pouvez télécharger une copie de tout ce que nous conservons sur vos invitations et supprimer votre compte. Vous pouvez aussi y modifier votre WhatsApp et choisir de recevoir ou non les nouveautés.',
          '**Invités :** vous pouvez demander aux hôtes de corriger ou de supprimer votre réponse[[, ou écrire à {email}. Indiquez le lien de l’invitation pour que nous retrouvions vos données]].',
          'Nous répondons sous 15 jours. Si vous n’êtes pas satisfait, vous pouvez aussi saisir l’Autorité nationale brésilienne de protection des données (ANPD), sur gov.br/anpd.',
        ],
      },
      {
        id: 'criancas',
        title: '8. Enfants et adolescents',
        body: [
          'Le compte d’hôte est réservé aux personnes de 18 ans ou plus. Les noms et tranches d’âge des enfants ne sont indiqués que par l’adulte responsable qui répond à l’invitation, et ne servent qu’à organiser l’événement, dans l’intérêt supérieur de l’enfant (art. 14 de la LGPD).',
        ],
      },
      {
        id: 'seguranca',
        title: '9. Sécurité',
        body: [
          'Nous utilisons une connexion chiffrée (HTTPS), des règles d’accès à la base de données qui limitent chaque invitation à ses hôtes et des liens individuels difficiles à deviner pour les invités. Aucun système n’est totalement à l’abri des défaillances ; en cas d’incident de sécurité pouvant entraîner un risque ou un dommage important, nous préviendrons les personnes concernées et l’ANPD, comme la loi l’exige.',
        ],
      },
      {
        id: 'cookies',
        title: '10. Cookies et stockage dans le navigateur',
        body: [
          'Celebrio n’utilise pas de cookies publicitaires. Nous conservons dans votre navigateur (stockage local) ce qui est essentiel au fonctionnement du site :',
          '- la session de connexion, pour que vous restiez connecté ;',
          '- la langue choisie ;',
          '- le brouillon de l’invitation pas encore enregistré ;',
          '- l’indication que vous avez vu l’avis sur les cookies et votre choix concernant l’outil de mesure d’audience.',
          'Ces éléments étant essentiels, ils ne nécessitent pas de consentement. Vous pouvez les effacer dans les paramètres du navigateur, mais vous serez déconnecté et perdrez le brouillon. Lorsque vous vous connectez avec Google ou payez sur Mercado Pago, vous passez par leurs pages, qui ont leurs propres politiques de cookies.',
          '**Outil de mesure d’audience (uniquement avec votre accord) :** si vous cliquez sur « Accepter » dans l’avis sur les cookies, nous utilisons PostHog (serveurs dans l’Union européenne) pour compter les visites et voir à quelle étape les personnes abandonnent la création de l’invitation, avec des cartes de clics et des enregistrements de la navigation sur le site. Personne n’est identifié par son nom ou son e-mail, ce que vous saisissez est masqué, les adresses sont envoyées sans codes d’invitation et rien n’est collecté dans le tableau de bord ni sur les invitations ouvertes par les invités. Si vous cliquez sur « Refuser », rien de tout cela n’est chargé. Vous pouvez changer d’avis à tout moment via « Préférences de cookies », en bas du site.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Modifications de cette politique',
        body: [
          'Nous pouvons mettre à jour cette politique pour refléter des changements du service ou de la loi. La date de la dernière mise à jour figure en haut de la page ; les changements importants seront annoncés sur le site ou par e-mail.',
        ],
      },
      {
        id: 'contato',
        title: '12. Contact',
        body: ['[[Pour toute question sur la confidentialité ou les données personnelles : {email}.]]'],
      },
    ],
  },
  terms: {
    title: 'Conditions d’utilisation',
    intro: [
      'Ces conditions régissent l’utilisation du site et de la plateforme Celebrio[[, exploités par {company}[[, CNPJ {cnpj}]][[, dont le siège est situé {address}]]]]. En créant un compte ou en achetant une invitation, vous les acceptez, ainsi que la [Politique de confidentialité](#/privacidade).',
    ],
    sections: [
      {
        id: 'servico',
        title: '1. Le service',
        body: [
          'Celebrio propose des invitations numériques pour les célébrations. Vous choisissez un modèle, personnalisez les textes, photos et musiques, publiez l’invitation et partagez le lien avec vos invités, qui peuvent confirmer leur présence et envoyer des photos. Dans le tableau de bord, vous suivez les réponses et organisez invités et tables.',
        ],
      },
      {
        id: 'conta',
        title: '2. Votre compte',
        body: [
          'Pour créer un compte, vous devez avoir au moins 18 ans et indiquer un e-mail valide. L’accès se fait par votre compte Google ou par un lien envoyé à votre e-mail ; vous êtes responsable de la sécurité de cet e-mail. Vous pouvez inviter une autre personne à modifier l’invitation avec vous ; elle aura accès à l’invitation et aux données des invités.',
        ],
      },
      {
        id: 'preco',
        title: '3. Prix et paiement',
        body: [
          'Créer et modifier l’invitation est gratuit. Pour la publier, un paiement unique de {price} par invitation est demandé, sans abonnement. La confirmation de présence avec Celebrio est un service facultatif facturé à part : {rsvpPrice} de plus par invitation, également en paiement unique, à ajouter lors de la publication ou plus tard. Le paiement s’effectue via Mercado Pago (Pix, carte ou boleto) et l’invitation est publiée dès que Mercado Pago confirme l’approbation. Le prix applicable est celui affiché sur le site au moment de l’achat.',
        ],
      },
      {
        id: 'arrependimento',
        title: '4. Droit de rétractation et remboursement',
        body: [
          'Vous pouvez renoncer à l’achat dans les 7 jours suivant le paiement, sans avoir à vous justifier (art. 49 du Code brésilien de protection du consommateur). [[Il suffit d’écrire à {email} en indiquant l’invitation. ]]Le montant est intégralement remboursé par le même moyen de paiement et l’invitation repasse en brouillon.',
          'Si l’invitation ne peut pas être publiée en raison d’une défaillance de notre part, nous remboursons le montant payé.',
        ],
      },
      {
        id: 'conteudo',
        title: '5. Le contenu que vous mettez sur l’invitation',
        body: [
          'Les textes, photos, musiques et données que vous mettez sur l’invitation restent les vôtres. Vous nous autorisez à les conserver, à les adapter au format du modèle et à les afficher à toute personne disposant du lien, uniquement pour fournir le service.',
          'Vous garantissez avoir le droit d’utiliser ce contenu (y compris les musiques et photos d’autres personnes) et être autorisé à indiquer les données de vos invités. Vous êtes responsable de ce que vous publiez.',
        ],
      },
      {
        id: 'proibido',
        title: '6. Utilisations interdites',
        body: [
          'Il est interdit d’utiliser Celebrio pour :',
          '- publier un contenu illégal, offensant, discriminatoire ou portant atteinte aux droits de tiers ;',
          '- envoyer du spam, des arnaques ou des liens malveillants ;',
          '- tenter d’accéder aux invitations, comptes ou données d’autres personnes, ou perturber le fonctionnement de la plateforme.',
          'Nous pouvons retirer un contenu qui enfreint ces conditions ou la loi et, en cas de manquement grave ou répété, fermer le compte.',
        ],
      },
      {
        id: 'propriedade',
        title: '7. Propriété intellectuelle',
        body: [
          'Les modèles, illustrations, animations, la marque Celebrio et le code de la plateforme appartiennent à Celebrio ou à ses concédants. L’achat vous donne le droit d’utiliser le modèle pour votre invitation, au sein de la plateforme, mais pas de le copier ni de le revendre.',
        ],
      },
      {
        id: 'disponibilidade',
        title: '8. Disponibilité',
        body: [
          'Nous faisons en sorte que la plateforme soit toujours en ligne, mais des interruptions peuvent survenir pour maintenance ou en raison de défaillances de prestataires. L’invitation publiée reste disponible tant que votre compte existe. Nous vous recommandons de conserver une copie de la liste des invités et des réponses, téléchargeable depuis le tableau de bord.',
        ],
      },
      {
        id: 'responsabilidade',
        title: '9. Responsabilité',
        body: [
          'Celebrio répond des dommages qu’elle cause dans la fourniture du service, conformément au Code brésilien de protection du consommateur. Nous ne sommes pas responsables du contenu publié par les utilisateurs, de l’organisation de l’événement lui-même ni de l’usage du lien par les personnes à qui vous l’avez envoyé.',
        ],
      },
      {
        id: 'encerramento',
        title: '10. Fermeture du compte',
        body: [
          'Vous pouvez supprimer votre compte à tout moment dans [Mes données](#/minha-conta). Les invitations et les données des invités sont alors supprimées et les liens cessent de fonctionner. Les montants payés depuis plus de 7 jours ne sont pas remboursés en cas de fermeture à votre initiative.',
        ],
      },
      {
        id: 'alteracoes',
        title: '11. Modifications de ces conditions',
        body: [
          'Nous pouvons mettre à jour ces conditions. La date de la dernière mise à jour figure en haut de la page. Les modifications n’affecteront pas de manière défavorable les invitations déjà payées.',
        ],
      },
      {
        id: 'lei',
        title: '12. Droit applicable et juridiction',
        body: [
          'Ces conditions sont régies par le droit brésilien.[[ Le tribunal compétent est celui de {forum}, sans préjudice du droit du consommateur d’agir devant le tribunal de son domicile.]]',
        ],
      },
      {
        id: 'contato',
        title: '13. Contact',
        body: ['[[Questions, demandes de remboursement ou réclamations : {email}.]]'],
      },
    ],
  },
}

export default texts
