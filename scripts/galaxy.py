"""Generate a static comparison and compact offline tracks from the archived solutions."""
from collections import defaultdict
import json
from measurements import read, DATA
from graphics import Figure, TEAL, GOLD, MUTED

tracks=defaultdict(list)
for r in read("galaxy/tracks.csv"):
    tracks[r['object']].append([float(r[k+'_pc']) for k in 'xyz'])
rows=sorted(read('galaxy/encounters.csv'),key=lambda r:float(r['distance_pc_p50']))
data={'stars':rows,'tracks':tracks}
(DATA.parent/'lab/stellar.js').write_text('const galaxy='+json.dumps(data,separators=(',',':'))+';\n')
f=Figure('Past encounters   /   Sensitivity to the Galactic field',
         'Closest separation in parsecs   ·   Gaia DR2 subset   ·   Conditional 5th to 95th percentiles',520)
x=lambda d:211+d*145
for k in range(6):
    f.line(x(k),109,x(k),405)
    f.text(x(k),430,k,MUTED,15,'middle')
for i,r in enumerate(r for r in rows if r['name']):
    y=150+i*71
    f.text(35,y+4,r['name'],bold=True)
    f.line(x(float(r['distance_pc_p05'])),y,x(float(r['distance_pc_p95'])),y,TEAL,3)
    f.dot(x(float(r['distance_pc_p50'])),y,TEAL,6)
    f.dot(x(float(r['log_p50_pc'])),y+14,GOLD,5,True)
f.text(36,469,'Local vertical oscillator',TEAL,bold=True)
f.text(362,469,'Flattened logarithmic potential',GOLD,bold=True)
f.save('../docs/plots/encounters','Bailer-Jones et al. (2018), Table 2 sample   ·   New integrations, fixed 1I velocity   ·   Candidate encounters only')
