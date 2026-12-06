"""Deterministic visual supplement. Never changes the ranked stellar catalogue."""
from pathlib import Path
import json,re,math
p=Path(__file__).resolve().parent
stars=json.loads((p/'stars.json').read_text())['stars']
archive=json.loads((p/'planet-archive.json').read_text())
calibration=[]
for line in (p/'temperature-source.txt').read_text().splitlines():
 cols=line.split()
 if len(cols)>2 and cols[1].isdigit() and re.fullmatch(r'[OBAFGKM][0-9.]+V',cols[0]):
  match=re.match(r'([OBAFGKM])([0-9.]+)',cols[0]);calibration.append(('OBAFGKM'.index(match[1])*10+float(match[2]),float(cols[1])))
calibration.sort()
dr4=json.loads((p/'dr4.json').read_text())['stars'] if (p/'dr4.json').exists() else {}
def temperature(s):
 r=dr4.get(s['id'],{}).get('solutions',{}).get('lin',{})
 if r.get('teff') and 1500<r['teff']<60000:return r['teff'],'Literature temperature compiled in Gaia DR4 · '+str(r.get('teff_ref') or 'reference unavailable')
 if s['id']=='sun':return 5772,'Solar effective temperature (IAU nominal)'
 if s['kind'].startswith('WD') or not s['spectral'] or s['spectral'].startswith('sd'):return None,'No applicable dwarf temperature calibration; neutral marker'
 m=re.search(r'([OBAFGKM])([0-9.]+)',s['spectral'])
 if not m:return None,'Temperature unavailable; neutral marker'
 x='OBAFGKM'.index(m[1])*10+float(m[2])
 for (a,ta),(b,tb) in zip(calibration,calibration[1:]):
  if a<=x<=b:return round(ta+(tb-ta)*(x-a)/(b-a)),'Spectral-type estimate · Pecaut & Mamajek'
 return None,'Temperature unavailable; neutral marker'
# Approximate CIE 1931 matching functions (Wyman et al. 2013), integrated Planck spectrum.
def colour(temp):
 if temp is None:return '#b8b8b8'
 def g(w,mu,a,b):return math.exp(-.5*((w-mu)*(a if w<mu else b))**2)
 xyz=[0.,0.,0.]
 for w in range(380,781,5):
  power=1/(w**5*math.expm1(14387769/(w*temp)))
  cmf=[1.056*g(w,599.8,.0264,.0323)+.362*g(w,442,.0624,.0374)-.065*g(w,501.1,.049,.0382),.821*g(w,568.8,.0213,.0247)+.286*g(w,530.9,.0613,.0322),1.217*g(w,437,.0845,.0278)+.681*g(w,459,.0385,.0725)]
  xyz=[v+power*c for v,c in zip(xyz,cmf)]
 x,y,z=xyz;rgb=[max(0,3.2406*x-1.5372*y-.4986*z),max(0,-.9689*x+1.8758*y+.0415*z),max(0,.0557*x-.204*y+1.057*z)];peak=max(rgb)
 def gamma(v):return 12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055
 return '#'+''.join(f'{round(gamma(v/peak)*255):02x}' for v in rgb)
visual={s['id']:{'temperatureK':temperature(s)[0],'temperatureMethod':temperature(s)[1],'colour':colour(temperature(s)[0]),'planets':[],'disputedPlanets':[]} for s in stars}
# Explicit aliases used only when NASA has no Gaia DR3 identifier; not a spatial nearest-neighbour join.
aliases={'GJ 273':'53','GJ 411':'10'}
bygaia={s['gaiaId']:s['id'] for s in stars if s.get('gaiaId')}
unmatched=[]
def ref(v):
 m=re.search(r'href=["\']?([^\s"\'>]+)',v or '')
 return m[1] if m else None
for row in archive['rows']:
 gid=(row.get('gaia_dr3_id') or '').replace('Gaia DR3 ','')
 sid=bygaia.get(gid) or aliases.get(row['hostname'])
 if not sid:unmatched.append(row['pl_name']);continue
 entry={'name':row['pl_name'],'host':row['hostname'],'match':'Gaia DR3 identifier' if gid in bygaia else 'Reviewed catalogue alias','periodDays':row['pl_orbper'],'semiMajorAU':row['pl_orbsmax'],'eccentricity':row['pl_orbeccen'],'periodErrorDays':[row['pl_orbpererr2'],row['pl_orbpererr1']],'semiMajorErrorAU':[row['pl_orbsmaxerr2'],row['pl_orbsmaxerr1']],'periodSource':ref(row['pl_orbper_reflink']),'axisSource':ref(row['pl_orbsmax_reflink']),'source':'https://exoplanetarchive.ipac.caltech.edu/overview/'+row['pl_name'].replace(' ','%20')}
 visual[sid]['disputedPlanets' if row['pl_controv_flag'] or row['cb_flag'] else 'planets'].append(entry)
solar=[('Mercury',57.9,88),('Venus',108.2,224.7),('Earth',149.6,365.2),('Mars',228,687),('Jupiter',778.5,4331),('Saturn',1432,10747),('Uranus',2867,30589),('Neptune',4515,59800)]
visual['sun']['planets']=[{'name':n,'host':'Sun','match':'Solar System','periodDays':d,'semiMajorAU':round(k/149.6,5),'source':'https://nssdc.gsfc.nasa.gov/planetary/factsheet/'} for n,k,d in solar]
for v in visual.values():v['planets'].sort(key=lambda r:r['semiMajorAU'] if r['semiMajorAU'] is not None else float('inf'))
result={'meta':{'retrieved':archive['retrieved'],'planetSource':archive['url'],'spectralSource':'https://www.pas.rochester.edu/~emamajek/EEM_dwarf_UBVIJHK_colors_Teff.txt','colourMethod':'Planck spectrum → approximate CIE XYZ → sRGB, normalised per star; temperature from DR4 literature compilation where available, otherwise inferred from spectral type; not a measured spectrum. Unknowns neutral grey.','unmatchedOutsideCatalogue':unmatched,'policy':'Only archive confirmed, non-controversial planets are visualised. Disputed entries retained separately. Missing host data does not imply absence of planets. DR4 astrometry is applied as a separate overlay; baseline selection is unchanged.'},'stars':visual}
(p/'systems.json').write_text(json.dumps(result,indent=2)+'\n')
print('Hosts:',sum(bool(v['planets']) for v in visual.values()),'Planets:',sum(len(v['planets']) for v in visual.values()),'Neutral:',sum(v['temperatureK'] is None for v in visual.values()),'Unmatched:',unmatched)
