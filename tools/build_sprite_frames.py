#!/usr/bin/env python3
"""Regenerate transparent individual frames from v3 WebP atlases (requires Pillow).
Used frames are 4 columns x 3 rows, each 362 x 362 in the native 1448 x 1086 atlas."""
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]/'assets/sprites'
for name in ('bara','guests'):
    src=Image.open(ROOT/f'{name}_atlas.webp').convert('RGBA')
    assert src.size==(1448,1086), f'unexpected atlas size for {name}: {src.size}'
    dst=ROOT/f'{name}_frames';dst.mkdir(parents=True,exist_ok=True)
    for i in range(12):
        cell=src.crop(((i%4)*362,(i//4)*362,(i%4+1)*362,(i//4+1)*362))
        cell.save(dst/f'{i:02}.webp',format='WEBP',quality=88,method=6,exact=True)
    print(name,'12 frame WebP sprites regenerated')
