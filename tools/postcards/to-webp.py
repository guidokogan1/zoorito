import os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, "out")
dst = os.path.join(here, "..", "..", "look-test", "m")
for name in sorted(os.listdir(out)):
    if not name.endswith(".png") or name[-6:-4] in ("-1", "-2"):
        continue
    scene = name[:-4]
    image = Image.open(os.path.join(out, name)).convert("RGB")
    if scene.startswith("portada"):
        image.thumbnail((1920, 1920), Image.LANCZOS)
        image.save(os.path.join(dst, scene + ".webp"), "WEBP", quality=82, method=6)
    else:
        image.save(os.path.join(dst, "postales", scene + ".webp"), "WEBP", quality=80, method=6)
    print(scene)
