import os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, "out")
dst = os.path.join(here, "..", "..", "look-test", "m")
for name in sorted(os.listdir(out)):
    if not name.endswith(".png"):
        continue
    scene = name[:-4]
    image = Image.open(os.path.join(out, name)).convert("RGB")
    if scene == "portada":
        image.save(os.path.join(dst, "portada.webp"), "WEBP", quality=80, method=6)
    else:
        image.resize((1024, 1024), Image.LANCZOS).save(os.path.join(dst, "postales", scene + ".webp"), "WEBP", quality=80, method=6)
    print(scene)
