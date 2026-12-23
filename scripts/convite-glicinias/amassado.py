"""
Simula o cetim franzido sendo alisado e grava o movimento para a capa.

    python3 scripts/convite-glicinias/amassado.py

Um pano (malha de fios que não esticam, com resistência à dobra, deitado numa mesa) é franzido
aos poucos, com mais tecido juntado em alguns pontos, e depois solto até ficar plano. As rugas
nascem do próprio pano: quando ele recupera o tamanho, elas se juntam, amaciam e somem.

Saída, em src/demo/convite-glicinias/:
- assets/amassado.webp: um quadro por faixa; R, G, B = desvio em x, y e altura;
- amassado.ts: medidas para ler o arquivo. O último quadro é o pano plano, sem desvio.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

DEST = Path(__file__).resolve().parents[2] / 'src/demo/convite-glicinias'
PROP = 1807 / 1248
NX, NY = 97, 141  # malha da simulação
PULA = 2  # a gravação guarda um a cada dois nós
QUADROS = 20
PESO = 0.00004
SEMENTE_RUGA = 3  # largura do relevo de partida, em nós
FRANZIDO = 0.81  # tamanho do pano franzido em relação ao aberto


def suave(a, sigma, eixos):
    r = int(sigma * 3 + 1)
    k = np.exp(-(np.arange(-r, r + 1) ** 2) / (2 * sigma * sigma))
    k /= k.sum()
    for e in eixos:
        b = np.moveaxis(a, e, 0)
        b = np.concatenate([np.repeat(b[:1], r, 0), b, np.repeat(b[-1:], r, 0)])
        n = len(b) - 2 * r
        a = np.moveaxis(sum(k[q] * b[q : q + n] for q in range(2 * r + 1)), 0, e)
    return a


rng = np.random.default_rng(16)
h = 1 / (NX - 1)
X = np.stack(np.meshgrid(np.linspace(-0.5, 0.5, NX), np.linspace(-0.5, 0.5, NY) * PROP), -1)
hy = X[1, 0, 1] - X[0, 0, 1]


def ruido(sigma):
    n = suave(rng.standard_normal((NY, NX)), sigma, (0, 1))
    return (n - n.mean()) / n.std()


# para onde cada ponto é puxado quando franzido: menor no todo e mais apertado em alguns lugares
desvio = np.stack([ruido(13), ruido(13)], -1) * 0.021


def alvo(s):
    k = (1 - s) / (1 - FRANZIDO)
    giro = 0.035 * k
    p = X * s
    return p @ np.array([[np.cos(giro), np.sin(giro)], [-np.sin(giro), np.cos(giro)]]) + desvio * k


def pares(di, dj, rigidez, so_empurra=False):
    """ligações entre (y, x) e (y+dj, x+di), em grupos que não dividem nós"""
    j, i = np.mgrid[max(0, -dj) : NY - max(0, dj), max(0, -di) : NX - max(0, di)]
    grupo = (i // abs(di)) % 2 if di else (j // abs(dj)) % 2
    comprimento = np.hypot(di * h, dj * hy)
    for g in (0, 1):
        m = grupo == g
        a = (j[m] * NX + i[m]).ravel()
        yield a, a + dj * NX + di, comprimento, rigidez, so_empurra


LIGACOES = [
    *pares(1, 0, 1.0), *pares(0, 1, 1.0),
    *pares(1, 1, 0.45), *pares(-1, 1, 0.45),
    *pares(2, 0, 0.30, True), *pares(0, 2, 0.30, True),
    *pares(5, 0, 0.03, True), *pares(0, 5, 0.03, True),
    *pares(4, 4, 0.03, True), *pares(-4, 4, 0.03, True),
    *pares(5, 2, 0.026, True), *pares(-5, 2, 0.026, True),
    *pares(2, 5, 0.026, True), *pares(-2, 5, 0.026, True),
]

# relevo miúdo de partida: é dele que as rugas nascem quando o pano encolhe
P = np.concatenate([X, (np.abs(ruido(SEMENTE_RUGA)) * 0.006)[..., None]], -1).reshape(-1, 3)
V = np.zeros_like(P)


def passo(s, atrito=0.86, puxa=0.03):
    global P, V
    antes = P.copy()
    V *= atrito
    P = P + V
    P[:, 2] -= PESO
    P[:, :2] += (alvo(s).reshape(-1, 2) - P[:, :2]) * puxa
    for _ in range(5):
        for a, b, L, k, empurra in LIGACOES:
            d = P[b] - P[a]
            n = np.sqrt((d * d).sum(1)) + 1e-9
            c = (n - L) / n * 0.5 * k
            if empurra:
                c = np.minimum(c, 0)
            c = d * c[:, None]
            P[a] += c
            P[b] -= c
        np.maximum(P[:, 2], 0, out=P[:, 2])
    V = P - antes


for q in range(420):
    passo(1 - (1 - FRANZIDO) * min(1, q / 330))
quadros, escalas = [], []
for f in range(QUADROS):
    s = FRANZIDO + (1 - FRANZIDO) * f / (QUADROS - 1)
    for _ in range(1 if f == 0 else 16):
        passo(s)
    G = P.reshape(NY, NX, 3).copy()
    G[..., :2] -= X * s
    quadros.append(G)
    escalas.append(s)
Q = np.array(quadros)
print('altura', Q[0][..., 2].max(), Q[QUADROS // 2][..., 2].max(), Q[-1][..., 2].max())
# o pano não dá trancos: suaviza no tempo e termina exatamente plano
Q = suave(Q, 0.9, (0,))
fim = np.linspace(0, 1, QUADROS)
Q *= (1 - np.clip((fim - 0.42) / 0.58, 0, 1) ** 2 * (3 - 2 * np.clip((fim - 0.42) / 0.58, 0, 1)))[:, None, None, None]
# a leitura (B-spline) amacia um pouco: devolve antes a nitidez das rugas
Q = Q[:, ::PULA, ::PULA]
Q = Q + 0.7 * (Q - suave(Q, 0.75, (1, 2)))
Q[..., 2] = np.maximum(Q[..., 2], 0)

faixa = np.abs(Q).max(axis=(1, 2)).max(axis=0)
faixa[2] = Q[..., 2].max()
B = Q / faixa
B[..., :2] = B[..., :2] * 0.5 + 0.5
B = np.clip(np.round(B * 254), 0, 254).astype(np.uint8)  # 127 = zero exato em x e y
_, H, W, _ = B.shape
Image.fromarray(B.reshape(-1, W, 3)).save(DEST / 'assets/amassado.webp', lossless=True, quality=100, method=6)
(DEST / 'amassado.ts').write_text(
    f"""/** Gerado por scripts/convite-glicinias/amassado.py: como ler assets/amassado.webp. */
export const AMASSADO = {{
  largura: {W},
  altura: {H},
  quadros: {QUADROS},
  /** tamanho do pano no primeiro quadro; no último é 1 */
  franzido: {FRANZIDO},
  /** maior desvio em x, y e altura, em larguras do pano */
  faixa: [{faixa[0]:.5f}, {faixa[1]:.5f}, {faixa[2]:.5f}],
}}
"""
)
print(W, H, faixa, (DEST / 'assets/amassado.webp').stat().st_size // 1024, 'KB')
# prévia rápida do relevo (só com um caminho como argumento)
if len(sys.argv) > 1:
    fila = []
    for f in (0, 5, 9, 13, 16):
        z = Q[f][..., 2]
        gy, gx = np.gradient(z, 2 * hy, 2 * h)
        fila.append(np.clip(0.6 + 0.5 * (gx * 0.55 + gy * 0.8) / np.sqrt(1 + gx**2 + gy**2), 0, 1))
    im = Image.fromarray((np.hstack(fila) * 255).astype(np.uint8))
    im.resize((im.width * 6, im.height * 6), Image.BICUBIC).save(sys.argv[1])
