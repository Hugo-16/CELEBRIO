#!/usr/bin/env python3
"""
Prepara as imagens geradas para o convite: recorta o fundo, apara, reduz e grava em WebP.

Entrada: modelos/<id>/originais/<secao>/<peca>.(png|jpg|jpeg|webp), por exemplo traje/casal.png
Saída:   src/assets/convites/<id>/pecas/<peca>.webp
Uso, na raiz do repositório:
  python3 .agents/skills/convites-casamento/scripts/preparar-pecas.py <id> [peca ...]
Precisa de: numpy, pillow, scipy.

Fundo: usa a transparência que vier no arquivo. Sem ela, tira um fundo liso de cor viva
(verde ou magenta) ou branco, medido na borda da imagem.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as ndi

# peça: (tipo, largura máx., altura máx., proporção esperada largura/altura)
PECAS = {
    'papel': ('ladrilho', 1024, 1024, 1),
    'linho': ('fundo', 756, 1344, 9 / 16),
    'papel-rasgado': ('faixa', 1600, 400, 8),
    'divisor': ('recorte', 1400, 500, 4),
    'arabesco': ('canto', 900, 900, 1),
    'aliancas': ('traco', 900, 700, 1.5),
    'casal': ('traco', 900, 1000, 0.8),
    'casal-noivas': ('traco', 900, 1000, 0.8),
    'casal-noivos': ('traco', 900, 1000, 0.8),
    'buque': ('branco', 900, 900, 0.8),
}
LIMITE_KB = 300


def abrir(p):
    im = ImageOps.exif_transpose(Image.open(p))
    return im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')


def cor_da_borda(rgb, lados):
    """cor mediana da borda e se ela é lisa"""
    m = 6
    tiras = {'c': rgb[:m], 'b': rgb[-m:], 'e': rgb[:, :m], 'd': rgb[:, -m:]}
    px = np.concatenate([tiras[k].reshape(-1, 3) for k in lados]).astype(np.int16)
    cor = np.median(px, axis=0)
    return cor, float((np.abs(px - cor).max(axis=1) < 26).mean())


def tirar_fundo(im, tipo, avisos):
    if im.mode == 'RGBA':
        a = np.asarray(im)[..., 3]
        if (a < 10).mean() > 0.03:
            return im
        avisos.append('o arquivo diz ter transparência, mas está todo preenchido')
    rgb = np.asarray(im.convert('RGB'))
    # canto encosta em cima e à esquerda; a faixa de papel encosta embaixo e dos lados
    cor, lisa = cor_da_borda(rgb, {'canto': 'bd', 'faixa': 'c'}.get(tipo, 'cbed'))
    if lisa < 0.8:
        avisos.append('o fundo não é liso: gere de novo com fundo transparente ou de uma cor só')
    dist = np.sqrt(((rgb.astype(np.float32) - cor) ** 2).sum(axis=2))
    viva = cor.max() - cor.min() > 120
    if viva:  # verde ou magenta: sai em qualquer lugar, inclusive nos vãos
        alfa = np.clip((dist - 60) / 90, 0, 1)
    elif tipo == 'traco' and cor.min() > 235:  # desenho a traço: o branco inteiro vira transparência
        v = rgb.astype(np.float32) / cor
        alfa = np.clip(1 - v.min(axis=2), 0, 1)
        alfa = np.where(alfa < 0.03, 0, alfa)
    else:  # branco: só o que está ligado à borda, para não furar flores e papéis claros
        claro = dist < 14
        rotulos, _ = ndi.label(claro)
        borda = np.unique(np.concatenate([rotulos[0], rotulos[-1], rotulos[:, 0], rotulos[:, -1]]))
        fora = np.isin(rotulos, borda[borda > 0])
        # vãos fechados grandes (dentro de uma aliança, entre braços) também são fundo
        tam = ndi.sum_labels(claro, rotulos, np.arange(rotulos.max() + 1))
        fora |= np.isin(rotulos, np.flatnonzero(tam > rgb.shape[0] * rgb.shape[1] * 0.0005)) & claro
        perto = ndi.binary_dilation(fora, iterations=3)
        alfa = np.where(fora, 0, np.where(perto, np.clip((dist - 5) / 60, 0, 1), 1)).astype(np.float32)
        if tipo != 'faixa':
            avisos.append('fundo branco recortado: confira se nenhuma parte clara do desenho sumiu')
    # devolve à beirada a cor que ela teria sem o fundo misturado
    a3 = np.maximum(alfa, 0.05)[..., None]
    limpa = np.where(alfa[..., None] < 1, (rgb - cor * (1 - a3)) / a3, rgb)
    if viva:  # reflexo da cor do fundo na beirada do desenho
        beira = ndi.binary_dilation(alfa < 0.98, iterations=3)
        forte = cor > 128
        sobra = np.clip(limpa[..., forte].min(axis=2) - limpa[..., ~forte].max(axis=2), 0, None) * beira
        limpa = limpa - sobra[..., None] * forte
    return Image.fromarray(np.dstack([np.clip(limpa, 0, 255), alfa * 255]).astype(np.uint8), 'RGBA')


def igualar_ao_papel(im, papel, avisos):
    """a beirada de baixo da faixa encosta no papel do convite: acerta a cor para não marcar"""
    if not papel.exists():
        avisos.append('prepare o papel antes, para a cor da borda ser igual à dele')
        return im
    alvo = np.median(np.asarray(Image.open(papel).convert('RGB')).reshape(-1, 3), axis=0)
    v = np.asarray(im).astype(np.float32)
    base = np.median(v[-max(4, im.height // 8):, :, :3].reshape(-1, 3), axis=0)
    if np.abs(alvo - base).max() > 40:
        avisos.append('a cor da borda é bem diferente da cor do papel: gere de novo com o papel como referência')
        return im
    v[..., :3] *= alvo / np.maximum(base, 1)
    return Image.fromarray(np.clip(v, 0, 255).astype(np.uint8), 'RGBA')


def aparar(im, tipo):
    a = np.asarray(im)[..., 3] > 8
    if not a.any():
        raise SystemExit('  o recorte apagou a imagem inteira: confira o fundo do original')
    ys, xs = np.flatnonzero(a.any(axis=1)), np.flatnonzero(a.any(axis=0))
    folga = 6
    x0, x1 = max(0, xs[0] - folga), min(im.width, xs[-1] + folga)
    y0, y1 = max(0, ys[0] - folga), min(im.height, ys[-1] + folga)
    if tipo == 'canto':
        x0 = y0 = 0
    if tipo == 'faixa':  # a emenda é nos lados e embaixo: não pode aparar ali
        x0, x1, y1 = 0, im.width, im.height
    return im.crop((x0, y0, x1, y1))


def ladrilho(im, avisos):
    """mede a emenda; se aparecer, funde as beiradas para repetir sem marca"""
    v = np.asarray(im.convert('RGB')).astype(np.float32)
    passo = np.abs(np.diff(v, axis=1)).mean() + np.abs(np.diff(v, axis=0)).mean()
    salto = np.abs(v[:, 0] - v[:, -1]).mean() + np.abs(v[0] - v[-1]).mean()
    if salto < passo * 1.8 + 1:
        return im.convert('RGB')
    avisos.append('a textura tinha emenda; fundi as beiradas')
    for eixo in (1, 0):
        v = np.moveaxis(v, eixo, 0)
        f = v.shape[0] // 8
        k = np.linspace(0, 1, f)[:, None, None]
        meio = v[:-f].copy()
        meio[:f] = v[:f] * k + v[-f:] * (1 - k)
        v = np.moveaxis(meio, 0, eixo)
    return Image.fromarray(np.clip(v, 0, 255).astype(np.uint8))


def preparar(origem, destino, nome):
    tipo, lw, lh, prop = PECAS[nome]
    avisos = []
    im = abrir(origem)
    r = im.width / im.height
    if tipo in ('ladrilho', 'fundo') and abs(r / prop - 1) > 0.12:
        avisos.append(f'proporção {im.width}x{im.height} diferente da pedida')
    if tipo == 'ladrilho':
        im = ladrilho(im, avisos)
    elif tipo == 'fundo':
        im = im.convert('RGB')
    elif tipo == 'branco':
        rgba = im if im.mode == 'RGBA' else None
        if rgba:
            fundo = Image.new('RGB', im.size, 'white')
            fundo.paste(im, mask=im.getchannel('A'))
            im = fundo
        cor, lisa = cor_da_borda(np.asarray(im), 'cbed')
        if lisa < 0.9 or cor.min() < 247:
            avisos.append('o fundo não é branco puro: vai aparecer um retângulo no convite')
        cheio = np.abs(np.asarray(im).astype(np.int16) - 255).max(axis=2) > 12
        ys, xs = np.flatnonzero(cheio.any(axis=1)), np.flatnonzero(cheio.any(axis=0))
        im = im.crop((max(0, xs[0] - 10), max(0, ys[0] - 10), min(im.width, xs[-1] + 10), min(im.height, ys[-1] + 10)))
    else:
        im = aparar(tirar_fundo(im, tipo, avisos), tipo)
        if tipo == 'faixa':
            im = igualar_ao_papel(im, destino.with_name('papel.webp'), avisos)
    if im.width < lw * 0.6 and im.height < lh * 0.6:
        avisos.append(f'imagem pequena ({im.width}x{im.height}): pode ficar sem nitidez')
    im.thumbnail((lw, lh), Image.LANCZOS)
    destino.parent.mkdir(parents=True, exist_ok=True)
    for q in (88, 80, 70):
        im.save(destino, 'WEBP', quality=q, alpha_quality=90, method=6)
        kb = destino.stat().st_size / 1024
        if kb <= LIMITE_KB:
            break
    else:
        avisos.append(f'ficou com {kb:.0f} KB, acima de {LIMITE_KB} KB')
    print(f'{nome}: {im.width}x{im.height}, {kb:.0f} KB -> {destino}')
    for a in avisos:
        print(f'  ATENÇÃO: {a}')


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    modelo, pedidas = sys.argv[1], sys.argv[2:]
    pasta = Path('modelos') / modelo / 'originais'
    if not pasta.is_dir():
        raise SystemExit(f'Não achei {pasta}. Rode na raiz do repositório.')
    estranhas = [p for p in pedidas if p not in PECAS]
    if estranhas:
        raise SystemExit(f'Peça desconhecida: {", ".join(estranhas)}. Use: {", ".join(PECAS)}')
    feitas = 0
    for nome in pedidas or PECAS:
        achados = [p for ext in ('png', 'webp', 'jpg', 'jpeg') for p in sorted(pasta.rglob(f'{nome}.{ext}'))]
        if len(achados) > 1:
            print(f'{nome}: ATENÇÃO, há {len(achados)} originais com este nome; usei {achados[0]}. Deixe só um.')
        if achados:
            preparar(achados[0], Path('src/assets/convites') / modelo / 'pecas' / f'{nome}.webp', nome)
            feitas += 1
        elif pedidas:
            print(f'{nome}: sem original em {pasta}')
    print(f'{feitas} peça(s) pronta(s).')


if __name__ == '__main__':
    main()
