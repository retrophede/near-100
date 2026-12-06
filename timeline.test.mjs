import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {positionAt,MIN_YEAR,MAX_YEAR} from './timeline.js';
const d=JSON.parse(readFileSync(new URL('./dr4.json',import.meta.url)));
test('timeline is reversible, leaves catalogue solutions intact and supports endpoints',()=>{
 for(const s of Object.values(d.stars)){
 const p=s.solutions.lin.position,v=s.velocityLyYear,copy=[...p];
 assert.deepEqual(positionAt(p,v,0),p);
 for(const t of [MIN_YEAR,MAX_YEAR]){const next=positionAt(p,v,t),back=positionAt(next,v,-t);assert.ok(back.every((x,i)=>Math.abs(x-p[i])<1e-10));}
 assert.deepEqual(copy,p);
 }
});
test('closest-approach distance agrees with timeline propagation',()=>{
 for(const s of Object.values(d.stars))if(s.closestApproach){const c=s.closestApproach;const p=positionAt(s.solutions.lin.position,s.velocityLyYear,c.yearsFromEpoch);assert.ok(Math.abs(Math.hypot(...p)-c.distanceLy)<1e-10);}
});
test('missing velocity cannot introduce fabricated motion',()=>{assert.deepEqual(positionAt([1,2,3],null,MAX_YEAR),[1,2,3]);});
