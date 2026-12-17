"""Offline integrity checks for the publication, including its numerical reference points."""
import csv
import hashlib
from html.parser import HTMLParser
import json
import math
from pathlib import Path
import re
import unittest
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

from claims import calculate, validate
from discover import review_signals, page_params, parse, screen, identifiers, queries
from bibliography import ROOT, SECTIONS, render
from links import verdict
from events import closest
from assist import patch, GM, R
from measurements import read
from index_doi import updates
from webdata import payload, versioned_index, release_date


def text(path):
    return (ROOT / path).read_text(encoding="utf-8")


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.controls = []

    def handle_starttag(self, tag, attrs):
        for key, val in attrs:
            if key == "id":
                self.ids.append(val)
            elif key == "aria-controls":
                self.controls.append(val)
            elif key in ("href", "src", "data-file"):
                self.links.append(val)


class Publication(unittest.TestCase):
    def test_print_plots_are_valid_svg(self):
        plots = {f.stem:f for f in (ROOT/'docs/plots').glob('*.svg')}
        self.assertTrue({'co-audit', 'carbon', 'miri-rings', 'swan-recovery','swan-fields','miri-transfer','methane-window','mixtures','nrs2-coverage',
                         'spin-water','joint-dh','star-blur','swan-scale','dust-clusters','paired-blocks','channel-shifts','dust-orders','water-depth','scan-clock'} <= plots.keys())
        for name, path in plots.items():
            with self.subTest(name=name):
                self.assertEqual(ET.parse(path).getroot().tag, '{http://www.w3.org/2000/svg}svg')

    def test_gemini_raw(self):
        frames = read('observations/gmos.csv')
        self.assertEqual(len(frames),10)
        self.assertEqual(len(read('observations/gmos-inputs.csv')),23)
        targets = {r['frame'] for r in frames if r['counts_e']}
        self.assertEqual(targets,{'0044','0045','0046','0047','0070','0071'})
        for r in frames:
            if r['frame'] in targets:
                change = 100*(float(r['counts_e'])/float(r['canfar_e'])-1)
                self.assertAlmostEqual(change,float(r['change_pct']),places=3)
                self.assertLess(abs(change),.5)
        tails=read('observations/tails.csv')
        self.assertEqual(len(tails),288)
        for id_ in targets:
            by_frame = [r for r in tails if r['frame']==id_]
            self.assertEqual({(int(r['angle_deg']),float(r['tail_ratio'])) for r in by_frame},
                             {(i,j) for i in range(0,360,45) for j in (0,.05,.1,.2,.4,.8)})
            self.assertEqual(len({r['detections'] for r in by_frame if r['tail_ratio']=='0'}),1)
            for r in by_frame:
                self.assertTrue(0<=int(r['detections'])<=int(r['validation']))
                self.assertLess(float(r['target_score']),float(r['threshold']))
                self.assertEqual(float(r['peak_e_arcsec2'])==0,r['tail_ratio']=='0')

    def test_niri_reduction(self):
        alternatives=read('observations/niri-combinations.csv')
        self.assertEqual(len(alternatives),231)
        self.assertEqual([(r['skip_a'],r['skip_b']) for r in alternatives if int(r['consistent'])],[('48','52')])
        raw=read('observations/niri.csv')
        self.assertEqual(len(raw),40)
        self.assertEqual(len(read('observations/niri-inputs.csv')),66)
        self.assertEqual([r['frame'] for r in raw if r['status']=='excluded'],['52'])
        self.assertEqual([r['frame'] for r in raw if r['status']=='outside-series'],['48'])
        self.assertEqual(sum(r['status']=='standard' for r in raw),18)
        zp=read('observations/niri-zp.csv')
        stacks=read('observations/niri-stacks.csv')
        self.assertEqual(len(stacks),15)
        samples=read('observations/niri-frames.csv')
        self.assertEqual(len(samples),100)
        for s in samples:
            self.assertNotIn(s['frame'],['48','52'])
            self.assertAlmostEqual(float(s['aperture_sum'])-float(s['background_per_px'])*int(s['pixels']),
                                   float(s['counts']),places=2)
        for r in stacks:
            flux=[float(s['counts']) for s in samples if s['stack']==r['stack'] and s['radius_px']==r['radius_px']]
            self.assertEqual(len(flux),int(r['n']))
            self.assertLess(abs(sum(flux)/len(flux)-float(r['mean_counts'])),.01)
        for i,m in enumerate(read('photometry/manifest.csv')[:3],1):
            run=[r for r in raw if r['group']==str(i) and r['status']=='used']
            n=len(run)
            self.assertEqual(n,6 if i==3 else 7)
            self.assertTrue(all(float(r['correlation'])>.30 and int(r['stars'])>0 for r in run))
            mid=sum(float(r['mjd_header'])+float(r['exptime_s'])/172800 for r in run)/n
            self.assertLess(abs(mid-float(m['mjd_header']))*86400,.01)
            self.assertGreater(abs(mid-sum(float(r['mid_ut']) for r in run)/n)*86400,190)
            for r in stacks:
                if r['stack']!=str(i):
                    continue
                z=[float(v['zp']) for v in zp if v['radius_px']==r['radius_px']]
                self.assertEqual(len(z),2)
                mag=sum(z)/2-2.5*math.log10(float(r['counts'])/120.001)
                self.assertAlmostEqual(mag,float(r['j_mko']),places=3)
                self.assertGreater(float(r['partial_sigma']),0)

    def test_acam_reduction(self):
        for row in read('observations/sky-inputs.csv'):
            self.assertEqual(hashlib.sha256((ROOT/'data/observations'/row['file']).read_bytes()).hexdigest(),row['csv_hash'])
        frames = read('observations/acam.csv')
        self.assertEqual(len(frames),53)
        self.assertEqual({r['file'] for r in read('observations/acam-inputs.csv')},{r['name'] for r in frames})
        stars = read('observations/acam-stars.csv')
        for r in frames:
            count = sum(int(k['used']) for k in stars if k['name']==r['name'])
            self.assertEqual(int(r['stars']),count)
            self.assertGreaterEqual(count,3)
            self.assertLess(float(r['rms_px']),3)
        rows = read('observations/acam-stacks.csv')
        self.assertEqual({(int(r['run']),int(r['radius_px'])) for r in rows},
                         {(i,j) for i in range(1,8) for j in (4,6,8)})
        for r in rows:
            snr=float(r['snr_sky'])
            self.assertAlmostEqual(snr,float(r['flux25'])/float(r['sky_sigma25']),places=2)
            self.assertEqual(bool(r['mag_ps1']),snr>3)
            if r['run'] in ('6','7'):
                self.assertFalse(r['mag_ps1'])
            if r['mag_ps1']:
                self.assertAlmostEqual(float(r['mag_ps1']),25-2.5*math.log10(float(r['flux25'])),places=2)
            curve=[int(r['validation'])]+[int(r['recovered_'+str(m)]) for m in (22,23,24,25)]+[int(r['false'])]
            self.assertEqual(curve,sorted(curve,reverse=True))

    def test_hubble_exposures(self):
        frames = read('observations/hst.csv')
        data = [r for r in read('astrometry/residuals.csv') if r['mpc']=='250']
        epochs = {r['source_row']:float(r['jd_ut'])-2400000.5 for r in data}
        self.assertEqual(len(frames),45)
        self.assertEqual({r['source_row'] for r in frames if r['source_row']},set(epochs))
        self.assertEqual(len({r['id'] for r in frames}),45)
        self.assertEqual(sum(bool(r['source_row']) for r in frames),30)
        for r in frames:
            mid = (float(r['start_mjd'])+float(r['end_mjd']))/2
            self.assertAlmostEqual(mid,float(r['mid_mjd']),places=8)
            self.assertEqual((r['filter'],r['moving'],float(r['exptime_s'])),('F350LP','T',380))
            self.assertTrue(r['mast'].endswith(r['id']+'_flc.fits'))
            if r['source_row']:
                err = (epochs[r['source_row']]-mid)*86400
                self.assertLess(abs(err),.02)
                self.assertAlmostEqual(err,float(r['position_minus_mid_s']),places=4)
            else:
                self.assertIn(r['visit'],('05','07','09'))
                self.assertFalse(r['position_minus_mid_s'])
                self.assertGreater(min(abs(t-mid) for t in epochs.values())*86400,3000)
        sky = read('observations/hst-sky.csv')
        self.assertEqual({(r['id'],int(r['radius_px'])) for r in sky},
                         {(r['id'],n) for r in frames for n in (2,3,5)})
        self.assertTrue(all(12 <= int(r['used']) <= int(r['attempted']) and
                            float(r['sky_sigma_e'])>0 for r in sky))
        self.assertEqual(len(read('observations/hst-inputs.csv')),135)

    def test_claims(self):
        rows = json.loads(text('research/claims.json'))
        by_id = {r['id']:r for r in rows}
        result = calculate(rows)
        self.assertEqual(result['orbit-sheet'],209)
        self.assertEqual(result['residual-sheet'],30)
        self.assertAlmostEqual(result['co-revised']/result['co-original'],100)
        self.assertAlmostEqual(result['methane-journal'],0.15)
        self.assertEqual(by_id['water-lines']['kind'],'lower')
        for field,invalid in [('version',''),('locator',''),('unit',''),('url',''),('kind','measurement'),
                              ('source','C86'),('value',0),('related',['bad'])]:
            with self.subTest(field=field),self.assertRaises(ValueError):
                validate([{**rows[0],field:invalid}]+rows[1:])
        meta=json.loads(text('research/metadata.json'))
        links=json.loads(text('research/relations.json'))
        for item in links:
            self.assertIn(item['source'],meta)
            for key in ('first','second'):
                if item[key]:
                    self.assertIn(by_id[item[key]]['source'],[item['source'],item['target']])
            self.assertTrue(item['en'] and item['ru'] and item['url'].startswith('https://'))
        conversion=next(r for r in links if r['source']=='O06')
        self.assertEqual((conversion['kind'],conversion['target']),('conversion','H18'))
        correction=next(r for r in links if r['source']=='C43')
        self.assertEqual(correction['url'],'https://doi.org/10.1038/s41550-021-01367-3')
        self.assertEqual(correction['kind'],'correction')
        self.assertIn('unchanged',correction['en'])

    def test_robustness(self):
        cases = read('fit/sensitivity.csv')
        self.assertEqual(len(cases),31)
        accepted = [r['mpc'] for r in read('fit/angles.csv') if r['accept']=='1']
        self.assertEqual({r['variant'][5:] for r in cases[3:]},set(accepted))
        for r in cases[3:]:
            self.assertEqual(int(r['n']),209-accepted.count(r['variant'][5:]))
        for row,expected in zip(cases,[4.895736,3.178044,4.832983]):
            self.assertAlmostEqual(float(row['A1']), expected, places=4)
        samples = sorted(float(r['A1_um_s2']) for r in read('fit/nonlinear.csv'))
        self.assertEqual(len(samples),256)
        self.assertLess(samples[6],4.65)
        self.assertTrue(5.1 < samples[-7] < 5.25)

    def test_injection(self):
        times = read('gmos/headers.csv')
        self.assertEqual(len(times),10)
        bad = [r['filename'][13:17] for r in times if abs(float(r['duration_s'])-float(r['exptime_s']))>1]
        self.assertEqual(bad,['0045','0046'])
        trials = read('gmos/injection.csv')
        self.assertEqual(len(trials),36)
        for i,n in enumerate((21,36,63,165,244,348)):
            self.assertEqual(sum(int(r['validation']) for r in trials[i::6]),348)
            self.assertEqual(sum(int(r['detections']) for r in trials[i::6]),n)

    def test_review(self):
        source=list(csv.DictReader(text('research/sources.csv').splitlines()))
        texts=list(csv.DictReader(text('research/fulltext.csv').splitlines()))
        self.assertEqual([r['id'] for r in texts],[r['id'] for r in source])
        self.assertEqual(sum(bool(r['sha256']) for r in texts),157)
        for r in texts:
            if not r['sha256']:
                self.assertFalse(r['pages'])
                continue
            self.assertRegex(r['sha256'],r'^[0-9a-f]{64}$')
            self.assertTrue(0<int(r['text_pages'])<=int(r['pages']))
            for key in ('methods','conclusions','notices'):
                self.assertTrue(all(1<=int(p)<=int(r['pages']) for p in r[key].split()))
        self.assertEqual({r['id'] for r in texts if r['notices']},{'O19','C84'})
        self.assertIn('11',next(r['notices'] for r in texts if r['id']=='O19'))
        queue=list(csv.DictReader(text('research/candidate-review.csv').splitlines()))
        incoming={item['doi'] for day in ('15','17') for item in json.loads(text(
            'research/runs/2026-12-'+day+'/candidates.json'))}
        self.assertEqual({r['doi'] for r in queue},incoming)
        self.assertEqual(len(queue),len(incoming))
        self.assertTrue(all(r['status'] and r['registry'] for r in queue))

    def test_screened(self):
        rows = list(csv.DictReader(text('research/sources.csv').splitlines()))
        review = list(csv.DictReader(text('research/selection.csv').splitlines()))
        by_id = {r['id']:r for r in rows}
        archive = json.loads(text('research/runs/2026-12-15/candidates.json'))
        self.assertEqual({r['doi'] for r in review},{r['doi'] for r in archive})
        self.assertEqual(len([r for r in review if r['id']]),10)
        for r in review:
            if r['id']:
                self.assertEqual(by_id[r['id']]['doi'],r['doi'])
        for key in ['use_ru','note_en']:
            self.assertEqual(len({r[key] for r in rows[65:178]}),113)
        for provider,param,expected in [('ads','start',60),('crossref','offset',60),
                                         ('arxiv','start',40),('openalex','page',2)]:
            _,opt = next(queries(provider,'2026-10-01'))
            newer,_ = page_params(provider,opt,1)
            self.assertEqual(newer[param],expected)
            self.assertNotIn(param,opt)

    def test_nrs2_manifest(self):
        entries=read('reduction/detector.csv')
        blocks=read('reduction/dark.csv')
        self.assertEqual(len(entries),20)
        self.assertEqual(len(blocks),80)
        self.assertEqual(len({r['sha256'] for r in entries}),20)
        self.assertEqual(len({r['first'] for r in blocks}),80)
        for r in blocks:
            self.assertRegex(r['sha256'],r'^[a-f0-9]{64}$')
            self.assertLess(int(r['first']),int(r['last']))
        for clock in read('reduction/clocks.csv'):
            obs=[r for r in entries if r['visit']==clock['visit']]
            self.assertEqual([r['dither'] for r in obs],list('1234'))
            from datetime import datetime
            a=datetime.fromisoformat(clock['nrs1_start'])
            b=datetime.fromisoformat(obs[0]['start'])
            self.assertEqual(min(a,b).time().isoformat('milliseconds'),clock['science_utc'])
            self.assertEqual((b-a).total_seconds(),.064 if int(clock['visit'])>=72 else 0)
            self.assertTrue(all(r['groups']=='11' and r['url'].endswith('/'+r['file']) for r in obs))
            self.assertAlmostEqual(sum(float(r['duration']) for r in obs),float(clock['duration_sum_s'])/2,delta=.01)

    def test_template_alignment(self):
        points=read('systematics/templates.csv')
        fits=read('systematics/shifts.csv')
        self.assertEqual((len(points),len(fits)),(98,120))
        self.assertEqual(sum(int(r['active']) for r in points[1:-1]),91)
        self.assertEqual(len({(r['method'],r['species'],r['pixel'],r['floor']) for r in fits}),120)
        self.assertAlmostEqual(float(points[89]['um']),3.31495139)
        for r in fits:
            self.assertEqual(r['n'],'91')
            self.assertAlmostEqual(float(r['nm']),float(r['pixel'])*.665)
            self.assertAlmostEqual(float(r['reduced']),float(r['chi2'])/85,places=7)
        for f in ('0','0.02','0.05'):
            self.assertEqual(len({r['DH_pct'] for r in fits if r['floor']==f and r['pixel']=='0'}),1)
        for method in ('linear','pchip'):
            for floor,direction in [('0',1),('0.05',-1)]:
                v=[float(r['DH_pct']) for r in fits if r['method']==method and r['species']=='all' and r['floor']==floor]
                self.assertTrue(all(direction*(b-a)>0 for a,b in zip(v,v[1:])))

    def test_swan_seasons(self):
        from statistics import median
        files=read('systematics/sky_files.csv')
        sky=read('systematics/seasons.csv')
        p=read('systematics/profiles.csv')
        self.assertEqual((len(files),len(sky),len(p)),(62,120,500))
        for year,old,new in [('2015',90,2082),('2025',71,2598)]:
            for frame,total in [('0',old),('1',new)]:
                dates=[r for r in sky if r['date'].startswith(year) and r['ecliptic']==frame]
                self.assertEqual(sum(int(r['matches']) for r in dates),total)
                self.assertEqual({int(float(r['roll'])>3) for r in dates},{0,1})
            for side in ['1','-1']:
                bins=[r for r in p if r['year']==year and r['side']==side]
                self.assertEqual(len({(r['pixel'],r['lo']) for r in bins}),125)
                for r in bins:
                    self.assertTrue(float(r['p25'])<=float(r['median'])<=float(r['p75']))
        spectra=read('systematics/response.csv')
        points=read('systematics/photometry.csv')
        self.assertEqual((len(spectra),len(points)),(6,59))
        for row in read('systematics/standards.csv'):
            m,=[r for r in spectra if r['star']==row['star'] and r['tilt']==row['tilt']]
            flux=4*math.pi*float(m['photons'])/1e6
            for yr in ('15','25'):
                value=median(float(r['counts_sr']) for r in points if r['star']==row['star'] and
                             r['side']==row['side'] and r['detected']=='1' and r['date'].startswith('20'+yr))
                self.assertAlmostEqual(flux/value,float(row['gain'+yr]),places=7)
            self.assertAlmostEqual(float(row['ratio']),float(row['signal25'])/float(row['signal15']),places=8)

    def test_velocity_transfer(self):
        fits=read('systematics/transfer.csv')
        self.assertEqual(len(fits),180)
        keys=('visit','um','km','b_kms')
        grids=[{tuple(r[k] for k in keys):r for r in fits if r['nodes']==n} for n in ('96','192')]
        self.assertEqual(len(grids[1]),90)
        self.assertEqual(grids[0].keys(),grids[1].keys())
        for key,p in grids[1].items():
            self.assertLess(abs(float(p['ratio'])-float(grids[0][key]['ratio'])),.000066)
            self.assertTrue(0<float(p['thin'])<=float(p['ratio'])+1e-9)
            if p['um']=='6.391':
                self.assertLess(float(p['ratio']),.55)
                self.assertGreater(float(p['observed']),1)
        self.assertAlmostEqual(float(grids[1]['15','6.117','0','0.3']['ratio']),.261663,places=5)

    def test_neighbor_screen(self):
        inputs=read('systematics/molecules.csv')
        data=read('systematics/neighbors.csv')
        self.assertEqual((len(inputs),len(data)),(20,180))
        counts={}
        for r in data:
            self.assertTrue(0<=float(r['outside'])<=float(r['strength']))
            self.assertGreaterEqual(int(r['total']),int(r['inside']))
            self.assertEqual(counts.setdefault(r['gas'],int(r['inside'])),int(r['inside']))
        self.assertEqual((len(counts),sum(counts.values()),counts['CH4']),(10,610,151))
        self.assertEqual({r['response'] for r in data},{'G','wings'})
        self.assertEqual(len({(r['gas'],r['T_K'],r['width_nm'],r['response']) for r in data}),180)

    def test_dust_quadrature(self):
        from itertools import product
        from statistics import mean,stdev
        seeds=['2019','2027','3037','4079']
        sizes=[.08,.12,.16,.20,.28]
        raw=read('systematics/intensity.csv')
        self.assertEqual(len(raw),160)
        grid={(r['shape'],r['carbon'],r['band'],r['seed'],float(r['radius'])):r for r in raw}
        self.assertEqual(set(grid),set(product(['chain','tetra'],['0','0.25'],'VR',seeds,sizes)))
        old=[r for r in read('repeat/scattering.csv') if r['order']=='8' and r['rotations']=='1024']
        self.assertTrue(old)
        for r in old:
            new=grid[r['shape'],'0',r['band'],'2019',float(r['radius'])]
            for name in 'spSP':self.assertAlmostEqual(float(new[name]),float(r[name]),places=10)
        cases=read('systematics/ensemble.csv')
        self.assertEqual(len(cases),576)
        groups={}
        def key(r):return tuple(r[k] for k in ('shape','carbon','weight','slope','fraction'))
        for r in cases:
            shape,carbon,rule,slope,f=key(r)
            widths={'interval':[.02,.04,.04,.06,.04],'nodes':[1]*5}[rule]
            values=[]
            for k in 'sp':
                intensity=0
                for radius,width in zip(sizes,widths):
                    z=grid[shape,carbon,r['band'],r['seed'],radius]
                    intensity+=width*radius**(2-float(slope))*(float(f)*float(z[k])+(1-float(f))*float(z[k.upper()]))
                values.append(intensity)
            s,p=values
            self.assertAlmostEqual(float(r['pol_pct']),100*(s-p)/(s+p),places=7)
            groups.setdefault(key(r),{})[r['band'],r['seed']]=float(r['pol_pct'])
        summaries=read('systematics/bands.csv')
        self.assertEqual(len(summaries),72)
        self.assertEqual(set(groups),set(map(key,summaries)))
        self.assertEqual(len(groups),72)
        for r in summaries:
            group=groups[key(r)]
            for b in 'VR':
                v=[group[b,s] for s in seeds]
                for prop,func in [('',mean),('sd',stdev),('min',min),('max',max)]:
                    self.assertAlmostEqual(float(r[prop+b]),func(v),places=7)
            good=sum(abs(group['V',s]+1.05)<=.15 and abs(group['R',s]+.82)<=.13 for s in seeds)
            self.assertEqual(int(r['matches']),good)
            self.assertEqual(good,0)

    def test_c03_precision(self):
        rows = read('transfer/ratios.csv')
        self.assertEqual([(r['source'], r['carbon'], r['water']) for r in rows],
                         [('rates','15.9','15.5'), ('shares','41.6','40.6'), ('text','42.4','44.4')])
        for r in rows:
            x, y = float(r['carbon']), float(r['water'])
            for field, delta in [('ratio',0), ('low',-.05), ('high',.05)]:
                self.assertAlmostEqual(float(r[field]), (x+delta)/(y-delta), places=9)
        self.assertLess(float(rows[2]['high']), min(float(r['low']) for r in rows[:2]))
        self.assertLess(abs(1.03-float(rows[2]['ratio'])), .08)

    def test_c03_spectra_and_masks(self):
        records = read('repeat/inputs.csv') + read('transfer/background.csv')
        ranges = read('transfer/ranges.csv')
        self.assertEqual(len(records), 28)
        self.assertEqual(len(ranges), 168)
        self.assertEqual(sum(int(r['length']) for r in ranges), 285231696)
        self.assertEqual({r['file'] for r in records}, {r['file'] for r in read('transfer/centres.csv')})
        for record in records:
            parts = [r for r in ranges if r['file']==record['file']]
            self.assertEqual([r['part'] for r in parts], ['main','SCI','ERRhead','ERR','DQhead','DQ'])
            for part in parts:
                self.assertRegex(part['sha256'], '^[a-f0-9]{64}$')
                self.assertLessEqual(int(part['offset'])+int(part['length']), int(part['sparse_bytes']))
        spectra = read('transfer/spectra.csv')
        self.assertEqual(len(spectra), 10028)
        self.assertTrue(all(float(r['sigma'])>0 and .95<float(r['coverage'])<=1 for r in spectra))
        masks = read('transfer/masks.csv')
        for ref, part, n, kept in [('5','train',88,77),('5','test',89,85),('5','lines',474,361),
                                  ('7','train',90,87),('7','test',61,41),('7','lines',90,58)]:
            group=[r for r in masks if (r['ref'],r['part'])==(ref,part)]
            self.assertEqual(len(group),n)
            peaks={i for i,r in enumerate(group) if max(int(r['positive']),int(r['negative']))>=3}
            self.assertEqual([r['exclude']=='1' for r in group],
                             [any(abs(i-p)<=1 for p in peaks) for i in range(n)])
            self.assertEqual(sum(r['exclude']=='0' for r in group), kept)

    def test_c03_transfer_factors(self):
        bands = read('transfer/bands.csv')
        self.assertEqual(len(bands),62496)
        def key(r, *names):
            return (r['position'],r['part'].replace('water','lines'),*(r[k] for k in names))
        sigma = {key(r,'i'):float(r['sigma']) for r in read('validation/channels.csv')}
        factors = {key(r,'lag','start'):float(r['factor']) for r in bands
                   if r['ref']=='5' and r['model']=='joint'}
        self.assertEqual(len(factors),23004)
        for r in read('validation/covariance.csv'):
            i = int(r['start'])
            j = i+int(r['lag'])
            joint = factors[key(r,'lag','start')]*sigma[key(r)+(str(i),)]*sigma[key(r)+(str(j),)]
            self.assertTrue(math.isclose(joint, float(r['joint']), rel_tol=2e-10))
        self.assertTrue(all(float(r['factor'])>=.1 for r in bands if r['lag']=='0'))

    def test_c03_frozen_prediction(self):
        from statistics import median
        from itertools import combinations, product
        from collections import defaultdict
        keys = 'ref visit part model mask'.split()
        pairs = defaultdict(list)
        scale = {}
        for r in read('transfer/pairs.csv'):
            key = tuple(r[k] for k in keys)
            pairs[key].append(r)
            ref, visit, part, model, mask = key
            self.assertEqual(ref, '5' if visit=='6' else '7')
            pair = ref, model, mask, r['a'], r['b']
            # Training scale cannot depend on the held-out visit or its band.
            self.assertEqual(r['scale'],scale.setdefault(pair,r['scale']))
            n = int(r['dof'])
            self.assertEqual(n,int(r['channels'])-3)
            raw = float(r['raw'])
            self.assertAlmostEqual(raw/float(r['scale']),float(r['calibrated']),places=8)
            self.assertTrue(0<float(r['fraction'])<1)
            self.assertTrue(math.isclose((n-1)*float(r['omitted'])**2,
                                        n*raw**2*(1-float(r['fraction'])),rel_tol=1e-7))
        cases = set(product(('6','71','72','73','74'),('train','test','lines'),
                            ('diagonal','joint','clean'),('all','trim')))
        self.assertEqual({key[1:] for key in pairs}, cases)
        results = read('transfer/summary.csv')
        self.assertEqual(len(results),90)
        self.assertEqual({tuple(r[k] for k in keys) for r in results},set(pairs))
        for r in results:
            group = pairs[tuple(r[k] for k in keys)]
            self.assertEqual([(s['a'],s['b']) for s in group],list(combinations('1234',2)))
            for field in ('raw','calibrated'):
                values = [float(s[field]) for s in group]
                for suffix, f in [('_min',min),('',median),('_max',max)]:
                    self.assertAlmostEqual(float(r[field+suffix]), f(values), places=8)
        for visit, mask, expected in [('72','all',2.466),('72','trim',2.943),('74','all',2.320),('74','trim',.730)]:
            group = pairs['7',visit,'lines','joint',mask]
            self.assertAlmostEqual(median(float(r['calibrated']) for r in group),expected,places=3)
        peak = pairs['7','72','lines','joint','all'][4]
        self.assertAlmostEqual(float(peak['peak_um']),3.330512,places=6)
        self.assertAlmostEqual(float(peak['fraction']),.93518,places=5)

    def test_c03_refits(self):
        from statistics import median
        fits = read('transfer/water.csv')
        self.assertEqual(len(fits),24)
        self.assertTrue(all(r['flags']=='0' for r in fits))
        for model in ('joint','clean','diagonal'):
            for mask,n in [('all','474'),('trim','361')]:
                group=[r for r in fits if (r['model'],r['mask'])==(model,mask)]
                self.assertEqual([r['position'] for r in group],list('1234'))
                self.assertTrue(all(r['channels']==n for r in group))
                if model=='joint':
                    self.assertAlmostEqual(median(float(r['Q27']) for r in group),
                                           .945018 if mask=='all' else 1.096354,places=5)
                if model!='clean' and mask=='all':
                    for r in group:
                        old,=[v for v in read('validation/gls.csv') if v['method']==model and v['position']==r['position']]
                        for field in ('Q27','T_K','chi2_red','opr','shift_nm'):
                            self.assertAlmostEqual(float(r[field]),float(old[field]),delta=1e-5)

    def test_methane_input_replay(self):
        files = read('methane/files.csv')
        self.assertEqual(len({r['member'] for r in files}),16)
        for r in files:
            self.assertRegex(r['sha256'],'^[a-f0-9]{64}$')
        replay, inputs, old = map(read, ['methane/replay.csv','methane/inputs.csv','reduction/channels.csv'])
        self.assertEqual(len(replay),208)
        for r, p, v in zip(replay, inputs, old, strict=True):
            self.assertEqual((r['gas'],r['i']),(p['gas'],p['i']))
            self.assertEqual(r['gas'],v['gas'])
            self.assertEqual(r['region']=='open',v['masked']=='0')
            self.assertAlmostEqual(float(p['output_um'])-float(p['original_um']),.000399,places=8)
            self.assertAlmostEqual(float(p['input_um'])-float(p['original_um']),
                                   .000399 if p['gas']=='CH3D' else 0,places=7)
            for k, other in [('flux','recovered'),('sigma','predicted')]:
                self.assertAlmostEqual(float(v[k+'_uJy']),float(p[k]),delta=.001)
                self.assertAlmostEqual(float(r[other]),float(p[k]),delta=.001)
            if r['gas']=='CH3D':
                self.assertAlmostEqual(float(r['notebook'])-float(r['flux']),float(r['ethane']),delta=1e-7)
                if 3.320<=float(r['um'])<=3.328:
                    self.assertEqual(r['region'],'open')
        self.assertEqual(sum(int(r['train']) for r in replay),38)
        a,b = read('methane/audit.csv')
        self.assertEqual([a['masked'],b['masked'],b['test_n']],['5','34','38'])
        self.assertAlmostEqual(float(b['ethane_factor']),.12807882,places=7)
        self.assertAlmostEqual(float(b['code_gap']),25.576295,places=5)
        self.assertLess(float(b['test_error']),1e-8)
        self.assertLess(float(b['flux_gap']),1e-7)

    def test_methane_reference(self):
        refs, samples, fits, slopes = [read('methane/'+f+'.csv') for f in
                                       ('references','samples','centroids','slopes')]
        self.assertEqual([len(r) for r in (refs,samples,fits,slopes)], [2,312,104,8])
        for r in refs:
            self.assertRegex(r['sha256'],'^[0-9a-f]{64}$')
            self.assertIn('jw0'+r['pid']+'-',r['url'])
        for r in samples:
            self.assertFalse(int(r['dq']) & 1)
            self.assertGreater(float(r['err_mJy']),0)
        for s in slopes:
            lines = {r['line']:r for r in fits if (s['pid'],s['mode'])==(r['pid'],r['mode'])}
            self.assertEqual(len(lines),13)
            for line, r in lines.items():
                n,m = map(int,line.split('-'))
                self.assertAlmostEqual(float(r['rest_um']),1e6/10967758.34/(m**-2-n**-2),places=7)
                self.assertAlmostEqual(299792.458*(float(r['center_um'])/float(r['rest_um'])-1),
                                       float(r['v_kms']),delta=.00002)
            x,y = [{k:float(r[field]) for k,r in lines.items()} for field in ('rest_um','v_kms')]
            slope = (y['8-5']-y['10-5'])/(x['8-5']-x['10-5'])
            self.assertAlmostEqual(slope,float(s['local_kms_um']),places=6)
            self.assertGreater(slope,0)
            pred = y['10-5']+slope*(x['9-5']-x['10-5'])
            self.assertAlmostEqual(pred,float(s['predicted_kms']),places=6)
            self.assertAlmostEqual(y['9-5']-pred,float(s['delta_kms']),places=6)
            self.assertLess(abs(y['9-5']-pred),1)

    def test_methane_sensitivity(self):
        from itertools import product
        table = read('methane/sensitivity.csv')
        cases = {(r['mode'],r['mask'],int(r['degree']),r['wave']):r for r in table}
        self.assertEqual(len(table),216)
        self.assertEqual(len(cases),216)
        for mode, mask, degree in product(('archive','flux','sigma','both'),('soft','cut','edge'),(2,3,4)):
            group = {w:cases[mode,mask,degree,w] for w in ('full','fixed','1125','1492','minus','plus')}
            for w,r in group.items():
                a,b = float(r['scale4']),float(r['scale3d'])
                self.assertAlmostEqual(float(r['dh_pct']),25*2.36*b/(18.56*a),places=8)
                self.assertEqual(r['scale4'],cases['archive',mask,degree,w]['scale4'])
                for base,key in [('full','from_full_pp'),('full' if w=='full' else 'fixed','delta_pp')]:
                    self.assertAlmostEqual(float(r['dh_pct'])-float(group[base]['dh_pct']),float(r[key]),places=8)
                if w in ('1125','1492'):
                    self.assertGreater(float(r['delta_pp']),0)
                    self.assertLess(float(r['delta_pp']),.0009)
                if w!='full':
                    self.assertEqual((r['n4'],r['n3d']),(group['fixed']['n4'],group['fixed']['n3d']))
            self.assertEqual(int(group['full']['n3d']),{'soft':110,'cut':76,'edge':64}[mask])
        for old in read('reduction/weights.csv'):
            if old['grid']=='native' and old['weights']=='archive':
                row = cases['archive','soft',int(old['degree']),'full']
                self.assertAlmostEqual(float(row['dh_pct']),float(old['dh_pct']),delta=.00001)
        for mode,mask,value in [('archive','edge',3.37432),('both','soft',3.05212)]:
            self.assertAlmostEqual(float(cases[mode,mask,2,'full']['dh_pct']),value,places=5)

    def test_swan_archive(self):
        from collections import Counter
        inventory = read('swan/phebus.csv')
        self.assertEqual(len({r['uid'] for r in inventory}),748)
        kinds = Counter()
        for r in inventory:
            kinds[r['uid'].split('phe_misc_')[1].split('_2020')[0]] += 1
            self.assertTrue(2458849.5<=float(r['start_jd'])<2459215.5)
            self.assertLessEqual(float(r['start_jd']),float(r['stop_jd']))
            self.assertEqual(r['access']+r['label']+r['path'],'000')
        self.assertEqual(kinds,{'temperature_reference':366,'primary_current':366,'scanner_position':16})
        self.assertEqual(len(read('swan/deposits.csv')),6)
        self.assertEqual(sum(int(r['urls']) for r in read('swan/collections.csv')),0)
        for r in read('swan/archive.csv'):
            self.assertRegex(r['sha256'],'^[a-f0-9]{64}$')
            self.assertTrue(r['url'].startswith('https://'))

    def test_swan_neighbours(self):
        cat = read('swan/td1.csv')
        rings = read('swan/rings.csv')
        self.assertEqual((len(cat),len(rings)),(408,40))
        for r in cat:
            cos = math.cos(math.radians(float(r['east'])))*math.cos(math.radians(float(r['north'])))
            self.assertAlmostEqual(cos,math.cos(math.radians(float(r['r']))),places=9)
        for r in rings:
            band = r['band']
            fields = [p for p in cat if p['star']==r['star']]
            src, = [p for p in fields if p['target']=='1']
            self.assertLess(float(src['r']),.02)
            near = [p for p in fields if p!=src and float(r['low'])<float(p['r'])<=float(r['high'])]
            good = [p for p in near if p['f'+band]]
            self.assertEqual((len(near),len(good)),(int(r['n']),int(r['valid'])))
            flux = sum(float(p['f'+band]) for p in good)
            self.assertAlmostEqual(flux/float(src['f'+band]),float(r['ratio']),places=8)
            self.assertAlmostEqual(math.hypot(*(float(p['e'+band]) for p in good)),float(r['sigma']),delta=1e-19)
        self.assertEqual([r['hd'] for r in rings[:2]],['214168','214993'])

    def test_swan_beam_profiles(self):
        from collections import defaultdict
        from statistics import median
        units,pixels,beams,coverage,profiles,comparison,examples = [
            read('swan/'+name+'.csv') for name in ('units','pixels','beams','coverage','profiles','comparison','examples')]
        self.assertEqual([len(t) for t in (units,pixels,coverage,profiles,comparison)], [90,2250,178,5340,720])
        unit = {(r['date'],r['side']):r for r in units}
        gains = {(r['date'],r['side'],r['pixel']):r for r in pixels}
        for key,p in gains.items():
            state = unit[key[:2]]
            nominal = float(state['abscal'])*(1 if p['side']=='1' else float(state['sucal']))
            self.assertAlmostEqual(nominal,float(state['nominal']),places=7)
            self.assertAlmostEqual(float(p['gain'])/float(state['median']),float(p['relative']),places=8)
            self.assertGreater(int(p['n']),0)
        def observation(row):
            return row['date'],row['side'],row['star']
        fields = defaultdict(list)
        lookup = {}
        for r in beams:
            key = observation(r)
            fields[key].append(r)
            lookup[key+(r['packet'],r['pixel'])] = r
            self.assertIn(key[:2]+(r['pixel'],),gains)
            self.assertLess(int(r['packet']),int(unit[key[:2]]['packets']))
        self.assertEqual(len(lookup),len(beams))
        self.assertEqual(len({observation(r) for r in examples}),12)
        for r in examples:
            src = lookup[observation(r)+(r['packet'],r['pixel'])]
            self.assertTrue(all(src[k]==v for k,v in r.items()))
        old = {observation(r):r for r in read('validation/starlight.csv')}
        for r in coverage:
            key = observation(r)
            rays = fields[key]
            self.assertEqual(len(rays),sum(int(r['b'+str(j)]) for j in range(8)))
            self.assertEqual(int(r['packets']),len({p['packet'] for p in rays}))
            core = [float(p['cps']) for p in rays if float(p['r'])<=2]
            sky = [float(p['cps']) for p in rays if float(p['r'])>=2.5]
            self.assertEqual((len(core),len(sky)),(int(old[key]['core']),int(old[key]['sky'])))
            flux = 2*math.pi*(1-math.cos(math.pi/90))*(sum(core)/len(core)-median(sky))
            self.assertAlmostEqual(flux,float(old[key]['counts_sr']),places=8)
        fits = {}
        for r in profiles:
            key = observation(r)+(r['width'],r['correction'],r['model'])
            fits[key] = r
            self.assertGreater(float(r['integral']),0)
            self.assertGreater(float(r['test']),0)
            if r['model']=='single':
                self.assertEqual(r['response'],r['isolated'])
        self.assertEqual(len(fits),len(profiles))
        for c in comparison:
            selected = [observation(r) for r in coverage if r['date'].startswith(c['year'])
                        and r['star']==c['star'] and r['side']==c['side']]
            ratios = []
            for obs in selected:
                key = obs+(c['width'],c['correction'])
                ratios.append(float(fits[key+(c['model'],)]['test'])/float(fits[key+('single',)]['test']))
            self.assertEqual(len(ratios),int(c['n']))
            self.assertAlmostEqual(median(ratios),float(c['test_ratio']),places=8)
            self.assertEqual(sum(x<1 for x in ratios),int(c['wins']))

    def test_swan_response_history(self):
        history = read('swan/history.csv')
        self.assertEqual(len(history),66)
        index = {(r['side'],r['year'],r['method'],r['width']):r for r in history}
        self.assertEqual(len(index),len(history))
        old = {(r['year'],r['side']):float(r['gain']) for r in read('validation/stars.csv') if r['tilt']=='0'}
        for (side,year,method,width),r in index.items():
            gain = float(r['gain'])
            self.assertAlmostEqual((float(r['sirius'])+float(r['vega']))/2,gain,places=7)
            self.assertLessEqual(float(r['p16']),float(r['p84']))
            self.assertLessEqual(float(r['lo']),float(r['hi']))
            self.assertAlmostEqual(float(r['relative'])*gain,float(index[side,'2015',method,width]['gain']),places=7)
            if method=='aperture':
                self.assertAlmostEqual(old[year,side],gain,places=7)
        cases = read('swan/scenarios.csv')
        self.assertEqual(len(cases),624)
        nominal = {(r['date'],r['side']):float(r['nominal']) for r in read('repeat/alignment.csv') if r['ecliptic']=='1'}
        shares = {r['date']:float(r['plus']) for r in read('repeat/schedule.csv')}
        for r in cases:
            d,m,w = r['date'],r['method'],r['width']
            self.assertAlmostEqual(float(r['share']),shares[d])
            factor = 0
            for name,s,share in [('plus','1',shares[d]),('minus','-1',1-shares[d])]:
                if m in ('paper','map'):
                    k = 3.2/4.1 if m=='paper' else 1
                else:
                    k = 3.8*float(index[s,'2025',m,w]['gain'])/float(index['1','2020',m,w]['gain'])/nominal[d,s]
                self.assertAlmostEqual(float(r[name]),k,places=8)
                factor += share*k
            self.assertAlmostEqual(factor,float(r['factor']),places=8)
            self.assertAlmostEqual(float(r['original'])*factor,float(r['Q28']),places=8)
        from statistics import median
        errors = read('swan/errors.csv')
        self.assertEqual(len(errors),117)
        for r in errors:
            group = [g for g in cases if all(g[k]==r[k] for k in ('method','source','width'))
                     and r['month'] in ('all',g['date'][5:7])]
            self.assertEqual(len(group),int(r['n']))
            self.assertAlmostEqual(median(abs(float(g['ratio'])-1) for g in group)*100,float(r['medape']),places=6)

    def test_phebus_pair_estimator(self):
        import runpy
        mod = runpy.run_path(str(ROOT/'analysis/phebus_pairs.py'))
        reduce = mod['reduce_pairs']
        example = dict(zip(mod['FIELDS'],'a p1 s1 1 cal geo 180 40 10 20 1 0.000001 0.5 1.1 40 2'.split(),strict=True))
        result, = reduce([example])
        self.assertAlmostEqual(result[6],128*math.pi)
        self.assertAlmostEqual(result[7],8*math.pi*math.sqrt(1.9))
        self.assertAlmostEqual(result[8],128*math.pi*1.1/40)
        self.assertAlmostEqual(result[9],result[8]*math.hypot(math.sqrt(1.9)/16,.05))
        for bad in [[],[example,example],[{}]]:
            with self.assertRaises(ValueError):
                reduce(bad)
        for key,value in [('on_counts','4'),('on_live_s','0'),('area_cm2','nan'),('enclosed','1.1'),
                          ('side','0'),('off_counts','-1'),('geometry',''),('transfer','inf')]:
            with self.assertRaises(ValueError):
                reduce([{**example,key:value}])

    def test_fors_weights(self):
        obs=read('bands/exposures.csv')
        self.assertEqual(len({r[k] for r in obs for k in ('chip3','chip6')}),32)
        headers=read('bands/settings.csv')
        self.assertEqual([r['dp_id'] for r in headers],[r['chip3'] for r in obs])
        self.assertEqual([float(r['angle']) for r in headers],[22.5*i for i in range(8)]*2)
        self.assertEqual({r['filter'] for r in headers},{'v_HIGH','R_SPECIAL'})
        self.assertTrue(all(r['collimator']=='COLL_SR' and r['wollaston']=='WOLL_34' for r in headers))
        curves=read('bands/curves.csv')
        for band,count in [('V',952),('R',1233)]:
            frames=[r for r in obs if r['band']==band]
            self.assertEqual([int(r['i']) for r in frames],list(range(1,9)))
            self.assertTrue(all(r['utc'].startswith('2020-03-20T03:') for r in frames))
            seq=[r for r in curves if r['band']==band]
            self.assertEqual(len(seq),count)
            self.assertAlmostEqual(sum(float(r['base']) for r in seq),1.,9)
            models={r['model']:r for r in read('bands/weights.csv') if r['band']==band}
            self.assertEqual(len(models),8)
            den=num=0.
            for r in seq:
                air=sum(10**(-.2*float(r['mag'])*(float(e['start'])+float(e['end'])))*float(e['sec'])
                        for e in frames)/sum(float(e['sec']) for e in frames)
                self.assertAlmostEqual(air,float(r['air']),9)
                self.assertTrue(all(0<float(r[f])<=1 for f in ['al','belenos','thor']))
                w=float(r['base'])*air*float(r['al'])*float(r['thor'])
                den+=w
                num+=w*float(r['nm'])
            self.assertAlmostEqual(num/den,float(models['system']['nm']),6)
            self.assertAlmostEqual(num/den,559.29889 if band=='V' else 654.82334,5)

    def test_fors_translation(self):
        controls=read('bands/control.csv')
        self.assertEqual(len(controls),8)
        self.assertEqual({r['seed'] for r in controls},{'2019','2027','3037','4079'})
        self.assertEqual({r['carbon'] for r in controls},{'0','0.25'})
        for r in controls:
            for k in 'sp':
                mae=float(r['mae_'+k])
                self.assertLessEqual(abs(float(r[k])/float(r['direct_'+k])-1),mae+1.e-9)
                self.assertLess(mae,.0001)

    def test_fors_spectrum(self):
        from statistics import stdev
        spectra=read('bands/intensity.csv')
        self.assertEqual(len(spectra),23328)
        self.assertEqual(len({tuple(r.values())[:8] for r in spectra}),len(spectra))
        self.assertTrue(all(0<float(r[k])<math.inf for r in spectra for k in ('s','p','S','P','s128','p128')))
        old=read('validation/scattering.csv')
        ref=read('bands/reference.csv')
        self.assertEqual((len(ref),len(old)),(448,448))
        self.assertLess(max(float(r[k]) for r in ref for k in ('ds','dp','dS','dP')),1e-4)
        models=read('bands/models.csv')
        trials=read('bands/replicas.csv')
        self.assertEqual((len(models),len(trials)),(792,360))
        def model_key(r):
            return tuple(r[k] for k in ('model','shape','carbon','slope','fraction'))
        for r in models:
            match=abs(float(r['V'])+1.05)<=.15 and abs(float(r['R'])+.82)<=.13
            self.assertEqual(int(r['match']),int(match))
            if r['model'] not in ('system','filter') or r['nodes']!='129' or r['radii']!='9':
                continue
            subset=[x for x in trials if model_key(r)==model_key(x)]
            self.assertEqual([x['seed'] for x in subset],['2019','2027','3037','4079','all'])
            for b in 'VR':
                self.assertEqual(subset[-1][b],r[b])
                self.assertAlmostEqual(stdev(float(x[b]) for x in subset[:-1]),float(r['sd'+b]),8)

    def test_fors_native_integration(self):
        # Independent scalar replay of one ensemble without projected weights.
        from bisect import bisect_right
        records=[r for r in read('bands/intensity.csv') if r['shape']=='chain' and
                 r['carbon']=='0' and r['grid']=='grid' and r['order']=='10']
        radii=sorted({float(r['a']) for r in records})
        self.assertEqual(len(radii),9)
        widths=[(b-a)/2 for a,b in zip([radii[0]]+radii[:-1],radii[1:]+[radii[-1]])]
        area={a:w*a**(-.5) for a,w in zip(radii,widths)}
        wave=sorted({1000*float(r['um']) for r in records})
        self.assertEqual(len(wave),129)
        row=next(r for r in read('bands/models.csv') if r['shape']=='chain' and
                 r['carbon']=='0' and r['model']=='system' and r['slope']=='2.5' and
                 r['fraction']=='0.2' and r['radii']=='9' and r['nodes']=='129')
        for b in 'VR':
            totals=[]
            for k in 'sp':
                channel=[0.]*len(wave)
                for r in records:
                    a=area[float(r['a'])]
                    channel[int(r['i'])]+=a*(.2*float(r[k])+.8*float(r[k.upper()]))
                total=0.
                for r in read('bands/curves.csv'):
                    if r['band']!=b:
                        continue
                    x=float(r['nm'])
                    j=bisect_right(wave,x)
                    t=(x-wave[j-1])/(wave[j]-wave[j-1])
                    weight=math.prod(float(r[f]) for f in ('base','al','air','thor'))
                    total+=weight*(channel[j-1]*(1-t)+channel[j]*t)
                totals.append(total)
            s,p=totals
            self.assertAlmostEqual(100*(s-p)/(s+p),float(row[b]),8)

    def test_fors_allowed_area(self):
        allowed=read('bands/allowed.csv')
        self.assertEqual(len(allowed),120)
        for table,count in [('bounds',144),('singles',192)]:
            extra=read('radii/'+table+'.csv')
            self.assertEqual(len(extra),count)
            allowed.extend(extra)
        tetra=read('tetra/bounds.csv')
        self.assertEqual(len(tetra),96)
        allowed.extend(tetra)
        for r in allowed:
            def pol(b,f):
                s,p=[f*float(r[b+k])+(1-f)*float(r[b+k.upper()]) for k in 'sp']
                return 100*(s-p)/(s+p)
            for b,target,err in [('v',-1.05,.15),('r',-.82,.13)]:
                if r[b+'lo']=='':
                    self.assertEqual(r[b+'hi'],'')
                    a,c=sorted([pol(b,0.),pol(b,1.)])
                    self.assertTrue(c<target-err or a>target+err)
                    continue
                lo,hi=[float(r[b+k]) for k in ('lo','hi')]
                self.assertTrue(0<=lo<=hi<=1)
                for f in (lo,hi):
                    self.assertLessEqual(abs(pol(b,f)-target),err+1.e-7)
                    if 0<f<1:
                        self.assertAlmostEqual(abs(pol(b,f)-target),err,6)
            common=False
            if r['vlo'] and r['rlo']:
                lower=max(float(r['vlo']),float(r['rlo']))
                upper=min(float(r['vhi']),float(r['rhi']))
                common=lower<=upper
                if common:
                    self.assertEqual((float(r['lo']),float(r['hi'])),(lower,upper))
            if not common:
                self.assertEqual((r['lo'],r['hi']),('',''))

    def test_fors_exposures(self):
        effects=read('bands/exposure_effects.csv')
        self.assertEqual(len(effects),72)
        def key(r):
            return tuple(r[k] for k in ('shape','carbon','slope','fraction'))
        pooled={key(r):r for r in read('bands/models.csv') if r['model']=='system'
                and r['nodes']=='129' and r['radii']=='9'}
        self.assertEqual(len(pooled),36)
        for r in effects:
            values=[float(r['p'+str(i)]) for i in range(1,9)]
            self.assertAlmostEqual(max(values)-min(values),float(r['span']),8)
            self.assertTrue(min(values)<=float(pooled[key(r)][r['band']])<=max(values))

    def test_chain_and_tetra_controls(self):
        blocks=read('radii/controls.csv')
        axis=read('radii/axis_checks.csv')
        self.assertEqual((len(blocks),len(axis)),(16,8))
        self.assertEqual({r['shape'] for r in blocks},{'chain','tetra'})
        for table,count in [(blocks,64),(axis,16)]:
            self.assertEqual({r['carbon'] for r in table},{'0','0.25'})
            self.assertEqual({float(r['um']) for r in table},{.34,.55,.65,.88})
            for r in table:
                self.assertEqual(int(r['n']),count)
                for k in 'sp':
                    old,new,peak=[float(r[prefix+k]) for prefix in ('old_','new_','peak_')]
                    self.assertGreater(min(old,new),0.)
                    self.assertLessEqual(abs(new/old-1),peak+1e-9)
                    self.assertLess(peak,1.e-6)
                if table is axis:
                    self.assertTrue(0<=float(r['reflection'])<1e-9)

    def test_radii_spectra(self):
        from itertools import product
        seeds=(2019,2027,3037,4079,5011,6029,7043,8089)
        for name,channels,grid in [
            ('spectrum','s p s128 p128 S P',product(range(0,129,2),('chain','tetra'),range(80,281,10),(0,.25),seeds)),
            ('axis','s12 p12 s24 p24 s40 p40 S P',product(range(0,129,2),('chain',),range(80,281,5),(0,.25),(0,)))]:
            for r,key in zip(read('radii/'+name+'.csv'),grid,strict=True):
                self.assertEqual((int(r['i']),r.get('shape','chain'),round(1000*float(r['a']),7),
                                  float(r['carbon']),int(r.get('seed',0))),key)
                self.assertAlmostEqual(float(r['um']),.34+.54*key[0]/128,10)
                self.assertTrue(all(0<float(r[z])<math.inf for z in channels.split()))
        controls=read('radii/reference.csv')
        self.assertEqual(len(controls),130)
        for r in controls:
            for z in 'ds dp ds128 dp128 dS dP'.split():
                self.assertTrue(0<=float(r[z])<1e-6)

    def test_radii_replay(self):
        # Independent trapezoid rule, directly interpolated at measured filter wavelengths.
        for name,table,shape,c,q,radii,code in [
            ('spectrum','steps','chain','0',2.5,[80,100,120,140,160,180,200,240,280],''),
            ('spectrum','steps','tetra','0.25',4.5,list(range(80,281,10)),''),
            ('axis','angles','chain','0',3.5,list(range(80,281,5)),'40')]:
            area={a:(b-z)*a**(2-q) for a,b,z in zip(radii,radii[1:]+[280],[80]+radii[:-1])}
            pairs=[[0.,0.] for i in range(65)]
            for r in read('radii/'+name+'.csv'):
                a=round(1000*float(r['a']))
                if r.get('shape','chain')!=shape or r['carbon']!=c or a not in area:
                    continue
                for i,k in enumerate('sp'):
                    pairs[int(r['i'])//2][i]+=area[a]*(.2*float(r[k+code])+.8*float(r[k.upper()]))
            sample=[r for r in read('radii/'+table+'.csv') if r['shape']==shape and
                    r['carbon']==c and r['model']=='system' and float(r['slope'])==q and
                    r['fraction']=='0.2' and int(r['radii'])==len(radii) and r.get('directions','1600')=='1600']
            self.assertEqual(len(sample),1)
            for band in 'VR':
                totals=[0.,0.]
                for r in read('bands/curves.csv'):
                    if r['band']!=band:
                        continue
                    x=(float(r['nm'])-340)*64/540
                    j=min(int(x),63)
                    weight=math.prod(float(r[f]) for f in ('base','al','air','thor'))
                    for i in range(2):
                        totals[i]+=weight*((1-x+j)*pairs[j][i]+(x-j)*pairs[j+1][i])
                s,p=totals
                self.assertAlmostEqual(100*(s-p)/(s+p),float(sample[0][band]),8)

    def test_radius_and_orientation_comparisons(self):
        from statistics import stdev
        def key(r):
            return tuple(r[k] for k in ('model','shape','carbon','slope'))
        series=read('radii/series.csv')
        steps=read('radii/steps.csv')
        axis=read('radii/angles.csv')
        self.assertEqual((len(series),len(steps),len(axis)),(792,360,216))
        for row in series+steps+axis:
            ok=abs(float(row['V'])+1.05)<=.15 and abs(float(row['R'])+.82)<=.13
            self.assertEqual(int(row['match']),int(ok))
        for r in steps:
            if r['radii']!='21':
                continue
            def same(x):
                return key(x)==key(r) and x['fraction']==r['fraction']
            group=[x for x in series if same(x)]
            self.assertEqual([x['run'] for x in group],
                             '2019 2027 3037 4079 5011 6029 7043 8089 first last all'.split())
            angles=[x for x in axis if same(x)]
            self.assertEqual(len(angles),6 if r['shape']=='chain' else 0)
            for b in 'VR':
                self.assertAlmostEqual(stdev(float(x[b]) for x in group[:8]),float(r['sd'+b]),8)
                self.assertEqual(r[b],group[-1][b])
                if angles:
                    self.assertEqual(r[b],angles[0][b])
        prior={key(r):r for r in read('bands/allowed.csv') if r['seed']=='all'}
        for r in read('radii/bounds.csv'):
            if r['run']=='old129':
                self.assertEqual({k:v for k,v in r.items() if k!='run'},
                                 {k:v for k,v in prior.pop(key(r)).items() if k!='seed'})
        self.assertFalse(prior)
        stability=read('radii/stability.csv')
        self.assertEqual(len(stability),32)
        for r in stability:
            self.assertEqual(int(r['cases']),18 if r['after'].startswith(('axis','n')) else 36)
            for b in 'VR':
                self.assertTrue(0<=float(r['med'+b])<=float(r['max'+b]))
            self.assertTrue(0<=int(r['within'])<=int(r['cases']))

    def test_axis_refinement(self):
        cases=read('radii/refinement.csv')
        self.assertEqual(len(cases),40)
        def key(r):
            return r['i'],r['a'],r['carbon']
        self.assertEqual(len({key(r) for r in cases}),40)
        axis={key(r):r for r in read('radii/axis.csv')}
        for r in cases:
            for k in 'sp':
                self.assertAlmostEqual(float(axis[key(r)][k+'40']),float(r[k+'40']),10)
                error=abs(float(r[k+'40'])/float(r[k+'64'])-1)
                self.assertAlmostEqual(error,float(r['d'+k]),8)
                self.assertLess(error,4e-4 if r['i']=='0' else 2e-6)

    def test_chain_differences(self):
        from statistics import median
        rows=read('radii/angles.csv')
        for model in ('system','filter'):
            groups={}
            for r in rows:
                if r['model']==model:
                    key=tuple(r[k] for k in ('carbon','slope','fraction'))
                    groups.setdefault(key,{})[r['radii'],r['directions']]=r
            self.assertEqual(len(groups),18)
            for before,after,a,b in [('all','axis21',('21','2048'),('21','1600')),
                                     ('axis21','axis41',('21','1600'),('41','1600')),
                                     ('n24','axis41',('41','576'),('41','1600'))]:
                ref=next(r for r in read('radii/stability.csv') if r['model']==model and
                         r['before']==before and r['after']==after)
                delta=[[abs(float(g[a][k])-float(g[b][k])) for k in 'VR'] for g in groups.values()]
                self.assertEqual(sum(v<=.015 and p<=.013 for v,p in delta),int(ref['within']))
                for k,d in zip('VR',zip(*delta)):
                    flips=sum(float(g[a][k])*float(g[b][k])<0 for g in groups.values())
                    self.assertEqual(flips,int(ref['flips'+k]))
                    self.assertAlmostEqual(max(d),float(ref['max'+k]),8)
                    self.assertAlmostEqual(median(d),float(ref['med'+k]),8)
        self.assertFalse(any(r['lo'] for table in ('singles','bounds')
                             for r in read('radii/'+table+'.csv')))

    def test_fors2_night(self):
        from collections import Counter
        log=read('fors/night.csv')
        self.assertEqual(len(log),786)
        self.assertEqual(len({x['file'] for x in log}),786)
        selected={x['file'] for x in log if x['run']}
        self.assertEqual(len(selected),112)
        self.assertEqual(sum(r['tech']=='POLARIMETRY' and r['type']=='STD' for r in log),80)
        self.assertEqual(sum(r['run']!='' and r['type']=='STD' for r in log),40)
        for r in log:
            if r['tech']=='POLARIMETRY' and r['type']=='STD':
                self.assertEqual(bool(r['run']),r['filter'] in ('v_HIGH','R_SPECIAL'))
        manifest=read('fors/manifest.csv')
        self.assertEqual(len(manifest),113)
        self.assertEqual({r['file'] for r in manifest},selected|{'night.csv'})
        for r in manifest:
            self.assertRegex(r['sha256'],r'^[a-f0-9]{64}$')
            if r['file']!='night.csv':
                self.assertRegex(r['fits_sha256'],r'^[a-f0-9]{64}$')
                self.assertEqual(r['url'],'https://dataportal.eso.org/dataPortal/file/'+r['file'])
        bias=read('fors/bias.csv')
        self.assertEqual(Counter(x['run'] for x in bias),{'before':20,'after':20})
        used={r['file'] for r in bias}
        pairs=read('fors/frames.csv')
        self.assertEqual(Counter(r['run'] for r in pairs),
                         {'2IV':8,'2IR':8,'WDV':4,'WDR':4,'VelaV':4,'VelaR':4,'short1':2,'short2':2})
        science={(r['band'],r['i']):r for r in read('bands/exposures.csv')}
        for r in pairs:
            used.update((r['chip1'],r['chip2']))
            self.assertTrue(float(r['y1'])<1034<float(r['y2']))
            self.assertEqual(float(r['angle']),22.5*(int(r['i'])-1))
            self.assertEqual(r['use']=='0',r['run'].startswith('short'))
            if r['object']=='2I':
                s=science.pop((r['band'],r['i']))
                self.assertEqual((s['utc'],s['chip3'],s['chip6']),(r['utc'],r['chip1'],r['chip2']))
        self.assertFalse(science)
        self.assertEqual(used,selected)

    def test_fors2_positions(self):
        frames={(r['run'],r['i']):r for r in read('fors/frames.csv')}
        locations=read('fors/centres.csv')
        self.assertEqual(len(locations),72)
        for r in locations:
            use=frames[r['run'],r['i']]['use']=='1'
            self.assertEqual(use,bool(r['x']) and bool(r['y']))
            self.assertEqual(use,int(r['clipped'])==0)
            self.assertEqual(use,float(r['peak'])<65535)
            if use:
                self.assertLess(abs(float(r['x'])-1023.3),3)
                self.assertTrue(55<float(r['y'])<200)
        maps=read('fors/maps.csv')
        self.assertEqual(len(maps),16*2*41)
        ps=read('fors/positions.csv')
        self.assertEqual(len(ps),16)
        for r in ps:
            self.assertAlmostEqual(float(r['oy'])-float(r['ey']),float(r['separation']),6)
            self.assertTrue(90<float(r['separation'])<92)
            for b in 'oe':
                grid=[m for m in maps if (m['band'],m['i'],m['beam'])==(r['band'],r['i'],b)]
                self.assertEqual([int(m['y']) for m in grid],list(range(-20,21)))
                self.assertTrue(all(len(m)==46 for m in grid))
                self.assertGreater(int(grid[20]['c20']),float(r[b+'left']))
        for r in read('fors/pointing.csv'):
            a,d,a0,d0=[math.radians(float(r[k])) for k in ('ra','dec','sun_ra','sun_dec')]
            bearing=math.atan2(math.sin(a0-a),math.cos(d)*math.tan(d0)-math.sin(d)*math.cos(a0-a))
            self.assertAlmostEqual(math.degrees(bearing),float(r['phi']),6)

    def test_fors2_fluxes(self):
        signal={(r['run'],r['i'],r['trial'],r['radius'],r['beam']):r for r in read('fors/signal.csv')}
        sky={(r['run'],r['i'],r['trial'],r['sky'],r['beam']):r
             for name in ('sky','quiet') for r in read('fors/'+name+'.csv')}
        allflux=read('fors/flux.csv')
        self.assertEqual((len(signal),len(sky),len(allflux)),(4000,352,3376))
        for r in allflux:
            for k in 'oe':
                a=signal[r['run'],r['i'],r['trial'],r['radius'],k]
                case=r['trial'] if r['trial'] in ('before','after') else 'base'
                b=sky[r['run'],r['i'],case,r['sky'],k]
                area=float(a['area'])
                self.assertAlmostEqual(area/(math.pi*float(r['radius'])**2),1.,delta=.0005)
                self.assertGreater(float(r[k]),0)
                self.assertAlmostEqual(float(a['gross'])-area*float(b['level']),float(r[k]),delta=.002)
                var=float(a['variance'])+area**2*math.pi/2*float(b['sigma'])**2/int(b['kept'])
                self.assertAlmostEqual(var/float(r['v'+k]),1.,8)

    def test_fors2_swaps(self):
        from statistics import mean
        flux={(r['run'],r['radius'],r['sky'],r['i']):float(r['o'])/float(r['e'])
              for r in read('fors/flux.csv') if r['trial']=='base'}
        gains={'V':{'raw':1.,'ratio':1.},'R':{'raw':1.,'ratio':1.}}
        standards=read('fors/standards.csv')
        self.assertEqual(len(standards),24)
        for r in standards:
            b=r['band']
            x=[flux[r['star']+b,r['radius'],'both',i] for i in '1234']
            self.assertAlmostEqual(math.prod(x)**.25,float(r['g']),8)
            self.assertAlmostEqual(math.hypot(float(r['q']),float(r['u'])),float(r['p']),8)
            if r['radius']=='8':
                gains[b][r['star'].lower()]=float(r['g'])
        geometry={r['band']:r for r in read('fors/geometry.csv')}
        growth=read('fors/growth.csv')
        self.assertEqual(len(growth),680)
        for r in growth:
            b=r['band']
            phi=geometry[b]
            angle=sum(float(phi[k]) for k in ('pa','phi','offset'))+90
            c,s=math.cos(math.radians(2*angle)),math.sin(math.radians(2*angle))
            g=gains[b][r['method']]
            a=[flux['2I'+b,r['radius'],r['sky'],i] for i in '12345678']
            if r['method']=='ratio':
                d=[100*math.tanh(.25*math.log(a[i]/a[i+2])) for i in (0,1,4,5)]
            else:
                d=[100*g*(a[i]-a[i+2])/((a[i]+g)*(a[i+2]+g)) for i in (0,1,4,5)]
            q,u=mean(d[::2]),mean(d[1::2])
            nq,nu=(d[0]-d[2])/2,(d[1]-d[3])/2
            for k,v in zip(('q','u','pr','ur','nq','nu'),[q,u,c*q+s*u,c*u-s*q,c*nq+s*nu,c*nu-s*nq]):
                self.assertAlmostEqual(float(r[k]),v,6)
            self.assertGreater(float(r['sp']),0)
            self.assertGreater(float(r['su']),0)
            self.assertAlmostEqual(float(r['pr'])-float(phi['observed']),float(r['delta']),8)

    def test_fors2_background_scan(self):
        from statistics import median
        windows=read('fors/windows.csv')
        levels={(r['band'],r['box'],r['i'],r['beam']):float(r['level']) for r in windows}
        self.assertEqual(len(levels),1728)
        gross={(r['band'],r['radius'],r['i'],r['beam']):(float(r['gross']),float(r['area']))
               for r in read('fors/signal.csv') if r['run'].startswith('2I') and r['trial']=='base'}
        scan=read('fors/scan.csv')
        self.assertEqual(len(scan),1836)
        for b in 'VR':
            chosen=[r['box'] for r in scan if r['band']==b and r['quiet']=='1' and r['radius']=='8']
            self.assertEqual(len(chosen),11)
            for r in read('fors/quiet.csv'):
                if r['band']==b:
                    sample=[levels[b,j,r['i'],r['beam']] for j in chosen]
                    self.assertEqual(median(sample),float(r['level']))
        for r in scan:
            self.assertEqual(int(r['rank'])<=11,r['quiet']=='1')
            valid=True
            for i in '12345678':
                for k in 'oe':
                    z,a=gross[r['band'],r['radius'],i,k]
                    valid=valid and z>a*levels[r['band'],r['box'],i,k]
            self.assertEqual(valid,r['valid']=='1')
            for k in ('pr','ur','nq','nu'):
                self.assertEqual(bool(r[k]),valid)

    def test_tetra_orbits(self):
        from itertools import permutations
        rules=read('tetra/rule.csv')
        for degree,n,reps in [(11,50,6),(17,110,10),(23,194,15),(29,302,21),(41,590,36),(59,1202,66)]:
            rows=[r for r in rules if int(r['degree'])==degree]
            self.assertEqual(len(rows),reps)
            samples={}
            for r in rows:
                x,y,z=(float(r[k]) for k in 'xyz')
                self.assertTrue(x>=y>=abs(z))
                self.assertAlmostEqual(x*x+y*y+z*z,1.,9)
                orbit={(a*i,b*j,c*i*j) for a,b,c in permutations((x,y,z))
                       for i in (-1,1) for j in (-1,1)}
                self.assertEqual(len(orbit),int(r['count']))
                self.assertFalse(orbit.intersection(samples))
                self.assertGreater(float(r['weight']),0)
                samples.update(dict.fromkeys(orbit,float(r['weight'])/len(orbit)))
            self.assertEqual(len(samples),n)
            for p in range(degree+1):
                self.assertAlmostEqual(sum(w*x**p for (x,y,z),w in samples.items()),
                                       0 if p%2 else 1/(p+1),9)
            for p,q,t,expected in [(1,1,1,0),(2,2,0,1/15),(2,2,2,1/105),(4,4,2,1/1155)]:
                self.assertAlmostEqual(sum(w*x**p*y**q*z**t for (x,y,z),w in samples.items()),expected,10)

    def test_tetra_frames(self):
        controls=read('tetra/controls.csv')
        self.assertEqual(len(controls),12)
        self.assertEqual(len({(r['a'],r['um'],r['carbon']) for r in controls}),12)
        for r in controls:
            self.assertEqual((r['samples'],r['seed']),('16','5011'))
            for key in ('direct','mirror'):
                self.assertTrue(0<=float(r[key])<1e-6)
            for key in 'sp':
                self.assertTrue(0<float(r[key+'41'])<math.inf)
                self.assertTrue(0<float(r[key+'59'])<math.inf)

    def test_tetra_spectrum(self):
        from itertools import product
        for name,radii,fields in [('spectrum',range(32,113,2),'11 17 23 29 41 6 12'),
                                  ('midpoints',range(33,112,2),'41')]:
            grid=product(range(0,129,2),radii,(0,.25))
            for r,(i,a,c) in zip(read('tetra/'+name+'.csv'),grid,strict=True):
                self.assertEqual((int(r['i']),float(r['a']),float(r['carbon'])),(i,a/400,c))
                self.assertAlmostEqual(float(r['um']),.34+.54*i/128,10)
                for field in fields.split():
                    for b in 'sp':
                        self.assertTrue(0<float(r[b+field])<math.inf)
                if name=='spectrum':
                    self.assertTrue(all(0<float(r[b])<math.inf for b in 'SP'))

    def test_tetra_replay(self):
        # Integrate the interleaved radii and directly sample both filter curves.
        small={}
        big={}
        for name in ('spectrum','midpoints'):
            for r in read('tetra/'+name+'.csv'):
                if r['carbon']!='0':
                    continue
                i,a=int(r['i'])//2,round(float(r['a'])*400)
                small[i,a]=[float(r[b+'41']) for b in 'sp']
                if name=='spectrum':
                    big[i]=[float(r[b]) for b in 'SP']
        for n in (21,41,81):
            step=80//(n-1)
            area={a:(.5 if a in (32,112) else 1)*a**(-.5) for a in range(32,113,step)}
            pairs=[[sum(w*(.2*small[i,a][k]+.8*big[i][k]) for a,w in area.items())
                    for k in range(2)] for i in range(65)]
            sample=[r for r in read('tetra/steps.csv') if r['carbon']=='0' and r['model']=='system'
                    and r['slope']=='2.5' and r['fraction']=='0.2' and int(r['radii'])==n]
            self.assertEqual(len(sample),1)
            for band in 'VR':
                totals=[0.,0.]
                for r in read('bands/curves.csv'):
                    if r['band']!=band:
                        continue
                    x=(float(r['nm'])-340)*64/540
                    j=min(int(x),63)
                    weight=math.prod(float(r[f]) for f in ('base','al','air','thor'))
                    for i in range(2):
                        totals[i]+=weight*((1-x+j)*pairs[j][i]+(x-j)*pairs[j+1][i])
                s,p=totals
                self.assertAlmostEqual(100*(s-p)/(s+p),float(sample[0][band]),8)

    def test_tetra_convergence(self):
        from statistics import median
        def key(r):
            return tuple(r[k] for k in ('model','carbon','slope','fraction'))
        data={}
        old={(key(r),r['run']):r for r in read('radii/series.csv') if r['shape']=='tetra'}
        for name,count in [('angles',252),('rotations',360),('steps',252)]:
            table=read('tetra/'+name+'.csv')
            self.assertEqual(len(table),count)
            for r in table:
                self.assertEqual(r['shape'],'tetra')
                if name=='rotations':
                    tag=r['run']
                    if tag!='r21':
                        for b in 'VR':
                            self.assertAlmostEqual(float(r[b]),float(old[key(r),tag][b]),8)
                elif name=='steps':
                    tag='r'+r['radii']
                else:
                    tag='s'+r['spins'] if r['spins']!='24' else 'd'+r['degree']
                    if tag=='d41':
                        tag='r41'
                point=tuple(float(r[b]) for b in 'VR')
                self.assertEqual(data.setdefault((key(r),tag),point),point)
                self.assertEqual(int(r['match']),int(abs(point[0]+1.05)<=.15 and abs(point[1]+.82)<=.13))
        stats=read('tetra/stability.csv')
        self.assertEqual(len(stats),44)
        for s in stats:
            if s['before']=='wave33':
                continue
            pairs=[(v,data[k,s['after']]) for (k,t),v in data.items() if k[0]==s['model'] and t==s['before']]
            self.assertEqual(len(pairs),18)
            for i,b in enumerate('VR'):
                diffs=[abs(x[i]-y[i]) for x,y in pairs]
                self.assertAlmostEqual(float(s['max'+b]),max(diffs),8)
                self.assertAlmostEqual(float(s['med'+b]),median(diffs),8)
                self.assertEqual(int(s['flips'+b]),sum(x[i]*y[i]<0 for x,y in pairs))
            self.assertEqual(int(s['within']),sum(abs(x[0]-y[0])<=.015 and abs(x[1]-y[1])<=.013 for x,y in pairs))
        self.assertFalse(any(r['lo'] for r in read('tetra/bounds.csv')))

    def test_validation_water(self):
        from statistics import median
        from itertools import combinations
        profiles=read('validation/channels.csv')
        cov=read('validation/covariance.csv')
        self.assertEqual(len(profiles),4*(88+89+474))
        self.assertTrue(all(float(r['coverage'])>.95 for r in profiles))
        self.assertEqual(len(cov),4*((88+89+474)*9-3*36))
        bounds={'train':(2.48,2.515,88),'test':(2.525,2.56,89),'water':(2.571,2.759,474)}
        for r in profiles:
            lo,hi,n=bounds[r['part']]
            self.assertTrue(lo<float(r['um'])<hi and int(r['i'])<n)
        for r in cov:
            self.assertLess(int(r['start'])+int(r['lag']),bounds[r['part']][2])
            if r['lag']=='0':self.assertTrue(min(float(r[k]) for k in ('joint','separable'))>0)
        fits=read('validation/gls.csv')
        self.assertEqual(len(fits),12)
        self.assertTrue(all(r['flags']=='0' and r['channels']=='474' for r in fits))
        pairs=read('validation/differences.csv')
        self.assertEqual(len(pairs),36)
        for model,ratio in [('diagonal',2.126),('separable',1.114),('joint',.819)]:
            test=[r for r in pairs if r['method']==model and r['part']=='test']
            self.assertEqual({(r['a'],r['b']) for r in test},set(combinations('1234',2)))
            self.assertAlmostEqual(median(float(r['scatter']) for r in test),ratio,delta=.001)
            for r in test:
                old,=[p for p in pairs if p['part']=='train' and all(p[k]==r[k] for k in ('method','a','b'))]
                self.assertAlmostEqual(float(r['scatter'])/float(old['scatter']),float(r['calibrated']))
        for r in read('validation/prediction.csv'):
            self.assertAlmostEqual(float(r['raw']),float(r['observed_uJy'])/float(r['predicted_uJy']))

    def test_validation_offsets(self):
        self.assertEqual(len(read('validation/control.csv')),226)
        self.assertEqual(len(read('validation/responses.csv')),8)
        fits=read('validation/offsets.csv')
        self.assertEqual(len(fits),54)
        for r in fits:
            self.assertEqual(int(r['dof']),226-int(r['degree'])-7)
            self.assertLessEqual(abs(float(r['delta_nm'])),.9)
            if r['gas']=='CH3OH':
                self.assertTrue(.422<float(r['delta_nm'])<.450)
        transfer=read('validation/isotope.csv')
        self.assertEqual(len(transfer),14)
        for r in transfer:
            self.assertEqual(r['n'],'89')
            self.assertTrue(abs(float(r['DH_pct'])-(3.95 if float(r['floor']) else 4.60))<.02)
            if r['case'].startswith('split'):
                for gas in ('OH','CH3OH','H2CO'):
                    m,=[x for x in fits if x['width_nm']=='1.32' and x['degree']=='3'
                        and x['gas']==gas and x['T']==r['case'][5:]]
                    self.assertEqual(r[gas],m['delta_nm'])

    def test_validation_stars(self):
        from statistics import mean,median
        measurements=read('validation/starlight.csv')
        self.assertEqual(len(measurements),313)
        stars=read('validation/stars.csv')
        self.assertEqual(len(stars),3*2*3*7)
        for r in stars:
            group=[s for s in stars if all(s[k]==r[k] for k in ['year','side','tilt'])]
            train=[s for s in group if s['training']=='1']
            self.assertEqual({s['star'] for s in train},{'Sirius','Vega'})
            gain=mean(float(s['flux'])/float(s['median']) for s in train)
            sample=[float(s['counts_sr']) for s in measurements if s['date'].startswith(r['year'])
                    and s['star']==r['star'] and s['side']==r['side']]
            self.assertEqual(len(sample),int(r['n']))
            self.assertAlmostEqual(gain,float(r['gain']))
            self.assertAlmostEqual(median(sample)/float(r['prediction']),float(r['ratio']))

    def test_miri_reference_spectra(self):
        from statistics import median
        self.assertEqual(len(read('miri/nebula.csv')),3)
        samples=read('miri/features.csv')
        self.assertEqual(len(samples),333)
        fits=read('miri/widths.csv')
        self.assertEqual(len(fits),60)
        for r in fits:
            lam=float(r['reference_um'])+float(r['delta_nm'])/1000
            self.assertAlmostEqual(299.792458*float(r['width_nm'])/lam,float(r['kms']))
            self.assertEqual(int(r['n']),sum(p['visit']==r['visit'] and p['line']==r['line']
                and abs(float(p['um'])-float(r['reference_um']))*1000<=float(r['radius_nm']) for p in samples))
        line=[r for r in fits if r['line']=='H13-7' and r['radius_nm']=='7' and r['weighted']=='0']
        self.assertEqual({r['visit'] for r in line},{'1','2','3'})
        self.assertTrue(all(r['flag']=='0' for r in line))
        self.assertAlmostEqual(median(float(r['width_nm']) for r in line),1.85358436)

    def test_miri_common_sky(self):
        tiles=read('miri/tiles.csv')
        for t in tiles:
            for pos in '1234':
                self.assertTrue(0<=int(t['common'])<=int(t['p'+pos])<=int(t['total']))
        results=read('miri/overlap.csv')
        self.assertEqual(len(results),3*2*2*4*6*4)
        seen={}
        for r in results:
            core,ring=float(r['core']),float(r['ring'])
            self.assertAlmostEqual(ring-core,float(r['difference']),places=6)
            self.assertAlmostEqual(ring/core,float(r['ratio']),places=6)
            self.assertEqual(int(r['positive']),int(min(core,ring)>0))
            key=tuple(r[k] for k in ('samples','anchor','mask','position','line'))
            self.assertAlmostEqual(seen.setdefault(key,ring-core),ring-core,places=6)
            if r['samples']=='16' and r['sky']=='both' and r['line']=='6.391':
                for zone in ('core','ring'):
                    cells=[t for t in tiles if t['region']==zone and t['anchor']==r['anchor']]
                    column='common' if r['mask']=='common' else 'p'+r['position']
                    total=sum(int(t['total']) for t in cells)
                    used=sum(int(t[column]) for t in cells)
                    self.assertEqual(int(r['used_'+zone]),used)
                    self.assertEqual(int(r['total_'+zone]),total)
                    self.assertAlmostEqual(float(r['f_'+zone]),used/total)
        self.assertGreater(seen['16','peak','own','1','6.391'],0)
        stress=read('miri/stability.csv')
        self.assertEqual(len(stress),64)
        for r in stress:
            self.assertLess(float(r['difference']),0)
            if r['windows']=='all' and r['samples'] in ('8','16'):
                self.assertAlmostEqual(float(r['difference']),seen[r['samples'],r['anchor'],'common',r['position'],'6.391'],places=6)

    def test_miri_prediction_and_quenching(self):
        from statistics import median
        widths=[float(r['width_nm']) for r in read('miri/widths.csv') if r['line']=='H13-7'
                and r['weighted']=='0' and r['radius_nm']=='7']
        matched={(r['anchor'],r['position']):r for r in read('miri/overlap.csv') if r['line']=='6.391'
                 and r['sky']=='both' and r['mask']=='common' and r['samples']=='16'}
        forecasts=read('miri/forecast.csv')
        self.assertEqual(len(forecasts),320)
        for r in forecasts:
            if r['mode']=='nebula':self.assertAlmostEqual(float(r['width_nm']),median(widths))
            obs=matched[r['anchor'],r['position']][r['region']]
            self.assertAlmostEqual(float(obs),float(r['measured']),places=5)
            self.assertAlmostEqual(float(r['measured'])-float(r['predicted']),float(r['residual']),places=6)
            self.assertEqual(r['boundary'],'0')
        models=read('miri/excitation.csv')
        self.assertEqual(len(models),54)
        A=sum(float(r['A_s']) for r in read('miri/branches.csv'))
        self.assertAlmostEqual(A,24.034,places=5)
        for r in models:
            self.assertAlmostEqual(A,float(r['A_s']))
            self.assertLess(abs(float(r['thin'])-float(r['ratio'])),.00001)
            self.assertTrue(.2<float(r['ratio'])<.6)
            for s in models:
                if s['km']!=r['km'] or s['frame']!=r['frame']:continue
                delta=abs(float(r['ratio'])-float(s['ratio']))
                if s['nodes']==r['nodes']:self.assertLess(delta,.0009)
                if s['rate']==r['rate']:self.assertLess(delta,.00162)

    def test_validation_miri(self):
        files=read('validation/miri_files.csv')
        self.assertEqual([r['visit'] for r in files],['015']*4+['016']*2)
        for r in read('validation/miri_pixels.csv'):
            for key in ('f_core','f_ring'):
                self.assertTrue(0<float(r[key])<=1)
        trials=read('validation/exposures.csv')
        self.assertEqual(len(trials),4*5*6*4)
        for r in trials:
            a,b=float(r['core']),float(r['ring'])
            self.assertAlmostEqual(b/a,float(r['ratio']),places=6)
            self.assertEqual(int(r['positive']),int(min(a,b)>0))
        control={r['position']:r for r in trials if r['centre']=='base' and r['sky']=='both' and r['line']=='6.391'}
        self.assertEqual(sum(float(r['ratio'])>1 for r in control.values()),1)
        self.assertLess(float(control['4']['ring']),0)
        models=read('validation/effective.csv')
        self.assertEqual(len(models),40)
        for r in models:
            self.assertTrue(1<=float(r['width_nm'])<=4)
            self.assertAlmostEqual(float(r['measured']),float(control[r['position']][r['region']]))
            self.assertAlmostEqual(float(r['measured'])-float(r['predicted']),float(r['residual']))

    def test_validation_passbands(self):
        inputs=read('validation/nodes.csv')
        self.assertEqual(len(inputs),8)
        for band in 'VR':
            nodes=[r for r in inputs if r['band']==band and r['filter']=='band']
            self.assertAlmostEqual(sum(float(r['weight']) for r in nodes),1)
            self.assertTrue(all(0<float(r['weight'])<1 for r in nodes))
        weights={(r['band'],r['filter'],r['node']):float(r['weight']) for r in inputs}
        raw=read('validation/scattering.csv')
        self.assertEqual(len(raw),448)
        groups={}
        for r in raw:
            k=tuple(r[t] for t in ('shape','order','rotations','filter','band','radius'))
            groups.setdefault(k,[]).append(r)
        grid=read('validation/polarisation.csv')
        self.assertEqual(len(grid),216)
        for case in grid:
            f=float(case['fraction'])
            radii=[.08,.12,.16,.20,.28]
            if case['radii']=='9':
                self.assertEqual(case['order'],'10')
                radii=sorted(radii+[.10,.14,.18,.24])
            for band in 'VR':
                num=den=0.
                for i,a in enumerate(radii):
                    da=(radii[min(i+1,len(radii)-1)]-radii[max(i-1,0)])/2
                    k=tuple(case[t] for t in ('shape','order','rotations','filter'))+(band,str(a))
                    self.assertEqual(len(groups[k]),3 if case['filter']=='band' else 1)
                    for r in groups[k]:
                        w=weights[band,r['filter'],r['node']]*da*a**(2-float(case['slope']))
                        s,p=[f*float(r[key])+(1-f)*float(r[key.upper()]) for key in 'sp']
                        num+=w*(s-p)
                        den+=w*(s+p)
                self.assertAlmostEqual(100*num/den,float(case[band]),places=7)
            self.assertEqual(int(case['match']),int(abs(float(case['V'])+1.05)<=.15 and abs(float(case['R'])+.82)<=.13))

    def test_water_gridding(self):
        from itertools import product
        from statistics import median
        groups=set(product(('drizzle','emsm','msm'),'1234'))
        def key(row):return row['kernel'],row['position']
        settings=read('systematics/kernels.csv')
        self.assertEqual(len(settings),len(groups))
        self.assertEqual({key(r) for r in settings},groups)
        spectra={k:[] for k in groups}
        for r in read('systematics/spectra.csv'):
            spectra[key(r)].append(float(r['um']))
            self.assertTrue(0<float(r['sigma'])<float(r['sigma_xy']))
            self.assertTrue(math.isfinite(float(r['Jy'])))
        expected={}
        for r in settings:
            w=spectra[key(r)]
            self.assertEqual(len(w),474)
            self.assertTrue(2.571<w[0]<w[-1]<2.759)
            self.assertTrue(all(abs(b-a-.000396)<1e-9 for a,b in zip(w,w[1:])))
            self.assertTrue(.85<float(r['coverage'])<=1.000001 and int(r['cells'])>=60)
            self.assertTrue(all(0<float(r[f])<1 for f in ['rx','ry','rl']))
            decay=float(r['rl'])
            band=int(r['band'])
            self.assertTrue(decay**band<=1e-7<decay**(band-1))
            for lag in range(1,band):
                for kind in ['spectrum','both']:
                    expected[key(r),kind,lag]=[0,decay**lag]
        with (ROOT/'data/systematics/lags.csv').open() as f:
            for r in csv.DictReader(f):
                k=key(r),r['kind'],int(r['lag'])
                index,bound=expected[k]
                self.assertEqual(int(r['start']),index)
                self.assertTrue(0<float(r['corr'])<=bound*(1+1e-8))
                expected[k][0]+=1
        for (_,_,lag),(n,_) in expected.items():self.assertEqual(n,474-lag)
        results=read('systematics/uncertainty.csv')
        self.assertEqual(len(results),48)
        by={(key(r),r['kind']):r for r in results}
        for k in groups:
            cases=[by[k,i] for i in ('diagonal','space','spectrum','both')]
            for field in ['T_K','opr','Q27','chi2','shift_nm']:
                self.assertEqual(len({r[field] for r in cases}),1)
            for r in cases:
                self.assertEqual((r['channels'],r['draws'],r['boundary'],r['flags']),('474','128','0','0'))
                self.assertTrue(all(abs(float(r[c]))<1 for c in ('corrTO','corrTQ','corrOQ')))
                self.assertTrue(all(float(r[c])>0 for c in ('sdT','sdOPR','sdQ')))
        for mode in ('drizzle','emsm','msm'):
            for field in ['sdOPR','sdQ']:
                inflation=median(float(by[k,'both'][field])/float(by[k,'diagonal'][field]) for k in groups if k[0]==mode)
                reference={'drizzle':(2.458,2.356),'emsm':(3.498,3.278),'msm':(5.582,5.245)}
                self.assertAlmostEqual(inflation,reference[mode][int(field=='sdQ')],delta=.001)

    def test_water_fluorescence(self):
        models=read('repeat/fluorescence.csv')
        spectra=read('repeat/spectrum.csv')
        windows=read('repeat/windows.csv')
        self.assertEqual((len(models),len(spectra),len(windows)),(4,71646,30))
        reference={(r['visit'],r['um']):float(r['thin']) for r in read('retrieval/blur.csv') if r['length_km']=='0'}
        for m in models:
            for k in ('config_sha256','response_sha256'):
                self.assertRegex(m[k],r'^[a-f0-9]{64}$')
        for r in windows:
            tau=float(r['tau'])
            self.assertAlmostEqual(float(r['response']),math.expm1(-tau)/(100*math.expm1(-tau/100)),places=8)
            self.assertAlmostEqual(float(r['thin']),reference[r['visit'],r['um']],places=5)
            self.assertTrue(0<float(r['central'])<=1 and 0<=float(r['leak'])<1)
            spatial=[float(r[k]) for k in ['thin','nucleus','km500','km2000']]
            self.assertTrue(all(a<b for a,b in zip(spatial,spatial[1:])))
        # Integrate the 6.391 μm blend directly, including the wings outside the window.
        r,=[r for r in windows if r['um']=='6.391' and r['width_nm']=='2']
        flux=[]
        for scale in ('1','0.01'):
            total=0
            for p in spectra:
                if p['visit']!=r['visit'] or p['scale']!=scale:continue
                d=1000*(float(p['um'])-6.391)
                a=math.sqrt(4*math.log(2)/(4-.01))
                weight=(math.erf((4-d)*a)+math.erf((4+d)*a))/2
                total+=weight*(.75*float(p['ortho_Jy'])+.25*float(p['para_Jy']))
            flux.append(.01*total)
        self.assertAlmostEqual(flux[0],float(r['Jy_nm']),places=9)
        self.assertAlmostEqual(flux[0]/(100*flux[1]),float(r['response']),places=8)
        self.assertGreater(float(r['measured']),float(r['km2000']))

    def test_polarisation_grid(self):
        terms=read('repeat/scattering.csv')
        models=read('repeat/polar.csv')
        self.assertEqual((len(terms),len(models)),(132,540))
        keys=('shape','band','order','rotations')
        previous={tuple(p[k] for k in (*keys,'slope','fraction')):float(p['pol_pct'])
                  for p in read('calibration/precision.csv') if p['carbon']=='0' and p['order']=='8' and p['rotations']=='512'}
        results={}
        for m in models:
            grid=m['grid']
            fine=[p for p in terms if all(p[k]==m[k] for k in keys)
                  and (grid=='extended' or (grid=='single_size')==(p['radius']=='0.28'))]
            self.assertEqual(len(fine),dict(extended=5,single_size=1,previous=4)[grid])
            f=float(m['fraction'])
            weights=[float(p['radius'])**(2-float(m['slope'])) for p in fine]
            s,t=[sum((f*float(p[k])+(1-f)*float(p[k.upper()]))*w for p,w in zip(fine,weights)) for k in 'sp']
            value=float(m['pol_pct'])
            self.assertAlmostEqual(100*(s-t)/(s+t),value,places=7)
            key=tuple(m[k] for k in (*keys,'slope','fraction'))
            if grid=='previous' and key in previous:self.assertAlmostEqual(value,previous[key],places=6)
            if m['order']=='10' and m['rotations']=='2048':
                results.setdefault((grid,m['shape'],m['slope'],m['fraction']),{})[m['band']]=value
        self.assertEqual(len(results),42)
        self.assertFalse(any(abs(p['V']+1.05)<=.15 and abs(p['R']+.82)<=.13 for p in results.values()))

    def test_uv_registration(self):
        from statistics import median
        stars=read('repeat/standards.csv')
        self.assertEqual(len(stars),26)
        self.assertTrue(all(float(r['flux1565'])>3e-9 and abs(float(r['lat']))<70 for r in stars))
        offsets=read('repeat/offsets.csv')
        self.assertEqual(len(offsets),385)
        for r in offsets:
            self.assertAlmostEqual(math.hypot(float(r['dx_deg']),float(r['dy_deg'])),float(r['sep_deg']))
            self.assertGreaterEqual(float(r['peak_R']),max(100,5*float(r['mad_R']))-1e-5)
        trials=read('repeat/alignment.csv')
        self.assertEqual(len(trials),64)
        for frame,n in [('0',79),('1',2485)]:
            self.assertEqual(sum(int(r['matches']) for r in trials if r['ecliptic']==frame),n)
        self.assertAlmostEqual(median(float(r['sep_deg']) for r in offsets),.282271,places=6)
        for night in [r for r in trials if r['ecliptic']=='1']:
            group=[r for r in offsets if r['date']==night['date'] and r['side']==night['side']]
            self.assertEqual(len(group),int(night['peaks']))

    def test_scan_footprints(self):
        from datetime import datetime,timedelta
        schedule=read('repeat/schedule.csv')
        beams=read('repeat/footprint.csv')
        self.assertEqual((len(schedule),len(beams)),(16,566))
        self.assertEqual(sum(int(r['center']) for r in beams),224)
        for r in schedule:
            points=[p for p in beams if p['date']==r['date']]
            self.assertEqual(len(points),int(r['n']))
            total=sum(float(p['area']) for p in points)
            self.assertTrue(all(0<float(p['area'])<=1 for p in points))
            def weighted(key):
                return sum(float(p['area'])*float(p[key]) for p in points)/total
            self.assertAlmostEqual(weighted('day'),float(r['day']),places=7)
            self.assertAlmostEqual(weighted('edge'),float(r['edge']))
            self.assertAlmostEqual((weighted('side')+1)/2,float(r['plus']))
            stamp=datetime(2025,10,1)+timedelta(days=weighted('day'))
            self.assertLess(abs((stamp-datetime.fromisoformat(r['utc'])).total_seconds()),1.01)
            self.assertEqual(float(r['plus'])==1,r['date']<'2025-12')

    def test_solar_crosscheck(self):
        from statistics import median
        rates=read('repeat/rates.csv')
        data=read('repeat/lyra.csv')
        self.assertEqual((len(data),len(rates)),(181,48))
        use=[r for r in data if int(r['kept'])>=720]
        self.assertEqual(len(use),176)
        factor=median(float(r['goes_W_m2'])/float(r['W_m2']) for r in use)
        for r in data:
            self.assertEqual(int(r['use']),int(r['kept'])>=720)
            self.assertRegex(r['sha256'],'^[0-9a-f]{64}$')
        for t in read('repeat/schedule.csv'):
            group=[r for r in rates if r['date']==t['date']]
            self.assertEqual({r['source'] for r in group},{'EXIS','LYRA','scaled'})
            for r in group:
                self.assertAlmostEqual(float(r['scale']),factor if r['source']=='scaled' else 1.)
                self.assertAlmostEqual(float(r['Q28']),float(r['adjusted'])*1.28)
                self.assertAlmostEqual(float(r['response'])*float(r['Q28']),
                                       float(group[0]['response'])*float(group[0]['Q28']),places=5)

    def test_repeat_water(self):
        from statistics import mean,median,stdev
        files=read('repeat/inputs.csv')
        self.assertEqual({(int(r['visit']),int(r['position'])) for r in files},
                         {(v,p) for v in [5,7,71,72,73,74] for p in range(1,5)})
        self.assertEqual(len({r['sha256'] for r in files}),24)
        for f in files:
            self.assertTrue(f['url'].endswith('/'+f['file']))
            self.assertRegex(f['sha256'],'^[0-9a-f]{64}$')
        water=read('repeat/water.csv')
        draws=read('repeat/draws.csv')
        cells=read('repeat/cells.csv')
        self.assertEqual((len(water),len(draws),len(cells)),(12,512,2440))
        for r in read('repeat/scatter.csv'):
            k=r['quantity']
            a=[float(z[k]) for z in water if z['center']=='profile']
            self.assertAlmostEqual(mean(a),float(r['mean']))
            self.assertAlmostEqual(stdev(a),float(r['sd']))
            self.assertAlmostEqual(median(stdev(float(z[k]) for z in draws if z['position']==p)
                                          for p in '1234'),float(r['noise']))
            for method in ['profile','integer']:
                values={}
                for z in cells:
                    if z['center']==method:values.setdefault((z['x'],z['y']),[]).append(float(z[k]))
                self.assertEqual(len(values),int(r['common']))
                self.assertTrue(all(len(z)==4 for z in values.values()))
                self.assertAlmostEqual(math.sqrt(2*mean(stdev(v)**2 for v in values.values())),
                                       float(r['rms_'+method]),places=6)

    def test_repeat_methane(self):
        sample=read('repeat/methane.csv')
        self.assertEqual(len(sample),660)
        for r in sample:
            self.assertAlmostEqual(float(r['um'])-float(r['native_um']),.000399)
            self.assertGreaterEqual(float(r['coverage']),.85)
        groups={}
        for r in sample:
            if r['center']=='profile':
                groups.setdefault((r['visit'],r['position']),{})[int(r['offset'])]=float(r['raw_uJy'])
        self.assertEqual(len(groups),20)
        for z in groups.values():
            self.assertEqual(set(z),set(range(-5,6)))
            self.assertTrue(z[-1]>z[0]>z[1])

    def test_paired_water(self):
        from statistics import mean,median,stdev
        pairs=read('calibration/paired.csv')
        cells={}
        for r in pairs:
            v=r['version']
            self.assertEqual(r['context'],{'1.20.2':'jwst_1464.pmap','3.0.0':'jwst_1584.pmap'}[v])
            xy=int(r['x']),int(r['y'])
            self.assertLess(math.hypot(*xy),18)
            self.assertNotIn(xy,cells.setdefault(v,{}))
            self.assertAlmostEqual(3*float(r['No18'])/float(r['Np18']),float(r['opr']),places=6)
            cells[v][xy]=r
        old,new=cells['1.20.2'],cells['3.0.0']
        self.assertEqual(old.keys(),new.keys())
        self.assertEqual(len(old),1001)
        self.assertTrue(all(old[p]['channels']==new[p]['channels'] for p in old))
        summaries=read('calibration/blocks.csv')
        self.assertEqual(len(summaries),84)
        for r in summaries:
            n=int(r['n'])
            side=int(r['block'])
            self.assertAlmostEqual(float(r['archive'])-float(r['replay']),float(r['delta']),places=7)
            self.assertLessEqual(float(r['low']),float(r['se']))
            self.assertLessEqual(float(r['se']),float(r['high']))
            if r['quantity']=='Q27':continue
            zone=[p for p in old if int(r['lo'])<=math.hypot(*p)<int(r['hi'])]
            self.assertEqual(n,len(zone))
            diffs={p:float(new[p][r['quantity']])-float(old[p][r['quantity']]) for p in zone}
            delta=mean(diffs.values())
            self.assertAlmostEqual(delta,float(r['delta']),places=7)
            errors=[]
            for a in range(side):
                for b in range(side):
                    totals={}
                    for (x,y),value in diffs.items():
                        key=((x-a)//side,(y-b)//side)
                        totals[key]=totals.get(key,0)+value-delta
                    if len(totals)>1:errors.append(stdev(totals.values())*math.sqrt(len(totals))/n)
            self.assertEqual(len(errors),int(r['tilings']))
            self.assertAlmostEqual(median(errors),float(r['se']),places=7)
        lags=read('calibration/lags.csv')
        self.assertEqual(len(lags),22)
        for r in lags:
            self.assertTrue(-1<=float(r['p16'])<=float(r['median'])<=float(r['p84'])<=1)
            self.assertEqual(int(r['pairs']),sum((x+int(r['dx']),y+int(r['dy'])) in old for x,y in old))

    def test_water_inputs(self):
        ramps=read('calibration/ramps.csv')
        self.assertEqual(len(ramps),8)
        self.assertEqual({r['file'] for r in ramps},
                         {f'jw05094005001_02101_{i:05}_nrs{d}_uncal.fits' for i in range(1,5) for d in (1,2)})
        for r in ramps:
            self.assertTrue(r['url'].endswith('/'+r['file']))
            self.assertRegex(r['sha256'],r'^[0-9a-f]{64}$')
        refs=read('calibration/references.csv')
        self.assertEqual(len({r['file'] for r in refs}),42)
        for r in refs:
            self.assertRegex(r['sha1'],r'^[0-9a-f]{40}$')
            self.assertGreater(int(r['bytes']),0)
        first=read('calibration/dark1.csv')
        second=read('reduction/dark.csv')
        self.assertEqual([(r['first'],r['last']) for r in first],[(r['first'],r['last']) for r in second])
        self.assertNotEqual(first,second)
        for r in first:self.assertRegex(r['sha256'],r'^[0-9a-f]{64}$')

    def test_visit_resampling(self):
        from itertools import product
        from statistics import mean,stdev
        source=read('retrieval/quotient.csv')
        samples=read('calibration/visits.csv')
        self.assertEqual(len(samples),12)
        for r in samples:
            group=[s for s in source if (s['degree'],s['thin_CO2'],s['T_water'])==(r['degree'],r['thin'],r['T_K'])]
            c,w=[[float(s[k]) for s in group] for k in ('QC27','QW27')]
            self.assertEqual(len(set(s['visit'] for s in group)),5)
            ratio=sum(c)/sum(w)
            self.assertAlmostEqual(ratio,float(r['ratio']))
            self.assertAlmostEqual(mean(x/y for x,y in zip(c,w)),float(r['mean_ratio']))
            se=stdev(x-ratio*y for x,y in zip(c,w))/math.sqrt(len(w))/mean(w)
            self.assertAlmostEqual(se,float(r['paired']))
            draws=sorted(sum(c[i] for i in ix)/sum(w[i] for i in ix) for ix in product(range(5),repeat=5))
            self.assertEqual(len(draws),int(r['samples']))
            for k in (16,84):
                lo,t=divmod((len(draws)-1)*k,100)
                self.assertAlmostEqual((draws[lo]*(100-t)+draws[lo+1]*t)/100,float(r[f'p{k}']))

    def test_dust_precision(self):
        terms=read('calibration/terms.csv')
        models=read('calibration/precision.csv')
        self.assertEqual((len(terms),len(models)),(96,216))
        for m in models:
            fine=[p for p in terms if all(p[k]==m[k] for k in ('shape','carbon','band','order','rotations'))]
            self.assertEqual(len(fine),4)
            weights=[float(p['radius_um'])**(2-float(m['slope'])) for p in fine]
            f=float(m['fraction'])
            s,t=[f*sum(float(p[k])*w for p,w in zip(fine,weights))/sum(weights)
                 +(1-f)*float(fine[0][k.upper()]) for k in ['s','p']]
            self.assertAlmostEqual(100*(s-t)/(s+t),float(m['pol_pct']),places=7)
        dense=[float(m['pol_pct']) for m in models if m['rotations']=='512']
        self.assertEqual(len(dense),72)
        self.assertAlmostEqual(min(dense),.06566649,places=7)

    def test_sensor_projection(self):
        from statistics import median
        rays=read('calibration/rays.csv')
        gains=read('calibration/gains.csv')
        visits=read('calibration/passages.csv')
        views={v['date'] for v in visits}
        self.assertEqual((len(views),len(visits),len(gains)),(16,32,800))
        self.assertEqual(sum(int(v['hits']) for v in visits),len(rays))
        applied={(r['date'],r['side'],r['pixel']):float(r['applied']) for r in gains}
        for s in ['1','-1']:
            for k in range(25):
                train=[float(r['gain']) for r in gains if r['date']<'2025-12' and r['side']==s and int(r['pixel'])==k]
                self.assertEqual(len(train),7)
                for day in views:
                    if day>='2025-12':self.assertAlmostEqual(applied[day,s,str(k)],median(train))
        for r in rays:
            self.assertAlmostEqual(float(r['counts'])*applied[r['date'],r['side'],r['pixel']],
                                   float(r['predicted_R']),places=5)
        for v in visits:
            times=[float(r['day']) for r in rays if (r['date'],r['side'])==(v['date'],v['side'])]
            self.assertEqual(len(times),int(v['hits']))
            if times:
                for k,a in zip(('first','mid','last'),[min(times),median(times),max(times)]):
                    self.assertAlmostEqual(float(v[k]),a,places=7)
            else:self.assertEqual(v['mid'],'')

    def test_hydrogen_steps(self):
        from statistics import median
        rates=read('calibration/scan.csv')
        self.assertEqual(len(rates),96)
        days={r['date'] for r in rates}
        self.assertEqual(len(days),16)
        for date in days:
            group=[r for r in rates if r['date']==date]
            self.assertEqual(len(group),6)
            self.assertEqual(len({r['utc'] for r in group}),1)
            self.assertEqual(len({r['signal'] for r in group}),1)
            for r in group:
                self.assertAlmostEqual(float(r['Q28'])/1.28,float(r['adjusted']))
                self.assertAlmostEqual(float(r['response'])*float(r['adjusted']),
                                       float(group[0]['response'])*float(group[0]['adjusted']),places=5)
        best=[r for r in rates if (r['goes'],r['lag_d'],r['steps'])==('18','0','16')]
        self.assertAlmostEqual(median(abs(float(r['adjusted'])/float(r['published'])-1) for r in best),.369104,places=6)

    def test_methane_influence(self):
        fits=read('calibration/blends.csv')
        points=read('calibration/influence.csv')
        self.assertEqual((len(fits),len(points)),(21,276))
        for f in ['0','0.02','0.05']:
            base,=[r for r in fits if r['floor']==f and r['species']=='all']
            channels=[r for r in points if r['floor']==f]
            self.assertEqual(len(set(r['channel'] for r in channels)),92)
            self.assertAlmostEqual(sum(float(p['share']) for p in channels),1)
            self.assertAlmostEqual(float(base['reduced'])*86,float(base['chi2']),places=5)
            self.assertEqual(max(channels,key=lambda p:abs(float(p['delta_pp'])))['um'],'3.31495139')
            for p in channels:
                flux=float(p['raw'])-sum(float(p[k]) for k in ('CH3OH','H2CO','OH'))
                self.assertAlmostEqual(flux,float(p['archive']),delta=.001)
                self.assertAlmostEqual(float(p['z'])**2/float(base['chi2']),float(p['share']))
                self.assertAlmostEqual(float(p['omit_DH'])-float(base['DH_pct']),float(p['delta_pp']))

    def test_line_centres_and_sky(self):
        models=read('calibration/depth.csv')
        sky=read('calibration/background.csv')
        self.assertEqual((len(models),len(sky)),(60,180))
        for p in models:
            sigma=float(p['strength'])*float(p['rest_um'])*299792.458/(1e4*math.sqrt(math.pi)*float(p['b_kms']))
            self.assertTrue(math.isclose(sigma*float(p['column_cm2']),float(p['tau']),rel_tol=1e-8))
            self.assertLess(abs(float(p['um'])-float(p['rest_um'])),.004)
        signals=read('audit/miri.csv')
        for r in sky:
            self.assertAlmostEqual(float(r['ring'])/float(r['core']),float(r['ratio']))
            if r['um']=='6.391':
                self.assertGreater(float(r['ratio']),1)
                self.assertEqual(int(r['n_ring']),223 if r['common']=='1' else 236)
            if (r['degree'],r['edge_nm'],r['sky'])==('1','6','median'):
                for k,x in [('core','0'),('ring','1')]:
                    orig,=[p for p in signals if p['centre_um']==r['um'] and p['r0']==x]
                    self.assertAlmostEqual(float(r[k]),float(orig['line_MJy_sr_nm']),delta=.000001)

    def test_water_retrieval(self):
        from statistics import mean
        models=read('retrieval/models.csv')+read('retrieval/band_models.csv')
        self.assertEqual(len(models),95)
        for field in ['config_sha256','response_sha256']:
            self.assertEqual(len({r[field] for r in models}),95)
            for r in models:self.assertRegex(r[field],r'^[a-f0-9]{64}$')
        self.assertEqual(len(read('retrieval/g235.csv')),480)
        zones=read('retrieval/zones.csv')
        pixels=read('retrieval/spaxels.csv')
        self.assertEqual(len(zones),24)
        self.assertEqual(len(pixels),1004)
        self.assertEqual(len({(r['x'],r['y']) for r in pixels}),1004)
        for r in zones+pixels:
            a,b=float(r['No18']),float(r['Np18'])
            self.assertAlmostEqual(3*a/b,float(r['opr']),places=7)
            self.assertAlmostEqual(.75*a+.25*b,float(r['N18']),places=7)
            self.assertTrue(6<=float(r['T_K'])<=50)
        inner=[float(r['opr']) for r in pixels if math.hypot(int(r['x']),int(r['y']))<10]
        self.assertEqual(len(inner),305)
        self.assertAlmostEqual(mean(inner),2.69920,places=5)
        outer,=[r for r in zones if r['inner_px']=='16' and r['degree']=='2' and
                r['thin']=='0' and float(r['shift_nm'])>0]
        self.assertAlmostEqual(float(outer['T_K']),13.00618,places=5)
        # Independent midpoint quadrature over the projected parent shell.
        a=1.6*math.pi/648000*1.8013*149597870700
        b=a*18/16
        tau=45390*2.37281**2
        steps=50000
        lengths=[310*tau*math.sqrt(1-((j+.5)/steps)**2) for j in range(steps)]
        fraction=mean(math.exp(-a/s)-math.exp(-b/s) for s in lengths)
        self.assertAlmostEqual(float(outer['N18'])*1e-9*math.pi*(b*b-a*a)/tau/fraction,
                               float(outer['Q27']),delta=.00002)
        results=read('retrieval/quotient.csv')
        self.assertEqual(len(results),60)
        for r in results:
            self.assertAlmostEqual(float(r['QC27'])/float(r['QW27']),float(r['ratio']),places=7)
            self.assertEqual((r['boundary'],r['nc'],r['nw']),('0','241','623'))

    def test_methane_joint(self):
        cov=read('retrieval/covariance.csv')
        fits=read('retrieval/joint.csv')
        self.assertEqual((len(fits),len(cov)),(9,36))
        variables=['T_K','Q4_25','Q3D_25','DH_pct']
        for r in fits:
            self.assertEqual((r['channels'],r['draws'],r['boundary']),('92','600','0'))
            self.assertAlmostEqual(25*float(r['Q3D_25'])/float(r['Q4_25']),float(r['DH_pct']),places=7)
            data=[z for z in cov if (z['degree'],z['floor'])==(r['degree'],r['floor'])]
            self.assertEqual([z['variable'] for z in data],variables)
            for i,x in enumerate(variables):
                self.assertGreater(float(data[i][x]),0)
                for j,y in enumerate(variables):
                    self.assertEqual(data[i][y],data[j][x])
            corr=float(data[0]['DH_pct'])/math.sqrt(float(data[0]['T_K'])*float(data[3]['DH_pct']))
            self.assertAlmostEqual(corr,float(r['corr_T_DH']),places=7)

    def test_miri_star(self):
        pixels=read('retrieval/psf.csv')
        lines={(r['visit'],r['centre_um'],r['r0']):float(r['line_MJy_sr_nm']) for r in read('audit/miri.csv')}
        models=read('retrieval/blur.csv')
        self.assertEqual(len(models),40)
        for r in models:
            v,u=r['visit'],r['um']
            self.assertAlmostEqual(lines[v,u,'1']/lines[v,u,'0'],float(r['measured']),places=8)
            values=[float(r[k]) for k in ('thin','tau03','tau1','tau3')]
            self.assertEqual(values,sorted(values))
            if r['length_km']!='0':continue
            stamp=sorted((math.hypot(float(p['x_as']),float(p['y_as'])),float(p['weight']))
                         for p in pixels if (p['visit'],p['um'])==(v,u))
            total=0
            for radius,w in stamp:
                for q in (50,80):
                    if total<q/100<=total+w:self.assertAlmostEqual(radius,float(r['r%d_as'%q]),places=8)
                total+=w
            self.assertAlmostEqual(total,1,places=8)
            self.assertTrue(.23<values[0]<.24)
            self.assertEqual(bool(r['tau_match']),u!='6.391')

    def test_swan_absolute(self):
        from statistics import median
        scans=read('retrieval/sensors.csv')
        self.assertEqual(len(scans),16)
        self.assertEqual(sum(int(r['invalid']) for r in scans),1)
        self.assertEqual(max(int(r['gap_s']) for r in scans),57273)
        for r in scans:
            self.assertLess(int(r['unique']),int(r['packets']))
            self.assertTrue(float(r['early'])<float(r['middle'])<float(r['late']))
            self.assertRegex(r['sha256'],r'^[0-9a-f]{64}$')
        for r in read('retrieval/solar.csv'):
            self.assertAlmostEqual(float(r['W_m2'])*121.567e-9/6.62607015e-34/299792458/1e4/float(r['photons']),1,places=8)
        rates=read('retrieval/hydrogen.csv')
        self.assertEqual(len(rates),32)
        for r in rates:
            self.assertAlmostEqual(float(r['pressure'])/1.28,float(r['kappa']),places=7)
            self.assertLess(abs(float(r['middle'])/float(r['kappa'])-1),.006)
            self.assertTrue(0<float(r['g0'])<float(r['g_comet']))
        self.assertAlmostEqual(median(abs(float(r['kappa'])/float(r['published'])-1)
                                      for r in rates if r['history']=='power'),.46034,places=5)

    def test_aggregate_scattering(self):
        opt=read('comparison/polarimetry.csv')
        alma=read('audit/alma.csv')
        grid=read('retrieval/aggregate.csv')
        phase=read('retrieval/phase.csv')
        mm=read('retrieval/continuum.csv')
        self.assertEqual((len(grid),len(phase),len(mm)),(150,330,150))
        checks=read('retrieval/orientations.csv')
        self.assertEqual(len(checks),120)
        self.assertEqual(sum(int(p['flipped']) for p in checks),2)
        for p in checks:
            self.assertEqual(float(p['sample256'])*float(p['sample1024'])<0,p['flipped']=='1')
            base,=[r for r in grid if r['coupled']=='1' and
                   all(r[k]==p[k] for k in ('shape','radius_um','fraction'))]
            self.assertEqual(base['P'+p['band']+'18_06'],p['sample256'])
        for r,m in zip(grid,mm):
            match=lambda p:all(p[k]==r[k] for k in ('shape','radius_um','coupled'))
            self.assertTrue(match(m))
            self.assertEqual((m['fraction'],m['flux106']),(r['fraction'],r['flux106']))
            chi=sum(((float(m['flux'+z['frequency_GHz']])-float(z['flux_uJy']))/float(z['rms_uJy']))**2
                    for z in alma if z['fit']=='1')
            self.assertAlmostEqual(chi,float(m['score']),places=7)
            f=float(r['fraction'])
            for z,p in zip(opt,filter(match,phase),strict=True):
                s,t=[f*float(p[k+'_fine'])+(1-f)*float(p[k+'_large']) for k in ('s','p')]
                model=100*(s-t)/(s+t)
                key='P'+z['band']+z['phase_deg'].replace('.','_')
                self.assertAlmostEqual(float(r[key]),model,delta=1e-6)
                self.assertEqual(p['used']=='1',float(z['phase_deg'])>20 and z['flag']!='b')
                if p['used']=='1':chi+=((model-float(z['Pr_pct']))/float(z['error_pct']))**2
            self.assertTrue(math.isclose(float(r['score']),chi,rel_tol=1e-6))

    def test_recalibrated_annuli(self):
        from statistics import mean
        from itertools import product
        visits=['7','71','72','73','74']
        centers=read('reduction/cube_centers.csv')
        self.assertEqual(len(centers),10)
        for visit in visits:
            a,b=[r for r in centers if r['visit']==visit]
            self.assertEqual([a['version'],b['version']],['3.0.0','1.20.2'])
            self.assertEqual([a['context'],b['context']],['jwst_1584.pmap','jwst_1464.pmap'])
            self.assertEqual([a['cube'],b['cube']],['COMPLETE']*2)
            east=(float(a['ra_deg'])-float(b['ra_deg']))*math.cos(math.radians(float(a['dec_deg'])))
            north=float(a['dec_deg'])-float(b['dec_deg'])
            self.assertLess(math.hypot(east,north)*3600,.1)
        samples=read('reduction/pixels.csv')
        by_pixel={(r['visit'],r['order'],int(r['x']),int(r['y'])):r for r in samples}
        self.assertEqual(len(by_pixel),len(samples))
        for r in samples:
            for key,n in [('nc',241),('nw',623)]:
                self.assertEqual(r[key],r[key+'_old'])
                self.assertTrue(.8*n<=int(r[key])<=n)
            self.assertTrue(all(math.isfinite(float(v)) for v in r.values()))
            self.assertTrue(all(float(v)>0 for k,v in r.items() if k.startswith('err_')))
        ring=read('reduction/ring.csv')
        self.assertEqual(len(ring),50)
        cases=set(product(visits,['2','3'],[(0,0),(-1,0),(1,0),(0,-1),(0,1)]))
        used=set()
        for r in ring:
            visit,order=r['visit'],r['order']
            dx,dy=int(r['dx']),int(r['dy'])
            cases.remove((visit,order,(dx,dy)))
            keys={(visit,order,x+dx,y+dy) for x,y in product(range(-17,18),repeat=2)
                  if 256<=x*x+y*y<324}
            self.assertEqual(len(keys),int(r['total']))
            common=keys.intersection(by_pixel)
            used.update(common)
            self.assertEqual(len(common),int(r['paired']))
            self.assertLess(len(common),212)
            for key in ['co2','water','co2_old','water_old']:
                self.assertAlmostEqual(mean(float(by_pixel[k][key]) for k in common),float(r[key]),places=8)
            c=float(r['co2_old'])/float(r['co2'])
            w=float(r['water_old'])/float(r['water'])
            for value,key in [(c,'change_c_pct'),(w,'change_w_pct'),(c/w,'ratio_change_pct')]:
                self.assertAlmostEqual((value-1)*100,float(r[key]),delta=.00001)
        self.assertFalse(cases)
        self.assertEqual(used,set(by_pixel))

    def test_swan_field_photometry(self):
        """Reconstruct the mid-exposure aperture sum from the public sky panels."""
        fields=read('reduction/fields.csv')
        self.assertEqual(len(fields),176)
        keys='m5 m4 m3 m2 m1 center p1 p2 p3 p4 p5'.split()
        offsets=[(j+.5)/16-.5 for j in range(16)]
        for s in read('reduction/signal.csv'):
            rows=[r for r in fields if r['date']==s['date']]
            self.assertEqual([int(r['dy']) for r in rows],list(range(-5,6)))
            lon,lat=float(s['lon']),float(s['lat'])
            radius=math.degrees(math.atan(int(s['radius_km'])/149597870.7/float(s['delta'])))
            value=area=coverage=0
            for r in rows:
                dy=int(r['dy'])+.5-lat%1
                scale=math.cos(math.radians(dy+lat))
                for j,key in enumerate(keys):
                    dx=j-4.5-lon%1
                    if math.hypot(dx*scale,dy)>=2.25:continue
                    weight=sum(((dx+x)*scale)**2+(dy+y)**2<radius**2
                               for x in offsets for y in offsets)*scale/256
                    area+=weight
                    if r[key]:
                        coverage+=weight
                        value+=weight*float(r[key])
            self.assertAlmostEqual(value*area/coverage,float(s['static']),delta=.0001)

    def test_swan_moving_apertures(self):
        from datetime import datetime
        from statistics import median
        maps={r['file']:r for r in read('reduction/maps.csv')}
        self.assertEqual(len(maps),48)
        sample=read('reduction/signal.csv')
        self.assertEqual(len(sample),48)
        for r in sample:
            m=maps[r['file']]
            start,stop=map(datetime.fromisoformat,[m['start'],m['stop']])
            mid=start+(stop-start)/2
            self.assertEqual(r['mid_utc'],mid.isoformat(timespec='seconds'))
            self.assertEqual(r['date'],mid.date().isoformat())
            self.assertTrue(0.75<=float(r['coverage'])<=1.00001)
            if r['radius_km']=='5000000':
                self.assertGreater(float(r['signal']),max(float(r[k]) for k in 'm9 m6 m3 p3 p6 p9'.split()))
        rates=read('reduction/recovery.csv')
        self.assertEqual(len(rates),96)
        for history,expected in [('steady',1.129),('power',.58247)]:
            rows=[r for r in rates if r['history']==history and r['radius_km']=='5000000']
            training=[float(r['published'])/float(r['scaled_Q']) for r in rows if r['train']=='1']
            self.assertEqual(len(training),7)
            self.assertAlmostEqual(median(training),1)
            held=[abs(float(r['scaled_Q'])/float(r['published'])-1) for r in rows if r['date']>='2025-12']
            self.assertEqual(len(held),9)
            self.assertAlmostEqual(median(held),expected,delta=.0006)

    def test_transfer_and_dust_predictions(self):
        from audit import annuli
        transfer=read('reduction/transfer.csv')
        self.assertEqual(len(transfer),80)
        for r in transfer:
            self.assertTrue(0<float(r['ratio'])<1.1)
            if r['psf']=='0' and r['tau']=='0':
                rh,d=(2.202,1.799) if r['visit']=='6' else (2.541,1.826)
                self.assertAlmostEqual(float(r['ratio']),annuli(rh,d,int(r['length_km']),50000)[-1],delta=.00003)
        mixtures=read('reduction/mixtures.csv')
        self.assertEqual(len(mixtures),60)
        self.assertEqual(sum(float(r['PV18_06'])<0 for r in mixtures),13)
        for r in mixtures:
            chi=0.
            for obs in read('comparison/polarimetry.csv'):
                if obs['flag']=='b' or float(obs['phase_deg'])<=20:
                    continue
                value=float(r['P'+obs['band']+obs['phase_deg'].replace('.','_')])
                chi+=((value-float(obs['Pr_pct']))/float(obs['error_pct']))**2
            self.assertTrue(math.isclose(chi+float(r['chi_mm']),float(r['score']),rel_tol=1e-7))
        best=min(mixtures,key=lambda r:float(r['score']))
        self.assertAlmostEqual(float(best['flux106']),10.18,places=2)
        self.assertTrue(float(best['PV18_06'])>0 and float(best['PR18_06'])>0)

    def test_visit_clock_and_methane_masks(self):
        from datetime import time
        clocks = read('reduction/clocks.csv')
        self.assertEqual([int(r['visit']) for r in clocks],[7,71,72,73,74])
        def seconds(s):
            t=time.fromisoformat(s)
            return 3600*t.hour+60*t.minute+t.second+t.microsecond/1e6
        for r in clocks:
            self.assertEqual(r['table_utc'],r['visit_utc'][:5])
            self.assertAlmostEqual(seconds(r['science_utc'])-seconds(r['visit_utc']),float(r['lag_s']))
            self.assertGreater(float(r['lag_s']),2300)
        channels=read('reduction/channels.csv')
        for gas,n,m,chi in [('CH4',98,5,17568.98),('CH3D',110,34,690.92)]:
            rows=[r for r in channels if r['gas']==gas]
            self.assertEqual(len(rows),n)
            self.assertEqual(sum(int(r['masked']) for r in rows),m)
            calc=sum(((float(r['flux_uJy'])-float(r['line_uJy'])-float(r['baseline_uJy']))/float(r['sigma_uJy']))**2 for r in rows)
            self.assertAlmostEqual(calc,chi,delta=.05)
        fits=read('reduction/weights.csv')
        self.assertEqual(len(fits),18)
        for r in fits:
            self.assertAlmostEqual(25*2.36*float(r['scale3d'])/(18.56*float(r['scale4'])),float(r['dh_pct']),places=7)
            if r['degree']=='2' and r['weights']=='archive':
                self.assertAlmostEqual(float(r['dh_pct']),3.168 if r['grid']=='native' else 3.373,places=3)

    def test_audit_models(self):
        from audit import swan,annuli,dust_spectrum,polarization,envelope
        carbon=read('audit/carbon.csv')
        for gas,limits in [('CO2',(141,191)),('CO',(123,172))]:
            self.assertEqual(envelope([r for r in carbon if r['carrier']==gas]),limits)
        for rh,delta in [(2.202,1.799),(2.541,1.826)]:
            for length in [0,500,2000,10000,50000]:
                fine=swan(rh,length,.05)
                coarse=swan(rh,length)
                self.assertAlmostEqual(sum(p for _,p in coarse),1)
                self.assertTrue(all(p>=0 for _,p in coarse))
                self.assertAlmostEqual(sum(t*p for t,p in coarse),sum(t*p for t,p in fine),delta=.002)
                for x,y in zip(annuli(rh,delta,length),annuli(rh,delta,length,20000)):
                    self.assertAlmostEqual(x,y,delta=.0002)
        for r in read('audit/water.csv'):
            self.assertTrue(0<float(r['within3'])<float(r['within10'])<1)
            self.assertGreater(float(r['line_ratio']),float(r['continuum_ratio']))
        self.assertAlmostEqual(polarization(0,1.6+.1j),0)
        self.assertAlmostEqual(polarization(18.06,1.6+.1j),3.119729,places=5)
        for mode in (100,1000):
            for k in [.03,.1,.3]:
                coarse=list(dust_spectrum(mode,complex(1.6,k)))
                fine=list(dust_spectrum(mode,complex(1.6,k),2400))
                self.assertEqual([r[2] for r in coarse if r[3]=='0'],['106'])
                for a,b in zip(coarse,fine):
                    self.assertAlmostEqual(a[-2],b[-2],delta=.001)

    def test_jwst_extraction(self):
        from statistics import correlation,median
        products=read('audit/products.csv')
        self.assertEqual(len(products),10)
        self.assertTrue(all(re.fullmatch('[a-f0-9]{64}',r['sha256']) for r in products))
        log={r['visit']:r for r in read('audit/log.csv')}
        self.assertEqual(len(log),9)
        for r in read('audit/zenodo.csv'):
            self.assertEqual((r['start'],r['end']),(log['7']['start'],log['74']['end']))
            self.assertEqual(float(r['diameter_arcsec']),1.5)
        co=read('audit/co.csv')
        self.assertEqual(len(co),376)
        for r in co:
            self.assertEqual(float(r['median_mJy']),median(float(r[k]) for k in ('o007','o071','o072','o073','o074')))
        self.assertAlmostEqual(correlation([float(r['author_mJy']) for r in co],
                                           [float(r['median_mJy']) for r in co]),.99992043,places=7)
        annulus=read('audit/annulus.csv')
        self.assertEqual(len(annulus),6353)
        self.assertTrue(all(.5<=float(r['coverage'])<=1 for r in annulus))
        self.assertEqual({r['visit'] for r in annulus},{'7','71','72','73','74'})
        miri=read('audit/miri.csv')
        self.assertEqual(len(miri),30)
        self.assertTrue(all(abs(float(r['peak_um'])-float(r['centre_um']))<.003 and
                            float(r['min_coverage'])>.9 for r in miri))
        ch4=next(r for r in read('comparison/observations.csv') if r['id']=='miri-ch41')
        self.assertEqual((ch4['start'],ch4['r_min']),(log['6']['start'][:10],'2.202'))
        versions=read('audit/methane.csv')
        self.assertEqual(len(versions),12)
        for r in versions:
            if r['version']=='journal':
                self.assertAlmostEqual(25*float(r['ch3d_1e25'])/float(r['ch4_1e25']),float(r['dh_pct']),places=2)

    def test_atlas(self):
        from visitors import combined,verify
        rows=read('comparison/atlas.csv')
        self.assertEqual(len(rows),101)
        self.assertEqual([r['id'] for r in rows],[r['id'] for r in combined()])
        obs={r['id']:r for r in rows}
        claims=json.loads((ROOT/'research/claims.json').read_text())
        common=[c for c in claims if c['id'] in obs]
        self.assertEqual(len(common),14)
        for c in common:
            r=obs[c['id']]
            self.assertEqual((r['url'],float(r['value'])),(c['url'],c['value']))
            self.assertEqual(float(r['sigma'] or 0),c['error_plus'] or 0)
        self.assertEqual((obs['carbon-co']['low'],obs['carbon-co']['high']),('123','172'))
        self.assertEqual(obs['carbon-co2']['sigma'],'')
        self.assertEqual(obs['carbon-co2-full-1']['sigma_stat'],'3')
        self.assertAlmostEqual(float(obs['swan-15']['sigma_systematic'])/float(obs['swan-15']['value']),.25)
        self.assertFalse(obs['swan-15']['sigma_stat'])
        self.assertEqual(obs['miri-water1']['sigma_stat'],'0.03e27')
        for name,change in [('carbon-co',dict(value='147')),('carbon-co2',dict(high='0')),
                            ('irac-water',dict(value='0')),('co-revised',dict(sigma='1')),
                            ('aug-ratio',dict(denominator='')),('aug-water',dict(unit='%')),
                            ('dec-ratio',dict(value='nan')),('water-journal',dict(sigma='-1'))]:
            with self.assertRaises(ValueError):
                verify({**obs[name],**change})
        v=lambda key:float(obs[key]['value'])
        self.assertAlmostEqual(v('dec-co2')/v('dec-h2o'),v('dec-ratio'),places=2)
        self.assertAlmostEqual(v('dec-text-co2')/v('dec-text-h2o'),.955,places=3)
        self.assertEqual(obs['dec-text-co2']['family'],obs['dec-ratio']['family'])
        self.assertEqual(obs['dec-text-h2o']['role'],'alternative')
        self.assertEqual(obs['swan-15']['day'],obs['miri-water1']['day'])
        self.assertAlmostEqual(v('swan-15')/v('miri-water1'),2.99,places=2)

    def test_miri_profile(self):
        rows=read('comparison/miri.csv')
        self.assertEqual(len(rows),72)
        for component,peak in [('H2O',-52.5),('CO2',-82.5),('dust',-52.5)]:
            points={float(r['azimuth_deg']):float(r['relative']) for r in rows if r['species']==component}
            self.assertEqual(sorted(points),[-172.5+15*j for j in range(24)])
            self.assertTrue(all(0<v<=1 for v in points.values()))
            self.assertEqual(points[peak],1)

    def test_synchronised_orbits(self):
        from compare_orbits import KM_S
        rows=read('comparison/orbits.csv')
        events=read('flyby/events.csv')
        self.assertEqual(len(rows),1077)
        for key in ('1I','2I','3I'):
            series=[r for r in rows if r['object']==key]
            self.assertEqual([int(r['day']) for r in series],list(range(-179,180)))
            event=next(r for r in events if r['object']==key.lower() and r['centre']=='sun')
            self.assertEqual(series[179]['sun_au'],event['au'])
            self.assertEqual(min(series,key=lambda r:float(r['sun_au']))['day'],'0')
            self.assertEqual(max(series,key=lambda r:float(r['speed_km_s']))['day'],'0')
            # Check the analytic derivative with a centred numerical difference on every segment.
            from events import position
            vectors=[[float(r[k]) for k in 'x y z vx vy vz'.split()] for r in read('flyby/vectors.csv')
                     if r['series']==key.lower()]
            for point in series:
                t=float(event['offset_days'])+int(point['day'])
                i=int(t)
                h=1e-4
                left,right=(position(vectors[i],vectors[i+1],t-i+dt) for dt in (-h,h))
                self.assertAlmostEqual(math.dist(left,right)*KM_S/(2*h),float(point['speed_km_s']),places=5)
        self.assertAlmostEqual(KM_S,1731.45684,places=4)

    def test_borisov_dust(self):
        from compare_orbits import same_phase
        pol=read('comparison/polarimetry.csv')
        self.assertEqual(len(pol),11)
        self.assertFalse(list(same_phase(pol,33)))
        self.assertEqual([r[1] for r in same_phase(pol,18.06)],['V','R'])
        for r in read('comparison/phase.csv'):
            self.assertLessEqual(float(r['from_deg']),28.2)
            self.assertGreaterEqual(float(r['to_deg']),28.2)
        for mode in (100,1000):
            rows=[r for r in read('comparison/dust.csv') if int(r['mode_um'])==mode]
            for name,target in [('count',mode),('area',1+3.5*(mode-1)/1.5)]:
                peak=max(rows,key=lambda r:float(r[name+'_relative']))
                self.assertAlmostEqual(float(peak['radius_um']),target,places=4)

    def test_approaches(self):
        states = [[x-1.25,2,0,1,0,0] for x in range(3)]
        t,d = closest(states)
        self.assertAlmostEqual(t,1.25,places=6)
        self.assertAlmostEqual(d,2)
        data = read('flyby/events.csv')
        self.assertEqual(len(data),6)
        for row, expected in zip(data,[.256049,.161754,2.006523,1.936902,1.356449,1.797715]):
            self.assertAlmostEqual(float(row['au']),expected,places=5)

    def test_languages(self):
        for doc in [*(ROOT/'docs').glob('*.md'),*(ROOT/'docs/models').glob('*.md')]:
            rel = doc.relative_to(ROOT/'docs')
            english = text(ROOT/'docs/en'/rel)
            self.assertIn(str(rel),text('docs/en/index.md'))
            self.assertTrue(english.startswith('# '))
            self.assertIn('Русский',english)
        evidence = list(csv.DictReader(text('research/access.csv').splitlines()))
        self.assertEqual(len(evidence),113)
        verified = [r for r in evidence if r['sha256']]
        self.assertEqual(len(verified),105)
        for r in verified:
            self.assertRegex(r['sha256'],r'^[a-f0-9]{64}$')
            self.assertGreater(int(r['pages']),0)
            self.assertTrue(.65<=float(r['first_page_title_overlap'])<=1)

    def test_rights(self):
        self.assertIn('licenses/by/4.0/legalcode',text('RIGHTS.md'))
        self.assertIn('MIT License',text('LICENSE'))
        self.assertIn('version: "' + text('VERSION').strip() + '"',text('CITATION.cff'))

    def test_dr3(self):
        dr3 = read('galaxy/gaia-dr3.csv')
        labels = [r['dr2_source_id'] for r in dr3]
        expected = {r['source_id'] for r in dr3 if labels.count(r['dr2_source_id'])==1 and r['radial_velocity']}
        result = read('galaxy/dr3-test.csv')
        self.assertEqual(expected,{r['dr3'] for r in result})
        self.assertEqual(len(result),26)
        home = next(r for r in result if r['star']=='home-3')
        self.assertAlmostEqual(float(home['p50_pc']),1.04560)

    def test_jupiter(self):
        angle=2*math.asin(1/(1+2*R*100/GM))
        rp,dv=patch([10,0,0],[10*math.cos(angle),10*math.sin(angle),0])
        self.assertAlmostEqual(rp,2)
        self.assertAlmostEqual(dv,0)
        self.assertIsNone(patch([10,0,0],[10,0,0]))
        routes = read('mission/assists.csv')
        self.assertEqual(len(routes),1986)
        self.assertTrue(all(1.2<=float(r['rp_Rj'])<=100 for r in routes))
        self.assertEqual(routes[0]['jupiter'],'2032-06-03')

    def test_withheld_photometry(self):
        rows = read('physics/predictions.csv')
        self.assertEqual(len(rows),72)
        self.assertTrue(any(int(r['shadowed']) for r in rows))
        self.assertTrue(any(int(r['hidden']) for r in rows))
        self.assertEqual(len(read('physics/surface.csv')),80)
        raw = {r['mjd_utc']:r for r in read('physics/belton.csv')}
        self.assertEqual(len(raw),24)
        for score in read('physics/skill.csv'):
            points = [r for r in rows if all(r[k]==score[k] for k in ('law','instrument','band'))]
            test = [r for r in points if r['split']=='test']
            train = [r for r in points if r['split']=='train']
            self.assertEqual((len(test),len(train)),(int(score['test']),int(score['train'])))
            self.assertLess(max(r['mjd_utc'][:5] for r in train),min(r['mjd_utc'][:5] for r in test))
            for r in points:
                self.assertTrue(26.7 < float(r['phase_deg']) < 27.4)
                self.assertAlmostEqual(float(r['prediction'])-float(raw[r['mjd_utc']]['mag']),float(r['residual']),places=6)
            self.assertAlmostEqual(float(score['rmse_mag']),
                                   math.sqrt(sum(float(r['residual'])**2 for r in test)/len(test)),places=7)

    def test_ice_inventory(self):
        rows = read('physics/heating.csv')
        self.assertEqual(len(rows),1234)
        for k in ['0.01','0.1']:
            series = [r for r in rows if r['k']==k]
            self.assertEqual(len(series),617)
            for p in ['25','80','110']:
                depth = [float(x['front'+p+'_m']) for x in series]
                self.assertEqual(sorted(depth),depth)
            _,medium,fine = [r for r in read('physics/resolution.csv') if r['k']==k]
            self.assertLess(float(fine['energy_residual_W_m2']),1e-6)
            for p in ['25','80','110']:
                key = 'bulk'+p+'_kg'
                self.assertLess(abs(float(medium[key])/float(fine[key])-1),.01)
            inventory = [r for r in read('physics/inventory.csv') if r['k']==k]
            self.assertEqual(len(inventory),32)
            for r in inventory:
                peaks = ['25','110'] + (['80'] if r['phase']=='amorphous' else [])
                scale = (float(r['initial'])+float(r['formed']))*float(r['retained'])*float(r['escape'])/18
                values = [float(fine['bulk'+p+'_kg'])*scale for p in peaks]
                for key,value in zip(['min_kg','equal_kg','max_kg'],[min(values),sum(values)/len(values),max(values)]):
                    self.assertTrue(math.isclose(float(r[key]),value,rel_tol=1e-7))
                self.assertAlmostEqual(float(r['need_kg'])/1e6,5.502904,places=5)

    def test_aperture(self):
        from recoil import comparison
        for scaled in [True,False]:
            low = comparison(100,500,500,1,28,9e23,scaled)
            high = comparison(100,500,1000,1,28,9e23,scaled,-.01)
            self.assertAlmostEqual(low[3],15.39054,places=4)
            self.assertAlmostEqual(low[3]/high[3],4 if scaled else 2)
            self.assertEqual(low[-1],-high[-1])
            self.assertEqual(comparison(20,500,200,.5,44,9e22,scaled,0)[-1],0)
        with self.assertRaises(ValueError):
            comparison(20,500,200,0,28,9e23,False)
        self.assertEqual(len(read('physics/aperture.csv')),54)

    def test_gas_budget(self):
        rows = read('physics/recoil.csv')
        self.assertEqual(len(rows),180)
        self.assertEqual(len({tuple(r.values())[:7] for r in rows}),len(rows))
        for r in rows:
            ratio = float(r['ratio'])
            threshold = float(r['critical_D_m'])
            self.assertTrue(math.isclose(ratio,(float(r['D_m'])/threshold)**3,rel_tol=1e-7))
            self.assertTrue(math.isclose(ratio,float(r['required_per_s'])/float(r['limit_per_s']),rel_tol=1e-7))
        example = [r for r in rows if r['D_m']=='100' and r['rho_kg_m3']=='500'
                   and r['v_m_s']=='500' and r['f']=='1']
        old,new,co2 = [float(r['ratio']) for r in example]
        self.assertAlmostEqual(old/new,100,places=4)
        self.assertAlmostEqual(new,15.39054,places=4)
        self.assertAlmostEqual(co2,97.9398,places=3)

    def test_publisher_updates(self):
        snapshot=list(csv.DictReader(text('research/crossref-status.csv').splitlines()))
        meta=json.loads(text('research/metadata.json'))
        self.assertEqual({r['id'] for r in snapshot},set(meta))
        for row in snapshot:
            article=meta[row['id']]
            self.assertEqual(row['doi'],article['doi'].lower())
            self.assertEqual(int(row['citations_in_sample']),len(article['cites']))
        actual=next(r['updates'] for r in snapshot if r['id']=='C43')
        record={'relation':{'correction':[{'id':'10.1038/s41550-021-01367-3'}],
                            'has-part':[{'id':'unrelated'}]}}
        self.assertEqual(updates(record),[actual])
        self.assertEqual(updates({'update-to':[{'type':'retraction','DOI':'example'}]}),
                         ['update-to:retraction:example'])

    def test_doi_screen(self):
        rows = list(csv.DictReader(text('research/doi-status.csv').splitlines()))
        source = list(csv.DictReader(text('research/sources.csv').splitlines()))
        self.assertEqual([(r['id'],r['doi']) for r in rows],[(r['id'],r['doi'].lower()) for r in source])
        for r in rows:
            if r['state']=='matched':
                self.assertRegex(r['openalex'],r'^https://openalex.org/W[0-9]+$')
                self.assertIn(r['retracted'],('True','False'))
                self.assertTrue(r['doi'] and r['year'] and r['type'])
            else:
                self.assertEqual(r['state'],'missing' if r['doi'] else 'no_catalogue_doi')
                self.assertFalse(r['retracted'] or r['openalex'])

    def test_two_ground_rows(self):
        from collections import Counter
        from itertools import combinations
        ab = [r for r in read('astrometry/residuals.csv') if r['accept']=='1']
        def score(r):
            return max(abs(float(r['ab_ra'])),abs(float(r['ab_dec'])))
        ground = [score(r) for r in ab if r['mpc']!='250']
        self.assertEqual(len(ground),179)
        base = [sum(score(r)>t for r in ab) for t in (3,5)]
        self.assertEqual(base,[30,10])
        expected = Counter((30-(a>3)-(b>3),10-(a>5)-(b>5)) for a,b in combinations(ground,2))
        rows = read('fit/pair-counts.csv')
        observed = Counter()
        for r in rows:
            observed[int(r['fixed_gt3']),int(r['fixed_gt5'])] += int(r['n_pairs'])
            self.assertEqual(int(r['radial_local_gt3']),0)
        self.assertEqual(observed,expected)
        self.assertEqual(sum(int(r['n_pairs']) for r in rows if r['gravity_local_gt3']=='25'),35)
        checks = read('fit/pair-checks.csv')
        self.assertEqual(len({(r['row_i'],r['row_j']) for r in checks}),48)
        self.assertEqual(sum(r['nonlinear_gt3']=='25' for r in checks),35)
        ids={r['source_row'] for r in ab if r['mpc']!='250'}
        for r in checks:
            self.assertTrue({r['row_i'],r['row_j']} <= ids)
            self.assertLess(int(r['row_i']),int(r['row_j']))
            self.assertAlmostEqual(float(r['local_A1']),float(r['nonlinear_A1']),places=6)
            for name in ['gt3','gt5','radial_gt3']:
                prefix = 'radial_' if name.startswith('radial') else ''
                self.assertEqual(r[prefix+'local_'+name[-3:]],r[prefix+'nonlinear_'+name[-3:]])

    def test_archive_manifest(self):
        files = read('photometry/manifest.csv')
        self.assertEqual(len(files),56)
        self.assertEqual(len({r['url'] for r in files}),56)
        self.assertEqual(len({r['sha256'] for r in files}),56)
        for row in files:
            self.assertTrue(row['url'].startswith('https://www.canfar.net/storage/vault/file/ColOSSOS/Interstellar/'))
            self.assertRegex(row['sha256'], r'^[0-9a-f]{64}$')
        niri = [r for r in read('photometry/bannister.csv') if r['instrument']=='NIRI']
        self.assertEqual(len(niri),3)
        for file, point in zip(files[:3],niri):
            self.assertEqual((file['instrument'],file['time_keyword'],file['hash_scope']),('NIRI','MJD_OBS','file'))
            self.assertAlmostEqual(float(file['mjd_header']),float(point['mjd']),places=5)
            self.assertLess(abs(float(file['exptime_s'])*int(point['stack_n'])-float(point['exposure_s'])),.01)
        acam=files[3:]
        self.assertTrue(all(r['hash_scope']=='first_28800_bytes' and r['time_keyword']=='MJD-OBS' for r in acam))
        for seq,(n,band) in enumerate(zip([6,6,7,10,6,12,6],'RGRIRZR'),1):
            group=[r for r in acam if r['sequence']==str(seq)]
            self.assertEqual([r['filter_header'] for r in group],['+Sln'+band]*n)
        last=max(float(r['mjd']) for r in read('photometry/bannister.csv'))
        self.assertGreater((float(acam[-6]['mjd_header'])-last)*1440,37)

    def test_apertures_and_timing(self):
        from statistics import mean, median
        a = read('photometry/acam-timing.csv')
        headers = read('photometry/manifest.csv')
        self.assertEqual(''.join(r['band'] for r in a),'rgrirzr')
        self.assertEqual(sum(int(r['n']) for r in a),53)
        self.assertEqual(sum(int(r['n']) for r in a if r['published_mjd']),35)
        for j,row in enumerate(a):
            raw = [float(r['mjd_header']) for r in headers if r['instrument']=='ACAM' and r['sequence']==row['run']]
            self.assertEqual(len(raw),int(row['n']))
            if j>=5:
                self.assertFalse(row['published_mjd'] or row['index_probe_s'])
                continue
            ref = float(row['published_mjd'])
            self.assertAlmostEqual((mean(raw)-ref)*86400+50.005,float(row['mean_mid_s']),delta=.0006)
            n = len(raw)
            probe = median(raw) if n%2 else (raw[n//2]+raw[n//2+1])/2
            self.assertAlmostEqual((probe-ref)*86400,float(row['index_probe_s']),delta=.0006)
            self.assertLess(abs(float(row['index_probe_s'])),.45)
        phot = read('photometry/niri-apertures.csv')
        self.assertEqual(len(phot),15)
        for radius in [5,7,9,12,15]:
            subset = [r for r in phot if int(r['radius_px'])==radius]
            self.assertEqual([r['stack'] for r in subset],list('123'))
            for row in subset:
                self.assertEqual(int(row['controls']),224)
                ratio = float(row['counts'])/float(subset[0]['counts'])
                self.assertAlmostEqual(ratio,float(row['ratio_to_first']),delta=.00001)
                self.assertAlmostEqual(-2.5*math.log10(ratio),float(row['delta_mag']),delta=.00006)
            self.assertEqual(float(subset[-1]['ratio_to_first'])>1,radius!=15)

    def test_support(self):
        support = json.loads(text('portal/src/support.json'))
        self.assertEqual(support['url'], 'https://buymeacoffee.com/osintech')
        self.assertEqual(text('.github/FUNDING.yml').strip(), 'buy_me_a_coffee: osintech')
        for name in ('README.md', 'README.ru.md'):
            self.assertIn('](img/buy-me-a-coffee.svg)](' + support['url'] + ')', text(name))
            self.assertIn('](SUPPORT.md)', text(name))
        self.assertEqual(text('SUPPORT.md').count('](' + support['url'] + ')'), 2)
        for art in ('img/buy-me-a-coffee.svg', 'web/cup.svg', 'img/support-qr.svg'):
            svg = ET.fromstring(text(art))
            self.assertFalse(svg.findall('.//{*}script'))
            self.assertNotIn('https://', text(art))

    def test_illustrations(self):
        credits = text('img/CREDITS.md')
        for path in (ROOT / 'img').iterdir():
            if path.suffix.lower() in ('.jpg', '.jpeg', '.gif', '.png', '.webp', '.svg'):
                self.assertIn('](' + path.name + ')', credits, path.name)
        # Hash of the unmodified ESO screen rendition, verified against the archive.
        cover = (ROOT / 'img/eso1737a.jpg').read_bytes()
        self.assertEqual(hashlib.sha256(cover).hexdigest(),
                         '5952788177afa6ded02a6aeddab6b98170b273deacdd291a593b9d00f0992c02')
        self.assertIn('ESO/M. Kornmesser', credits)
        gif = 'img/1i-flyby.gif'
        self.assertTrue((ROOT / gif).read_bytes().startswith(b'GIF89a'))
        for name in ('README.md', 'README.ru.md', 'sw.js', 'web/portal.js'):
            self.assertIn(gif, text(name), name)

    def test_books(self):
        support = json.loads(text('portal/src/support.json'))
        sums = text('output/pdf/SHA256SUMS').splitlines()
        expected = [f'oumuamua-{lang}.{ext}' for lang in ('en','ru') for ext in ('epub','pdf')]
        self.assertEqual([line.split()[1] for line in sums],expected)
        for name,line in zip(expected,sums):
            self.assertEqual(hashlib.sha256((ROOT/'output/pdf'/name).read_bytes()).hexdigest(),line.split()[0])
        import zipfile
        for lang in ('ru','en'):
            base = ROOT/'output/pdf'/('oumuamua-'+lang)
            pdf = base.with_suffix('.pdf').read_bytes()
            self.assertTrue(pdf.startswith(b'%PDF-') and pdf.rstrip().endswith(b'%%EOF'))
            self.assertNotIn(b'/Users/',pdf)
            # Chromium emits external PDF links as literal URI actions.
            self.assertEqual(pdf.count(b'/URI (' + support['url'].encode() + b')'), 1)
            with zipfile.ZipFile(base.with_suffix('.epub')) as book:
                self.assertIsNone(book.testzip())
                self.assertEqual(book.namelist()[0],'mimetype')
                self.assertEqual(book.read('mimetype'),b'application/epub+zip')
                for name in book.namelist():
                    if name.endswith(('.xml','.opf','.xhtml','.svg')):
                        ET.fromstring(book.read(name))
                metadata = book.read('OPS/package.opf').decode()
                self.assertIn(':'+lang+':'+text('VERSION').strip()+'<',metadata)
                document = ET.fromstring(book.read('OPS/book.xhtml'))
                self.assertIn('schema:accessibilityFeature',metadata)
                self.assertIn('alternativeText',metadata)
                self.assertFalse(any('align' in el.attrib for el in document.iter()))
                self.assertTrue(all(t.get('scope')=='col' for t in document.findall('.//{*}th')))
                self.assertTrue(all(t.get('alt','').strip() for t in document.findall('.//{*}img')))
                self.assertIn(b'.align-right',book.read('OPS/book.css'))
                for name in ['nrs2-coverage','spin-water','joint-dh','star-blur','swan-scale','dust-clusters',
                             'paired-blocks','channel-shifts','dust-orders','water-depth','scan-clock',
                             'dither-water','mask-edge','stellar-clock','fluor-rings','polar-grid',
                             'cube-errors','blend-offsets','swan-decade','expanding-water','nearby-lines','dust-weights',
                             'noise-transfer','water-gls','line-registration','swan-colour','miri-positions','vlt-bands',
                             'miri-shared','miri-predict','miri-quench',
                             'dust-response','dust-resolution','dust-rotations','dust-fractions',
                             'radii-steps','radii-runs','radii-axis','radii-bounds',
                             'fors-pair','fors-standards','fors-growth','fors-sky',
                             'tetra-angles','tetra-runs','tetra-steps','tetra-bounds']:
                    self.assertIn('OPS/docs/plots/'+name+'.svg',book.namelist())
                for view in ('retrieval','calibration','repeat','systematics','systematics/shifts',
                             'systematics/seasons','systematics/transport','systematics/neighbors','systematics/sampling',
                             'validation','validation/gls','validation/lines','validation/standards','validation/exposures','validation/filters',
                             'validation/footprint','validation/response','validation/excitation',
                             'validation/crossvisit','validation/masking','validation/precision23',
                             'validation/ethane','validation/dispersion','validation/methane17',
                             'validation/uvfield','validation/swanfit','validation/swanhistory','validation/lyalpha',
                             'validation/fors2','validation/wavelengths','validation/orientations','validation/admixture',
                             'validation/radii','validation/scrambles','validation/axis','validation/fractions',
                             'validation/strips','validation/throughput','validation/aperture','validation/skyboxes',
                             'validation/lebedev','validation/tetra-runs','validation/tetra-sizes','validation/tetra-area'):
                    route='https://bormaxi8080.github.io/ouamuamua/#compare/'+view
                    self.assertIn(route.encode(),pdf)
                    self.assertTrue(any(el.get('href')==route for el in document.iter()))
                sections = document.findall('.//{*}section')
                self.assertEqual(len(sections),37)  # cover, 35 chapters and support
                end = sections[-1]
                self.assertEqual(end.get('id'), 'support')
                self.assertEqual(end.find('{*}h1').text, support[lang]['title'])
                self.assertEqual([a.get('href') for a in end.iterfind('.//{*}a')
                                  if a.text == support['url']], [support['url']])
                self.assertEqual(end.find('.//{*}img').get('src'), 'img/support-qr.svg')
                self.assertEqual(book.read('OPS/img/support-qr.svg'), (ROOT/'img/support-qr.svg').read_bytes())
                nav = ET.fromstring(book.read('OPS/nav.xhtml'))
                self.assertEqual([a.get('href') for a in nav.iterfind('.//{*}a')],
                                 [f'book.xhtml#c{n:02d}' for n in range(1,36)] + ['book.xhtml#support'])
                self.assertEqual(document.find('.//{*}nav').findall('{*}a')[-1].get('href'), '#support')
                ids = {el.get('id') for el in document.iter() if el.get('id')}
                for el in document.iter():
                    dest = el.get('src') or el.get('href')
                    if not dest or dest.startswith('https://'):
                        continue
                    if dest.startswith('#'):
                        self.assertIn(dest[1:],ids)
                    else:
                        self.assertIn('OPS/'+dest,book.namelist())

    def test_offline_assets(self):
        assets = json.loads(text('sw.js').splitlines()[1].split('=',1)[1][:-1])
        self.assertEqual(len(assets),len(set(assets)))
        for asset in assets:
            self.assertTrue((ROOT/asset).is_file())
            self.assertFalse(asset.startswith(('/', 'http')))
        for file in (ROOT/'lab').glob('*.html'):
            self.assertIn('lab/'+file.name,assets)
        for file in (ROOT/'data/tetra').glob('*.csv'):
            self.assertIn('data/tetra/'+file.name,assets)
        for file in (ROOT/'data/fors').glob('*.csv'):
            self.assertIn('data/fors/'+file.name,assets)
        for file in (ROOT/'data/radii').glob('*.csv'):
            self.assertIn('data/radii/'+file.name,assets)
        for file in (ROOT/'data/bands').glob('*.csv'):
            self.assertIn('data/bands/'+file.name,assets)
        for file in (ROOT/'data/swan').glob('*.csv'):
            self.assertIn('data/swan/'+file.name,assets)
        for file in (ROOT/'data/methane').glob('*.csv'):
            self.assertIn('data/methane/'+file.name,assets)
        for file in (ROOT/'data/transfer').glob('*.csv'):
            self.assertIn('data/transfer/'+file.name,assets)
        for file in (ROOT/'data/miri').glob('*.csv'):
            self.assertIn('data/miri/'+file.name,assets)
        for file in (ROOT/'data/validation').glob('*.csv'):
            self.assertIn('data/validation/'+file.name,assets)
        for file in (ROOT/'data/systematics').glob('*.csv'):
            self.assertIn('data/systematics/'+file.name,assets)
        for file in (ROOT/'data/repeat').glob('*.csv'):
            self.assertIn('data/repeat/'+file.name,assets)
        for file in (ROOT/'data/calibration').glob('*.csv'):
            self.assertIn('data/calibration/'+file.name,assets)
        for asset in (ROOT/'docs/plots').glob('*.svg'):
            self.assertIn('docs/plots/'+asset.name,assets,'Rebuild the portal after adding a plot')
        self.assertEqual(json.loads(text('manifest.webmanifest'))['scope'],'./')

    def test_release(self):
        version = text('VERSION').strip()
        pattern = r'(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta)\.(\d+))?'
        def order(tag):
            groups = re.fullmatch(pattern,tag)
            self.assertIsNotNone(groups,tag)
            a,b,c,stage,n = groups.groups()
            return (int(a),int(b),int(c),{'alpha':0,'beta':1,None:2}[stage],int(n or 0))
        releases = re.findall(r'^## (\S+) — \d{4}-\d\d-\d\d$', text('CHANGELOG.md'), re.M)
        self.assertEqual(version, releases[0])
        day = release_date('## Unreleased\n'+text('CHANGELOG.md'),version)
        self.assertIn(f'date-released: "{day}"',text('CITATION.cff'))
        with self.assertRaises(ValueError):
            release_date('## Unreleased',version)
        self.assertEqual(len(releases), len(set(releases)))
        self.assertEqual(releases, sorted(releases, key=order, reverse=True))

    def test_catalogue(self):
        with (ROOT / 'research/sources.csv').open(encoding='utf-8') as stream:
            rows = list(csv.DictReader(stream))
        for field in ('id', 'url', 'doi'):
            values = [r[field].strip().lower() for r in rows if r[field]]
            self.assertEqual(len(values), len(set(values)), field)
        for r in rows:
            self.assertNotIn(None, r)
            self.assertNotIn(None, r.values())
            self.assertIn(r['id'][0], SECTIONS)
            self.assertRegex(r['id'], r'^[DOHC]\d{2,}$')
            for key in ('label_ru','label_en','topic_ru','kind_ru','url','use_ru','note_en','reviewed'):
                self.assertTrue(r[key].strip(), (key,r['id']))
            for url in [r['url'],r['additional_url']]:
                if url:
                    self.assertEqual(urlsplit(url).scheme, 'https')
                    self.assertTrue(urlsplit(url).hostname)
                    self.assertNotRegex(url, r'\s')
            if r['doi']:
                self.assertEqual(r['url'], 'https://doi.org/'+r['doi'])
                self.assertRegex(r['doi'], r'^10\.\d{4,9}/\S+$')
                self.assertTrue(r['title_crossref'] and r['venue_crossref'])
        self.assertEqual(text('research/bibliography.md'), render())
        self.assertEqual(text('web/data.js'), payload())

    def test_exports(self):
        ids = {r["id"] for r in csv.DictReader(text("research/sources.csv").splitlines())}
        self.assertEqual(ids, {r["id"] for r in json.loads(text("research/library.csl.json"))})
        self.assertEqual(len(ids), text("research/library.ris").count("ER  -"))
        self.assertEqual(len(ids), len(re.findall(r"^@\w+\{",text("research/library.bib"), re.M)))
        self.assertIn(" -> ", text("research/citations.dot"))

    def test_link_report(self):
        self.assertEqual(verdict("404", "410"), "check target")
        self.assertEqual(verdict("410", "200"), "reachable")
        for status in ("403", "404", "429", "TimeoutError"):
            self.assertEqual(verdict(status), "review manually")

    def test_links(self):
        docs = list(ROOT.glob('*.md')) + list(ROOT.glob('docs/**/*.md')) + list(ROOT.glob('research/*.md'))
        docs += list(ROOT.glob('analysis/*.md')) + list(ROOT.glob('portal/*.md'))
        docs += list(ROOT.glob('data/**/*.md')) + list(ROOT.glob('img/*.md'))
        for file in docs + list(ROOT.glob('notebooks/*.ipynb')):
            for url in re.findall(r'\]\(<?([^)>]+)>?\)', text(file)):
                self.link(file, url)

    def link(self, file, url):
        p = urlsplit(url)
        if p.scheme or p.netloc:
            self.assertEqual(p.scheme, 'https', url)
            self.assertTrue(p.hostname, url)
            self.assertNotRegex(url, r'\s')
            return
        path = (file.parent / unquote(p.path)).resolve() if p.path else file
        self.assertTrue(path.is_relative_to(ROOT) and path.is_file(), (file,url))
        if p.fragment and path.name == 'bibliography.md':
            self.assertIn('### '+p.fragment.upper()+'\n', text(path))

    def test_portal(self):
        page = Page()
        page.feed(text('index.html'))
        self.assertEqual(len(page.ids),len(set(page.ids)))
        for url in page.links:
            if not url.startswith('#'):
                self.link(ROOT/'index.html',url)
        self.assertIn('web/collection.js?v='+text('VERSION').strip(),text('index.html'))

    def test_page(self):
        self.assertEqual(text("explorer.html"), versioned_index())
        page = Page()
        page.feed(text('explorer.html'))
        self.assertEqual(len(page.ids),len(set(page.ids)))
        self.assertEqual(sorted(page.controls), sorted(p.stem for p in (ROOT/'figures').glob('*.svg')))
        for target in page.controls:
            self.assertIn(target, page.ids)
        for url in page.links:
            if url.startswith('#'):
                self.assertIn(url[1:], page.ids)
            else:
                self.link(ROOT / 'explorer.html', url)
        for ref in re.findall(r"\$\('([\w-]+)'\)", text('web/app.js')):
            self.assertIn(ref, page.ids)
        for path in list((ROOT/'figures').glob('*.svg')) + list((ROOT/'docs/plots').glob('*.svg')):
            svg = ET.parse(path).getroot()
            self.assertTrue(svg.findtext('{*}title'))
            self.assertNotRegex(text(path), r'\b(?:nan|inf)\b')

    def test_hst_forecast(self):
        scores = read('fit/forecast.csv')
        details = read('fit/forecast-rows.csv')
        accepted = {r['row']:r for r in read('fit/angles.csv') if r['accept']=='1'}
        ids = {r['row'] for r in read('fit/catalogue.csv')
               if r['status']=='unique' and r['astcat']!='UNK'}
        self.assertEqual(len(scores),16)
        for s in scores:
            rows = [r for r in details if all(r[k]==s[k] for k in ('variant','model','subset'))]
            self.assertEqual({r['row'] for r in rows},set(accepted))
            hst = [r for r in rows if accepted[r['row']]['mpc']=='250']
            self.assertEqual(len(hst),30)
            self.assertEqual(sum(bool(r['catalog']) for r in rows),165)
            self.assertTrue(all(not r['catalog'] or r['row'] in ids for r in rows))
            for r in rows:
                self.assertEqual(r['fitted']=='0',s['subset']=='ground' and r in hst)
            rms = math.sqrt(sum(float(r[k])**2 for r in hst for k in ('east_sigma','north_sigma'))/60)
            self.assertAlmostEqual(rms,float(s['HST_rms_sigma']),places=5)
            if s['subset']=='ground':
                self.assertTrue(6 < rms < 8 if s['model']=='radial' else 46 < rms < 51)
            for n in [3,5]:
                count = sum(max(abs(float(r[k])) for k in ('east_sigma','north_sigma'))>n
                            for r in rows if r['fitted']=='1')
                self.assertEqual(count,int(s['above'+str(n)]))

    def test_refit(self):
        rows = read("fit/solutions.csv")
        self.assertEqual([int(r["n"]) for r in rows],[209,209,216,179,207,182])
        self.assertAlmostEqual(float(rows[1]["A1_um_s2"]),4.896,places=3)
        obs = read("fit/angles.csv")
        residuals = read("fit/residuals.csv")
        self.assertEqual(len(obs),216)
        for key,sol in zip(["gravity","radial"],rows):
            chi = sum(float(r[key+"_"+k])**2 for o,r in zip(obs,residuals,strict=True)
                      if o["accept"]=="1" for k in ("ra","dec"))
            self.assertAlmostEqual(chi,float(sol["chi2"]),places=3)
        draws = sorted(float(r['A1_um_s2']) for r in read("fit/draws.csv"))
        self.assertEqual(len(draws),10000)
        self.assertTrue(4.60 < draws[250] < 4.62 and 5.17 < draws[9750] < 5.20)

    def test_gmos(self):
        data = read("gmos/apertures.csv")
        self.assertEqual(len(data),6)
        self.assertEqual(len(read("gmos/inputs.csv")),10)
        self.assertEqual(len(read("gmos/psf.csv")),4)
        for row in data:
            self.assertGreaterEqual(int(row["matched"]),5)
            self.assertLessEqual(math.hypot(*(int(row[k])-int(row["pred_"+k]) for k in "xy")),9)
        self.assertAlmostEqual(float(data[-1]["counts"])/float(data[0]["counts"]),1.937,places=3)

    def test_galaxy(self):
        stars = read("galaxy/encounters.csv")
        self.assertEqual(len(stars),29)
        self.assertEqual(len(read("galaxy/tracks.csv")),31*321)
        for s in stars:
            self.assertLessEqual(float(s["distance_pc_p05"]),float(s["distance_pc_p50"]))
            self.assertLessEqual(float(s["distance_pc_p50"]),float(s["distance_pc_p95"]))
        hip = next(s for s in stars if s['name']=='HIP 3757')
        self.assertAlmostEqual(float(hip['distance_pc_nominal']),.5822,places=4)

    def test_transfers(self):
        rows=read("mission/transfers.csv")
        self.assertEqual(len(rows),8938)
        usable=[r for r in rows if float(r['min_sun_au'])>695700/149597870.7]
        self.assertEqual(len(rows)-len(usable),209)
        best=min(usable,key=lambda r:float(r['vinf_kms']))
        self.assertEqual(best['departure'],'2029-06-19')
        self.assertAlmostEqual(float(best['vinf_kms']),30.08684,places=4)

    def test_version_signals(self):
        preprint='https://arxiv.org/abs/2603.20445v3'
        self.assertIn('arxiv:2603.20445',identifiers('','10.48550/arXiv.2603.20445',''))
        known=[dict(id='C86',label_en='3I/ATLAS methane',doi='10.1234/record',url='',additional_url=preprint)]
        raw=[('arxiv',('Methane', '2026-10-25','',preprint,'preprint')),
             ('crossref',('3I/ATLAS methane','2026','10.1234/second',None,'article')),
             ('crossref',('Author Correction: 2I/Borisov dust','2026','10.1234/corr',None,'article'))]
        signals=review_signals(raw,known)
        self.assertEqual([s['review'] for s in signals],[['check-version'],['check-other-doi'],['check-notice']])
        self.assertEqual(signals[0]['related_ids'],['C86'])
        records=[('ads',('1I/Oumuamua','2026-12-00','','https://ui.adsabs.harvard.edu/abs/X','article'))]
        self.assertEqual(screen(records,set(),'2026-12-10','2026-12-17')[0]['date'],'2026-12')

    def test_discovery(self):
        self.assertEqual(identifiers("1I/ʻOumuamua",None,''),identifiers("1I/'Oumuamua",None,''))
        records=[]
        for provider, raw in [
            ('crossref', json.dumps({'message':{'items':[{'title':['1I/ʻOumuamua'],
             'published':{'date-parts':[[2026,11,1]]},'DOI':'10.1234/TEST'}]}})),
            ('openalex',json.dumps({'results':[{'title':'About Oumuamua',
             'publication_date':'2026-11-01','doi':'https://doi.org/10.1234/test','id':'https://openalex.org/W1'}]})),
            ('arxiv','<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>3I/ATLAS photometry</title>'
             '<published>2026-11-02T10:00:00Z</published><id>http://arxiv.org/abs/2611.12345v2</id></entry></feed>'),
            ('ads',json.dumps({'response':{'docs':[{'title':['2I/Borisov coma'],'bibcode':'abc','pubdate':'2026-11-10'}]}}))]:
            records.extend((provider,item) for item in parse(provider,raw))
            self.assertEqual(len(list(queries(provider,'2026-10-01'))),3)
        seen=identifiers('',None,'https://arxiv.org/abs/2611.12345v1')
        candidates=screen(records,seen,'2026-10-01','2026-12-01')
        self.assertEqual([r['source'] for r in candidates],['ads','crossref'])
        self.assertEqual(candidates[-1]['doi'],'10.1234/test')
        self.assertFalse(screen(records,set(),'2026-11-11','2026-12-01'))

    def test_archived_review(self):
        reports=ROOT/'research/runs'
        for folder in reports.iterdir():
            if folder.is_dir():
                status=json.loads(text(folder/'status.json'))
                items=json.loads(text(folder/'candidates.json'))
                self.assertEqual(status['candidates'],len(items))
                if 'signals' in status:
                    signals=json.loads(text(folder/'signals.json'))
                    self.assertEqual(len(signals),status['signals'])
                    self.assertTrue(all(row['review'] for row in signals))
                self.assertTrue(all(item['url'].startswith('https://') for item in items))

    def test_labs(self):
        for file in (ROOT/'lab').glob('*.html'):
            page = Page()
            page.feed(text(file))
            self.assertEqual(len(page.ids), len(set(page.ids)))
            for target in page.controls:
                self.assertIn(target, page.ids)
            for url in page.links:
                self.link(file, url)
        self.assertEqual(len(list((ROOT/'docs/models').glob('*.md'))), 12)

    def test_station_sensitivity(self):
        baseline, *omissions = read("astrometry/stations.csv")
        source = [r for r in read("astrometry/residuals.csv") if r["accept"] == "1"]
        codes = {r["mpc"] for r in source}
        self.assertEqual((baseline["omitted_mpc"], len(omissions)), ("none", 28))
        self.assertEqual({r["omitted_mpc"] for r in omissions}, codes)
        for row in [baseline] + omissions:
            keep = [r for r in source if r["mpc"] != row["omitted_mpc"]]
            self.assertEqual(int(row["remaining_rows"]), len(keep))
            self.assertEqual(int(row["omitted_rows"]), len(source) - len(keep))
            for fit in ("ab", "cd"):
                radii = [math.hypot(float(r[fit+"_ra"]), float(r[fit+"_dec"])) for r in keep]
                rms = math.hypot(*radii) / math.sqrt(2*len(keep))
                self.assertAlmostEqual(rms, float(row[fit+"_rms"]), places=6)
                count = sum(any(abs(float(r[fit+c])) > 3 for c in ("_ra", "_dec")) for r in keep)
                self.assertEqual(count, int(row[fit+"_above_3sigma"]))

    def test_snapshots(self):
        for line in text('data/SHA256SUMS').splitlines():
            digest, name = line.split('  ', 1)
            self.assertEqual(hashlib.sha256((ROOT / name).read_bytes()).hexdigest(), digest, name)

    def test_sampling(self):
        rows = read('orbital/distances.csv')
        self.assertEqual(len(rows), 617)
        for col, when, expected in [
            ('sun_au', '2017-09-09T12:00', 0.256050421),
            ('earth_au', '2017-10-14T18:00', 0.161754269)]:
            low = min(rows,key=lambda r: float(r[col]))
            self.assertEqual(low['time_tdb'],when)
            self.assertAlmostEqual(float(low[col]),expected,places=8)
        self.assertEqual(rows[316]['time_tdb'], '2017-10-19T00:00')
        self.assertAlmostEqual(float(rows[316]['earth_million_km']), 32.90799, places=4)
        orbit = json.loads(text('data/orbital/sbdb-1I.json'))['orbit']
        self.assertEqual((orbit['orbit_id'], orbit['n_obs_used']), ('16',207))

    def test_measurements(self):
        photo = read('photometry/bannister.csv')
        self.assertEqual(len(photo),14)
        r = [row for row in photo if row['filter']=='r_G0303']
        ratio = 10**(0.4*(float(r[0]['mag'])-float(r[-1]['mag'])))
        self.assertAlmostEqual(ratio,1.8365383,places=6)
        data = read('astrometry/residuals.csv')
        kept = [r for r in data if r['accept']=='1']
        self.assertEqual((len(data),len(kept),sum(r['mpc']=='250' for r in kept)), (216,209,30))
        for name, count, rms in [('ab',30,1.75119),('cd',0,0.50085)]:
            pts = [(float(r[name+'_ra']),float(r[name+'_dec'])) for r in kept]
            self.assertEqual(sum(max(abs(x),abs(y)) > 3 for x,y in pts), count)
            self.assertAlmostEqual(math.sqrt(sum(x*x+y*y for x,y in pts)/(2*len(pts))),rms,places=5)


if __name__ == '__main__':
    unittest.main(verbosity=2)
