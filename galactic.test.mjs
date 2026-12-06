import {test} from 'node:test';
import assert from 'node:assert/strict';
import {GALACTIC as g} from './galactic-data.js';
import {readFileSync} from 'node:fs';
const rotate=p=>g.matrix.map(row=>row.reduce((v,x,i)=>v+x*p[i],0));
const solar=t=>g.solarVelocityRenderLyYear.map(v=>v*t);
const display=(p,t)=>rotate(p.map((x,i)=>x+solar(t)[i]));
test('generated frame is an orthonormal right-handed rotation',()=>{
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)assert.ok(Math.abs(g.matrix[i].reduce((s,x,k)=>s+x*g.matrix[j][k],0)-(i===j?1:0))<1e-10);
 const [a,b,c]=g.matrix;const det=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);assert.ok(Math.abs(det-1)<1e-10);
});
test('solar drift matches the independently specified Astropy velocity',()=>{
 const factor=31557600/9460730472580.8;const drift=rotate(g.solarVelocityRenderLyYear);
 const expected=[12.9,7.78,-245.6].map(v=>v*factor);
 drift.forEach((v,i)=>assert.ok(Math.abs(v-expected[i])<1e-12));
 assert.ok(Math.abs(Math.hypot(...solar(10000))-8.207730643)<1e-8);
});
test('changing frame preserves every heliocentric separation at both endpoints',()=>{
 const d=JSON.parse(readFileSync(new URL('./dr4.json',import.meta.url)));
 for(const s of Object.values(d.stars))for(const t of [-10000,0,10000]){
  const p=s.solutions.lin.position.map((x,i)=>x+t*s.velocityLyYear[i]);const star=display(p,t),sun=display([0,0,0],t);assert.ok(Math.abs(Math.hypot(...star.map((x,i)=>x-sun[i]))-Math.hypot(...p))<1e-9);
 }
});
