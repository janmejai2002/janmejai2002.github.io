"""Bakes the heading font at one size and weight: Safari's engine draws the adjustable one far too heavy.
Needs Python with fonttools and brotli. Run from site/ only when Fraunces changes: python scripts/bake-headings.py"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC, OUT = 'node_modules/@fontsource-variable/fraunces/files/', 'src/assets/fonts/'
for script in ('latin', 'latin-ext'):
    for style in ('normal', 'italic'):
        font = TTFont(f'{SRC}fraunces-{script}-opsz-{style}.woff2')
        want = {'opsz': 72, 'wght': 400}
        font = instantiateVariableFont(font, {a.axisTag: want.get(a.axisTag, a.defaultValue) for a in font['fvar'].axes})
        font['OS/2'].usWeightClass = 400
        font.flavor = 'woff2'
        path = f'{OUT}fraunces-{script}-{style}.woff2'
        font.save(path)
        print(path, os.path.getsize(path))
