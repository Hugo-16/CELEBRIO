"""
Prepara as peças da capa do convite das glicínias a partir dos originais.

    python3 scripts/convite-glicinias/pecas.py <pasta dos originais> <pasta com sheet1.png e sheet2.png>

- glicínias de cima: desfoque leve só na borda de fora (profundidade) e folga para o balanço e a sombra;
- ramos de baixo: montados com ramos e folhas das MESMAS artes da cortina de abertura;
- moldura: retângulo em fio dourado torcido, deslocado pela luz do cetim para acompanhar as
  dobras (moldura.webp), e o caminho usado para revelá-lo (moldura.ts).
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ORIG, SHEETS = Path(sys.argv[1]), Path(sys.argv[2])
DEST = Path(__file__).resolve().parents[2] / 'src/demo/convite-glicinias'
ASSETS = DEST / 'assets'


def blur(im, r):
    """desfoque com alfa pré-multiplicado (sem halo escuro)"""
    return im.convert('RGBa').filter(ImageFilter.GaussianBlur(r)).convert('RGBA')


def clean(im):
    im.putalpha(im.getchannel('A').point(lambda v: 0 if v < 4 else v))
    return im


def save(im, name, q=84):
    im.save(ASSETS / f'{name}.webp', quality=q, method=6)
    print(name, im.size, (ASSETS / f'{name}.webp').stat().st_size // 1024, 'KB')


# ── glicínias de cima ────────────────────────────────────────────────
def top_flower(name, box, side):
    im = clean(Image.open(ORIG / f'{name}.png').convert('RGBA').crop(box))
    w, h = im.size
    ramp = np.linspace(0, 1, w)
    if side == 'esquerda':
        ramp = ramp[::-1]
    # 0 até 62% da largura, depois sobe até a borda da tela
    m = np.clip((ramp - 0.62) / 0.38, 0, 1) ** 1.4
    mask = Image.fromarray(np.tile((m * 255).astype('uint8'), (h, 1)))
    im = Image.composite(blur(im, 4), im, mask)
    # folga do lado de dentro e embaixo
    px, py = round(w * 0.1), round(h * 0.05)
    out = Image.new('RGBA', (w + px, h + py))
    out.paste(im, (0 if side == 'esquerda' else px, 0))
    save(out, name)


top_flower('glicinia-direita', (836, 0, 1512, 1025), 'direita')
top_flower('glicinia-esquerda', (0, 0, 512, 1530), 'esquerda')

# ── ramos de baixo ───────────────────────────────────────────────────
S1 = Image.open(SHEETS / 'sheet1.png').convert('RGBA')
S2 = Image.open(SHEETS / 'sheet2.png').convert('RGBA')
K = 2048 / 1600


def cut(sheet, poly):
    """recorta um polígono (medido na folha reduzida a 1600 px)"""
    pts = [(x * K, y * K) for x, y in poly]
    m = Image.new('L', sheet.size, 0)
    ImageDraw.Draw(m).polygon(pts, fill=255)
    out = sheet.copy()
    a = np.minimum(np.asarray(sheet.getchannel('A')), np.asarray(m))
    out.putalpha(Image.fromarray(a))
    return clean(out.crop(out.getbbox()))


# folhas: a ponta de onde o raminho nasce vai anotada em fração do recorte
LEAF_A = (cut(S2, [(404, 300), (404, 205), (480, 180), (615, 180), (615, 300), (545, 292), (480, 300), (430, 312)]), (0.0, 1.0))
LEAF_B = (cut(S2, [(1165, 268), (1165, 190), (1365, 190), (1365, 290), (1290, 292), (1225, 292), (1190, 292)]), (0.02, 0.95))
LEAF_C = (cut(S1, [(800, 270), (945, 270), (945, 330), (900, 345), (800, 345)]), (1.0, 0.95))
RACEME_BUDS = (cut(S2, [(1330, 345), (1560, 345), (1560, 1180), (1330, 1180)]), (0.5, 0.0))
RACEME_LONG = (cut(S2, [(45, 330), (270, 330), (270, 1520), (45, 1520)]), (0.5, 0.0))
RACEME_SHORT = (cut(S2, [(560, 340), (795, 340), (795, 845), (560, 845)]), (0.5, 0.0))


def place(canvas, piece, at, scale, angle, soft=0.0, flip=False):
    """coloca a peça com a base em `at`; ângulo em graus, sentido anti-horário"""
    im, (ax, ay) = piece
    if flip:
        im, ax = im.transpose(Image.FLIP_LEFT_RIGHT), 1 - ax
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    r = math.ceil(math.hypot(*im.size)) + 4
    big = Image.new('RGBA', (2 * r, 2 * r))
    big.paste(im, (round(r - ax * im.width), round(r - ay * im.height)))
    big = big.convert('RGBa').rotate(angle, Image.BICUBIC).convert('RGBA')
    if soft:
        big = blur(big, soft)
    layer = Image.new('RGBA', canvas.size)
    layer.paste(big, (round(at[0] - r), round(at[1] - r)))
    canvas.alpha_composite(layer)


# as peças pendem para baixo na arte; o ângulo gira a ponta para dentro da tela
# (os talos nascem fora da tela, no canto de cada arte)
W, H = 760, 700
left = Image.new('RGBA', (W, H))
place(left, LEAF_A, (-45, H - 175), 1.0, 26, 1.2)
place(left, RACEME_BUDS, (-190, H - 30), 0.66, 121)
place(left, LEAF_B, (40, H + 45), 1.15, 14)
save(left, 'ramo-esquerda')

left_front = Image.new('RGBA', (460, 380))
place(left_front, RACEME_SHORT, (-330, 420), 0.95, 104, 5)
save(left_front, 'ramo-esquerda-perto', 70)

right = Image.new('RGBA', (W, H))
place(right, LEAF_B, (W + 40, H - 330), 1.0, -34, 1.2, flip=True)
place(right, RACEME_LONG, (W + 330, H - 90), 0.56, -116)
place(right, LEAF_A, (W + 10, H + 20), 1.05, -12, flip=True)
save(right, 'ramo-direita')

right_front = Image.new('RGBA', (460, 460))
place(right_front, LEAF_A, (500, 500), 1.25, -36, 5, flip=True)
save(right_front, 'ramo-direita-perto', 70)

# ── moldura ──────────────────────────────────────────────────────────
satin = Image.open(ASSETS / 'cetim.webp').convert('RGB')
CW, CH = satin.size
lum = np.asarray(satin.convert('L').filter(ImageFilter.GaussianBlur(9))).astype('float32') / 255
wide = np.asarray(satin.convert('L').filter(ImageFilter.GaussianBlur(70))).astype('float32') / 255
relief = lum - wide  # claro = dobra alta


def half(inset):
    """metade direita do contorno, do meio do alto até o meio da base"""
    l, r, top, bot, rad = 176 + inset, 1072 - inset, 262 + inset, 1492 - inset, 30 - inset * 0.5
    cx = (l + r) / 2
    corner = np.linspace(0, math.pi / 2, 14)
    pts = [(x, top) for x in np.linspace(cx, r - rad, 60)]
    pts += [(r - rad + rad * math.sin(a), top + rad - rad * math.cos(a)) for a in corner[1:]]
    pts += [(r, y) for y in np.linspace(top + rad, bot - rad, 150)[1:]]
    pts += [(r - rad + rad * math.cos(a), bot - rad + rad * math.sin(a)) for a in corner[1:]]
    pts += [(x, bot) for x in np.linspace(r - rad, cx, 60)[1:]]
    return pts, cx


def bent(loop):
    """a linha sobe com a dobra: desloca contra a luz (que vem do alto, à esquerda)"""
    p = np.array(loop)
    h = np.array([relief[min(CH - 1, int(y)), min(CW - 1, int(x))] for x, y in loop])
    k = np.hanning(27)
    h = np.convolve(np.pad(h, 13, mode='wrap'), k / k.sum(), mode='valid')
    p[:, 0] -= h * 23
    p[:, 1] -= h * 32
    return p


def path(p):
    p = np.vstack([p[::4], p[-1:]])
    d = f'M{p[0][0]:.1f} {p[0][1]:.1f}'
    # Catmull-Rom em curvas de Bézier
    q = np.vstack([p[:1], p, p[-1:]])
    for i in range(1, len(q) - 2):
        a, b = q[i] + (q[i + 1] - q[i - 1]) / 6, q[i + 1] - (q[i + 2] - q[i]) / 6
        d += f'C{a[0]:.1f} {a[1]:.1f} {b[0]:.1f} {b[1]:.1f} {q[i + 1][0]:.1f} {q[i + 1][1]:.1f}'
    return d


def outline(inset):
    """contorno fechado: desce pela direita e volta pela esquerda"""
    pts, cx = half(inset)
    mirror = [(2 * cx - x, y) for x, y in pts]
    return bent(pts[:-1] + mirror[:0:-1]), len(pts) - 1


SS = 2  # desenha no dobro e reduz


def cord(canvas, loop, width, pitch):
    """fio metálico torcido: pontos curtos e inclinados, um encostado no outro"""
    p = np.vstack([loop, loop[:1]]) * SS
    seg = np.hypot(*np.diff(p, axis=0).T)
    at = np.concatenate([[0], np.cumsum(seg)])
    n = round(at[-1] / (pitch * SS))
    s = np.linspace(0, at[-1], n, endpoint=False)
    x, y = np.interp(s, at, p[:, 0]), np.interp(s, at, p[:, 1])
    x2, y2 = np.interp((s + 3) % at[-1], at, p[:, 0]), np.interp((s + 3) % at[-1], at, p[:, 1])
    ang = np.arctan2(y2 - y, x2 - x)
    rnd = np.random.default_rng(5)
    dr = ImageDraw.Draw(canvas)
    dark, mid, light = np.array([104, 75, 41]), np.array([176, 139, 89]), np.array([243, 222, 182])
    for i in range(n):
        # o ponto atravessa o fio em diagonal; a luz vem do alto, à esquerda
        a = ang[i] + 0.62
        ux, uy = math.cos(a), math.sin(a)
        nx, ny = -math.sin(ang[i]), math.cos(ang[i])
        half_len = width * SS * 0.5 / math.sin(0.62)
        # o fio atravessa sombras e brilhos do pano junto com ele
        L = lum[min(CH - 1, int(y[i] / SS)), min(CW - 1, int(x[i] / SS))]
        tone = 0.5 + (L - 0.8) * 1.3 + rnd.normal(0, 0.06)
        w = max(1, round(pitch * SS * 1.05))
        ends = [(x[i] - ux * half_len, y[i] - uy * half_len), (x[i] + ux * half_len, y[i] + uy * half_len)]
        dr.line(ends, fill=tuple(dark) + (255,), width=w + 1)
        for k in range(5):
            t0, t1 = -0.8 + k * 0.32, -0.8 + (k + 1) * 0.32
            across = (t0 + t1) / 2
            lit = -(nx * -0.55 + ny * -0.835) * across  # lado virado para a luz
            v = np.clip(tone + -lit * 0.45 + 0.5 * math.exp(-((across - 0.0) ** 2) * 9) - 0.12, 0, 1)
            c = dark + (mid - dark) * v * 2 if v < 0.5 else mid + (light - mid) * (v * 2 - 1)
            dr.line([(x[i] + ux * half_len * t0, y[i] + uy * half_len * t0), (x[i] + ux * half_len * t1, y[i] + uy * half_len * t1)],
                    fill=tuple(int(q) for q in c) + (255,), width=max(1, w - 1))


gold = Image.new('RGBA', (CW * SS, CH * SS))
main, n = outline(0)
inner, _ = outline(19)
cord(gold, main, 5.4, 2.5)
cord(gold, inner, 2.3, 2.5)
gold = gold.convert('RGBa').resize((CW, CH), Image.LANCZOS).convert('RGBA')
# sombra de contato no pano
alpha = gold.getchannel('A')
frame = Image.new('RGBA', (CW, CH))
for dx, dy, soft, force in ((2, 4, 3.5, 0.55), (1, 2, 1.0, 0.45)):
    sh = Image.new('RGBA', (CW, CH), (74, 48, 24, 0))
    a = Image.new('L', (CW, CH))
    a.paste(alpha.filter(ImageFilter.GaussianBlur(soft)).point(lambda v: int(v * force)), (dx, dy))
    sh.putalpha(a)
    frame.alpha_composite(sh)
frame.alpha_composite(gold)
save(frame, 'moldura', 86)

# a máscara segue o meio entre os dois fios, metade para cada lado; as
# metades se cruzam por um ponto nas pontas, para não aparecer emenda
mid, n = outline(9)
b = np.vstack([mid[n - 1 :], mid[:2]])[::-1]
lines = ['/** Gerado por scripts/convite-glicinias/pecas.py: caminho que revela a moldura (cetim de 1248 × 1807). */']
lines.append(f"export const MOLDURA = [\n  '{path(b)}',\n  '{path(mid[: n + 1])}',\n]")
(DEST / 'moldura.ts').write_text('\n'.join(lines) + '\n')
