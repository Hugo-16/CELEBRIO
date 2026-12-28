import { createClient, type SupabaseClient, type User as SbUser } from '@supabase/supabase-js'
import type { Backend } from './backend'
import { newInvite, normalizeContent, randomToken } from './defaults'
import { shrinkImage } from './image'
import { checkAudio } from './audio'

/** igual ao file_size_limit do bucket invite-music (migration 0004) */
const MUSIC_MAX = 10 * 1024 * 1024
import type { ContactPrefs, Guest, Invite, Member, Photo, PublicInvite, User } from './types'

/**
 * Implementação de produção com Supabase (Auth, Postgres, Storage e Edge
 * Functions). O banco e as regras de acesso estão em supabase/migrations.
 */

type Row = Record<string, unknown>

const toUser = (u: SbUser | null | undefined): User | null =>
  u
    ? {
        id: u.id,
        email: u.email ?? '',
        name: (u.user_metadata?.full_name as string) || (u.user_metadata?.name as string) || (u.email ?? '').split('@')[0],
        avatar: (u.user_metadata?.avatar_url as string) || '',
      }
    : null

const contactFromRow = (r: Row): ContactPrefs => ({
  whatsapp: (r.whatsapp as string) ?? null,
  marketingOptIn: Boolean(r.marketing_opt_in),
  marketingConsentAt: (r.marketing_consent_at as string) ?? null,
  marketingConsentText: (r.marketing_consent_text as string) ?? null,
  marketingOptOutAt: (r.marketing_opt_out_at as string) ?? null,
})

// banco ainda sem a coluna rsvp_paid (migration 0010): vale a regra antiga, confirmação incluída
const rsvpPaidOf = (r: Row) => Boolean(r.rsvp_paid ?? r.paid)

const inviteFromRow = (r: Row): Invite => ({
  id: r.id as string,
  ownerId: r.owner_id as string,
  slug: r.slug as string,
  category: r.category as string,
  templateId: r.template_id as string,
  baseLang: r.base_lang as Invite['baseLang'],
  languages: (r.languages as Invite['languages']) ?? [],
  content: normalizeContent(r.content as Invite['content'], rsvpPaidOf(r)),
  translations: (r.translations as Invite['translations']) ?? {},
  translationSources: (r.translation_sources as Invite['translationSources']) ?? {},
  tables: (r.tables as Invite['tables']) ?? [],
  openLink: Boolean(r.open_link),
  showTables: Boolean(r.show_tables),
  paid: Boolean(r.paid),
  paidAt: (r.paid_at as string) ?? null,
  rsvpPaid: Boolean(r.paid),
  photosPaid: Boolean(r.photos_paid),
  createdAt: r.created_at as string,
  updatedAt: r.updated_at as string,
})

const inviteToRow = (i: Partial<Invite>): Row => {
  const map: [keyof Invite, string][] = [
    ['slug', 'slug'],
    ['category', 'category'],
    ['templateId', 'template_id'],
    ['baseLang', 'base_lang'],
    ['languages', 'languages'],
    ['content', 'content'],
    ['translations', 'translations'],
    ['translationSources', 'translation_sources'],
    ['tables', 'tables'],
    ['openLink', 'open_link'],
    ['showTables', 'show_tables'],
  ]
  const row: Row = {}
  for (const [k, col] of map) if (i[k] !== undefined) row[col] = i[k]
  return row
}

const guestFromRow = (r: Row): Guest => ({
  id: r.id as string,
  inviteId: r.invite_id as string,
  token: r.token as string,
  label: r.label as string,
  people: (r.people as Guest['people']) ?? [],
  plusOne: Boolean(r.plus_one),
  kids: Boolean(r.kids),
  tableId: (r.table_id as string) ?? null,
  phone: (r.phone as string) ?? null,
  sentAt: (r.sent_at as string) ?? null,
  viaOpenLink: Boolean(r.via_open_link),
  response: (r.response as Guest['response']) ?? null,
  createdAt: r.created_at as string,
})

const guestToRow = (g: Guest): Row => ({
  id: g.id,
  invite_id: g.inviteId,
  token: g.token,
  label: g.label,
  people: g.people,
  plus_one: g.plusOne,
  kids: g.kids,
  table_id: g.tableId,
  phone: g.phone ?? null,
  sent_at: g.sentAt ?? null,
  via_open_link: g.viaOpenLink,
  response: g.response,
})

// o endereço da foto é sempre montado aqui a partir do caminho no nosso Storage;
// o campo url gravado no banco não é usado para exibir nada
const photoFromRow = (sb: SupabaseClient) => (r: Row): Photo => ({
  id: r.id as string,
  inviteId: r.invite_id as string,
  url: sb.storage.from('guest-photos').getPublicUrl(r.path as string).data.publicUrl,
  by: (r.by_name as string) ?? '',
  at: r.created_at as string,
})

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

/** Endereço de volta depois do login (o hash da rota vai num parâmetro, por causa do PKCE) */
function redirectUrl(returnTo: string) {
  const u = new URL(window.location.origin + window.location.pathname)
  u.searchParams.set('voltar', returnTo)
  return u.toString()
}

export function createSupabaseBackend(url: string, anonKey: string): Backend {
  const sb: SupabaseClient = createClient(url, anonKey, {
    auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true },
  })

  const ext = (file: File | Blob) => (file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type.startsWith('video') ? 'mp4' : 'jpg')

  return {
    mode: 'supabase',
    auth: {
      async getUser() {
        const { data } = await sb.auth.getSession()
        return toUser(data.session?.user)
      },
      onChange(cb) {
        const { data } = sb.auth.onAuthStateChange((_e, session) => cb(toUser(session?.user)))
        return () => data.subscription.unsubscribe()
      },
      async signInWithGoogle(returnTo) {
        const { error } = await sb.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: redirectUrl(returnTo), queryParams: { prompt: 'select_account' } },
        })
        if (error) throw new Error(error.message)
      },
      async signInWithEmail(email, returnTo) {
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectUrl(returnTo) } })
        if (error) throw new Error(error.message)
        return { signedIn: false }
      },
      async signInWithPassword(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email, password })
        if (error) throw new Error(error.message)
        return { signedIn: true }
      },
      async signUpWithPassword(email, password, returnTo) {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirectUrl(returnTo) } })
        if (error) throw new Error(error.message)
        return { signedIn: Boolean(data.session) }
      },
      async resetPassword(email, returnTo) {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirectUrl(returnTo) })
        if (error) throw new Error(error.message)
      },
      async signOut() {
        await sb.auth.signOut()
      },
    },
    invites: {
      async listMine() {
        const rows = check(await sb.from('invites').select('*').order('created_at', { ascending: false }))
        return (rows as Row[]).map(inviteFromRow)
      },
      async get(id) {
        const row = check(await sb.from('invites').select('*').eq('id', id).maybeSingle())
        return row ? inviteFromRow(row as Row) : null
      },
      async create(input) {
        const { data: s } = await sb.auth.getSession()
        const user = s.session?.user
        if (!user) throw new Error('not-signed-in')
        const inv = newInvite({ ...input, ownerId: user.id })
        const row = check(
          await sb
            .from('invites')
            .insert({ id: inv.id, owner_id: user.id, ...inviteToRow(inv) })
            .select('*')
            .single(),
        )
        return inviteFromRow(row as Row)
      },
      async update(id, patch) {
        const row = check(await sb.from('invites').update(inviteToRow(patch)).eq('id', id).select('*').single())
        return inviteFromRow(row as Row)
      },
      async remove(id) {
        // pela função: apaga também os arquivos (fotos, música) do Storage
        const { error } = await sb.functions.invoke('delete-invite', { body: { inviteId: id } })
        if (error) throw error
      },
    },
    members: {
      async list(inviteId) {
        const rows = check(await sb.from('invite_members').select('*').eq('invite_id', inviteId))
        return (rows as Row[]).map(
          (r): Member => ({
            inviteId: r.invite_id as string,
            email: r.email as string,
            name: (r.name as string) ?? '',
            role: r.role as Member['role'],
            createdAt: r.created_at as string,
          }),
        )
      },
      async add(inviteId, email, name) {
        const row = check(
          await sb
            .from('invite_members')
            .upsert({ invite_id: inviteId, email: email.trim().toLowerCase(), name, role: 'partner' })
            .select('*')
            .single(),
        ) as Row
        return { inviteId, email: row.email as string, name, role: 'partner', createdAt: row.created_at as string }
      },
      async remove(inviteId, email) {
        check(await sb.from('invite_members').delete().eq('invite_id', inviteId).eq('email', email).eq('role', 'partner'))
      },
    },
    guests: {
      async list(inviteId) {
        const rows = check(await sb.from('guests').select('*').eq('invite_id', inviteId).order('created_at'))
        return (rows as Row[]).map(guestFromRow)
      },
      async save(guest) {
        const g = { ...guest, token: guest.token || randomToken() }
        const row = check(await sb.from('guests').upsert(guestToRow(g)).select('*').single())
        return guestFromRow(row as Row)
      },
      async saveMany(guests) {
        if (!guests.length) return []
        const rows = guests.map((g) => guestToRow({ ...g, token: g.token || randomToken() }))
        const out = check(await sb.from('guests').upsert(rows).select('*'))
        return (out as Row[]).map(guestFromRow)
      },
      async remove(id) {
        check(await sb.from('guests').delete().eq('id', id))
      },
    },
    photos: {
      async list(inviteId) {
        const rows = check(await sb.from('photos').select('*').eq('invite_id', inviteId).order('created_at', { ascending: false }))
        return (rows as Row[]).map(photoFromRow(sb))
      },
      async remove(id) {
        check(await sb.from('photos').delete().eq('id', id))
      },
    },
    async uploadImage(inviteId, file, opts) {
      const blob = file.type.startsWith('video') ? file : opts?.transparent ? await shrinkImage(file, 1000, 0.9, 'image/webp') : await shrinkImage(file, 1800, 0.85)
      const path = `${inviteId}/${crypto.randomUUID()}.${ext(blob)}`
      check(await sb.storage.from('invite-media').upload(path, blob, { contentType: blob.type || file.type }))
      return sb.storage.from('invite-media').getPublicUrl(path).data.publicUrl
    },
    musicMaxBytes: MUSIC_MAX,
    async uploadMusic(inviteId, file) {
      const { kind, blob } = await checkAudio(file, MUSIC_MAX)
      const path = `${inviteId}/${crypto.randomUUID()}.${kind.ext}`
      check(await sb.storage.from('invite-music').upload(path, blob, { contentType: kind.mime, cacheControl: '86400' }))
      return sb.storage.from('invite-music').getPublicUrl(path).data.publicUrl
    },
    public: {
      async getInvite(slug, token) {
        const data = check(await sb.rpc('public_invite', { p_slug: slug, p_token: token }))
        if (!data) return null
        const d = data as { invite: Row; guest: Row | null }
        const inv = inviteFromRow(d.invite)
        return { invite: inv, guest: d.guest ? guestFromRow(d.guest) : null } satisfies PublicInvite
      },
      async submitRsvp(slug, token, response, label) {
        check(await sb.rpc('submit_rsvp', { p_slug: slug, p_token: token, p_response: response, p_label: label ?? null }))
      },
      async uploadPhoto(slug, file, by) {
        const inviteId = check(await sb.rpc('photo_upload_target', { p_slug: slug })) as string
        const blob = await shrinkImage(file, 2200, 0.86)
        const path = `${inviteId}/${crypto.randomUUID()}.${ext(blob)}`
        check(await sb.storage.from('guest-photos').upload(path, blob, { contentType: blob.type }))
        const url = sb.storage.from('guest-photos').getPublicUrl(path).data.publicUrl
        check(await sb.rpc('add_guest_photo', { p_slug: slug, p_path: path, p_url: url, p_by: by }))
      },
      async listPhotos(slug) {
        const rows = check(await sb.rpc('public_photos', { p_slug: slug }))
        return ((rows as Row[]) ?? []).map(photoFromRow(sb))
      },
    },
    payments: {
      async startCheckout(inviteId, { photos }) {
        const back = window.location.origin + window.location.pathname
        const { data, error } = await sb.functions.invoke('create-checkout', { body: { inviteId, photos: Boolean(photos), backUrl: back } })
        if (error) throw new Error(error.message)
        return { url: (data as { url: string }).url, approved: false }
      },
    },
    account: {
      async deleteAccount() {
        // a exclusão precisa da chave de serviço (apagar arquivos e o usuário do Auth), por isso roda no servidor
        const { error } = await sb.functions.invoke('delete-account', { body: {} })
        if (error) throw new Error(error.message)
        await sb.auth.signOut({ scope: 'local' })
      },
      async getContact() {
        const { data, error } = await sb.from('contact_prefs').select('*').maybeSingle()
        if (error) throw new Error(error.message)
        return data ? contactFromRow(data as Row) : null
      },
      async saveContact({ whatsapp, marketingOptIn, consentText }) {
        const { data: u } = await sb.auth.getUser()
        if (!u.user) throw new Error('unauthorized')
        const row = {
          user_id: u.user.id,
          whatsapp,
          marketing_opt_in: marketingOptIn,
          marketing_consent_text: marketingOptIn ? (consentText ?? null) : null,
        }
        const { data, error } = await sb.from('contact_prefs').upsert(row).select('*').single()
        if (error) throw new Error(error.message)
        return contactFromRow(data as Row)
      },
    },
    async translate(texts, from, to) {
      const { data, error } = await sb.functions.invoke('translate', { body: { texts, from, to } })
      if (error) throw new Error(error.message)
      return (data as { texts: string[] }).texts
    },
  }
}
