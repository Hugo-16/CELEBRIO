import type { Lang } from '../../i18n/langs'
import type { Guest, Invite, Member, Photo, PublicInvite, RsvpResponse, User } from './types'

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
    /** Abre o pagamento. Devolve a URL do checkout (ou aprova direto no modo demonstração). */
    startCheckout(inviteId: string): Promise<{ url: string | null; approved: boolean }>
  }
  /** Direitos do titular (LGPD): exclusão da conta e de tudo o que ela possui */
  account: {
    /** apaga a conta, os convites de que é dono (com convidados, respostas e arquivos) e sai dos convites em que é parceiro */
    deleteAccount(): Promise<void>
  }
  /** Tradução automática (DeepL via função do servidor) */
  translate(texts: string[], from: Lang, to: Lang): Promise<string[]>
}
