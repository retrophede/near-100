import * as THREE from 'three';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export function flight(canvas){
 const layer=document.createElement('canvas');layer.className='flight';canvas.after(layer);
 const ctx=layer.getContext('2d'),dust=Array.from({length:155},()=>[Math.random()*6.283,Math.random(),.45+Math.random()*.55]);
 let prev=0,speed=0,travel=0,dirty=false;
 return radius=>{
  const delta=prev?Math.log(prev/radius):0;prev=radius;
  if(reduced.matches||!radius){if(dirty)ctx.clearRect(0,0,layer.width,layer.height);dirty=false;return}
  speed=speed*.78+Math.max(-1,Math.min(1,delta*55))*.22;
  if(Math.abs(speed)<.009&&!dirty)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
  ctx.clearRect(0,0,w,h);dirty=Math.abs(speed)>=.009;if(!dirty)return;
  travel+=speed*.025;
  ctx.lineWidth=1;ctx.strokeStyle='#c2e8ef';
  for(const [angle,r,k] of dust){
   const f=((r+travel*k)%1+1)%1,dist=Math.hypot(w,h)*.54*f*f;
   const x=Math.cos(angle),y=Math.sin(angle),end=dist*(1+speed*.15);
   ctx.globalAlpha=Math.sin(f*Math.PI)*Math.min(.85,Math.abs(speed)*2)*k;
   ctx.beginPath();ctx.moveTo(w/2+x*dist,h/2+y*dist);ctx.lineTo(w/2+x*end,h/2+y*end);ctx.stroke();
  }
 };
}
export function fracture(plane){
 const mesh=plane.children.find(o=>o.isLineSegments),pos=mesh.geometry.attributes.position;
 const labels=plane.children.filter(o=>o.isSprite);
 const chunks=[];
 for(let i=0;i<pos.count;i+=2){
  const a=new THREE.Vector3().fromBufferAttribute(pos,i),b=new THREE.Vector3().fromBufferAttribute(pos,i+1);
  const count=Math.ceil(a.distanceTo(b)/.65);
  for(let j=0;j<count;j++){
   const v=a.clone().lerp(b,j/count),u=a.clone().lerp(b,(j+1)/count);
   chunks.push({v,u,delay:Math.min(.42,v.length()*.014+Math.random()*.14),dy:(Math.random()-.5)*12,dx:(Math.random()-.5)*6});
  }
 }
 const buffer=new THREE.BufferAttribute(new Float32Array(chunks.length*6),3);
 const originalColours=mesh.geometry.attributes.color;
 const colours=new THREE.BufferAttribute(new Float32Array(chunks.length*6),3);
 let cursor=0;
 for(let i=0;i<pos.count;i+=2){
  const count=Math.ceil(new THREE.Vector3().fromBufferAttribute(pos,i).distanceTo(new THREE.Vector3().fromBufferAttribute(pos,i+1))/.65);
  for(let j=0;j<count*2;j++)colours.setXYZ(cursor++,originalColours.getX(i),originalColours.getY(i),originalColours.getZ(i));
 }
 let busy=false;
 return async out=>{
  if(reduced.matches||!plane.visible||busy)return;
  busy=true;const start=performance.now();
  mesh.geometry.setAttribute('position',buffer);mesh.geometry.setAttribute('color',colours);
  await new Promise(resolve=>{
   function step(now){
    const t=Math.min(1,(now-start)/720),p=out?t:1-t;
    chunks.forEach(({v,u,delay,dy,dx},i)=>{
     const q=THREE.MathUtils.smoothstep(p,delay,delay+.56);
     const x=v.x+dx*q,y=v.y+dy*q,z=v.z*(1+q*.24);
     buffer.setXYZ(i*2,x,y,z);buffer.setXYZ(i*2+1,x+(u.x-v.x)*(1-q),y,z+(u.z-v.z)*(1-q));
    });
    buffer.needsUpdate=true;mesh.material.opacity=.8*(1-p*p);
    labels.forEach(o=>o.material.opacity=.8*(1-p));
    if(t<1)requestAnimationFrame(step);else resolve();
   }requestAnimationFrame(step);
  });
  mesh.geometry.setAttribute('position',pos);mesh.geometry.setAttribute('color',originalColours);mesh.material.opacity=out?0:.8;busy=false;
 };
}
