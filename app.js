{
'use strict';

/* ---------- Hilfsfunktionen ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = n => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Farben */
const hex2rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6; }
  return [h, s, l];
}
function hsl2rgb(h, s, l) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const t = x => { if (x < 0) x += 1; if (x > 1) x -= 1; return x < 1 / 6 ? p + (q - p) * 6 * x : x < .5 ? q : x < 2 / 3 ? p + (q - p) * (2 / 3 - x) * 6 : p; };
  return [t(h + 1 / 3) * 255, t(h) * 255, t(h - 1 / 3) * 255];
}
const KEY = 'klassenbildschirm.v1';
const isFile = location.protocol === 'file:';

const P = {
  todo: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.5 1.5 2.5-3M3.5 12l1.5 1.5 2.5-3M3.5 18l1.5 1.5 2.5-3"/>',
  timer: '<path d="M6 2h12M6 22h12"/><path d="M7 2v3c0 3.5 5 4.5 5 7s-5 3.5-5 7v3M17 2v3c0 3.5-5 4.5-5 7s5 3.5 5 7v3"/>',
  stopwatch: '<circle cx="12" cy="14" r="8"/><path d="M12 14v-4M10 2h4M12 2v4M19 7l1.5-1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  name: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  groups: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>',
  ampel: '<rect x="7" y="2" width="10" height="20" rx="3"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
  laut: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
  symbol: '<path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-2a2 2 0 0 0-4 0"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/>',
  text: '<path d="M5 7V4h14v3M12 4v16M9 20h6"/>',
  draw: '<path d="M15 4l5 5L9 20H4v-5z"/><path d="m13 6 5 5"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21h.01M17 21h4v-4"/>',
  bg: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  yt: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
  classes: '<path d="M4 19V5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2zM4 19a2 2 0 0 1 2-2h13M9 8h6"/>',
  full: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  unfull: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
  hide: '<path d="m6 9 6 6 6-6"/>',
  show: '<path d="m6 15 6-6 6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  pen: '<path d="M15 4l5 5L9 20H4v-5z"/>',
  play: '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor" stroke-width="1.5"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/>',
  swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  eraser: '<path d="M8 20 3.5 15.5a2 2 0 0 1 0-2.8L13 3.2a2 2 0 0 1 2.8 0l5 5a2 2 0 0 1 0 2.8L11 20z"/><path d="M8 20h12M9 9.5l6.5 6.5"/>',
  color: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  grid: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h3M13.5 14h3M7.5 17.5h3"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.5h6V4M9 10h6M9 14h6M9 18h3"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.7-1 1.3-2-.5-1.1.3-2.3 1.5-2.3H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>',
  wand: '<path d="M4 20 14 10"/><path d="m16 3 1 2.5L19.5 6.5 17 7.5 16 10l-1-2.5L12.5 6.5 15 5.5z"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

function editable(el) {
  try { el.contentEditable = 'plaintext-only'; } catch (e) { /* älterer Browser */ }
  if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
  el.spellcheck = false;
}
document.addEventListener('paste', e => {
  const t = e.target.closest && e.target.closest('[contenteditable="true"]');
  if (!t) return;
  e.preventDefault();
  document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
});

/* ---------- Ton ---------- */
let AC = null;
function audio() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    return AC;
  } catch (e) { return null; }
}
function gong() {
  const a = audio(); if (!a) return;
  const t0 = a.currentTime + .05;
  [[0, 784], [.5, 659], [1, 523]].forEach(([dt, f]) => {
    [[1, .32], [2.01, .07], [3.02, .03]].forEach(([m, v]) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(.0001, t0 + dt);
      g.gain.exponentialRampToValueAtTime(v, t0 + dt + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + dt + 2.2);
      o.connect(g).connect(a.destination);
      o.start(t0 + dt); o.stop(t0 + dt + 2.3);
    });
  });
}

/* ---------- Zeit ---------- */
const fmtT = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${pad(m)}:${pad(x)}`; };
function parseT(str) {
  str = String(str).trim().replace(',', '.');
  if (!str) return null;
  if (/^\d+(\.\d+)?$/.test(str)) return Math.round(parseFloat(str) * 60);
  const p = str.split(':').map(x => x.trim());
  if (p.length > 3 || p.some(x => !/^\d+$/.test(x))) return null;
  const n = p.map(Number);
  return p.length === 2 ? n[0] * 60 + n[1] : n[0] * 3600 + n[1] * 60 + n[2];
}
/* Große Ziffern füllen ihr Feld, ohne Balken und Knöpfe zu überdecken */
function fitBox(o, el, chars) {
  const fit = () => { if (!el.clientHeight) return; const n = Math.max(5, chars()); el.style.fontSize = Math.max(16, Math.min(el.clientHeight * .86, el.clientWidth * 1.45 / n)) + 'px'; };
  const ro = new ResizeObserver(fit); ro.observe(el); o.cleanups.push(() => ro.disconnect());
  return fit;
}
const ticks = new Set();
setInterval(() => ticks.forEach(f => { try { f(); } catch (e) { console.error(e); } }), 100);

/* ---------- Arbeitssymbole ---------- */
const person = (cx, s = 1, base = 80) => `<circle cx="${cx}" cy="${base - 40 * s}" r="${10 * s}"/><path d="M${cx - 17 * s} ${base}v${-8 * s}a${17 * s} ${17 * s} 0 0 1 ${34 * s} 0v${8 * s}z"/>`;
const SYM = [
  { k: 'einzel', l: 'Einzelarbeit', c: '#2952ff', g: person(50, 1.1, 82) },
  { k: 'partner', l: 'Partnerarbeit', c: '#12a150', g: person(33, .95, 80) + person(67, .95, 80) },
  { k: 'gruppe', l: 'Gruppenarbeit', c: '#f08c00', g: `<g opacity=".7">${person(50, .8, 70)}</g>` + person(28, .85, 82) + person(72, .85, 82) },
  { k: 'still', l: 'Leise arbeiten', c: '#f0433a', g: '<path d="M20 40h12l16-14v48L32 60H20z"/><path d="M60 38l20 24M80 38 60 62" stroke="#fff" stroke-width="7" stroke-linecap="round"/>' },
  { k: 'fluestern', l: 'Flüstern', c: '#0ea5b7', g: '<path d="M24 40h12l16-14v48L36 60H24z"/><path d="M62 41a12 12 0 0 1 0 18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' },
  { k: 'melden', l: 'Melden', c: '#e0316f', g: person(44, 1, 82) + '<path d="M57 58 64 27" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="65" cy="22" r="6.5"/>' },
  { k: 'augen', l: 'Augen nach vorne', c: '#344054', g: '<path d="M12 50q38-36 76 0q-38 36-76 0z"/><circle cx="50" cy="50" r="13" fill="#344054"/><circle cx="50" cy="50" r="5"/>' },
  { k: 'pause', l: 'Pause', c: '#667085', g: '<rect x="33" y="30" width="12" height="40" rx="4"/><rect x="55" y="30" width="12" height="40" rx="4"/>' }
];
const symSvg = s => `<svg viewBox="0 0 100 100" fill="#fff" aria-hidden="true"><rect width="100" height="100" rx="28" fill="${s.c}"/>${s.g}</svg>`;

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const GC = ['#2952ff', '#f0433a', '#12a150', '#f08c00', '#0ea5b7', '#e0316f', '#7048e8', '#8a6d3b', '#4c6ef5', '#344054'];
const NOTE = { kachel: null, gelb: '#fff3b0', weiss: '#ffffff', blau: '#dde7ff', rosa: '#ffe0e8', gruen: '#d6f5e7' };
const NOTEN = { kachel: 'wie die anderen Kacheln', gelb: 'Gelb', weiss: 'Weiß', blau: 'Blau', rosa: 'Rosa', gruen: 'Grün' };

/* ---------- Uhr-Designs ---------- */
const CLOCKS = [['auto', 'Auto', ''], ['digital', 'Digital', 'Ziffern mit Sekunden'], ['flip', 'Klappzahlen', 'wie eine Anzeigetafel'], ['ring', 'Ring', 'Sekunden als Kreis'], ['analog', 'Zeiger klassisch', 'mit Zahlen 1 bis 12'], ['minimal', 'Zeiger modern', 'schlicht, ohne Zahlen'], ['wort', 'In Worten', '„Viertel nach zehn“']];
const CLN = Object.fromEntries(CLOCKS.map(([k, l]) => [k, l]));
const SQUARE = ['ring', 'analog', 'minimal'];
const DAYF = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const DAYS = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
const xy = (r, a) => [(100 + r * Math.sin(a)).toFixed(2), (100 - r * Math.cos(a)).toFixed(2)];
function wortZeit(h, m) {
  const Z = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
  let q = Math.round(m / 5) * 5, hh = h % 12;
  if (q === 60) { q = 0; hh = (hh + 1) % 12; }
  const c = Z[hh], n = Z[(hh + 1) % 12];
  const t = { 0: hh === 1 ? 'ein Uhr' : `${c} Uhr`, 5: `fünf nach ${c}`, 10: `zehn nach ${c}`, 15: `Viertel nach ${c}`, 20: `zwanzig nach ${c}`, 25: `fünf vor halb ${n}`, 30: `halb ${n}`, 35: `fünf nach halb ${n}`, 40: `zwanzig vor ${n}`, 45: `Viertel vor ${n}`, 50: `zehn vor ${n}`, 55: `fünf vor ${n}` }[q];
  return `Es ist <span>${t}</span>.`;
}
function analogMount(o, numbers) {
  let t = '', n = '';
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0; if (!numbers && !big) continue;
    const a = i * Math.PI / 30, q = i % 15 === 0;
    const [x1, y1] = xy(numbers ? (big ? 82 : 88) : (q ? 72 : 79), a), [x2, y2] = xy(numbers ? 93 : 90, a);
    t += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${numbers ? (big ? 3.5 : 1.4) : (q ? 7 : 4.5)}"/>`;
  }
  if (numbers) for (let h = 1; h <= 12; h++) { const [x, y] = xy(69, h * Math.PI / 6); n += `<text x="${x}" y="${y}">${h}</text>`; }
  o.body.innerHTML = `<div class="ck2"><svg class="ana${numbers ? '' : ' mn'}" viewBox="0 0 200 200" role="img" aria-label="Zeigeruhr"><circle cx="100" cy="100" r="97" class="af"/><g class="at">${t}</g><g class="an">${n}</g><line class="hh" x1="100" y1="112" x2="100" y2="${numbers ? 54 : 50}"/><line class="mh" x1="100" y1="116" x2="100" y2="${numbers ? 24 : 20}"/><line class="sh" x1="100" y1="124" x2="100" y2="18"/><circle cx="100" cy="100" r="5.5" class="ac"/></svg><div class="ckd"></div></div>`;
  const hh = $('.hh', o.body), mh = $('.mh', o.body), sh = $('.sh', o.body), dd = $('.ckd', o.body);
  let last = -1;
  o.tick(() => {
    const now = new Date(), s = now.getSeconds(), m = now.getMinutes(), h = now.getHours() % 12;
    sh.setAttribute('transform', `rotate(${((numbers ? s : s + now.getMilliseconds() / 1000) * 6).toFixed(2)} 100 100)`);
    if (s === last) return; last = s;
    hh.setAttribute('transform', `rotate(${(h + m / 60) * 30} 100 100)`);
    mh.setAttribute('transform', `rotate(${(m + s / 60) * 6} 100 100)`);
    dd.textContent = DAYF.format(now);
  });
}
const CLOCK_R = {
  digital(o) {
    o.body.innerHTML = '<div class="ck2"><div class="ckt" role="timer"></div><div class="ckd"></div></div>';
    const tt = $('.ckt', o.body), dd = $('.ckd', o.body); let last = -1;
    o.tick(() => {
      const now = new Date(), s = now.getSeconds(); if (s === last) return; last = s;
      tt.innerHTML = `${pad(now.getHours())}:${pad(now.getMinutes())}<small>:${pad(s)}</small>`;
      dd.textContent = DAYF.format(now);
    });
  },
  flip(o) {
    o.body.innerHTML = '<div class="ck2"><div class="flp" role="timer"><b><i></i><i></i></b><em>:</em><b><i></i><i></i></b></div><div class="ckd"></div></div>';
    const cells = $$('.flp i', o.body), dd = $('.ckd', o.body); let last = '';
    o.tick(() => {
      const now = new Date(), v = pad(now.getHours()) + pad(now.getMinutes()); if (v === last) return;
      [...v].forEach((ch, i) => {
        if (cells[i].textContent === ch) return;
        cells[i].textContent = ch;
        if (last && !reduced) { cells[i].classList.remove('go'); void cells[i].offsetWidth; cells[i].classList.add('go'); }
      });
      last = v; dd.textContent = DAYF.format(now);
    });
  },
  ring(o) {
    const C = 2 * Math.PI * 88;
    o.body.innerHTML = `<div class="ck2"><svg class="ana rg2" viewBox="0 0 200 200" role="timer"><circle cx="100" cy="100" r="88" class="trk"/><circle cx="100" cy="100" r="88" class="prg" stroke-dasharray="${C.toFixed(1)}"/><text x="100" y="116" class="rt"></text><text x="100" y="142" class="rd"></text></svg></div>`;
    const prg = $('.prg', o.body), rt = $('.rt', o.body), rd = $('.rd', o.body); let last = '';
    o.tick(() => {
      const now = new Date(), f = (now.getSeconds() + now.getMilliseconds() / 1000) / 60;
      prg.setAttribute('stroke-dashoffset', (C * (1 - f)).toFixed(1));
      const v = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      if (v !== last) { last = v; rt.textContent = v; rd.textContent = DAYS.format(now); }
    });
  },
  analog(o) { analogMount(o, true); },
  minimal(o) { analogMount(o, false); },
  wort(o) {
    o.body.innerHTML = '<div class="wo"><div class="wot" aria-live="polite"></div><div class="wos"></div></div>';
    const t = $('.wot', o.body), s = $('.wos', o.body); let last = '';
    o.tick(() => {
      const now = new Date(), v = `${now.getHours()}:${now.getMinutes()}`; if (v === last) return; last = v;
      t.innerHTML = wortZeit(now.getHours(), now.getMinutes());
      s.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())} Uhr`;
    });
  }
};
function autoClock() {
  if (S.bg.kind === 'color') return ({ lagune: 'ring', ozean: 'ring', beere: 'ring', graphit: 'flip', tafel: 'analog', polar: 'minimal', papier: 'minimal', pfirsich: 'digital', sonne: 'digital' })[S.bg.color] || 'digital';
  return 'ring';
}

/* ---------- QR-Bibliothek (liegt in lib/) ---------- */
let qrP = null;
const loadQR = () => qrP || (qrP = new Promise((res, rej) => {
  if (window.qrcode) return res(window.qrcode);
  const s = document.createElement('script');
  s.src = 'lib/qrcode.js';
  s.onload = () => window.qrcode ? res(window.qrcode) : rej(new Error('qr'));
  s.onerror = () => { qrP = null; rej(new Error('qr')); };
  document.head.append(s);
}));

/* ---------- Werkzeuge ---------- */
const CAT = { BLUE: '#2952ff', ORANGE: '#f08c00', VIOLET: '#7048e8', PINK: '#e0316f' };
const DOCK = ['todo', 'plan', 'timer', 'stopwatch', 'clock', 'name', 'groups', 'dice', 'ampel', 'laut', 'symbol', 'text', 'draw', 'qr'];
const T = {
  todo: {
    title: 'Aufgaben', dock: 'Aufgaben', c: CAT.BLUE, w: 440, h: 420, min: [240, 200],
    init: () => ({ title: 'Aufgaben', items: [], input: true }),
    mount(o) {
      const d = o.w.d;
      const pb = o.act('pen', 'Eingabezeile ein- oder ausblenden', () => { d.input = !d.input; save(); form.hidden = !d.input; pb.classList.toggle('on', d.input); if (d.input) inp.focus(); });
      pb.classList.toggle('on', d.input);
      o.body.innerHTML = `<div class="td"><h3 class="tdh"></h3><ol class="tdl"></ol>
        <form class="tda"${d.input ? '' : ' hidden'}><input class="in" id="ti-${o.w.id}" placeholder="Neue Aufgabe eintippen …" aria-label="Neue Aufgabe" autocomplete="off"><button class="btn sq" aria-label="Aufgabe hinzufügen">${ic('plus')}</button></form>
        <div class="tdf"><span class="tdp"></span><button class="lnk" type="button" data-a="clean">Erledigte entfernen</button></div></div>`;
      const h = $('.tdh', o.body), list = $('.tdl', o.body), form = $('.tda', o.body), inp = $('input', form), prog = $('.tdp', o.body), clean = $('[data-a=clean]', o.body);
      editable(h); h.textContent = d.title;
      h.addEventListener('input', () => { d.title = h.textContent; save(); });
      h.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); h.blur(); } });
      const draw = () => {
        list.innerHTML = d.items.map((it, i) => `<li class="${it.done ? 'done' : ''}" data-i="${i}"><button class="chk" type="button" data-a="tog" aria-label="${it.done ? 'Wieder offen' : 'Erledigt'}"><span>${i + 1}</span>${ic('check')}</button><span class="tdt"></span><span class="tdo"><button class="mb" type="button" data-a="up" aria-label="Nach oben">${ic('up')}</button><button class="mb" type="button" data-a="down" aria-label="Nach unten">${ic('down')}</button><button class="mb" type="button" data-a="del" aria-label="Löschen">${ic('trash')}</button></span></li>`).join('')
          || '<li class="tde">Noch keine Aufgaben. Schreib unten die erste hinein.</li>';
        $$('.tdt', list).forEach((s, i) => { editable(s); s.textContent = d.items[i].t; });
        const n = d.items.filter(i => i.done).length;
        prog.textContent = d.items.length ? `${n} von ${d.items.length} erledigt` : '';
        clean.hidden = !n;
      };
      list.addEventListener('click', e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        const i = +b.closest('li').dataset.i, a = b.dataset.a, it = d.items;
        if (a === 'tog') it[i].done = !it[i].done;
        if (a === 'del') it.splice(i, 1);
        if (a === 'up' && i > 0) [it[i - 1], it[i]] = [it[i], it[i - 1]];
        if (a === 'down' && i < it.length - 1) [it[i + 1], it[i]] = [it[i], it[i + 1]];
        save(); draw();
      });
      list.addEventListener('input', e => { const s = e.target.closest('.tdt'); if (s) { d.items[+s.closest('li').dataset.i].t = s.textContent; save(); } });
      list.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.tdt')) { e.preventDefault(); e.target.blur(); } });
      list.addEventListener('focusout', e => { const s = e.target.closest('.tdt'); if (s && !s.textContent.trim()) { d.items.splice(+s.closest('li').dataset.i, 1); save(); draw(); } });
      form.addEventListener('submit', e => {
        e.preventDefault();
        const t = inp.value.trim(); if (!t) return;
        d.items.push({ t, done: false }); inp.value = ''; save(); draw();
        list.lastElementChild && list.lastElementChild.scrollIntoView({ block: 'nearest' });
      });
      clean.onclick = () => { d.items = d.items.filter(i => !i.done); save(); draw(); };
      draw();
    }
  },

  timer: {
    title: 'Timer', dock: 'Timer', c: CAT.ORANGE, w: 360, h: 340, min: [220, 160],
    init: () => ({ dur: 300, left: 300, run: false, end: 0, sound: true }),
    mount(o) {
      const d = o.w.d;
      const sb = o.act(d.sound ? 'sound' : 'mute', 'Gong am Ende ein- oder ausschalten', () => { d.sound = !d.sound; save(); sb.innerHTML = ic(d.sound ? 'sound' : 'mute'); toast(d.sound ? 'Gong am Ende ist an.' : 'Gong am Ende ist aus.'); });
      o.body.innerHTML = `<div class="tm"><button class="tmd" type="button" title="Klicken, um die Zeit einzutippen"></button><div class="bar"><i></i></div>
        <div class="row"><button class="btn" type="button" data-a="go"></button><button class="btn g sq" type="button" data-a="reset" aria-label="Zurücksetzen" title="Zurücksetzen">${ic('reset')}</button><button class="btn g" type="button" data-a="m" title="Eine Minute weniger">−1</button><button class="btn g" type="button" data-a="p" title="Eine Minute mehr">+1</button></div>
        <div class="row tmp">${[1, 2, 3, 5, 10, 15, 20].map(m => `<button class="chip" type="button" data-m="${m}">${m} min</button>`).join('')}</div></div>`;
      const disp = $('.tmd', o.body), bar = $('.bar i', o.body), go = $('[data-a=go]', o.body);
      const fitD = fitBox(o, disp, () => disp.textContent.length);
      let lbl = '';
      const rem = () => d.run ? Math.max(0, (d.end - Date.now()) / 1000) : d.left;
      const upd = () => {
        if (d.run && Date.now() >= d.end) {
          d.run = false; d.left = 0; save();
          if (d.sound) gong();
          o.el.classList.add('alarm'); setTimeout(() => o.el.classList.remove('alarm'), 6000);
        }
        const r = rem(), txt = fmtT(Math.ceil(r - 0.001));
        if (disp.textContent !== txt) { disp.textContent = txt; fitD(); }
        disp.classList.toggle('end', !d.run && d.left === 0 && d.dur > 0);
        disp.classList.toggle('low', d.run && r <= Math.min(60, d.dur * .1));
        bar.style.width = (d.dur ? r / d.dur * 100 : 0) + '%';
        const l = d.run ? 'pause' : d.left > 0 && d.left < d.dur ? 'weiter' : 'start';
        if (l !== lbl) { lbl = l; go.innerHTML = d.run ? ic('pause') + 'Pause' : ic('play') + (l === 'weiter' ? 'Weiter' : 'Start'); }
      };
      const stopAlarm = () => o.el.classList.remove('alarm');
      o.body.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b === disp) return;
        stopAlarm();
        const a = b.dataset.a, m = +b.dataset.m;
        if (a === 'go') {
          if (d.run) { d.left = rem(); d.run = false; }
          else { if (d.left <= 0) d.left = d.dur; if (d.left <= 0) return; audio(); d.end = Date.now() + d.left * 1000; d.run = true; }
        }
        if (a === 'reset') { d.run = false; d.left = d.dur; }
        if (a === 'm' || a === 'p') {
          const dx = a === 'p' ? 60 : -60;
          if (d.run) { d.end = Math.max(Date.now() + 1000, d.end + dx * 1000); d.dur = Math.max(d.dur + dx, rem()); }
          else { d.left = clamp(Math.round(d.left) + dx, 0, 359999); d.dur = d.left; }
        }
        if (m) { d.run = false; d.dur = d.left = m * 60; }
        save(); upd();
      });
      disp.addEventListener('click', () => {
        if (d.run) return;
        stopAlarm();
        const inp = document.createElement('input');
        inp.className = 'tmi'; inp.value = fmtT(d.left || d.dur); inp.setAttribute('aria-label', 'Zeit, z. B. 5 oder 2:30');
        disp.hidden = true; disp.after(inp); inp.focus(); inp.select();
        let done = false;
        const fin = ok => {
          if (done) return; done = true;
          const s = ok ? parseT(inp.value) : null;
          if (ok && s === null) toast('Bitte so eingeben: 5 (Minuten), 2:30 oder 1:00:00.');
          if (s !== null && s > 0) { d.dur = d.left = Math.min(s, 359999); save(); }
          inp.remove(); disp.hidden = false; upd();
        };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); });
        inp.addEventListener('blur', () => fin(true));
      });
      o.tick(upd);
    }
  },

  stopwatch: {
    title: 'Stoppuhr', dock: 'Stoppuhr', c: CAT.ORANGE, w: 340, h: 220, min: [220, 150],
    init: () => ({ run: false, start: 0, acc: 0 }),
    mount(o) {
      const d = o.w.d;
      o.body.innerHTML = `<div class="tm sw"><div class="tmd" role="timer"></div><div class="row"><button class="btn" type="button" data-a="go"></button><button class="btn g" type="button" data-a="reset">${ic('reset')}Zurück</button></div></div>`;
      const disp = $('.tmd', o.body), go = $('[data-a=go]', o.body);
      let lbl = '', len = 6;
      const fitD = fitBox(o, disp, () => len);
      const el = () => d.acc + (d.run ? Date.now() - d.start : 0);
      const upd = () => {
        const ms = el(), s = Math.floor(ms / 1000), h = Math.floor(s / 3600);
        const main = h ? `${h}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
        const html = `<span>${main}<small>,${Math.floor(ms % 1000 / 100)}</small></span>`;
        if (disp.innerHTML !== html) { disp.innerHTML = html; if (main.length + 1 !== len) { len = main.length + 1; fitD(); } }
        const l = d.run ? 'stop' : 'start';
        if (l !== lbl) { lbl = l; go.innerHTML = d.run ? ic('pause') + 'Stopp' : ic('play') + 'Start'; }
      };
      o.body.addEventListener('click', e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        if (b.dataset.a === 'go') { if (d.run) { d.acc = el(); d.run = false; } else { d.start = Date.now(); d.run = true; } }
        else { d.run = false; d.acc = 0; }
        save(); upd();
      });
      o.tick(upd);
    }
  },

  clock: {
    title: 'Uhr', dock: 'Uhr', c: CAT.ORANGE, w: 330, h: 260, min: [200, 120],
    init: () => ({ design: 'auto', pick: false }),
    mount(o) {
      const d = o.w.d;
      if (!d.design) d.design = d.mode === 'analog' ? 'analog' : 'auto';
      const pb = o.act('sliders', 'Uhr-Design wählen', () => { d.pick = !d.pick; save(); o.re(); });
      pb.classList.toggle('on', !!d.pick);
      if (d.pick) {
        o.body.innerHTML = `<div class="cgrid">${CLOCKS.map(([k, l, s]) => `<button type="button" data-k="${k}" class="${k === d.design ? 'on' : ''}">${l}<small>${k === 'auto' ? 'passt gerade: ' + CLN[autoClock()] : s}</small></button>`).join('')}</div>`;
        o.body.addEventListener('click', e => {
          const b = e.target.closest('button[data-k]'); if (!b) return;
          d.design = b.dataset.k; d.pick = false;
          const des = d.design === 'auto' ? autoClock() : d.design;
          if (SQUARE.includes(des) && o.w.h < 300) { o.w.h = 320; o.w.w = Math.max(o.w.w, 300); fit(o.w); place(o); }
          save(); o.re();
        });
        return;
      }
      CLOCK_R[d.design === 'auto' || !CLOCK_R[d.design] ? autoClock() : d.design](o);
    }
  },

  name: {
    title: 'Zufallsname', dock: 'Zufall', c: CAT.VIOLET, w: 380, h: 300, min: [220, 160],
    init: () => ({ cls: S.classes[0] && S.classes[0].id, noRep: true, pool: null, cur: '' }),
    mount(o) {
      const d = o.w.d;
      o.act('classes', 'Klassenlisten bearbeiten', () => openClasses(d.cls));
      o.body.innerHTML = `<div class="nm"><div class="nmn" aria-live="polite"></div>
        <div class="row"><button class="btn" type="button" data-a="pick">${ic('shuffle')}Name ziehen</button></div>
        <div class="row nmo"><select class="in sel" id="ns-${o.w.id}" aria-label="Klasse">${classOpts(d.cls)}</select><label class="cb"><input type="checkbox" id="nr-${o.w.id}"${d.noRep ? ' checked' : ''}>Ohne Wiederholung</label></div>
        <div class="nms"></div></div>`;
      const out = $('.nmn', o.body), btn = $('[data-a=pick]', o.body), sel = $('select', o.body), cb = $('input[type=checkbox]', o.body), st = $('.nms', o.body);
      const names = () => (S.classes.find(c => c.id === d.cls) || S.classes[0] || { names: [] }).names;
      const left = () => { const all = names(); return (d.pool || all).filter(n => all.includes(n)); };
      const show = (txt, ph) => { out.textContent = txt; out.classList.toggle('ph', !!ph); };
      const status = () => {
        const all = names();
        if (!all.length) { st.innerHTML = '<button class="lnk" type="button" data-a="edit">Namen eintragen</button>'; return; }
        st.innerHTML = d.noRep ? `<span>Noch ${left().length} von ${all.length}</span><button class="lnk" type="button" data-a="new">Neue Runde</button>` : `<span>${all.length} Namen</span>`;
      };
      if (d.cur) show(d.cur); else show(names().length ? 'Wer ist dran?' : 'Noch keine Namen', true);
      status();
      let rolling = false;
      const pick = () => {
        const all = names();
        if (!all.length) { openClasses(d.cls); return; }
        let pool = d.noRep ? left() : all, again = false;
        if (!pool.length) { pool = [...all]; again = true; }
        const name = pool[rnd(pool.length)];
        if (d.noRep) { const i = pool.indexOf(name); d.pool = pool.filter((_, j) => j !== i); }
        d.cur = name; save();
        const finish = () => { rolling = false; out.classList.remove('rolling'); show(name); out.classList.remove('pop'); void out.offsetWidth; out.classList.add('pop'); status(); if (again) toast('Alle waren dran. Eine neue Runde beginnt.'); };
        if (reduced || all.length < 2) return finish();
        rolling = true; out.classList.add('rolling'); out.classList.remove('ph');
        let k = 0; const steps = 14;
        const step = () => {
          if (!out.isConnected) return;
          if (k++ >= steps) return finish();
          out.textContent = all[rnd(all.length)];
          setTimeout(step, 35 + k * k * .8);
        };
        step();
      };
      o.body.addEventListener('click', e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        if (b.dataset.a === 'pick' && !rolling) pick();
        if (b.dataset.a === 'new') { d.pool = null; d.cur = ''; save(); show('Wer ist dran?', true); status(); }
        if (b.dataset.a === 'edit') openClasses(d.cls);
      });
      sel.onchange = () => { d.cls = sel.value; d.pool = null; d.cur = ''; save(); o.re(); };
      cb.onchange = () => { d.noRep = cb.checked; d.pool = null; save(); status(); };
    }
  },

  groups: {
    title: 'Gruppen', dock: 'Gruppen', c: CAT.VIOLET, w: 560, h: 400, min: [300, 220],
    init: () => ({ cls: S.classes[0] && S.classes[0].id, by: 'size', n: 4, groups: [] }),
    mount(o) {
      const d = o.w.d;
      o.act('classes', 'Klassenlisten bearbeiten', () => openClasses(d.cls));
      o.body.innerHTML = `<div class="gr"><div class="row grc">
          <select class="in sel" id="gs-${o.w.id}" aria-label="Klasse">${classOpts(d.cls)}</select>
          <div class="seg" role="group" aria-label="Aufteilen nach"><button type="button" data-by="size">Pro Gruppe</button><button type="button" data-by="count">Anzahl Gruppen</button></div>
          <div class="stp"><button type="button" data-a="-" aria-label="Weniger">−</button><output></output><button type="button" data-a="+" aria-label="Mehr">+</button></div>
          <button class="btn" type="button" data-a="make">${ic('shuffle')}Bilden</button></div>
        <div class="grg" aria-live="polite"></div></div>`;
      const sel = $('select', o.body), outN = $('output', o.body), grid = $('.grg', o.body);
      const names = () => (S.classes.find(c => c.id === d.cls) || S.classes[0] || { names: [] }).names;
      const ui = () => {
        outN.textContent = d.n;
        $$('.seg button', o.body).forEach(b => b.classList.toggle('on', b.dataset.by === d.by));
      };
      const draw = () => {
        grid.innerHTML = d.groups.length
          ? d.groups.map((g, i) => `<div class="gc" style="--gc:${GC[i % GC.length]}"><h4>Gruppe ${i + 1}</h4><ul>${g.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>`).join('')
          : `<p class="gre">${names().length ? `${names().length} Namen in der Liste. Wähle oben die Größe und tippe auf „Bilden“.` : 'Diese Klasse hat noch keine Namen. Trag sie über das Buch-Symbol oben rechts ein.'}</p>`;
      };
      const make = () => {
        const all = shuffle(names()); if (!all.length) { openClasses(d.cls); return; }
        const k = d.by === 'count' ? Math.min(d.n, all.length) : Math.max(1, Math.ceil(all.length / d.n));
        const g = Array.from({ length: k }, () => []);
        all.forEach((n, i) => g[i % k].push(n));
        d.groups = g; save(); draw();
      };
      o.body.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.by) { d.by = b.dataset.by; save(); ui(); }
        if (b.dataset.a === '-') { d.n = Math.max(2, d.n - 1); save(); ui(); }
        if (b.dataset.a === '+') { d.n = Math.min(30, d.n + 1); save(); ui(); }
        if (b.dataset.a === 'make') make();
      });
      sel.onchange = () => { d.cls = sel.value; d.groups = []; save(); draw(); };
      ui(); draw();
    }
  },

  ampel: {
    title: 'Ampel', dock: 'Ampel', c: CAT.PINK, w: 170, h: 380, min: [130, 180],
    init: () => ({ on: 'green' }),
    mount(o) {
      const d = o.w.d;
      const L = [['red', 'Rot', '#ff3b30', '#4a2523'], ['yellow', 'Gelb', '#ffc400', '#4a3d1c'], ['green', 'Grün', '#2fd16f', '#1d3d2a']];
      o.body.innerHTML = `<div class="am"><div class="amh" role="group" aria-label="Ampel">${L.map(([k, l, c, off]) => `<button type="button" data-c="${k}" aria-label="${l}" style="--c:${c};--off:${off}"></button>`).join('')}</div></div>`;
      const upd = () => $$('.amh button', o.body).forEach(b => { b.classList.toggle('on', b.dataset.c === d.on); b.setAttribute('aria-pressed', b.dataset.c === d.on); });
      o.body.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; d.on = d.on === b.dataset.c ? null : b.dataset.c; save(); upd(); });
      upd();
    }
  },

  laut: {
    title: 'Lautstärke', dock: 'Lärm', c: CAT.PINK, w: 360, h: 360, min: [230, 200],
    init: () => ({ thr: 60, sens: 50, cnt: 0 }),
    mount(o) {
      const d = o.w.d;
      o.body.innerHTML = `<div class="ls"><div class="lsv"><svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="fc"/><circle cx="35" cy="40" r="5.5" class="fe"/><circle cx="65" cy="40" r="5.5" class="fe"/><path class="fm" d="M30 66Q50 66 70 66"/></svg>
          <div class="lsb" aria-hidden="true"><i></i><b></b></div></div>
        <p class="lst" aria-live="polite">Mikrofon ist aus.</p>
        <div class="row"><button class="btn" type="button" data-a="mic"></button><button class="chip" type="button" data-a="cnt" title="Zähler auf null setzen"></button></div>
        <div class="lso"><label class="rg" for="lt-${o.w.id}">Grenze<input type="range" id="lt-${o.w.id}" min="15" max="95" value="${d.thr}"></label><label class="rg" for="le-${o.w.id}">Empfindlichkeit<input type="range" id="le-${o.w.id}" min="0" max="100" value="${d.sens}"></label></div></div>`;
      const bar = $('.lsb i', o.body), thrB = $('.lsb b', o.body), txt = $('.lst', o.body), btn = $('[data-a=mic]', o.body), cnt = $('[data-a=cnt]', o.body), mouth = $('.fm', o.body);
      const [rT, rS] = $$('input[type=range]', o.body);
      let stream = null, raf = 0, lv = 0, over = 0, last = 0, busy = false, z = -1;
      const showThr = () => { thrB.style.bottom = d.thr + '%'; };
      const showCnt = () => { cnt.textContent = `Zu laut: ${d.cnt}×`; };
      const showBtn = () => { btn.innerHTML = stream ? ic('x') + 'Messung stoppen' : ic('laut') + 'Messung starten'; };
      const paint = v => {
        bar.style.height = v + '%';
        const k = 14 - 26 * clamp(v / d.thr, 0, 1);
        mouth.setAttribute('d', `M30 66Q50 ${(66 + k).toFixed(1)} 70 66`);
        const nz = v >= d.thr ? 2 : v >= d.thr * .7 ? 1 : 0;
        if (nz !== z) { z = nz; o.el.dataset.lv = z; txt.textContent = ['Schön leise, super!', 'Etwas leiser, bitte.', 'Zu laut!'][z]; }
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        if (stream) stream.getTracks().forEach(t => t.stop());
        stream = null; lv = 0; z = -1; delete o.el.dataset.lv;
        bar.style.height = '0%'; mouth.setAttribute('d', 'M30 66Q50 66 70 66'); txt.textContent = 'Mikrofon ist aus.'; showBtn();
      };
      const start = async () => {
        if (busy) return; busy = true;
        try {
          const ac = audio();
          if (!ac || !navigator.mediaDevices) throw new Error('nomic');
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          if (!o.el.isConnected) { stream.getTracks().forEach(t => t.stop()); return; }
          const an = ac.createAnalyser(); an.fftSize = 1024;
          ac.createMediaStreamSource(stream).connect(an);
          const buf = new Float32Array(an.fftSize);
          const loop = () => {
            an.getFloatTimeDomainData(buf);
            let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
            const db = 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-9);
            const v = clamp((db + 62 + (d.sens - 50) * .3) / 52 * 100, 0, 100);
            lv += (v - lv) * (v > lv ? .3 : .06);
            paint(lv);
            const now = performance.now();
            if (lv >= d.thr) { if (!over) over = now; if (now - over > 600 && now - last > 3000) { d.cnt++; last = now; showCnt(); save(); } }
            else over = 0;
            raf = requestAnimationFrame(loop);
          };
          loop(); showBtn();
        } catch (e) {
          stream = null;
          txt.textContent = isFile ? 'Kein Mikrofon: Öffne die Seite über ihre Webadresse.' : 'Kein Zugriff aufs Mikrofon. Bitte in der Adressleiste erlauben.';
        } finally { busy = false; }
      };
      btn.onclick = () => stream ? stop() : start();
      cnt.onclick = () => { d.cnt = 0; save(); showCnt(); };
      rT.oninput = () => { d.thr = +rT.value; showThr(); z = -1; save(); };
      rS.oninput = () => { d.sens = +rS.value; save(); };
      showThr(); showCnt(); showBtn();
      o.cleanups.push(stop);
    }
  },

  symbol: {
    title: 'Arbeitsform', dock: 'Symbole', c: CAT.PINK, w: 260, h: 300, min: [160, 170],
    init: () => ({ k: 'partner', pick: false }),
    mount(o) {
      const d = o.w.d;
      const pb = o.act('sliders', 'Symbol auswählen', () => { d.pick = !d.pick; save(); o.re(); });
      pb.classList.toggle('on', d.pick);
      const s = SYM.find(x => x.k === d.k) || SYM[0];
      if (d.pick) {
        o.body.innerHTML = `<div class="syg">${SYM.map(x => `<button type="button" data-k="${x.k}" class="${x.k === s.k ? 'on' : ''}">${symSvg(x)}${esc(x.l)}</button>`).join('')}</div>`;
        o.body.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; d.k = b.dataset.k; d.pick = false; save(); o.re(); });
      } else {
        o.body.innerHTML = `<button class="sy" type="button" title="Klicken, um das Symbol zu wechseln">${symSvg(s)}<span class="syl">${esc(s.l)}</span></button>`;
        $('.sy', o.body).onclick = () => { d.pick = true; save(); o.re(); };
      }
    }
  },

  dice: {
    title: 'Würfel', dock: 'Würfel', c: CAT.VIOLET, w: 360, h: 260, min: [220, 170],
    init: () => ({ n: 2, v: [3, 5] }),
    mount(o) {
      const d = o.w.d;
      o.body.innerHTML = `<div class="tm"><div class="dc2"></div><div class="row"><div class="stp"><button type="button" data-a="-" aria-label="Ein Würfel weniger">−</button><output></output><button type="button" data-a="+" aria-label="Ein Würfel mehr">+</button></div><button class="btn" type="button" data-a="roll">${ic('dice')}Würfeln</button><span class="dsum"></span></div></div>`;
      const box = $('.dc2', o.body), out = $('output', o.body), sum = $('.dsum', o.body);
      const face = v => Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[v].includes(i) ? 'p' : ''}"></i>`).join('');
      const draw = (roll) => {
        const n = d.n, cols = n <= 3 ? n : Math.ceil(n / 2), rows = n <= 3 ? 1 : 2;
        box.style.setProperty('--s', `min(${Math.floor(84 / cols) - 4}cqw, ${Math.floor(62 / rows) - (rows - 1) * 4}cqh)`);
        box.innerHTML = d.v.slice(0, n).map(v => `<div class="die${roll ? ' roll' : ''}" role="img" aria-label="${v}">${face(v)}</div>`).join('');
        out.textContent = n;
        sum.innerHTML = n > 1 ? `Summe <b>${d.v.slice(0, n).reduce((a, b) => a + b, 0)}</b>` : '';
      };
      let rolling = false;
      o.body.addEventListener('click', e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        const a = b.dataset.a;
        if (a === '-' || a === '+') {
          d.n = clamp(d.n + (a === '+' ? 1 : -1), 1, 6);
          while (d.v.length < d.n) d.v.push(1 + rnd(6));
          save(); draw(false);
        }
        if (a === 'roll' && !rolling) {
          d.v = Array.from({ length: d.n }, () => 1 + rnd(6)); save();
          if (reduced) return draw(true);
          rolling = true; draw(true);
          let k = 0;
          const spin = () => {
            const dies = $$('.die', box);
            if (k++ < 6) { dies.forEach(el => { el.innerHTML = face(1 + rnd(6)); }); setTimeout(spin, 70); }
            else { dies.forEach((el, i) => { el.innerHTML = face(d.v[i]); }); rolling = false; draw(false); }
          };
          spin();
        }
      });
      draw(false);
    }
  },

  text: {
    title: 'Notiz', dock: 'Text', c: CAT.BLUE, w: 360, h: 230, min: [180, 120],
    init: () => ({ t: '', c: 'gelb' }),
    mount(o) {
      const d = o.w.d, keys = Object.keys(NOTE);
      const paint = () => {
        const c = NOTE[d.c]; o.el.classList.toggle('lt', !!c);
        if (c) { o.el.style.setProperty('--tile-rgb', hex2rgb(c).join(' ')); o.el.style.setProperty('--ink-rgb', '16 24 40'); }
        else { o.el.style.removeProperty('--tile-rgb'); o.el.style.removeProperty('--ink-rgb'); }
      };
      o.act('color', 'Farbe des Zettels wechseln', () => { d.c = keys[(keys.indexOf(d.c) + 1) % keys.length]; save(); paint(); toast('Zettel: ' + NOTEN[d.c]); });
      o.body.innerHTML = '<div class="txw"><div class="tx" aria-label="Notiztext"></div></div>';
      const box = $('.txw', o.body), tx = $('.tx', o.body);
      editable(tx); tx.textContent = d.t;
      const fitText = () => {
        const H = box.clientHeight, W = box.clientWidth; if (!H || !W) return;
        let lo = 14, hi = 150;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1; tx.style.fontSize = mid + 'px';
          if (tx.offsetHeight <= H && tx.scrollWidth <= W + 1) lo = mid; else hi = mid;
        }
        tx.style.fontSize = lo + 'px';
      };
      tx.addEventListener('input', () => { d.t = tx.innerText.replace(/\n$/, ''); if (!tx.textContent) tx.innerHTML = ''; save(); fitText(); });
      const ro = new ResizeObserver(fitText); ro.observe(box);
      o.cleanups.push(() => ro.disconnect(), () => { o.el.classList.remove('lt'); o.el.style.removeProperty('--tile-rgb'); o.el.style.removeProperty('--ink-rgb'); });
      paint();
      if (document.fonts) document.fonts.ready.then(fitText);
    }
  },

  draw: {
    title: 'Zeichnen', dock: 'Zeichnen', c: CAT.BLUE, w: 560, h: 420, min: [300, 240],
    init: () => ({ st: [], c: '#101828', s: 1, paper: 'kariert', er: false }),
    mount(o) {
      const d = o.w.d, COLS = ['#101828', '#2952ff', '#f0433a', '#12a150', '#f08c00'], SZ = [.005, .011, .024], PP = ['blanko', 'kariert', 'liniert'], PN = { blanko: 'Blanko', kariert: 'Kariert', liniert: 'Liniert' };
      o.act('grid', 'Papier wechseln: blanko, kariert, liniert', () => { d.paper = PP[(PP.indexOf(d.paper) + 1) % 3]; f.className = 'dwf ' + d.paper; save(); toast('Papier: ' + PN[d.paper]); });
      o.body.innerHTML = `<div class="dw"><div class="dwt">
          ${COLS.map(c => `<button type="button" class="pc" data-c="${c}" style="background:${c}" aria-label="Stiftfarbe"></button>`).join('')}
          ${SZ.map((s, i) => `<button type="button" class="ps" data-s="${i}" aria-label="Strichstärke ${i + 1}"><i style="width:${6 + i * 6}px;height:${6 + i * 6}px"></i></button>`).join('')}
          <button type="button" class="mb" data-a="er" aria-label="Radiergummi" title="Radiergummi">${ic('eraser')}</button>
          <span class="sp"></span>
          <button type="button" class="mb" data-a="undo" aria-label="Rückgängig" title="Rückgängig">${ic('undo')}</button>
          <button type="button" class="mb" data-a="clear" aria-label="Alles löschen" title="Alles löschen">${ic('trash')}</button>
        </div><div class="dwf ${d.paper}"><canvas></canvas></div></div>`;
      const f = $('.dwf', o.body), cv = $('canvas', o.body), ctx = cv.getContext('2d');
      let W = 0, H = 0, cur = null, cleared = null;
      const tools = () => {
        $$('.pc', o.body).forEach(b => b.classList.toggle('on', !d.er && b.dataset.c === d.c));
        $$('.ps', o.body).forEach(b => b.classList.toggle('on', +b.dataset.s === d.s));
        $('[data-a=er]', o.body).classList.toggle('on', d.er);
      };
      const stroke = s => {
        ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
        ctx.strokeStyle = ctx.fillStyle = s.c; ctx.lineWidth = s.w * W; ctx.lineCap = ctx.lineJoin = 'round';
        const p = s.p;
        ctx.beginPath();
        if (p.length === 1) { ctx.arc(p[0][0] * W, p[0][1] * W, s.w * W / 2, 0, 7); ctx.fill(); return; }
        ctx.moveTo(p[0][0] * W, p[0][1] * W);
        for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0] * W, p[i][1] * W, (p[i][0] + p[i + 1][0]) / 2 * W, (p[i][1] + p[i + 1][1]) / 2 * W);
        const l = p[p.length - 1]; ctx.lineTo(l[0] * W, l[1] * W); ctx.stroke();
      };
      const redraw = () => { ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H); d.st.forEach(stroke); ctx.globalCompositeOperation = 'source-over'; };
      const size = () => { W = f.clientWidth; H = f.clientHeight; const r = devicePixelRatio || 1; cv.width = Math.round(W * r); cv.height = Math.round(H * r); ctx.setTransform(r, 0, 0, r, 0, 0); redraw(); };
      const pos = e => { const r = f.getBoundingClientRect(); return [+((e.clientX - r.left) / W).toFixed(4), +((e.clientY - r.top) / W).toFixed(4)]; };
      f.addEventListener('pointerdown', e => {
        if (e.button > 0) return;
        f.setPointerCapture(e.pointerId);
        cur = { c: d.c, w: SZ[d.s] * (d.er ? 3 : 1), e: d.er, p: [pos(e)] };
        d.st.push(cur); stroke(cur); cleared = null;
      });
      f.addEventListener('pointermove', e => {
        if (!cur) return;
        const q = pos(e), l = cur.p[cur.p.length - 1];
        if (Math.hypot(q[0] - l[0], q[1] - l[1]) * W < 2) return;
        cur.p.push(q);
        ctx.globalCompositeOperation = cur.e ? 'destination-out' : 'source-over';
        ctx.strokeStyle = cur.c; ctx.lineWidth = cur.w * W; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(l[0] * W, l[1] * W); ctx.lineTo(q[0] * W, q[1] * W); ctx.stroke();
      });
      const end = () => { if (!cur) return; cur = null; redraw(); save(); };
      f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end);
      o.body.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || !b.closest('.dwt')) return;
        if (b.dataset.c) { d.c = b.dataset.c; d.er = false; }
        if (b.dataset.s) d.s = +b.dataset.s;
        const a = b.dataset.a;
        if (a === 'er') d.er = !d.er;
        if (a === 'undo') { if (d.st.length) d.st.pop(); else if (cleared) { d.st = cleared; cleared = null; } redraw(); }
        if (a === 'clear' && d.st.length) { cleared = d.st; d.st = []; redraw(); toast('Zeichnung gelöscht.', 'Rückgängig', () => { if (cleared) { d.st = cleared; cleared = null; redraw(); save(); } }); }
        save(); tools();
      });
      const ro = new ResizeObserver(size); ro.observe(f);
      o.cleanups.push(() => ro.disconnect());
      tools();
    }
  },

  plan: {
    title: 'Stundenplan', dock: 'Stundenplan', icon: 'cal', c: CAT.ORANGE, w: 620, h: 620, min: [320, 260],
    init: () => ({ view: 'day' }),
    mount(o) {
      const d = o.w.d;
      $('.wt', o.el).textContent = S.plan.title || 'Stundenplan';
      const vb = o.act(d.view === 'week' ? 'cal' : 'grid', d.view === 'week' ? 'Tagesansicht' : 'Wochenansicht', () => { d.view = d.view === 'week' ? 'day' : 'week'; save(); o.re(); });
      vb.classList.toggle('on', d.view === 'week');
      o.act('sliders', 'Stundenplan planen', () => openPlanner());
      if (d.view === 'week') return planWeek(o);
      planDay(o);
    }
  },

  qr: {
    title: 'QR-Code', dock: 'QR-Code', c: CAT.BLUE, w: 300, h: 360, min: [180, 200],
    init: () => ({ t: '', edit: true }),
    mount(o) {
      const d = o.w.d;
      const pb = o.act('pen', 'Link ändern', () => { d.edit = !d.edit; save(); form.hidden = !d.edit; pb.classList.toggle('on', d.edit); if (d.edit) inp.focus(); });
      pb.classList.toggle('on', d.edit);
      o.body.innerHTML = `<div class="qr"><div class="qrc"></div><div class="qrt"></div><form class="qrf"${d.edit ? '' : ' hidden'}><input class="in" id="qi-${o.w.id}" placeholder="Link oder Text" aria-label="Link oder Text für den QR-Code" autocomplete="off"><button class="btn" type="submit">OK</button></form></div>`;
      const box = $('.qrc', o.body), cap = $('.qrt', o.body), form = $('form', o.body), inp = $('input', form);
      inp.value = d.t;
      const draw = async () => {
        cap.textContent = d.t.replace(/^https?:\/\/(www\.)?/, '');
        if (!d.t) { box.innerHTML = '<p>Link eintragen, dann erscheint hier der Code zum Scannen.</p>'; return; }
        let qr;
        try { qr = await loadQR(); } catch (e) { box.innerHTML = '<p>Die Datei lib/qrcode.js fehlt.</p>'; return; }
        try {
          qr.stringToBytes = qr.stringToBytesFuncs['UTF-8'];
          const q = qr(0, 'M'); q.addData(d.t); q.make();
          const n = q.getModuleCount(), m = 3; let p = '';
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c + m} ${r + m}h1v1h-1z`;
          box.innerHTML = `<svg viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#1b1f24"/></svg>`;
        } catch (e) { box.innerHTML = '<p>Der Text ist zu lang für einen QR-Code.</p>'; }
      };
      form.addEventListener('submit', e => { e.preventDefault(); d.t = inp.value.trim(); if (d.t) d.edit = false; form.hidden = !d.edit; pb.classList.toggle('on', d.edit); save(); draw(); });
      draw();
    }
  }
};

/* ---------- Zustand ---------- */
const mesh = (base, a, b, c) => `radial-gradient(at 12% 18%,${a} 0,transparent 55%),radial-gradient(at 88% 10%,${b} 0,transparent 50%),radial-gradient(at 72% 96%,${c} 0,transparent 55%),${base}`;
const BGP = { lagune: ['#0b3d4f', '#1aa3a8', '#3a6df0', '#0d6b5c'], ozean: ['#0b2766', '#2f6bff', '#22b8cf', '#1c3fa8'], beere: ['#4a0f2b', '#c2185b', '#ff6f61', '#7a1f4f'], graphit: ['#15171c', '#2f3644', '#3b404c', '#1e2a33'], tafel: ['#2d5d4b', '#1b3b30'], polar: ['#e8efff', '#bfd3ff', '#cdf3ea', '#e9e3ff'], pfirsich: ['#ffe8d9', '#ffb58c', '#ffdca8', '#ff9fb2'], sonne: ['#ffd166', '#ff9f43', '#ffe48f', '#ff7b54'], papier: ['#eef0f3'] };
const BGS = Object.fromEntries(Object.entries(BGP).map(([k, c]) => [k, c.length === 4 ? mesh(...c) : c.length === 2 ? `linear-gradient(160deg,${c[0]},${c[1]})` : c[0]]));
const avgOf = c => { const x = c.map(hex2rgb); return c.length === 4 ? [0, 1, 2].map(i => x[0][i] * .55 + (x[1][i] + x[2][i] + x[3][i]) * .15) : [0, 1, 2].map(i => x.reduce((a, v) => a + v[i], 0) / x.length); };
const BGN = { lagune: 'Lagune', ozean: 'Ozean', beere: 'Beere', graphit: 'Graphit', tafel: 'Tafel', polar: 'Polar', pfirsich: 'Pfirsich', sonne: 'Sonne', papier: 'Papier' };
const LIGHT = ['polar', 'pfirsich', 'sonne', 'papier'];
const SAMPLE = 'Ali Anna Ben Clara David Elif Emil Emma Finn Hannah Ida Jonas Lea Leon Lina Luca Mara Mia Noah Paul Sofia Tim Yusuf Zoe'.split(' ');

const LOOK0 = { tile: 'auto', ink: 'auto', ta: 15, blur: true };
function defaults() {
  const vw = innerWidth, vh = innerHeight - 90;
  const st = { v: 1, widgets: [], z: 0, classes: [{ id: uid(), name: 'Beispielklasse 4a', names: SAMPLE }], bg: { kind: 'color', color: 'lagune', yt: null, dim: 0, zoom: 115 }, look: { ...LOOK0 }, dock: true, plan: PLAN0(), lpPriv: false, lp: [
    { t: 'Kopien fürs Arbeitsblatt holen', done: false, star: true },
    { t: 'Elternbrief Schulreise verteilen', done: false },
    { t: 'Hefte Nr. 3 korrigieren', done: false }] };
  const W = (type, x, y, w, h, d) => st.widgets.push({ id: uid(), type, x, y, w, h, z: ++st.z, d });
  const tw = clamp(Math.round(vw * .36), 300, 500), rw = 340, rx = vw - rw - 24;
  W('todo', 24, 24, tw, clamp(vh - 48, 260, 480), { title: 'Heute in Mathe', input: true, items: [
    { t: 'Buch S. 42, Nr. 1 bis 3', done: true },
    { t: 'Arbeitsblatt „Brüche erweitern“', done: false },
    { t: 'Ergebnisse mit dem Partner vergleichen', done: false },
    { t: 'Wer fertig ist: Knobelkartei', done: false }] });
  if (rx - (24 + tw) > 290) W('symbol', 24 + tw + 24, 24, 250, 290, { k: 'partner', pick: false });
  W('clock', Math.max(24, rx), 24, rw, 250, { design: 'auto', pick: false });
  W('timer', Math.max(24, rx), 298, rw, 340, { dur: 900, left: 900, run: false, end: 0, sound: true });
  return st;
}
/* Gespeicherten Stand prüfen und an die aktuelle Bildschirmgröße anpassen */
function normalize(s) {
  if (!s || s.v !== 1 || !Array.isArray(s.widgets)) return null;
  if (!Array.isArray(s.classes) || !s.classes.length) s.classes = [{ id: uid(), name: 'Meine Klasse', names: [] }];
  s.bg = Object.assign({ kind: 'color', color: 'lagune', yt: null, dim: 0, zoom: 115 }, s.bg);
  s.look = Object.assign({ ...LOOK0 }, s.look);
  if (!Array.isArray(s.lp)) s.lp = [];
  /* Nur einfache Prüfungen: planFix() braucht Hilfsfunktionen, die beim Laden noch nicht bereitstehen */
  if (!s.plan || !Array.isArray(s.plan.periods) || !Array.isArray(s.plan.subjects)) s.plan = PLAN0();
  s.plan.week = s.plan.week || {}; s.plan.days = s.plan.days || {};
  s.widgets = s.widgets.filter(w => T[w.type] && w.d);
  s.z = Math.max(s.z || 0, ...s.widgets.map(w => w.z || 0), 0);
  const vw = innerWidth, vh = innerHeight;
  if (Array.isArray(s.vp) && s.vp[0] > 0 && s.vp[1] > 0 && (s.vp[0] !== vw || s.vp[1] !== vh)) {
    const sx = vw / s.vp[0], sy = vh / s.vp[1], k = Math.min(sx, sy);
    s.widgets.forEach(w => { w.x = Math.round(w.x * sx); w.y = Math.round(w.y * sy); w.w = Math.round(w.w * k); w.h = Math.round(w.h * k); });
  }
  s.vp = [vw, vh];
  return s;
}
function load() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; }
}
let first = false;
const S = load() || (first = true, defaults());
S.vp = [innerWidth, innerHeight];
let saveT = 0, warned = false;
/* Konto-Zustand (Firebase), hier oben, weil flush() ihn braucht */
const CID = uid();
let fb = null, fbUser = null, cloudT = 0, lastCloud = '', cloudSt = { s: 'off' }, unsub = null, pendingRemote = null;
/* Geteilter Planer: Link wie …/#planer=abc… Wer nicht selbst geteilt hat, ist Gast:
   Dann wird nichts auf dem Gerät oder im Konto gespeichert, die eigene Tafel bleibt unberührt. */
const SHARE_IN = (/[#&]planer=([A-Za-z0-9]{16,40})\b/.exec(location.hash) || [])[1] || null;
const GUEST = SHARE_IN && !(S.plan && S.plan.share === SHARE_IN) ? SHARE_IN : null;
let shId = null, shT = 0;
function writeLocal() {
  if (GUEST) return;
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { if (!warned) { warned = true; toast('Speichern nicht möglich: Der Browser-Speicher ist voll oder gesperrt.'); } }
}
function flush() {
  clearTimeout(saveT); saveT = 0;
  S.vp = [innerWidth, innerHeight];
  writeLocal();
  if (fbUser && !GUEST) { clearTimeout(cloudT); cloudT = setTimeout(pushCloud, 1200); }
  if (shId) shQueue();
}
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 300); }
const leaving = () => { if (saveT) flush(); if (cloudT) pushCloud(); if (shT) shPush(); };
addEventListener('pagehide', leaving);
addEventListener('visibilitychange', () => { if (document.hidden) leaving(); });

const classOpts = sel => S.classes.map(c => `<option value="${esc(c.id)}"${c.id === sel ? ' selected' : ''}>${esc(c.name)}</option>`).join('');

/* ---------- Toast ---------- */
const toastEl = $('#toast'), toastTx = $('span', toastEl), toastBtn = $('button', toastEl);
let toastT = 0;
function toast(msg, act, fn) {
  toastTx.textContent = msg;
  toastBtn.hidden = !act; toastBtn.textContent = act || '';
  toastBtn.onclick = () => { toastEl.classList.remove('show'); fn && fn(); };
  toastEl.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), act ? 6000 : 3800);
}

/* ---------- Fenster ---------- */
const board = $('#board'), live = new Map();
function fit(w) {
  const vw = innerWidth, vh = innerHeight, m = T[w.type].min;
  w.w = Math.round(clamp(w.w, Math.min(m[0], vw), vw));
  w.h = Math.round(clamp(w.h, Math.min(m[1], vh), vh));
  w.x = Math.round(clamp(w.x, 0, vw - w.w));
  w.y = Math.round(clamp(w.y, 0, vh - w.h));
}
function place(o) { const s = o.el.style, w = o.w; s.left = w.x + 'px'; s.top = w.y + 'px'; s.width = w.w + 'px'; s.height = w.h + 'px'; s.zIndex = w.z; }
function front(o) {
  if (o.w.z === S.z) return;
  if (S.z > 5000) { S.widgets.sort((a, b) => a.z - b.z).forEach((w, i) => { w.z = i + 1; const l = live.get(w.id); l && place(l); }); S.z = S.widgets.length; }
  o.w.z = ++S.z; o.el.style.zIndex = o.w.z; save();
}
function render(o) {
  o.cleanups.forEach(f => { try { f(); } catch (e) { /* egal */ } });
  o.cleanups = []; o.body.innerHTML = ''; o.acts.innerHTML = '';
  o.body.replaceWith(o.body = o.body.cloneNode(false));
  T[o.w.type].mount(o);
}
function mount(w) {
  const t = T[w.type];
  const el = document.createElement('section');
  el.className = 'w w-' + w.type; el.dataset.id = w.id; el.setAttribute('aria-label', t.title);
  el.style.setProperty('--tc', t.c);
  el.innerHTML = `<div class="wh"><span class="wic">${ic(t.icon || w.type)}</span><span class="wt">${esc(t.title)}</span><span class="wa"></span><button class="ib" type="button" data-a="close" title="Schließen" aria-label="${esc(t.title)} schließen">${ic('x')}</button></div><div class="wb"></div><div class="wr" title="Größe ändern"></div>`;
  board.append(el);
  const o = { el, w, body: $('.wb', el), acts: $('.wa', el), cleanups: [] };
  o.act = (icon, title, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ib'; b.title = title; b.setAttribute('aria-label', title); b.innerHTML = ic(icon); b.onclick = fn; o.acts.append(b); return b; };
  o.tick = fn => { ticks.add(fn); o.cleanups.push(() => ticks.delete(fn)); fn(); };
  o.re = () => render(o);
  live.set(w.id, o);
  fit(w); place(o); render(o);
  el.addEventListener('pointerdown', () => front(o), true);
  $('[data-a=close]', el).onclick = () => removeWidget(w.id);
  dragger($('.wh', el), o, 'move');
  dragger($('.wr', el), o, 'size');
  return o;
}
function dragger(h, o, mode) {
  h.addEventListener('pointerdown', e => {
    if (e.button > 0 || (mode === 'move' && e.target.closest('button'))) return;
    e.preventDefault();
    h.setPointerCapture(e.pointerId);
    const sx = e.clientX, sy = e.clientY, { x, y, w, h: hh } = o.w, m = T[o.w.type].min;
    o.el.classList.add('drag');
    const mv = ev => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (mode === 'move') { o.w.x = x + dx; o.w.y = y + dy; }
      else { o.w.w = clamp(w + dx, m[0], innerWidth - o.w.x); o.w.h = clamp(hh + dy, m[1], innerHeight - o.w.y); }
      fit(o.w); place(o);
    };
    const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); o.el.classList.remove('drag'); save(); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
  });
}
function addWidget(type) {
  const t = T[type], vw = innerWidth, vh = innerHeight - 80, n = S.widgets.length % 6;
  const w = { id: uid(), type, w: Math.min(t.w, vw - 16), h: Math.min(t.h, vh - 16), z: ++S.z, d: t.init() };
  w.x = Math.round((vw - w.w) / 2 + (n - 2.5) * 30);
  w.y = Math.round((vh - w.h) / 2 + (n - 2.5) * 24);
  S.widgets.push(w); mount(w); save(); empty();
}
function removeWidget(id) {
  const o = live.get(id); if (!o) return;
  o.cleanups.forEach(f => { try { f(); } catch (e) { /* egal */ } });
  o.el.remove(); live.delete(id);
  const i = S.widgets.indexOf(o.w); S.widgets.splice(i, 1); save(); empty();
  toast(`${T[o.w.type].title} geschlossen.`, 'Rückgängig', () => { S.widgets.splice(i, 0, o.w); mount(o.w); save(); empty(); });
}
const rerender = types => live.forEach(o => { if (types.includes(o.w.type)) render(o); });
const empty = () => { $('#empty').hidden = S.widgets.length > 0; };
addEventListener('resize', () => live.forEach(o => { fit(o.w); place(o); }));

/* ---------- Werkzeugleiste ---------- */
const tile = n => `<span class="dt">${ic(n)}</span>`;
$('#tools').innerHTML = DOCK.map(k => `<button class="db" type="button" data-t="${k}" style="--tc:${T[k].c}" title="${esc(T[k].title)} hinzufügen">${tile(T[k].icon || k)}${esc(T[k].dock)}</button>`).join('');
$('#tools').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) addWidget(b.dataset.t); });
$('#bBg').innerHTML = tile('palette') + 'Design';
$('#bBg').title = 'Hintergrund, Kacheln und Farben';
$('#bCls').innerHTML = tile('classes') + 'Klassen';
$('#bHide').innerHTML = tile('hide') + 'Ausblenden';
$('#dockTab').innerHTML = ic('show');
const fsBtn = () => { $('#bFs').innerHTML = document.fullscreenElement ? tile('unfull') + 'Verlassen' : tile('full') + 'Vollbild'; };
fsBtn();
function toggleFs() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => toast('Vollbild ist hier nicht möglich.'));
  else toast('Vollbild ist hier nicht möglich.');
}
document.addEventListener('fullscreenchange', fsBtn);
$('#bFs').onclick = toggleFs;
const dockShow = v => { S.dock = v; $('#dock').hidden = !v; $('#dockTab').hidden = v; save(); };
$('#bHide').onclick = () => { dockShow(false); toast('Leiste ausgeblendet. Unten rechts holst du sie zurück.'); };
$('#dockTab').onclick = () => dockShow(true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#pop').hidden) { closePop(); return; }
  if (plIsOpen()) {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) { closePlanner(); return; }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !(e.target.closest && e.target.closest('input,textarea,select'))) { e.preventDefault(); plUndoDo(); }
    return;
  }
  if (e.key === 'Escape' && lpEl.classList.contains('open') && !document.querySelector('dialog[open]')) { lpOpen(false); return; }
  if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'f' || e.key === 'F') toggleFs();
  if (e.key === 'l' || e.key === 'L') lpOpen(!lpEl.classList.contains('open'));
});

/* ---------- Klassenlisten ---------- */
const dC = $('#dlgC');
let cCur = null, delArm = false;
const curC = () => S.classes.find(c => c.id === cCur) || S.classes[0];
function fillC() {
  const c = curC(); cCur = c.id;
  $('#cSel').innerHTML = classOpts(c.id);
  $('#cName').value = c.name;
  $('#cNames').value = c.names.join('\n');
  countC();
  $('#cDel').disabled = S.classes.length < 2; delArm = false; $('#cDel').textContent = 'Klasse löschen';
}
const countC = () => { const n = curC().names.length; $('#cCount').textContent = `(${n} ${n === 1 ? 'Name' : 'Namen'})`; };
function openClasses(id) { cCur = id; fillC(); dC.showModal(); }
$('#bCls').onclick = () => openClasses(S.classes[0].id);
$('#cSel').onchange = e => { cCur = e.target.value; fillC(); };
$('#cName').oninput = e => { curC().name = e.target.value.trim() || 'Ohne Namen'; $('#cSel').selectedOptions[0].textContent = curC().name; save(); };
$('#cNames').oninput = e => { curC().names = e.target.value.split('\n').map(s => s.trim()).filter(Boolean); countC(); save(); };
$('#cNew').onclick = () => { const c = { id: uid(), name: `Klasse ${S.classes.length + 1}`, names: [] }; S.classes.push(c); cCur = c.id; fillC(); save(); $('#cName').select(); };
$('#cDel').onclick = () => {
  if (S.classes.length < 2) return;
  if (!delArm) { delArm = true; $('#cDel').textContent = 'Wirklich löschen?'; return; }
  S.classes.splice(S.classes.indexOf(curC()), 1); cCur = S.classes[0].id; fillC(); save();
};
dC.addEventListener('close', () => rerender(['name', 'groups']));

/* ---------- Hintergrund ---------- */
const dB = $('#dlgB'), media = $('#bgm'), ytMsgEl = $('#ytMsg');
$('.yth', dB).innerHTML = ic('yt') + 'YouTube-Video';
$('#swatches').innerHTML = Object.keys(BGS).map(k => `<button type="button" data-k="${k}" class="${LIGHT.includes(k) ? 'lt' : ''}" style="background:${BGS[k]}">${BGN[k]}</button>`).join('');
const ytMsg = (t, kind = '') => { ytMsgEl.textContent = t; ytMsgEl.className = 'msg ' + kind; };
let yt = null, objURL = null, token = 0, ytApi = null, bgAvg = null, bgSrc = 'preset', lastAuto = null;

function look() {
  const b = S.bg, r = document.documentElement.style;
  r.setProperty('--dim', b.dim / 100); r.setProperty('--zoom', b.zoom / 100);
  $('#bg').style.background = BGS[b.color] || BGS.lagune;
  $('#bgDim').value = b.dim; $('#dimO').textContent = b.dim + ' %';
  $('#bgZoom').value = b.zoom; $('#zoomO').textContent = b.zoom + ' %';
  $$('#swatches button').forEach(x => x.classList.toggle('on', b.kind === 'color' && x.dataset.k === b.color));
  applyLook();
}
function clearMedia() {
  token++;
  if (yt) { try { yt.destroy(); } catch (e) { /* egal */ } yt = null; }
  if (objURL) { URL.revokeObjectURL(objURL); objURL = null; }
  media.innerHTML = ''; bgAvg = null;
  vidBtn();
}
function parseYT(u) {
  u = String(u).trim();
  if (/^[\w-]{11}$/.test(u)) return { id: u, start: 0 };
  let url; try { url = new URL(/^[a-z]+:\/\//i.test(u) ? u : 'https://' + u); } catch (e) { return null; }
  const h = url.hostname.replace(/^(www|m|music)\./, '');
  let id = '';
  if (h === 'youtu.be') id = url.pathname.slice(1, 12);
  else if (/(^|\.)youtube(-nocookie)?\.com$/.test(h)) {
    id = url.searchParams.get('v') || '';
    const m = url.pathname.match(/\/(embed|shorts|live|v)\/([\w-]{11})/); if (m) id = m[2];
  }
  if (!/^[\w-]{11}$/.test(id)) return null;
  const t = url.searchParams.get('t') || url.searchParams.get('start') || '';
  let start = 0;
  const mm = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  if (t && mm) start = (+(mm[1] || 0)) * 3600 + (+(mm[2] || 0)) * 60 + (+(mm[3] || 0));
  return { id, start };
}
const loadYT = () => ytApi || (ytApi = new Promise((res, rej) => {
  if (window.YT && window.YT.Player) return res(window.YT);
  const prev = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { prev && prev(); res(window.YT); };
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.onerror = () => { ytApi = null; rej(new Error('api')); };
  document.head.append(s);
  setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytApi = null; rej(new Error('timeout')); } }, 12000);
}));
const YTERR = {
  2: 'Der Link ist ungültig. Bitte den Link aus der Adresszeile von YouTube kopieren.',
  5: 'Dieses Video lässt sich im Browser nicht abspielen.',
  100: 'Video nicht gefunden. Vielleicht ist es privat oder gelöscht.',
  101: 'Der Kanal erlaubt das Einbetten dieses Videos nicht. Bitte ein anderes wählen.',
  150: 'Der Kanal erlaubt das Einbetten dieses Videos nicht. Bitte ein anderes wählen.',
  153: 'YouTube verweigert die Wiedergabe, weil die Seite als Datei geöffnet ist. Öffne sie über ihre Webadresse (z. B. GitHub Pages).'
};
async function startYT(v) {
  clearMedia(); const my = token;
  sampleYT(v.id, my);
  if (isFile) ytMsg('Hinweis: Die Seite ist als Datei geöffnet. YouTube spielt dann meist nicht ab (Fehler 153). Über die Webadresse klappt es.', 'err');
  else ytMsg('Video wird geladen …');
  const pv = { autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: v.id, playsinline: 1, rel: 0, iv_load_policy: 3, disablekb: 1, fs: 0, modestbranding: 1, cc_load_policy: 0, start: v.start || 0 };
  let api = null;
  try { api = await loadYT(); } catch (e) { api = null; }
  if (my !== token) return;
  if (!api) {
    media.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?${new URLSearchParams(pv)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" tabindex="-1" title="Hintergrundvideo"></iframe>`;
    if (!isFile) ytMsg('Video läuft ohne Ton in Endlosschleife.', 'ok');
    vidBtn(); return;
  }
  const holder = document.createElement('div'); media.append(holder);
  yt = new api.Player(holder, {
    host: 'https://www.youtube-nocookie.com', videoId: v.id, playerVars: pv,
    events: {
      onReady: e => { e.target.mute(); e.target.playVideo(); if (!isFile) ytMsg('Video läuft ohne Ton in Endlosschleife.', 'ok'); vidBtn(); },
      onStateChange: e => {
        if (e.data === 0) { e.target.seekTo(v.start || 0, true); e.target.playVideo(); }
        if (e.data === 1 && !e.target.isMuted()) e.target.mute();
        vidBtn();
      },
      onError: e => { const m = YTERR[e.data] || `YouTube meldet Fehler ${e.data}.`; ytMsg(m, 'err'); toast(m); }
    }
  });
  const f = yt.getIframe && yt.getIframe();
  if (f) { f.tabIndex = -1; f.title = 'Hintergrundvideo'; f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin'); }
}

/* Dateien (Video/Bild) bleiben in IndexedDB dieses Browsers */
const idb = (() => {
  let p = null;
  const open = () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('klassenbildschirm', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)) };
})();
/* Durchschnittsfarbe eines Bildes oder Videobildes, für die automatischen Kachelfarben */
function sampleEl(src) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4; return [r / n, g / n, b / n];
  } catch (e) { return null; }
}
function watchMedia(el, my) {
  const take = () => { if (my !== token) return; const c = sampleEl(el); if (c && c.some(v => v > 4)) { bgAvg = c; applyLook(); } };
  if (el.tagName === 'IMG') el.addEventListener('load', take);
  else { el.addEventListener('loadeddata', take); el.addEventListener('playing', () => setTimeout(take, 1500), { once: true }); }
}
function sampleYT(id, my) {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => { if (my !== token) return; const c = sampleEl(im); if (c) { bgAvg = c; applyLook(); } };
  im.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}
function showFile(blob, type, name) {
  clearMedia(); const my = token;
  objURL = URL.createObjectURL(blob);
  let el;
  if (type.startsWith('video/')) {
    el = document.createElement('video');
    Object.assign(el, { src: objURL, muted: true, loop: true, autoplay: true, playsInline: true });
    el.setAttribute('muted', ''); el.addEventListener('play', vidBtn); el.addEventListener('pause', vidBtn);
  } else { el = document.createElement('img'); el.alt = ''; el.src = objURL; }
  watchMedia(el, my); media.append(el);
  if (el.play) el.play().catch(() => { /* Autoplay blockiert */ });
  if (name) $('#fileName').textContent = `Aktuell: ${name}`;
  vidBtn();
}
async function startFile() {
  clearMedia(); const my = token;
  let rec = null; try { rec = await idb.get('bg'); } catch (e) { rec = null; }
  if (my !== token) return;
  if (!rec || !rec.blob) { $('#fileName').textContent = 'Die Hintergrund-Datei liegt nur auf dem Gerät, auf dem du sie gewählt hast. Wähle sie hier neu oder nimm eine Farbe.'; look(); return; }
  showFile(rec.blob, rec.type, rec.name);
}
function setMedia() {
  if (S.bg.kind === 'yt' && S.bg.yt) startYT(S.bg.yt);
  else if (S.bg.kind === 'file') startFile();
  else clearMedia();
  look();
}
function playing() {
  if (yt && yt.getPlayerState) return yt.getPlayerState() === 1 || yt.getPlayerState() === 3;
  const v = $('video', media); return v ? !v.paused : null;
}
function vidBtn() {
  const b = $('#bVid'), hasVid = (S.bg.kind === 'yt' && S.bg.yt) || !!$('video', media);
  b.hidden = !hasVid; if (!hasVid) return;
  const p = playing();
  b.innerHTML = p === false ? tile('play') + 'Video an' : tile('pause') + 'Video Pause';
}
$('#bVid').onclick = () => {
  const p = playing();
  if (yt && yt.pauseVideo) { p ? yt.pauseVideo() : yt.playVideo(); }
  else { const v = $('video', media); if (v) p ? v.pause() : v.play(); }
  setTimeout(vidBtn, 300);
};
$('#bBg').onclick = () => {
  if (S.bg.kind === 'yt' && S.bg.yt) $('#ytUrl').value = S.bg.yt.url || '';
  if (isFile && !ytMsgEl.textContent) ytMsg('Hinweis: Die Seite ist als Datei geöffnet. YouTube spielt dann meist nicht ab (Fehler 153). Über die Webadresse, z. B. GitHub Pages, klappt es.', 'err');
  dB.showModal();
};
$('#ytForm').addEventListener('submit', e => {
  e.preventDefault();
  const raw = $('#ytUrl').value, v = parseYT(raw);
  if (!v) { ytMsg('Das sieht nicht nach einem YouTube-Link aus. Beispiel: https://www.youtube.com/watch?v=…', 'err'); return; }
  S.bg.kind = 'yt'; S.bg.yt = { id: v.id, start: v.start, url: raw.trim() }; save();
  startYT(S.bg.yt); look();
});
$('#bgFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  if (!/^(video|image)\//.test(f.type)) { toast('Bitte eine Video- oder Bilddatei wählen.'); return; }
  try { await idb.set('bg', { blob: f, type: f.type, name: f.name }); }
  catch (err) { toast('Die Datei ist zu groß für den Browser-Speicher. Sie läuft nur bis zum Neuladen.'); }
  S.bg.kind = 'file'; save();
  showFile(f, f.type, f.name);
  ytMsg(''); look(); e.target.value = '';
});
$('#swatches').addEventListener('click', e => {
  const b = e.target.closest('button[data-k]'); if (!b) return;
  S.bg.kind = 'color'; S.bg.color = b.dataset.k; save(); clearMedia(); ytMsg(''); look();
});
$('#bgDim').oninput = e => { S.bg.dim = +e.target.value; save(); look(); };
$('#bgZoom').oninput = e => { S.bg.zoom = +e.target.value; save(); look(); };
/* ---------- Kacheln: Transparenz und Farben ---------- */
const TILE_OPTS = [['auto', 'Auto'], ['#ffffff', 'Weiß'], ['#eef1f5', 'Hellgrau'], ['#1d222b', 'Graphit'], ['#000000', 'Schwarz']];
const INK_OPTS = [['auto', 'Auto'], ['#101828', 'Schwarz'], ['#ffffff', 'Weiß'], ['#1d3fd6', 'Blau'], ['#0f6b3a', 'Grün'], ['#a11d1d', 'Rot']];
function bgColor() {
  let c;
  if (S.bg.kind === 'color') { c = avgOf(BGP[S.bg.color] || BGP.lagune); bgSrc = 'preset'; }
  else if (bgAvg) { c = bgAvg; bgSrc = 'sampled'; }
  else { c = [22, 28, 36]; bgSrc = 'fallback'; }
  const k = 1 - S.bg.dim / 100;
  return c.map(v => v * k);
}
function applyLook() {
  const L = S.look, bg = bgColor(), [h, s0] = rgb2hsl(bg), s = s0 < .08 ? 0 : s0;
  let tile = L.tile === 'auto' ? null : hex2rgb(L.tile);
  let ink = L.ink === 'auto' ? null : hex2rgb(L.ink);
  const dark = tile ? lum(tile) < .3 : ink ? lum(ink) > .45 : lum(bg) < .22;
  if (!tile) tile = dark ? hsl2rgb(h, Math.min(s, .35), .13) : hsl2rgb(h, Math.min(s, .5), .985);
  const darkTile = lum(tile) < .3;
  if (!ink) ink = darkTile ? hsl2rgb(h, Math.min(s, .25), .96) : hsl2rgb(h, Math.min(s, .35), .12);
  const acc2 = s ? hsl2rgb(h, clamp(s0, .6, .9), darkTile ? .64 : .46) : darkTile ? [140, 165, 255] : [41, 82, 255];
  const r = document.documentElement, j = c => c.map(Math.round).join(' ');
  r.style.setProperty('--tile-rgb', j(tile));
  r.style.setProperty('--ink-rgb', j(ink));
  r.style.setProperty('--acc2', `rgb(${j(acc2)})`);
  r.style.setProperty('--ta', (1 - L.ta / 100).toFixed(2));
  r.dataset.scheme = darkTile ? 'dark' : 'light';
  r.toggleAttribute('data-glass', !!L.blur && L.ta > 0);
  lookUI(tile, ink);
  const ac = autoClock();
  if (lastAuto && ac !== lastAuto) live.forEach(o => { if (o.w.type === 'clock' && !o.w.d.pick && (o.w.d.design || 'auto') === 'auto') render(o); });
  lastAuto = ac;
}
function lookUI(tile, ink) {
  const L = S.look;
  $('#lkTa').value = L.ta; $('#taO').textContent = L.ta + ' %';
  $('#lkBlur').checked = !!L.blur;
  [['#lkTile', L.tile, TILE_OPTS, tile], ['#lkInk', L.ink, INK_OPTS, ink]].forEach(([sel, v, opts, cur]) => {
    const box = $(sel), known = opts.some(x => x[0] === v), cu = $('.ck.cu', box);
    $$('button.ck', box).forEach(b => b.classList.toggle('on', b.dataset.v === v));
    cu.classList.toggle('on', !known);
    if (!known) { cu.style.setProperty('--c', v); $('input', cu).value = v; }
    $('.dot.au', box).style.setProperty('--c', rgb2hex(cur));
  });
  const auto = L.tile === 'auto' || L.ink === 'auto';
  $('#lkHint').textContent = !auto ? '' : bgSrc === 'fallback'
    ? 'Auto: Die Farben des Videos lassen sich nicht auslesen. Deshalb gibt es neutrale, dunkle Kacheln.'
    : 'Auto: Kachel- und Schriftfarbe werden aus dem Hintergrund berechnet und passen sich an, wenn du ihn wechselst.';
}
function chips(sel, opts, key) {
  const box = $(sel);
  box.innerHTML = opts.map(([v, l]) => `<button type="button" class="ck" data-v="${v}">${v === 'auto' ? `<span class="dot au">${ic('wand')}</span>` : `<span class="dot" style="--c:${v}"></span>`}${l}</button>`).join('')
    + '<label class="ck cu"><span class="dot"></span>Eigene<input type="color" class="vh" aria-label="Eigene Farbe wählen"></label>';
  box.addEventListener('click', e => { const b = e.target.closest('button.ck'); if (b) { S.look[key] = b.dataset.v; save(); applyLook(); } });
  $('input', box).addEventListener('input', e => { S.look[key] = e.target.value; save(); applyLook(); });
}
chips('#lkTile', TILE_OPTS, 'tile');
chips('#lkInk', INK_OPTS, 'ink');
$('#lkTa').oninput = e => { S.look.ta = +e.target.value; save(); applyLook(); };
$('#lkBlur').onchange = e => { S.look.blur = e.target.checked; save(); applyLook(); };
$('#lkReset').onclick = () => { S.look = { ...LOOK0 }; save(); applyLook(); toast('Kacheln passen sich wieder automatisch an.'); };
const tabs = t => {
  $$('.tabs button', dB).forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
  $$('.tabp', dB).forEach(p => { p.hidden = p.dataset.p !== t; });
};
$('.tabs', dB).addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) tabs(b.dataset.tab); });
tabs('bg');

$$('.dh [data-x]').forEach(b => { b.innerHTML = ic('x'); });
$$('dialog [data-x]').forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); b.closest('dialog').close(); }));
$$('dialog').forEach(dl => dl.addEventListener('click', e => { if (e.target === dl) dl.close(); }));

/* ---------- Stundenplan ---------- */
function PLAN0() {
  const C = (s, h, other) => Object.assign({ s: Array.isArray(s) ? s : [s] }, h ? { h } : {}, other ? { t: ['lp2'] } : {});
  return {
    title: '5. Klasse Bertschi',
    periods: [
      { id: 'p1', from: '07:30', to: '08:15' }, { id: 'p2', from: '08:20', to: '09:05' }, { id: 'p3', from: '09:10', to: '09:55' },
      { id: 'p4', from: '10:20', to: '11:05' }, { id: 'p5', from: '11:10', to: '11:55' },
      { id: 'b1', from: '11:55', to: '13:45', brk: 'Mittag' },
      { id: 'p6', from: '13:45', to: '14:30' }, { id: 'p7', from: '14:40', to: '15:25' }, { id: 'p8', from: '15:35', to: '16:20' }],
    subjects: [
      { n: 'Deutsch', k: 'D', c: '#2952ff' }, { n: 'Mathe', k: 'M', c: '#f08c00' }, { n: 'Englisch', k: 'E', c: '#e0316f' },
      { n: 'Französisch', k: 'F', c: '#7048e8' }, { n: 'NMG', k: 'NMG', c: '#12a150' }, { n: 'M+I', k: 'M+I', c: '#0ea5b7' },
      { n: 'TTG', k: 'TTG', c: '#a4572a' }, { n: 'Zeichnen', k: 'BG', c: '#f03e3e' }, { n: 'Musik', k: 'Mu', c: '#ae3ec9' },
      { n: 'Sport', k: 'Sp', c: '#f2c200' }, { n: 'RKE', k: 'RKE', c: '#5c7cfa' }, { n: 'Atelier', k: 'At', c: '#868e96' },
      { n: 'Voci-Stunde', k: 'Voci', c: '#66a80f' }],
    teachers: [{ id: 'kl', n: 'Klassenlehrperson', k: 'KL', c: '#2952ff', main: true }, { id: 'lp2', n: 'Andere Lehrperson', k: 'LP2', c: '#9b5de5' }],
    halls: ['H1', 'H2', 'Aussen'],
    tags: ['Logo', 'DaZ', 'IF'],
    week: {
      1: { p2: C('Voci-Stunde'), p3: C('Musik'), p4: C('Mathe'), p5: C('NMG'), p6: C('Sport', 'H1'), p7: C('Sport', 'H1'), p8: C('Deutsch') },
      2: { p2: C('Zeichnen'), p3: C('Zeichnen'), p4: C('Mathe'), p5: C('Deutsch'), p6: C('Französisch', 0, 1), p7: C('RKE', 0, 1) },
      3: { p1: C('Deutsch'), p2: C('M+I'), p3: C('Englisch'), p4: C('Mathe'), p5: C('Mathe') },
      4: { p2: C('Sport', 'H2'), p3: C('Musik'), p4: C('NMG'), p5: C('NMG'), p6: C('Atelier'), p7: C('Atelier') },
      5: { p2: C(['Mathe', 'TTG']), p3: C(['Englisch', 'TTG']), p4: C(['TTG', 'Mathe']), p5: C(['TTG', 'Englisch']), p6: C('Französisch', 0, 1), p7: C('Deutsch', 0, 1) }
    },
    days: {}, weeks: {}, hol: HOL0()
  };
}
const dkey = dt => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
/* Geplante Wochen: Schlüssel ist das Datum des Montags */
const k2d = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addD = (dt, n) => { const x = new Date(dt); x.setDate(x.getDate() + n); return x; };
const monOf = dt => { const x = new Date(dt); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const kwOf = dt => { const x = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate())); x.setUTCDate(x.getUTCDate() + 4 - (x.getUTCDay() || 7)); return Math.ceil(((x - Date.UTC(x.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7); };
const MSF = new Intl.DateTimeFormat('de-DE', { month: 'short' }), MLF = new Intl.DateTimeFormat('de-DE', { month: 'long' });
/* "4.–8. Jan." oder lang "4.–8. Januar 2027" */
function wkRange(m, long) {
  const f = addD(m, 4), F = long ? MLF : MSF, y = long ? ' ' + f.getFullYear() : '';
  if (m.getMonth() === f.getMonth()) return `${m.getDate()}.–${f.getDate()}. ${F.format(f)}${y}`;
  return `${m.getDate()}. ${F.format(m)}${long && m.getFullYear() !== f.getFullYear() ? ' ' + m.getFullYear() : ''} – ${f.getDate()}. ${F.format(f)}${y}`;
}
/* Ferien. Vorausgefüllt mit dem Ferienplan der Schule Illnau-Effretikon 2026/27, in "Zeiten, Fächer und Ferien" änderbar */
function HOL0() {
  return [
  { n: 'Sommerferien', a: '2026-07-13', b: '2026-08-14' }, { n: 'Herbstferien', a: '2026-10-05', b: '2026-10-16' },
  { n: 'Weihnachtsferien', a: '2026-12-21', b: '2027-01-01' }, { n: 'Sportferien', a: '2027-02-08', b: '2027-02-19' },
  { n: 'Ostern', a: '2027-03-26', b: '2027-03-29' }, { n: 'Frühlingsferien', a: '2027-04-26', b: '2027-05-07' },
  { n: 'Pfingstmontag', a: '2027-05-17', b: '2027-05-17' }, { n: 'Sommerferien', a: '2027-07-19', b: '2027-08-20' }];
}
const holOn = k => S.plan.hol.find(h => h.a <= k && k <= h.b) || null;
const holWeek = m => [1, 2, 3, 4, 5].map(i => holOn(dkey(addD(m, i - 1))));
const freeWeek = m => holWeek(m).every(Boolean);
const wkName = m => `KW ${kwOf(m)}`;
const cellsOf = p => [...Object.values(p.week), ...Object.values(p.weeks || {}).flatMap(w => Object.values(w.d || {})), ...Object.values(p.days).map(d => (d && d.sub) || {})]
  .flatMap(r => Object.values(r || {})).filter(c => c && typeof c === 'object');
function planFix(p) {
  if (!p || !Array.isArray(p.periods) || !Array.isArray(p.subjects)) p = PLAN0();
  p.week = p.week || {}; p.days = p.days || {};
  if (!p.weeks || typeof p.weeks !== 'object' || Array.isArray(p.weeks)) p.weeks = {};
  Object.keys(p.weeks).forEach(k => { const w = p.weeks[k]; if (!/^\d{4}-\d\d-\d\d$/.test(k) || !w || typeof w !== 'object') delete p.weeks[k]; else if (!w.d || typeof w.d !== 'object') w.d = {}; });
  if (!Array.isArray(p.teachers) || !p.teachers.length) p.teachers = [{ id: 'kl', n: 'Klassenlehrperson', k: 'KL', c: '#2952ff', main: true }];
  if (!p.teachers.some(t => t.main)) p.teachers[0].main = true;
  if (!Array.isArray(p.halls)) p.halls = ['H1', 'H2', 'Aussen'];
  if (!Array.isArray(p.tags)) p.tags = ['Logo', 'DaZ', 'IF'];
  if (!Array.isArray(p.hol)) p.hol = HOL0();
  p.hol = p.hol.filter(h => h && /^\d{4}-\d\d-\d\d$/.test(h.a) && /^\d{4}-\d\d-\d\d$/.test(h.b));
  const cells = cellsOf(p);
  if (cells.some(c => c.m)) {
    let o = p.teachers.find(t => t.id === 'lp2');
    if (!o) p.teachers.push(o = { id: 'lp2', n: 'Andere Lehrperson', k: 'LP2', c: '#9b5de5' });
    cells.forEach(c => { if (c.m) { c.t = [o.id]; delete c.m; } });
  }
  cells.forEach(c => { if (c.z && /^H\d$/i.test(c.z) && !c.h) { c.h = c.z.toUpperCase(); delete c.z; } });
  /* Geplante Wochen bleiben gut ein Jahr, einzelne Tage 60 Tage (ausser sie gehören zu einer geplanten Woche) */
  const oldW = dkey(addD(new Date(), -370));
  Object.keys(p.weeks).forEach(k => { if (k < oldW) delete p.weeks[k]; });
  const ok = dkey(addD(new Date(), -60));
  Object.keys(p.days).forEach(k => { if (k < ok && !p.weeks[dkey(monOf(k2d(k)))]) delete p.days[k]; });
  return p;
}
if (!S.plan) S.plan = PLAN0(); else S.plan = planFix(S.plan);
const WD = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const DMF = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long' });
const mins = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 0; };
const parseHM = v => { const m = /^(\d{1,2})[:.h]?(\d{2})$/.exec(String(v).replace(/\s/g, '')); return m && +m[1] < 24 && +m[2] < 60 ? `${pad(+m[1])}:${pad(+m[2])}` : null; };
const okColor = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#667085';
const subj = n => S.plan.subjects.find(x => x.n === n) || { n, k: n, c: '#667085' };
const onColor = c => lum(hex2rgb(c)) > .42 ? '#101828' : '#fff';
const schoolDay = (dt, dir) => { const x = new Date(dt); do { x.setDate(x.getDate() + dir); } while (x.getDay() === 0 || x.getDay() === 6); return x; };
const today0 = () => { const t = new Date(); t.setHours(12, 0, 0, 0); return (t.getDay() === 0 || t.getDay() === 6) ? schoolDay(t, 1) : t; };
const planWk = dt => S.plan.weeks[dkey(monOf(dt))] || null;
function cellFor(dt, pid) {
  const wk = planWk(dt);
  if (wk) return (wk.d[dt.getDay()] || {})[pid] || null;
  const dd = S.plan.days[dkey(dt)];
  if (dd && dd.sub && pid in dd.sub) return dd.sub[pid];
  return (S.plan.week[dt.getDay()] || {})[pid] || null;
}
function chipHtml(cell, short) {
  if (!cell || !cell.s || !cell.s.length) return '<span class="sp0" aria-label="Fach wählen">+</span>';
  const two = cell.s.length > 1;
  const mt = (cell.t || []).map(teacher).filter(t => t && !t.main), mc = mt[0] ? okColor(mt[0].c) : cell.m ? '#9b5de5' : '';
  return `<span class="sps${mc ? ' mk' : ''}"${mc ? ` style="--mc:${mc}"` : ''}>${cell.s.map(n => { const x = subj(n), c = okColor(x.c); return `<span class="spc" style="--sc:${c};color:${onColor(c)}">${esc(two || short ? x.k || x.n : x.n)}</span>`; }).join('')}${cell.h || cell.z ? `<sup>${esc(cell.h || cell.z)}</sup>` : ''}</span>`;
}
/* Pausen zwischen Lektionen (ab 15 Minuten) automatisch anzeigen */
function dayRows() {
  const P = [...S.plan.periods].sort((a, b) => mins(a.from) - mins(b.from)), rows = [];
  P.forEach((p, i) => {
    const prev = P[i - 1];
    if (prev && !p.brk && !prev.brk && mins(p.from) - mins(prev.to) >= 15) rows.push({ id: 'gap' + i, from: prev.to, to: p.from, brk: 'Pause', auto: true });
    rows.push(p);
  });
  return rows;
}
function planDay(o) {
  let dt = o.dt || today0();
  const isToday = dkey(dt) === dkey(today0()) && dkey(new Date()) === dkey(dt);
  /* Leere Lektionen vor der ersten und nach der letzten Lektion des Tages ausblenden (z. B. freier Nachmittag) */
  const all = dayRows(), has = all.map(p => !p.brk && !!cellFor(dt, p.id));
  const fi = has.indexOf(true), la = has.lastIndexOf(true);
  const hiddenN = fi < 0 ? 0 : all.filter((p, i) => !p.brk && (i < fi || i > la)).length;
  const rows = o.showAll || fi < 0 ? all : all.slice(fi, la + 1);
  o.body.innerHTML = `<div class="sp"><div class="sph"><div><b class="spd">${WD[dt.getDay()]}</b><span class="spdt">${DMF.format(dt)}${isToday ? ', heute' : ''}</span></div>
      <div class="spn"><button type="button" data-a="prev" aria-label="Vorheriger Schultag">‹</button>${isToday ? '' : '<button type="button" data-a="today">Heute</button>'}<button type="button" data-a="next" aria-label="Nächster Schultag">›</button></div></div>
    <ol class="spl">${rows.map(p => p.brk
      ? `<li class="sbk"><span>${esc(p.brk)}</span><small>${esc(p.from)}–${esc(p.to)}</small></li>`
      : (c => `<li class="spr${c ? '' : ' empty'}" data-p="${esc(p.id)}"><span class="spt"><b>${esc(p.from)}</b><small>${esc(p.to)}</small></span><button class="spb" type="button" data-a="pick" title="Fach wählen">${chipHtml(c)}</button><span class="spx" data-ph="Was machen wir?"></span><i class="spg"></i></li>`)(cellFor(dt, p.id))).join('')}</ol>
    ${hiddenN ? `<button class="lnk spm" type="button" data-a="all">${o.showAll ? 'Leere Lektionen ausblenden' : `Leere Lektionen zeigen (${hiddenN})`}</button>` : ''}</div>`;
  const key = dkey(dt), dd = S.plan.days[key] || {};
  $$('.spx', o.body).forEach(x => { editable(x); x.textContent = (dd.txt || {})[x.closest('li').dataset.p] || ''; });
  o.body.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'prev') { o.dt = schoolDay(dt, -1); o.showAll = false; o.re(); }
    if (a === 'next') { o.dt = schoolDay(dt, 1); o.showAll = false; o.re(); }
    if (a === 'today') { o.dt = null; o.showAll = false; o.re(); }
    if (a === 'all') { o.showAll = !o.showAll; o.re(); }
    if (a === 'pick') openPick(b, { wd: dt.getDay(), pid: b.closest('li').dataset.p, date: key, dt });
  });
  o.body.addEventListener('input', e => {
    const x = e.target.closest('.spx'); if (!x) return;
    const D = S.plan.days[key] = S.plan.days[key] || {}; D.txt = D.txt || {};
    const v = x.textContent; if (v.trim()) D.txt[x.closest('li').dataset.p] = v; else delete D.txt[x.closest('li').dataset.p];
    save();
  });
  o.body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.spx')) { e.preventDefault(); e.target.blur(); } });
  if (!isToday) return;
  let lastM = -1;
  o.tick(() => {
    const now = new Date(), m = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    if (Math.floor(m * 6) === lastM) return; lastM = Math.floor(m * 6);
    $$('.spr', o.body).forEach(li => {
      const p = S.plan.periods.find(x => x.id === li.dataset.p); if (!p) return;
      const a = mins(p.from), z = mins(p.to), on = m >= a && m < z;
      li.classList.toggle('now', on); li.classList.toggle('past', m >= z);
      $('.spg', li).style.width = on ? ((m - a) / (z - a) * 100).toFixed(1) + '%' : '0';
    });
  });
}
function planWeek(o) {
  const P = [...S.plan.periods].sort((a, b) => mins(a.from) - mins(b.from)), td = new Date().getDay();
  const days = [1, 2, 3, 4, 5], SH = ['', 'Mo', 'Di', 'Mi', 'Do', 'Fr'];
  /* Ist die aktuelle Woche im Planer geplant, zeigt die Wochenansicht genau diese Woche */
  const mon = monOf(today0()), wk = S.plan.weeks[dkey(mon)], dtOf = x => addD(mon, x - 1);
  const cell = (x, pid) => wk ? cellFor(dtOf(x), pid) : (S.plan.week[x] || {})[pid];
  o.body.innerHTML = `<div class="spw" style="grid-template-rows:auto ${P.map(p => p.brk ? 'auto' : 'minmax(2.1em,1fr)').join(' ')}">
    <span></span>${days.map(x => `<span class="wh2${x === td ? ' td' : ''}">${SH[x]}${wk ? ` <small>${dtOf(x).getDate()}.</small>` : ''}</span>`).join('')}
    ${P.map(p => p.brk ? `<span class="wb2">${esc(p.brk)}</span>`
      : `<span class="wt2"><b>${esc(p.from)}</b><small>${esc(p.to)}</small></span>${days.map(x => `<button class="wc" type="button" data-wd="${x}" data-p="${esc(p.id)}" title="${WD[x]}, ${esc(p.from)}">${chipHtml(cell(x, p.id))}</button>`).join('')}`).join('')}</div>`;
  o.body.addEventListener('click', e => {
    const b = e.target.closest('button.wc'); if (!b) return;
    const wd = +b.dataset.wd, dt = dtOf(wd);
    openPick(b, wk ? { wd, pid: b.dataset.p, date: dkey(dt), dt } : { wd, pid: b.dataset.p, date: null });
  });
}

/* Fächer-Auswahl: erscheint direkt am angeklickten Feld */
const popEl = $('#pop');
let popCtx = null;
function closePop() { popEl.hidden = true; popCtx = null; document.removeEventListener('pointerdown', popAway, true); }
function popAway(e) { if (!popEl.contains(e.target) && !e.target.closest('.spb,.wc')) closePop(); }
function openPick(anchor, ctx, keep) {
  const tpl = (S.plan.week[ctx.wd] || {})[ctx.pid] || null;
  const dd = ctx.date && S.plan.days[ctx.date], wk = ctx.date && planWk(ctx.dt);
  ctx.over = !wk && !!(dd && dd.sub && ctx.pid in dd.sub);
  const cur = ctx.date ? cellFor(ctx.dt, ctx.pid) : tpl;
  if (!keep) {
    ctx.scope = ctx.date ? (wk || tpl || ctx.over ? 'day' : 'week') : 'week';
    ctx.sel = cur && cur.s ? [...cur.s] : [];
    ctx.split = ctx.sel.length > 1;
  }
  popCtx = ctx;
  const p = S.plan.periods.find(x => x.id === ctx.pid) || {};
  popEl.innerHTML = `<div class="poph"><b id="popT">${WD[ctx.wd]}, ${esc(p.from || '')}–${esc(p.to || '')}</b><button class="ib show" type="button" data-a="x" aria-label="Schließen">${ic('x')}</button></div>
    ${ctx.date ? `<div class="seg popsc"><button type="button" data-sc="day">Nur ${ctx.dt ? esc(DMF.format(ctx.dt)) : 'heute'}</button><button type="button" data-sc="week">Jeden ${WD[ctx.wd]}</button></div>` : ''}
    ${wk ? '<p class="hint small popwk">Ändert den Grundplan und diese Woche. Andere geplante Wochen bleiben, wie sie sind.</p>' : ''}
    <div class="popg">${S.plan.subjects.map(x => { const c = okColor(x.c); return `<button type="button" data-s="${esc(x.n)}" style="--sc:${c};--fc:${onColor(c)}">${esc(x.n)}</button>`; }).join('')}</div>
    <form class="popo" data-f="new"><input class="in" type="text" placeholder="Anderes Fach eintippen …" aria-label="Anderes Fach" autocomplete="off"><button class="btn g sq" type="submit" aria-label="Fach hinzufügen">${ic('plus')}</button></form>
    <label class="cb"><input type="checkbox" data-c="split"${ctx.split ? ' checked' : ''}>Halbklassen: zwei Fächer gleichzeitig</label>
    <div class="popo"><input class="in" type="text" data-c="z" value="${esc(cur && cur.z || '')}" placeholder="Zusatz, z. B. Raum 12" aria-label="Zusatz" autocomplete="off"></div>
    <div class="frm sb"><span class="frm"><button class="btn g" type="button" data-a="clear">Leer</button>${ctx.over ? '<button class="lnk" type="button" data-a="reset">wie jede Woche</button>' : ''}</span><button class="btn" type="button" data-a="ok">Fertig</button></div>`;
  const paint = () => {
    $$('.popg button', popEl).forEach(b => { const i = ctx.sel.indexOf(b.dataset.s); b.classList.toggle('on', i >= 0); b.dataset.n = ctx.split && i >= 0 ? (i ? 'B' : 'A') : ''; });
    $$('.popsc button', popEl).forEach(b => b.classList.toggle('on', b.dataset.sc === ctx.scope));
    const hw = $('.popwk', popEl); if (hw) hw.hidden = ctx.scope !== 'week';
  };
  paint();
  popEl.hidden = false;
  const r = anchor.getBoundingClientRect(), W = popEl.offsetWidth, H = popEl.offsetHeight;
  let x = r.left, y = r.bottom + 8;
  if (y + H > innerHeight - 8) y = Math.max(8, r.top - H - 8);
  x = clamp(x, 8, innerWidth - W - 8);
  popEl.style.left = x + 'px'; popEl.style.top = y + 'px';
  setTimeout(() => document.addEventListener('pointerdown', popAway, true), 0);
  const done = cell => { setCell(ctx, cell); closePop(); };
  const make = () => {
    if (!ctx.sel.length) return null;
    const keep = {}; ['t', 'h', 'g', 'n'].forEach(k => { if (cur && cur[k] && (!Array.isArray(cur[k]) || cur[k].length)) keep[k] = cur[k]; });
    const z = $('[data-c=z]', popEl).value.trim().slice(0, 12);
    return Object.assign(keep, { s: ctx.sel.slice(0, 2) }, z ? { z } : {});
  };
  popEl.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sc) { ctx.scope = b.dataset.sc; paint(); return; }
    if (b.dataset.s) {
      const n = b.dataset.s;
      if (!ctx.split) { ctx.sel = [n]; done(make()); return; }
      const i = ctx.sel.indexOf(n);
      if (i >= 0) ctx.sel.splice(i, 1); else ctx.sel = [...ctx.sel, n].slice(-2);
      paint(); return;
    }
    const a = b.dataset.a;
    if (a === 'x') closePop();
    if (a === 'clear') done(null);
    if (a === 'ok') done(make());
    if (a === 'reset') { delete S.plan.days[ctx.date].sub[ctx.pid]; save(); rerender(['plan']); closePop(); }
  };
  $('[data-c=split]', popEl).onchange = e => { ctx.split = e.target.checked; if (!ctx.split) ctx.sel = ctx.sel.slice(0, 1); paint(); };
  $('[data-f=new]', popEl).onsubmit = e => {
    e.preventDefault();
    const n = $('input', e.target).value.trim().slice(0, 30); if (!n) return;
    if (!S.plan.subjects.some(x => x.n === n)) S.plan.subjects.push({ n, k: n.slice(0, 4), c: GC[S.plan.subjects.length % GC.length] });
    if (ctx.split) { ctx.sel = [...ctx.sel.filter(x => x !== n), n].slice(-2); save(); openPick(anchor, ctx, true); return; }
    ctx.sel = [n]; done(make());
  };
}
function setCell(ctx, cell) {
  const P = S.plan, wk = ctx.date && planWk(ctx.dt);
  const put = (row, c) => { if (c) row[ctx.pid] = c; else delete row[ctx.pid]; };
  if (ctx.scope === 'week') {
    put(P.week[ctx.wd] = P.week[ctx.wd] || {}, cell);
    const dd = ctx.date && P.days[ctx.date]; if (dd && dd.sub) delete dd.sub[ctx.pid];
    if (wk) put(wk.d[ctx.wd] = wk.d[ctx.wd] || {}, cell && JSON.parse(JSON.stringify(cell)));
  } else if (wk) {
    put(wk.d[ctx.wd] = wk.d[ctx.wd] || {}, cell);
  } else {
    const dd = P.days[ctx.date] = P.days[ctx.date] || {}; dd.sub = dd.sub || {};
    dd.sub[ctx.pid] = cell;
  }
  save(); rerender(['plan']);
}

/* Zeiten und Fächer bearbeiten */
const dP = $('#dlgP');
function openPlan() { closePop(); fillPlan(); dP.showModal(); }
function fillPlan() {
  const P = S.plan;
  $('#pTitle').value = P.title || '';
  $('#pPer').innerHTML = P.periods.map((p, i) => `<div class="prow" data-i="${i}"><input class="in tm2" type="text" inputmode="numeric" data-k="from" value="${esc(p.from)}" maxlength="5" aria-label="Beginn, z. B. 07:30"><span>–</span><input class="in tm2" type="text" inputmode="numeric" data-k="to" value="${esc(p.to)}" maxlength="5" aria-label="Ende, z. B. 08:15">${p.brk ? `<input class="in" type="text" data-k="brk" value="${esc(p.brk)}" aria-label="Name der Pause">` : '<span class="plab">Lektion</span>'}<button class="mb" type="button" data-a="del" aria-label="Entfernen">${ic('trash')}</button></div>`).join('');
  const hs = [...P.hol].sort((x, y) => x.a < y.a ? -1 : 1); P.hol = hs;
  $('#pHol').innerHTML = hs.map((h, i) => `<div class="prow hrow" data-i="${i}"><input class="in" type="text" data-k="n" value="${esc(h.n)}" maxlength="30" aria-label="Name der Ferien"><input class="in dt" type="date" data-k="a" value="${esc(h.a)}" aria-label="Erster freier Tag"><span>–</span><input class="in dt" type="date" data-k="b" value="${esc(h.b)}" aria-label="Letzter freier Tag"><button class="mb" type="button" data-a="del" aria-label="Entfernen">${ic('trash')}</button></div>`).join('');
  $('#pSub').innerHTML = P.subjects.map((x, i) => `<div class="prow" data-i="${i}"><input class="clr" type="color" data-k="c" value="${okColor(x.c)}" aria-label="Farbe"><input class="in" type="text" data-k="n" value="${esc(x.n)}" aria-label="Fach"><input class="in kz" type="text" data-k="k" value="${esc(x.k || '')}" maxlength="5" aria-label="Kurzform"><button class="mb" type="button" data-a="del" aria-label="Entfernen">${ic('trash')}</button></div>`).join('');
}
function renameSubject(a, b) {
  cellsOf(S.plan).forEach(c => { if (c.s) c.s = c.s.map(x => x === a ? b : x); });
}
$('#pTitle').oninput = e => { S.plan.title = e.target.value; save(); };
$('#pPer').addEventListener('change', e => {
  const r = e.target.closest('.prow'); if (!r) return;
  const p = S.plan.periods[+r.dataset.i], k = e.target.dataset.k;
  if (k === 'from' || k === 'to') {
    const v = parseHM(e.target.value);
    if (v) { p[k] = v; e.target.value = v; } else { e.target.value = p[k]; toast('Bitte die Zeit so eingeben: 07:30'); }
  }
  if (k === 'brk') p.brk = e.target.value.trim() || 'Pause';
  save();
});
$('#pSub').addEventListener('change', e => {
  const r = e.target.closest('.prow'); if (!r) return;
  const x = S.plan.subjects[+r.dataset.i], k = e.target.dataset.k, v = e.target.value.trim();
  if (k === 'c') x.c = okColor(v);
  if (k === 'k') x.k = v.slice(0, 5) || x.n.slice(0, 4);
  if (k === 'n' && v && v !== x.n) { if (S.plan.subjects.some(y => y.n === v)) { toast('Dieses Fach gibt es schon.'); e.target.value = x.n; return; } renameSubject(x.n, v); x.n = v; }
  save();
});
$('#pHol').addEventListener('change', e => {
  const r = e.target.closest('.prow'); if (!r) return;
  const h = S.plan.hol[+r.dataset.i], k = e.target.dataset.k, v = e.target.value.trim();
  if (k === 'n') h.n = v.slice(0, 30) || 'Ferien';
  if ((k === 'a' || k === 'b') && /^\d{4}-\d\d-\d\d$/.test(v)) { h[k] = v; if (h.b < h.a) { if (k === 'a') h.b = v; else h.a = v; } }
  save(); fillPlan();
});
$('#pHol').addEventListener('click', e => { const b = e.target.closest('[data-a=del]'); if (!b) return; S.plan.hol.splice(+b.closest('.prow').dataset.i, 1); save(); fillPlan(); });
$('#pAddH').onclick = () => { const k = dkey(today0()); S.plan.hol.push({ n: 'Freier Tag', a: k, b: k }); save(); fillPlan(); };
$('#pPer').addEventListener('click', e => { const b = e.target.closest('[data-a=del]'); if (!b) return; S.plan.periods.splice(+b.closest('.prow').dataset.i, 1); save(); fillPlan(); });
$('#pSub').addEventListener('click', e => { const b = e.target.closest('[data-a=del]'); if (!b) return; S.plan.subjects.splice(+b.closest('.prow').dataset.i, 1); save(); fillPlan(); });
const nextId = () => { let i = 1; while (S.plan.periods.some(p => p.id === 'x' + i)) i++; return 'x' + i; };
const lastEnd = () => S.plan.periods.reduce((m, p) => Math.max(m, mins(p.to)), 0);
const hm = m => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
$('#pAddL').onclick = () => { const a = lastEnd() + 5; S.plan.periods.push({ id: nextId(), from: hm(a), to: hm(a + 45) }); save(); fillPlan(); };
$('#pAddB').onclick = () => { const a = lastEnd(); S.plan.periods.push({ id: nextId(), from: hm(a), to: hm(a + 20), brk: 'Pause' }); save(); fillPlan(); };
$('#pAddS').onclick = () => { let n = 'Neues Fach', i = 2; while (S.plan.subjects.some(x => x.n === n)) n = 'Neues Fach ' + i++; S.plan.subjects.push({ n, k: 'NF', c: GC[S.plan.subjects.length % GC.length] }); save(); fillPlan(); const ins = $$('#pSub [data-k=n]'); ins[ins.length - 1].select(); };
dP.addEventListener('close', () => { S.plan.periods.sort((a, b) => mins(a.from) - mins(b.from)); save(); rerender(['plan']); plRefresh(); live.forEach(o => { if (o.w.type === 'plan') $('.wt', o.el).textContent = S.plan.title || 'Stundenplan'; }); });

/* ---------- Stundenplan planen: Vollbild für die Lehrperson ---------- */
const plEl = $('#pl'), plGrid = $('#plGrid'), plInspEl = $('#plInsp');
let plSel = null, plUndo = [], plDrag = null, plSnapText = false, plWk;
const teacher = id => S.plan.teachers.find(t => t.id === id);
const isSport = c => !!(c && c.s && c.s.some(n => /sport|turn|schwimm/i.test(n)));
const plIsOpen = () => plEl.classList.contains('open');
const half = n => n % 1 ? (Math.floor(n) || '') + '½' : String(n);
/* plWk: null = Grundplan, sonst der Montag der geplanten Woche ("2027-01-04") */
const plW = () => plWk ? S.plan.weeks[plWk].d : S.plan.week;
const plDate = wd => plWk ? dkey(addD(k2d(plWk), wd - 1)) : null;
/* "Was machen wir?" gehört zum Datum und erscheint so auch auf der Tafel */
const plTxt = (wd, pid) => { const k = plDate(wd); return k ? ((S.plan.days[k] || {}).txt || {})[pid] || '' : ''; };
function plTxtSet(wd, pid, v) {
  const k = plDate(wd); if (!k) return;
  const D = S.plan.days[k] = S.plan.days[k] || {}; D.txt = D.txt || {};
  if (v && v.trim()) D.txt[pid] = v; else delete D.txt[pid];
}
function plSnap() {
  const P = S.plan;
  plUndo.push(JSON.stringify({ week: P.week, weeks: P.weeks, days: P.days, teachers: P.teachers, halls: P.halls, tags: P.tags }));
  if (plUndo.length > 40) plUndo.shift();
  $('#plUndo').disabled = false;
}
function plUndoDo() {
  const s = plUndo.pop(); if (!s) return;
  Object.assign(S.plan, JSON.parse(s)); save(); plRefresh();
  $('#plUndo').disabled = !plUndo.length;
}
function openPlanner() {
  closePop(); plSel = null; plUndo = [];
  if (plWk === undefined) { const k = dkey(monOf(today0())); plWk = S.plan.weeks[k] ? k : null; }
  plEl.classList.add('open'); plEl.inert = false; $('#plUndo').disabled = true; plRefresh();
}
function closePlanner() {
  /* Gäste gehen zurück zu ihrer eigenen Tafel (ohne den geteilten Plan) */
  if (GUEST) { Promise.resolve(shT ? shPush() : 0).finally(() => { location.href = location.pathname + location.search; }); return; }
  plEl.classList.remove('open'); plEl.inert = true; rerender(['plan']); }
function plRefresh() {
  if (!plIsOpen()) return;
  if (plWk && !S.plan.weeks[plWk]) { plWk = null; plSel = null; }
  shSub();
  plTabs(); plHead(); plDraw(); plPalette(); plInsp(); plSize();
}
/* Höhe der Kopfzeile für die mitlaufende Seitenleiste; ohne Maus ist "+ Thema" immer sichtbar */
function plSize() {
  plEl.style.setProperty('--plth', $('.plt', plEl).offsetHeight + 'px');
  plEl.classList.toggle('touch', matchMedia('(hover: none)').matches);
}
addEventListener('resize', () => { if (plIsOpen()) plSize(); });
function plTabs() {
  const ks = Object.keys(S.plan.weeks).sort(), now = dkey(monOf(today0()));
  const el = $('#plWeeks');
  el.innerHTML = `<button type="button" class="pwt${plWk ? '' : ' on'}" data-w="" role="tab" aria-selected="${!plWk}">${ic('grid')}<span><b>Grundplan</b><small>jede Woche</small></span></button>`
    + ks.map(k => `<button type="button" class="pwt${plWk === k ? ' on' : ''}${k === now ? ' now' : ''}" data-w="${k}" role="tab" aria-selected="${plWk === k}" title="${esc(S.plan.weeks[k].n || '')}"><span><b>${wkName(k2d(k))}</b><small>${esc(wkRange(k2d(k)))}</small></span></button>`).join('')
    + `<button type="button" class="pwt add" id="plAddW">${ic('plus')}Woche hinzufügen</button>`;
  /* Gewählten Reiter sichtbar machen, ohne die ganze Seite zu verschieben */
  const on = $('.pwt.on', el);
  if (on) { const a = on.getBoundingClientRect(), r = el.getBoundingClientRect(); if (a.left < r.left) el.scrollLeft += a.left - r.left - 8; else if (a.right > r.right) el.scrollLeft += a.right - r.right + 8; }
}
function plHead() {
  const h = $('#plWh');
  if (!plWk) {
    h.innerHTML = `<div class="plwt"><b>Grundplan</b><span>Gilt für jede Woche, die du nicht extra planst.</span></div><span class="sp"></span><button class="btn g" type="button" data-a="std">${ic('grid')}Standard-Stundenplan laden</button>`;
    return;
  }
  const m = k2d(plWk), w = S.plan.weeks[plWk], now = plWk === dkey(monOf(today0()));
  const hs = [...new Set(holWeek(m).filter(Boolean).map(x => x.n))];
  h.innerHTML = `<div class="plwt"><b>KW ${kwOf(m)}</b><span>${esc(wkRange(m, true))}</span>${now ? '<em>diese Woche</em>' : ''}${hs.map(n => `<em class="hol">${esc(n)}</em>`).join('')}</div>
    <input class="in plwn" type="text" data-k="wn" value="${esc(w.n || '')}" maxlength="80" placeholder="Notiz zur Woche, z. B. Projektwoche" aria-label="Notiz zur Woche" autocomplete="off">
    <button class="btn g warn" type="button" data-a="wdel">${ic('trash')}Woche entfernen</button>`;
}
function plCard(c, txt) {
  const tx = plWk ? `<span class="lct${txt ? '' : ' add'}" data-topic>${txt ? esc(txt) : '+ Thema'}</span>` : '';
  const sj = c.s.map(subj), two = sj.length > 1;
  const tea = (c.t || []).map(teacher).filter(Boolean), other = tea.filter(t => !t.main);
  const tc = tea.length > 1 ? tea.slice(0, 2).map(t => okColor(t.c)) : other.length ? [okColor(other[0].c)] : [];
  const strip = two ? `linear-gradient(${okColor(sj[0].c)} 50%,${okColor(sj[1].c)} 50%)` : okColor(sj[0].c);
  const badge = t => { const k = okColor(t.c); return `<span class="bd tp" style="--bc:${k};color:${onColor(k)}">${esc(t.k || t.n)}</span>`; };
  const b = [...(tea.length > 1 ? tea : other).map(badge), tea.length > 1 ? '<span class="bd ttb">TT</span>' : '', c.h ? `<span class="bd h">${esc(c.h)}</span>` : '', c.z ? `<span class="bd">${esc(c.z)}</span>` : '', ...(c.g || []).map(g => `<span class="bd g">${esc(g)}</span>`)].join('');
  return `<div class="lc${tea.length > 1 ? ' tt' : tc.length ? ' tint' : ''}" style="--sb:${strip};${tc[0] ? `--tt:${tc[0]};` : ''}${tc[1] ? `--tt2:${tc[1]};` : ''}" data-drag="lesson"><span class="lcn">${sj.map(x => esc(two ? x.k || x.n : x.n)).join(' | ')}</span>${b ? `<span class="lcm">${b}</span>` : ''}${tx}${c.n ? `<span class="lcx">${ic('pen')}${esc(c.n)}</span>` : ''}</div>`;
}
function plDraw() {
  const P = [...S.plan.periods].sort((a, b) => mins(a.from) - mins(b.from)), D = [1, 2, 3, 4, 5], W = plW();
  const td = plWk ? D.find(x => plDate(x) === dkey(new Date())) : new Date().getDay();
  const HW = plWk ? holWeek(k2d(plWk)) : [];
  plGrid.style.gridTemplateRows = 'auto ' + P.map(p => p.brk ? 'auto' : 'minmax(min-content,1fr)').join(' ');
  plGrid.innerHTML = '<span></span>' + D.map(x => `<span class="plh2${x === td ? ' td' : ''}">${WD[x]}${plWk ? ` <small>${addD(k2d(plWk), x - 1).getDate()}.${addD(k2d(plWk), x - 1).getMonth() + 1}.</small>` : ''}${HW[x - 1] ? `<i>${esc(HW[x - 1].n)}</i>` : ''}</span>`).join('') + P.map(p => p.brk
    ? `<span class="plbk">${esc(p.brk)} <small>${esc(p.from)}–${esc(p.to)}</small></span>`
    : `<span class="plti"><b>${esc(p.from)}</b><small>${esc(p.to)}</small></span>` + D.map(x => {
      const c = (W[x] || {})[p.id], on = plSel && plSel.wd === x && plSel.pid === p.id, has = c && c.s && c.s.length;
      return `<div class="pc2${on ? ' psel' : ''}${has ? '' : ' free'}${HW[x - 1] ? ' hol' : ''}" data-wd="${x}" data-p="${esc(p.id)}" title="${WD[x]}, ${esc(p.from)}">${has ? plCard(c, plTxt(x, p.id)) : ''}</div>`;
    }).join('')).join('');
}
/* Übersicht: wer unterrichtet wie viel, welche Fächer wie oft */
function plStats(W) {
  const tea = {}, sub = {}, main = (S.plan.teachers.find(t => t.main) || {}).id;
  let n = 0;
  Object.values(W || {}).forEach(r => Object.values(r || {}).forEach(c => {
    if (!c || !c.s || !c.s.length) return;
    n++;
    const ts = c.t && c.t.length ? c.t : [main];
    ts.forEach(id => { tea[id] = (tea[id] || 0) + 1; });
    c.s.forEach(x => { sub[x] = (sub[x] || 0) + (c.s.length > 1 ? .5 : 1); });
  }));
  return { tea, sub, n };
}
function plOverview() {
  const el = $('#plOvB'); if (!$('#plOv').open) return;
  const ks = Object.keys(S.plan.weeks).sort();
  const cols = ks.length ? ks.map(k => ({ k, h: wkName(k2d(k)), sub: wkRange(k2d(k)), st: plStats(S.plan.weeks[k].d) })) : [{ k: '', h: 'Grundplan', sub: 'jede Woche', st: plStats(S.plan.week) }];
  const fmt = v => half(Math.round(v * 2) / 2);
  const th = c => `<th${c.k === plWk || (!c.k && !plWk) ? ' class="on"' : ''}><b>${esc(c.h)}</b><small>${esc(c.sub)}</small></th>`;
  const tsum = id => cols.reduce((a, c) => a + (c.st.tea[id] || 0), 0);
  const tRows = S.plan.teachers.filter(t => tsum(t.id)).map(t => `<tr><td><span class="dot" style="--c:${okColor(t.c)}"></span>${esc(t.n)}</td>${cols.map(c => `<td${c.k === plWk ? ' class="on"' : ''}>${c.st.tea[t.id] || '–'}</td>`).join('')}${ks.length > 1 ? `<td class="sum">${tsum(t.id)}</td>` : ''}</tr>`).join('');
  const all = cols.reduce((a, c) => a + c.st.n, 0);
  const tot = `<tr class="tot"><td>Lektionen der Klasse</td>${cols.map(c => `<td${c.k === plWk ? ' class="on"' : ''}>${c.st.n}</td>`).join('')}${ks.length > 1 ? `<td class="sum">${all}</td>` : ''}</tr>`;
  const ssum = {}; cols.forEach(c => Object.entries(c.st.sub).forEach(([x, v]) => { ssum[x] = (ssum[x] || 0) + v; }));
  const names = [...S.plan.subjects.map(x => x.n).filter(x => ssum[x]), ...Object.keys(ssum).filter(x => !S.plan.subjects.some(y => y.n === x))];
  const max = Math.max(1, ...names.map(x => ssum[x]));
  const sRows = names.map(x => { const k = okColor(subj(x).c); return `<tr><td><span class="pch sm" style="--sc:${k};--fc:${onColor(k)}">${esc(x)}</span></td><td class="sum">${fmt(ssum[x])}</td><td>${cols.length > 1 ? fmt(ssum[x] / cols.length).replace(/^$/, '0') : ''}</td><td class="barc"><i style="width:${ssum[x] / max * 100}%;background:${k}"></i></td></tr>`; }).join('');
  const range = ks.length ? `${wkName(k2d(ks[0]))} bis ${wkName(k2d(ks[ks.length - 1]))}, ${ks.length} ${ks.length === 1 ? 'Woche' : 'Wochen'}` : 'Grundplan, noch keine Woche geplant';
  el.innerHTML = `<div class="ovs"><h4>Lektionen pro Lehrperson</h4><p class="hint small">Lektionen ohne Lehrperson zählen für die Klassenlehrperson. Team-Teaching zählt für alle Beteiligten.</p>
    <div class="ovt"><table><thead><tr><th></th>${cols.map(th).join('')}${ks.length > 1 ? '<th class="sum"><b>Total</b><small>alle Wochen</small></th>' : ''}</tr></thead><tbody>${tRows}${tot}</tbody></table></div></div>
    <div class="ovs"><h4>Fächer im Zeitraum</h4><p class="hint small">${esc(range)}. Halbklassen zählen je ½.</p>
    <table class="ovf"><thead><tr><th></th><th class="sum">Lektionen</th><th>${cols.length > 1 ? 'pro Woche' : ''}</th><th></th></tr></thead><tbody>${sRows || '<tr><td colspan="4">Noch keine Lektionen.</td></tr>'}</tbody></table></div>`;
}
$('#plOv').addEventListener('toggle', plOverview);
function plPalette() {
  const cnt = {};
  Object.values(plW()).forEach(w => Object.values(w || {}).forEach(c => (c && c.s || []).forEach(n => { cnt[n] = (cnt[n] || 0) + (c.s.length > 1 ? .5 : 1); })));
  plOverview();
  $('#plSubj').innerHTML = S.plan.subjects.map(x => { const c = okColor(x.c); return `<span class="pch" data-drag="subj" data-n="${esc(x.n)}" style="--sc:${c};--fc:${onColor(c)}">${esc(x.n)}<b>${half(cnt[x.n] || 0)}</b></span>`; }).join('');
  $('#plTeach').innerHTML = S.plan.teachers.map(t => `<span class="ptc" data-drag="teach" data-id="${esc(t.id)}" style="--tc2:${okColor(t.c)}"><i></i>${esc(t.n)}${t.main ? ' <small>Klasse</small>' : ''}</span>`).join('');
}
function plInsp() {
  if (!plSel) {
    plInspEl.innerHTML = '<h3>Lektion</h3><p class="hint small">Eine Lektion antippen, um Lehrperson, Halle, Hinweise und eine Notiz einzutragen. Ziehen verschiebt. Auf eine belegte Lektion ziehen tauscht die beiden. Mit gedrückter Alt-Taste wird kopiert.</p>';
    return;
  }
  const { wd, pid } = plSel, p = S.plan.periods.find(x => x.id === pid) || {}, c = (plW()[wd] || {})[pid];
  const head = `<div class="plih"><h3>${WD[wd]}, ${esc(p.from || '')}–${esc(p.to || '')}</h3><button class="ib show" type="button" data-a="desel" aria-label="Auswahl aufheben">${ic('x')}</button></div>`;
  if (!c || !c.s || !c.s.length) {
    plInspEl.innerHTML = head + `<p class="hint small">Freie Lektion. Fach antippen oder aus der Liste oben hineinziehen.</p><div class="popg">${S.plan.subjects.map(x => { const k = okColor(x.c); return `<button type="button" data-ns="${esc(x.n)}" style="--sc:${k};--fc:${onColor(k)}">${esc(x.n)}</button>`; }).join('')}</div>`;
    return;
  }
  const names = S.plan.subjects.map(x => x.n);
  const opts = (sel, none) => (none ? '<option value="">kein zweites Fach</option>' : '') + [...new Set([...names, ...(sel ? [sel] : [])])].map(n => `<option value="${esc(n)}"${n === sel ? ' selected' : ''}>${esc(n)}</option>`).join('');
  const tt = (c.t || []).length > 1;
  plInspEl.innerHTML = head + `
    ${plWk ? `<label class="fl">Thema der Lektion <b>Erscheint an diesem Tag auf der Tafel unter „Was machen wir?“</b><input class="in" type="text" data-k="x" value="${esc(plTxt(wd, pid))}" maxlength="120" placeholder="z. B. Brüche erweitern, Buch S. 24" autocomplete="off"></label>` : '<p class="hint small">Das Thema einer Lektion trägst du in einer geplanten Woche ein: oben „Woche hinzufügen“.</p>'}
    <label class="fl">Fach<select class="in" data-k="s0">${opts(c.s[0])}</select></label>
    <label class="fl">Halbklasse: zweites Fach<select class="in" data-k="s1">${opts(c.s[1] || '', true)}</select></label>
    <div class="fl"><span>Lehrperson${tt ? ' <b class="bd ttb">Team-Teaching</b>' : ''}</span><div class="cks">${S.plan.teachers.map(t => `<button type="button" class="ck${(c.t || []).includes(t.id) ? ' on' : ''}" data-t="${esc(t.id)}"><span class="dot" style="--c:${okColor(t.c)}"></span>${esc(t.n)}</button>`).join('')}</div><span class="hint small">Zwei oder mehr wählen für Team-Teaching.</span></div>
    ${isSport(c) || c.h ? `<div class="fl"><span>Halle</span><div class="cks">${S.plan.halls.map(h => `<button type="button" class="ck nd${c.h === h ? ' on' : ''}" data-h="${esc(h)}">${esc(h)}</button>`).join('')}<button type="button" class="ck nd" data-a="add" data-w="halls">+ Halle</button></div></div>` : ''}
    <div class="fl"><span>Hinweise${shId ? ' <b>Wird mit dem Link geteilt</b>' : ''}</span><div class="cks">${S.plan.tags.map(g => `<button type="button" class="ck nd${(c.g || []).includes(g) ? ' on' : ''}" data-g="${esc(g)}">${esc(g)}</button>`).join('')}<button type="button" class="ck nd" data-a="add" data-w="tags">+ Hinweis</button></div></div>
    ${GUEST ? '' : `<label class="fl">Notiz <b>${shId ? 'Nur für dich, wird nicht geteilt' : 'Nur hier sichtbar, nicht auf der Tafel'}</b><textarea class="in ta" rows="3" data-k="n" placeholder="z. B. Mia ab 14 Uhr in der Logopädie">${esc(c.n || '')}</textarea></label>`}
    <label class="fl">Zusatz auf der Tafel<input class="in" type="text" data-k="z" value="${esc(c.z || '')}" maxlength="12" placeholder="z. B. Raum 12" autocomplete="off"></label>
    <div class="frm"><button class="btn g warn" type="button" data-a="del">Lektion entfernen</button></div>`;
}
function plDone() { save(); plDraw(); plPalette(); plInsp(); }
function plApply(src, to, add) {
  const W = plW(), row = W[to.wd] = W[to.wd] || {}, cur = row[to.pid];
  if (src.kind === 'teach') {
    if (!cur) { toast('Zuerst ein Fach in dieses Feld ziehen.'); return; }
    plSnap();
    if (add) { cur.t = [...new Set([...(cur.t || []), src.id])]; } else cur.t = [src.id];
  } else if (src.kind === 'subj') {
    plSnap();
    if (cur) cur.s = [src.n]; else row[to.pid] = { s: [src.n] };
  } else {
    if (src.wd === to.wd && src.pid === to.pid) return;
    const from = W[src.wd] = W[src.wd] || {}, a = from[src.pid]; if (!a) return;
    plSnap();
    const ta = plTxt(src.wd, src.pid), tb = plTxt(to.wd, to.pid);
    if (add) { row[to.pid] = JSON.parse(JSON.stringify(a)); plTxtSet(to.wd, to.pid, ta); }
    else { if (cur) from[src.pid] = cur; else delete from[src.pid]; row[to.pid] = a; plTxtSet(src.wd, src.pid, cur ? tb : ''); plTxtSet(to.wd, to.pid, ta); }
  }
  plSel = { wd: to.wd, pid: to.pid }; plDone();
}
/* Ziehen und Ablegen mit Maus, Stift oder Finger */
function plEnd() {
  document.removeEventListener('pointermove', plMove); document.removeEventListener('pointerup', plUp); document.removeEventListener('pointercancel', plEnd);
  if (plDrag) { clearTimeout(plDrag.hold); cancelAnimationFrame(plDrag.raf); if (plDrag.g) plDrag.g.remove(); plDrag.el.classList.remove('dragging', 'lift'); if (plDrag.tgt) plDrag.tgt.classList.remove('over', 'swap'); }
  plEl.classList.remove('isdrag', 'dl'); plDrag = null;
}
/* Ziel unter dem Finger bestimmen (auch nach automatischem Scrollen) */
function plHit(d, alt) {
  const hit = document.elementFromPoint(d.cx, d.cy), tgt = hit && hit.closest('#pl .pc2, #plTrash');
  if (tgt !== d.tgt) {
    if (d.tgt) d.tgt.classList.remove('over', 'swap');
    d.tgt = tgt;
    if (tgt) tgt.classList.add(tgt.id !== 'plTrash' && d.src.kind === 'lesson' && !tgt.classList.contains('free') && !alt ? 'swap' : 'over');
  }
}
/* Am oberen oder unteren Rand beim Ziehen die Seite mitscrollen */
function plAuto() {
  const d = plDrag; if (!d || !d.on) return;
  const top = $('.plt', plEl).getBoundingClientRect().bottom, bot = innerHeight, z = 70;
  const v = d.cy < top + z ? -Math.ceil((top + z - d.cy) / 4) : d.cy > bot - z ? Math.ceil((d.cy - bot + z) / 4) : 0;
  if (v) { const y = plEl.scrollTop; plEl.scrollTop += v; if (plEl.scrollTop !== y) plHit(d, d.alt); }
  d.raf = requestAnimationFrame(plAuto);
}
function plMove(e) {
  const d = plDrag; if (!d) return;
  d.cx = e.clientX; d.cy = e.clientY; d.alt = e.altKey;
  if (!d.on) {
    const far = Math.hypot(e.clientX - d.x0, e.clientY - d.y0);
    /* Finger: erst nach kurzem Halten ziehen, sonst scrollt die Seite */
    if (d.touch && !d.armed) { if (far > 8) plEnd(); return; }
    if (far < 6) return;
    d.on = true; d.g = d.el.cloneNode(true); d.g.classList.add('ghost');
    Object.assign(d.g.style, { width: d.w + 'px', height: d.h + 'px' });
    document.body.append(d.g); d.el.classList.remove('lift'); d.el.classList.add('dragging'); plEl.classList.add('isdrag'); if (d.src.kind === 'lesson') plEl.classList.add('dl');
    d.raf = requestAnimationFrame(plAuto);
  }
  e.preventDefault();
  d.g.style.left = (e.clientX - d.dx) + 'px'; d.g.style.top = (e.clientY - d.dy) + 'px';
  plHit(d, e.altKey);
}
function plUp(e) {
  const d = plDrag; plEnd(); if (!d) return;
  const add = e.altKey || e.shiftKey;
  if (!d.on) {
    if (d.src.kind === 'lesson') { plSel = { wd: d.src.wd, pid: d.src.pid }; plDraw(); plInsp(); if (d.topic) plTopicEdit(d.src.wd, d.src.pid); }
    else if (plSel) plApply(d.src, plSel, add);
    else toast(d.src.kind === 'subj' ? 'Fach in ein Feld ziehen oder zuerst ein Feld antippen.' : 'Auf eine Lektion ziehen oder zuerst eine Lektion antippen.');
    return;
  }
  if (!d.tgt) return;
  if (d.tgt.id === 'plTrash') {
    if (d.src.kind !== 'lesson') return;
    plSnap(); delete plW()[d.src.wd][d.src.pid]; plTxtSet(d.src.wd, d.src.pid, '');
    if (plSel && plSel.wd === d.src.wd && plSel.pid === d.src.pid) plSel = null;
    plDone(); toast('Lektion entfernt.', 'Rückgängig', plUndoDo); return;
  }
  plApply(d.src, { wd: +d.tgt.dataset.wd, pid: d.tgt.dataset.p }, add);
}
plEl.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-drag]'); if (!el || e.button > 0 || e.target.closest('input,textarea')) return;
  const k = el.dataset.drag, cell = el.closest('.pc2');
  const src = k === 'lesson' ? { kind: k, wd: +cell.dataset.wd, pid: cell.dataset.p } : k === 'subj' ? { kind: k, n: el.dataset.n } : { kind: k, id: el.dataset.id };
  const r = el.getBoundingClientRect();
  const d = plDrag = { src, el, x0: e.clientX, y0: e.clientY, cx: e.clientX, cy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, on: false, tgt: null, topic: !!e.target.closest('[data-topic]'), touch: e.pointerType === 'touch' };
  if (d.touch) d.hold = setTimeout(() => { d.armed = true; el.classList.add('lift'); if (navigator.vibrate) navigator.vibrate(12); }, 280);
  document.addEventListener('pointermove', plMove); document.addEventListener('pointerup', plUp); document.addEventListener('pointercancel', plEnd);
});
/* Solange eine Lektion am Finger hängt, nicht scrollen */
document.addEventListener('touchmove', e => { if (plDrag && plDrag.armed) e.preventDefault(); }, { passive: false });
plEl.addEventListener('contextmenu', e => { if (e.target.closest('[data-drag]')) e.preventDefault(); });
/* Thema direkt in der Lektion eintragen */
function plTopicEdit(wd, pid) {
  const cell = $(`.pc2[data-wd="${wd}"][data-p="${CSS.escape(pid)}"]`, plGrid), t = cell && $('[data-topic]', cell); if (!t) return;
  const ta = document.createElement('textarea');
  ta.className = 'lcin'; ta.rows = 2; ta.maxLength = 120; ta.value = plTxt(wd, pid); ta.placeholder = 'Thema, z. B. Brüche erweitern'; ta.setAttribute('aria-label', 'Thema der Lektion');
  t.replaceWith(ta); ta.focus(); ta.select();
  let snap = false, done = false;
  const end = () => { if (done) return; done = true; plDraw(); plInsp(); };
  ta.oninput = () => {
    if (!snap) { plSnap(); snap = true; }
    plTxtSet(wd, pid, ta.value.replace(/\n/g, ' ')); save();
    const x = $('[data-k=x]', plInspEl); if (x) x.value = ta.value;
  };
  ta.onkeydown = e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); ta.blur(); } };
  ta.onblur = end;
}
plGrid.addEventListener('click', e => {
  const cell = e.target.closest('.pc2.free'); if (!cell) return;
  plSel = { wd: +cell.dataset.wd, pid: cell.dataset.p }; plDraw(); plInsp();
});
const plCell = () => plSel && (plW()[plSel.wd] || {})[plSel.pid];
plInspEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === 'desel') { plSel = null; plDraw(); plInsp(); return; }
  if (b.dataset.ns) { plApply({ kind: 'subj', n: b.dataset.ns }, plSel, false); return; }
  const c = plCell(); if (!c) return;
  if (b.dataset.a === 'add') {
    const w = b.dataset.w, inp = document.createElement('input');
    inp.className = 'in plnew'; inp.placeholder = w === 'halls' ? 'Name der Halle' : 'z. B. Therapie'; inp.maxLength = 16; inp.dataset.w = w;
    b.replaceWith(inp); inp.focus(); return;
  }
  if (b.dataset.a === 'del') { plSnap(); delete plW()[plSel.wd][plSel.pid]; plTxtSet(plSel.wd, plSel.pid, ''); plDone(); toast('Lektion entfernt.', 'Rückgängig', plUndoDo); return; }
  plSnap();
  if (b.dataset.t) { const t = new Set(c.t || []); t.has(b.dataset.t) ? t.delete(b.dataset.t) : t.add(b.dataset.t); c.t = [...t]; if (!c.t.length) delete c.t; }
  if (b.dataset.h) { if (c.h === b.dataset.h) delete c.h; else c.h = b.dataset.h; }
  if (b.dataset.g) { const g = new Set(c.g || []); g.has(b.dataset.g) ? g.delete(b.dataset.g) : g.add(b.dataset.g); c.g = [...g]; if (!c.g.length) delete c.g; }
  plDone();
});
plInspEl.addEventListener('keydown', e => {
  const inp = e.target.closest('.plnew'); if (!inp || e.key !== 'Enter') return;
  e.preventDefault();
  const v = inp.value.trim(), c = plCell(); if (!v || !c) { plInsp(); return; }
  plSnap();
  const list = S.plan[inp.dataset.w]; if (!list.includes(v)) list.push(v);
  if (inp.dataset.w === 'halls') c.h = v; else c.g = [...new Set([...(c.g || []), v])];
  plDone();
});
plInspEl.addEventListener('change', e => {
  const k = e.target.dataset.k, c = plCell(); if (!c || (k !== 's0' && k !== 's1')) return;
  plSnap();
  const s0 = $('[data-k=s0]', plInspEl).value, s1 = $('[data-k=s1]', plInspEl).value;
  c.s = [s0, s1 && s1 !== s0 ? s1 : ''].filter(Boolean);
  plDone();
});
plInspEl.addEventListener('focusin', e => { if (e.target.matches('[data-k=n],[data-k=z],[data-k=x]')) plSnapText = false; });
plInspEl.addEventListener('input', e => {
  const k = e.target.dataset.k, c = plCell(); if (!c || (k !== 'n' && k !== 'z' && k !== 'x')) return;
  if (!plSnapText) { plSnap(); plSnapText = true; }
  if (k === 'x') { plTxtSet(plSel.wd, plSel.pid, e.target.value); save(); plDraw(); return; }
  const v = k === 'z' ? e.target.value.trim().slice(0, 12) : e.target.value;
  if (v.trim()) c[k] = v; else delete c[k];
  save(); plDraw();
});
$('#plUndo').onclick = plUndoDo;
$('#plDone').onclick = closePlanner;
$('#plTimes').onclick = () => openPlan();
/* Wochen: Grundplan und geplante Wochen */
$('#plWeeks').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'plAddW') { openAddWeek(); return; }
  const k = b.dataset.w || null; if (k === plWk) return;
  plWk = k; plSel = null; plRefresh();
});
$('#plWh').addEventListener('focusin', e => { if (e.target.dataset.k === 'wn') plSnapText = false; });
$('#plWh').addEventListener('input', e => {
  if (e.target.dataset.k !== 'wn' || !plWk) return;
  if (!plSnapText) { plSnap(); plSnapText = true; }
  const v = e.target.value.trim(), w = S.plan.weeks[plWk];
  if (v) w.n = e.target.value.slice(0, 80); else delete w.n;
  save(); const t = $('.pwt.on', $('#plWeeks')); if (t) t.title = w.n || '';
});
$('#plWh').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.k === 'wn') e.target.blur(); });
/* Grundplan auf den Stundenplan vom Anfang (5. Klasse) zurücksetzen, mit Rückgängig */
function plStd() {
  const P = S.plan, D = PLAN0();
  plSnap();
  const per = JSON.stringify(P.periods), sub = JSON.stringify(P.subjects);
  D.periods.forEach(x => { if (!P.periods.some(y => y.id === x.id)) P.periods.push(x); });
  P.periods.sort((a, b) => mins(a.from) - mins(b.from));
  D.subjects.forEach(x => { if (!P.subjects.some(y => y.n === x.n)) P.subjects.push(x); });
  P.week = D.week;
  save(); rerender(['plan']); plSel = null; plRefresh();
  toast('Standard-Stundenplan geladen.', 'Rückgängig', () => { P.periods = JSON.parse(per); P.subjects = JSON.parse(sub); plUndoDo(); rerender(['plan']); });
}
$('#plWh').addEventListener('click', e => {
  if (e.target.closest('[data-a=std]')) { plStd(); return; }
  const b = e.target.closest('[data-a=wdel]'); if (!b || !plWk) return;
  const k = plWk;
  plSnap(); delete S.plan.weeks[k]; plWk = null; plSel = null; save(); rerender(['plan']); plRefresh();
  toast(`${wkName(k2d(k))} entfernt.`, 'Rückgängig', () => { plUndoDo(); if (S.plan.weeks[k]) { plWk = k; plRefresh(); } rerender(['plan']); });
});
/* Wochen hinzufügen: Wochen ankreuzen, dann mit Grundplan, Kopie oder leer beginnen */
const dW = $('#dlgW');
let addW = null, addFrom = 'tpl';
function openAddWeek() {
  addW = { sel: new Set(), from: addFrom, n: 0 };
  const now = monOf(today0()), ks = Object.keys(S.plan.weeks).sort();
  /* Vorschlag: die erste noch nicht geplante Schulwoche ab heute (keine Ferienwoche) */
  for (let m = now, i = 0; i < 60; i++, m = addD(m, 7)) if (!freeWeek(m) && !S.plan.weeks[dkey(m)]) { addW.sel.add(dkey(m)); break; }
  addW.n = Math.max(20, ks.length ? Math.round((k2d(ks[ks.length - 1]) - now) / 6048e5) + 6 : 0);
  fillAddWeek(); dW.showModal();
  const c = $('#wList .on input:checked'); if (c) c.closest('label').scrollIntoView({ block: 'nearest' });
}
/* Wochen ab der aktuellen Woche, Ferienwochen als Trenner */
function addWeeks() {
  const out = []; let m = monOf(today0());
  for (let i = 0; i < addW.n; i++, m = addD(m, 7)) out.push(m);
  return out;
}
function fillAddWeek() {
  const ks = Object.keys(S.plan.weeks).sort(), sel = [...addW.sel].sort();
  /* Vorherige Woche: die letzte geplante Woche vor der ersten neuen */
  const src = sel.length ? ks.filter(x => x < sel[0]).pop() : ks[ks.length - 1];
  const now = dkey(monOf(today0()));
  let last = null;
  $('#wList').innerHTML = addWeeks().map(m => {
    const k = dkey(m), hw = holWeek(m);
    if (hw.every(Boolean)) {
      const n = hw[0].n; if (last === n) return ''; last = n;
      return `<div class="wlh">${esc(n)} <small>${esc(DMF.format(k2d(hw[0].a)))} – ${esc(DMF.format(k2d(hw[0].b)))}</small></div>`;
    }
    last = null;
    const has = !!S.plan.weeks[k], free = [...new Set(hw.filter(Boolean).map(x => x.n))];
    return `<label class="cb xwr${has ? ' dis' : ''}"><input type="checkbox" value="${k}"${has || addW.sel.has(k) ? ' checked' : ''}${has ? ' disabled' : ''}><span><b>KW ${kwOf(m)}</b> <span>${esc(wkRange(m, true))}${k === now ? ' · diese Woche' : ''}${free.length ? ' · ' + esc(free.join(', ')) + ' frei' : ''}</span></span>${has ? `<button type="button" class="lnk" data-go="${k}">geplant, öffnen</button>` : ''}</label>`;
  }).join('');
  $('#wFrom').innerHTML = `<button type="button" data-f="tpl">Grundplan einfügen</button><button type="button" data-f="prev">Vorherige Woche duplizieren</button><button type="button" data-f="none">Leer</button>`;
  $('#wFromH').textContent = addW.from === 'prev'
    ? (src ? `Jede neue Woche wird eine Kopie der Woche davor, die erste eine Kopie von ${wkName(k2d(src))} (ohne Themen). Ferientage werden mit dem Grundplan aufgefüllt.` : 'Vor dieser Woche ist noch keine Woche geplant. Die erste Woche bekommt den Grundplan, jede weitere wird eine Kopie der Woche davor.')
    : addW.from === 'tpl' ? 'Jede neue Woche beginnt mit dem Grundplan.' : 'Die Wochen beginnen ohne Lektionen.';
  $$('#wFrom button').forEach(b => b.classList.toggle('on', b.dataset.f === addW.from));
  const n = addW.sel.size;
  $('#wGo').textContent = n === 1 ? 'Woche hinzufügen' : n ? `${n} Wochen hinzufügen` : 'Wochen hinzufügen';
  $('#wGo').disabled = !n;
}
dW.addEventListener('change', e => {
  const i = e.target.closest('#wList input'); if (!i) return;
  if (i.checked) addW.sel.add(i.value); else addW.sel.delete(i.value);
  fillAddWeek();
});
dW.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.go) { e.preventDefault(); plWk = b.dataset.go; plSel = null; dW.close(); plRefresh(); return; }
  if (b.dataset.f) { addW.from = b.dataset.f; fillAddWeek(); }
  const a = b.dataset.wa; if (!a) return;
  if (a === 'more') { addW.n += 20; fillAddWeek(); return; }
  if (a === 'none') { addW.sel.clear(); fillAddWeek(); return; }
  /* Ab der ersten angekreuzten (sonst ersten freien) Woche bis zu den nächsten Ferien bzw. Sommerferien */
  const n0 = addW.n; addW.n = Math.max(addW.n, 60);
  const ws = addWeeks(), first = [...addW.sel].sort()[0];
  let i = first ? ws.findIndex(m => dkey(m) === first) : ws.findIndex(m => !freeWeek(m) && !S.plan.weeks[dkey(m)]);
  if (i < 0) i = 0;
  for (; i < ws.length; i++) {
    const m = ws[i];
    if (freeWeek(m)) { if (a === 'next' || /sommer/i.test(holWeek(m)[0].n)) break; continue; }
    if (!S.plan.weeks[dkey(m)]) addW.sel.add(dkey(m));
  }
  addW.n = Math.max(n0, i + 2);
  fillAddWeek();
});
$('#wGo').onclick = () => {
  const ks = [...addW.sel].filter(k => !S.plan.weeks[k]).sort(); if (!ks.length) return;
  plSnap();
  const f = addFrom = addW.from;
  ks.forEach(k => {
    /* Vorherige Woche: die letzte geplante Woche davor (auch eine gerade eben hinzugefügte) */
    const pk = f === 'prev' && Object.keys(S.plan.weeks).filter(x => x < k).sort().pop();
    const base = f === 'none' ? {} : pk ? S.plan.weeks[pk].d : S.plan.week;
    const m = k2d(k), d = JSON.parse(JSON.stringify(base || {})), hw = holWeek(m);
    /* Tage, die in der kopierten Woche Ferien waren, kommen aus dem Grundplan */
    if (pk) holWeek(k2d(pk)).forEach((h, i) => { if (h) { if (S.plan.week[i + 1]) d[i + 1] = JSON.parse(JSON.stringify(S.plan.week[i + 1])); else delete d[i + 1]; } });
    for (let i = 0; i < 5; i++) {
      /* Ferientage bleiben leer */
      if (hw[i]) { delete d[i + 1]; continue; }
      /* Einzelne Tagesänderungen, die schon auf der Tafel gemacht wurden, in die Woche übernehmen */
      const dd = S.plan.days[dkey(addD(m, i))];
      if (dd && dd.sub) { const r = d[i + 1] = d[i + 1] || {}; Object.entries(dd.sub).forEach(([pid, c]) => { if (c) r[pid] = c; else delete r[pid]; }); delete dd.sub; }
    }
    S.plan.weeks[k] = { d };
  });
  save(); rerender(['plan']);
  plWk = ks[0]; plSel = null; dW.close(); plRefresh();
  if (ks.length > 1) toast(`${ks.length} Wochen hinzugefügt.`);
};

/* ---------- Als PDF exportieren ---------- */
const dX = $('#dlgX'), PDFK = 'klassenbildschirm.pdf';
const pdfOpt = () => { try { return Object.assign({ x: true, n: true }, JSON.parse(localStorage.getItem(PDFK) || '{}')); } catch (e) { return { x: true, n: true }; } };
function fillX() {
  const ks = Object.keys(S.plan.weeks).sort(), now = dkey(monOf(today0())), o = pdfOpt();
  let on = ks.filter(k => k >= now); if (!on.length) on = ks;
  const row = (k, lbl, sub) => `<label class="cb xwr"><input type="checkbox" value="${k}"${(k ? on.includes(k) : !ks.length) ? ' checked' : ''}><span><b>${esc(lbl)}</b>${sub ? ` <span>${esc(sub)}</span>` : ''}</span></label>`;
  $('#xWeeks').innerHTML = row('', 'Grundplan', 'jede Woche') + ks.map(k => row(k, wkName(k2d(k)), wkRange(k2d(k), true) + (S.plan.weeks[k].n ? ' · ' + S.plan.weeks[k].n : ''))).join('');
  $('#xTopic').checked = o.x; $('#xNote').checked = o.n;
}
$('#plPdf').onclick = () => { fillX(); dX.showModal(); };
dX.addEventListener('click', e => {
  const b = e.target.closest('[data-xa]'); if (!b) return;
  $$('#xWeeks input').forEach(i => { i.checked = b.dataset.xa === 'all'; });
});
$('#xGo').onclick = async () => {
  const keys = $$('#xWeeks input:checked').map(i => i.value);
  if (!keys.length) { toast('Bitte mindestens eine Woche wählen.'); return; }
  const o = { x: $('#xTopic').checked, n: $('#xNote').checked };
  localStorage.setItem(PDFK, JSON.stringify(o));
  const g = $('#xGo'); g.disabled = true; g.textContent = 'PDF wird erstellt …';
  try {
    if (!window.jspdf) await loadScript('lib/jspdf/jspdf.umd.min.js');
    pdfMake(keys, o);
    dX.close(); toast('PDF ist erstellt.');
  } catch (err) {
    console.error(err); toast('Die PDF konnte nicht erstellt werden. Bitte Seite neu laden und nochmals versuchen.');
  } finally { g.disabled = false; g.textContent = 'PDF erstellen'; }
};
function pdfMake(keys, opt) {
  const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  const PW = 297, PH = 210, M = 11, GAP = 1.3, TW = 15, CW = (PW - 2 * M - TW - 5 * GAP) / 5;
  const ROWS = dayRows(), nL = ROWS.filter(p => !p.brk).length, nB = ROWS.length - nL, BH = 5.2, HH = 8.5;
  const TOP = M + 16, BOT = PH - M - 7;
  const LH = Math.min(28, (BOT - TOP - HH - GAP - nB * (BH + GAP) - nL * GAP) / Math.max(1, nL));
  /* Die PDF-Standardschrift kennt nur westeuropäische Zeichen: Akzente vereinfachen, Emojis weglassen */
  const OK = /^[\x20-\x7e\xa0-\xff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]+$/;
  const T = v => [...String(v == null ? '' : v).replace(/\s*\n\s*/g, ' / ').replace(/\s/g, ' ')].map(ch => OK.test(ch) ? ch : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).filter(ch => OK.test(ch)).join('').replace(/ {2,}/g, ' ').trim();
  const mix = (hex, a) => hex2rgb(hex).map(v => Math.round(v * a + 255 * (1 - a)));
  const ink = () => doc.setTextColor(16, 24, 40), grey = () => doc.setTextColor(102, 112, 133);
  const font = (st, pt) => { doc.setFont('helvetica', st); doc.setFontSize(pt); };
  const lhOf = pt => pt * .3528 * 1.16;
  const fit = (s, w) => { if (doc.getTextWidth(s) <= w) return s; while (s && doc.getTextWidth(s + '…') > w) s = s.slice(0, -1); return s.trimEnd() + '…'; };
  const lines = (s, w, max) => { if (max < 1 || !s) return []; const L = doc.splitTextToSize(s, w); if (L.length > max) { L.length = max; L[max - 1] = fit(L[max - 1] + ' …', w); } return L; };
  const D = [1, 2, 3, 4, 5], made = new Date(), madeS = `${pad(made.getDate())}.${pad(made.getMonth() + 1)}.${made.getFullYear()}`;
  const title = T(S.plan.title || 'Stundenplan');
  function lesson(x, y, w, h, c, topic) {
    const sj = c.s.map(subj), two = sj.length > 1, tea = (c.t || []).map(teacher).filter(Boolean), other = tea.filter(t => !t.main);
    const tc = tea.length > 1 ? tea.slice(0, 2).map(t => okColor(t.c)) : other.length ? [okColor(other[0].c)] : [];
    const R = 1.6;
    doc.setFillColor(...(tc[0] ? mix(tc[0], .2) : [255, 255, 255])); doc.roundedRect(x, y, w, h, R, R, 'F');
    if (tc[1]) { doc.setFillColor(...mix(tc[1], .2)); doc.roundedRect(x + w / 2, y, w / 2, h, R, R, 'F'); doc.rect(x + w / 2, y, R, h, 'F'); }
    doc.setDrawColor(208, 213, 221); doc.setLineWidth(.2); doc.roundedRect(x, y, w, h, R, R, 'S');
    /* Farbbalken des Fachs, bei Halbklassen zweigeteilt */
    const bh = (h - 1.8) / (two ? 2 : 1);
    sj.slice(0, 2).forEach((s, i) => { doc.setFillColor(okColor(s.c)); doc.roundedRect(x + .9, y + .9 + i * bh, 1.3, bh, .5, .5, 'F'); });
    const tx = x + 3.5, tw = w - 3.5 - 1.6;
    let cy = y + 1.2;
    font('bold', 9.5); ink();
    const nm = fit(T(sj.map(s => two ? s.k || s.n : s.n).join(' | ')), tw), nw = doc.getTextWidth(nm), L1 = lhOf(9.5);
    doc.text(nm, tx, cy, { baseline: 'top' });
    let end = cy + L1;
    /* Etiketten: Lehrpersonen, Team-Teaching, Halle, Zusatz, Hinweise */
    const bad = [...(tea.length > 1 ? tea : other).map(t => ({ t: t.k || t.n, f: okColor(t.c), c: onColor(okColor(t.c)) })),
      ...(tea.length > 1 ? [{ t: 'TT', f: '#101828', c: '#ffffff' }] : []),
      ...(c.h ? [{ t: c.h, f: '#fff1c2', c: '#101828', s: '#e0b400' }] : []),
      ...(c.z ? [{ t: c.z, f: '#ffffff', c: '#101828', s: '#c4cad4' }] : []),
      ...(opt.n ? (c.g || []).map(g => ({ t: g, f: '#e8edff', c: '#2f3fae' })) : [])];
    /* Etiketten stehen rechts neben dem Fach und brechen bei Bedarf um */
    if (bad.length) {
      font('bold', 6.8); const bH = 3.2;
      let bx = tx + nw + 1.8, by = cy + (L1 - bH) / 2 - .35;
      for (const b of bad) {
        const t = T(b.t), bw = Math.min(doc.getTextWidth(t) + 1.8, tw);
        if (bx > tx && bx + bw > tx + tw) { bx = tx; by = Math.max(by + bH, cy + L1) + .6; }
        if (by + bH > y + h - .8) break;
        doc.setFillColor(b.f); if (b.s) { doc.setDrawColor(b.s); doc.setLineWidth(.15); }
        doc.roundedRect(bx, by, bw, bH, .8, .8, b.s ? 'FD' : 'F');
        doc.setTextColor(b.c); doc.text(fit(t, bw - 1.8), bx + .9, by + bH / 2, { baseline: 'middle' });
        end = Math.max(end, by + bH); bx += bw + .8;
      }
    }
    cy = end + .5;
    const room = y + h - .9 - cy, tl = opt.x && topic ? T(topic) : '', nt = opt.n && c.n ? T(c.n) : '';
    font('normal', 8.3);
    const lt = lhOf(8.3), ln = lhOf(7.3);
    /* Das Thema hat Vorrang, die Notiz bekommt den Rest (mindestens eine Zeile, wenn Platz ist) */
    let nT = Math.min(tl ? doc.splitTextToSize(tl, tw).length : 0, Math.floor(room / lt));
    if (nt && nT > 1 && room - nT * lt < ln) nT = Math.max(1, Math.floor((room - ln) / lt));
    const tL = lines(tl, tw, nT);
    ink(); tL.forEach((s, i) => doc.text(s, tx, cy + i * lt, { baseline: 'top' }));
    cy += tL.length * lt;
    if (nt) {
      font('italic', 7.3); doc.setTextColor(71, 84, 103);
      lines('Notiz: ' + nt, tw, Math.floor((y + h - .9 - cy) / ln)).forEach((s, i) => doc.text(s, tx, cy + i * ln, { baseline: 'top' }));
    }
  }
  keys.forEach((k, pi) => {
    if (pi) doc.addPage();
    const m = k ? k2d(k) : null, W = k ? S.plan.weeks[k].d : S.plan.week;
    /* Kopf */
    font('bold', 17); ink();
    const h1 = k ? `KW ${kwOf(m)}` : 'Grundplan';
    doc.text(h1, M, M + 6);
    const hx = M + doc.getTextWidth(h1) + 3.5;
    font('normal', 11.5); doc.setTextColor(52, 64, 84);
    doc.text(T(k ? wkRange(m, true) : 'gilt für jede Woche, die nicht extra geplant ist'), hx, M + 6);
    font('bold', 11.5); ink(); doc.text(fit(title, 90), PW - M, M + 6, { align: 'right' });
    const wn = k && S.plan.weeks[k].n ? T(S.plan.weeks[k].n) : '';
    if (wn) { font('normal', 10); ink(); doc.text(fit(wn, PW - 2 * M), M, M + 12); }
    /* Tage */
    D.forEach((wd, i) => {
      const x = M + TW + GAP + i * (CW + GAP);
      doc.setFillColor(238, 241, 245); doc.roundedRect(x, TOP, CW, HH, 1.6, 1.6, 'F');
      const dt = k ? addD(m, wd - 1) : null, lbl = WD[wd], sub = dt ? ` ${dt.getDate()}.${dt.getMonth() + 1}.` : '';
      font('bold', 10); const a = doc.getTextWidth(lbl); font('normal', 10); const b2 = doc.getTextWidth(sub);
      const sx = x + (CW - a - b2) / 2;
      font('bold', 10); ink(); doc.text(lbl, sx, TOP + HH / 2, { baseline: 'middle' });
      if (sub) { font('normal', 10); grey(); doc.text(sub, sx + a, TOP + HH / 2, { baseline: 'middle' }); }
    });
    let y = TOP + HH + GAP;
    ROWS.forEach(p => {
      if (p.brk) {
        font('bold', 7.5); grey();
        const s = `${T(p.brk)}  ${p.from}–${p.to}`;
        doc.text(s, M + TW + GAP, y + BH / 2, { baseline: 'middle' });
        doc.setDrawColor(228, 231, 236); doc.setLineWidth(.25);
        doc.line(M + TW + GAP + doc.getTextWidth(s) + 2.5, y + BH / 2, PW - M, y + BH / 2);
        y += BH + GAP; return;
      }
      font('bold', 9.5); ink(); doc.text(p.from, M, y + 1.4, { baseline: 'top' });
      font('normal', 8); grey(); doc.text(p.to, M, y + 1.4 + lhOf(9.5), { baseline: 'top' });
      D.forEach((wd, i) => {
        const x = M + TW + GAP + i * (CW + GAP), c = (W[wd] || {})[p.id];
        if (c && c.s && c.s.length) {
          const dk = k ? dkey(addD(m, wd - 1)) : null;
          lesson(x, y, CW, LH, c, dk ? ((S.plan.days[dk] || {}).txt || {})[p.id] : '');
        } else { doc.setFillColor(247, 248, 250); doc.roundedRect(x, y, CW, LH, 1.6, 1.6, 'F'); }
      });
      y += LH + GAP;
    });
    /* Fuss: Lehrpersonen und Seitenzahl */
    let lx = M; const ly = PH - M - 1.5;
    font('bold', 7.5); grey(); doc.text('Lehrpersonen:', lx, ly); lx += doc.getTextWidth('Lehrpersonen:') + 2.5;
    font('normal', 7.5);
    S.plan.teachers.forEach(t => {
      const s = T(`${t.n}${t.k ? ' (' + t.k + ')' : ''}${t.main ? ', Klasse' : ''}`), w2 = doc.getTextWidth(s);
      if (lx + w2 + 5 > PW - M - 60) return;
      doc.setFillColor(okColor(t.c)); doc.circle(lx + 1.2, ly - 1, 1.2, 'F'); ink(); doc.text(s, lx + 3.2, ly); lx += w2 + 7;
    });
    grey(); doc.text(`TT = Team-Teaching · Erstellt am ${madeS} · Seite ${pi + 1} von ${keys.length}`, PW - M, ly, { align: 'right' });
  });
  const kws = keys.filter(Boolean).map(k => kwOf(k2d(k)));
  const name = `Stundenplan ${title}${kws.length ? ' KW ' + (kws.length > 1 ? kws[0] + '-' + kws[kws.length - 1] : kws[0]) : ' Grundplan'}`.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  doc.setProperties({ title: name, creator: 'Klassen-Tafel' });
  doc.save(name + '.pdf');
}
/* Lehrpersonen verwalten */
const dT = $('#dlgT');
function fillT() {
  $('#tList').innerHTML = S.plan.teachers.map((t, i) => `<div class="prow" data-i="${i}"><input class="clr" type="color" data-k="c" value="${okColor(t.c)}" aria-label="Farbe"><input class="in" type="text" data-k="n" value="${esc(t.n)}" aria-label="Name" autocomplete="off"><input class="in kz" type="text" data-k="k" value="${esc(t.k || '')}" maxlength="4" aria-label="Kürzel"><label class="cb" title="Klassenlehrperson (ohne Farbmarkierung)"><input type="radio" name="tmain" data-k="main"${t.main ? ' checked' : ''}>Klasse</label><button class="mb" type="button" data-a="del" aria-label="Entfernen">${ic('trash')}</button></div>`).join('');
}
$('#plTeachEdit').onclick = () => { fillT(); dT.showModal(); };
$('#tList').addEventListener('change', e => {
  const r = e.target.closest('.prow'); if (!r) return;
  const t = S.plan.teachers[+r.dataset.i], k = e.target.dataset.k, v = e.target.value.trim();
  if (k === 'c') t.c = okColor(v);
  if (k === 'n') t.n = v || 'Lehrperson';
  if (k === 'k') t.k = v.slice(0, 4) || t.n.slice(0, 2);
  if (k === 'main') S.plan.teachers.forEach(x => { if (x === t) x.main = true; else delete x.main; });
  save();
});
$('#tList').addEventListener('click', e => {
  const b = e.target.closest('[data-a=del]'); if (!b) return;
  if (S.plan.teachers.length < 2) { toast('Mindestens eine Lehrperson muss bleiben.'); return; }
  const t = S.plan.teachers.splice(+b.closest('.prow').dataset.i, 1)[0];
  if (t.main) S.plan.teachers[0].main = true;
  cellsOf(S.plan).forEach(c => { if (c.t) { c.t = c.t.filter(x => x !== t.id); if (!c.t.length) delete c.t; } });
  save(); fillT();
});
$('#tAdd').onclick = () => {
  S.plan.teachers.push({ id: 't' + uid(), n: 'Neue Lehrperson', k: 'NL', c: GC[(S.plan.teachers.length + 3) % GC.length] });
  save(); fillT(); const ins = $$('#tList [data-k=n]'); ins[ins.length - 1].select();
};
dT.addEventListener('close', () => { save(); plRefresh(); rerender(['plan']); });

/* ---------- Meine To-dos: nur für die Lehrperson, standardmässig zu ---------- */
const lpEl = $('#lp'), lpList = $('#lpList'), lpIn = $('#lpIn');
function lpBadge() {
  const n = S.lp.filter(i => !i.done).length, b = $('#bLp .bdg');
  b.textContent = n > 99 ? '99+' : n; b.hidden = !n;
  $('#bLp').title = n ? `Meine To-dos: ${n} offen (Taste L)` : 'Meine To-dos (Taste L)';
}
function lpDraw() {
  lpList.innerHTML = S.lp.map((it, i) => `<li class="lpi${it.done ? ' done' : ''}${it.star ? ' star' : ''}" data-i="${i}"><button class="lpk" type="button" data-a="tog" aria-label="${it.done ? 'Wieder offen' : 'Erledigt'}">${ic('check')}</button><span class="lpt"></span><span class="tdo"><button class="mb${it.star ? ' on' : ''}" type="button" data-a="star" aria-label="Wichtig" title="Wichtig">${ic('star')}</button><button class="mb" type="button" data-a="up" aria-label="Nach oben">${ic('up')}</button><button class="mb" type="button" data-a="down" aria-label="Nach unten">${ic('down')}</button><button class="mb" type="button" data-a="del" aria-label="Löschen">${ic('trash')}</button></span></li>`).join('')
    || '<li class="lpe">Hier notierst du, was nur du sehen sollst: Kopien machen, Eltern anrufen, Material holen. Die Klasse sieht davon nichts, solange die Liste zu ist.</li>';
  $$('.lpt', lpList).forEach((s, i) => { editable(s); s.textContent = S.lp[i].t; });
  const open = S.lp.filter(i => !i.done).length, done = S.lp.length - open;
  $('#lpCount').textContent = S.lp.length ? `${open} offen${done ? `, ${done} erledigt` : ''}` : '';
  $('#lpClean').hidden = !done;
  lpBadge();
}
function lpPriv() {
  lpEl.classList.toggle('priv', !!S.lpPriv);
  const b = $('#lpEye'); b.innerHTML = ic(S.lpPriv ? 'eyeoff' : 'eye');
  b.classList.toggle('on', !!S.lpPriv);
  b.title = S.lpPriv ? 'Sichtschutz ist an: Einträge erst beim Darüberfahren lesbar' : 'Sichtschutz einschalten (Einträge verwischen)';
  b.setAttribute('aria-label', b.title);
}
function lpOpen(v) {
  lpEl.classList.toggle('open', v); lpEl.inert = !v;
  $('#bLp').classList.toggle('on', v); $('#bLp').setAttribute('aria-expanded', v);
  if (!v && lpEl.contains(document.activeElement)) document.activeElement.blur();
}
lpList.addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const i = +b.closest('li').dataset.i, a = b.dataset.a, it = S.lp;
  if (a === 'tog') it[i].done = !it[i].done;
  if (a === 'star') it[i].star = !it[i].star;
  if (a === 'del') { const gone = it.splice(i, 1)[0]; toast('Eintrag gelöscht.', 'Rückgängig', () => { S.lp.splice(i, 0, gone); save(); lpDraw(); }); }
  if (a === 'up' && i > 0) [it[i - 1], it[i]] = [it[i], it[i - 1]];
  if (a === 'down' && i < it.length - 1) [it[i + 1], it[i]] = [it[i], it[i + 1]];
  save(); lpDraw();
});
lpList.addEventListener('input', e => { const s = e.target.closest('.lpt'); if (s) { S.lp[+s.closest('li').dataset.i].t = s.textContent; save(); } });
lpList.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.lpt')) { e.preventDefault(); e.target.blur(); } });
lpList.addEventListener('focusout', e => { const s = e.target.closest('.lpt'); if (s && !s.textContent.trim()) { S.lp.splice(+s.closest('li').dataset.i, 1); save(); lpDraw(); } });
$('#lpForm').addEventListener('submit', e => {
  e.preventDefault();
  const t = lpIn.value.trim(); if (!t) return;
  S.lp.push({ t, done: false }); lpIn.value = ''; save(); lpDraw();
  lpList.lastElementChild && lpList.lastElementChild.scrollIntoView({ block: 'nearest' });
});
$('#lpClean').onclick = () => { S.lp = S.lp.filter(i => !i.done); save(); lpDraw(); };
$('#lpEye').onclick = () => { S.lpPriv = !S.lpPriv; save(); lpPriv(); };
$('#lpX').innerHTML = ic('x');
$('#lpX').onclick = () => lpOpen(false);
$('#lpForm button').innerHTML = ic('plus');
lpEl.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); lpOpen(false); } });
$('#bLp').innerHTML = `<span class="dt">${ic('clip')}<b class="bdg" hidden></b></span>Meine To-dos`;
$('#bLp').onclick = () => lpOpen(!lpEl.classList.contains('open'));
/* ---------- Konto: Login mit Google (Firebase) ---------- */
const dA = $('#dlgA'), accEl = $('#acc');
const fbReady = () => !!(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey && window.FIREBASE_CONFIG.projectId);
const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.append(s); });
let fbP = null, justLogged = false;
function fbInit() {
  if (!fbReady()) return Promise.resolve(null);
  return fbP || (fbP = (async () => {
    await loadScript('lib/firebase/firebase-app-compat.js');
    await Promise.all([loadScript('lib/firebase/firebase-auth-compat.js'), loadScript('lib/firebase/firebase-firestore-compat.js')]);
    const app = window.firebase.initializeApp(window.FIREBASE_CONFIG);
    fb = { auth: app.auth(), db: app.firestore() };
    fb.auth.onAuthStateChanged(onUser);
    return fb;
  })().catch(e => { fbP = null; cloud('err', 'Die Login-Dateien konnten nicht geladen werden. Bitte Seite neu laden.'); throw e; }));
}
const ref = () => fb.db.collection('tafeln').doc(fbUser.uid);
function errText(e) {
  const c = (e && e.code) || '';
  if (/permission-denied/.test(c)) return 'Keine Berechtigung. Sind die Firestore-Regeln eingetragen? (siehe Anleitung)';
  if (/not-found/.test(c)) return 'Die Firestore-Datenbank fehlt. Bitte in Firebase unter „Firestore Database“ anlegen.';
  if (/unavailable|network/.test(c)) return 'Keine Verbindung zum Konto. Es wird automatisch erneut versucht.';
  return 'Speichern im Konto fehlgeschlagen' + (c ? ' (' + c + ')' : '') + '.';
}
function cloud(s, msg) { cloudSt = { s, msg, t: s === 'ok' ? Date.now() : cloudSt.t }; accountUI(); dockAcc(); }
const editing = () => { const a = document.activeElement; return !!(a && a !== document.body && a.closest && a.closest('input,textarea,select,[contenteditable]')); };
function applyRemote(str) {
  let ns; try { ns = normalize(JSON.parse(str)); } catch (e) { ns = null; }
  if (!ns) return false;
  const bgChanged = JSON.stringify(ns.bg) !== JSON.stringify(S.bg);
  live.forEach(o => { o.cleanups.forEach(f => { try { f(); } catch (e) { /* egal */ } }); o.el.remove(); });
  live.clear();
  Object.keys(S).forEach(k => { delete S[k]; });
  Object.assign(S, ns);
  S.plan = planFix(S.plan);
  closePop();
  applyLook();
  S.widgets.forEach(mount);
  empty();
  lpDraw(); lpPriv(); plRefresh();
  S.dock = S.dock !== false; $('#dock').hidden = !S.dock; $('#dockTab').hidden = S.dock;
  if (bgChanged) setMedia(); else look();
  lastCloud = JSON.stringify(S);
  writeLocal();
  shAfterTafel();
  return true;
}
/* Änderungen von einem anderen Gerät warten, solange hier gerade getippt wird */
let lastKey = 0, remoteT = 0;
document.addEventListener('input', () => { lastKey = Date.now(); }, true);
function tryRemote() {
  clearTimeout(remoteT);
  if (!pendingRemote) return;
  if (editing() && Date.now() - lastKey < 5000) { remoteT = setTimeout(tryRemote, 2000); return; }
  const s = pendingRemote; pendingRemote = null;
  if (applyRemote(s)) toast('Die Tafel wurde von einem anderen Gerät aktualisiert.');
}
function queueRemote(str) { pendingRemote = str; tryRemote(); }
document.addEventListener('focusout', () => { remoteT = setTimeout(tryRemote, 80); });
async function pushCloud() {
  clearTimeout(cloudT); cloudT = 0;
  if (!fbUser || !fb) return;
  S.vp = [innerWidth, innerHeight];
  const st = JSON.stringify(S);
  if (st === lastCloud) return;
  if (st.length > 900000) { cloud('err', 'Die Tafel ist zu groß fürs Konto, meist wegen einer großen Zeichnung. Lösche die Zeichnung oder einen Teil davon.'); return; }
  cloud('sync');
  try { await ref().set({ state: st, by: CID, updated: window.firebase.firestore.FieldValue.serverTimestamp() }); lastCloud = st; cloud('ok'); }
  catch (e) { cloud('err', errText(e)); }
}
async function onUser(u) {
  if (GUEST) return;
  fbUser = u;
  if (unsub) { unsub(); unsub = null; }
  if (!u) { cloud('off'); return; }
  cloud('sync');
  try {
    const snap = await ref().get();
    const st = snap.exists ? (snap.data() || {}).state : null;
    if (st) {
      const mine = JSON.stringify(S);
      if (st !== mine && applyRemote(st)) {
        if (justLogged) toast('Deine gespeicherte Tafel wurde geladen.', 'Rückgängig', () => { applyRemote(mine); lastCloud = ''; pushCloud(); });
        else toast('Tafel aus deinem Konto geladen.');
      }
      lastCloud = JSON.stringify(S);
    } else { lastCloud = ''; await pushCloud(); }
    justLogged = false;
    unsub = ref().onSnapshot(s => {
      if (s.metadata.hasPendingWrites) return;
      const v = s.data();
      if (!v || !v.state || v.by === CID || v.state === lastCloud) return;
      queueRemote(v.state);
    }, e => cloud('err', errText(e)));
    if (cloudSt.s !== 'err') cloud('ok');
  } catch (e) { cloud('err', errText(e)); }
}
function login() {
  if (!fb) { fbInit().then(f => { if (f) toast('Bereit. Bitte noch einmal auf „Mit Google anmelden“ tippen.'); }).catch(() => {}); return; }
  justLogged = true;
  fb.auth.signInWithPopup(new window.firebase.auth.GoogleAuthProvider()).then(() => { if (dA.open) dA.close(); }).catch(e => {
    justLogged = false;
    const c = (e && e.code) || '';
    toast(c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' ? 'Anmeldung abgebrochen.'
      : c === 'auth/popup-blocked' ? 'Das Anmeldefenster wurde blockiert. Bitte Pop-ups für diese Seite erlauben.'
      : c === 'auth/unauthorized-domain' ? 'Diese Adresse ist in Firebase noch nicht freigegeben (Authentication → Settings → Authorized domains).'
      : 'Anmeldung fehlgeschlagen' + (c ? ' (' + c + ')' : '') + '.');
  });
}
async function logout() {
  if (!fb) return;
  try { await pushCloud(); } catch (e) { /* trotzdem abmelden */ }
  if (unsub) { unsub(); unsub = null; }
  try { await fb.auth.signOut(); } catch (e) { /* egal */ }
  try { await idb.set('bg', null); } catch (e) { /* egal */ }
  applyRemote(JSON.stringify(defaults()));
  lastCloud = '';
  if (dA.open) dA.close();
  toast('Abgemeldet. Die Tafel ist von diesem Gerät entfernt und bleibt in deinem Konto.');
}
function accountUI() {
  const s = cloudSt;
  if (!fbReady()) {
    accEl.innerHTML = '<p class="hint">Der Login ist noch nicht eingerichtet. Sobald die Firebase-Zugangsdaten in der Datei <b>firebase-config.js</b> stehen, erscheint hier „Mit Google anmelden“.</p><p class="hint small">Bis dahin bleibt die Tafel automatisch in diesem Browser gespeichert.</p>';
    return;
  }
  if (!fbUser) {
    accEl.innerHTML = `<p class="hint">Melde dich mit deinem Google-Konto an. Deine Tafel mit allen Fenstern, Aufgaben, Klassenlisten und dem Design wird dann in deinem Konto gespeichert und ist an jedem Gerät wieder da.</p>
      ${s.s === 'err' ? `<p class="msg err">${esc(s.msg)}</p>` : ''}
      <button class="btn wide" type="button" data-a="login">${ic('login')}Mit Google anmelden</button>
      <p class="hint small">Eigene Hintergrund-Dateien (Video oder Bild) bleiben auf dem Gerät, auf dem du sie gewählt hast. YouTube-Links und Farben werden mitgespeichert.</p>`;
    return;
  }
  const name = fbUser.displayName || 'Lehrperson', mail = fbUser.email || '';
  const when = s.t ? new Date(s.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : '';
  const txt = { sync: 'Wird gespeichert …', ok: 'Im Konto gespeichert' + (when ? ' um ' + when + ' Uhr' : ''), err: s.msg || 'Fehler beim Speichern', off: '' }[s.s] || '';
  accEl.innerHTML = `<div class="who"><span class="av">${esc((name.trim()[0] || '?').toUpperCase())}</span><div><b>${esc(name)}</b><span>${esc(mail)}</span></div></div>
    <p class="msg ${s.s === 'ok' ? 'ok' : s.s === 'err' ? 'err' : ''}">${esc(txt)}</p>
    <p class="hint small">Alles, was du an der Tafel änderst, wird automatisch in deinem Konto gespeichert. An einem anderen Gerät meldest du dich einfach wieder an.</p>
    <div class="frm sb"><button class="btn g" type="button" data-a="logout">Abmelden</button><button class="btn" type="button" data-a="sync">Jetzt speichern</button></div>
    <p class="hint small">Beim Abmelden wird die Tafel von diesem Gerät entfernt. Das ist wichtig an gemeinsam genutzten Schulcomputern.</p>`;
}
function dockAcc() {
  const b = $('#bAcc');
  if (fbUser) {
    const first = (fbUser.displayName || 'Konto').split(' ')[0];
    b.innerHTML = tile('user') + esc(first.length > 11 ? 'Konto' : first);
    b.style.setProperty('--tc', cloudSt.s === 'err' ? '#f0433a' : '#12a150');
    b.title = cloudSt.s === 'err' ? cloudSt.msg : 'Angemeldet, Tafel wird im Konto gespeichert';
  } else {
    b.innerHTML = tile('login') + 'Anmelden'; b.style.removeProperty('--tc'); b.title = 'Als Lehrperson anmelden';
  }
}
accEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'login') login();
  if (b.dataset.a === 'logout') logout();
  if (b.dataset.a === 'sync') { lastCloud = ''; pushCloud(); }
});
$('#bAcc').onclick = () => { accountUI(); dA.showModal(); };

/* ---------- Planer teilen: Link für alle, ohne Login (Firestore "planer/{id}") ---------- */
/* Geteilt werden Grundplan, Wochen, Tage mit „Was machen wir?“, Hinweise (Logo, IF …), Zeiten, Fächer und Lehrpersonen.
   Notizen (n) an Lektionen bleiben nur bei der Person, die geteilt hat. */
const dS = $('#dlgS'), shBody = $('#shBody'), PRIV = ['n'];
let shUnsub = null, shLast = '', shPending = null, shRT = 0, shSt = { s: '' }, shGone = false, shReady = false;
const shRef = id => fb.db.collection('planer').doc(id);
const shLink = id => location.origin + location.pathname + '#planer=' + id;
function shNewId() {
  const A = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', a = new Uint8Array(22);
  crypto.getRandomValues(a);
  return Array.from(a, b => A[b % A.length]).join('');
}
/* Alle Lektionen eines Plans mit ihrem Platz, z. B. "w/1/p3", "k2027-01-04/2/p5", "d2027-01-05/p2" */
function cellSlots(p, f) {
  const each = (pre, r) => Object.entries(r || {}).forEach(([pid, c]) => { if (c && typeof c === 'object') f(pre + pid, c); });
  Object.entries(p.week || {}).forEach(([wd, r]) => each(`w/${wd}/`, r));
  Object.entries(p.weeks || {}).forEach(([k, w]) => Object.entries((w && w.d) || {}).forEach(([wd, r]) => each(`k${k}/${wd}/`, r)));
  Object.entries(p.days || {}).forEach(([k, d]) => each(`d${k}/`, d && d.sub));
}
function shOut(p) {
  /* sv: Format des geteilten Plans. Ab 2 sind die Hinweise dabei. */
  const o = JSON.parse(JSON.stringify(p)); delete o.share; o.sv = 2;
  cellSlots(o, (k, c) => PRIV.forEach(x => { delete c[x]; }));
  return JSON.stringify(o);
}
function shErr(e) {
  const c = (e && e.code) || '';
  if (/permission-denied/.test(c)) return 'Keine Berechtigung. Sind die neuen Firestore-Regeln veröffentlicht? (siehe Anleitung)';
  if (/unavailable|network/.test(c)) return 'Keine Verbindung. Es wird automatisch erneut versucht.';
  return 'Speichern fehlgeschlagen' + (c ? ' (' + c + ')' : '') + '.';
}
function shState(s, msg) { shSt = { s, msg, t: s === 'ok' ? Date.now() : shSt.t }; shSub(); if (dS.open) shDlg(); }
function shSub() {
  const el = $('#plSub'); if (!el) return;
  const t = GUEST ? 'Geteilter Planer' : S.plan.title || 'Wochenplan';
  const st = !shId ? '' : shGone ? 'Link ungültig oder Teilen beendet'
    : shSt.s === 'err' ? shSt.msg : shSt.s === 'sync' ? 'wird gespeichert …' : shSt.s === 'load' ? 'wird geladen …' : GUEST ? 'Änderungen sehen alle mit dem Link' : 'geteilt, Änderungen sehen alle mit dem Link';
  el.textContent = st ? t + ' · ' + st : t;
  el.classList.toggle('err', !!shId && (shGone || shSt.s === 'err'));
  $('#plShare').innerHTML = ic('link') + (shId ? 'Geteilt' : 'Teilen');
  $('#plShare').classList.toggle('on', !!shId);
}
function shQueue() { if (!shId || shGone) return; clearTimeout(shT); shT = setTimeout(shPush, 700); }
async function shPush() {
  clearTimeout(shT); shT = 0;
  /* Erst senden, wenn der Stand vom Server da ist, sonst würde er überschrieben */
  if (!shId || shGone || !shReady || !fb) return;
  const id = shId, st = shOut(S.plan);
  if (st === shLast) return;
  if (st.length > 400000) { shState('err', 'Der Plan ist zu groß zum Teilen.'); return; }
  shState('sync');
  try { await shRef(id).set({ plan: st, by: CID, updated: window.firebase.firestore.FieldValue.serverTimestamp() }); if (id === shId) { shLast = st; shState('ok'); } }
  catch (e) { shState('err', shErr(e)); }
}
/* Plan vom Server übernehmen. Eigene Hinweise und Notizen bleiben am selben Platz erhalten. */
function shIn(str) {
  let np; try { np = JSON.parse(str); } catch (e) { return false; }
  if (!np || !Array.isArray(np.periods) || !Array.isArray(np.subjects)) return false;
  if (!GUEST) {
    /* Ältere geteilte Pläne hatten noch keine Hinweise: dann die eigenen behalten */
    const keep = {}, own = np.sv >= 2 ? PRIV : ['g', ...PRIV];
    cellSlots(S.plan, (k, c) => { const v = {}; own.forEach(x => { if (c[x] !== undefined) v[x] = c[x]; }); if (Object.keys(v).length) keep[k] = v; });
    cellSlots(np, (k, c) => { if (keep[k]) Object.assign(c, keep[k]); });
    np.share = shId;
  }
  delete np.sv;
  const P = planFix(np);
  Object.keys(S.plan).forEach(k => { delete S.plan[k]; });
  Object.assign(S.plan, P);
  if (GUEST && !shLast) { const k = dkey(monOf(today0())); plWk = S.plan.weeks[k] ? k : null; plSel = null; }
  shLast = str;
  /* Rückgängig würde sonst die Änderungen der anderen zurückdrehen */
  plUndo = []; $('#plUndo').disabled = true;
  closePop(); save(); plRefresh(); rerender(['plan']);
  return true;
}
function shTry() {
  clearTimeout(shRT);
  if (!shPending) return;
  if (plIsOpen() && editing() && Date.now() - lastKey < 5000) { shRT = setTimeout(shTry, 1500); return; }
  const s = shPending; shPending = null;
  const first = !shLast;
  if (shIn(s) && !first) toast(GUEST ? 'Der Planer wurde von jemand anderem geändert.' : 'Jemand hat den geteilten Planer geändert.');
}
document.addEventListener('focusout', () => { if (shPending) shRT = setTimeout(shTry, 80); });
function shListen() {
  if (shUnsub) { shUnsub(); shUnsub = null; }
  if (!shId || !fb) return;
  const id = shId;
  shUnsub = shRef(id).onSnapshot(s => {
    if (id !== shId || s.metadata.hasPendingWrites) return;
    const v = s.data();
    shReady = true;
    if (!v || v.ended || !v.plan) {
      if (GUEST) { shGone = true; plEl.classList.remove('wait'); shSub(); return; }
      if (v && v.ended) { shStop(true); toast('Das Teilen dieses Planers wurde beendet.'); }
      else if (!v) { shLast = ''; shPush(); }
      return;
    }
    if (GUEST) plEl.classList.remove('wait');
    if (shSt.s === 'load') shState('ok');
    if (v.by === CID || v.plan === shLast) return;
    shPending = v.plan; shTry();
  }, e => { plEl.classList.remove('wait'); shState('err', shErr(e)); });
}
/* Welcher geteilte Plan gilt auf diesem Gerät? Gast: der aus dem Link, sonst der selbst geteilte */
function shSync() {
  const want = GUEST || (S.plan && S.plan.share) || null;
  if (want === shId) return;
  if (shUnsub) { shUnsub(); shUnsub = null; }
  shId = want; shLast = ''; shPending = null; shGone = false; shReady = false;
  shSub();
  if (!shId) return;
  shState('load');
  fbInit().then(f => { if (f) shListen(); else shState('err', 'Der Speicher ist nicht eingerichtet (firebase-config.js).'); }).catch(e => shState('err', shErr(e)));
}
/* Kommt die eigene Tafel aus dem Konto, gilt beim geteilten Plan trotzdem der Stand vom Server */
function shAfterTafel() {
  const was = shId, last = shLast;
  shSync();
  if (shId && shId === was && last) shIn(last);
}
async function shMake() {
  if (!fbReady()) { toast('Der Speicher ist nicht eingerichtet (firebase-config.js).'); return; }
  const btn = $('[data-a="make"]', shBody); if (btn) btn.disabled = true;
  try {
    await fbInit();
    const id = shNewId(), st = shOut(S.plan);
    await shRef(id).set({ plan: st, by: CID, updated: window.firebase.firestore.FieldValue.serverTimestamp() });
    S.plan.share = id; save();
    shSync(); shLast = st; shReady = true; shState('ok');
    shDlg();
  } catch (e) { shState('err', shErr(e)); shDlg(); if (btn) btn.disabled = false; toast(shErr(e)); }
}
async function shStop(already) {
  const id = shId;
  if (!already && id && fb) {
    try { await shRef(id).set({ ended: true, by: CID, updated: window.firebase.firestore.FieldValue.serverTimestamp() }); }
    catch (e) { toast(shErr(e)); return; }
  }
  delete S.plan.share; save(); shSync(); plInsp(); shDlg();
}
function shDlg() {
  if (!shId) {
    shBody.innerHTML = `<p class="hint">Mit einem Link können andere diesen Planer sehen und bearbeiten: Grundplan, geplante Wochen, Lehrpersonen, Hinweise wie Logo oder IF und „Was machen wir?“. Änderungen erscheinen bei allen nach wenigen Sekunden.</p>
      <p class="msg">Notizen an Lektionen werden nicht geteilt. Sie bleiben nur bei dir.</p>
      <p class="hint small">Wer den Link hat, braucht kein Konto und kann alles ändern. Gib ihn nur Personen weiter, denen du das zutraust.</p>
      ${shSt.s === 'err' ? `<p class="msg err">${esc(shSt.msg)}</p>` : ''}
      <div class="frm end"><button class="btn" type="button" data-a="make">${ic('link')}Link erstellen</button></div>`;
    return;
  }
  shBody.innerHTML = `${GUEST ? '<p class="hint">Du bearbeitest einen geteilten Planer. Deine Änderungen sehen alle, die den Link haben. Auf deiner eigenen Tafel wird nichts verändert.</p>'
      : '<p class="hint">Alle mit diesem Link sehen und bearbeiten den Planer, auch die Hinweise wie Logo oder IF. Notizen an Lektionen bleiben nur bei dir.</p>'}
    <label class="fl">Link<input class="in" type="text" id="shUrl" readonly value="${esc(shLink(shId))}"></label>
    ${shSt.s === 'err' || shGone ? `<p class="msg err">${esc(shGone ? 'Dieser Link ist ungültig oder das Teilen wurde beendet.' : shSt.msg)}</p>` : ''}
    <div class="frm ${GUEST ? 'end' : 'sb'}">${GUEST ? '' : '<button class="btn g warn" type="button" data-a="stop">Teilen beenden</button>'}<button class="btn" type="button" data-a="copy">Link kopieren</button></div>
    ${GUEST ? '' : '<p class="hint small">„Teilen beenden“ löscht den geteilten Plan auf dem Server, der Link funktioniert dann nicht mehr. Dein eigener Plan bleibt.</p>'}`;
}
shBody.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'make') shMake();
  if (b.dataset.a === 'stop') shStop();
  if (b.dataset.a === 'copy') {
    const u = $('#shUrl'), done = () => toast('Link kopiert.');
    if (navigator.clipboard) navigator.clipboard.writeText(u.value).then(done, () => { u.select(); });
    else { u.select(); document.execCommand('copy'); done(); }
  }
});
$('#plShare').onclick = () => { shDlg(); dS.showModal(); };

/* ---------- Start ---------- */
applyLook();
S.widgets.forEach(mount);
empty();
dockShow(S.dock !== false);
setMedia();
if (!Array.isArray(S.lp)) S.lp = [];
lpDraw(); lpPriv(); lpOpen(false);
accountUI(); dockAcc();
if (fbReady()) fbInit().catch(() => { /* Hinweis steht im Konto-Fenster */ });
shSync();
if (SHARE_IN) {
  /* Link geöffnet: direkt in den Planer. Wer selbst geteilt hat, braucht den Link danach nicht mehr in der Adresse. */
  if (!GUEST) history.replaceState(null, '', location.pathname + location.search);
  else { plEl.classList.add('wait'); $('#plDone').textContent = 'Zur eigenen Tafel'; }
  openPlanner();
} else if (first) setTimeout(() => toast('Beispiel-Tafel: Alles lässt sich verschieben, ändern und schließen.'), 600);
}
