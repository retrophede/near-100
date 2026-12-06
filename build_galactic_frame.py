"""Offline reference transform: requires Astropy, never loaded by the browser."""
from pathlib import Path
import json,numpy as np
import astropy.units as u
from astropy.coordinates import SkyCoord,Galactocentric,galactocentric_frame_defaults
p=Path(__file__).resolve().parent
with galactocentric_frame_defaults.set('v4.0'):
 frame=Galactocentric()
 zero=SkyCoord(x=0*u.pc,y=0*u.pc,z=0*u.pc,representation_type='cartesian',frame='icrs').transform_to(frame).cartesian.xyz.to_value(u.pc)
 columns=[]
 for axis in np.eye(3):
  q=SkyCoord(x=axis[0]*u.pc,y=axis[1]*u.pc,z=axis[2]*u.pc,representation_type='cartesian',frame='icrs').transform_to(frame).cartesian.xyz.to_value(u.pc)
  columns.append(q-zero)
 A=np.array(columns).T
 eps=np.deg2rad(23.439291111)
 E=np.array([[1,0,0],[0,-np.sin(eps),np.cos(eps)],[0,-np.cos(eps),-np.sin(eps)]])
 G=np.array([[1,0,0],[0,0,1],[0,-1,0]])
 M=G@A@E.T
 v=frame.galcen_v_sun.d_xyz.to_value(u.km/u.s)
 solar=E@A.T@v*(u.km/u.s).to(u.lyr/u.yr)
 data={'matrix':M.tolist(),'solarVelocityRenderLyYear':solar.tolist(),'solarVelocityGalcenKmS':v.tolist(),'solarPositionGalcenPc':zero.tolist(),'source':'https://docs.astropy.org/en/stable/coordinates/galactocentric.html','parameters':'Astropy v4.0 defaults; R=8.122 kpc, z=20.8 pc, RA=266.4051 deg, Dec=-28.936175 deg, roll=0 deg','epoch':2017.5}
 (p/'galactic-data.js').write_text('// Generated offline with Astropy. See build_galactic_frame.py.\nexport const GALACTIC = '+json.dumps(data,indent=2)+';\n')
 print('Rotation orthogonality error:',np.max(abs(M@M.T-np.eye(3))));print('Sun displacement in 10,000 yr / ly:',np.linalg.norm(solar)*10000)
