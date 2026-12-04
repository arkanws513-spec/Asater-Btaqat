from pathlib import Path
from PIL import Image, ImageStat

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

local_arena_path = BATTLE / "arena-local-generated.webp"
local_arena = Image.open(local_arena_path).convert("RGB")
if local_arena.size != (768, 768):
    raise SystemExit(f"BAD_LOCAL_ARENA_SIZE {local_arena.size}")
spread = sum(ImageStat.Stat(local_arena).stddev) / 3
if spread < 12:
    raise SystemExit(f"LOCAL_ARENA_VISUAL_CHECK_FAILED stddev={spread}")
css = (ROOT / "arena-cinematic.css").read_text(encoding="utf-8")
if "assets/battle/arena-local-generated.webp" not in css:
    raise SystemExit("LOCAL_ARENA_NOT_REFERENCED_BY_BATTLE_CSS")
print("LOCAL_PC_ARENA_OK", local_arena.size, local_arena.mode, "spread", round(spread, 2), local_arena_path.stat().st_size)

for name in ["fire", "ice", "lightning", "shadow"]:
    image = Image.open(BATTLE / "fx" / f"impact-{name}.webp")
    if image.size != (512, 512):
        raise SystemExit(f"BAD_FX {name} {image.size}")
    print("FX_OK", name, image.size, image.mode)

print("BATTLE_ASSET_IMAGE_VALIDATION_PASS")
