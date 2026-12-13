import {GALACTIC} from './galactic-data.js';

const speed = Math.hypot(...GALACTIC.solarVelocityRenderLyYear);
const key = 'near100.tutorial.v1';
const steps = [
  ['Explore the neighbourhood', 'Drag to orbit the Sun. Scroll or pinch to zoom between the 100 stars on the map.'],
  ['Visit a star', 'Select a point or use Find a star. Open its system for a closer look, or choose Focus on star to track it through time.', '#catalog-toggle'],
  ['Travel through time', 'Drag the timeline in either direction. Relative to Sun holds the Sun still while nearby stars move. Try a date, then compare the same moment in Galactic motion.', '#time-range'],
  ['The Sun moves too', 'The grid is parallel to the Milky Way’s plane. The tilted rings follow the Sun’s ecliptic. Switch between frames to see how the perspective changes.', '.frame-switch'],
  ['Trace the Sun’s path', 'Drag through J2017.5. The gold trail shows the Sun’s projected motion at constant velocity. The fading line points toward the Galactic centre, independently of that motion.', '#time-range']
];

export function createTour({timeline,galacticView,ui,closeCard}) {
  const $ = id => document.getElementById(id);
  const panel = document.createElement('section');
  panel.hidden = true;
  panel.id = 'tour';
  panel.setAttribute('aria-labelledby','tour-title');
  panel.innerHTML = `
    <div class="tour-row"><div id="tour-progress" aria-hidden="true">${'<i></i>'.repeat(steps.length)}</div>
      <button id="tour-skip">Skip tutorial</button></div>
    <div id="tour-copy"><h2 id="tour-title" tabindex="-1"></h2><p></p></div>
    <div id="tour-reading" hidden></div>
    <div class="tour-row"><button id="tour-back">Back</button><button id="tour-next">Next</button></div>`;
  $('atlas').append(panel);
  const reading = $('tour-reading');
  let index = -1, saved, highlight;

  function update(years) {
    if (index < 3) return;
    const text = galacticView.mode === 'galactic'
      ? `Solar displacement  ·  ${(Math.abs(years)*speed).toFixed(2)} ly`
      : 'Sun fixed · Select Galactic motion';
    if (reading.textContent !== text) reading.textContent = text;
  }

  function demoTime(years,frame) {
    closeCard(frame === 'solar');
    ui.showTime();
    if ($('plane').getAttribute('aria-pressed') === 'false') $('plane').click();
    galacticView.setMode(frame);
    timeline.set(years);
  }

  function show(next) {
    const previous = index;
    index = next;
    if (index === 2) {
      demoTime(previous === 3 ? timeline.years : 10000,'solar');
    } else if (index >= 3) {
      demoTime(timeline.years,'galactic');
    } else if (previous === 2) {
      restore();
    }
    const [title,copy,target] = steps[index];
    panel.dataset.step = index;
    $('tour-title').textContent = title;
    $('tour-title').setAttribute('aria-label',`Step ${index+1} of ${steps.length}. ${title}`);
    $('tour-copy').querySelector('p').textContent = copy;
    reading.hidden = index < 3;
    $('tour-back').disabled = index === 0;
    $('tour-next').textContent = ['Next','Open Time','Compare frames','Next','Finish'][index];
    [...$('tour-progress').children].forEach((dot,i)=>dot.classList.toggle('current',i===index));
    highlight?.classList.remove('tour-highlight');
    highlight = target && document.querySelector(target);
    highlight?.classList.add('tour-highlight');
    $('tour-title').focus({preventScroll:true});
  }

  function restore() {
    ui.close();
    galacticView.setMode(saved.mode);
    timeline.set(saved.years);
    if ($('plane').getAttribute('aria-pressed') !== saved.plane) $('plane').click();
  }

  function finish() {
    const reset = index >= 2;
    index = -1;
    panel.hidden = true;
    highlight?.classList.remove('tour-highlight');
    if (reset) restore();
    try { localStorage.setItem(key,'done'); } catch {}
    $('space').focus({preventScroll:true});
  }

  function start() {
    saved = {years:timeline.years,mode:galacticView.mode,plane:$('plane').getAttribute('aria-pressed')};
    ui.close();
    if (!$('catalog-body').hidden) $('catalog-toggle').click();
    panel.hidden = false;
    show(0);
  }

  $('tour-next').onclick = () => index === steps.length-1 ? finish() : show(index+1);
  $('tour-back').onclick = () => show(index-1);
  $('tour-skip').onclick = finish;
  $('replay-tour').onclick = () => {
    $('method').close();
    if (index >= 0) finish();
    start();
  };
  document.addEventListener('keydown',event=>{
    if (index < 0 || event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    if (!$('catalog-body').hidden) return;
    event.stopPropagation();
    finish();
  },true);
  document.addEventListener('atlas-ready',()=>{
    try { if (location.hash !== '#tutorial' && localStorage.getItem(key)) return; } catch {}
    start();
  },{once:true});
  return {
    update,
    get topInset() {
      if (index < 0 || innerWidth > 900 || !panel.offsetHeight) return 0;
      return Math.max(0, panel.offsetTop + panel.offsetHeight - 90);
    }
  };
}
