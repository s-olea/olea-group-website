{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Menu and current section */
const nav = $('nav'), menu = $('menu');
const shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); };
menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
nav.onclick = e => e.target.closest('a') && shut();
addEventListener('keydown', e => e.key === 'Escape' && shut());
const links = [...nav.querySelectorAll('a:not(.btn)')];
const hereIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('here', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section').forEach(s => hereIO.observe(s));

$('copy').onclick = async e => { let t = 'Copied'; try { await navigator.clipboard.writeText('info@oleagrp.com'); } catch { t = 'Select the address above'; } e.target.textContent = t; setTimeout(() => e.target.textContent = 'Copy address', 2000); };

/* Sixty dots */
$('sixty').innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
const dotIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $('track').classList.add('go'); dotIO.disconnect(); } }), { threshold: .4 });
dotIO.observe($('sixty'));

/* Shared helpers for the two dot fields */
const ease = window.oleaMotion?.ease || (t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), clamp = t => Math.max(0, Math.min(1, t));
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fit = c => { const r = c.parentElement.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); if (c.w === r.width && c.h === r.height) return false; c.w = r.width; c.h = r.height; c.width = c.w * k; c.height = c.h * k; c.getContext('2d').setTransform(k, 0, 0, k, 0, 0); return true; };
const seen = new Map(), seeIO = new IntersectionObserver(es => es.forEach(e => seen.set(e.target, e.isIntersecting)));

/* Hero: a list of part numbers becomes the aircraft they fly on, and breaks up again as you scroll away.
   Plan view of a narrowbody twin, in metres from the nose; half-outlines are mirrored */
const HALF = {
  body: [[0, 0], [.5, .75], [1.6, 1.35], [3.4, 1.8], [5.5, 1.98], [25.5, 1.98], [29.5, 1.6], [33.5, .95], [37.3, .25], [37.5, 0]],
  wing: [[11.4, 1.98], [19.4, 17], [20.9, 17], [18.7, 6.4], [18.5, 1.98]],
  tail: [[31, 1.3], [34.6, 6.2], [36, 6.2], [35, .7]],
  engine: [[10, 4.95], [10, 6.75], [12.2, 6.95], [14, 6.6], [14, 5.05], [12.2, 4.75]] };
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const GAP = .66, craft = [];
for (let y = 0; y < 17.2; y += GAP) for (let x = .1; x < 38; x += GAP) {
  const k = inside(HALF.engine, x, y) ? 'engine' : inside(HALF.body, x, y + .001) ? 'body' : inside(HALF.wing, x, y) ? 'wing' : inside(HALF.tail, x, y) ? 'tail' : 0;
  if (k) for (const s of y < .01 ? [1] : [1, -1]) craft.push({ x: x - 18.6, y: y * s, k }); }
craft.forEach(p => { p.t = rnd(); p.a = rnd(); });
[...craft].sort((a, b) => a.t - b.t).forEach((p, i) => p.i = i);
const hero = $('hero'), hx = hero.getContext('2d'), mouse = { x: -999, y: -999 };
hero.onpointermove = e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }; hero.onpointerleave = () => mouse.x = -999;
const TONE = { body: '#F8FAFC', wing: '#CBD5E1', tail: '#CBD5E1', engine: '#93C5FD' }, born = performance.now();
function drawHero(now) {
  fit(hero); const W = hero.w, H = hero.h, turn = -.62, u = Math.min(W / 37.5, H / 37), cos = Math.cos(turn), sin = Math.sin(turn);
  const t = calm ? 9 : (now - born) / 1000, out = calm ? 0 : clamp((scrollY - 60) / (innerHeight * .75));
  const cols = Math.max(12, Math.round(Math.sqrt(craft.length * W / H))), rows = Math.ceil(craft.length / cols), r = u * GAP * .36;
  hx.clearRect(0, 0, W, H);
  for (const p of craft) {
    const lx = W * (.04 + .92 * (p.i % cols) / (cols - 1)), ly = H * (.08 + .8 * Math.floor(p.i / cols) / (rows - 1));
    const ax = W / 2 - (p.x * cos - p.y * sin) * u, ay = H * .49 - (p.x * sin + p.y * cos) * u;
    const k = ease(clamp((t - .5 - p.a * .7) / 1.5)) * (1 - ease(clamp(out * 1.6 - p.a * .6)));
    let x = lx + (ax - lx) * k, y = ly + (ay - ly) * k; const dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy) || 1, push = Math.max(0, 1 - d / 90) * 16; x += dx / d * push; y += dy / d * push;
    hx.fillStyle = TONE[p.k]; hx.globalAlpha = .45 + .55 * k; hx.beginPath(); hx.arc(x, y, Math.max(1.3, r), 0, 7); hx.fill(); }
  hx.globalAlpha = 1;
}

/* Story: 300 dots; the first 240 are part numbers the shop repairs today. All figures are made up */
const FAM = ['Pumps', 'Valves', 'Actuators', 'Starters'], HAVE = [54, 84, 66, 36], OPEN = [6, 10, 12, 32];
const BINS = ['1-5', '6-10', '11-15', '16-20', '21-25', '26+'], BRIDGE = [['Today', 0, 96], ['Better pricing', 96, 20], ['New work', 116, 28], ['With the plan', 0, 144]];
const pts = []; FAM.forEach((_, f) => { for (let i = 0; i < HAVE[f]; i++) { const n = Math.max(1, Math.round(1 + 33 * rnd() ** 1.35)), low = n <= 8 && rnd() < .3; pts.push({ f, n, m: low ? 17 + rnd() * 15 : Math.max(8, 61 - n * 1.25 + (rnd() - .5) * 11), low: low && n <= 5 }); } });
FAM.forEach((_, f) => { for (let i = 0; i < OPEN[f]; i++) pts.push({ f, open: true }); });
pts.forEach((p, i) => { p.i = i; p.a = rnd(); p.b = Math.min(5, Math.floor(((p.n || 1) - 1) / 5)); });
const lowCount = pts.filter(p => p.low).length, few = pts.filter(p => p.b === 0 && !p.open).length;
const CAP = ["One shop's capability list", `${few} of 240 part numbers have five or fewer competing stations`, `${lowCount} of those still earn a low margin, so review their prices first`, 'Starters have the most demand the shop can\'t serve yet', 'Better pricing and new work lift earnings by half'];
const story = $('story'), sx = story.getContext('2d'), GREY = '#94A3B8', DARK = '#1E293B', HOT = '#1E40AF';
let stage = 0, since = -9e9, lay = [], text = [];
function layout() {
  const W = story.w, H = story.h, small = W < 560, L = small ? 34 : 44, R = small ? 20 : 12, slim = innerWidth <= 860, T = small ? 92 : slim ? 84 : 130, B = small ? 50 : slim ? 56 : 96, pw = W - L - R, ph = H - T - B, base = T + ph, put = [], tx = [];
  const stack = (cx, w, i, r) => { const c = Math.max(1, Math.floor(w / (r * 2.5))); return [cx + (i % c - (c - 1) / 2) * r * 2.5, base - r - Math.floor(i / c) * r * 2.5]; };
  const size = (w, most) => { let r = small ? 5 : 8; while (Math.ceil(most / Math.max(1, Math.floor(w / (r * 2.5)))) * r * 2.5 > ph) r -= .1; return r; };
  const say = (s, x, y, o) => tx.push({ s, x, y, ...o });
  if (stage === 0) { const c = small ? 24 : 20, g = Math.min(pw / c, ph / (240 / c)); pts.forEach((p, i) => put[i] = p.open ? null : [L + pw / 2 + (i % c - (c - 1) / 2) * g, T + (Math.floor(i / c) + .5) * g, Math.min(small ? 4 : 8, g * .3), GREY]); }
  if (stage === 1) { const cw = pw / 6, count = [0, 0, 0, 0, 0, 0], tot = BINS.map((_, b) => pts.filter(p => !p.open && p.b === b).length), r = size(cw * .8, Math.max(...tot));
    pts.forEach((p, i) => { if (p.open) return; const q = stack(L + cw * (p.b + .5), cw * .8, count[p.b]++, r); put[i] = [...q, r, p.b ? GREY : HOT]; });
    BINS.forEach((s, b) => say(s, L + cw * (b + .5), base + 20)); say('Stations that can do the repair', L + pw / 2, base + 42); }
  if (stage === 2) { const x = n => L + pw * n / 35, y = m => base - ph * m / 70, r = small ? 3.6 : 5.5;
    [0, 20, 40, 60].forEach(m => { tx.push({ line: [L, y(m), W - R, y(m)] }); say(m + '%', L - 8, y(m) + 4, { align: 'right' }); }); [0, 10, 20, 30].forEach(n => say(n, x(n), base + 20)); say('Stations that can do the repair', L + pw / 2, base + 42); say('Gross margin', L - (small ? 14 : 0), y(67), { align: 'left' });
    pts.forEach((p, i) => { if (!p.open) put[i] = [x(p.n + (p.a - .5) * .7), y(p.m), r, p.low ? HOT : GREY]; }); }
  if (stage === 3) { const cw = pw / 4, count = [0, 0, 0, 0], r = size(cw * .7, 94);
    pts.forEach((p, i) => { const q = stack(L + cw * (p.f + .5), cw * .7, count[p.f]++, r); put[i] = [...q, r, p.open ? HOT : GREY, p.open]; });
    FAM.forEach((s, f) => say(s, L + cw * (f + .5), base + 20)); say('Filled: repaired today. Outlined: demand not served', L + pw / 2, base + 42); }
  if (stage === 4) { const cw = pw / 4, r = size(cw * .72, 144), c = Math.max(1, Math.floor(cw * .72 / (r * 2.5))); let i = 0;
    BRIDGE.forEach(([s, from, n], b) => { for (let k = 0; k < n; k++) put[i++] = [...stack(L + cw * (b + .5), cw * .72, from + k, r), r, b === 1 || b === 2 ? HOT : b ? DARK : GREY]; say(s, L + cw * (b + .5), base + 20); });
    say('Annual earnings', L + pw / 2, base + 42); }
  lay = put; text = tx;
}
function go(s, now) { pts.forEach(p => p.from = p.now ? [...p.now] : null); stage = s; layout(); since = now; $('cap').textContent = CAP[s]; $('unit').textContent = s === 4 ? 'Each dot is a slice of earnings' : 'Each dot is a part number'; }
const mix = (a, b, k) => a + (b - a) * k, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function drawStory(now) {
  if (fit(story)) layout();
  const line = innerHeight * (innerWidth <= 860 ? .84 : .68); let s = 0; steps.forEach((li, i) => { if (li.getBoundingClientRect().top + (innerWidth <= 860 ? 60 : 90) < line) s = i + 1; });
  if (s !== stage || since < 0) go(s, since < 0 || calm ? now - 5000 : now);
  sx.clearRect(0, 0, story.w, story.h); const age = (now - since) / 1000, shown = clamp((age - .7) / .4);
  sx.font = `${story.w < 560 ? 12 : 14}px "Noto Sans",Arial,sans-serif`; sx.globalAlpha = shown;
  text.forEach(t => { if (t.line) { sx.strokeStyle = '#E2E8F0'; sx.lineWidth = 1; sx.beginPath(); sx.moveTo(t.line[0], t.line[1]); sx.lineTo(t.line[2], t.line[3]); sx.stroke(); } else { sx.fillStyle = '#475569'; sx.textAlign = t.align || 'center'; sx.fillText(t.s, t.x, t.y); } });
  pts.forEach((p, i) => { const to = lay[i], k = ease(clamp((age - p.a * .35) / .85)), ghost = p.from || (to && [to[0], to[1] - 30, to[2], rgb(to[3]), 0]); if (!ghost) return;
    const end = to ? [to[0], to[1], to[2], rgb(to[3]), 1] : [...ghost.slice(0, 4), 0];
    const n = p.now = [mix(ghost[0], end[0], k), mix(ghost[1], end[1], k), mix(ghost[2], end[2], k), ghost[3].map((v, j) => mix(v, end[3][j], k)), mix(ghost[4], end[4], k)];
    if (n[4] < .01) { p.now = null; return; } const col = `rgb(${n[3].map(Math.round)})`; sx.globalAlpha = n[4]; sx.beginPath();
    if (to && to[4]) { sx.arc(n[0], n[1], Math.max(1, n[2] - .8), 0, 7); sx.strokeStyle = col; sx.lineWidth = 1.6; sx.stroke(); } else { sx.arc(n[0], n[1], n[2], 0, 7); sx.fillStyle = col; sx.fill(); } });
  sx.globalAlpha = 1;
}
const steps = [...document.querySelectorAll('.steps li')];
[hero, story].forEach(c => seeIO.observe(c));
const tick = now => { if (seen.get(hero)) drawHero(now); if (seen.get(story)) drawStory(now); requestAnimationFrame(tick); };
requestAnimationFrame(tick);
}
