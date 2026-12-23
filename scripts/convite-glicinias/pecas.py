"""
Prepara a moldura da capa do convite das glicínias a partir do cetim (assets/cetim.webp).

    python3 scripts/convite-glicinias/pecas.py

Retângulo em fio dourado torcido, deslocado pela luz do cetim para acompanhar as dobras
(moldura.webp), e o caminho usado para revelá-lo (moldura.ts).
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

DEST = Path(__file__).resolve().parents[2] / 'src/demo/convite-glicinias'
ASSETS = DEST / 'assets'


def save(im, name, q=84):
    im.save(ASSETS / f'{name}.webp', quality=q, method=6)
    print(name, im.size, (ASSETS / f'{name}.webp').stat().st_size // 1024, 'KB')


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
