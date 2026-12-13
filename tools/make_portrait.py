from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(r"C:\Users\DemonKING\Downloads\my face.jpeg")
OUT = ROOT / "assets" / "portrait-studio.jpg"

W, H = 900, 1125

img = Image.open(SRC).convert("RGB")

crop = (140, 290, 140 + 560, 290 + 700)
img = img.crop(crop).resize((W, H), Image.LANCZOS)

img = ImageEnhance.Color(img).enhance(0.0)
img = ImageEnhance.Contrast(img).enhance(1.16)
img = ImageEnhance.Brightness(img).enhance(0.96)

arr = np.asarray(img).astype(np.float32)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
nx = (xx / W - 0.5) / 0.78
ny = (yy / H - 0.43) / 0.72
r = np.sqrt(nx * nx + ny * ny)

inner, outer = 0.42, 1.02
a = np.clip((r - inner) / (outer - inner), 0.0, 1.0)
a = a * a * (3 - 2 * a)

top = np.clip((0.14 - yy / H) / 0.14, 0.0, 1.0) * 0.96
side = np.clip((np.abs(xx / W - 0.5) - 0.30) / 0.22, 0.0, 1.0) * 0.55
a = np.clip(np.maximum(a, np.maximum(top, side)), 0.0, 1.0) * 0.99

arr *= (1.0 - a)[..., None]

out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
out.save(OUT, quality=92, optimize=True)

print(OUT, out.size, OUT.stat().st_size)
