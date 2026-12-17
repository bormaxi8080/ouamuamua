"""Render the 2017 flyby from local JPL Horizons samples. Requires Pillow."""
import argparse
import csv
import math
from datetime import date, timedelta
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
START = date(2017, 7, 15)
END = date(2017, 11, 1)
BG, TEXT, MUTED = "#0a1726", "#f3f8fa", "#99b5c8"
ICE, BLUE, GOLD = "#68ebce", "#71affe", "#ffc664"
S = 2


def load():
    tracks = {"1i": {}, "1i-earth": {}}
    with (ROOT / "data/flyby/vectors.csv").open() as stream:
        for row in csv.DictReader(stream):
            key = row["series"]
            if key in tracks:
                # Gregorian midnight in TDB has a half-integer Julian date.
                days = float(row["jd_tdb"]) - 2451544.5
                assert days.is_integer()
                day = date(2000, 1, 1) + timedelta(days=days)
                tracks[key][day] = tuple(float(row[k]) for k in "xyz")
    return [(d, tracks["1i"][d], tracks["1i-earth"][d])
            for d in (START + timedelta(days=i) for i in range((END - START).days + 1))]


def xy(point):
    return (round((281 + 191 * point[0]) * S), round((277 - 191 * point[1]) * S))


def render(font, bold):
    samples = load()
    base = Image.new("RGB", (912*S, 554*S), BG)
    draw = ImageDraw.Draw(base)
    fonts = {}

    def label(x, y, text, size, color=TEXT, heavy=False):
        key = (size, heavy)
        if key not in fonts:
            fonts[key] = ImageFont.truetype(bold if heavy else font, size*S)
        draw.text((x*S, y*S), text, fill=color, font=fonts[key], anchor="lm")

    def circle(center, r, fill=None, outline=None):
        x, y = center
        draw.ellipse((x-r*S, y-r*S, x+r*S, y+r*S), fill, outline, width=S)

    sun = xy((0, 0))
    for radius in (0.5, 1, 1.15):
        circle(sun, round(radius*191), outline="#284052")
    for x, y in [(246, 0), (0, 221)]:
        draw.line((sun[0]-x*S, sun[1]-y*S, sun[0]+x*S, sun[1]+y*S), "#203646", S)
    draw.line((579*S, 32*S, 579*S, 517*S), "#32485b", S)
    label(35, 34, "ECLIPTIC   /   X–Y", 14, MUTED, True)
    label(388, 34, "●  1I", 15, ICE, True)
    label(454, 34, "●  Earth", 15, BLUE, True)
    label(43, 520, "JPL Horizons   ·   1I #16   /   Earth DE441", 14, MUTED)
    label(297, 79, "1 AU", 13, MUTED)
    label(614, 54, "INTERSTELLAR   /   2017", 14, ICE, True)
    label(614, 100, "1I / ʻOumuamua", 30, TEXT, True)
    label(614, 221, "HELIOCENTRIC DISTANCE", 14, GOLD, True)
    label(614, 337, "DISTANCE TO EARTH", 14, BLUE, True)
    label(614, 472, "Projected positions", 17, TEXT)
    label(614, 502, "3D distances   ·   1 day / frame", 15, MUTED)
    paths = [[xy(s[k]) for s in samples] for k in (1, 2)]
    for path, color in zip(paths, ("#346a65", "#34537c")):
        draw.line(path, color, 2*S)
    circle(sun, 15, "#513b26")
    circle(sun, 9, GOLD)
    label(301, 281, "Sun", 15, GOLD, True)
    frames = []
    for i, (day, obj, earth) in enumerate(samples):
        frame = base.copy()
        draw = ImageDraw.Draw(frame)
        for path, color in zip(paths, (ICE, BLUE)):
            if i:
                draw.line(path[:i+1], color, 3*S)
            circle(path[i], 10, BG, color)
            circle(path[i], 5, color)
        label(614, 154, f"{day}   TDB", 21, MUTED)
        label(614, 270, f"{math.hypot(*obj):.3f} AU", 34, TEXT, True)
        label(614, 386, f"{math.dist(obj, earth):.3f} AU", 34, TEXT, True)
        draw.line((614*S, 435*S, 870*S, 435*S), "#32485b", 3*S)
        draw.line((614*S, 435*S, (614+256*i/(len(samples)-1))*S, 435*S), ICE, 3*S)
        small = frame.resize((912, 554), Image.Resampling.LANCZOS)
        if not frames:
            palette = small.quantize(256)
        frames.append(small.quantize(palette=palette, dither=Image.Dither.NONE))
    frames[0].save(ROOT / "img/1i-flyby.gif", save_all=True, append_images=frames[1:],
                   loop=0, duration=[90]*(len(frames)-1)+[1500], optimize=False, disposal=1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--font", default="DejaVuSans.ttf")
    parser.add_argument("--bold", default="DejaVuSans-Bold.ttf")
    args = parser.parse_args()
    render(args.font, args.bold)
