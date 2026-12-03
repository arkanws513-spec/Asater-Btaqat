from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BATTLE = ROOT / "assets" / "battle"

names = [
    "hero-blueflame", "hero-lightning", "hero-sun", "hero-stormbeast",
    "hero-illusion", "foe-star", "foe-time", "foe-night", "foe-life", "foe-void",
]

for name in names:
    path = BATTLE / "characters" / f"{name}.webp"
    image = Image.open(path)
    if image.size != (512, 768) or image.mode != "RGBA":
        raise SystemExit(f"BAD_SPRITE {name} {image.size} {image.mode}")
    low, high = image.getchannel("A").getextrema()
    if low != 0 or high < 200:
        raise SystemExit(f"ALPHA_MISSING {name} {(low, high)}")
    print("SPRITE_OK", name, image.size, image.mode, image.getchannel("A").getbbox(), path.stat().st_size)

arena = Image.open(BATTLE / "classic-sand-arena.webp")
if arena.size != (768, 768):
    raise SystemExit(f"BAD_ARENA_SIZE {arena.size}")
print("ARENA_OK", arena.size, arena.mode)

for name in ["fire", "ice", "lightning", "shadow"]:
    image = Image.open(BATTLE / "fx" / f"impact-{name}.webp")
    if image.size != (512, 512):
        raise SystemExit(f"BAD_FX {name} {image.size}")
    print("FX_OK", name, image.size, image.mode)

print("BATTLE_ASSET_IMAGE_VALIDATION_PASS")
