import type { Lang } from '../../i18n/langs'
import type { ContactPrefs, Guest, Invite, Member, Photo, PublicInvite, RsvpResponse, User } from './types'

/** O que a tela envia: o texto exato do consentimento vai junto como prova */
export type ContactInput = { whatsapp: string | null; marketingOptIn: boolean; consentText?: string }

export type NewInviteInput = Pick<Invite, 'category' | 'templateId' | 'baseLang' | 'languages' | 'content'>

/**
 * Tudo o que as telas pedem ao servidor. Há duas implementações:
 * - supabase.ts: produção (login com Google/e-mail, banco, arquivos, funções);
 * - demo.ts: modo demonstração, tudo salvo só neste navegador.
 */
export interface Backend {
  mode: 'supabase' | 'demo'
  auth: {
    getUser(): Promise<User | null>
    onChange(cb: (user: User | null) => void): () => void
    /** leva ao Google e volta para `returnTo` (rota do site, ex.: "#/painel") */
    signInWithGoogle(returnTo: string): Promise<void>
    /** envia link mágico por e-mail (no modo demonstração, entra direto) */
    signInWithEmail(email: string, returnTo: string): Promise<{ signedIn: boolean }>
    /** entra com e-mail e senha */
    signInWithPassword(email: string, password: string): Promise<{ signedIn: boolean }>
    /** cria conta com e-mail e senha */
    signUpWithPassword(email: string, password: string, returnTo: string): Promise<{ signedIn: boolean }>
    /** envia link de redefinição de senha por e-mail */
    resetPassword(email: string, returnTo: string): Promise<void>
    signOut(): Promise<void>
  }
  invites: {
    listMine(): Promise<Invite[]>
    get(id: string): Promise<Invite | null>
    create(input: NewInviteInput): Promise<Invite>
    update(id: string, patch: Partial<Invite>): Promise<Invite>
    remove(id: string): Promise<void>
  }
  members: {
    list(inviteId: string): Promise<Member[]>
    add(inviteId: string, email: string, name: string): Promise<Member>
    remove(inviteId: string, email: string): Promise<void>
  }
  guests: {
    list(inviteId: string): Promise<Guest[]>
    save(guest: Guest): Promise<Guest>
    /** grava vários de uma vez (importação da planilha) */
    saveMany(guests: Guest[]): Promise<Guest[]>
    remove(id: string): Promise<void>
  }
  photos: {
    list(inviteId: string): Promise<Photo[]>
    remove(id: string): Promise<void>
  }
  /** Imagens do casal (capa, história). Devolve a URL pública. */
  uploadImage(inviteId: string, file: File, opts?: { transparent?: boolean }): Promise<string>
  /** Música do convite (só áudio, até `musicMaxBytes`). Devolve a URL pública. */
  uploadMusic(inviteId: string, file: File): Promise<string>
  musicMaxBytes: number
  /** Área pública: o que o convidado acessa sem login */
  public: {
    getInvite(slug: string, token: string | null): Promise<PublicInvite | null>
    submitRsvp(slug: string, token: string | null, response: RsvpResponse, label?: string): Promise<void>
    uploadPhoto(slug: string, file: File, by: string): Promise<void>
    listPhotos(slug: string): Promise<Photo[]>
  }
  payments: {
    /**
     * Abre o pagamento do que falta: o convite (se ainda não foi pago) e, com
     * `photos`, o adicional de fotos dos convidados. Os valores são do servidor. Devolve a URL do checkout (ou aprova direto no modo demonstração).
     */
    startCheckout(inviteId: string, opts: { photos?: boolean; rsvp?: boolean }): Promise<{ url: string | null; approved: boolean }>
  }
  /** Direitos do titular (LGPD): exclusão da conta e de tudo o que ela possui */
  account: {
    /** apaga a conta, os convites de que é dono (com convidados, respostas e arquivos) e sai dos convites em que é parceiro */
    deleteAccount(): Promise<void>
    /** WhatsApp e consentimento de novidades de quem está logado (null se nunca informou) */
    getContact(): Promise<ContactPrefs | null>
    /** grava o WhatsApp e/ou o consentimento; as datas são marcadas pelo servidor */
    saveContact(patch: ContactInput): Promise<ContactPrefs>
  }
  /** Tradução automática (DeepL via função do servidor) */
  translate(texts: string[], from: Lang, to: Lang): Promise<string[]>
}
