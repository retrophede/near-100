let engine, bus, enabled=true, lastTick=-1, lastStar=-1;
try{enabled=localStorage.getItem('near-sound')!=='off'}catch{}
function ready(){
 if(!enabled)return false;
 try{
  if(!engine){
   engine=new (window.AudioContext||window.webkitAudioContext)();
   bus=engine.createGain();bus.gain.value=.45;bus.connect(engine.destination);
  }
  if(engine.state==='suspended')engine.resume().catch(()=>{});
  return true;
 }catch{return false}
}
function tone(hz,end,level,duration,delay=0,attack=.002,type='sine'){
 const t=engine.currentTime+delay,o=engine.createOscillator(),a=engine.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 a.gain.setValueAtTime(.00001,t);a.gain.exponentialRampToValueAtTime(level,t+attack);a.gain.exponentialRampToValueAtTime(.00001,t+duration);
 o.connect(a);a.connect(bus);o.start(t);o.stop(t+duration+.01);
}
export function chime(){
 if(!ready()||engine.currentTime-lastStar<.11)return;
 lastStar=engine.currentTime;
 tone(205,220,.15,1.35,0,.025);tone(653,660,.062,1.1,.035,.02);
 tone(880,882,.038,1.55,.105,.05);tone(1318,1320,.016,1.4,.21,.08);
}
export function tick(forward){
 if(!ready()||engine.currentTime-lastTick<.064)return;
 lastTick=engine.currentTime;tone(forward?1580:1150,660,.075,.047,0,.001,'triangle');
}
export function installAudio(){
 const buttons=document.querySelectorAll('.audio-switch');
 function sync(){for(const b of buttons){
  b.setAttribute('aria-pressed',String(enabled));b.title=enabled?'Mute sounds':'Enable sounds';b.setAttribute('aria-label',b.title);
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
 }}
 sync();
 for(const b of buttons)b.onclick=()=>{
  enabled=!enabled;try{localStorage.setItem('near-sound',enabled?'on':'off')}catch{}
  if(bus)bus.gain.setTargetAtTime(enabled?.45:0,engine.currentTime,.01);
  sync();if(ready())tone(800,450,.12,.08);
 };
 document.addEventListener('click',e=>{
  const b=e.target.closest('button,summary,a');
  if(!b||b.matches('.audio-switch,.star-row,.star-label,#companions button,.peer-choice')||!ready())return;
  tone(1550,480,.11,.045,0,.001,'triangle');tone(330,170,.15,.075,.008);
 },true);
}
export function roll(el,value,forward){
 if(el.dataset.value===value)return;
 const previous=el.dataset.value;el.dataset.value=value;el.setAttribute('aria-label',value);
 const animate=previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!previous)el.replaceChildren();
 const spans=[...el.children];
 for(let i=0;i<value.length;i++){
  const char=value[value.length-1-i];let cell=spans[spans.length-1-i];
  if(!cell){cell=document.createElement('span');cell.setAttribute('aria-hidden','true');el.prepend(cell)}
  if(cell.dataset.char===char)continue;
  const old=cell.dataset.char;cell.dataset.char=char;cell.textContent=char;
  if(animate&&/^[0-9]$/.test(char)&&/^[0-9]$/.test(old)){
   const before=document.createElement('i');before.textContent=old;const after=document.createElement('i');after.textContent=char;
   cell.replaceChildren(before,after);
   setTimeout(()=>{if(cell.lastChild===after)cell.textContent=char},135);
   const shift=forward?-100:100;
   for(const [item,a,b] of [[before,0,shift],[after,-shift,0]])item.animate([{transform:'translateY('+a+'%)'},{transform:'translateY('+b+'%)'}],{duration:125,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'});
  }
 }
 for(let i=0;i<spans.length-value.length;i++)spans[i].remove();
}
