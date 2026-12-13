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
 function label(text){const c=document.createElement('canvas');c.width=512;c.height=64;const ctx=c.getContext('2d');ctx.font='20px sans-serif';ctx.fillStyle='#cec8b6';ctx.textAlign='center';ctx.fillText(text,256,text==='TOWARD GALACTIC CENTRE'?26:38);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));s.scale.set(10,1.25,1);return s;}
 const planeLabel=label('GALACTIC ORIENTATION · LOCAL PARALLEL');planeLabel.position.set(0,0,-26);grid.add(planeLabel);
 const originLabel=label('SUN AT J2017.5');originLabel.position.set(0,0,1);grid.add(originLabel);
 // Direction from the adopted solar position toward the Galactic origin.
 // G maps Galactocentric xyz to renderer x,z,-y; inverse M restores the base frame.
 const gp=GALACTIC.solarPositionGalcenPc;
 const centreVector=new THREE.Vector3(-gp[0],-gp[2],gp[1]).multiplyScalar(3.261563777).applyQuaternion(target.clone().invert());
 const directionGroup=new THREE.Group();scene.add(directionGroup);
 const rayPositions=[],rayColours=[];
 for(let i=0;i<=64;i++){const t=i/64;rayPositions.push(2+t*53,0,0);const c=new THREE.Color(0xc9bb85).multiplyScalar(.55*(1-t)**1.5);rayColours.push(c.r,c.g,c.b);}
 const rayGeometry=new THREE.BufferGeometry();rayGeometry.setAttribute('position',new THREE.Float32BufferAttribute(rayPositions,3));rayGeometry.setAttribute('color',new THREE.Float32BufferAttribute(rayColours,3));
 directionGroup.add(new THREE.Line(rayGeometry,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));
 const centreLabel=label('TOWARD GALACTIC CENTRE');centreLabel.position.set(29,0,0);centreLabel.scale.set(10,1.25,1);directionGroup.add(centreLabel);

 // Illustrative Galactic atmosphere, generated in one draw call; no catalogue stars.
 const sky=new THREE.Mesh(new THREE.SphereGeometry(220,32,16),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,depthTest:false,
  uniforms:{tint:{value:new THREE.Color('#114355')}},
  vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 direction;uniform vec3 tint;
  void main(){vec3 d=normalize(direction);float a=atan(d.z,d.x);
   float warp=.055*sin(a*2.)+.025*sin(a*5.+.6);
   float band=exp(-pow((d.y-warp)/.16,2.));
   float ridge=exp(-pow((d.y-warp-.035*sin(a*3.))/.045,2.));
   float dust=.65+.22*sin(a*7.+d.y*12.)+.13*sin(a*17.-d.y*26.);
   float core=pow(max(0.,d.x),8.);
   vec3 col=tint*(.018+band*(.18+.14*dust)+ridge*.09+core*.07);
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }));sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky);
 const invTarget=target.clone().invert(),labelWorld=new THREE.Vector3(),labelEnd=new THREE.Vector3();
 const buttons=document.createElement('div');buttons.className='frame-switch';buttons.setAttribute('aria-label','Motion reference frame');buttons.innerHTML='<button data-frame="solar" aria-pressed="true">Relative to Sun</button><button data-frame="galactic" aria-pressed="false">Galactic motion</button>';
 const status=document.createElement('p');status.className='frame-note';status.textContent='Solar frame · ecliptic reference';
 function display(position,years){return new THREE.Vector3(...position).addScaledVector(solar,years*blend).applyQuaternion(rotation).toArray();}
 function setMode(next){if(mode===next)return;mode=next;onSwitch();buttons.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frame===mode)));status.textContent=mode==='galactic'?'Galactic frame · local parallel grid + ecliptic · gold solar trail':'Solar frame · ecliptic reference';transition={start:performance.now(),from:blend,to:mode==='galactic'?1:0};if(reduced){blend=transition.to;transition=null;rotation.slerpQuaternions(identity,target,blend);onChange();}}
 buttons.querySelectorAll('button').forEach(b=>b.onclick=()=>setMode(b.dataset.frame));
 return {setMode,orient(camera){sky.position.copy(camera.position);sky.quaternion.copy(rotation).multiply(invTarget);directionGroup.updateMatrixWorld(true);labelWorld.copy(centreLabel.position).applyMatrix4(directionGroup.matrixWorld).project(camera);labelEnd.copy(centreLabel.position).add(new THREE.Vector3(1,0,0)).applyMatrix4(directionGroup.matrixWorld).project(camera);let angle=Math.atan2((labelEnd.y-labelWorld.y)*innerHeight,(labelEnd.x-labelWorld.x)*innerWidth);if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI;centreLabel.material.rotation=angle;},mount(){const panel=document.querySelector('.timeline');panel.querySelector('.timeline-heading').after(buttons);panel.append(status);},display,targetPosition(position,years){return new THREE.Vector3(...position).addScaledVector(solar,years*(mode==='galactic'?1:0)).applyQuaternion(mode==='galactic'?target:identity).toArray();},get viewRotation(){return mode==='galactic'?target:identity;},get mode(){return mode;},get rotation(){return rotation;},tick(now){if(!transition)return;const t=Math.min(1,(now-transition.start)/1200),e=t*t*(3-2*t);blend=transition.from+(transition.to-transition.from)*e;rotation.slerpQuaternions(identity,target,blend);if(t===1)transition=null;onChange();},update(years){const sun=display([0,0,0],years);const toward=centreVector.clone().addScaledVector(solar,-years*blend).applyQuaternion(rotation).normalize();directionGroup.position.fromArray(sun);directionGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),toward);originLabel.visible=years!==0;marker.visible=years!==0;plane.quaternion.copy(rotation);plane.position.fromArray(sun);group.visible=blend>0&&plane.visible;grid.quaternion.copy(rotation).multiply(target.clone().invert());trailGeo.attributes.position.setXYZ(1,...sun);trailGeo.attributes.position.needsUpdate=true;trail.frustumCulled=false;},setVisible(value){group.visible=value&&blend>0;}};
}
