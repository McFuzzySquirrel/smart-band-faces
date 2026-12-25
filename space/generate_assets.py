import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).parent
SCALE = 2
image = Image.new("RGB", (336 * SCALE, 480 * SCALE), "#050a19")
draw = ImageDraw.Draw(image)


def points(values):
    return tuple(round(value * SCALE) for value in values)


def ellipse(box, fill, outline=None, width=1):
    draw.ellipse(points(box), fill=fill, outline=outline, width=width * SCALE)


def line(coords, fill, width=1):
    draw.line(points(coords), fill=fill, width=width * SCALE)


rng = random.Random(261225)
for _ in range(90):
    x, y = rng.randrange(10, 326), rng.randrange(12, 340)
    radius = rng.choice((0.5, 0.5, 1, 1.5))
    ellipse((x - radius, y - radius, x + radius, y + radius),
            rng.choice(("#344a6e", "#536b92", "#8ba6c8", "#d4eeff")))

ellipse((245, 180, 445, 380), "#111d40")
ellipse((262, 197, 428, 363), "#1b3058")
ellipse((280, 220, 309, 249), "#273f69")
ellipse((315, 268, 352, 305), "#273f69")
line((248, 317, 336, 266), "#3c628a", 3)

image = image.resize((336, 480), Image.Resampling.LANCZOS)
(ROOT / "script").mkdir(exist_ok=True)
image.save(ROOT / "script" / "space.png", optimize=True)

rocket = Image.new("RGBA", (44 * SCALE, 110 * SCALE))
draw = ImageDraw.Draw(rocket)
draw.polygon(
    [points(p) for p in ((9, 66), (2, 90), (17, 77), (25, 87), (24, 56))],
    fill="#f46a59",
)
draw.polygon(
    [points(p) for p in ((17, 83), (16, 107), (26, 87))],
    fill="#ffb24c",
)
draw.polygon(
    [points(p) for p in ((13, 64), (9, 49), (14, 22), (29, 2),
                         (38, 26), (35, 52), (26, 70))],
    fill="#eaf7ff",
)
draw.polygon(
    [points(p) for p in ((14, 22), (29, 2), (36, 22))],
    fill="#ff725e",
)
ellipse((20, 33, 31, 44), "#38bdf8", "#2b6f9c")
line((12, 61, 27, 66), "#8ca5c3", 2)
rocket = rocket.resize((44, 110), Image.Resampling.LANCZOS)
rocket.save(ROOT / "script" / "rocket.png", optimize=True)

preview = image.copy()
preview.paste(rocket, (198, 230), rocket)
draw = ImageDraw.Draw(preview)
font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
try:
    small = ImageFont.truetype(font_path, 15)
    large = ImageFont.truetype(font_path, 48)
except OSError:
    small = ImageFont.load_default()
    large = small

aod_dir = ROOT / "aod"
aod_dir.mkdir(exist_ok=True)
try:
    aod_font = ImageFont.truetype(font_path, 32)
except OSError:
    aod_font = ImageFont.load_default()
for character in "0123456789-":
    digit = Image.new("RGBA", (24, 40))
    digit_draw = ImageDraw.Draw(digit)
    digit_draw.text((12, 19), character, font=aod_font, fill="#45617a", anchor="mm")
    digit.save(aod_dir / ("minus.png" if character == "-" else character + ".png"))
colon = Image.new("RGBA", (8, 40))
ImageDraw.Draw(colon).text((4, 19), ":", font=aod_font, fill="#45617a", anchor="mm")
colon.save(aod_dir / "colon.png")

draw.text((26, 34), "25 DEC  /  BAT 85%", font=small, fill="#94c4e6")
draw.text((24, 58), "10:08", font=large, fill="white")
draw.text((26, 145), "STEPS  6,420", font=small, fill="#c6d9ed")
draw.rounded_rectangle((20, 346, 316, 460), 18, fill="#111e37")
draw.text((40, 365), "TAP TO LAUNCH", font=small, fill="#eaf7ff")
draw.rounded_rectangle((40, 402, 296, 410), 4, fill="#314765")
draw.rectangle((160, 400, 176, 412), fill="#ffb24c")
preview.save(ROOT / "preview.png", optimize=True)
