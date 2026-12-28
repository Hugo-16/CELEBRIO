import type { Backend } from './backend'
import { keepPublishedEssentials, newInvite, normalizeContent, randomToken } from './defaults'
import { blobToDataUrl, shrinkImage } from './image'
import { checkAudio } from './audio'

const DEMO_MUSIC_MAX = 2 * 1024 * 1024
import type { ContactPrefs, Guest, Invite, Member, Photo, User } from './types'

/**
 * Modo demonstração: tudo fica no localStorage deste navegador.
 * Serve para testar a jornada inteira antes de ligar o Supabase.
 */
const KEY = 'celebrio:demo'
const USER_KEY = 'celebrio:demo:usuario'
/** WhatsApp e consentimento, por conta (a tabela contact_prefs da produção) */
const CONTACT_KEY = 'celebrio:demo:contato'

function loadContacts(): Record<string, ContactPrefs> {
  try {
    return JSON.parse(localStorage.getItem(CONTACT_KEY) ?? '{}') as Record<string, ContactPrefs>
  } catch {
    return {}
  }
}

type DB = { invites: Invite[]; members: Member[]; guests: Guest[]; photos: Photo[] }

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as DB
  } catch {
    /* ignora */
  }
  return { invites: [], members: [], guests: [], photos: [] }
}

function save(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    throw new Error('storage-full')
  }
}

const listeners = new Set<(u: User | null) => void>()

function currentUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

function setUser(u: User | null) {
  if (u) localStorage.setItem(USER_KEY, JSON.stringify(u))
  else localStorage.removeItem(USER_KEY)
  listeners.forEach((l) => l(u))
}

const idFromEmail = (email: string) =>
  'demo-' + Array.from(email.toLowerCase()).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36)

function canAccess(db: DB, invite: Invite, user: User | null) {
  if (!user) return false
  if (invite.ownerId === user.id) return true
  return db.members.some((m) => m.inviteId === invite.id && m.email.toLowerCase() === user.email.toLowerCase())
}

/** convite como as telas esperam (os salvos antes do adicional de confirmação já a tinham incluída) */
const fresh = (i: Invite): Invite => {
  const rsvpPaid = i.rsvpPaid ?? i.paid
  const photosPaid = Boolean(i.photosPaid)
  return { ...i, rsvpPaid, photosPaid, content: normalizeContent(i.content, rsvpPaid) }
}

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms))

export function createDemoBackend(): Backend {
  return {
    mode: 'demo',
    auth: {
      async getUser() {
        return currentUser()
      },
      onChange(cb) {
        listeners.add(cb)
        return () => listeners.delete(cb)
      },
      async signInWithGoogle() {
        await wait(400)
        setUser({ id: idFromEmail('google@demo'), email: 'google@demo.celebrio', name: 'Conta Google (demonstração)', avatar: '' })
      },
      async signInWithEmail(email) {
        await wait(300)
        setUser({ id: idFromEmail(email), email, name: email.split('@')[0], avatar: '' })
        return { signedIn: true }
      },
      async signInWithPassword(email) {
        await wait(300)
        setUser({ id: idFromEmail(email), email, name: email.split('@')[0], avatar: '' })
        return { signedIn: true }
      },
      async signUpWithPassword(email) {
        await wait(300)
        setUser({ id: idFromEmail(email), email, name: email.split('@')[0], avatar: '' })
        return { signedIn: true }
      },
      async resetPassword() {
        await wait(200)
      },
      async signOut() {
        setUser(null)
      },
    },
    invites: {
      async listMine() {
        const db = load()
        const u = currentUser()
        return db.invites.filter((i) => canAccess(db, i, u)).map(fresh)
      },
      async get(id) {
        const db = load()
        const inv = db.invites.find((i) => i.id === id)
        if (!inv || !canAccess(db, inv, currentUser())) return null
        return fresh(inv)
      },
      async create(input) {
        const u = currentUser()
        if (!u) throw new Error('not-signed-in')
        const db = load()
        const inv = newInvite({ ...input, ownerId: u.id })
        db.invites.push(inv)
        db.members.push({ inviteId: inv.id, email: u.email, name: u.name, role: 'owner', createdAt: inv.createdAt })
        save(db)
        return inv
      },
      async update(id, patch) {
        const db = load()
        const i = db.invites.findIndex((x) => x.id === id)
        if (i < 0) throw new Error('not-found')
        db.invites[i] = { ...db.invites[i], ...keepPublishedEssentials(db.invites[i], patch), id, updatedAt: new Date().toISOString() }
        save(db)
        await wait()
        return fresh(db.invites[i])
      },
      async remove(id) {
        const db = load()
        db.invites = db.invites.filter((i) => i.id !== id)
        db.guests = db.guests.filter((g) => g.inviteId !== id)
        db.members = db.members.filter((m) => m.inviteId !== id)
        db.photos = db.photos.filter((p) => p.inviteId !== id)
        save(db)
      },
    },
    members: {
      async list(inviteId) {
        return load().members.filter((m) => m.inviteId === inviteId)
      },
      async add(inviteId, email, name) {
        const db = load()
        const m: Member = { inviteId, email, name, role: 'partner', createdAt: new Date().toISOString() }
        db.members = db.members.filter((x) => !(x.inviteId === inviteId && x.email === email)).concat(m)
        save(db)
        return m
      },
      async remove(inviteId, email) {
        const db = load()
        db.members = db.members.filter((x) => !(x.inviteId === inviteId && x.email === email && x.role !== 'owner'))
        save(db)
      },
    },
    guests: {
      async list(inviteId) {
        return load().guests.filter((g) => g.inviteId === inviteId)
      },
      async save(guest) {
        const db = load()
        const g = { ...guest, token: guest.token || randomToken() }
        db.guests = db.guests.filter((x) => x.id !== g.id).concat(g)
        save(db)
        return g
      },
      async saveMany(guests) {
        const db = load()
        const list = guests.map((g) => ({ ...g, token: g.token || randomToken() }))
        const ids = new Set(list.map((g) => g.id))
        db.guests = db.guests.filter((x) => !ids.has(x.id)).concat(list)
        save(db)
        return list
      },
      async remove(id) {
        const db = load()
        db.guests = db.guests.filter((g) => g.id !== id)
        save(db)
      },
    },
    photos: {
      async list(inviteId) {
        return load().photos.filter((p) => p.inviteId === inviteId)
      },
      async remove(id) {
        const db = load()
        db.photos = db.photos.filter((p) => p.id !== id)
        save(db)
      },
    },
    async uploadImage(_inviteId, file, opts) {
      return blobToDataUrl(opts?.transparent ? await shrinkImage(file, 700, 0.85, 'image/webp') : await shrinkImage(file, 1200, 0.78))
    },
    // no modo demonstração a música fica dentro do localStorage (cerca de 5 MB no total)
    musicMaxBytes: DEMO_MUSIC_MAX,
    async uploadMusic(_inviteId, file) {
      const { blob } = await checkAudio(file, DEMO_MUSIC_MAX)
      return blobToDataUrl(blob)
    },
    public: {
      async getInvite(slug, token) {
        const db = load()
        const inv = db.invites.find((i) => i.slug === slug)
        if (!inv) return null
        const guest = token ? (db.guests.find((g) => g.inviteId === inv.id && g.token === token) ?? null) : null
        return { invite: fresh(inv), guest }
      },
      async submitRsvp(slug, token, response, label) {
        const db = load()
        const inv = db.invites.find((i) => i.slug === slug)
        if (!inv) throw new Error('not-found')
        const existing = token ? db.guests.find((g) => g.inviteId === inv.id && g.token === token) : undefined
        if (existing) {
          existing.response = response
        } else {
          db.guests.push({
            id: crypto.randomUUID(),
            inviteId: inv.id,
            token: randomToken(),
            label: label || response.people.map((p) => p.name).join(', '),
            people: response.people.map((p) => ({ name: p.name, kid: p.kid })),
            plusOne: false,
            kids: response.people.some((p) => p.kid),
            tableId: null,
            phone: null,
            sentAt: null,
            viaOpenLink: true,
            response,
            createdAt: new Date().toISOString(),
          })
        }
        save(db)
        await wait(300)
      },
      async uploadPhoto(slug, file, by) {
        const db = load()
        const inv = db.invites.find((i) => i.slug === slug)
        if (!inv) throw new Error('not-found')
        const url = await blobToDataUrl(await shrinkImage(file, 900, 0.7))
        db.photos.push({ id: crypto.randomUUID(), inviteId: inv.id, url, by, at: new Date().toISOString() })
        save(db)
      },
      async listPhotos(slug) {
        const db = load()
        const inv = db.invites.find((i) => i.slug === slug)
        return inv ? db.photos.filter((p) => p.inviteId === inv.id) : []
      },
    },
    account: {
      async deleteAccount() {
        await wait(300)
        const user = currentUser()
        if (!user) throw new Error('unauthorized')
        const db = load()
        const owned = new Set(db.invites.filter((i) => i.ownerId === user.id).map((i) => i.id))
        const email = user.email.toLowerCase()
        save({
          invites: db.invites.filter((i) => !owned.has(i.id)),
          members: db.members.filter((m) => !owned.has(m.inviteId) && m.email.toLowerCase() !== email),
          guests: db.guests.filter((g) => !owned.has(g.inviteId)),
          photos: db.photos.filter((p) => !owned.has(p.inviteId)),
        })
        const contacts = loadContacts()
        delete contacts[user.id]
        localStorage.setItem(CONTACT_KEY, JSON.stringify(contacts))
        setUser(null)
      },
      async getContact() {
        const user = currentUser()
        if (!user) throw new Error('unauthorized')
        return loadContacts()[user.id] ?? null
      },
      async saveContact({ whatsapp, marketingOptIn, consentText }) {
        await wait(150)
        const user = currentUser()
        if (!user) throw new Error('unauthorized')
        const contacts = loadContacts()
        const old = contacts[user.id]
        const now = new Date().toISOString()
        // mesmas regras do gatilho contact_prefs_stamp (migration 0006)
        const joined = marketingOptIn && !old?.marketingOptIn
        const left = !marketingOptIn && Boolean(old?.marketingOptIn)
        const next: ContactPrefs = {
          whatsapp,
          marketingOptIn,
          marketingConsentAt: joined ? now : (old?.marketingConsentAt ?? null),
          marketingConsentText: joined ? (consentText ?? null) : (old?.marketingConsentText ?? null),
          marketingOptOutAt: joined ? null : left ? now : (old?.marketingOptOutAt ?? null),
        }
        contacts[user.id] = next
        localStorage.setItem(CONTACT_KEY, JSON.stringify(contacts))
        return next
      },
    },
    payments: {
      async startCheckout(inviteId, { photos }) {
        await wait(700)
        const db = load()
        const inv = db.invites.find((i) => i.id === inviteId)
        if (inv) {
          inv.rsvpPaid = true
          inv.photosPaid = Boolean(inv.photosPaid) || Boolean(photos)
          inv.paid = true
          inv.paidAt ??= new Date().toISOString()
          save(db)
        }
        return { url: null, approved: true }
      },
    },
    async translate() {
      throw new Error('translation-unavailable')
    },
  }
}
