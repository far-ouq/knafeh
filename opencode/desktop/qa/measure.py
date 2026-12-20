"""Inspect the native 1200x820 fixture captures with Pillow. Not an AA test."""

from collections import Counter
from pathlib import Path
from statistics import median

from PIL import Image


def luminance(pixel):
    channels = [value / 255 for value in pixel]
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in channels]
    return sum(v * k for v, k in zip(linear, (0.2126, 0.7152, 0.0722)))


def contrast(a, b):
    low, high = sorted((luminance(a), luminance(b)))
    return (high + 0.05) / (low + 0.05)


def sample(image, box):
    x0, y0, x1, y1 = box
    counts = Counter(image.getpixel((x, y)) for x in range(x0, x1) for y in range(y0, y1))
    bg = counts.most_common(1)[0][0]
    fg = max(counts, key=lambda color: contrast(color, bg))
    ratios = [contrast(color, bg) for color in counts.elements() if color != bg]
    if not ratios:
        raise ValueError(f"No foreground in {box}; check the scene and sample coordinates")
    return f"#{bytes(fg).hex()} on #{bytes(bg).hex()}: {max(ratios):.2f} / {median(ratios):.2f}"


# Foreground extrema and all non-background pixels (including anti-aliased edges).
regions = {
    "focus": {
        "Theme": (976, 283, 1062, 305),
        "Ring": (899, 270, 1089, 286),
        "Navigation": (125, 256, 216, 275),
    },
    "code-and-diff": {
        "Comment": (430, 163, 593, 184),
        "Keyword": (430, 188, 465, 205),
        "Removed line": (480, 387, 595, 405),
        "Added line": (480, 435, 595, 452),
        "Removed word": (612, 412, 651, 427),
        "Added word": (613, 461, 682, 477),
    },
}

for prefix in ("", "light-"):
    for scene, boxes in regions.items():
        path = Path(__file__).resolve().parents[1] / "images" / f"{prefix}{scene}.png"
        with Image.open(path) as source:
            if source.size != (1200, 820):
                raise ValueError(f"Check sample coordinates for {path}")
            image = source.convert("RGB")
            for label, box in boxes.items():
                print(prefix + label, sample(image, box))
            if scene == "code-and-diff":
                removed = image.getpixel((800, 396))
                added = image.getpixel((800, 444))
                print(prefix + "line fills, luminance only", f"{contrast(removed, added):.3f}:1")
