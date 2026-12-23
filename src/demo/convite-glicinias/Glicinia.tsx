import { useEffect, useRef } from 'react'
import { criarMalha, semMovimento } from './gl'

/**
 * Brisa: a foto fica presa em cima e cada cacho oscila no seu ritmo, porque a
 * fase muda ao longo da largura. Quase imperceptível de propósito (u_forca).
 * u_fora empurra a foto um pouco para fora da tela: o balanço nunca mostra o corte dela.
 */
const VS = `
in vec2 a_uv; out vec2 v_uv;
uniform float u_t, u_fase, u_forca, u_prop, u_fora;
void main() {
  v_uv = a_uv;
  float solto = pow(a_uv.y, 1.5);
  float f = u_fase + a_uv.x * 5.0;
  float lento = sin(u_t * 0.62 + f) * 0.62 + sin(u_t * 1.07 + f * 1.7 + a_uv.y * 1.6) * 0.3;
  float rajada = 0.65 + 0.35 * sin(u_t * 0.21 + u_fase);
  vec2 d = vec2(lento * rajada * solto * u_forca, 0.0);
  d.y = -abs(d.x) * 0.12 + sin(u_t * 0.8 + f) * solto * u_forca * 0.08;
  vec2 p = a_uv + vec2(d.x * u_prop + u_fora, d.y);
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`
const FS = `
in vec2 v_uv; out vec4 cor;
uniform sampler2D u_img;
uniform float u_prop;
void main() {
  vec4 c = texture(u_img, v_uv);
  float s = textureLod(u_img, v_uv - vec2(0.006 * u_prop, 0.011), 4.0).a * 0.3;
  cor = c + vec4(vec3(0.11, 0.12, 0.055) * s, s) * (1.0 - c.a);
}`

export function Glicinia({ src, lado, largura, altura, fase, viva }: { src: string; lado: 'esquerda' | 'direita'; largura: number; altura: number; fase: number; viva: boolean }) {
  const caixa = useRef<HTMLDivElement>(null)
  const foto = useRef<HTMLImageElement>(null)

  useEffect(() => {
    // atrás da cortina fechada a brisa fica parada, para não gastar o aparelho à toa
    if (!viva || semMovimento()) return
    const c = document.createElement('canvas')
    const alvo = caixa.current!
    c.className = 'cg-flor__viva'
    let raf = 0
    let vivo = true
    const img = foto.current!
    let malha: ReturnType<typeof criarMalha> = null
    void img.decode().then(() => {
      if (!vivo) return
      alvo.append(c)
      malha = criarMalha(c, img, VS, FS, 20, 40)
      if (!malha) return c.remove()
      const quadro = (ms: number) => {
        raf = requestAnimationFrame(quadro)
        // fora da tela não gasta bateria
        if (alvo.getBoundingClientRect().bottom < 0) return
        malha!.limpar()
        malha!.desenhar({ u_t: ms / 1000, u_fase: fase, u_forca: 0.0085, u_prop: altura / largura, u_fora: lado === 'esquerda' ? -0.024 : 0.024 })
        alvo.classList.add('is-viva')
      }
      raf = requestAnimationFrame(quadro)
    })
    return () => {
      vivo = false
      cancelAnimationFrame(raf)
      malha?.destruir()
      c.remove()
      alvo.classList.remove('is-viva')
    }
  }, [altura, fase, lado, largura, viva])

  return (
    <div ref={caixa} className={`cg-flor cg-flor--${lado}`} aria-hidden="true">
      <img ref={foto} src={src} alt="" width={largura} height={altura} />
    </div>
  )
}
