#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import os
import posixpath
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable, Optional

from PIL import Image


COMMON_FRAME_SIZES = [8, 12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 48, 56, 60, 64, 72, 80, 96, 112, 128, 144, 160, 192, 256]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def to_posix(p: str) -> str:
    return p.replace("\\", "/")


def rel_to_public(file_path: Path, public_dir: Path) -> str:
    rel = file_path.relative_to(public_dir)
    return to_posix(posixpath.join("assets", *rel.parts[1:])) if rel.parts and rel.parts[0] == "assets" else to_posix(str(rel))


def list_pngs(root: Path) -> Iterable[Path]:
    for p in root.rglob("*.png"):
        if any(part.startswith(".") for part in p.parts):
            continue
        yield p


def image_size(path: Path) -> tuple[int, int]:
    with Image.open(path) as im:
        return im.size


def divisors(n: int, lo: int, hi: int) -> list[int]:
    out: list[int] = []
    for d in range(lo, hi + 1):
        if n % d == 0:
            out.append(d)
    return out


@dataclass(frozen=True)
class GridGuess:
    frame_w: int
    frame_h: int
    cols: int
    rows: int
    score: float


def guess_strip(w: int, h: int, *, ideal_frames: int = 6, min_frames: int = 4, max_frames: int = 12) -> Optional[GridGuess]:
    # Single-row strip: frameHeight is full image height; frameWidth = w / frames.
    best: Optional[GridGuess] = None
    for frames in range(min_frames, max_frames + 1):
        if w % frames != 0:
            continue
        fw = w // frames
        fh = h
        aspect = fw / fh
        frame_area = fw * fh
        score = (
            frames * 5.0
            - abs(frames - ideal_frames) * 8.0
            + frame_area / 5000.0  # prefer larger frames
            - abs(aspect - 1.0) * 2.0
        )
        g = GridGuess(frame_w=fw, frame_h=fh, cols=frames, rows=1, score=score)
        if best is None or g.score > best.score:
            best = g
    return best


def guess_grid(w: int, h: int, *, context: str = "generic") -> Optional[GridGuess]:
    # Heuristic: prefer frame sizes that cleanly divide dimensions,
    # yield a not-crazy grid, and have roughly human-ish proportions.
    if context == "anim_strip":
        return guess_strip(w, h, ideal_frames=6, min_frames=4, max_frames=12)

    cand_w = set(divisors(w, 8, min(256, w)))
    cand_h = set(divisors(h, 8, min(256, h)))

    # Bias towards common frame sizes, but allow odd sizes when needed.
    cand_w |= {s for s in COMMON_FRAME_SIZES if w % s == 0}
    cand_h |= {s for s in COMMON_FRAME_SIZES if h % s == 0}

    # Character spritesheets: only consider common sizes to avoid micro-slicing.
    if context == "character":
        cand_w = {s for s in COMMON_FRAME_SIZES if 24 <= s <= 96 and w % s == 0}
        cand_h = {s for s in COMMON_FRAME_SIZES if 24 <= s <= 96 and h % s == 0}

    best: Optional[GridGuess] = None
    for fw in sorted(cand_w):
        cols = w // fw
        if not (2 <= cols <= 32):
            continue
        for fh in sorted(cand_h):
            rows = h // fh
            if not (1 <= rows <= 32):
                continue
            frames = cols * rows
            if frames < 4:
                continue

            # Scoring:
            # - prefer plausible grids per context (character vs decoration anim)
            # - prefer "not too few" frames (avoid 2x2 guesses)
            # - avoid absurdly tiny frames
            aspect = fw / fh
            frame_area = fw * fh

            if context == "character":
                # Common 2D character sheets tend to be ~24–96 px per frame, many frames.
                if not (24 <= fw <= 96 and 24 <= fh <= 96):
                    continue
                if not (3 <= cols <= 12 and 3 <= rows <= 12):
                    continue
                ideal_frames = 48
                if frames > 120:
                    continue
                if frame_area < 1400:
                    continue
                score = (
                    frames * 10.0
                    - abs(frames - ideal_frames) * 1.5
                    - abs(aspect - 1.0) * 20.0
                    - abs(fw - 64) * 0.5
                    - abs(fh - 64) * 0.5
                    - max(0.0, 3000.0 - frame_area) / 150.0  # heavily penalize tiny frames
                )
            elif context == "decor_anim":
                # “*_anim.png” decorations are often a single row strip.
                if rows > 4:
                    continue
                # Prefer frames that are close to full sprite height.
                if fh < int(h * 0.8):
                    continue
                ideal_frames = 6
                score = (
                    frames * 8.0
                    - abs(frames - ideal_frames) * 4.0
                    - abs(rows - 1) * 8.0
                    - abs(aspect - 1.0) * 5.0
                    - max(0.0, 3000.0 - frame_area) / 800.0
                )
            else:
                # Generic sheets: prefer at least ~6 frames.
                if frames < 6:
                    continue
                ideal_frames = 12
                score = (
                    frames * 6.0
                    - abs(frames - ideal_frames) * 2.0
                    - abs(aspect - 1.0) * 10.0
                    - max(0.0, 2000.0 - frame_area) / 700.0
                )

            g = GridGuess(frame_w=fw, frame_h=fh, cols=cols, rows=rows, score=score)
            if best is None or g.score > best.score:
                best = g

    return best


def infer_kind(path: Path) -> str:
    p = to_posix(str(path)).lower()
    # Detect “animated sheet” first (even if it lives in decorations/).
    if p.endswith("_anim.png") or "/anim" in p or "anim" in Path(p).stem:
        return "spritesheet"
    if "/background/" in p:
        return "background"
    if "/decorations/" in p:
        return "decoration"
    if "tileset" in p:
        return "tileset"
    if "/character/" in p or p.endswith("_anim.png") or "anim" in p:
        return "spritesheet"
    return "image"


def key_for(path: Path, pack_name: str) -> str:
    # Example: oak_woods/character/char_blue.png -> oak_woods.character.char_blue
    rel = to_posix(str(path)).split(f"/{pack_name}/", 1)[-1]
    rel = rel.rsplit(".", 1)[0]
    rel = rel.replace("/", ".")
    return f"{pack_name}.{rel}"


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate a Phaser-friendly assets.json index for a pack under public/assets/<pack>/")
    ap.add_argument("--public-dir", default="public", help="Public directory root (default: public)")
    ap.add_argument("--pack", required=True, help="Asset pack folder name under public/assets/ (e.g. oak_woods)")
    ap.add_argument("--out", default=None, help="Output file (default: public/assets/<pack>/assets.json)")
    ap.add_argument("--default-tile", type=int, default=24, help="Default tile width/height if inferring tileset (default: 24)")
    args = ap.parse_args()

    public_dir = Path(args.public_dir).resolve()
    pack_dir = (public_dir / "assets" / args.pack).resolve()
    if not pack_dir.exists():
        raise SystemExit(f"pack not found: {pack_dir}")

    out_path = Path(args.out).resolve() if args.out else (pack_dir / "assets.json")

    images = []
    spritesheets = []
    tilesets = []

    for p in sorted(list_pngs(pack_dir)):
        w, h = image_size(p)
        kind = infer_kind(p)
        rel = rel_to_public(p, public_dir)
        key = key_for(p, args.pack)

        if kind == "tileset":
            # Try to infer a tile size: prefer common defaults and divisibility.
            tile = args.default_tile
            if w % tile != 0 or h % tile != 0:
                # fallback: try common tiles
                for t in [16, 20, 24, 32, 40, 48, 64]:
                    if w % t == 0 and h % t == 0:
                        tile = t
                        break
            tilesets.append(
                {
                    "key": key,
                    "path": rel,
                    "width": w,
                    "height": h,
                    "tileWidth": tile,
                    "tileHeight": tile,
                    "columns": w // tile,
                    "rows": h // tile,
                }
            )
            continue

        if kind == "spritesheet":
            p_lower = to_posix(str(p)).lower()
            ctx = "generic"
            if "/character/" in p_lower:
                ctx = "character"
            elif p_lower.endswith("_anim.png"):
                ctx = "anim_strip"
            elif "anim" in Path(p_lower).stem or "/decorations/" in p_lower:
                ctx = "decor_anim"

            g = guess_grid(w, h, context=ctx)
            if g is None:
                # If we cannot guess, treat as a single image (safe fallback).
                images.append({"key": key, "path": rel, "width": w, "height": h, "kind": "image"})
            else:
                spritesheets.append(
                    {
                        "key": key,
                        "path": rel,
                        "width": w,
                        "height": h,
                        "frameWidth": g.frame_w,
                        "frameHeight": g.frame_h,
                        "columns": g.cols,
                        "rows": g.rows,
                        "frames": g.cols * g.rows,
                        "kind": "spritesheet",
                    }
                )
            continue

        images.append({"key": key, "path": rel, "width": w, "height": h, "kind": kind})

    data = {
        "pack": args.pack,
        "generatedAt": utc_now_iso(),
        "publicDir": "public",
        "root": f"public/assets/{args.pack}",
        "images": images,
        "spritesheets": spritesheets,
        "tilesets": tilesets,
        "phaserExample": {
            "preload": [
                "// images",
                "assets.images.forEach(a => this.load.image(a.key, a.path));",
                "// spritesheets",
                "assets.spritesheets.forEach(s => this.load.spritesheet(s.key, s.path, { frameWidth: s.frameWidth, frameHeight: s.frameHeight }));",
                "// tilesets",
                "assets.tilesets.forEach(t => this.load.image(t.key, t.path));",
            ]
        },
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()

