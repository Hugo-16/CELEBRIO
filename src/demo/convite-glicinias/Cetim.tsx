import { useEffect, useRef } from 'react'
import { AMASSADO } from './amassado'
import amassado from './assets/amassado.webp'
import cetim from './assets/cetim.webp'
import { criarMalha, semMovimento } from './gl'

/** tempo para o pano se alisar, em segundos */
const ALISAR = 3
/** pausa com o pano ainda franzido, depois que a cortina de flores sai */
const ESPERA = 0.25
/** folga do canvas em volta do pano (fração da largura), para sombra e perspectiva */
const FOLGA = 0.16
const PROP = 1807 / 1248
const { largura: L, altura: A, quadros: Q, franzido, faixa } = AMASSADO

/**
 * O pano começa franzido e se alisa por inteiro, sem abrir ao meio. As rugas vêm
 * de uma simulação de tecido (scripts/convite-glicinias/amassado.py): aqui cada
 * quadro diz onde está cada ponto do pano, e a luz é calculada sobre esse relevo.
 * No fim o relevo é zero e a malha é a própria foto, por isso a troca pela <img>
 * não aparece: as dobras naturais do cetim já estão nela.
 */
const VS = `
in vec2 a_uv;
out vec2 v_uv; out vec3 v_normal; out float v_vale; out float v_sombra;
uniform highp sampler2D u_dados;
uniform float u_passe, u_escala;
const float PROP = ${PROP.toFixed(5)};
const vec2 N = vec2(${L}.0, ${A}.0);

// B-spline cúbica: a superfície sai lisa mesmo com poucos pontos gravados
vec4 pesos(float t) {
  float s = 1.0 - t;
  return vec4(s * s * s, 4.0 - 6.0 * t * t + 3.0 * t * t * t, 4.0 - 6.0 * s * s + 3.0 * s * s * s, t * t * t) / 6.0;
}
vec4 derivada(float t) {
  float s = 1.0 - t;
  return vec4(-s * s, 3.0 * t * t - 4.0 * t, -3.0 * s * s + 4.0 * s, t * t) * 0.5;
}
void pano(vec2 uv, out vec3 p, out vec3 du, out vec3 dv) {
  vec2 q = clamp(uv, 0.0, 1.0) * (N - 1.0);
  vec2 c = min(floor(q), N - 2.0);
  vec2 f = q - c;
  vec4 px = pesos(f.x), py = pesos(f.y), dx = derivada(f.x), dy = derivada(f.y);
  p = du = dv = vec3(0.0);
  for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) {
    vec3 d = texelFetch(u_dados, ivec2(clamp(c + vec2(i - 1, j - 1), vec2(0.0), N - 1.0)), 0).xyz;
    p += d * px[i] * py[j];
    du += d * dx[i] * py[j];
    dv += d * px[i] * dy[j];
  }
  p.xy += (uv - 0.5) * vec2(1.0, PROP) * u_escala;
  du = du * (N.x - 1.0) + vec3(u_escala, 0.0, 0.0);
  dv = dv * (N.y - 1.0) / PROP + vec3(0.0, u_escala, 0.0);
}
float altura(vec2 uv) {
  vec2 q = clamp(uv, 0.0, 1.0) * (N - 1.0);
  vec2 c = min(floor(q), N - 2.0), f = q - c;
  ivec2 i = ivec2(c);
  return mix(mix(texelFetch(u_dados, i, 0).z, texelFetch(u_dados, i + ivec2(1, 0), 0).z, f.x),
             mix(texelFetch(u_dados, i + ivec2(0, 1), 0).z, texelFetch(u_dados, i + ivec2(1, 1), 0).z, f.x), f.y);
}
void main() {
  // a sombra no fundo usa o pano um pouco maior, para terminar num esfumado
  v_uv = u_passe < 0.5 ? (a_uv - 0.5) * 1.12 + 0.5 : a_uv;
  vec3 p, du, dv;
  pano(v_uv, p, du, dv);
  v_normal = cross(du, dv);

  // sombra das rugas vizinhas (a luz vem do alto, à esquerda) e fundo dos vales
  float s = 0.0, media = 0.0;
  if (u_passe > 0.5) {
    for (int k = 1; k <= 6; k++) {
      float r = float(k) * 0.016;
      s = max(s, altura(v_uv + vec2(-0.55, -0.835 / PROP) * r) - p.z - r * 0.75);
      float a = float(k) * 1.0472;
      media += altura(v_uv + vec2(cos(a), sin(a) / PROP) * 0.045) / 6.0;
    }
  }
  v_sombra = s;
  v_vale = media - p.z;

  vec2 q = p.xy * (1.0 + p.z * 0.3);
  if (u_passe < 0.5) q += vec2(0.006, 0.02);
  float w = 1.0 + 2.0 * ${FOLGA.toFixed(3)};
  float h = PROP + 2.0 * ${FOLGA.toFixed(3)};
  gl_Position = vec4(q.x / w * 2.0, -q.y / h * 2.0, -p.z, 1.0);
}`
const FS = `
in vec2 v_uv; in vec3 v_normal; in float v_vale; in float v_sombra;
out vec4 cor;
uniform sampler2D u_img;
uniform float u_passe;
const vec3 LUZ = vec3(-0.44, -0.60, 0.67);
void main() {
  if (u_passe < 0.5) {
    vec2 b = min(v_uv, 1.0 - v_uv);
    float borda = smoothstep(-0.055, 0.03, b.x) * smoothstep(-0.055, 0.02, b.y);
    float s = textureLod(u_img, v_uv, 5.0).a * 0.46 * borda;
    cor = vec4(vec3(0.11, 0.12, 0.055) * s, s);
    return;
  }
  vec4 c = texture(u_img, v_uv);
  if (c.a < 0.03) discard;
  vec3 n = normalize(v_normal);
  // tudo é medido em relação ao pano plano: sem relevo, a cor é a da foto
  float plano = LUZ.z;
  float difusa = dot(n, LUZ) - plano;
  // cetim: um brilho largo e outro mais fechado, na crista das rugas
  vec3 meio = normalize(LUZ + vec3(0.0, 0.0, 1.0));
  float e = max(0.0, dot(n, meio)), e0 = meio.z;
  float brilho = (pow(e, 9.0) - pow(e0, 9.0)) * 0.13 + (pow(e, 46.0) - pow(e0, 46.0)) * 0.10;
  float x = difusa * 0.55 - clamp(v_vale * 5.0, -0.06, 0.16) - smoothstep(0.0, 0.05, v_sombra) * 0.12;
  // o marfim nunca escurece além das sombras da própria foto
  float luz = x < 0.0 ? 1.0 - 0.38 * (1.0 - exp(x / 0.34)) : 1.0 + 0.09 * (1.0 - exp(-x / 0.09));
  // e a sombra dele é quente, não cinza
  vec3 k = c.rgb * pow(vec3(luz), vec3(0.84, 1.0, 1.26));
  // o brilho clareia sem estourar
  k += max(vec3(0.0), vec3(0.985, 0.965, 0.93) * c.a - k) * clamp(brilho * 3.2, -0.12, 0.85);
  cor = vec4(clamp(k, 0.0, c.a), c.a);
}`

/** lê os quadros gravados: x, y e altura de cada ponto */
function lerQuadros(img: HTMLImageElement) {
  const c = document.createElement('canvas')
  c.width = L
  c.height = A * Q
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0)
  const px = g.getImageData(0, 0, L, A * Q).data
  const v = new Float32Array(L * A * Q * 4)
  for (let i = 0; i < v.length; i += 4) {
    v[i] = (px[i] / 127 - 1) * faixa[0]
    v[i + 1] = (px[i + 1] / 127 - 1) * faixa[1]
    v[i + 2] = (px[i + 2] / 254) * faixa[2]
  }
  return v
}

/** posição do pano entre dois quadros (Catmull-Rom, para não haver tranco) */
function entre(quadros: Float32Array, p: number, saida: Float32Array) {
  const n = saida.length
  const x = p * (Q - 1)
  const i = Math.min(Q - 2, Math.floor(x))
  const t = x - i
  const de = [i - 1, i, i + 1, i + 2].map((k) => Math.min(Q - 1, Math.max(0, k)) * n)
  const w = [((2 - t) * t - 1) * t, (3 * t - 5) * t * t + 2, ((4 - 3 * t) * t + 1) * t, (t - 1) * t * t].map((k) => k / 2)
  for (let k = 0; k < n; k++) saida[k] = quadros[de[0] + k] * w[0] + quadros[de[1] + k] * w[1] + quadros[de[2] + k] * w[2] + quadros[de[3] + k] * w[3]
}

/** ease-in-out com chegada mais longa: o pano se acomoda, não para de repente */
const suave = (t: number) => {
  const u = 1 - (1 - t) ** 1.2
  return u * u * (3 - 2 * u)
}

/**
 * O pano. Fica franzido, já desenhado, até `alisar` ser verdadeiro.
 * `aoAbrir` avisa quando ele começa a se mover: moldura e textos seguem esse relógio.
 */
export function Cetim({ alisar, aoAbrir }: { alisar: boolean; aoAbrir: () => void }) {
  const caixa = useRef<HTMLDivElement>(null)
  const foto = useRef<HTMLImageElement>(null)
  const liberado = useRef(false)
  const iniciar = useRef<(() => void) | null>(null)

  useEffect(() => {
    const el = caixa.current!
    const img = foto.current!
    let vivo = true
    let raf = 0
    let malha: ReturnType<typeof criarMalha> = null
    const c = document.createElement('canvas')
    c.className = 'cg-pano__malha'
    const relevo = new Image()
    relevo.src = amassado

    /** guarda o começo da animação; se a cortina já saiu, começa na hora */
    const aguardar = (f: () => void) => {
      iniciar.current = f
      if (liberado.current) f()
    }
    const soFoto = () => {
      // sem WebGL ou com movimento reduzido: o pano já aparece liso
      c.remove()
      el.classList.add('is-pronto')
      aguardar(aoAbrir)
    }
    const comecar = () => {
      if (!vivo) return
      if (semMovimento()) return soFoto()
      el.append(c)
      malha = criarMalha(c, img, VS, FS, 128, 184)
      if (!malha) return soFoto()

      const quadros = lerQuadros(relevo)
      const agora = new Float32Array(L * A * 4)
      const desenhar = (p: number) => {
        entre(quadros, p, agora)
        malha!.limpar()
        malha!.dados(agora, L, A)
        const u_escala = franzido + (1 - franzido) * p
        malha!.desenhar({ u_escala, u_passe: 0 })
        malha!.desenhar({ u_escala, u_passe: 1 }, true)
        el.classList.add('is-franzido')
      }
      let inicio = 0
      let avisou = false
      const quadro = (ms: number) => {
        inicio ||= ms
        const t = (ms - inicio) / 1000 - ESPERA
        desenhar(suave(Math.min(1, Math.max(0, t / ALISAR))))
        if (t >= 0 && !avisou) {
          avisou = true
          aoAbrir()
        }
        if (t < ALISAR) raf = requestAnimationFrame(quadro)
        else {
          // liso: a foto assume e o WebGL é liberado
          el.classList.add('is-pronto')
          c.addEventListener('transitionend', () => {
            malha?.destruir()
            malha = null
            c.remove()
          }, { once: true })
          c.classList.add('is-saindo')
        }
      }
      desenhar(0)
      aguardar(() => {
        raf = requestAnimationFrame(quadro)
      })
    }
    void Promise.all([img.decode(), relevo.decode()]).then(comecar, () => vivo && soFoto())
    return () => {
      vivo = false
      iniciar.current = null
      cancelAnimationFrame(raf)
      malha?.destruir()
      c.remove()
      el.classList.remove('is-pronto', 'is-franzido')
    }
  }, [aoAbrir])

  useEffect(() => {
    liberado.current = alisar
    if (alisar) iniciar.current?.()
  }, [alisar])

  return (
    <div className="cg-pano" ref={caixa}>
      <img ref={foto} src={cetim} alt="" width={1248} height={1807} />
    </div>
  )
}
