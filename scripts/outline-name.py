# Prints the outlines of a product name for WORDMARK in convex/brand.ts, and the width of the logo with it.
# Run: python3 scripts/outline-name.py Dodo /path/to/Inter-SemiBold.otf   It needs: pip install fonttools
import sys
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

name, path = sys.argv[1:3]
font = TTFont(path)
glyphs, letters = font.getGlyphSet(), font.getBestCmap()
size = 49
scale = size / font["head"].unitsPerEm
x = 76  # The logo mark ends here.
base = 32 + font["OS/2"].sCapHeight * scale / 2
pen = SVGPathPen(glyphs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip("."))
for letter in name:
    glyph = glyphs[letters[ord(letter)]]
    glyph.draw(TransformPen(pen, (scale, 0, 0, -scale, x, base)))
    x += glyph.width * scale - 0.02 * size
print(round(x + 0.02 * size, 1))
print(pen.getCommands())
