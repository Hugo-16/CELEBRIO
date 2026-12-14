/**
 * Música do convite: só áudio de verdade entra. O tipo é conferido pelos
 * primeiros bytes do arquivo (não pelo nome nem pelo que o navegador diz),
 * e é esse tipo conferido que vai para o servidor.
 */
export type AudioKind = { mime: string; ext: string }

export const MUSIC_ACCEPT = '.mp3,.m4a,.aac,.ogg,.wav,audio/mpeg,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/wav,audio/x-wav'

/** Tipos aceitos pelo bucket invite-music (o mesmo que a migration 0004) */
export const MUSIC_MIMES = ['audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/wav']

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to))

export function sniffAudio(head: Uint8Array): AudioKind | null {
  if (head.length < 12) return null
  if (ascii(head, 0, 3) === 'ID3') return { mime: 'audio/mpeg', ext: 'mp3' }
  if (ascii(head, 0, 4) === 'OggS') return { mime: 'audio/ogg', ext: 'ogg' }
  if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 12) === 'WAVE') return { mime: 'audio/wav', ext: 'wav' }
  if (ascii(head, 4, 8) === 'ftyp') return { mime: 'audio/mp4', ext: 'm4a' }
  // quadro MPEG sem etiqueta ID3: 11 bits de sincronia. Camada 00 = AAC (ADTS), senão MP3
  if (head[0] === 0xff && (head[1] & 0xe0) === 0xe0) {
    return (head[1] & 0x06) === 0 ? { mime: 'audio/aac', ext: 'aac' } : { mime: 'audio/mpeg', ext: 'mp3' }
  }
  return null
}

/** Só os primeiros 2 minutos da música vão para o convite (arquivo menor, abre mais rápido) */
export const MUSIC_SECONDS = 120
/** antes do corte aceitamos arquivos maiores; o limite real vale para o que sobra */
const MAX_BEFORE_TRIM = 60 * 1024 * 1024

/**
 * Confere formato e tamanho e corta a música nos primeiros 2 minutos (MP3 e WAV;
 * os outros formatos vão inteiros). Erros: "audio-size" ou "audio-type".
 */
export async function checkAudio(file: File, maxBytes: number): Promise<{ kind: AudioKind; blob: Blob }> {
  if (file.size === 0) throw new Error('audio-type')
  if (file.size > MAX_BEFORE_TRIM) throw new Error('audio-size')
  const kind = sniffAudio(new Uint8Array(await file.slice(0, 16).arrayBuffer()))
  if (!kind) throw new Error('audio-type')
  const blob = await trimAudio(file, kind)
  if (blob.size > maxBytes) throw new Error('audio-size')
  return { kind, blob }
}

async function trimAudio(file: File, kind: AudioKind): Promise<Blob> {
  try {
    if (kind.ext === 'wav') return await trimWav(file)
    if (kind.ext === 'mp3') return await trimMp3(file)
  } catch {
    /* sem conseguir medir: vai inteiro */
  }
  return new Blob([file], { type: kind.mime })
}

/** WAV: reescreve o cabeçalho com só os primeiros segundos de dados */
async function trimWav(file: File): Promise<Blob> {
  const buf = new Uint8Array(await file.arrayBuffer())
  const dv = new DataView(buf.buffer)
  let pos = 12
  let byteRate = 0
  let align = 1
  while (pos + 8 <= buf.length) {
    const id = String.fromCharCode(...buf.subarray(pos, pos + 4))
    const size = dv.getUint32(pos + 4, true)
    if (id === 'fmt ') {
      byteRate = dv.getUint32(pos + 16, true)
      align = dv.getUint16(pos + 20, true) || 1
    }
    if (id === 'data') {
      const keep = Math.min(size, buf.length - pos - 8, Math.floor((byteRate * MUSIC_SECONDS) / align) * align)
      if (!byteRate || keep >= size) break
      const out = buf.slice(0, pos + 8 + keep)
      const ov = new DataView(out.buffer)
      ov.setUint32(4, out.length - 8, true)
      ov.setUint32(pos + 4, keep, true)
      return new Blob([out], { type: 'audio/wav' })
    }
    pos += 8 + size + (size % 2)
  }
  return new Blob([buf], { type: 'audio/wav' })
}

/** duração medida pelo próprio navegador */
function durationOf(file: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const a = new Audio()
    const done = (v: number | null) => {
      URL.revokeObjectURL(url)
      if (v && Number.isFinite(v)) resolve(v)
      else reject(new Error('no-duration'))
    }
    a.preload = 'metadata'
    a.onloadedmetadata = () => done(a.duration)
    a.onerror = () => done(null)
    setTimeout(() => done(null), 8000)
    a.src = url
  })
}

/** MP3: os quadros são independentes, então basta cortar os bytes na proporção do tempo */
async function trimMp3(file: File): Promise<Blob> {
  const duration = await durationOf(file)
  if (duration <= MUSIC_SECONDS + 5) return new Blob([file], { type: 'audio/mpeg' })
  const head = new Uint8Array(await file.slice(0, 10).arrayBuffer())
  // etiqueta ID3v2 no começo (capa do álbum etc.) fica de fora da conta do tempo
  const tag = String.fromCharCode(...head.subarray(0, 3)) === 'ID3' ? 10 + ((head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9]) : 0
  const cut = tag + Math.floor(((file.size - tag) * MUSIC_SECONDS) / duration)
  // termina no começo de um quadro, para não sobrar meio quadro
  const tail = new Uint8Array(await file.slice(cut - 4096 > tag ? cut - 4096 : tag, cut).arrayBuffer())
  let end = cut
  for (let i = tail.length - 2; i > 0; i--) {
    if (tail[i] === 0xff && (tail[i + 1] & 0xe0) === 0xe0) {
      end = cut - (tail.length - i)
      break
    }
  }
  return new Blob([file.slice(0, end)], { type: 'audio/mpeg' })
}
