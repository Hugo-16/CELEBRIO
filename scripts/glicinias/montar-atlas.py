"""
Monta o atlas de texturas da cortina de glicínias (InteractiveFloralCurtain).

Entrada: as duas folhas de ramos com fundo transparente geradas no Higgsfield
(Nano Banana 3, 2048x2048, 6 ramos cada). Ficam fora do repositório, na pasta
do projeto: celebrio/glicinias/fontes/sheet1.png e sheet2.png.

Saída (src/components/floral-curtain/assets/):
  - glicinias-4096.webp   atlas 4096x2048 (celular com tela densa e computador)
  - glicinias-2048.webp   o mesmo em 2048x1024 (aparelhos modestos)
  - glicinias-desfoque.webp  2048x1024 desfocado (camada de fundo)
  - glicinias.json        retângulo de cada ramo, ponto de fixação e densidade de flores
  - jardim.webp           fundo de jardim fora de foco (bokeh), 1200x1200

Uso:  python3 scripts/glicinias/montar-atlas.py <pasta-das-fontes>
Precisa de: numpy, pillow, scipy, scikit-image.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
from skimage.segmentation import watershed

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
OUT = Path(__file__).resolve().parents[2] / 'src/components/floral-curtain/assets'
ATLAS_W, ATLAS_H = 4096, 2048
PAD = 6


def split_sheet(path: Path):
    """Separa os ramos de uma folha: cada um cresce a partir do seu talo no topo."""
    a = np.array(Image.open(path).convert('RGBA'))
    al = a[..., 3] > 16
    ys, _ = np.nonzero(al[:400])
    top = int(ys.min())
    lab, n = ndi.label(al[top:top + 30].any(0))
    anchors = [int(np.mean(np.nonzero(lab == i)[0])) for i in range(1, n + 1)]
    markers = np.zeros(al.shape, np.int32)
    for i, x in enumerate(anchors):
        box = (slice(top, top + 30), slice(max(0, x - 4), x + 5))
        markers[box][al[box]] = i + 1
    seg = watershed(np.zeros(al.shape, np.uint8), markers, mask=al)
    out = []
    for i, ax in enumerate(anchors):
        m = seg == i + 1
        yy, xx = np.nonzero(m)
        y0, y1, x0, x1 = top, yy.max() + 1, xx.min(), xx.max() + 1
        rgba = a[y0:y1, x0:x1].copy()
        rgba[..., 3] = np.where(m[y0:y1, x0:x1], rgba[..., 3], 0)
        out.append((rgba, ax - x0))
    return out


def bleed(rgba: np.ndarray) -> np.ndarray:
    """Espalha a cor das bordas para os pixels transparentes (sem halo escuro no mipmap)."""
    al = rgba[..., 3] > 8
    if al.all():
        return rgba
    _, (iy, ix) = ndi.distance_transform_edt(~al, return_indices=True)
    res = rgba.copy()
    res[..., :3] = rgba[iy, ix, :3]
    return res


def garden_backdrop(w=1200, h=1200, seed=7):
    """
    Jardim fora de foco (como numa foto com abertura grande): folhagem em
    vários verdes, frestas de luz no alto, glicínias distantes desfocadas
    e grão de filme. Tudo desenhado em 1/4 e ampliado.
    """
    rng = np.random.default_rng(seed)
    sw, sh = w // 4, h // 4
    yy, xx = np.mgrid[0:sh, 0:sw].astype(np.float32)
    v = yy / sh
    # gradiente: copa escura em cima, gramado mais claro e quente embaixo
    base = (np.array([22, 38, 26]) * (1 - v)[..., None] + np.array([70, 98, 58]) * v[..., None]).astype(np.float32)

    def blob(cx, cy, rx, ry, tone, a):
        k = np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2) / 2) * a
        return k[..., None], np.array(tone, np.float32)

    # folhagem
    for _ in range(140):
        cx, cy = rng.uniform(0, sw), rng.uniform(0, sh)
        r = rng.uniform(3, 18)
        tone = [[34, 58, 36], [58, 86, 50], [88, 118, 66], [26, 44, 30], [110, 136, 84]][rng.integers(0, 5)]
        k, t = blob(cx, cy, r, r * rng.uniform(0.7, 1.4), tone, rng.uniform(0.3, 0.75))
        base = base * (1 - k) + t * k
    # frestas de céu/luz entre as folhas, no terço de cima
    for _ in range(26):
        cx, cy = rng.uniform(0, sw), rng.uniform(0, sh * 0.4)
        r = rng.uniform(1.5, 6)
        k, t = blob(cx, cy, r, r, [214, 226, 200], rng.uniform(0.35, 0.8))
        base = base * (1 - k) + t * k
    # glicínias distantes: manchas claras e largas no alto (bem fora de foco)
    for _ in range(10):
        cx, cy = rng.uniform(0, sw), rng.uniform(0.05, 0.4) * sh
        k, t = blob(cx, cy, rng.uniform(7, 13), rng.uniform(12, 22), [214, 220, 204], rng.uniform(0.15, 0.3))
        base = base * (1 - k) + t * k
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))
    img = img.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(5))
    arr = np.array(img, np.float32)
    # vinheta suave e grão
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((X - w / 2) / (w * 0.75)) ** 2 + ((Y - h * 0.45) / (h * 0.75)) ** 2)
    arr *= (1 - 0.35 * np.clip(d - 0.35, 0, 1))[..., None]
    arr += rng.normal(0, 2.0, (h, w, 1))
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def main():
    pieces = []
    for name in ('sheet1.png', 'sheet2.png'):
        pieces += split_sheet(SRC / name)
    # escala única para caber numa linha de 4096 px
    total_w = sum(p[0].shape[1] + PAD * 2 for p in pieces)
    max_h = max(p[0].shape[0] for p in pieces)
    s = min(1.0, (ATLAS_W - 4) / total_w, (ATLAS_H - PAD * 2) / max_h)
    atlas = Image.new('RGBA', (ATLAS_W, ATLAS_H), (0, 0, 0, 0))
    meta = []
    x = 2
    for i, (rgba, ax) in enumerate(pieces):
        im = Image.fromarray(rgba)
        if s < 1:
            im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        arr = np.array(im)
        h, w = arr.shape[:2]
        tile = np.zeros((h + PAD * 2, w + PAD * 2, 4), np.uint8)
        tile[PAD:PAD + h, PAD:PAD + w] = arr
        tile = bleed(tile)
        tile[..., 3] = 0
        tile[PAD:PAD + h, PAD:PAD + w, 3] = arr[..., 3]
        atlas.paste(Image.fromarray(tile), (x - PAD + PAD, 2))
        rx, ry = x + PAD, 2 + PAD
        axs = ax * s
        # densidade de flores: fração opaca (para o painel escolher ramos mais cheios)
        dens = float((arr[..., 3] > 60).mean())
        meta.append({
            'id': i,
            'x': rx, 'y': ry, 'w': w, 'h': h,
            'anchor': round(axs / w, 4),
            'density': round(dens, 3),
        })
        x += w + PAD * 2
    OUT.mkdir(parents=True, exist_ok=True)
    atlas.save(OUT / 'glicinias-4096.webp', quality=86, method=6, alpha_quality=90)
    half = atlas.resize((ATLAS_W // 2, ATLAS_H // 2), Image.LANCZOS)
    half.save(OUT / 'glicinias-2048.webp', quality=84, method=6, alpha_quality=90)
    # fundo desfocado: desfoca cor e alfa juntos (pré-multiplicado para não escurecer as bordas)
    arr = np.array(half, np.float32) / 255
    pm = np.dstack([arr[..., :3] * arr[..., 3:], arr[..., 3:]])
    pm = ndi.gaussian_filter(pm, sigma=(2.2, 2.2, 0))
    a = np.clip(pm[..., 3:], 1e-4, 1)
    rgb = np.where(a > 1e-3, pm[..., :3] / a, 0)
    blur = np.dstack([rgb, pm[..., 3:]])
    Image.fromarray(np.clip(blur * 255, 0, 255).astype(np.uint8)).save(OUT / 'glicinias-desfoque.webp', quality=80, method=6, alpha_quality=85)
    garden_backdrop().save(OUT / 'jardim.webp', quality=82, method=6)
    json.dump({'atlas': [ATLAS_W, ATLAS_H], 'branches': meta}, open(OUT / 'glicinias.json', 'w'), indent=1)
    print('escala', round(s, 3), 'ramos', len(meta))
    for f in sorted(OUT.iterdir()):
        print(f.name, f.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
