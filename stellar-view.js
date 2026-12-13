import {flight} from './flight.js';
import {chime} from './feedback.js';
import * as THREE from 'three';
import {OrbitControls} from './OrbitControls.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const noiseGLSL=`
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const vertex=`varying vec3 vP;varying vec3 vN;varying vec3 vView;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vView=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
function starMaterial(colour){return new THREE.ShaderMaterial({uniforms:{t:{value:0},tint:{value:new THREE.Color(colour)}},vertexShader:vertex,fragmentShader:`varying vec3 vP;varying vec3 vN;varying vec3 vView;uniform float t;uniform vec3 tint;${noiseGLSL}void main(){float n=noise(vP*24.+vec3(t*.09,0,0));float fine=noise(vP*68.+t*.04);float limb=.32+.68*pow(max(0.,dot(normalize(vN),normalize(vView))),.4);vec3 c=tint*(.62+n*.65+fine*.22)*limb;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});}
function planetMaterial(i,name){const palettes={Mercury:['#4c4540','#a4a099'],Venus:['#836c3f','#e9d39e'],Earth:['#174b63','#a7b9ac'],Mars:['#633224','#bd724f'],Jupiter:['#7c5e43','#d0b998'],Saturn:['#827252','#dfcca0'],Uranus:['#437272','#a9cccc'],Neptune:['#263e6e','#5b85b5']};const palette=palettes[name]||['#51483b','#b7a283'];return new THREE.ShaderMaterial({uniforms:{seed:{value:i*11.7},base:{value:new THREE.Color(palette[0])},accent:{value:new THREE.Color(palette[1])}},vertexShader:vertex,fragmentShader:`varying vec3 vP;varying vec3 vN;varying vec3 vView;uniform float seed;uniform vec3 base;uniform vec3 accent;${noiseGLSL}void main(){float n=noise(vP*7.+seed);float bands=sin(vP.y*26.+n*5.+seed)*.5+.5;vec3 a=base;vec3 b=accent;vec3 c=mix(a,b,mix(n,bands,step(.5,fract(seed*.37)))*.8);float lighting=.15+.85*max(0.,dot(normalize(vN),normalize(vec3(-.6,.5,1))));gl_FragColor=vec4(c*lighting,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});}
/** One GPU batch for all host markers. Rings are a UI signature, not debris discs. */
export function hostParticles(stars,details){
 const coords=[],orbits=[],colors=[];
 for(const s of stars){if(!details[s.id]?.planets.length)continue;const c=new THREE.Color(details[s.id].colour);for(let i=0;i<64;i++){coords.push(...s.position);orbits.push(i/64*Math.PI*2,.34+(i%3)*.035);colors.push(c.r,c.g,c.b);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));geo.setAttribute('orbit',new THREE.Float32BufferAttribute(orbits,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const mat=new THREE.ShaderMaterial({uniforms:{time:{value:0},pixelRatio:{value:1}},vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec2 orbit;uniform float time;uniform float pixelRatio;varying vec3 vColor;void main(){float a=orbit.x+time*.09;vec3 p=position+vec3(cos(a)*orbit.y,sin(a*3.)*.012,sin(a)*orbit.y);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(35./-mv.z,1.,2.)*pixelRatio;vColor=color;}`,fragmentShader:`varying vec3 vColor;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vColor,.5*(1.-smoothstep(.1,.5,d)));}`});
 const cloud=new THREE.Points(geo,mat);cloud.frustumCulled=false;return cloud;
}
function ring(radius){const pts=[];for(let i=0;i<=192;i++){const a=i/192*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*radius,0,Math.sin(a)*radius));}return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0xb8ab78,transparent:true,opacity:.22}));}
const $=id=>document.getElementById(id);
const number=n=>n==null?'Not available':Number(n).toLocaleString('en-GB',{maximumFractionDigits:4});
export function createSystemExplorer(stars,details,onState){
 const dialog=$('system-view'),canvas=$('system-canvas');let renderer,scene,camera,controls,frame,clock=0,last=0,paused=reduced,planetMeshes=[],labelItems=[],active=null,observer,fit=1;
 const fly=flight(canvas);const sphere=new THREE.SphereGeometry(1,48,32),planetGeo=new THREE.SphereGeometry(1,28,20);
 function disposeScene(){if(!scene)return;scene.traverse(o=>{if(o.geometry&&o.geometry!==sphere&&o.geometry!==planetGeo)o.geometry.dispose();if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>m.dispose());}});}
 function selectPlanet(p){$('planet-name').textContent=p.name;$('planet-period').textContent=number(p.periodDays)+' days';$('planet-axis').textContent=number(p.semiMajorAU)+' AU';$('planet-errors').textContent=[p.periodErrorDays?.some(x=>x!=null)?`Period uncertainty: ${number(p.periodErrorDays[0])} / +${number(p.periodErrorDays[1])} days`:null,p.semiMajorErrorAU?.some(x=>x!=null)?`Semi-major axis uncertainty: ${number(p.semiMajorErrorAU[0])} / +${number(p.semiMajorErrorAU[1])} AU`:null].filter(Boolean).join(' · ');$('planet-reference').href=p.source;$('planet-paper').hidden=!p.periodSource;$('planet-paper').href=p.periodSource||p.source;$('planet-detail').hidden=false;document.querySelectorAll('.planet-choice').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===p.name)));}
 function build(s){
 disposeScene();active=s;scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0c0e);planetMeshes=[];labelItems=[];$('system-labels').replaceChildren();$('planet-detail').hidden=true;
 const d=details[s.id],peers=stars.filter(x=>x.system===s.system&&x.id!==s.id);
 $('system-name').textContent=s.name;$('system-meta').textContent=`${s.spectral||'Spectral type unavailable'} · ${d.temperatureK?number(d.temperatureK)+' K (estimated)':'Temperature unavailable'} · ${d.planets.length} mapped planets`;
 $('system-colour-note').textContent=d.temperatureMethod;
 const star=new THREE.Mesh(sphere,starMaterial(d.colour));star.scale.setScalar(.85);scene.add(star);
 // Camera-facing analytic halo: no bloom framebuffer or external texture.
 const corona=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(d.colour)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform vec3 tint;void main(){float r=length(vUv-.5);float glow=exp(-r*10.)*.65;gl_FragColor=vec4(tint,glow*(1.-smoothstep(.4,.5,r)));}'}));corona.renderOrder=2;scene.add(corona);
 const planets=d.planets, maxAU=Math.max(.1,...planets.map(p=>p.semiMajorAU||0));
 planets.forEach((p,i)=>{const radius=p.semiMajorAU!=null?2+5.8*Math.log1p(p.semiMajorAU/.03)/Math.log1p(maxAU/.03):3+i*.8;const mesh=new THREE.Mesh(planetGeo,planetMaterial(i+1,p.name));mesh.scale.setScalar(({Jupiter:.37,Saturn:.32,Uranus:.24,Neptune:.23,Earth:.19,Venus:.18,Mercury:.12,Mars:.15})[p.name]||.18);if(p.name==='Saturn'){const rings=new THREE.Mesh(new THREE.RingGeometry(1.45,2.2,80),new THREE.MeshBasicMaterial({color:0xb8a781,side:THREE.DoubleSide,transparent:true,opacity:.65}));rings.rotation.x=Math.PI*.4;mesh.add(rings);}scene.add(mesh);const path=ring(radius);scene.add(path);
 if(!reduced){path.geometry.setDrawRange(0,0);path.userData.arrival=performance.now()+i*36;}const phase=i*2.39996;planetMeshes.push({p,mesh,radius,phase});const b=document.createElement('button');b.className='orbit-label';b.textContent=p.name;b.onclick=()=>selectPlanet(p);$('system-labels').append(b);labelItems.push({mesh,el:b});});
 $('planet-list').replaceChildren(...planets.map(p=>{const b=document.createElement('button');b.className='planet-choice';b.textContent=p.name;b.setAttribute('aria-pressed','false');b.onclick=()=>selectPlanet(p);return b;}));
 $('no-planets').hidden=planets.length>0;$('no-planets').textContent=d.disputedPlanets.length?'Only disputed planet entries in this snapshot; they are not rendered.':'No confirmed planets matched in this snapshot. This does not establish that the star has no planets.';
 $('system-peers').replaceChildren(...peers.map(p=>{const b=document.createElement('button');b.className='peer-choice';const dot=document.createElement('i');dot.style.background=details[p.id].colour;b.append(dot,document.createTextNode(p.name));b.onclick=()=>{chime();build(p)};return b;}));$('peer-section').hidden=!peers.length;
 $('system-disputed').textContent=d.disputedPlanets.length?`Not rendered: ${d.disputedPlanets.map(p=>p.name).join(', ')} (disputed or unresolved host assignment).`:'';
 fit=Math.max(1,1/camera.aspect);camera.position.set(0,12,18).multiplyScalar(fit*(planets.length?1:.4));controls.target.set(0,0,0);controls.update();clock=0;
 function frameRender(now){if(!dialog.open)return;frame=requestAnimationFrame(frameRender);const dt=Math.min((now-last)/1000,.04);last=now;if(!paused)clock+=dt;star.material.uniforms.t.value=clock;
 for(const o of scene.children)if(o.userData.arrival){
  const progress=THREE.MathUtils.smoothstep(now-o.userData.arrival,0,800);
  o.geometry.setDrawRange(0,Math.round(progress*193));
  o.material.opacity=.35*progress;
  if(progress===1)delete o.userData.arrival;
 }corona.quaternion.copy(camera.quaternion);planetMeshes.forEach(({mesh,radius,phase,p})=>{const a=phase+clock*(p.periodDays ? .6/Math.max(1,Math.log10(p.periodDays+10)):0);mesh.position.set(Math.cos(a)*radius,0,Math.sin(a)*radius);mesh.rotation.y=clock*.08;});controls.update();const w=canvas.clientWidth,h=canvas.clientHeight;labelItems.forEach(({mesh,el})=>{const v=mesh.position.clone().project(camera);el.hidden=v.z>1||v.z< -1;el.style.left=Math.max(65,Math.min(w-65,(v.x+1)*w/2))+'px';el.style.top=(-v.y+1)*h/2+14+'px';});fly(camera.position.length());renderer.render(scene,camera);}
 cancelAnimationFrame(frame);last=performance.now();frameRender(last);
 }
 function resize(){if(!renderer)return;const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;const nextFit=Math.max(1,1/camera.aspect);camera.position.multiplyScalar(nextFit/fit);fit=nextFit;camera.updateProjectionMatrix();}
 function open(s){dialog.showModal();onState(true);renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));camera=new THREE.PerspectiveCamera(48,1,.05,100);controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=32;controls.enablePan=false;observer=new ResizeObserver(resize);observer.observe(canvas);resize();build(s);}
 function close(){cancelAnimationFrame(frame);observer?.disconnect();controls?.dispose();disposeScene();scene=null;sphere.dispose();planetGeo.dispose();renderer?.dispose();renderer=null;onState(false);}
 $('close-system').onclick=()=>dialog.close();dialog.addEventListener('close',close);
 $('pause-system').setAttribute('aria-pressed',String(paused));$('pause-system').textContent=paused?'Resume motion':'Pause motion';$('pause-system').onclick=()=>{paused=!paused;$('pause-system').setAttribute('aria-pressed',String(paused));$('pause-system').textContent=paused?'Resume motion':'Pause motion';};
 document.addEventListener('visibilitychange',()=>{if(dialog.open){if(document.hidden)cancelAnimationFrame(frame);else build(active);}});
 return {open};
}
