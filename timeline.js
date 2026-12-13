import {tick,roll} from './feedback.js';
export const MIN_YEAR=-10000, MAX_YEAR=10000;
export function positionAt(origin,velocity,years){return origin.map((x,i)=>x+(velocity?.[i]??0)*years);}
export function createTimeline(stars,onChange){
 const origins=stars.map(s=>[...s.position]);
 let years=0,playing=false,lastReading=0;
 const panel=document.createElement('section');panel.className='timeline glass control-sheet';panel.setAttribute('aria-label','Stellar motion timeline');
 panel.innerHTML=`<div class="timeline-heading"><span>NEIGHBOURHOOD IN TIME</span><output id="time-offset" aria-live="off">J2017.5 · reference</output></div><div class="timeline-controls"><button id="time-play" aria-label="Play stellar motion" aria-pressed="false">▶</button><input id="time-range" type="range" min="-10000" max="10000" step="10" value="0" aria-label="Years relative to J2017.5"><button id="time-reset" aria-label="Reset to J2017.5">↺</button></div><div class="timeline-scale"><span>−10,000 yr</span><button id="time-reference">J2017.5</button><span>+10,000 yr</span></div><p id="time-note"></p><details><summary>Model & uncertainty</summary><p>Constant velocities; Galactic motion adds an adopted solar velocity. No gravity, binary orbits or propagated uncertainty. Colours and planet systems are held fixed. This is an illustrative projection, not a future nearest-star ranking.</p></details>`;
 document.getElementById('atlas').append(panel);
 const slider=panel.querySelector('#time-range'),output=panel.querySelector('output'),play=panel.querySelector('#time-play'),note=panel.querySelector('#time-note');
 const moving=stars.filter(s=>s.dr4?.velocityLyYear?.every(Number.isFinite)).length;
 function pause(){if(playing)roll(output,slider.getAttribute('aria-valuetext'),true);playing=false;play.textContent='▶';play.setAttribute('aria-label','Play stellar motion');play.setAttribute('aria-pressed','false');}
 function set(value){const previous=years;years=Math.max(MIN_YEAR,Math.min(MAX_YEAR,value));stars.forEach((s,i)=>{const velocity=s.dr4?.velocityLyYear;const valid=velocity?.length===3&&velocity.every(Number.isFinite);s.timelineVisible=years===0||s.id==='sun'||valid;s.heliocentricPosition=positionAt(origins[i],valid?velocity:null,years);s.position=[...s.heliocentricPosition];s.projectedDistanceLy=Math.hypot(...s.heliocentricPosition);});slider.value=String(years);const label=years===0?'J2017.5 · reference':`${years>0?'+':'−'}${Math.round(Math.abs(years)).toLocaleString('en-GB')} years`;if(Math.trunc(years/10)!==Math.trunc(previous/10))tick(years>previous);
 if(!playing||performance.now()-lastReading>=145||years===MAX_YEAR){roll(output,label,years>=previous);lastReading=performance.now();}slider.style.setProperty('--progress',((years+10000)/200)+'%');slider.setAttribute('aria-valuetext',label);note.textContent=years===0?'Reference view · original sample and source epochs':`${moving} moving stars + Sun · ${stars.length-moving-1} missing-motion components hidden`;onChange(years);}
 slider.addEventListener('input',()=>{pause();set(Number(slider.value));});
 play.onclick=()=>{if(playing){pause();return;}if(years>=MAX_YEAR)set(MIN_YEAR);playing=true;play.textContent='Ⅱ';play.setAttribute('aria-label','Pause stellar motion');play.setAttribute('aria-pressed','true');};
 const reset=()=>{pause();set(0);};panel.querySelector('#time-reset').onclick=reset;panel.querySelector('#time-reference').onclick=reset;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 set(0);
 return {refresh(){set(years);},get years(){return years;},pause,set(value){pause();set(value);},tick(delta){if(playing){set(years+delta*500);if(years>=MAX_YEAR)pause();}}};
}
