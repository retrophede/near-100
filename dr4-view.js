import * as THREE from 'three';
let catalogue;
const number=(v,d=3)=>v==null?'Unavailable':Number(v).toLocaleString('en-GB',{maximumFractionDigits:d});
export async function loadDR4(stars,visual){
 const response=await fetch('./dr4.json');if(!response.ok)throw Error('Unable to load Gaia DR4 data');catalogue=await response.json();
 for(const star of stars){const entry=catalogue.stars[star.id];if(!entry)continue;const r=entry.solutions.lin;star.baseline={...star};Object.assign(star,{dr4:entry,gaiaDr4Id:r.source_id,position:r.position,distancePc:r.distance_pc,distanceLy:r.distance_pc*3.261563777,ra:r.ra,dec:r.dec,epoch:r.ref_epoch,parallax:r.parallax,parallaxError:r.parallax_error,pmRa:r.pmra,pmDec:r.pmdec,rv:r.rv_spect_type==='abs'?r.rv_spect:null,g:r.g_mag,bp:r.bp_mag,rp:r.rp_mag});}
 return catalogue;
}
export function createDR4Panel(scene,display=(p,t)=>p){
 const section=document.createElement('section');section.className='dr4-panel';const disclosure=document.createElement('details');disclosure.className='dr4-disclosure';const summary=document.createElement('summary');summary.textContent='Gaia DR4 · motion & measurements';disclosure.append(summary,section);document.getElementById('colour-note').before(disclosure);
 let track=null,trackedStar=null;
 function clear(){trackedStar=null;if(track){scene.remove(track);track.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});track=null;}}
 function show(s){disclosure.open=false;disclosure.hidden=s.id==='sun';clear();section.replaceChildren();if(s.id==='sun')return;
 const heading=document.createElement('p');heading.className='eyebrow';heading.textContent=s.dr4?'GAIA DR4 · J2017.5':'LEGACY CATALOGUE · NO EXACT DR4 MATCH';section.append(heading);if(!s.dr4)return;
 const select=document.createElement('select');select.setAttribute('aria-label','Inspect DR4 motion solution');for(const [v,t] of [['lin','Linear motion'],['acc','Constant acceleration'],['jrk','Variable acceleration']])select.add(new Option(t,v));section.append(select);
 const facts=document.createElement('dl'),note=document.createElement('p');note.className='data-note';section.append(facts,note);
 function details(){const r=s.dr4.solutions[select.value];facts.replaceChildren();for(const [label,value] of [['Distance',`${number(r.distance_pc,6)} ± ${number(r.distance_pc_error,6)} pc`],['Proper motion RA / Dec',`${number(r.pmra)} / ${number(r.pmdec)} mas/yr`],['Fit GOF / χ²',`${number(r.gof,2)} / ${number(r.chi2,2)}`],['Temperature',r.teff?`${number(r.teff,0)} ± ${number(r.teff_error,0)} K`:'Unavailable']]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;facts.append(dt,dd);}note.textContent='Map uses the linear solution; this selector compares alternatives. No preferred model is specified by the source table. Temperature is a literature value compiled in DR4.';}
 select.onchange=details;details();
 const approach=s.dr4.closestApproach;
 if(approach){const text=document.createElement('p');text.className='data-note';text.textContent=`Linear closest approach: ${number(approach.distanceLy,2)} ly · ${number(Math.abs(approach.yearsFromEpoch),0)} years ${approach.yearsFromEpoch<0?'before':'after'} J2017.5. Constant velocity; no propagated uncertainty.`;section.append(text);
 const button=document.createElement('button');button.className='wide-btn';button.textContent='↗ Show trajectory · 20,000 years';button.setAttribute('aria-pressed','false');section.append(button);button.onclick=()=>{if(track){clear();button.setAttribute('aria-pressed','false');return;}track=new THREE.Group();trackedStar=s;const v=s.dr4.velocityLyYear;const points=[-10000,0,10000].map(t=>new THREE.Vector3(...display(s.dr4.solutions.lin.position.map((p,i)=>p+t*v[i]),t)));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xe9c563,transparent:true,opacity:.8}));track.add(line);if(Math.abs(approach.yearsFromEpoch)<=10000){const point=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8),new THREE.MeshBasicMaterial({color:0xffe6a1}));point.position.fromArray(display(approach.position,approach.yearsFromEpoch));track.add(point);}scene.add(track);button.setAttribute('aria-pressed','true');};}
 const pairs=s.dr4.resolvedPairs;if(pairs.length){const p=document.createElement('p');p.className='data-note';p.textContent=`DR4 resolved-pair solution available (${pairs.length}). Orbital elements, intervals and quality flags are included in the downloadable data; companion separations on this map are not animated orbital fits.`;section.append(p);}
 const signals=s.dr4.candidateSignals;if(signals.length){const p=document.createElement('p');p.className='data-note';p.textContent=signals.map(c=>`${c.gaia_candidate_id}: ${c.comments==='SPURIOUS'?'rejected / spurious':'candidate signal, not a confirmed new planet'}.`).join(' ');section.append(p);}
 if(s.catalogName==='Proxima Cen'){const p=document.createElement('p');p.className='data-note';p.textContent='The DR4 nearby-star study also reports a possible 3.9-year planetary signal at Proxima. It remains a candidate and is not added to the planet view.';section.append(p);}
 const a=document.createElement('a');a.href='dr4.html';a.textContent='DR4 COMPARISON & SOURCES ↗';section.append(a);
 }
 function update(){if(!track||!trackedStar)return;const s=trackedStar,r=s.dr4.solutions.lin.position,v=s.dr4.velocityLyYear;const a=track.children[0].geometry.attributes.position;[-10000,0,10000].forEach((t,i)=>a.setXYZ(i,...display(r.map((x,j)=>x+t*v[j]),t)));a.needsUpdate=true;track.children[0].frustumCulled=false;if(track.children[1]){const c=s.dr4.closestApproach;track.children[1].position.fromArray(display(c.position,c.yearsFromEpoch));}}
 return {show,clear,update};
}
