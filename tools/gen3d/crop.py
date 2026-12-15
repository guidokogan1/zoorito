import json
import statistics
import sys

from PIL import Image, ImageChops

src = sys.argv[1]
out_dir = sys.argv[2]
image = Image.open(src).convert("RGB")
corner = list(image.crop((5, 5, 40, 40)).getdata())
background = tuple(int(statistics.median(p[i] for p in corner)) for i in range(3))
difference = ImageChops.difference(image, Image.new("RGB", image.size, background))
channels = difference.split()
distance = ImageChops.add(ImageChops.add(channels[0], channels[1], scale=1.0), channels[2], scale=1.0)
alpha = distance.point(lambda d: max(0, min(255, (d - 18) * 12)))
rgba = image.copy()
rgba.putalpha(alpha)

views = {"front": (20, 200), "side": (200, 745), "back": (745, 925), "three_quarter": (925, 1225), "top": (1245, 1385)}
if len(sys.argv) > 3 and sys.argv[3]:
    views = json.loads(sys.argv[3])
top, bottom = (int(v) for v in sys.argv[4].split(",")) if len(sys.argv) > 4 else (180, 840)
for name, (x0, x1) in views.items():
    region = rgba.crop((x0, top, x1, bottom))
    box = region.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox()
    if box is None:
        sys.exit(f"{name}: no animal between x {x0}-{x1} and y {top}-{bottom}; pass the columns and rows of your sheet")
    tight = region.crop(box)
    width, height = tight.size
    side = int(max(height, width) * 1.15)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(tight, ((side - width) // 2, (side - height) // 2))
    canvas = canvas.resize((768, 768), Image.LANCZOS)
    canvas.save(f"{out_dir}/{name}.png")
    flat = Image.new("RGB", canvas.size, (255, 255, 255))
    flat.paste(canvas, mask=canvas.split()[3])
    flat.save(f"{out_dir}/{name}_white.png")
    print(name, tight.size)
