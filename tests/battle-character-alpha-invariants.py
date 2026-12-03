from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
chars = root / "assets" / "battle" / "characters"
names = [
    "hero-blueflame", "hero-lightning", "hero-sun", "hero-stormbeast", "hero-illusion",
    "foe-star", "foe-time", "foe-night", "foe-life", "foe-void",
]
for name in names:
    image = Image.open(chars / f"{name}.webp").convert("RGBA")
    if image.size != (512, 768):
        raise SystemExit(f"BAD_CHARACTER_SIZE {name} {image.size}")
    alpha = image.getchannel("A")
    if alpha.getextrema()[0] != 0 or alpha.getextrema()[1] < 240:
        raise SystemExit(f"BAD_CHARACTER_ALPHA {name} {alpha.getextrema()}")

checks = {
    "foe-void": [(256, 400), (256, 430), (256, 470), (220, 520), (250, 570), (250, 700)],
    "foe-star": [(200, 520), (210, 600), (280, 550), (280, 650)],
}
for name, points in checks.items():
    alpha = Image.open(chars / f"{name}.webp").convert("RGBA").getchannel("A")
    for point in points:
        if alpha.getpixel(point) < 180:
            raise SystemExit(f"BODY_ALPHA_GAP {name} {point} alpha={alpha.getpixel(point)}")

print("BATTLE_CHARACTER_ALPHA_INVARIANTS_PASS")
