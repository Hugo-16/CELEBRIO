import { Shader, type Texture } from 'pixi.js'

/**
 * Sombreamento do tecido na GPU.
 *
 * A foto do tecido é plana (sem dobras). As dobras vêm daqui: cada metade da
 * cortina tem N dobras fixas no pano (a posição acompanha o tecido) e a
 * profundidade delas cresce quando o pano franze (atributo "gather"). A luz
 * vem do alto à esquerda; os vales ficam na sombra e as cristas ganham o
 * brilho do tecido. A onda do dedo (z) entra como um desvio da normal.
 *
 * Cor: 'original' usa a foto como está; uma cor escolhida substitui a cor da
 * foto, mantendo a variação de luz da trama (a textura continua visível).
 */

const vertex = `in vec2 aPosition;
in vec2 aUV;
in vec4 aShade;
out vec2 vUV;
out vec4 vShade;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main(void) {
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
  vShade = aShade;
}`

const fragment = `in vec2 vUV;
in vec4 vShade;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uColor;
uniform vec3 uFabricColor;
uniform float uMeanLum;
uniform float uFolds;
uniform float uFoldDepth;
uniform float uSheen;
uniform float uLight;
uniform float uGain;
uniform vec2 uTexRepeat;
uniform float uPhase;
uniform float uInner;

void main(void) {
  float gather = max(vShade.x, 0.6);
  float ph = vUV.x * uFolds * 6.2831853 + uPhase;
  // perfil da dobra: não é um seno perfeito (dobras de pano são irregulares)
  float irr = 1.0 + 0.28 * sin(ph * 0.37 + 1.3 + uPhase);
  float h = (sin(ph) + 0.18 * sin(2.0 * ph + 0.7)) * irr;
  float dh = (cos(ph) + 0.36 * cos(2.0 * ph + 0.7)) * irr;
  // mais franzido = dobras mais fundas e mais fechadas na tela
  float amp = uFoldDepth * (0.75 + 0.25 * clamp(gather - 1.0, 0.0, 2.0));
  float slope = amp * dh * 1.05 * clamp(gather, 0.8, 1.9);
  vec3 n = normalize(vec3(-slope + vShade.y, vShade.z, 1.0));
  vec3 L = normalize(vec3(-0.42, -0.5, 0.76));
  float diff = max(dot(n, L), 0.0);
  float flat0 = 0.76;
  // vales na sombra (oclusão)
  float h01 = clamp(h * 0.4 + 0.5, 0.0, 1.0);
  float ao = mix(1.0 - 0.7 * min(amp, 1.2), 1.0, smoothstep(0.0, 1.0, h01));

  vec3 tex = texture(uTexture, vUV * uTexRepeat).rgb;
  // a trama da foto entra como variação de luz sobre a cor (original = cor média da foto)
  float l = dot(tex, vec3(0.299, 0.587, 0.114)) / max(uMeanLum, 0.01);
  vec3 alb = uFabricColor * mix(1.0, l, 0.5);
  float lightK = (0.3 + 0.95 * diff) / (0.3 + 0.95 * flat0);
  vec3 col = alb * lightK * ao * uLight * uGain;
  // brilho aveludado: as faces que viram para a luz ganham um véu claro da própria cor
  float sheen = pow(clamp(1.0 - n.z, 0.0, 1.0), 1.4) * smoothstep(-0.2, 0.6, dot(n.xy, L.xy) * 3.0);
  vec3 sheenCol = mix(alb * uGain, vec3(1.0), 0.22) * 1.35;
  col += sheenCol * min(sheen, 0.35) * uSheen * 1.3 * ao;
  // reflexo suave na crista (cetim/seda; o veludo usa pouco)
  vec3 R = reflect(-L, n);
  col += vec3(1.0, 0.97, 0.92) * pow(max(R.z, 0.0), 28.0) * 0.05 * uSheen;
  // bainha e borda da frente um pouco mais escuras (espessura do tecido)
  float edgeDist = uInner > 0.5 ? 1.0 - vUV.x : vUV.x;
  col *= mix(0.62, 1.0, smoothstep(0.0, 0.018, edgeDist));
  col *= mix(0.7, 1.0, smoothstep(0.0, 0.012, 1.0 - vUV.y));
  // sombra das argolas logo abaixo do varão
  col *= mix(0.72, 1.0, smoothstep(0.0, 0.02, vUV.y));
  float a = uColor.a * smoothstep(0.0, 0.003, edgeDist);
  finalColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`

export function createFabricShader(texture: Texture) {
  return Shader.from({
    gl: { vertex, fragment, name: 'fabric-curtain' },
    resources: {
      uTexture: texture.source,
      fabric: {
        uFabricColor: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' },
        uMeanLum: { value: 0.1, type: 'f32' },
        uFolds: { value: 9, type: 'f32' },
        uFoldDepth: { value: 0.85, type: 'f32' },
        uSheen: { value: 0.7, type: 'f32' },
        uLight: { value: 1, type: 'f32' },
        uGain: { value: 1, type: 'f32' },
        uTexRepeat: { value: new Float32Array([1, 1]), type: 'vec2<f32>' },
        uPhase: { value: 0, type: 'f32' },
        uInner: { value: 1, type: 'f32' },
      },
    },
  })
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** sRGB (0 a 1) → linear aproximado, para casar a cor escolhida com a foto */
export function luminance([r, g, b]: [number, number, number]) {
  return 0.299 * r + 0.587 * g + 0.114 * b
}
