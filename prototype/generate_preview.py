from pathlib import Path

from PIL import Image, ImageDraw


path = Path(__file__).parent / "preview.png"
image = Image.new("RGB", (336, 480), "#050b1a")
draw = ImageDraw.Draw(image)
draw.text((110, 75), "SPACE TEST", fill="#72d9ff")
draw.text((145, 145), "12:34", fill="white")
draw.text((115, 235), "TAP THE BUTTON", fill="#b9c9e8")
draw.rounded_rectangle((58, 270, 278, 340), 20, fill="#176c9c")
draw.text((150, 300), "TAP: 0", fill="white")
image.save(path)
