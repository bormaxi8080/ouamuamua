"""Optional tagged-PDF checks against the matching EPUB. Requires pypdf."""
from collections import Counter
from pathlib import Path
import xml.etree.ElementTree as ET
import zipfile

from pypdf import PdfReader
from pypdf.generic import ArrayObject, DictionaryObject


BOOKS = Path(__file__).resolve().parents[1] / 'output/pdf'
SITE = 'https://bormaxi8080.github.io/ouamuamua/#compare/'


def structure(node):
    """Follow children only. Never recurse through parent and page references."""
    if hasattr(node, 'get_object'):
        node = node.get_object()
    if isinstance(node, ArrayObject):
        for child in node:
            yield from structure(child)
    elif isinstance(node, DictionaryObject):
        if '/S' in node:
            yield node
        if '/K' in node:
            yield from structure(node['/K'])


def compare(book, document, lang):
    root = book.trailer['/Root']
    assert root['/MarkInfo']['/Marked'].value and root['/Lang'] == lang, lang
    tags = list(structure(root['/StructTreeRoot']))
    counts = Counter(item['/S'] for item in tags)
    figures = [item.get('/Alt', '').strip() for item in tags if item['/S'] == '/Figure']
    expected = [img.get('alt', '').strip() for img in document.findall('.//{*}img')]
    assert all(expected) and figures == expected, (lang, 'alternative text or figure order')
    for key in ('Table', 'TH', 'TD'):
        n = len(document.findall('.//{*}' + key.lower()))
        assert n and counts['/' + key] == n, (lang, key, n, counts['/' + key])
    links = [annotation.get_object().get('/A', {}).get('/URI', '')
             for page in book.pages for annotation in page.get('/Annots', [])]
    assert not any(url.startswith('file:') for url in links), (lang, 'local link')
    routes = {url for url in links if url.startswith(SITE)}
    epub = {a.get('href') for a in document.findall('.//{*}a') if a.get('href', '').startswith(SITE)}
    assert routes and routes == epub, (lang, routes ^ epub)
    print(lang, len(book.pages), 'pages,', len(figures), 'figures,', counts['/Table'], 'tables,',
          counts['/TH'], 'header cells,', len(routes), 'comparison routes')
    return routes


def verify(lang):
    base = BOOKS / ('oumuamua-' + lang)
    with zipfile.ZipFile(base.with_suffix('.epub')) as archive:
        document = ET.fromstring(archive.read('OPS/book.xhtml'))
    return compare(PdfReader(base.with_suffix('.pdf')), document, lang)


if __name__ == '__main__':
    ru = verify('ru')
    en = verify('en')
    assert ru == en, ru ^ en
