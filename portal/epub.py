"""Pack a reflowable EPUB 3.3 edition with local figures and a navigation document."""
import json
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from html import escape

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from webdata import release_date

def pack(source,target):
    book=json.loads(source.read_text(encoding='utf-8'))
    lang=book['lang']
    title=escape(book['title'])
    uid="urn:oumuamua:"+lang+":"+book['version']
    xhtml='http://www.w3.org/1999/xhtml'
    contents='Содержание' if lang=='ru' else 'Contents'
    entries=''.join(f'<li><a href="book.xhtml#{section}">{escape(label)}</a></li>' for section,label in book['toc'])
    header=f'<html xmlns="{xhtml}" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="{lang}" lang="{lang}"><head><title>{title}</title><link href="book.css" rel="stylesheet" type="text/css"/></head>'
    nav=header+f'<body><nav epub:type="toc"><h1>{contents}</h1><ol>{entries}</ol></nav></body></html>'
    root=ET.fromstring(book['body'])
    ET.register_namespace('',xhtml)
    for el in root.iter():
        if el.get('class')!='scroll':
            el.attrib.pop('tabindex',None)
        alignment=el.attrib.pop('align',None)
        if alignment in ('left','center','right'):
            el.set('class',(el.get('class','')+' align-'+alignment).strip())
        if el.tag=='{'+xhtml+'}th':
            el.set('scope','col')
        if el.tag=='{'+xhtml+'}img' and not el.get('alt','').strip():
            raise ValueError('Missing image description: '+el.get('src',''))
    page=header+ET.tostring(root,encoding='unicode')+'</html>'
    assets={'book.xhtml':('application/xhtml+xml',page.encode()),
            'nav.xhtml':('application/xhtml+xml',nav.encode()),
            'book.css':('text/css',b'body{line-height:1.5} img{max-width:100%;height:auto} section,nav{break-before:page} nav a{display:block;margin-bottom:.5em} nav b{margin-right:1em} table{font-size:.9em;border-collapse:collapse;max-width:100%}.align-right{text-align:right}.align-center{text-align:center}.align-left{text-align:left}.scroll{max-width:100%;overflow-x:auto}th,td{border:1px solid gray;padding:.35em;min-width:5.4em;hyphens:auto;overflow-wrap:anywhere} a,code{overflow-wrap:anywhere}pre{white-space:pre-wrap}.coffee img{width:9em}.coffee{break-inside:avoid}')}
    for name in book['images']:
        assert '..' not in name and name.startswith(('figures/','img/','docs/plots/'))
        assets[name]=('image/svg+xml' if name.endswith('svg') else 'image/jpeg',(Path('..')/name).read_bytes())
    items=''
    for n,(name,(typ,_)) in enumerate(assets.items()):
        props=' properties="nav"' if name=='nav.xhtml' else ' properties="cover-image"' if name=='img/eso1737a.jpg' else ''
        items+=f'<item id="item{n}" href="{name}" media-type="{typ}"{props}/>'
    date=release_date(Path('../CHANGELOG.md').read_text(),book['version'])
    package=f'''<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="{lang}">
    <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">{uid}</dc:identifier><dc:title>{title}</dc:title>
    <dc:creator>bormaxi8080 and contributors</dc:creator><dc:language>{lang}</dc:language>
    <dc:rights>CC BY 4.0 for original text. See credits for third-party media.</dc:rights>
    <meta property="schema:accessMode">textual</meta>
    <meta property="schema:accessMode">visual</meta>
    <meta property="schema:accessibilityFeature">tableOfContents</meta>
    <meta property="schema:accessibilityFeature">alternativeText</meta>
    <meta property="schema:accessibilityFeature">structuralNavigation</meta>
    <meta property="dcterms:modified">{date}T00:00:00Z</meta></metadata>
    <manifest>{items}</manifest><spine><itemref idref="item0"/></spine></package>'''
    container='<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    with zipfile.ZipFile(target,'w') as z:
        def put(name,data):
            info=zipfile.ZipInfo(name,(2026,1,1,0,0,0))
            z.writestr(info,data,compress_type=zipfile.ZIP_STORED if name=='mimetype' else zipfile.ZIP_DEFLATED)
        put('mimetype','application/epub+zip')
        put('META-INF/container.xml',container)
        put('OPS/package.opf',package)
        for name,(typ,data) in assets.items():
            if name.endswith('.xhtml'):
                ET.fromstring(data)
            put('OPS/'+name,data)

if __name__=='__main__':
    pack(Path(sys.argv[1]),Path(sys.argv[2]))
