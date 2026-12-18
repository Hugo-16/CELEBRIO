import { Filter, GlProgram } from 'pixi.js'

/**
 * Tinge só as PÉTALAS das fotos de glicínia, na GPU, depois que a cortina é
 * desenhada. Um pixel é pétala quando é claro e pouco saturado (branco, marfim,
 * cinza claro da sombra); folhas, talos e o miolo amarelo-esverdeado ficam como
 * estão. A cor nova é multiplicada pela luz da própria foto, então as sombras,
 * a translucidez e os brilhos das pétalas continuam lá.
 */

const vertex = `in vec2 aPosition;
out vec2 vTextureCoord;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
void main(void) {
  vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
  position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
  position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
  gl_Position = vec4(position, 0.0, 1.0);
  vTextureCoord = aPosition * (uOutputFrame.zw * uInputSize.zw);
}`

const fragment = `in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec3 uColor;
uniform float uAmount;
void main(void) {
  vec4 c = texture(uTexture, vTextureCoord);
  if (c.a <= 0.0) { finalColor = c; return; }
  vec3 rgb = c.rgb / c.a;
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  float sat = max(rgb.r, max(rgb.g, rgb.b)) - min(rgb.r, min(rgb.g, rgb.b));
  // claro e quase sem cor = pétala (com transição suave nas bordas)
  float petal = smoothstep(0.30, 0.55, lum) * (1.0 - smoothstep(0.09, 0.2, sat));
  // a cor escolhida, iluminada pela luz da foto; o brilho mais forte fica levemente claro
  float shade = clamp(lum / 0.88, 0.0, 1.15);
  vec3 tinted = uColor * shade;
  tinted = mix(tinted, vec3(shade), smoothstep(0.9, 1.05, lum) * 0.35);
  rgb = mix(rgb, tinted, petal * uAmount);
  finalColor = vec4(rgb * c.a, c.a);
}`

export function createPetalTint() {
  const filter = new Filter({
    glProgram: GlProgram.from({ vertex, fragment, name: 'petal-tint' }),
    resources: {
      tint: {
        uColor: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' },
        uAmount: { value: 0, type: 'f32' },
      },
    },
    resolution: 'inherit',
  })
  return {
    filter,
    /** cor em #rrggbb e intensidade (0 = foto original) */
    set(color: string, amount: number) {
      const u = filter.resources.tint.uniforms
      const rgb = hexToRgb(color)
      u.uColor[0] = rgb[0]
      u.uColor[1] = rgb[1]
      u.uColor[2] = rgb[2]
      u.uAmount = amount
    },
  }
}

/** branco puro ou intensidade zero: não precisa do filtro (economiza uma passada) */
export function isNeutral(color: string, amount: number) {
  const [r, g, b] = hexToRgb(color)
  return amount <= 0.001 || (r > 0.98 && g > 0.98 && b > 0.98)
}

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return [1, 1, 1]
  const n = parseInt(m[1], 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
