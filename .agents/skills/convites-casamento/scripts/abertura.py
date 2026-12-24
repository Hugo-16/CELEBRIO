#!/usr/bin/env python3
"""
Prepara a abertura em vídeo de um modelo (precisa de ffmpeg, ffprobe e pillow).

  python3 .agents/skills/convites-casamento/scripts/abertura.py <id> preparar
      modelos/<id>/originais/abertura/abertura.mp4 -> src/assets/convites/<id>/abertura.mp4
      (720x1280, 24 quadros/s, sem som) e abertura-inicio.jpg (primeiro quadro).
      Se houver originais/capa/aberto.(png|jpg), grava abertura-fim.jpg com ela e mede a
      diferença para o último quadro; senão usa o próprio último quadro.

  python3 .../abertura.py <id> medir [quadro_inicial quadro_final passo]
      modelos/<id>/rascunhos/quadros.jpg: quadros numerados com régua, para achar o
      cartão dos nomes (label) e a região que vira capa (zoom).
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps, ImageStat

W, H, FPS = 720, 1280, 24


def ff(*args):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *map(str, args)], check=True)


def info(video):
    saida = subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=width,height,nb_read_packets', '-of', 'json', str(video)],
        check=True, capture_output=True, text=True,
    ).stdout
    return json.loads(saida)['streams'][0]


def preparar(modelo):
    orig = Path('modelos') / modelo / 'originais'
    dest = Path('src/assets/convites') / modelo
    entrada = next(iter(sorted(orig.rglob('abertura.mp4'))), None)
    if not entrada:
        raise SystemExit(f'Não achei {orig}/abertura/abertura.mp4.')
    dest.mkdir(parents=True, exist_ok=True)
    antes = info(entrada)
    if abs(antes['width'] / antes['height'] - W / H) > 0.02:
        print(f"  ATENÇÃO: o vídeo é {antes['width']}x{antes['height']}; vou cortar as sobras para 9:16")
    video = dest / 'abertura.mp4'
    ff('-i', entrada, '-an', '-vf', f'scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},fps={FPS},setsar=1',
       '-c:v', 'libx264', '-preset', 'slow', '-crf', 23, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video)
    total = int(info(video)['nb_read_packets'])
    ff('-i', video, '-frames:v', 1, '-q:v', 3, dest / 'abertura-inicio.jpg')
    with tempfile.TemporaryDirectory() as tmp:
        ultimo = Path(tmp) / 'ultimo.png'
        ff('-i', video, '-vf', f'select=eq(n\\,{total - 1})', '-frames:v', 1, ultimo)
        quadro = Image.open(ultimo).convert('RGB')
        alta = next((p for e in ('png', 'jpg', 'jpeg', 'webp') for p in sorted(orig.rglob(f'aberto.{e}'))), None)
        fim = ImageOps.fit(ImageOps.exif_transpose(Image.open(alta)).convert('RGB'), (1512, 2688), Image.LANCZOS) if alta else quadro
        fim.save(dest / 'abertura-fim.jpg', quality=86, progressive=True, optimize=True)
        if alta:
            dif = sum(ImageStat.Stat(ImageChops.difference(fim.resize((W, H), Image.LANCZOS), quadro)).mean) / 3
            print(f'  diferença entre o fim do vídeo e a imagem aberta: {dif:.1f} (até 6 a troca quase não aparece)')
            if dif > 6:
                print('  ATENÇÃO: vai dar um pulo na troca. Refaça o vídeo com a imagem aberta como último quadro, ou apague originais/capa/aberto.*')
        else:
            print('  ATENÇÃO: sem originais/capa/aberto.*, a capa usa o último quadro do vídeo e fica menos nítida')
    print(f'{video}: {total} quadros, {total / FPS:.1f} s, {video.stat().st_size / 1024:.0f} KB')


def medir(modelo, faixa):
    video = Path('src/assets/convites') / modelo / 'abertura.mp4'
    if not video.exists():
        raise SystemExit('Rode "preparar" antes.')
    total = int(info(video)['nb_read_packets'])
    ini, fim, passo = faixa or (0, total - 1, max(1, total // 11))
    ns = list(range(ini, min(fim, total - 1) + 1, passo))
    if len(ns) > 40:
        raise SystemExit(f'{len(ns)} quadros é demais para uma folha: aumente o passo.')
    col = min(4, len(ns))
    lw, lh = 540, 960
    folha = Image.new('RGB', (col * lw, -(-len(ns) // col) * lh))
    with tempfile.TemporaryDirectory() as tmp:
        filtro = '+'.join(f'eq(n\\,{n})' for n in ns)
        ff('-i', video, '-vf', f'select={filtro}', '-fps_mode', 'passthrough', f'{tmp}/%03d.png')
        for i, n in enumerate(ns):
            q = Image.open(f'{tmp}/{i + 1:03d}.png').convert('RGB').resize((lw, lh), Image.LANCZOS)
            d = ImageDraw.Draw(q)
            for v in range(0, H, 80):
                y = v * lh // H
                d.line([(0, y), (lw, y)], fill=(255, 0, 90) if v % 400 == 0 else (120, 120, 120))
                d.text((2, y + 1), str(v), fill=(255, 0, 90))
            for v in range(0, W, 80):
                x = v * lw // W
                d.line([(x, 0), (x, lh)], fill=(255, 0, 90) if v % 400 == 0 else (120, 120, 120))
                d.text((x + 2, 12), str(v), fill=(0, 60, 255))
            d.rectangle([lw - 110, 0, lw, 24], fill='black')
            d.text((lw - 104, 7), f'quadro {n}', fill='white')
            folha.paste(q, ((i % col) * lw, (i // col) * lh))
    saida = Path('modelos') / modelo / 'rascunhos' / 'quadros.jpg'
    saida.parent.mkdir(parents=True, exist_ok=True)
    folha.save(saida, quality=88)
    print(f'{saida}: quadros {ns} de {total}')


if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[2] not in ('preparar', 'medir') or len(sys.argv) not in (3, 6):
        raise SystemExit(__doc__)
    if sys.argv[2] == 'preparar':
        preparar(sys.argv[1])
    else:
        medir(sys.argv[1], tuple(map(int, sys.argv[3:6])))
