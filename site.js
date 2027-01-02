{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const me = document.currentScript, still = matchMedia('(prefers-reduced-motion:reduce)');
const LIME = '#b8f23a', BLUE = '#3fb0ff', CORAL = '#ff8a72', TAU = Math.PI * 2;
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
let lang = document.documentElement.lang, words = null;
const said = {};   // texts that scripts write, from the page itself until the other languages are loaded
for (const e of $$('[data-t]')) said[e.dataset.t] = e.textContent;
Object.assign(said, {screen: me.dataset.screen, ear1: me.dataset.ear1, ear2: me.dataset.ear2});
const t = k => words ? words[lang][k] : said[k] || k;

// ---------- One clock for everything that moves; parts out of sight rest ----------
const parts = [];
function moving(el, draw) { const p = {draw, seen: false}; parts.push(p); const io = new IntersectionObserver(e => { p.seen = e.at(-1).isIntersecting; if (p.seen && still.matches) draw(performance.now()); }, {rootMargin: '80px'}); io.observe(el); return p; }
let due = 0;   // at most 60 pictures a second: on a 240 Hz screen the rest only heats the graphics card
function clock(now) { requestAnimationFrame(clock); if (still.matches || now < due - 2) return; due = Math.max(due + 1000 / 60, now); for (const p of parts) if (p.seen) p.draw(now); }
function fit(c) { const k = Math.min(devicePixelRatio || 1, 1.6), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, c.clientWidth, c.clientHeight); return [g, c.clientWidth, c.clientHeight]; }

const ICON = {tv: 'M4 8H20V19H4ZM8 3L12 8L16 3', phone: 'M8 3H16V21H8ZM11 18H13', wire: 'M9 3V8M15 3V8M6 8H18V12A6 6 0 0 1 6 12ZM12 18V21', headphones: 'M4 15V12A8 8 0 0 1 20 12V15M4 14H7V20H4ZM17 14H20V20H17Z', speaker: 'M7 3H17V21H7ZM12 6.5V7M9 14.5A3 3 0 1 1 15 14.5A3 3 0 1 1 9 14.5', screen: 'M3 5H21V16H3ZM9 20H15M12 16V20'};
const icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const point = ([a, b, c, d], u) => { const v = 1 - u; return [0, 1].map(i => v ** 3 * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u ** 3 * d[i]); };

// ---------- Rings and knobs ----------
const at = (deg, r) => `${(r * Math.cos(deg * Math.PI / 180)).toFixed(2)},${(r * Math.sin(deg * Math.PI / 180)).toFixed(2)}`;
const arc = (a, s, r) => `M${at(a, r)}A${r} ${r} 0 ${+(s > 180)} 1 ${at(a + s, r)}`;

let mouse = {x: .5, y: .5};
addEventListener('pointermove', e => { mouse = {x: e.clientX / innerWidth, y: e.clientY / innerHeight}; }, {passive: true});

// ---------- The top: devices, their sound running into the dial, and the outputs ----------
const mix = $('#mix'), COL = [LIME, BLUE, CORAL], THINGS = ['tv', 'phone', 'wire', 'headphones', 'speaker', 'screen'], lit = [1, 1, 0], open = [true, true, false];
let C, tall;
const from = (deg, r) => [C[0] + r * Math.cos(deg * Math.PI / 180), C[1] + r * Math.sin(deg * Math.PI / 180)].map(n => n.toFixed(1));
const bend = (a, s, r) => `M${from(a, r)}A${r} ${r} 0 ${+(s > 180)} 1 ${from(a + s, r)}`;
function picture() {
  tall = mix.clientWidth < 520;
  const W = tall ? 380 : 680, H = tall ? 610 : 500, rtl = document.documentElement.dir === 'rtl', X = x => rtl ? W - x : x;
  C = [W / 2, tall ? 300 : 245];
  const put = i => { const k = i % 3, end = i > 2; return tall ? [X(65 + k * 125), end ? 535 : 45] : [X(end ? W - 55 : 55), 75 + k * 160]; };
  const cable = i => {   // devices run into the dial, outputs leave it
    const [x, y] = put(i), end = i > 2, k = i % 3 - 1, d = x < C[0] ? -1 : 1;
    const p = tall ? [[x, y + (end ? -42 : 72)], [x, C[1] + (end ? 175 : -165)], [C[0] + (x - C[0]) * .25, C[1] + (end ? 170 : -170)], [C[0] + (x - C[0]) * .4, C[1] + (end ? 108 : -108)]]
      : [[x - d * 44, y], [C[0] + d * 170, y], [C[0] + d * 190, C[1] + k * 50], [C[0] + d * 112, C[1] + k * 38]];
    if (end) p.reverse();
    return `M${p[0]}C${p[1]} ${p[2]} ${p[3]}`;
  };
  let s = '';
  for (let i = 0; i < 6; i++) s += `<path class="cable" d="${cable(i)}"/><path class="flow" id="w${i}" d="${cable(i)}" stroke="${i < 3 ? '#f2f5f8' : COL[i - 3]}" style="animation-duration:${[.9, 1.2, 1.05, .8, 1, .9][i]}s"/>`;
  s += `<circle cx="${C[0]}" cy="${C[1]}" r="132" fill="#141a21"/><g id="arcs"></g><circle cx="${C[0]}" cy="${C[1]}" r="88" fill="#1b232c" stroke="#465462"/>`;
  for (let i = 0; i < 60; i++) s += `<path d="M${from(i * 6, 74)}L${from(i * 6, 81)}" stroke="#5b6875" stroke-width="1.4"/>`;
  s += `<circle cx="${C[0]}" cy="${C[1]}" r="56" fill="#f2f5f8"/><path id="hand" d="M${C[0]} ${C[1] - 46}V${C[1] - 26}" stroke="#10151b" stroke-width="8" stroke-linecap="round"/>`;
  THINGS.forEach((k, i) => {
    const [x, y] = put(i), end = i > 2;
    s += `<g ${end ? `class="out" data-out="${i - 3}" role="button" tabindex="0" aria-label="${t(k)}"` : ''}><circle cx="${x}" cy="${y}" r="38" fill="#222c37" stroke="#465462" stroke-width="2"/><path class="ico" d="${ICON[k]}" stroke="#f2f5f8" transform="translate(${x - 18} ${y - 18}) scale(1.5)"/><text x="${x}" y="${y + 60}">${t(k)}</text></g>`;
  });
  mix.setAttribute('viewBox', `0 0 ${W} ${H}`); mix.innerHTML = s; mark(); ring(performance.now());
}
function mark() {
  open.forEach((v, k) => {
    const g = $(`[data-out="${k}"]`, mix), c = v ? COL[k] : '#465462';
    g.setAttribute('aria-pressed', v); $('circle', g).setAttribute('stroke', c); $('.ico', g).setAttribute('stroke', v ? c : '#8a96a3'); $('#w' + (k + 3)).style.display = v ? '' : 'none';
  });
}
/** The ring shares its 300 degrees between the outputs that are on; each arc moves like music. */
function ring(now) {
  const sum = lit.reduce((a, b) => a + b, 0), room = 300 - 14 * Math.max(0, sum - 1); let a = 120, s = '';
  lit.forEach((v, k) => {
    if (v < .03) return;
    const share = room * v / Math.max(1, sum), full = .68 + .16 * Math.sin(now / 900 + k * 2) + .1 * Math.sin(now / 310 + k);
    s += `<path class="arc" d="${bend(a, share, 118)}" stroke="#2f3a45" stroke-width="12"/><path class="arc" d="${bend(a, Math.max(1, share * full), 118)}" stroke="${COL[k]}" stroke-width="12" opacity="${v}"/>`; a += share + 14 * v;
  });
  $('#arcs').innerHTML = s; $('#hand').setAttribute('transform', `rotate(${(-45 + 38 * Math.sin(now / 2600)).toFixed(1)} ${C})`);
}
function press(e) {
  const g = e.target.closest('.out'); if (!g || e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault(); const k = +g.dataset.out; open[k] = !open[k]; mark(); if (still.matches) { lit[k] = +open[k]; ring(0); }
}
mix.addEventListener('click', press); mix.addEventListener('keydown', press);
picture(); new ResizeObserver(() => { if (tall !== mix.clientWidth < 520) picture(); }).observe(mix);
moving(mix, now => { open.forEach((v, k) => { lit[k] = still.matches ? +v : lit[k] + (v - lit[k]) * .1; }); ring(now); });

// ---------- Several headphones: one sound, a wave to each of them as high as its volume ----------
const ears = [{k: 'ear1', i: 'headphones', on: true, v: 80, now: 0}, {k: 'ear2', i: 'headphones', on: true, v: 45, now: 0}, {k: 'speaker', i: 'speaker', on: true, v: 60, now: 0}, {k: 'screen', i: 'screen', on: false, v: 50, now: 0}];
$('#ears').innerHTML = ears.map((e, i) => `<div class="ear"><button data-e="${i}" data-name="${e.k}" aria-label="${t(e.k)}">${icon(e.i)}</button><b data-t="${e.k}">${t(e.k)}</b><input type="range" min="0" max="100" value="${e.v}" data-e="${i}" data-name="${e.k}" aria-label="${t(e.k)}"></div>`).join('');
const listen = () => ears.forEach((e, i) => { const b = $(`#ears button[data-e="${i}"]`); b.setAttribute('aria-pressed', e.on); b.parentElement.classList.toggle('no', !e.on); });
$('#ears').addEventListener('click', x => { const b = x.target.closest('button'); if (b) { const e = ears[b.dataset.e]; e.on = !e.on; listen(); split(performance.now()); } });
$('#ears').addEventListener('input', x => { const e = ears[x.target.dataset.e]; e.v = +x.target.value; if (!e.on) { e.on = true; listen(); } split(performance.now()); });
listen();
function split(now) {
  const c = $('#split'), [g] = fit(c), o = c.getBoundingClientRect(), mid = el => { const b = el.getBoundingClientRect(); return [b.left - o.left + b.width / 2, b.top - o.top + b.height / 2, b.width / 2]; };
  const [px, py, pr] = mid($('.pc')); g.lineCap = 'round';
  ears.forEach((e, i) => {
    e.now += ((e.on ? .12 + e.v / 100 : 0) - e.now) * (still.matches ? 1 : .1); if (e.now < .02) return;
    const [x, y, r] = mid($(`#ears button[data-e="${i}"]`)), d = Math.sign(x - px), a = [px + d * pr * .9, py], b = [x - d * (r + 4), y], h = (b[0] - a[0]) * .5, road = [a, [a[0] + h, a[1]], [b[0] - h, b[1]], b];
    for (let l = 0; l < 5; l++) {
      g.beginPath(); g.strokeStyle = l === 2 ? '#f2f5f8' : '#061320'; g.globalAlpha = Math.min(1, e.now * 2) * (l === 2 ? 1 : .55); g.lineWidth = l === 2 ? 3 : 1.6;
      for (let j = 0; j <= 48; j++) { const u = j / 48, [X, Y] = point(road, u), Z = Y + Math.sin(u * 17 - now / 150 + l * .7 + i) * Math.sin(Math.PI * u) * (4 + 20 * e.now) * (.5 + l * .22); j ? g.lineTo(X, Z) : g.moveTo(X, Z); }
      g.stroke();
    }
  });
  g.globalAlpha = 1;
}
moving($('#board2'), split);

// ---------- The room (drawn by room.js): ribbons of sound from a device to the PC, and on to the outputs ----------
const PC = [1208, 312, .37], ROADS = {   // on the photo, 1536 by 1024, with the depth at each point
  tv: [BLUE, [[230, 395, .46], [470, 60, .5], [860, 120, .45], PC]], phone: [LIME, [[684, 672, .7], [720, 380, .65], [960, 560, .5], PC]], wire: [CORAL, [[320, 600, .47], [560, 860, .6], [860, 330, .5], PC]]};
const EXITS = [[PC, [1170, 190, .37], [1070, 190, .33], [1054, 318, .32]], [PC, [1270, 190, .38], [1400, 200, .4], [1425, 340, .4]]];
let sending = 'tv', since = 0, asked = false, living = null, shift = [0, 0], look = [0, 0], zoom = 1;
/** Where a point of the photo stands now that the camera has moved. */
const seen3 = ([x, y, d]) => [((x / 1536 - shift[0] * (d - .4)) - .5) * zoom + .5, ((y / 1024 - shift[1] * (d - .4)) - .5) * zoom + .5];
const pins = $$('.stage [data-at]').map(e => [e, e.dataset.at.split(',').map(Number)]);
const pin = () => pins.forEach(([e, p]) => { const [x, y] = seen3(p); e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%'; });
pin();
if (!still.matches) { const io = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { io.disconnect(); livingRoom($('#living')).then(d => { living = d; }).catch(e => console.warn('room: ' + (e.message || e))); } }, {rootMargin: '600px'}); io.observe($('.stage')); }
function ribbon(g, W, H, road, color, grown, now, thick) {
  const k = W / 1536, r = road.map(p => { const [x, y] = seen3(p); return [x * W, y * H]; });
  for (let i = 0; i < 9; i++) {
    g.beginPath(); g.strokeStyle = i === 4 ? '#fff' : color; g.globalAlpha = i === 0 ? .1 : i === 1 ? .16 : i === 4 ? .75 : .5; g.lineWidth = Math.max(.8, (i === 0 ? 26 : i === 1 ? 12 : i === 4 ? 1.8 : 1.5) * k * thick);
    for (let j = 0, n = 60; j <= n * grown; j++) {
      const u = j / n, [x, y] = point(r, u), [x2, y2] = point(r, Math.min(1, u + .02)), l = Math.hypot(x2 - x, y2 - y) || 1;
      const off = i < 2 ? 0 : (Math.sin(u * 15 - now / 240 + i * .8) + .5 * Math.sin(u * 31 - now / 170 + i)) * Math.sin(Math.PI * u) * (3 + i * 2.1) * k * thick * (.75 + .25 * Math.sin(now / 600 + i));
      const X = x - (y2 - y) / l * off, Y = y + (x2 - x) / l * off; j ? g.lineTo(X, Y) : g.moveTo(X, Y);
    }
    g.stroke();
  }
  for (let i = 0; i < 6; i++) { const u = (now / 2300 + i / 6) % 1; if (u > grown) continue; const [x, y] = point(r, u); g.fillStyle = color; g.globalAlpha = .35; g.beginPath(); g.arc(x, y, 8 * k * thick, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.globalAlpha = 1; g.beginPath(); g.arc(x, y, 2.8 * k * thick, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}
var roomPart = moving($('.stage'), now => {
  if (!since) since = now;
  const s = now / 1000; look = [look[0] + ((mouse.x - .5) - look[0]) * .04, look[1] + ((mouse.y - .5) - look[1]) * .04];
  if (living) { shift = [Math.sin(s * .23) * .014 + look[0] * .02, Math.sin(s * .17 + 1) * .008 + look[1] * .014]; zoom = 1.045 + .015 * Math.sin(s * .11); if (living(now, sending, shift, zoom)) $('#living').classList.add('on'); else { living = null; $('#living').classList.remove('on'); shift = [0, 0]; zoom = 1; } pin(); }
  const [g, w, h] = fit($('#air')), age = still.matches ? 9999 : now - since; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const [color, road] = ROADS[sending];
  ribbon(g, w, h, road, color, ease(clamp(age / 1100)), now, 1);
  if (age > 900) for (const e of EXITS) ribbon(g, w, h, e, color, ease(clamp((age - 900) / 700)), now, .75);
  if (!asked && !still.matches && age > 6500) send({tv: 'phone', phone: 'wire', wire: 'tv'}[sending]);   // shows each in turn until somebody chooses
});
function send(d) { sending = d; since = 0; $$('#room [data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === d)); if (still.matches && roomPart) roomPart.draw(0); }
$('#room').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { asked = true; send(b.dataset.d); } });
send('tv');

// ---------- What it can do: each explanation lights up its part of the program's window ----------
const app = JSON.parse(me.dataset.app), can = $$('#can ol li'); let part = 0;
function point2(i) { part = i; const f = $('.shot i'), [x, y, w, h] = app[lang].parts[i]; Object.assign(f.style, {left: x + '%', top: y + '%', width: w + '%', height: h + '%'}); f.classList.add('on'); can.forEach((e, k) => e.classList.toggle('on', k === i)); }
can.forEach((e, i) => { e.addEventListener('pointerenter', x => { if (x.pointerType === 'mouse') point2(i); }); e.addEventListener('click', () => point2(i)); e.addEventListener('focus', () => point2(i)); });
// On a phone the picture stays on top and follows what is being read
if (matchMedia('(max-width:860px)').matches) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) point2(+e.target.dataset.part); }), {rootMargin: '-58% 0px -38% 0px'}); can.forEach(e => io.observe(e)); }
point2(0);

// ---------- The heart: nine threads of sound that beat; closer to the button they beat harder ----------
const pump = {near: false, k: 0, t: 0, was: 0};
$('#support .wrap').addEventListener('pointerover', e => { pump.near = !!e.target.closest('.go,#heart'); });
$('#support .wrap').addEventListener('pointerleave', () => { pump.near = false; });
$('#support .go').addEventListener('focus', () => { pump.near = true; }); $('#support .go').addEventListener('blur', () => { pump.near = false; });
moving($('#heart'), now => {
  const [g, w, h] = fit($('#heart')), p = pump, dt = Math.min(.05, (now - p.was) / 1000 || 0), s = now / 1000; p.was = now;
  p.k += (p.near - p.k) * Math.min(1, dt * 5); p.t += dt * (.85 + .75 * p.k);
  const beat = q => { const u = ((q % 1) + 1) % 1; return Math.exp(-(((u - .12) / .07) ** 2)) + .55 * Math.exp(-(((u - .34) / .08) ** 2)); };   // two strokes, as a heart does
  const size = Math.min(w / 36, h / 33), cx = w / 2, cy = h / 2 - size * 1.6; g.lineCap = g.lineJoin = 'round';
  const thread = (grow, shake, n) => {
    g.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = i / 180 * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      const r = grow + shake * Math.sin(a) ** 2 * (Math.sin(a * 11 + s * 3.1 + n * .8) * .6 + Math.sin(a * 23 - s * 4.3 + n * 1.3) * .4);
      i ? g.lineTo(cx + x * size * r, cy + y * size * r) : g.moveTo(cx + x * size * r, cy + y * size * r);
    }
    g.closePath();
  };
  const b = beat(p.t), base = .8 + .06 * b * (1 + .5 * p.k);
  thread(base * .87, .008 + .012 * b, 0); g.fillStyle = '#0b0f14'; g.fill();
  // Inside it the dial of the app: three outputs that swell with each stroke, and the knob
  const dy = cy + size * 2.1, big = size * (1 + .07 * b * (1 + p.k));
  [[LIME, 125, 112], [BLUE, 262, 72], [CORAL, 354, 62]].forEach(([c, a, l], i) => { g.beginPath(); g.strokeStyle = c; g.lineWidth = 1.25 * big; g.arc(cx, dy, 4.9 * big, a * TAU / 360, (a + l * (.8 + .2 * beat(p.t - .05 * i))) * TAU / 360); g.stroke(); });
  g.beginPath(); g.fillStyle = '#f2f5f8'; g.arc(cx, dy, 3 * big, 0, TAU); g.fill();
  const turn = (-135 + 40 * Math.sin(s * .8) + 30 * p.k) * TAU / 360, ux = Math.cos(turn) * big, uy = Math.sin(turn) * big;
  g.beginPath(); g.strokeStyle = '#0b0f14'; g.lineWidth = .65 * big; g.moveTo(cx + ux * 1.3, dy + uy * 1.3); g.lineTo(cx + ux * 2.2, dy + uy * 2.2); g.stroke();
  for (let n = 0; n < 9; n++) {
    const mid = n === 4; g.strokeStyle = mid ? '#fff' : '#24100b'; g.globalAlpha = mid ? 1 : .75 - Math.abs(n - 4) * .1; g.lineWidth = mid ? 3 : 1.6;
    thread(.8 + (.06 + .02 * p.k) * beat(p.t - .02 * n) + (n - 4) * .024, .02 + (.035 + .03 * p.k) * beat(p.t - .04 - .02 * n), n); g.stroke();
  }
  g.globalAlpha = 1;
});

// ---------- Languages: a wave rolls over the page and leaves it in the other language ----------
const v = me.dataset.v, mb = me.dataset.mb;
const texts = async () => words ||= await fetch('/texts.json?v=' + v).then(r => { if (!r.ok) throw r.status; return r.json(); });
function put(l) {
  // The section being read stays where it is, although its text changes length
  const spot = $$('header,section').findLast(s => s.getBoundingClientRect().top < innerHeight * .4) || $('header'), top = spot.getBoundingClientRect().top;
  lang = l; const w = words[l], root = document.documentElement; root.lang = l; root.dir = w.dir; $('footer a[data-t=privacy]').href = '/privacy/#' + l;
  $$('[data-t]').forEach(e => { e.textContent = w[e.dataset.t].replace('{v}', v).replace('{mb}', mb); });
  $$('[data-label]').forEach(e => e.setAttribute('aria-label', w[e.dataset.label]));
  $$('[data-alt]').forEach(e => { e.alt = w[e.dataset.alt]; e.src = `/img/app-${l}.webp`; }); point2(part);
  document.title = w.title; $('meta[name=description]').content = w.desc; $('link[rel=canonical]').href = `https://roumix.com/${l}/`;
  $$('[data-name]').forEach(e => e.setAttribute('aria-label', w[e.dataset.name])); current(); picture(); store('roumix-lang', l);
  scrollBy({top: spot.getBoundingClientRect().top - top, behavior: 'instant'});
}
function current() { $$('#langs a').forEach(a => a.lang === lang ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (still.matches) crest(); }
/** Titles arrive word by word. Words, not letters: Arabic letters are joined. */
function rise(el, delay = 0) {
  if (still.matches) return; const text = el.textContent;
  el.replaceChildren(...text.split(' ').flatMap((x, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = x; s.animate([{transform: 'translateY(.7em) rotate(4deg)', opacity: 0}, {transform: 'translateY(-.08em)', opacity: 1, offset: .7}, {transform: 'none', opacity: 1}], {duration: 620, delay: delay + i * 55, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards'}); return i ? [' ', s] : [s]; }));
  setTimeout(() => { if (el.textContent === text) el.textContent = text; }, 900 + delay + text.length * 12);
}
let rolling = false;
/** The language switch: a line of sound that rises into a lime crest behind the language in use and runs over to the next one. */
const tongue = {c: $('#langs canvas'), x: null, v: 0, wide: 30, kick: 0, was: 0, over: null, bump: 0, bumpAt: 0};
function crest(now = 0) {
  const o = tongue, [g, w, h] = fit(o.c), a = $('#langs [aria-current]'); if (!a || !w) return;
  const dt = Math.min(.05, (now - o.was) / 1000 || 0), s = now / 1000, to = a.offsetLeft + a.offsetWidth / 2, wide = a.offsetWidth / 2 - 5; o.was = now;
  if (o.x === null || still.matches) { o.x = to; o.wide = wide; }
  o.v += ((to - o.x) * 130 - o.v * 15) * dt; o.x += o.v * dt; o.wide += (wide - o.wide) * Math.min(1, dt * 9);
  o.kick += (Math.min(1, Math.abs(o.v) / 260) - o.kick) * Math.min(1, dt * 7);
  const hot = o.over && o.over !== a; if (hot) o.bumpAt = o.over.offsetLeft + o.over.offsetWidth / 2; o.bump += (hot - o.bump) * Math.min(1, dt * 9);
  const base = h - 9, full = h - 23, ends = x => clamp(Math.min(x, w - x) / 16);
  const height = (x, n) => {
    const d = Math.abs(x - o.x) / o.wide, body = Math.exp(-(d ** 5) * .55), near = Math.exp(-((d - 1.25) ** 2) * 1.1);
    const sway = Math.sin(x / 8.5 - s * 4.2 + n * 1.9) * .6 + Math.sin(x / 4.7 + s * 5.4 + n) * .4;
    return ends(x) * (full * body * (1 - .1 * o.kick) + sway * (2.3 + 3.4 * near + 5 * o.kick * (1 - body) + 1.1 * body) + n * 3.4 * body + 6 * o.bump * Math.exp(-(((x - o.bumpAt) / 15) ** 2)) * (1 + sway * .4));
  };
  const line = n => { g.beginPath(); for (let x = 0; x <= w; x += 1.5) { const y = base - height(x, n); x ? g.lineTo(x, y) : g.moveTo(x, y); } };
  g.lineWidth = 1.6; g.lineJoin = 'round';
  for (const [n, color] of [[2, CORAL], [1, BLUE]]) { g.strokeStyle = color; g.globalAlpha = .85; line(n); g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = g.fillStyle = LIME; line(0); g.stroke(); g.lineTo(w, base + 1); g.lineTo(0, base + 1); g.closePath(); g.fill();
  // The word turns dark only once the crest stands behind it
  for (const l of $$('#langs a')) l.classList.toggle('crest', l === a && Math.abs(o.x - to) < 14);
}
$('#langs').addEventListener('pointerover', e => { tongue.over = e.pointerType === 'mouse' ? e.target.closest('a') : null; });
$('#langs').addEventListener('pointerleave', () => { tongue.over = null; });
moving($('#langs'), crest);
function roll(l) {
  const c = $('#sweep'), T = 1150, start = performance.now(), right = words[l].dir === 'rtl' ? -1 : 1; let changed = false; rolling = true; c.style.display = 'block';
  const edge = (g, w, h, x, n, s) => { for (let y = 0; y <= h + 12; y += 12) { const X = x + right * (Math.sin(y / 95 + s * 7 + n) * 38 + Math.sin(y / 37 - s * 9 + n * 2) * 13); y ? g.lineTo(X, y) : g.lineTo(X, 0); } };
  (function step(now) {
    const p = clamp((now - start) / T), [g, w, h] = fit(c), s = p * 1.6, far = w + 460;
    // Four sheets come in one after the other and leave in the same order; the last one hides the change
    [LIME, BLUE, CORAL, '#0b0f14'].forEach((color, n) => {
      const inn = ease(clamp((p - n * .045) / .44)), out = ease(clamp((p - .47 - (3 - n) * .04) / .38)), X = q => right > 0 ? -160 + far * q - 0 : w + 160 - far * q;
      g.fillStyle = color; g.beginPath(); const front = X(inn), back = X(out);
      g.moveTo(back, 0); if (out > 0) { edge(g, w, h, back, n, s); } else { g.lineTo(right > 0 ? -200 : w + 200, 0); g.lineTo(right > 0 ? -200 : w + 200, h); }
      const pts = []; for (let y = 0; y <= h + 12; y += 12) pts.push([front + right * (Math.sin(y / 95 + s * 7 + n) * 38 + Math.sin(y / 37 - s * 9 + n * 2) * 13), y]);
      g.lineTo(pts.at(-1)[0], h + 12); for (const q of pts.reverse()) g.lineTo(q[0], q[1]); g.closePath(); g.fill();
    });
    if (!changed && p >= .46) { changed = true; put(l); $$('h1,h2').filter(e => { const b = e.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; }).forEach(e => rise(e, 160)); }
    if (p < 1) requestAnimationFrame(step); else { c.style.display = 'none'; rolling = false; }
  })(start);
}
$('#langs').addEventListener('click', async e => {
  const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); const l = a.lang; if (rolling || l === lang) return;
  try { await texts(); } catch { store('roumix-lang', l); location.href = a.href; return; }   // the plain link still works
  if (still.matches) put(l); else roll(l);
  history.replaceState(null, '', `/${l}/`);
});
current(); store('roumix-lang', lang);

// Titles rise once when they come into sight; without this script they are simply there
const heads = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { heads.unobserve(e.target); if (!rolling) rise(e.target); } }), {threshold: .3}); $$('h1,h2').forEach(h => heads.observe(h));
requestAnimationFrame(clock);
}
