"""Distance and projected path, computed from the same geometric states."""
from datetime import timedelta
from math import dist, hypot
from distances import START, vectors
from graphics import Figure, TEAL, BLUE, MUTED, GOLD


def draw():
    comet, earth = vectors()
    geo = [dist(c, e) for c, e in zip(comet, earth)]
    solar = [hypot(*c) for c in comet]
    near, peri = (series.index(min(series)) for series in (geo, solar))
    fig = Figure("1I/ʻOumuamua   /   Distance from Earth and Sun",
                 "Geometric distance in au   ·   1 Aug 2017 — 2 Jan 2018   ·   TDB")
    x = lambda i: 75 + i * 860 / (len(geo)-1)
    y = lambda d: 443 - d * 108
    for j in range(7):
        fig.line(75, y(j/2), 935, y(j/2))
        fig.text(60, y(j/2)+5, f'{j/2:g}', MUTED, anchor='end')
    for i in [0, 124, 244, 368, 488, 616]:
        t = START + timedelta(hours=6*i)
        month = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[t.month-1]
        fig.text(x(i), 473, f'{t.day} {month}', MUTED, anchor='middle')
    for data, color, dash in [(geo, BLUE, False), (solar, TEAL, True)]:
        fig.curve(((x(i), y(d)) for i, d in enumerate(data)), color, dash)
    for index, data, color, label, dx, dy in [
            (near, geo, BLUE, '14 Oct  ·  0.162 au', 16, 13),
            (peri, solar, TEAL, '9 Sep  ·  0.256 au', -88, -60)]:
        fig.dot(x(index), y(data[index]), color, 6)
        fig.text(x(index)+dx, y(data[index])+dy, label, color, 16, bold=True)
    fig.line(103, 132, 138, 132, BLUE, 3)
    fig.text(150, 138, 'Earth', BLUE, 18, bold=True)
    fig.line(238, 132, 273, 132, TEAL, 3, True)
    fig.text(285, 138, 'Sun', TEAL, 18, bold=True)
    fig.save('distance', 'NASA/JPL Horizons  ·  JPL #16 / DE441  ·  Minimum samples on a 6-hour grid, rounded to 0.001 au')

    fig = Figure("The 2017 passage   /   Ecliptic projection",
                 "Heliocentric X and Y in au   ·   J2000   ·   Equal scales   ·   1 Aug 2017 — 2 Jan 2018", 650)
    x = lambda v: 220 + v*240
    y = lambda v: 365 - v*240
    for j in range(-1, 6):
        fig.line(x(j/2), 110, x(j/2), 585)
        fig.text(x(j/2), 608, f'{j/2:g}', MUTED, anchor='middle')
    for j in range(-1, 3):
        fig.line(84, y(j/2), 932, y(j/2))
        fig.text(68, y(j/2)+5, f'{j/2:g}', MUTED, anchor='end')
    for data, color in [(earth, BLUE), (comet, TEAL)]:
        fig.curve(((x(i), y(j)) for i, j, _ in data), color, color == BLUE)
        i, j, _ = data[near]
        fig.dot(x(i), y(j), color, 6)
    fig.text(136, 572, '1I   /   Aug', TEAL, bold=True)
    fig.text(386, 573, 'Earth   /   Aug', BLUE, bold=True)
    fig.text(805, 146, '1I   /   Jan', TEAL, bold=True)
    fig.text(190, 112, 'Earth   /   Jan', BLUE, bold=True)
    fig.dot(x(0), y(0), GOLD, 9)
    fig.text(238, 383, 'Sun', bold=True)
    fig.line(465, 267, 524, 316, MUTED)
    fig.text(531, 321, '14 Oct   /   18:00 TDB', bold=True)
    fig.text(531, 346, '3D separation ≈ 0.162 au', MUTED)
    fig.save('orbit', 'NASA/JPL Horizons  ·  JPL #16 / DE441  ·  The Z coordinate is hidden. An apparent crossing need not be a close approach.')


if __name__ == '__main__':
    draw()
