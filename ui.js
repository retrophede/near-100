export function createUI({timeline,closeCard}){
 const $=id=>document.getElementById(id),atlas=$('atlas'),dock=document.querySelector('.bottom-tools');
 const time=document.querySelector('.timeline');time.id='time-panel';$('open-solar').addEventListener('click',()=>closeCard());
 const views=document.createElement('section'),explore=document.createElement('section');
 views.id='views-panel';explore.id='explore-panel';views.className=explore.className='control-sheet glass';atlas.append(views,explore);
 const viewSwitch=document.querySelector('.view-switch'),toggles=document.createElement('div');toggles.className='view-options';
 for(const id of ['plane','names','rotate'])toggles.append($(id));
 views.append(viewSwitch,toggles,document.querySelector('.zoom-controls'),document.querySelector('.colour-key'));
 explore.append(document.querySelector('.discovery-tools'),document.querySelector('.footer-meta'));
 const info=document.createElement('section');info.className='map-guide';
 const infoTitle=document.createElement('h3');infoTitle.textContent='Motion and map key';info.append(infoTitle);
 const model=time.querySelector('details');model.open=true;
 info.append(time.querySelector('#time-note'),model,time.querySelector('.frame-note'),document.querySelector('.colour-key'),document.querySelector('.discovery-tools p'),document.querySelector('.footer-meta'));
 $('method').insertBefore(info,$('method').querySelector('.credits'));
 $('orbit').textContent='Reset view';$('orbit').classList.remove('active');$('orbit').removeAttribute('aria-pressed');
 $('open-solar').innerHTML='Solar System <span aria-hidden="true">↗</span>';
 $('systems-toggle').textContent='Planet hosts';
 for(const [id,icon,label] of [['plane','▱','Plane'],['names','Aa','Labels'],['rotate','↻','Auto orbit']])$(id).innerHTML=`<span class="control-icon" aria-hidden="true">${icon}</span><span>${label}</span>`;

 function wrap(parent,className,nodes){const box=document.createElement('div');box.className=className;nodes.forEach(n=>box.append(n));parent.append(box);return box;}
 const frameGroup=wrap(time,'time-frame',[time.querySelector('.timeline-heading'),time.querySelector('.frame-switch')]);
 const scrubGroup=wrap(time,'time-scrub',[time.querySelector('.timeline-controls'),time.querySelector('.timeline-scale')]);

 wrap(time,'bar-content time-content',[frameGroup,scrubGroup]);
 wrap(views,'bar-content view-content',[viewSwitch,toggles,views.querySelector('.zoom-controls')]);
 wrap(explore,'bar-content explore-content',[explore.querySelector('.discovery-tools')]);

 const buttons={};for(const [key,text] of [['views','Views'],['time','Time'],['explore','Explore']]){const b=document.createElement('button');b.id='ui-'+key;b.className='dock-action';b.textContent=text;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',key+'-panel');buttons[key]=b;}
 const home=$('home');home.innerHTML='☉ <span>Sun</span>';dock.replaceChildren(home,buttons.views,buttons.time,buttons.explore);
 const panels={views,time,explore};let active=null;
 for(const [key,panel] of Object.entries(panels)){panel.classList.add('control-sheet');panel.setAttribute('aria-label',key==='time'?'Time travel':key==='views'?'View options':'Explore');panel.setAttribute('aria-hidden','true');panel.inert=true;}
 function close(focus=false){if(!active)return;const key=active;panels[key].classList.remove('is-open');panels[key].setAttribute('aria-hidden','true');panels[key].inert=true;buttons[key].setAttribute('aria-expanded','false');active=null;delete atlas.dataset.panel;if(key==='time')timeline.pause();if(focus)buttons[key].focus();}
 function open(key){if(active===key){close();return;}close();if(innerWidth<651)closeCard();$('catalog-body').hidden=true;$('catalog-toggle').setAttribute('aria-expanded','false');document.querySelector('.plus').textContent='+';active=key;atlas.dataset.panel=key;panels[key].inert=false;panels[key].setAttribute('aria-hidden','false');panels[key].classList.add('is-open');buttons[key].setAttribute('aria-expanded','true');}
 Object.entries(buttons).forEach(([key,b])=>b.onclick=()=>open(key));
 $('catalog-toggle').addEventListener('click',()=>close(),{capture:true});
 for(const id of ['orbit','open-solar','sources','about','home'])$(id).addEventListener('click',()=>close(),{capture:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true);});
 // The slider owns horizontal drags; vertical gestures scroll the sheet normally.
 const range=$('time-range');range.addEventListener('pointerdown',e=>e.stopPropagation());
 function update(years,frame){buttons.time.textContent=years?`Time ${years>0?'+':'−'}${Math.round(Math.abs(years)/100)/10}k`:'Time';buttons.time.classList.toggle('has-time',years!==0||frame==='galactic');buttons.time.title=`${frame==='galactic'?'Galactic':'Solar'} frame · ${Math.round(years)} years from J2017.5`;}
 return {get mapInset(){if(active)return Math.max(0,panels[active].offsetHeight+90-(innerWidth<=900?80:0));const card=$('star-card');return innerWidth<=650&&card.classList.contains('open')?Math.max(0,card.offsetHeight+10):0;},update,close,onStar(){close();}};
}
