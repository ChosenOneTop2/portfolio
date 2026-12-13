from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og-image.jpg"
PORTRAIT = ROOT / "assets" / "portrait.jpg"

W, H = 1200, 630
BG = "#F4F6F8"
INK = "#14181D"
MUTED = "#4A5560"
ACCENT = "#0F5C63"
LINE = "#D5DBE1"
HIGHLIGHT = "#FFD60A"
FONT_DIR = Path(r"C:\Windows\Fonts")

def font(name, size):
    return ImageFont.truetype(str(FONT_DIR / name), size)

sans = font("segoeui.ttf", 24)
sans_small = font("segoeui.ttf", 22)
sans_bold = font("segoeuib.ttf", 44)
display = font("segoeuib.ttf", 56)
mono = font("consola.ttf", 18)
mono_bold = font("consolab.ttf", 18)
mark_font = font("segoeuib.ttf", 20)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

d.rounded_rectangle((72, 72, 136, 136), radius=10, fill=INK)
d.text((104, 104), "JO", font=mark_font, fill=BG, anchor="mm")

d.text((160, 78), "Jesse Odumenyah", font=sans_bold, fill=INK)
d.text((162, 136), "Web developer", font=sans, fill=ACCENT)

d.line((72, 230, 1128, 230), fill=LINE, width=1)

d.multiline_text(
    (72, 268),
    "I build the whole\nsystem.",
    font=display,
    fill=INK,
    spacing=6,
)

d.rectangle((72, 438, 136, 441), fill=HIGHLIGHT)

d.multiline_text(
    (72, 470),
    "Idea, layout, build and launch —\none person, start to finish.",
    font=sans_small,
    fill=MUTED,
    spacing=6,
)

d.text((72, 574), "Idea · layout · build · launch", font=mono, fill=MUTED)

status = "Open to web development roles"
d.text((1128, 576), status, font=mono_bold, fill=INK, anchor="ra")
d.ellipse((1128 - d.textlength(status, font=mono_bold) - 18, 583,
           1128 - d.textlength(status, font=mono_bold) - 11, 590), fill=HIGHLIGHT)

pw, ph = 348, 486
portrait = Image.open(PORTRAIT).convert("RGB")
scale = max(pw / portrait.width, ph / portrait.height)
resized = portrait.resize(
    (round(portrait.width * scale), round(portrait.height * scale)), Image.LANCZOS
)
left = (resized.width - pw) // 2
top = int((resized.height - ph) * 0.12)
img.paste(resized.crop((left, top, left + pw, top + ph)), (780, 72))
d.rectangle((780, 72, 780 + pw, 72 + ph), outline=LINE, width=1)

img.save(OUT, quality=90, optimize=True, progressive=True)
print(OUT, OUT.stat().st_size)
