from pathlib import Path
import runpy

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "space"
OUT = ROOT / "assets" / "bip6"
OUT.mkdir(parents=True, exist_ok=True)

runpy.run_path(str(SOURCE / "generate_assets.py"), run_name="__main__")

for name in ("space", "landed", "wreck"):
    with Image.open(SOURCE / "script" / f"{name}.png") as image:
        image.resize((390, 450), Image.Resampling.LANCZOS).save(OUT / f"{name}.png")

for name in ("rocket", "asteroid", "junk"):
    with Image.open(SOURCE / "script" / f"{name}.png") as image:
        image.save(OUT / f"{name}.png")

with Image.open(SOURCE / "script" / "moon.png") as image:
    for frame in range(16):
        size = 20 + frame * 6
        image.resize((size, size), Image.Resampling.LANCZOS).save(OUT / f"moon-{frame}.png")

Image.new("RGBA", (195, 335), (0, 0, 0, 0)).save(OUT / "touch.png")

font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
try:
    font = ImageFont.truetype(font_path, 42)
    small = ImageFont.truetype(font_path, 18)
    large = ImageFont.truetype(font_path, 56)
except OSError:
    font = ImageFont.load_default()
    small = font
    large = font
for digit in "0123456789":
    image = Image.new("RGBA", (35, 60), (0, 0, 0, 0))
    ImageDraw.Draw(image).text((17, 29), digit, font=font, fill="#45617a", anchor="mm")
    image.save(OUT / f"digit-{digit}.png")
image = Image.new("RGBA", (14, 60), (0, 0, 0, 0))
ImageDraw.Draw(image).text((7, 29), ":", font=font, fill="#45617a", anchor="mm")
image.save(OUT / "colon.png")

with Image.open(OUT / "space.png") as background, Image.open(OUT / "rocket.png") as rocket:
    preview = background.convert("RGBA")
    preview.alpha_composite(rocket, (225, 210))
    draw = ImageDraw.Draw(preview)
    draw.text((28, 26), "25 / 12", font=small, fill="#94c4e6")
    draw.text((250, 26), "BAT 80%", font=small, fill="#94c4e6")
    draw.text((26, 54), "10:05", font=large, fill="white")
    draw.text((28, 134), "STEPS", font=small, fill="#80a7c7")
    draw.text((28, 161), "1234", font=small, fill="#eaf7ff")
    draw.text((28, 280), "ORBIT / 01", font=small, fill="#7293b5")
    draw.rounded_rectangle((24, 350, 366, 415), radius=14, fill="#176c9c")
    draw.text((195, 382), "PLAY MOON MISSION", font=small, fill="white", anchor="mm")
    preview.convert("RGB").resize((266, 307), Image.Resampling.LANCZOS).save(OUT / "preview.png")
