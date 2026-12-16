"""Regenerate the QR artwork only when the project support URL changes (ReportLab)."""
import json
from pathlib import Path
from reportlab.graphics.barcode import qrencoder

portal = Path(__file__).resolve().parent
url = json.loads((portal / 'src/support.json').read_text())['url']
qr = qrencoder.QRCode(None, qrencoder.QRErrorCorrectLevel.M)
qr.addData(url)
qr.make()
# Four modules of quiet zone on every side, including on a dark reader background.
size = len(qr.modules) + 8
path = ''.join(f'M{x+4} {y+4}h1v1h-1z' for y, row in enumerate(qr.modules)
               for x, dark in enumerate(row) if dark)
(portal.parent / 'img/support-qr.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="148" height="148">\n'
    f'  <rect width="{size}" height="{size}" fill="white"/>\n'
    f'  <path fill="black" d="{path}"/>\n</svg>\n'
)
