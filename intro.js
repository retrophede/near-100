const intro=document.getElementById('intro');
const atlas=document.getElementById('atlas');
const enter=document.getElementById('intro-enter');
const status=document.getElementById('intro-status');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const skip=document.getElementById('skip-intro');
let leaving=false;
function syncReady(){
 const error=document.getElementById('error');
 if(!error.hidden){status.textContent='The 3D map could not start. Enter to view details.';enter.disabled=skip.disabled=false;}
 else if(document.getElementById('loading').hidden){status.textContent='A 3D atlas of the Sun and 99 nearby stars.';enter.disabled=skip.disabled=false;}
}
const observer=new MutationObserver(syncReady);
observer.observe(atlas,{subtree:true,attributes:true,attributeFilter:['hidden']});
syncReady();
function finish(){
 if(!intro.isConnected)return;
 observer.disconnect();
 document.body.classList.remove('intro-active','intro-leaving');
 atlas.inert=false;intro.remove();
 document.getElementById(document.getElementById('error').hidden?'space':'about').focus({preventScroll:true});
}
skip.onclick=()=>{if(!leaving)finish()};
document.addEventListener('keydown',function escape(e){if(!intro.isConnected){document.removeEventListener('keydown',escape);return;}if(e.key==='Escape'&&!skip.disabled)skip.click();});
enter.addEventListener('click',()=>{
 if(leaving)return;
 leaving=true;enter.disabled=true;document.body.classList.add('intro-leaving');
 if(reduced.matches){finish();return;}
 intro.addEventListener('animationend',event=>{if(event.target===intro&&event.animationName==='intro-depart')finish();});
 // Fallback for interrupted CSS animations or tab suspension.
 setTimeout(finish,1800);
});
// Tab focus stays in the opening screen until the scene is revealed.
intro.addEventListener('keydown',event=>{
 if(event.key!=='Tab')return;
 const items=[...intro.querySelectorAll('button:not(:disabled),a[href]')];
 const first=items[0],last=items.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
