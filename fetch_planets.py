"""Refresh the archived NASA snapshot; build_visual_data.py reviews the host crossmatch."""
import json,urllib.parse,urllib.request
from pathlib import Path
columns='pl_name,hostname,gaia_dr3_id,sy_dist,ra,dec,pl_orbper,pl_orbsmax,pl_orbeccen,pl_rade,pl_bmasse,st_teff,pl_controv_flag,cb_flag,pl_orbpererr1,pl_orbpererr2,pl_orbsmaxerr1,pl_orbsmaxerr2,pl_orbper_reflink,pl_orbsmax_reflink,st_teff_reflink'
query=f'select {columns} from pscomppars where sy_dist < 6.1'
url='https://exoplanetarchive.ipac.caltech.edu/TAP/sync?'+urllib.parse.urlencode({'query':query,'format':'json'})
with urllib.request.urlopen(url,timeout=90) as response: rows=json.load(response)
Path(__file__).with_name('planet-archive.json').write_text(json.dumps({'retrieved':'2026-12-06','query':query,'url':url,'rows':rows},indent=2))
print('Retrieved',len(rows),'planet records')
