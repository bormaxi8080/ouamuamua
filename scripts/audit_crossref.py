"""Collect article-level Crossref evidence without replacing the approved catalogue."""
import argparse
import csv
import html
import json
from pathlib import Path
import re
import time
from bibliography import ROOT
from discover import query, normalize, doi_key
from index_doi import updates


def collect(keys):
    records={}
    for i in range(0,len(keys),10):
        batch = keys[i:i+10]
        payload = query('https://api.crossref.org/works',{
            'filter':','.join('doi:'+d for d in batch),'rows':15,
            'select':'DOI,title,published-print,published-online,reference,update-to,relation'})
        items = json.loads(payload)['message']['items']
        if len(items)!=len(batch) or set(batch)!={doi_key(r['DOI']) for r in items}:
            raise ValueError('Unexpected DOI batch')
        records.update({doi_key(r['DOI']):r for r in items})
        time.sleep(1)
    return records


def date(record,field):
    parts = record.get(field,{}).get('date-parts',[[]])[0]
    return '-'.join(str(i).zfill(2) for i in parts)


def main(dest, refresh):
    with (ROOT/'research/sources.csv').open() as f:
        articles={doi_key(r['doi']):r for r in csv.DictReader(f) if r['doi']}
    records=collect(list(articles))
    path=ROOT/'research/metadata.json'
    meta=json.loads(path.read_text())
    rows=[]
    for doi,row in articles.items():
        r=records[doi]
        key=row['id']
        plain=html.unescape(re.sub('<[^>]+>','',r['title'][0]))
        match = normalize(plain)==normalize(row['title_crossref'])
        cites={articles[d]['id'] for entry in r.get('reference',[])
               if (d:=doi_key(entry.get('DOI'))) in articles} - {key}
        if set(meta[key]['cites'])!=cites:
            print(key,'new',sorted(cites-set(meta[key]['cites'])),'lost',sorted(set(meta[key]['cites'])-cites))
        meta[key]['cites']=sorted(cites)
        rows.append([key,doi,match,date(r,'published-print'),date(r,'published-online'),
                     len(cites),' | '.join(updates(r))])
    with dest.open('x',encoding='utf-8',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow('id doi title_match print online citations_in_sample updates'.split())
        out.writerows(rows)
    if refresh:
        path.write_text(json.dumps(meta,ensure_ascii=False,indent=1)+'\n')


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('dest',type=Path)
    cli.add_argument('--refresh-citations',action='store_true')
    args=cli.parse_args()
    main(args.dest,args.refresh_citations)
