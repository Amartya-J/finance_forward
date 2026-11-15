"""Draw the local illustration used by the lemonade practice game."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

S = 2
W, H = 1200, 650
im = Image.new("RGB", (W * S, H * S), "#f7d9b9")
d = ImageDraw.Draw(im)


def box(x0, y0, x1, y1, fill, radius=0, outline=None, width=1):
    xy = (x0*S, y0*S, x1*S, y1*S)
    d.rounded_rectangle(xy, radius*S, fill=fill, outline=outline, width=width*S)


def poly(points, fill):
    d.polygon([(x*S, y*S) for x, y in points], fill=fill)


def oval(x0, y0, x1, y1, fill):
    d.ellipse((x0*S, y0*S, x1*S, y1*S), fill=fill)


def line(points, fill, width=2):
    d.line([(x*S, y*S) for x, y in points], fill=fill, width=width*S, joint="curve")


def font(size, bold=False):
    path = "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf"
    return ImageFont.truetype(path, size*S)


def txt(x, y, value, fill, size=20, bold=False):
    d.text((x*S, y*S), value, font=font(size, bold), fill=fill)


# Soft sky and distant buildings.
for y in range(0, 330):
    k = y / 330
    rgb = (int(247 - 18*k), int(217 - 15*k), int(185 - 5*k))
    line([(0, y), (W, y)], rgb, 1)
oval(938, 44, 1094, 200, "#ffe7a4")
oval(955, 61, 1076, 182, "#ffefbd")
poly([(0, 238), (120, 206), (244, 216), (380, 185), (520, 228), (690, 188), (861, 222), (1040, 192), (1200, 235), (1200, 378), (0, 378)], "#d4a99f")

# Two neighborhood shops flank the stand and frame the scene on mobile.
box(0, 194, 251, 422, "#cf8493", 6)
poly([(0, 194), (102, 118), (251, 194)], "#8f5673")
box(26, 251, 115, 365, "#fff0c9", 5)
box(140, 251, 228, 365, "#fff0c9", 5)
box(0, 392, 252, 427, "#9b5973")
for x in [0, 52, 104, 156, 208]:
    box(x, 220, x+52, 249, "#fff3ce" if (x//52)%2 else "#ae567d")
box(980, 173, 1200, 419, "#a98486", 6)
poly([(964, 178), (1094, 105), (1215, 178)], "#735d74")
box(1006, 242, 1091, 363, "#ffecc2", 5)
box(1113, 242, 1194, 363, "#ffecc2", 5)
box(975, 390, 1200, 427, "#6d5470")
for x in [980, 1036, 1092, 1148]:
    box(x, 213, x+56, 243, "#f7e8bf" if (x//56)%2 else "#70526f")

# Walkway and street; diagonal paving lines make depth without clutter.
poly([(0, 411), (1200, 411), (1200, 650), (0, 650)], "#e4b886")
poly([(0, 421), (1200, 421), (1200, 650), (0, 650)], "#f4d29c")
for x in range(-220, 1400, 190):
    line([(x, 440), (x+210, 650)], "#dfb982", 4)
line([(0, 511), (1200, 511)], "#e4bd8c", 4)


def tree(x, y, scale=1):
    box(x-7*scale, y, x+7*scale, y+98*scale, "#8f6255", 3)
    oval(x-47*scale, y-52*scale, x+47*scale, y+25*scale, "#78966d")
    oval(x-34*scale, y-69*scale, x+30*scale, y-5*scale, "#a1b981")
    oval(x-19*scale, y-56*scale, x+14*scale, y-23*scale, "#bfd1a0")


tree(291, 263, .9)
tree(908, 252, 1.05)
tree(146, 359, .68)
tree(1070, 359, .72)

# Colored bunting gives the market a festive, game-like feel.
line([(240, 162), (520, 109), (807, 136), (1027, 188)], "#694c61", 3)
for x, y, fill in [(290,153,"#df789b"),(354,140,"#eed178"),(421,126,"#8ba77a"),(488,114,"#df789b"),(553,113,"#eed178"),(621,119,"#8ba77a"),(687,125,"#df789b"),(754,132,"#eed178"),(820,140,"#8ba77a"),(886,156,"#df789b"),(952,173,"#eed178")]:
    poly([(x-11,y), (x+11,y), (x,y+30)], fill)

# Stand cast shadow and body.
oval(374, 476, 836, 564, "#c99a77")
poly([(425, 319), (763, 319), (819, 402), (368, 402)], "#b65b75")
box(383, 393, 810, 531, "#f0b866", 9)
poly([(383, 397), (810, 397), (810, 423), (383, 423)], "#ffd183")
box(411, 432, 784, 509, "#f7ce78", 8)
box(404, 499, 791, 531, "#be6d70", 5)
for x in [412, 773]:
    box(x, 241, x+16, 417, "#8a5860", 3)

# A broad canopy with an unmistakable lemonade-stand silhouette.
poly([(373, 269), (452, 213), (735, 213), (816, 269)], "#8d405c")
poly([(373, 269), (816, 269), (794, 338), (396, 338)], "#fff4df")
for i in range(6):
    x0 = 373 + i*74
    x1 = x0 + 38
    poly([(x0, 269), (x1, 269), (x1-3, 338), (x0+5, 338)], "#c04c7d")
for i in range(6):
    oval(393+i*74, 324, 425+i*74, 350, "#fff4df" if i%2 else "#c04c7d")

# Signboard and lemon symbol, centered in the hero crop.
box(478, 184, 713, 238, "#41243c", 11)
txt(495, 195, "LEMONADE", "#fff4da", 28, True)
oval(704, 196, 725, 218, "#f5d86e")
line([(711, 196), (721, 189)], "#8ca06f", 4)

# Counter details: jars, lemon bowl, striped cups, chalkboard.
for x in [459, 496, 533]:
    box(x, 363, x+22, 407, "#fff5db", 4)
    box(x+2, 372, x+20, 401, "#f4d875", 2)
    box(x-2, 359, x+24, 365, "#fff8e9", 3)
oval(583, 379, 664, 406, "#fff5de")
for x, y in [(597,379),(621,376),(644,381),(606,391),(634,390)]:
    oval(x, y, x+24, y+20, "#f5d963")
box(703, 371, 762, 419, "#5c4b55", 5)
txt(713, 380, "FRESH", "#fff0d0", 12, True)
txt(714, 396, "TODAY", "#f5d963", 12, True)
for x in [453, 486, 520]:
    box(x, 426, x+17, 454, "#fff6e5", 2)
    line([(x+8,427),(x+13,414)], "#c3537b", 3)


def person(x, y, shirt, skin, scale=1):
    oval(x-21*scale, y+95*scale, x+24*scale, y+109*scale, "#d7aa84")
    line([(x-9*scale,y+77*scale),(x-11*scale,y+103*scale)], "#654455", int(8*scale))
    line([(x+9*scale,y+77*scale),(x+14*scale,y+103*scale)], "#654455", int(8*scale))
    poly([(x-22*scale,y+28*scale),(x+22*scale,y+28*scale),(x+28*scale,y+80*scale),(x-27*scale,y+80*scale)], shirt)
    oval(x-18*scale, y-11*scale, x+18*scale, y+31*scale, skin)
    oval(x-20*scale, y-17*scale, x+17*scale, y+1*scale, "#3c2d38")
    line([(x-21*scale,y+40*scale),(x-38*scale,y+66*scale)], skin, int(7*scale))
    line([(x+20*scale,y+40*scale),(x+35*scale,y+63*scale)], skin, int(7*scale))


# A vendor and customers make the square look occupied rather than empty.
person(588, 334, "#758d6d", "#b57e62", .75)
person(304, 420, "#915774", "#8f5d4e", 1.06)
person(894, 413, "#6c8e9a", "#d79d75", 1.08)
person(1000, 480, "#c66c7e", "#ad765c", .79)
person(191, 478, "#baa064", "#d4a084", .8)

# Street props and scattered petals.
box(844, 418, 894, 490, "#69546a", 4)
box(849, 424, 889, 484, "#4b3b52", 3)
txt(855, 430, "ICE", "#fff6e1", 11, True)
txt(855, 447, "COLD", "#e7ca72", 9, True)
for x, y in [(354,530),(530,570),(740,564),(948,541),(1062,573),(141,582)]:
    oval(x, y, x+10, y+5, "#d7889e")

output = Path(__file__).resolve().parents[1] / "apps/mobile/assets/lemonade-square.png"
im.resize((W, H), Image.Resampling.LANCZOS).save(output, optimize=True)
print(output)
