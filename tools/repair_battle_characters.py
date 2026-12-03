from __future__ import annotations

import argparse
import colorsys
from pathlib import Path

from PIL import Image, ImageDraw


def restore_void_knight(source: Path, destination: Path) -> None:
    raw = Image.open(source / "foe-void-raw.png").convert("RGBA")
    cutout = Image.open(source / "foe-void-clean.webp").convert("RGBA")
    raw_px, cut_px = raw.load(), cutout.load()

    scale = 4
    mask = Image.new("L", (raw.width * scale, raw.height * scale), 0)
    draw = ImageDraw.Draw(mask)
    polygons = [
        [(155,170),(205,135),(300,135),(365,170),(390,245),(375,325),(360,390),(345,455),(320,500),(275,520),(225,505),(185,470),(155,410),(135,320)],
        [(150,400),(215,405),(260,455),(258,520),(248,590),(240,665),(225,720),(180,710),(165,650),(150,575),(140,500)],
        [(255,410),(320,400),(355,465),(360,530),(345,600),(330,665),(305,725),(265,715),(252,660),(255,590),(260,520)],
    ]
    for polygon in polygons:
        draw.polygon([(x * scale, y * scale) for x, y in polygon], fill=255)
    mask = mask.resize(raw.size, Image.Resampling.LANCZOS)
    mask_px = mask.load()

    for y in range(raw.height):
        for x in range(raw.width):
            r, g, b, _ = raw_px[x, y]
            hue, saturation, value = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            purple_armor = 0.59 <= hue <= 0.98 and saturation >= 0.28 and value >= 0.018
            dark_armor = mask_px[x, y] > 0 and max(r, g, b) < 36 and (b >= r or b >= g)
            if purple_armor or dark_armor:
                old = cut_px[x, y]
                alpha = 255 if purple_armor else round(mask_px[x, y] * 0.90)
                cut_px[x, y] = (r, g, b, max(old[3], alpha))

    cutout.save(destination / "foe-void.webp", "WEBP", quality=95, method=6)


def restore_star_knight(source: Path, destination: Path) -> None:
    raw = Image.open(source / "foe-star-raw.png").convert("RGBA")
    cutout = Image.open(source / "foe-star-clean.webp").convert("RGBA")
    raw_px, cut_px = raw.load(), cutout.load()

    scale = 4
    mask = Image.new("L", (raw.width * scale, raw.height * scale), 0)
    draw = ImageDraw.Draw(mask)
    # Separate polygons deliberately preserve the natural gap between the two legs.
    polygons = [
        [(166,390),(190,378),(225,388),(253,414),(259,450),(253,485),(254,520),(247,560),(243,600),(239,645),(228,690),(218,720),(200,718),(188,690),(182,650),(176,610),(168,570),(163,525),(160,480),(162,435)],
        [(247,405),(278,385),(307,390),(330,425),(339,470),(334,515),(325,560),(319,605),(307,650),(293,695),(280,722),(264,715),(255,680),(252,640),(255,600),(260,560),(256,520),(247,470)],
    ]
    for polygon in polygons:
        draw.polygon([(x * scale, y * scale) for x, y in polygon], fill=255)
    mask = mask.resize(raw.size, Image.Resampling.LANCZOS)
    mask_px = mask.load()

    for y in range(raw.height):
        for x in range(raw.width):
            coverage = mask_px[x, y]
            if not coverage:
                continue
            r, g, b, _ = raw_px[x, y]
            old = cut_px[x, y]
            cut_px[x, y] = (r, g, b, max(old[3], round(coverage * 0.92)))

    cutout.save(destination / "foe-star.webp", "WEBP", quality=95, method=6)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", type=Path, default=Path(r"C:\Users\gate\sd.cpp\battle-art"))
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).resolve().parents[1] / "assets" / "battle" / "characters")
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    restore_void_knight(args.source_dir, args.output_dir)
    restore_star_knight(args.source_dir, args.output_dir)
    print("BATTLE_CHARACTER_ALPHA_REPAIR_PASS")


if __name__ == "__main__":
    main()
