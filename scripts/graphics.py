"""Small deterministic SVG helpers for GitHub images. Coordinates use a 980 px canvas."""
from html import escape
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'figures'
INK, MUTED, GRID = '#102345', '#425977', '#dae3ec'
TEAL, BLUE, RED, GOLD = '#007964', '#2758b3', '#b63823', '#cd8304'


class Figure:
    def __init__(self, title, subtitle, height=540):
        self.height = height
        self.elements = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="980" height="{height}" '
            f'viewBox="0 0 980 {height}" role="img">',
            f'<title>{escape(title)}</title><desc>{escape(subtitle)}</desc>',
            '<rect width="100%" height="100%" fill="#fff"/>',
            '<g font-family="DejaVu Sans, Arial, sans-serif">',
        ]
        self.text(36, 44, title, size=26, bold=True)
        self.text(37, 76, subtitle, MUTED, 17)

    def text(self, x, y, value, color=INK, size=16, anchor='start', bold=False):
        self.elements.append(
            f'<text x="{x:.2f}" y="{y:.2f}" fill="{color}" font-size="{size}" '
            f'text-anchor="{anchor}" font-weight="{700 if bold else 400}">{escape(str(value))}</text>')

    def line(self, x, y, a, b, color=GRID, width=1, dashed=False):
        style = ' stroke-dasharray="6 5"' if dashed else ''
        self.elements.append(
            f'<line x1="{x:.2f}" y1="{y:.2f}" x2="{a:.2f}" y2="{b:.2f}" '
            f'stroke="{color}" stroke-width="{width}"{style}/>')

    def curve(self, pairs, color, dashed=False):
        points = ' '.join(f'{x:.2f},{y:.2f}' for x, y in pairs)
        dash = ' stroke-dasharray="9 5"' if dashed else ''
        self.elements.append(f'<polyline fill="none" stroke="{color}" stroke-width="3.3" '
                             f'stroke-linejoin="round" points="{points}"{dash}/>')

    def dot(self, x, y, color, r=5, square=False):
        if square:
            self.elements.append(f'<rect x="{x-r:.2f}" y="{y-r:.2f}" '
                                 f'width="{2*r}" height="{2*r}" fill="{color}"/>')
        else:
            self.elements.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{color}"/>')

    def save(self, name, footer):
        self.text(37, self.height-18, footer, MUTED, 14)
        OUT.mkdir(exist_ok=True)
        (OUT / (name + '.svg')).write_text('\n'.join(self.elements + ['</g>', '</svg>', '']), encoding='utf-8')
