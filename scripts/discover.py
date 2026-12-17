"""Collect *candidates* from public indexes. Never edits the accepted catalogue."""
import argparse
import csv
from datetime import date, timedelta, datetime, timezone
import html
import json
import os
from pathlib import Path
import re
import sys
import time
import unicodedata
from urllib.parse import urlencode
from urllib.request import build_opener, Request, HTTPRedirectHandler
from urllib.error import HTTPError
from xml.etree import ElementTree as ET

from bibliography import ROOT

QUERIES = ('Oumuamua', '2I/Borisov', '3I/ATLAS')
SOURCES = ('crossref', 'openalex', 'arxiv', 'ads')


class DirectOnly(HTTPRedirectHandler):
    """Do not forward authentication on a redirect."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def normalize(title):
    return re.sub(r'[\W_ʻʼ]+', '', unicodedata.normalize('NFKC',title).casefold())


def doi_key(value):
    return re.sub(r'^(https?://(dx\.)?doi\.org/|doi:\s*)','', (value or '').strip().lower())


def identifiers(title, doi, url):
    keys=set()
    if doi:
        key = doi_key(doi)
        keys.add('doi:'+key)
        preprint = re.fullmatch(r'10\.48550/arxiv\.(\d{4}\.\d+)(?:v\d+)?',key)
        if preprint:
            keys.add('arxiv:'+preprint[1])
    if title:
        keys.add('title:'+normalize(title))
    match=re.search(r'arxiv.org/(?:abs|pdf)/(\d{4}\.\d+)',url,re.I)
    if match:
        keys.add('arxiv:'+match[1])
    return keys


def queries(source,since):
    for term in QUERIES:
        if source=='crossref':
            yield 'https://api.crossref.org/works', {
                'query.title':term,'rows':60,'sort':'published','order':'desc',
                'filter':'from-pub-date:'+since,'select':'DOI,title,published,URL,type'}
        elif source=='openalex':
            yield 'https://api.openalex.org/works', {
                'filter':'from_publication_date:'+since+',title.search:'+term,
                'per_page':60,'sort':'publication_date:desc','select':'title,id,doi,publication_date,type'}
        elif source=='arxiv':
            yield 'https://export.arxiv.org/api/query', {
                'search_query':'ti:"'+term+'"','max_results':40,'sortBy':'submittedDate','sortOrder':'descending'}
        elif source=='ads':
            yield 'https://api.adsabs.harvard.edu/v1/search/query', {
                'q':'title:"'+term+'" AND year:['+since[:4]+' TO *]',
                'fl':'title,doi,bibcode,pubdate,doctype','rows':60,'sort':'date desc'}


def query(base,params):
    headers={'User-Agent':'OumuamuaResearch/2.3 (+https://github.com/bormaxi8080/ouamuamua)'}
    if base.startswith('https://api.adsabs.'):
        headers['Authorization']='Bearer '+os.environ['ADS_TOKEN']
    if base.startswith('https://api.openalex.') and os.environ.get('OPENALEX_API_KEY'):
        params={**params,'api_key':os.environ['OPENALEX_API_KEY']}
    request=Request(base+'?'+urlencode(params),headers=headers)
    with build_opener(DirectOnly()).open(request,timeout=30) as response:
        return response.read(8_000_000)


def parse(source,raw):
    if source=='arxiv':
        for node in ET.fromstring(raw).findall('{*}entry'):
            url=node.findtext('{*}id','').replace('http:','https:')
            if url.endswith('/api/errors') or 'api/errors' in url:
                raise ValueError('arXiv response error')
            yield (node.findtext('{*}title',''),node.findtext('{*}published','')[:10],
                   node.findtext('{*}doi',''),url,'preprint')
        return
    data=json.loads(raw)
    if source=='crossref':
        for row in data['message']['items']:
            parts=row.get('published',{}).get('date-parts',[[]])[0]
            when='-'.join(str(i).zfill(2) for i in parts)
            yield (row.get('title') or [''])[0],when,row.get('DOI'),row.get('URL'),row.get('type')
    elif source=='openalex':
        for row in data['results']:
            yield row.get('title'),row.get('publication_date'),row.get('doi'),row.get('id'),row.get('type')
    elif source=='ads':
        for row in data['response']['docs']:
            yield ((row.get('title') or [''])[0],row.get('pubdate'),(row.get('doi') or [''])[0],
                   'https://ui.adsabs.harvard.edu/abs/'+row['bibcode'],row.get('doctype'))


def review_signals(records, catalogue):
    """Retain version and correction leads BEFORE title-based deduplication."""
    by_key = {}
    for r in catalogue:
        for key in identifiers(r['label_en'],r['doi'],r['url']) | identifiers('',None,r['additional_url']):
            by_key.setdefault(key,set()).add(r['id'])
    leads = []
    for source,(title,when,doi,url,kind) in records:
        name = ' '.join(html.unescape(re.sub('<[^>]*>','',title or '')).split())
        keys = identifiers(name,doi,url or '')
        matches = sorted({k for key in keys for k in by_key.get(key,[])})
        flags = []
        if re.search(r'\b(correction|errata|erratum|corrigendum|retract(?:ed|ion)|expression of concern)\b',name,re.I):
            if matches or any(normalize(term) in normalize(name) for term in QUERIES):
                flags.append('check-notice')
        if matches and doi and 'doi:'+doi_key(doi) not in by_key:
            flags.append('check-other-doi')
        if matches and source=='arxiv' and re.search(r'v[1-9]\d*$',url or ''):
            flags.append('check-version')
        if flags:
            leads.append(dict(source=source,date=when,title=name,doi=doi_key(doi),url=url,
                              related_ids=matches,review=flags))
    return leads


def screen(records,known,since,until):
    result=[]
    for source,(title,when,doi,url,kind) in records:
        title=' '.join(html.unescape(re.sub('<[^>]*>','',title or '')).split())
        if not any(normalize(term) in normalize(title) for term in QUERIES):
            continue
        # ADS sometimes knows only the month or year. Preserve the actual precision.
        if source=='ads' and when:
            when = re.sub(r'(?:-00)+$', '', when)
        if not when or when < since[:len(when)] or when > until:
            continue
        doi=doi_key(doi)
        if doi and not re.fullmatch(r'10\.\d{4,9}/\S+',doi):
            doi=''
        url=url or ''
        ids=identifiers(title,doi,url)
        if ids & known:
            continue
        if doi:
            url='https://doi.org/'+doi
        if not url.startswith('https://'):
            continue
        known.update(ids)
        result.append(dict(source=source,date=when,title=title,type=kind,doi=doi,url=url))
    return sorted(result,key=lambda r:(r['date'],r['title']),reverse=True)


def page_params(source, params, index):
    """Zero-based page, bounded by the caller to protect public endpoints."""
    field, limit, origin = {
        'crossref': ('offset','rows',0), 'ads': ('start','rows',0),
        'openalex': ('page','per_page',1), 'arxiv': ('start','max_results',0)
    }[source]
    size = params[limit]
    return {**params,field:(index+origin if origin else size*index)},size


def main():
    now=datetime.now(timezone.utc).date()
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--since',type=date.fromisoformat,default=now-timedelta(days=62))
    p.add_argument('--sources',nargs='+',choices=SOURCES,default=SOURCES)
    p.add_argument('--pages',type=int,choices=range(1,6),default=2)
    args=p.parse_args()
    if args.since>now or args.out.resolve().is_relative_to(ROOT):
        p.error('Choose an existing date range and an output directory outside this repository')
    known=set()
    with (ROOT/'research/sources.csv').open(encoding='utf8') as f:
        catalogue=list(csv.DictReader(f))
        for row in catalogue:
            known.update(identifiers(row['label_en'],row['doi'],row['url']))
            known.update(identifiers('',None,row['additional_url']))
    status={}
    raw=[]
    successes=0
    for source in args.sources:
        if source=='ads' and not os.environ.get('ADS_TOKEN'):
            status[source]='skipped: missing ADS_TOKEN'
            continue
        for term,(base,params) in zip(QUERIES,queries(source,args.since.isoformat()),strict=True):
            try:
                for page in range(args.pages):
                    opt,size = page_params(source,params,page)
                    key = f'{source} {term} p{page+1}'
                    rows=list(parse(source,query(base,opt)))
                    status[key]=len(rows)
                    raw.extend((source,row) for row in rows)
                    successes+=1
                    print(key, len(rows), flush=True)
                    if len(rows)<size or page+1==args.pages:
                        break
                    time.sleep(3.2 if source=='arxiv' else 1.1)
            except HTTPError as e:
                status[key]='HTTP '+str(e.code)
                e.close()
                if e.code == 429:
                    print('Rate limited, skipping remaining queries for', source, flush=True)
                    break
            except (OSError,ValueError,KeyError,TypeError,IndexError,ET.ParseError) as e:
                status[key]=type(e).__name__
            time.sleep(3.2 if source=='arxiv' else 1.1)
    leads=review_signals(raw,catalogue)
    candidates=screen(raw,known,args.since.isoformat(),now.isoformat())
    args.out.mkdir(parents=True,exist_ok=True)
    report={'since':args.since.isoformat(),'until':now.isoformat(),'queries':status,'candidates':len(candidates),'signals':len(leads)}
    for name,data in [('candidates',candidates),('signals',leads),('status',report)]:
        (args.out/(name+'.json')).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n',encoding='utf8')
    print(json.dumps(report,indent=2))
    return 0 if successes else 1


if __name__=='__main__':
    sys.exit(main())
