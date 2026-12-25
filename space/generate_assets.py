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

moon = Image.new("RGBA", (60 * SCALE, 60 * SCALE))
draw = ImageDraw.Draw(moon)
ellipse((2, 2, 58, 58), "#d8e6e9", "#93aab6", 2)
ellipse((12, 14, 23, 25), "#b2c4cd")
ellipse((32, 29, 47, 44), "#b2c4cd")
ellipse((14, 37, 22, 45), "#b2c4cd")
moon.save(ROOT / "script" / "moon.png")

asteroid = Image.new("RGBA", (40 * SCALE, 40 * SCALE))
draw = ImageDraw.Draw(asteroid)
draw.polygon([points(p) for p in ((3, 12), (10, 4), (25, 2), (36, 11),
                                 (38, 25), (29, 37), (13, 35), (3, 27))],
             fill="#9c7d79", outline="#e4b7a0", width=2 * SCALE)
ellipse((9, 12, 17, 20), "#745d60")
ellipse((23, 22, 31, 30), "#745d60")
asteroid.resize((40, 40), Image.Resampling.LANCZOS).save(ROOT / "script" / "asteroid.png")

junk = Image.new("RGBA", (40 * SCALE, 40 * SCALE))
draw = ImageDraw.Draw(junk)
draw.rounded_rectangle(points((9, 7, 31, 33)), radius=4 * SCALE,
                       fill="#95b7c8", outline="#d4f4ff", width=2 * SCALE)
draw.rectangle(points((1, 13, 8, 25)), fill="#4a7190")
draw.rectangle(points((32, 13, 39, 25)), fill="#4a7190")
line((13, 12, 27, 28), "#50768c", 2)
line((27, 12, 13, 28), "#50768c", 2)
junk.resize((40, 40), Image.Resampling.LANCZOS).save(ROOT / "script" / "junk.png")

landed = Image.new("RGB", (336 * SCALE, 480 * SCALE), "#111d30")
draw = ImageDraw.Draw(landed)
draw.rounded_rectangle(points((18, 82, 318, 342)), radius=42 * SCALE,
                       fill="#526a79", outline="#9cb1b8", width=4 * SCALE)
draw.rounded_rectangle(points((38, 101, 298, 322)), radius=28 * SCALE,
                       fill="#070f25")
ellipse((216, 119, 252, 155), "#80b9df")
draw.polygon([points(p) for p in ((38, 246), (92, 207), (132, 235),
                                 (185, 192), (248, 229), (298, 205),
                                 (298, 322), (38, 322))], fill="#b4bec3")
ellipse((67, 263, 125, 281), "#8f9da5")
ellipse((190, 273, 260, 294), "#8f9da5")
line((55, 292, 279, 292), "#d8dfe0", 2)
draw.rounded_rectangle(points((82, 329, 254, 367)), radius=8 * SCALE,
                       fill="#26394a", outline="#87a9b5", width=2 * SCALE)
for x in (106, 134, 162, 190, 218):
    ellipse((x, 341, x + 7, 348), "#5dc2d8")
landed.resize((336, 480), Image.Resampling.LANCZOS).save(ROOT / "script" / "landed.png")

wreck = image.convert("RGBA").resize((336 * SCALE, 480 * SCALE), Image.Resampling.LANCZOS)
draw = ImageDraw.Draw(wreck)
front = rocket.crop((0, 0, 44, 49)).resize((66 * SCALE, 74 * SCALE))
rear = rocket.crop((0, 51, 44, 80)).resize((66 * SCALE, 44 * SCALE))
front = front.rotate(-35, resample=Image.Resampling.BICUBIC, expand=True)
rear = rear.rotate(-55, resample=Image.Resampling.BICUBIC, expand=True)
wreck.alpha_composite(front, (145 * SCALE, 158 * SCALE))
wreck.alpha_composite(rear, (80 * SCALE, 235 * SCALE))
line((145, 235, 162, 222), "#fbac5c", 2)
line((145, 235, 153, 253), "#fbac5c", 2)
draw.polygon([points(p) for p in ((216, 190), (227, 185), (222, 200))], fill="#f46a59")
draw.polygon([points(p) for p in ((78, 279), (89, 271), (95, 282))], fill="#d0e6ee")
ellipse((224, 260, 232, 268), "#80b9df")
wreck.convert("RGB").resize((336, 480), Image.Resampling.LANCZOS).save(ROOT / "script" / "wreck.png")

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
draw.rounded_rectangle((20, 365, 316, 435), 16, fill="#176c9c")
draw.text((75, 390), "PLAY MOON MISSION", font=small, fill="#eaf7ff")
preview.save(ROOT / "preview.png", optimize=True)
