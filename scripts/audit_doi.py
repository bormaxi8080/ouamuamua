"""Read only public works metadata. Run explicitly to generate a dated snapshot."""
import csv
import json
import time
from datetime import datetime, timezone
from pathlib import Path
import sys
from bibliography import ROOT
from discover import query, doi_key


def check(rows):
    results = {}
    keys = [doi_key(row['doi']) for row in rows if row['doi']]
    for offset in range(0,len(keys),30):
        batch = keys[offset:offset+30]
        response = json.loads(query('https://api.openalex.org/works', {
            'filter':'doi:'+'|'.join(batch),
            'select':'id,doi,type,publication_year,is_retracted,is_paratext,open_access',
            'per_page':100}))
        assert response['meta']['count']==len(response['results'])
        for record in response['results']:
            key = doi_key(record['doi'])
            if key not in batch or key in results:
                raise ValueError('Unexpected or ambiguous DOI '+key)
            results[key] = record
        print('Processed',offset+len(batch),'matched',len(results),flush=True)
        time.sleep(1)
    return results


def main(dest):
    with (ROOT/'research/sources.csv').open() as f:
        sources=list(csv.DictReader(f))
    works=check(sources)
    date=datetime.now(timezone.utc).date().isoformat()
    with dest.open('x',newline='',encoding='utf-8') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow('id doi state openalex type year retracted paratext oa date_utc'.split())
        for row in sources:
            doi=doi_key(row['doi'])
            info=works.get(doi,{})
            state='matched' if info else 'missing' if doi else 'no_catalogue_doi'
            out.writerow([row['id'],doi,state,info.get('id'),info.get('type'),info.get('publication_year'),
                          info.get('is_retracted'),info.get('is_paratext'),info.get('open_access',{}).get('oa_status'),date])


if __name__=='__main__':
    main(Path(sys.argv[1]))
