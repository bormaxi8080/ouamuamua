"""Portable citations and a directed graph of DOI matches within the catalogue."""
import csv
import json
import re
from bibliography import ROOT

LIB = ROOT / 'research'


def tex(value):
    return re.sub(r'([&%_$#])', r'\\\1', value.replace('{', '').replace('}', ''))


def generate():
    with (LIB/'sources.csv').open(encoding='utf8') as f:
        rows = list(csv.DictReader(f))
    meta = json.loads((LIB/'metadata.json').read_text(encoding='utf8'))
    index = {r['id']: r for r in rows}
    bib, ris, csl, graph = [], [], [], ['digraph publications {', '  rankdir=LR;']
    for r in rows:
        key = r['id']
        d = meta.get(key, {})
        if r['doi'] and d.get('doi','').lower() != r['doi'].lower():
            raise ValueError('Verify Crossref metadata for ' + key)
        names = d.get('authors', [])
        authors = [a.get('literal') or ', '.join(filter(None, (a.get('family'), a.get('given')))) for a in names]
        typ = 'article' if r['doi'] else 'misc'
        title = r['label_en']
        url = r['url']
        fields = {'title': '{'+tex(title)+'}', 'author': ' and '.join(map(tex, authors)),
                  'journal': tex(r['venue_crossref']), 'year': r['year'], 'doi': r['doi'], 'url': url}
        bib.append('@'+typ+'{'+key+',\n'+',\n'.join('  '+k+' = {'+v+'}' for k,v in fields.items() if v)+'\n}\n')
        ris.extend(['TY  - '+('JOUR' if r['doi'] else 'GEN'), 'ID  - '+key, 'TI  - '+title])
        ris.extend('AU  - '+s for s in authors)
        for field, code in [('year','PY'),('venue_crossref','JO'),('doi','DO'),('url','UR')]:
            if r[field]:
                ris.append(code+'  - '+r[field])
        ris.extend(['ER  - ', ''])
        item = {'id': key, 'type': 'article-journal' if r['doi'] else 'webpage', 'title': title, 'URL': url}
        if r['year']:
            item['issued'] = {'date-parts': [[int(r['year'])]]}
        if r['doi']:
            item.update({'DOI': r['doi'], 'container-title': r['venue_crossref'],
                         'author': [{k:v for k,v in a.items() if k!='ORCID'} for a in names]})
            graph.append(f'  {key} [URL="{url}",tooltip={json.dumps(title,ensure_ascii=False)}];')
            for ref in d['cites']:
                if ref == key or not index[ref]['doi']:
                    raise ValueError(ref)
                graph.append('  '+key+' -> '+ref+';')
        csl.append(item)
    for file, lines in [('library.bib',bib), ('library.ris',ris), ('citations.dot',graph+['}'])]:
        (LIB/file).write_text('\n'.join(s.rstrip() if file.endswith('ris') else s for s in lines).rstrip()+'\n', encoding='utf8')
    (LIB/'library.csl.json').write_text(json.dumps(csl, ensure_ascii=False, indent=1)+'\n', encoding='utf8')


if __name__ == '__main__':
    generate()
