"""Provide measured points for the offline spin experiment."""
from measurements import read, DATA
import json

if __name__ == '__main__':
    (DATA.parent / 'lab/photometry.js').write_text(
        'const photometry = '+json.dumps(read('photometry/bannister.csv'), indent=1)+';\n',
        encoding='utf8')
