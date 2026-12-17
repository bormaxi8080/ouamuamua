"""Index user-supplied local PDFs without distributing their text (optional pypdfium2)."""
import argparse
import csv
import hashlib
from pathlib import Path
import re
import unicodedata

from bibliography import ROOT


def tokens(text):
    return set(re.findall(r'[^\W_]{3,}', unicodedata.normalize('NFKC',text).casefold()))


def inspect(source, pdf, url):
    import pypdfium2 as pdfium
    with pdfium.PdfDocument(pdf) as document:
        pages = []
        for page in document:
            content=page.get_textpage()
            pages.append(content.get_text_bounded())
            content.close()
            page.close()
    words = tokens(source['label_en'])
    overlap = len(words & tokens(pages[0]))/max(1,len(words))
    version = ''
    if 'arxiv.org/' in url:
        ident = re.search(r'\d{4}\.\d+',url)[0]
        hit = re.search(re.escape(ident)+r'v\d+',pages[0])
        if hit:
            version=hit[0]
            url='https://arxiv.org/pdf/'+version
    def find(expr):
        return ' '.join(str(i) for i,p in enumerate(pages,1) if re.search(expr,p,re.I))
    return dict(url=url,arxiv=version,pages=len(pages),sha256=hashlib.sha256(pdf.read_bytes()).hexdigest(),
                title_overlap=round(overlap,3),text_pages=sum(len(tokens(p))>20 for p in pages),
                methods=find(r'\b(?:methods?|methodology|observations?|data reduction)\b'),
                conclusions=find(r'\b(?:conclusions?|summary|discussion)\b'),
                notices=find(r'\b(?:errat(?:um|a)|corrigendum|retraction|author correction)\b'))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory',type=Path,help='ID.pdf and optional ID.url with the precise open URL')
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    with (ROOT/'research/sources.csv').open(encoding='utf8') as f:
        records=list(csv.DictReader(f))
    with args.output.open('x',encoding='utf8',newline='') as f:
        fields='id stage url arxiv pages sha256 title_overlap text_pages methods conclusions notices'.split()
        writer=csv.DictWriter(f,fieldnames=fields,lineterminator='\n')
        writer.writeheader()
        for row in records:
            key=row['id']
            pdf=args.directory/(key+'.pdf')
            link=pdf.with_suffix('.url')
            url=link.read_text().strip() if link.exists() else row['additional_url'] or row['url']
            result=dict(id=key,stage='metadata' if row['doi'] else 'other',url=row['url'])
            if pdf.exists():
                if not url.startswith('https://') or 'token=' in url.lower():
                    raise ValueError(key + ': expected public source')
                result.update(inspect(row,pdf,url.split('#')[0].replace('arxiv.org/abs/','arxiv.org/pdf/')))
                result['stage']='text-index' if result['title_overlap']>=0.65 else 'check-title'
            writer.writerow(result)


if __name__=='__main__':
    main()
