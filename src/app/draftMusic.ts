/**
 * Música escolhida durante a criação, antes de o convite existir no servidor.
 * O arquivo é grande demais para o localStorage do rascunho, então fica no
 * IndexedDB deste navegador e só é enviado quando o convite é criado.
 */
const DB = 'celebrio'
const STORE = 'rascunho'
const KEY = 'musica'

export type DraftMusic = { blob: Blob; name: string; type: string }

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open()
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE))
    req.onsuccess = () => resolve(req.result as T)
    req.onerror = () => reject(req.error)
  }).finally(() => db.close())
}

export async function loadDraftMusic(): Promise<DraftMusic | null> {
  try {
    return (await run<DraftMusic | undefined>('readonly', (s) => s.get(KEY))) ?? null
  } catch {
    return null
  }
}

export async function saveDraftMusic(m: DraftMusic) {
  await run('readwrite', (s) => s.put(m, KEY))
}

export async function clearDraftMusic() {
  try {
    await run('readwrite', (s) => s.delete(KEY))
  } catch {
    /* navegação privada: nada guardado */
  }
}
