"""Build a DR4 overlay; preserve the reproducible Reyle 2023 sample and ranks.
Input is the lossless JSON export of ESA bulk Parquet (source IDs as strings).
No preferred model is supplied by the table: lin is an explicit application choice.
"""
from pathlib import Path
import json,math,hashlib,sys,gzip
p=Path(__file__).resolve().parent
LY=3.261563777
names=['NearestStarsDynamics','ResolvedPairOrbit','GaiaExoplanetCandidates']
def clean(x):
 if isinstance(x,float) and not math.isfinite(x):return None
 if isinstance(x,list):return [clean(v) for v in x]
 if isinstance(x,dict):return {k:clean(v) for k,v in x.items()}
 return x
raw={n:clean(json.loads(gzip.decompress((p/'dr4-source'/f'{n}.json.gz').read_bytes()))) for n in names}
base=json.loads((p/'stars.json').read_text())['stars']
bydr3={}
for r in raw[names[0]]:
 if r['dr3_source_id']:bydr3.setdefault(r['dr3_source_id'],{})[r['model_type']]=r
# Only exact published DR3 cross-identifiers are accepted. Missing matches remain baseline.
def position(ra,dec,d):
 a,b,e=map(math.radians,[ra,dec,23.439291111]);x=d*math.cos(b)*math.cos(a);y=d*math.cos(b)*math.sin(a);z=d*math.sin(b)
 return [x,z*math.cos(e)-y*math.sin(e),-y*math.cos(e)-z*math.sin(e)]
# Transpose of ICRS-to-Galactic rotation, then the existing renderer's ecliptic axes.
def velocity(r):
 u,v,w=[r['gal_vel_'+k] for k in 'uvw']
 if None in [u,v,w]:return None
 x=-.054875560416*u+.494109427876*v-.867666149019*w
 y=-.873437090235*u-.444829629960*v-.198076373431*w
 z=-.483835015549*u+.746982244497*v+.455983776175*w
 e=math.radians(23.439291111);factor=31557600/9460730472580.8
 return [x*factor,(z*math.cos(e)-y*math.sin(e))*factor,(-y*math.cos(e)-z*math.sin(e))*factor]
keys='source_id dr3_source_id model_type ref_epoch ra ra_error dec dec_error parallax parallax_error distance_pc distance_pc_error pmra pmra_error pmdec pmdec_error rv_spect rv_spect_tot_error rv_spect_type rv_astrom rv_astrom_error g_mag bp_mag rp_mag teff teff_error teff_ref radius radius_error radius_ref mass mass_error mass_ref gof chi2 astrometric_n_obs astrometric_jitter multiplicity sptype accel_tan accel_tan_error jerk_tan jerk_tan_error'.split()
entries={};comparison=[]
for s in base:
 models=bydr3.get(s.get('gaiaId'))
 if not models:continue
 assert set(models)=={'lin','acc','jrk'}
 solutions={}
 for model,r in models.items():
  sol={k:r.get(k) for k in keys};sol['position']=position(r['ra'],r['dec'],r['distance_pc']*LY);solutions[model]=sol
 r=models['lin'];pos=solutions['lin']['position'];vel=velocity(r)
 closest=None
 if vel and sum(v*v for v in vel)>0:
  t=-sum(a*b for a,b in zip(pos,vel))/sum(v*v for v in vel)
  closest={'yearsFromEpoch':t,'distanceLy':math.sqrt(sum((a+t*b)**2 for a,b in zip(pos,vel))),'position':[a+t*b for a,b in zip(pos,vel)]}
 gid=r['source_id'];signals=[c for c in raw[names[2]] if c['source_id']==gid]
 pairs=[c for c in raw[names[1]] if gid in [c['source_id'],c['source_id_secondary']]]
 entries[s['id']]={'solutions':solutions,'velocityLyYear':vel,'closestApproach':closest,'candidateSignals':signals,'resolvedPairs':pairs}
 comparison.append({'id':s['id'],'name':s['name'],'baselineEpoch':s['epoch'],'baselineDistanceLy':s['distanceLy'],'dr4DistanceLy':r['distance_pc']*LY,'dr4DistanceErrorLy':r['distance_pc_error']*LY,'distanceDifferenceLy':r['distance_pc']*LY-s['distanceLy'],'dr4SourceId':gid})
meta={'release':'Gaia DR4','retrieved':'2026-12-06','defaultModel':'lin','epoch':2017.5,'matched':len(entries),'samplePolicy':'Fixed Sun + 99 stellar components selected from Reyle 2023. Ranks are baseline ranks, not a new DR4 nearest-star ranking. Exact DR3 identifier crossmatches only. Unmatched components retain their original epoch and measurements.','modelPolicy':'Linear is the comparison baseline chosen by this application, not an ESA preferred or validated-best solution. Acceleration and jerk alternatives are available for inspection. GOF and uncertainties are retained; poor fits and unresolved multiplicity require scientific interpretation.','motionPolicy':'Constant velocity extrapolation from DR4 Galactic velocities transformed into ICRS and J2000 ecliptic axes. No acceleration extrapolation, gravitational integration, binary motion or covariance propagation. Closest approaches are illustrative point estimates, not predictions with confidence intervals.','comparisonPolicy':'Distance differences are between the stated original epoch and J2017.5, not epoch-aligned residuals or significance estimates. Do not interpret as measurement improvement alone.','planetPolicy':'Gaia candidate signals are not additional confirmed planets. SPURIOUS signals are explicitly rejected. Existing NASA confirmed-planet snapshot remains the rendering source.','sources':[{'url':'https://cdn.gea.esac.esa.int/Gaia/gdr4/Performance_verification/'+n+'/data/'+n+'.parquet','jsonSha256':hashlib.sha256(gzip.decompress((p/'dr4-source'/f'{n}.json.gz').read_bytes())).hexdigest()} for n in names],'documentation':'https://gea.esac.esa.int/archive/documentation/GDR4/Gaia_archive/chap_cu9pvp/sec_cu9pvp_dpacp226/'}
out=json.dumps({'meta':meta,'stars':entries,'comparison':comparison},separators=(',',':'),allow_nan=False)+'\n'
def equivalent(a,b,path='root'):
 if isinstance(a,float) and isinstance(b,(float,int)):
  # Closest-approach times can cancel near zero; allow 0.32 s across libm/Python versions.
  tolerance=1e-8 if path.endswith('/yearsFromEpoch') else 1e-12
  assert math.isclose(a,b,rel_tol=1e-12,abs_tol=tolerance), (path,a,b)
 elif isinstance(a,dict):
  assert isinstance(b,dict) and a.keys()==b.keys(), path
  for k in a:equivalent(a[k],b[k],path+'/'+k)
 elif isinstance(a,list):
  assert isinstance(b,list) and len(a)==len(b), path
  for i,(x,y) in enumerate(zip(a,b)):equivalent(x,y,path+'/'+str(i))
 else:assert a==b,(path,a,b)
 return True
if '--check' in sys.argv:assert equivalent(json.loads((p/'dr4.json').read_text()),json.loads(out))
else:(p/'dr4.json').write_text(out)
assert len(entries)==88
assert all(isinstance(s['solutions']['lin']['source_id'],str) for s in entries.values())
print('DR4: 88 exact component matches; 3 models each; baseline sample preserved.')
