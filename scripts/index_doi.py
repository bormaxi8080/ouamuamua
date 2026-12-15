"""Prepare author and citation metadata for DOI records newly added to sources.csv."""
import argparse
import csv
import json
import re
import time
from urllib.parse import quote

from bibliography import ROOT
from discover import doi_key, query


def updates(record):
    flags=[]
    for field in ['update-to','updated-by']:
        for entry in record.get(field) or []:
            flags.append(field+':'+str(entry.get('type',''))+':'+str(entry.get('DOI','')))
    for name,links in (record.get('relation') or {}).items():
        if any(t in name.lower() for t in ('correct','retract','errat','concern','update')):
            flags.extend(name+':'+str(link.get('id','')) for link in links)
    return sorted(flags)


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--write', action='store_true',help='Update metadata.json after verification')
    cli.add_argument('--refresh',action='store_true',help='Re-read existing DOI references and flag updates')
    args=cli.parse_args()
    f=ROOT/'research/metadata.json'
    data=json.loads(f.read_text(encoding='utf-8'))
    with (ROOT/'research/sources.csv').open(encoding='utf-8') as stream:
        lookup={doi_key(r['doi']):r['id'] for r in csv.DictReader(stream) if r['doi']}
    for doi,key in lookup.items():
        if key in data:
            if doi_key(data[key]['doi'])!=doi:
                raise ValueError('Do not repurpose '+key)
            if not args.refresh:
                continue
        if not re.fullmatch(r'10\.\d{4,9}/\S+',doi):
            raise ValueError('Invalid DOI')
        record=json.loads(query('https://api.crossref.org/works/'+quote(doi,safe='/'),{}))['message']
        if doi_key(record['DOI'])!=doi:
            raise ValueError('Unexpected DOI')
        if flags:=updates(record):
            print('Review publisher updates:', key, flags)
        authors=[]
        for a in record.get('author',[]):
            if a.get('family'):
                authors.append({k:a[k] for k in ('given','family','ORCID') if a.get(k)})
            elif a.get('name'):
                authors.append({'literal':a['name']})
        cited={lookup[d] for x in record.get('reference',[]) if (d:=doi_key(x.get('DOI'))) in lookup}
        data[key]={'doi':record['DOI'],'authors':authors,'cites':sorted(cited-{key})}
        print(key,record.get('title'),len(authors),'authors')
        time.sleep(1.1)
    if args.write:
        f.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n',encoding='utf8')


if __name__=='__main__':
    main()
