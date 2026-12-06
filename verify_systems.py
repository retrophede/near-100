"""Validate host identity, exclusions and reproducible visual metadata."""
from pathlib import Path
import json,math,subprocess,sys
p=Path(__file__).resolve().parent
raw=json.loads((p/'planet-archive.json').read_text())['rows']
stars=json.loads((p/'stars.json').read_text())['stars'];byid={s['id']:s for s in stars}
blob=(p/'systems.json').read_bytes();subprocess.run([sys.executable,str(p/'build_visual_data.py')],check=True);assert blob==(p/'systems.json').read_bytes()
d=json.loads(blob)['stars'];assert set(d)==set(byid)
seen=set()
for sid,v in d.items():
 assert v['temperatureK'] is None or 1500<v['temperatureK']<60000
 assert len(v['colour'])==7
 for planet in v['planets']:
  assert planet['name'] not in seen;seen.add(planet['name'])
  for field in ['periodDays','semiMajorAU']:
   assert planet[field] is None or (math.isfinite(planet[field]) and planet[field]>0)
  if sid=='sun':continue
  rows=[r for r in raw if r['pl_name']==planet['name']];assert len(rows)==1
  r=rows[0];assert not r['pl_controv_flag'] and not r['cb_flag']
  if planet['match']=='Gaia DR3 identifier':assert r['gaia_dr3_id']=='Gaia DR3 '+byid[sid]['gaiaId']
  else:assert (r['hostname'],sid) in [('GJ 411','10'),('GJ 273','53')]
assert not d['3']['planets'] and not d['4']['planets'] # Proxima's planets must not transfer to Alpha Cen A/B.
assert not d['44']['planets'] and d['44']['disputedPlanets'] # Tau Ceti disputed entries not rendered.
assert len(d['sun']['planets'])==8
print('PASS: exact host joins, positive orbital data, unique planets, disputed exclusions, no companion inheritance, deterministic colours.')
