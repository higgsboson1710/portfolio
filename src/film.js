import { PROFILE, PROJECTS } from './data.js';

const $ = selector => document.querySelector(selector);
const sections = [...document.querySelectorAll('section')];
const menu = $('dialog');
const previous = $('.arrows button');
const next = $('.arrows button:last-child');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
let active = -1;
const visited = new Set();
let visitTimer;
function discover() {
  visited.add(sections[active].id);
  for (const a of document.querySelectorAll('nav a,dialog[aria-label="Chapter menu"] div a')) {
    a.classList.toggle('visited', visited.has(a.hash.slice(1)));
  }
  const complete = visited.size === sections.length;
  $('#bonus').textContent = !scene || paused ? '' : complete
    ? '✧ All chapters explored · Meteor shower unlocked'
    : 'Explore all six chapters for a meteor shower · ' + visited.size + '/6';
  scene?.celebrate(complete);
}
let scene;

for (const section of sections) {
  const link = document.createElement('a');
  link.href = '#' + section.id;
  link.textContent = section.dataset.title;
  link.setAttribute('aria-label', link.textContent);
  $('nav').append(link);
  menu.querySelector('div').append(link.cloneNode(true));
}

for (const p of PROJECTS.slice(0, 3)) {
  const item = document.createElement('details');
  item.name = 'project';
  item.innerHTML = `<summary>${p.title}</summary>
    ${p.bullets.map(line => '<p>' + line + '</p>').join('')}
    <div class="links"><span>${p.tech}</span><a href="${PROFILE.github}/${p.repo}" target="_blank" rel="noopener">GitHub ↗</a></div>`;
  $('#projects').append(item);
}
$('details').open = true;

function update() {
  const positions = sections.map(el => el.getBoundingClientRect().top);
  const index = Math.max(0, positions.findLastIndex(y => y <= innerHeight * .5));
  const last = sections.length - 1;
  scene?.move(index);
  if (active === index) return;
  active = index;
  clearTimeout(visitTimer);
  // Skip chapters passed briefly during a direct jump.
  visitTimer = setTimeout(discover, 400);
  previous.disabled = index === 0;
  next.textContent = index === last ? '↑' : '→';
  next.setAttribute('aria-label', index === last ? 'Back to launch' : 'Next chapter');
  $('#world').textContent = sections[index].dataset.world;
  $('#inspect').setAttribute('aria-label', 'Explore ' + sections[index].dataset.world + ' in 3D');
  $('.counter').textContent = '0' + index + ' / 0' + last;
  for (const a of document.querySelectorAll('nav a,dialog[aria-label="Chapter menu"] div a')) {
    if (a.hash === '#' + sections[index].id) a.setAttribute('aria-current', 'step');
    else a.removeAttribute('aria-current');
  }
}

function go(delta) {
  const target = sections[Math.max(0, active + delta) % sections.length];
  target.scrollIntoView({behavior: paused ? 'instant' : 'smooth'});
}
previous.onclick = () => go(-1);
next.onclick = () => go(1);
$('#menu').onclick = () => menu.showModal();
menu.onclick = e => {
  if (e.target.closest('a,button[aria-label="Close menu"]')) menu.close();
};
document.addEventListener('keydown', e => {
  if ($('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});
function syncMotion() {
  $('#pause').textContent = paused ? 'Resume motion' : 'Pause motion';
  $('#pause').setAttribute('aria-pressed', String(paused));
  document.documentElement.style.scrollBehavior = paused ? 'auto' : 'smooth';
  scene?.pause(paused);
  update();
  if (scene) discover();
}
$('#pause').onclick = () => { paused = !paused; syncMotion(); };
motion.onchange = () => { paused = motion.matches; syncMotion(); };
syncMotion();
addEventListener('scroll', update, {passive:true});
new ResizeObserver(update).observe($('main'));

let audio;
$('#sound').onclick = async function () {
  if (!audio) {
    audio = new AudioContext();
    const gain = audio.createGain();
    gain.gain.value = .022;
    gain.connect(audio.destination);
    for (const frequency of [73.42, 110, 146.83, 147.03, 220.1, 293.66]) {
      const tone = audio.createOscillator();
      tone.frequency.value = frequency;
      tone.connect(gain);
      tone.start();
    }
  }
  if (this.getAttribute('aria-pressed') === 'true') await audio.suspend();
  else await audio.resume();
  const on = audio.state === 'running';
  this.setAttribute('aria-pressed', String(on));
  this.querySelector('span').textContent = on ? 'Sound on' : 'Sound off';
};

import('./cosmos.js').then(({ createScene }) => {
  scene = createScene($('#space'));
  $('#inspect').hidden = false;
  syncMotion();
}).catch(error => console.warn('Using static sky', error));
const cv = $('#cv');
$('.resume').onclick = () => {
  cv.querySelector('article').innerHTML = `
    <h2>${PROFILE.name}</h2>
    <p>${PROFILE.email} · github.com/higgsboson1710</p>
    <h3>Education</h3>
    <p>Birla Institute of Technology, Mesra · B.Tech CSE · 2024–2028 · 8.94 CGPA</p>
    <h3>Technical skills</h3>
    <p>Python, C++, C, LangGraph, TensorFlow, scikit-learn, Hugging Face, FastAPI, PostgreSQL, Redis, Docker, GitHub Actions</p>
    <h3>Selected projects</h3>
    ${PROJECTS.slice(0,3).map(p => `<h4><a href="${PROFILE.github}/${p.repo}">${p.title}</a> · ${p.tech}</h4><p>${p.bullets.join(' ')}</p>`).join('')}
    <h3>Open source</h3>
    <p>inclusionAI / cuLA · Co-authored 10 merged commits moving Lightning Attention to BHVK layout with cooperative loads and a shared memory transpose buffer.</p>
    <h3>Achievements</h3>
    <p>Amazon ML Summer School 2026 · Selected among 3,000 scholars from 134,000+ applicants.</p>
    <p>Goldman Sachs India Hackathon · 769 / 16,000+ &nbsp; · &nbsp; INSOMNIA, IIT Roorkee · 291 / 985 teams</p>
    <p>1,000+ problems solved · LeetCode Knight (1850+) · Codeforces Specialist · CodeChef 3-star</p>`;
  cv.showModal();
  cv.scrollTop = 0;
};
cv.querySelector('button').onclick = () => cv.close();
$('#print').onclick = () => window.print();

// Use the same canvas in the viewer so the active world keeps its orientation.
const viewer = $('#viewer');
const stage = viewer.querySelector('.stage');
const kinds = ['Ringed gas giant', 'Ocean planet', 'Volcanic planet', 'Black hole', 'Solar corona', 'Ice giant'];
const pointers = new Map();
const zoom = factor => scene.zoom(factor);
$('#inspect').onclick = () => {
  $('#objectName').textContent = sections[active].dataset.world;
  $('#kind').textContent = kinds[active];
  viewer.showModal();
  scene.focus(true);
  stage.focus({preventScroll:true});
};
viewer.querySelector('button').onclick = () => viewer.close();
viewer.onclose = () => {pointers.clear(); scene.focus(false);};
const [minus, reset, plus] = viewer.querySelectorAll('.lens button');
minus.onclick = () => zoom(1/1.25);
plus.onclick = () => zoom(1.25);
reset.onclick = () => scene.reset();

viewer.onkeydown = e => {
  const keys = {ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]};
  if (Object.hasOwn(keys,e.key)) {
    e.preventDefault();
    scene.rotate(...keys[e.key]);
  }
  if (!e.ctrlKey && !e.metaKey && ['+','=','-'].includes(e.key)) zoom(e.key==='-' ? .9 : 1.1);
};
stage.addEventListener('wheel', e => {
  if (e.ctrlKey) return;
  e.preventDefault();
  zoom(Math.exp(-Math.max(-200,Math.min(200,e.deltaY))*.0015));
},{passive:false});
stage.onpointerdown = e => {
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
};
stage.onlostpointercapture = e => pointers.delete(e.pointerId);
stage.onpointermove = e => {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const other = [...pointers.values()].find(point => point !== prev);
  if (other) {
    const distance = (x,y) => Math.max(5,Math.hypot(x-other[0],y-other[1]));
    zoom(distance(e.clientX,e.clientY)/distance(...prev));
  } else scene.rotate((e.clientX-prev[0])*.008,(e.clientY-prev[1])*.008);
  pointers.set(e.pointerId,[e.clientX,e.clientY]);
};
