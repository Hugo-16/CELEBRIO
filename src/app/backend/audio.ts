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

/** Confere tamanho e formato. Erros: "audio-size" ou "audio-type". */
export async function checkAudio(file: File, maxBytes: number): Promise<AudioKind> {
  if (file.size > maxBytes) throw new Error('audio-size')
  if (file.size === 0) throw new Error('audio-type')
  const kind = sniffAudio(new Uint8Array(await file.slice(0, 16).arrayBuffer()))
  if (!kind) throw new Error('audio-type')
  return kind
}
