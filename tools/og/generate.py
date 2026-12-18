"""Render 1200x627 LinkedIn/Open Graph share images for posts.

For every post in _posts/ whose front matter sets `image: /assets/og/<name>.png`,
draw a card with the title, the optional headline number (`og_stat`, `og_stat_label`)
and the optional key chart (`og_chart`), using the site's own fonts.

Usage (from the repository root):
    pip install -r tools/og/requirements.txt
    python tools/og/generate.py            # only missing images
    python tools/og/generate.py --force    # regenerate all
"""
import argparse
import io
import pathlib
import re

import yaml
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[2]
W, H = 1200, 627
PAD = 64
BG = "#FFFFFF"
INK = "#111111"
MUTED = "#555555"
ACCENT = "#A3245B"  # accent hue 350 in light mode, matching style.css
_fonts = {}


def font(name, size, weight=None):
    if name not in _fonts:
        data = io.BytesIO()
        TTFont(ROOT / "assets" / "fonts" / name).save(data)  # WOFF2 -> TTF
        _fonts[name] = data.getvalue()
    f = ImageFont.truetype(io.BytesIO(_fonts[name]), size)
    if weight:
        try:
            f.set_variation_by_axes([weight])
        except OSError:
            pass
    return f


def wrap(draw, text, fnt, width, max_lines):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if not line or draw.textlength(trial, font=fnt) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        while " " in lines[-1] and draw.textlength(lines[-1] + "…", font=fnt) > width:
            lines[-1] = lines[-1].rsplit(" ", 1)[0]
        lines[-1] += "…"
    return lines


def front_matter(path):
    match = re.match(r"^---\s*\n(.*?)\n---", path.read_text(encoding="utf-8"), re.S)
    return yaml.safe_load(match.group(1)) if match else {}


def render(meta, out):
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W - 1, H - 1], outline=INK, width=6)
    draw.rectangle([0, 0, W, 14], fill=ACCENT)

    chart = meta.get("og_chart")
    text_w = W - 2 * PAD
    if chart:
        panel = Image.open(ROOT / chart.lstrip("/")).convert("RGB")
        panel.thumbnail((500, H - 2 * PAD - 40), Image.LANCZOS)
        x = W - PAD - panel.width
        y = (H - panel.height) // 2 + 7
        img.paste(panel, (x, y))
        draw.rectangle([x - 2, y - 2, x + panel.width + 1, y + panel.height + 1], outline=INK, width=2)
        text_w = x - 2 * PAD

    y = PAD
    draw.text((PAD, y), "ROMEO MARTINEZ · ROMEO-MZ.GITHUB.IO", font=font("space-grotesk-latin.woff2", 22, 700), fill=MUTED)
    y += 56

    stat = meta.get("og_stat")
    if stat:
        stat_size = 120
        stat_font = font("space-grotesk-latin.woff2", stat_size, 700)
        while draw.textlength(str(stat), font=stat_font) > text_w and stat_size > 56:
            stat_size -= 8
            stat_font = font("space-grotesk-latin.woff2", stat_size, 700)
        draw.text((PAD - 4, y), str(stat), font=stat_font, fill=ACCENT)
        y += int(stat_size * 1.1)
        label = meta.get("og_stat_label")
        if label:
            label_font = font("inter-latin.woff2", 28, 600)
            for line in wrap(draw, str(label), label_font, text_w, 2):
                draw.text((PAD, y), line, font=label_font, fill=INK)
                y += 38
        y += 24

    title_size = 40 if stat else 60
    title_font = font("space-grotesk-latin.woff2", title_size, 700)
    line_h = int(title_size * 1.2)
    max_lines = max(1, min(4, (H - PAD - y) // line_h))
    for line in wrap(draw, str(meta["title"]), title_font, text_w, max_lines):
        draw.text((PAD, y), line, font=title_font, fill=INK)
        y += line_h

    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, optimize=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    for post in sorted((ROOT / "_posts").glob("*.md")):
        meta = front_matter(post)
        image = str(meta.get("image", ""))
        if not image.startswith("/assets/og/"):
            continue
        out = ROOT / image.lstrip("/")
        if out.exists() and not args.force:
            continue
        render(meta, out)
        print(f"{post.name} -> {image}")


if __name__ == "__main__":
    main()
