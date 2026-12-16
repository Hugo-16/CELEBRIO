// E-mail de "convite publicado", enviado ao dono do convite quando o pagamento é aprovado.
// Usa o Resend (https://resend.com). Segredos: RESEND_API_KEY (sem ele, nada é enviado),
// EMAIL_FROM (opcional, ex.: "Celebrio <convites@seudominio.com.br>") e SITE_URL.
// Enquanto não houver domínio próprio verificado no Resend, o remetente padrão
// onboarding@resend.dev só entrega para o e-mail da própria conta do Resend.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

type Lang = 'pt-BR' | 'pt-PT' | 'es' | 'en' | 'it' | 'fr'

interface Copy {
  subject: (names: string) => string
  preheader: string
  hello: (name: string) => string
  title: string
  text: string
  viewInvite: string
  whatsapp: string
  whatsappText: (names: string, link: string) => string
  panelTitle: string
  panelText: string
  panel: string
  linkLabel: string
  footer: string
}

const COPY: Record<Lang, Copy> = {
  'pt-BR': {
    subject: (n) => (n ? `Convite publicado: ${n}` : 'Seu convite foi publicado'),
    preheader: 'Pagamento aprovado. Seu convite já pode ser enviado aos convidados.',
    hello: (n) => (n ? `Olá, ${n}!` : 'Olá!'),
    title: 'Seu convite está publicado',
    text: 'O pagamento foi aprovado e o seu convite já está no ar. Agora é só enviar para os convidados.',
    viewInvite: 'Ver meu convite',
    whatsapp: 'Compartilhar no WhatsApp',
    whatsappText: (n, l) => `Você está convidado! ${n} preparou um convite especial: ${l}`,
    panelTitle: 'Convites com o nome de cada convidado',
    panelText: 'No seu painel, em Convidados, você envia um link pessoal para cada um e acompanha as confirmações.',
    panel: 'Abrir meu painel',
    linkLabel: 'Link do convite',
    footer: 'Você recebeu este e-mail porque publicou um convite na Celebrio.',
  },
  'pt-PT': {
    subject: (n) => (n ? `Convite publicado: ${n}` : 'O seu convite foi publicado'),
    preheader: 'Pagamento aprovado. O seu convite já pode ser enviado aos convidados.',
    hello: (n) => (n ? `Olá, ${n}!` : 'Olá!'),
    title: 'O seu convite está publicado',
    text: 'O pagamento foi aprovado e o seu convite já está online. Agora só falta enviá-lo aos convidados.',
    viewInvite: 'Ver o meu convite',
    whatsapp: 'Partilhar no WhatsApp',
    whatsappText: (n, l) => `Está convidado! ${n} preparou um convite especial: ${l}`,
    panelTitle: 'Convites com o nome de cada convidado',
    panelText: 'No seu painel, em Convidados, envia um link pessoal a cada um e acompanha as confirmações.',
    panel: 'Abrir o meu painel',
    linkLabel: 'Link do convite',
    footer: 'Recebeu este e-mail porque publicou um convite na Celebrio.',
  },
  es: {
    subject: (n) => (n ? `Invitación publicada: ${n}` : 'Tu invitación está publicada'),
    preheader: 'Pago aprobado. Ya puedes enviar tu invitación a tus invitados.',
    hello: (n) => (n ? `¡Hola, ${n}!` : '¡Hola!'),
    title: 'Tu invitación está publicada',
    text: 'El pago fue aprobado y tu invitación ya está en línea. Ahora solo falta enviarla a tus invitados.',
    viewInvite: 'Ver mi invitación',
    whatsapp: 'Compartir por WhatsApp',
    whatsappText: (n, l) => `¡Estás invitado! ${n} preparó una invitación especial: ${l}`,
    panelTitle: 'Invitaciones con el nombre de cada invitado',
    panelText: 'En tu panel, en Invitados, envías un enlace personal a cada uno y sigues las confirmaciones.',
    panel: 'Abrir mi panel',
    linkLabel: 'Enlace de la invitación',
    footer: 'Recibiste este correo porque publicaste una invitación en Celebrio.',
  },
  en: {
    subject: (n) => (n ? `Invitation published: ${n}` : 'Your invitation is live'),
    preheader: 'Payment approved. Your invitation is ready to send to your guests.',
    hello: (n) => (n ? `Hi ${n}!` : 'Hi!'),
    title: 'Your invitation is live',
    text: 'Your payment was approved and your invitation is now online. All that’s left is to send it to your guests.',
    viewInvite: 'View my invitation',
    whatsapp: 'Share on WhatsApp',
    whatsappText: (n, l) => `You’re invited! ${n} prepared a special invitation for you: ${l}`,
    panelTitle: 'Invitations with each guest’s name',
    panelText: 'In your dashboard, under Guests, you can send each guest a personal link and track replies.',
    panel: 'Open my dashboard',
    linkLabel: 'Invitation link',
    footer: 'You received this email because you published an invitation on Celebrio.',
  },
  it: {
    subject: (n) => (n ? `Invito pubblicato: ${n}` : 'Il tuo invito è pubblicato'),
    preheader: 'Pagamento approvato. Ora puoi inviare il tuo invito agli ospiti.',
    hello: (n) => (n ? `Ciao ${n}!` : 'Ciao!'),
    title: 'Il tuo invito è pubblicato',
    text: 'Il pagamento è stato approvato e il tuo invito è online. Ora non resta che inviarlo agli ospiti.',
    viewInvite: 'Vedi il mio invito',
    whatsapp: 'Condividi su WhatsApp',
    whatsappText: (n, l) => `Sei invitato! ${n} ha preparato un invito speciale: ${l}`,
    panelTitle: 'Inviti con il nome di ogni ospite',
    panelText: 'Nel tuo pannello, in Ospiti, invii un link personale a ciascuno e segui le conferme.',
    panel: 'Apri il mio pannello',
    linkLabel: 'Link dell’invito',
    footer: 'Hai ricevuto questa email perché hai pubblicato un invito su Celebrio.',
  },
  fr: {
    subject: (n) => (n ? `Invitation publiée : ${n}` : 'Votre invitation est publiée'),
    preheader: 'Paiement approuvé. Votre invitation peut être envoyée à vos invités.',
    hello: (n) => (n ? `Bonjour ${n} !` : 'Bonjour !'),
    title: 'Votre invitation est publiée',
    text: 'Le paiement a été approuvé et votre invitation est en ligne. Il ne reste plus qu’à l’envoyer à vos invités.',
    viewInvite: 'Voir mon invitation',
    whatsapp: 'Partager sur WhatsApp',
    whatsappText: (n, l) => `Vous êtes invité ! ${n} vous a préparé une invitation spéciale : ${l}`,
    panelTitle: 'Des invitations au nom de chaque invité',
    panelText: 'Dans votre espace, rubrique Invités, envoyez un lien personnel à chacun et suivez les réponses.',
    panel: 'Ouvrir mon espace',
    linkLabel: 'Lien de l’invitation',
    footer: 'Vous recevez cet e-mail car vous avez publié une invitation sur Celebrio.',
  },
}

const pickLang = (l: string | null | undefined): Lang => (l && l in COPY ? (l as Lang) : 'pt-BR')

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

// cores da marca (src/styles/tokens.css)
const C = { bg: '#FCF4E8', card: '#FEFBF6', indigo: '#39418A', wine: '#742428', gold: '#B09060', ink: '#3A3340', muted: '#7A7280', wa: '#1F8F4E' }
const SERIF = "'Cormorant Garamond', Garamond, Georgia, 'Times New Roman', serif"
const SANS = "'DM Sans', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

const button = (href: string, label: string, color: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 12px"><tr><td style="border-radius:999px;background:${color}">` +
  `<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px">${esc(label)}</a>` +
  `</td></tr></table>`

export interface PublishedEmailData {
  lang?: string | null
  ownerName?: string | null
  names: string[]
  inviteUrl: string
  panelUrl: string
}

/** Monta assunto, HTML e texto puro do e-mail. */
export function buildPublishedEmail(d: PublishedEmailData) {
  const t = COPY[pickLang(d.lang)]
  const names = d.names.map((n) => n.trim()).filter(Boolean).join(' & ')
  const first = (d.ownerName ?? '').trim().split(/\s+/)[0] ?? ''
  const wa = `https://wa.me/?text=${encodeURIComponent(t.whatsappText(names || 'Celebrio', d.inviteUrl))}`

  const html = `<!DOCTYPE html>
<html lang="${pickLang(d.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(t.title)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(t.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td align="center" style="padding:0 0 20px;font-family:${SERIF};font-size:30px;letter-spacing:1px;color:${C.indigo}">Celebrio</td></tr>
<tr><td style="background:${C.card};border:1px solid #EADBC4;border-radius:18px;padding:36px 32px;text-align:center">
<p style="margin:0 0 6px;font-family:${SANS};font-size:15px;color:${C.muted}">${esc(t.hello(first))}</p>
<h1 style="margin:0 0 8px;font-family:${SERIF};font-weight:600;font-size:30px;line-height:1.2;color:${C.indigo}">${esc(t.title)}</h1>
${names ? `<p style="margin:0 0 18px;font-family:${SERIF};font-style:italic;font-size:24px;color:${C.wine}">${esc(names)}</p>` : ''}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto 20px"><tr><td style="width:64px;border-top:1px solid ${C.gold};font-size:0;line-height:0">&nbsp;</td></tr></table>
<p style="margin:0 0 26px;font-family:${SANS};font-size:16px;line-height:1.6;color:${C.ink}">${esc(t.text)}</p>
${button(d.inviteUrl, t.viewInvite, C.indigo)}
${button(wa, t.whatsapp, C.wa)}
<p style="margin:18px 0 0;font-family:${SANS};font-size:13px;color:${C.muted}">${esc(t.linkLabel)}:<br>
<a href="${esc(d.inviteUrl)}" style="color:${C.indigo};word-break:break-all">${esc(d.inviteUrl)}</a></p>
</td></tr>
<tr><td style="padding:22px 32px;text-align:center">
<p style="margin:0 0 6px;font-family:${SERIF};font-size:19px;color:${C.wine}">${esc(t.panelTitle)}</p>
<p style="margin:0 0 14px;font-family:${SANS};font-size:14px;line-height:1.6;color:${C.ink}">${esc(t.panelText)}</p>
<a href="${esc(d.panelUrl)}" style="font-family:${SANS};font-size:14px;font-weight:600;color:${C.indigo}">${esc(t.panel)} &rarr;</a>
</td></tr>
<tr><td style="padding:8px 32px 0;text-align:center;font-family:${SANS};font-size:12px;color:${C.muted}">${esc(t.footer)}</td></tr>
</table></td></tr></table></body></html>`

  const text = [
    t.hello(first),
    '',
    t.title + (names ? ` (${names})` : ''),
    t.text,
    '',
    `${t.viewInvite}: ${d.inviteUrl}`,
    `${t.whatsapp}: ${wa}`,
    '',
    t.panelTitle,
    t.panelText,
    `${t.panel}: ${d.panelUrl}`,
    '',
    t.footer,
  ].join('\n')

  return { subject: t.subject(names), html, text }
}

/**
 * Envia o e-mail uma única vez por convite. Reserva o envio marcando
 * invites.published_email_at (só se ainda estiver vazio); se o envio falhar,
 * desmarca para tentar de novo no próximo aviso do Mercado Pago.
 * Nunca lança erro: o e-mail não pode atrapalhar a publicação do convite.
 */
export async function sendPublishedEmailOnce(admin: SupabaseClient, inviteId: string) {
  try {
    const key = Deno.env.get('RESEND_API_KEY')
    if (!key) return
    const { data: inv, error } = await admin
      .from('invites')
      .update({ published_email_at: new Date().toISOString() })
      .eq('id', inviteId)
      .eq('paid', true)
      .is('published_email_at', null)
      .select('id, slug, owner_id, base_lang, content')
      .maybeSingle()
    if (error || !inv) return // já enviado, convite não pago ou migration 0009 ainda não rodada

    const release = () => admin.from('invites').update({ published_email_at: null }).eq('id', inviteId)
    const { data: u } = await admin.auth.admin.getUserById(inv.owner_id)
    const to = u?.user?.email
    if (!to) return void (await release())

    const site = (Deno.env.get('SITE_URL') ?? 'https://hugo-16.github.io/CELEBRIO/').replace(/\/?$/, '/')
    const meta = (u.user.user_metadata ?? {}) as Record<string, unknown>
    const content = (inv.content ?? {}) as { names?: unknown }
    const mail = buildPublishedEmail({
      lang: inv.base_lang,
      ownerName: String(meta.full_name ?? meta.name ?? ''),
      names: Array.isArray(content.names) ? content.names.map(String) : [],
      inviteUrl: `${site}#/c/${inv.slug}`,
      panelUrl: `${site}#/painel/${inv.id}/convidados`,
    })

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        // se dois avisos chegarem juntos, o Resend envia só um
        'Idempotency-Key': `convite-publicado-${inv.id}`,
      },
      body: JSON.stringify({
        from: Deno.env.get('EMAIL_FROM') || 'Celebrio <onboarding@resend.dev>',
        to: [to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    }).catch(() => null)
    if (!res?.ok) {
      console.error('e-mail de convite publicado falhou', res?.status, await res?.text().catch(() => ''))
      await release()
    }
  } catch (e) {
    console.error('e-mail de convite publicado falhou', e)
  }
}
