import sys
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SOURCE = "look-test/fonts/LilitaOne-400.woff2"
OUT = "look-test/fonts/LilitaCifras-400.woff2"
FIGURES = "0123456789"
WIDTH = 580

font = TTFont(SOURCE)
options = subset.Options(flavor="woff2", layout_features=[], hinting=False, name_IDs=["*"])
job = subset.Subsetter(options)
job.populate(text=FIGURES)
job.subset(font)
names = [font.getBestCmap()[ord(figure)] for figure in FIGURES]
glyphs, metrics = font.getGlyphSet(), font["hmtx"].metrics
drawn = {}
for name in names:
    record = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(record)
    pen = TTGlyphPen(None)
    natural = metrics[name][0]
    squeeze = min(1, WIDTH / natural)
    record.replay(TransformPen(pen, (squeeze, 0, 0, 1, round((WIDTH - natural * squeeze) / 2), 0)))
    drawn[name] = pen.glyph()
for name, glyph in drawn.items():
    font["glyf"][name] = glyph
    glyph.recalcBounds(font["glyf"])
    metrics[name] = (WIDTH, glyph.xMin)
for record in font["name"].names:
    if record.nameID in (1, 3, 4, 6, 16):
        record.string = "ZooritoCifras"
font.flavor = "woff2"
font.save(OUT)
