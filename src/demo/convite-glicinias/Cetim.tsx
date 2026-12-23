import { useEffect, useRef } from 'react'
import cetim from './assets/cetim.webp'
import { criarMalha, semMovimento } from './gl'

/** duração da abertura do pano, em segundos (o CSS usa o mesmo tempo em --cg-t) */
const ABRIR = 4.6
/** pausa com o pano ainda dobrado */
const ESPERA = 0.5
/** folga do canvas em volta do pano (fração da largura), para sombra e perspectiva */
const FOLGA = 0.16
const PROP = 1807 / 1248

/**
 * O pano começa dobrado em dois, com as bordas encontrando no centro. Cada
 * dobra corre do centro para fora: o que passa dela enrola num cilindro macio
 * e volta por cima, mostrando o avesso. Com u_p = 1 a malha é a foto, sem
 * nenhuma alteração, e por isso a troca pela <img> não aparece.
 */
const VS = `
in vec2 a_uv;
out vec2 v_uv; out float v_volta; out float v_z; out float v_mexe; out float v_lado;
uniform float u_p, u_passe;
const float PI = 3.14159265;
const float PROP = ${PROP.toFixed(5)};
void main() {
  // as sombras usam o pano um pouco maior, para terminarem num esfumado
  bool sombra = u_passe < 0.5 || (u_passe > 1.5 && u_passe < 2.5);
  v_uv = sombra ? (a_uv - 0.5) * 1.12 + 0.5 : a_uv;
  float lado = a_uv.x < 0.5 ? -1.0 : 1.0;
  v_lado = lado;
  float d = abs(v_uv.x - 0.5);
  float y = (v_uv.y - 0.5) * PROP;

  // cada ponta sai no seu tempo: a esquerda começa por cima, a direita por baixo
  float atraso = 0.5 + 0.5 * sin(lado * a_uv.y * 2.2 + (lado > 0.0 ? 2.4 : -0.4)) * 0.8 + (lado > 0.0 ? 0.12 : 0.0);
  float p = clamp(u_p * 1.4 - atraso * 0.4, 0.0, 1.0);
  p = 0.5 - 0.5 * cos(p * PI);
  float mexe = sin(p * PI);
  v_mexe = mexe;

  float r = mix(0.03, 0.018, p) + 0.045 * mexe;
  float f0 = 0.25 - PI * 0.03 * 0.5 - 0.004;
  // dobrado, o vinco não é reto: tem o caimento do tecido
  f0 += 0.007 * sin(a_uv.y * 8.0 + lado * 2.0) + 0.0035 * sin(a_uv.y * 19.0 - lado);
  float f = mix(f0, 0.5 + PI * 0.018 + 0.06, p) + mexe * 0.016 * sin(a_uv.y * 7.0 + lado * 1.3 + u_p * 3.0);

  float x = d, z = 0.0, volta = 0.0;
  if (d > f) {
    float a = (d - f) / r;
    if (a < PI) { x = f + r * sin(a); z = r * (1.0 - cos(a)); volta = a / PI; }
    else { x = f - (d - f - PI * r); z = 2.0 * r; volta = 1.0; }
    // ondas largas do tecido enquanto anda
    float solta = min(1.0, (d - f) * 5.0) * mexe;
    z += solta * 0.022 * (1.0 + sin(a_uv.y * 11.0 - u_p * 7.0 + d * 9.0 * lado));
    x += solta * 0.01 * sin(a_uv.y * 9.0 + u_p * 5.0);
    y += solta * 0.008 * sin(d * 16.0 + u_p * 4.0);
  }
  v_volta = volta; v_z = z;

  vec2 q = vec2(x * lado, y) * (1.0 + z * 0.32);
  if (u_passe < 0.5) q += vec2(0.006, 0.02);                    // sombra no fundo
  else if (u_passe > 1.5 && u_passe < 2.5) q += vec2(-lado * (0.006 + z * 0.12), 0.006 + z * 0.1); // sombra da dobra no pano
  float largura = 1.0 + 2.0 * ${FOLGA.toFixed(3)};
  float alt = PROP + 2.0 * ${FOLGA.toFixed(3)};
  gl_Position = vec4(q.x / largura * 2.0, -q.y / alt * 2.0, 0.0, 1.0);
}`
const FS = `
in vec2 v_uv; in float v_volta; in float v_z; in float v_mexe; in float v_lado;
out vec4 cor;
uniform sampler2D u_img;
uniform float u_passe;
const float PI = 3.14159265;
void main() {
  vec2 b = min(v_uv, 1.0 - v_uv);
  float borda = smoothstep(-0.055, 0.03, b.x) * smoothstep(-0.055, 0.02, b.y);
  float rolando = sin(v_volta * PI);
  if (u_passe < 0.5) {
    float s = textureLod(u_img, v_uv, 5.0).a * 0.46 * borda * (1.0 - rolando);
    cor = vec4(vec3(0.11, 0.12, 0.055) * s, s);
    return;
  }
  // a metade de baixo do rolo pertence ao pano aberto; a de cima, à dobra
  bool dobra = v_volta > 0.45;
  if (dobra == (u_passe < 1.5)) discard;
  if (u_passe > 1.5 && u_passe < 2.5) {
    float s = textureLod(u_img, v_uv, 5.0).a * 0.38 * borda * smoothstep(0.55, 1.0, v_volta);
    cor = vec4(vec3(0.2, 0.14, 0.08) * s, s);
    return;
  }
  vec4 c = texture(u_img, v_uv);
  // luz vinda do alto, à esquerda, correndo pelo rolo
  float a = v_volta * PI;
  float rolo = sin(a);
  float luz = 1.0 + rolo * (v_lado < 0.0 ? 0.1 : -0.16);
  float brilho = pow(max(0.0, sin(a * 0.9 + (v_lado < 0.0 ? 0.35 : -0.25))), 10.0) * 0.16 * smoothstep(0.0, 0.25, rolo);
  // avesso do cetim: mais fosco, com as dobras macias do caimento
  float avesso = smoothstep(0.45, 0.75, v_volta);
  vec3 fosco = vec3(0.80, 0.745, 0.675) * c.a;
  float queda = sin(v_uv.x * 44.0 + sin(v_uv.y * 5.0) * 1.8) * 0.5 + sin(v_uv.x * 23.0 - v_uv.y * 6.0) * 0.5;
  vec3 k = mix(c.rgb, mix(c.rgb, fosco, 0.42) * (0.95 + queda * 0.035), avesso);
  cor = vec4(min(k * luz + brilho * c.a, vec3(c.a)), c.a);
}`

/** O pano. `aoAbrir` avisa quando ele começa a se mover: moldura e textos seguem esse relógio. */
export function Cetim({ aoAbrir }: { aoAbrir: () => void }) {
  const caixa = useRef<HTMLDivElement>(null)
  const foto = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const el = caixa.current!
    const img = foto.current!
    let vivo = true
    let raf = 0
    let malha: ReturnType<typeof criarMalha> = null
    const c = document.createElement('canvas')
    c.className = 'cg-pano__malha'

    void img.decode().then(() => {
      if (!vivo) return
      const parado = semMovimento()
      if (!parado) {
        el.append(c)
        // de dentro para fora: a parte dobrada é pintada por cima
        malha = criarMalha(c, img, VS, FS, 120, 56, (i) => Math.abs(i + 0.5 - 60))
      }
      if (!malha) {
        // sem WebGL ou com movimento reduzido: o pano só esmaece
        c.remove()
        el.classList.add('is-pronto')
        return aoAbrir()
      }
      let inicio = 0
      let avisou = false
      const quadro = (ms: number) => {
        inicio ||= ms
        const t = (ms - inicio) / 1000 - ESPERA
        const p = Math.min(1, Math.max(0, t / ABRIR))
        malha!.limpar()
        for (let passe = 0; passe < 4; passe++) malha!.desenhar({ u_p: p, u_passe: passe })
        el.classList.add('is-dobrado')
        if (t >= 0 && !avisou) {
          avisou = true
          aoAbrir()
        }
        if (p < 1) raf = requestAnimationFrame(quadro)
        else {
          // aberto: a foto assume e o WebGL é liberado
          el.classList.add('is-pronto')
          c.addEventListener('transitionend', () => {
            malha?.destruir()
            malha = null
            c.remove()
          }, { once: true })
          c.classList.add('is-saindo')
        }
      }
      raf = requestAnimationFrame(quadro)
    })
    return () => {
      vivo = false
      cancelAnimationFrame(raf)
      malha?.destruir()
      c.remove()
      el.classList.remove('is-pronto', 'is-dobrado')
    }
  }, [aoAbrir])

  return (
    <div className="cg-pano" ref={caixa}>
      <img ref={foto} src={cetim} alt="" width={1248} height={1807} />
    </div>
  )
}
