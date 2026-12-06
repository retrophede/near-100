import * as THREE from 'three';
import {GALACTIC} from './galactic-data.js';
export function createGalacticView(scene,plane,onChange,onSwitch){
 const m=GALACTIC.matrix, matrix=new THREE.Matrix4().set(...m[0],0,...m[1],0,...m[2],0,0,0,0,1);
 const target=new THREE.Quaternion().setFromRotationMatrix(matrix).normalize(),identity=new THREE.Quaternion(),rotation=new THREE.Quaternion();
 const solar=new THREE.Vector3(...GALACTIC.solarVelocityRenderLyYear);
 let blend=0,mode='solar',transition=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const group=new THREE.Group(),grid=new THREE.Group();group.add(grid);scene.add(group);group.visible=false;
 const vertices=[];
 for(let i=-25;i<=25;i+=5){vertices.push(-25,0,i,25,0,i,i,0,-25,i,0,25);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 grid.add(new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0xb9b8ad,transparent:true,opacity:.22,depthWrite:false})));
 const trailGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
 const trail=new THREE.Line(trailGeo,new THREE.LineBasicMaterial({color:0xf7cb62,transparent:true,opacity:.9}));group.add(trail);
 const marker=new THREE.Mesh(new THREE.RingGeometry(.18,.22,32),new THREE.MeshBasicMaterial({color:0xd9c688,side:THREE.DoubleSide}));marker.rotation.x=-Math.PI/2;grid.add(marker);
 function label(text){const c=document.createElement('canvas');c.width=512;c.height=64;const ctx=c.getContext('2d');ctx.font='20px sans-serif';ctx.fillStyle='#cec8b6';ctx.textAlign='center';ctx.fillText(text,256,38);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(10,1.25,1);return s;}
 const planeLabel=label('GALACTIC ORIENTATION · LOCAL PARALLEL');planeLabel.position.set(0,0,-26);grid.add(planeLabel);
 const originLabel=label('SUN AT J2017.5');originLabel.position.set(0,0,1);grid.add(originLabel);
 const buttons=document.createElement('div');buttons.className='frame-switch';buttons.setAttribute('aria-label','Motion reference frame');buttons.innerHTML='<button data-frame="solar" aria-pressed="true">Relative to Sun</button><button data-frame="galactic" aria-pressed="false">Galactic motion</button>';
 const status=document.createElement('p');status.className='frame-note';status.textContent='Solar frame · ecliptic reference';
 function display(position,years){return new THREE.Vector3(...position).addScaledVector(solar,years*blend).applyQuaternion(rotation).toArray();}
 function setMode(next){if(mode===next)return;mode=next;onSwitch();buttons.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frame===mode)));status.textContent=mode==='galactic'?'Galactic frame · local parallel grid + ecliptic · gold solar trail':'Solar frame · ecliptic reference';transition={start:performance.now(),from:blend,to:mode==='galactic'?1:0};if(reduced){blend=transition.to;transition=null;rotation.slerpQuaternions(identity,target,blend);onChange();}}
 buttons.querySelectorAll('button').forEach(b=>b.onclick=()=>setMode(b.dataset.frame));
 return {mount(){const panel=document.querySelector('.timeline');panel.querySelector('.timeline-heading').after(buttons);panel.append(status);},display,targetPosition(position,years){return new THREE.Vector3(...position).addScaledVector(solar,years*(mode==='galactic'?1:0)).applyQuaternion(mode==='galactic'?target:identity).toArray();},get viewRotation(){return mode==='galactic'?target:identity;},get mode(){return mode;},get rotation(){return rotation;},tick(now){if(!transition)return;const t=Math.min(1,(now-transition.start)/1200),e=t*t*(3-2*t);blend=transition.from+(transition.to-transition.from)*e;rotation.slerpQuaternions(identity,target,blend);if(t===1)transition=null;onChange();},update(years){const sun=display([0,0,0],years);originLabel.visible=years!==0;marker.visible=years!==0;plane.quaternion.copy(rotation);plane.position.fromArray(sun);group.visible=blend>0&&plane.visible;grid.quaternion.copy(rotation).multiply(target.clone().invert());trailGeo.attributes.position.setXYZ(1,...sun);trailGeo.attributes.position.needsUpdate=true;trail.frustumCulled=false;},setVisible(value){group.visible=value&&blend>0;}};
}
