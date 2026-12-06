import json,math,hashlib,gzip
from pathlib import Path
p=Path(__file__).resolve().parent
d=json.loads((p/'dr4.json').read_text());base=json.loads((p/'stars.json').read_text())['stars'];byid={s['id']:s for s in base}
assert len(d['stars'])==88 and len(base)==100
for sid,s in d['stars'].items():
 assert set(s['solutions'])=={'lin','acc','jrk'}
 for r in s['solutions'].values():
  assert r['dr3_source_id']==byid[sid]['gaiaId']
  assert isinstance(r['source_id'],str) and r['ref_epoch']==2017.5
  assert math.isclose(math.sqrt(sum(v*v for v in r['position'])),r['distance_pc']*3.261563777,abs_tol=1e-10)
 c=s['closestApproach'];v=s['velocityLyYear'];r=s['solutions']['lin']['position']
 if c:
  assert abs(sum(a*b for a,b in zip(c['position'],v)))<1e-12
  assert c['distanceLy']<=math.sqrt(sum(a*a for a in r))+1e-12
 for candidate in s['candidateSignals']:assert candidate['source_id']==s['solutions']['lin']['source_id']
 for orbit in s['resolvedPairs']:assert s['solutions']['lin']['source_id'] in [orbit['source_id'],orbit['source_id_secondary']]
barnard=next(s for s in base if 'Barnard' in s['name']);c=d['stars'][barnard['id']]['closestApproach'];assert 9000<c['yearsFromEpoch']<11000 and 3<c['distanceLy']<4.5
for source in d['meta']['sources']:
 name=source['url'].split('/')[-1].replace('.parquet','.json.gz');assert hashlib.sha256(gzip.decompress((p/'dr4-source'/name).read_bytes())).hexdigest()==source['jsonSha256']
assert not any(c['gaia_confirmed_id'] for s in d['stars'].values() for c in s['candidateSignals'])
print('PASS: DR4 identities, epochs, vector lengths, closest-approach minima, candidate isolation, source hashes.')
print('Barnard linear approach:',c if False else d['stars'][barnard['id']]['closestApproach'])
