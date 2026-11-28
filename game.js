/* ====== Raccourcis ====== */
const $ = (s, root = document) => root.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const center = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const centerOf = node => center(node.getBoundingClientRect());

/* ====== Minuteurs annulables (coupés à chaque changement d'étape) ====== */
const T = {
  list: [],
  later(fn, ms) { const id = setTimeout(fn, ms); this.list.push(id); return id; },
  every(fn, ms) { const id = setInterval(fn, ms); this.list.push(id); return id; },
  clear() { this.list.forEach(id => { clearTimeout(id); clearInterval(id); }); this.list = []; },
};

/* ====== Le guide : un ours qui montre une carte-image de ce qu'il faut faire ====== */
const guideEl = $('#guide'), bubbleEl = $('#bubble');
$('.guide-char').innerHTML = art('bear');
/* parts : liste de dessins ('egg'), de flèches ('arrow'), ou { dots: n } pour compter */
function card(parts, label = '') {
  bubbleEl.innerHTML = '';
  const row = el('div', 'card-row' + (parts.length > 5 ? ' small' : ''));
  parts.forEach(p => {
    if (typeof p === 'string') row.appendChild(el('div', 'card-art' + (p === 'arrow' ? ' card-arrow' : ''), art(p)));
    else if (p.dots) {
      const d = el('div', 'card-dots');
      for (let i = 0; i < p.dots; i++) d.appendChild(el('span'));
      row.appendChild(d);
    }
  });
  bubbleEl.appendChild(row);
  if (label) bubbleEl.appendChild(el('div', 'card-label', label));
  bubbleEl.classList.remove('pop'); void bubbleEl.offsetWidth; bubbleEl.classList.add('pop');
}
function cardCount(k) { bubbleEl.querySelectorAll('.card-dots span').forEach((s, i) => s.classList.toggle('on', i < k)); }

/* L'ours fait "non" de la tête (mauvais ingrédient) et remontre sa carte */
function nope(node) {
  if (node) bump(node);
  const g = $('.guide-char');
  g.classList.remove('nope'); void g.offsetWidth; g.classList.add('nope');
  bubbleEl.classList.remove('pop'); void bubbleEl.offsetWidth; bubbleEl.classList.add('pop');
}
function bump(node) { node.classList.remove('wobble'); void node.offsetWidth; node.classList.add('wobble'); }

/* ====== Repères visuels : flèche, cible qui pulse, main qui montre le geste ======
   Ils ne s'affichent QUE quand on appuie sur le bouton d'aide (la main).
   Sans aide, c'est la carte de l'ours qui dit quoi faire.
   Si l'enfant ne fait rien pendant un moment, le bouton d'aide se met à bouger. */
const AIDE_AUTO = false;           // true = flèches toujours visibles (version plus facile)
const NUDGE_MS = 10000;            // délai avant que le bouton d'aide bouge
const cueLayer = $('#cue'), handEl = $('#hand'), helpBtn = $('#btn-help');
const Cue = {
  opts: null, idle: null, refresh: null, demoAnim: null, target: null, shown: false, nudge: null,
  set(opts) {
    this.clear();
    this.opts = opts;
    if (AIDE_AUTO) this.show(opts.delay ?? 900);
    else this.armNudge();
  },
  /* l'aide est demandée : flèche + cible + main, jusqu'à la prochaine consigne */
  show(delay = 0) {
    if (!this.opts) return;
    this.shown = true; this.unNudge();
    clearInterval(this.refresh); clearTimeout(this.idle); this.stopDemo();
    this.refresh = setInterval(() => this.draw(), 400);
    this.draw();
    this.idle = setTimeout(() => this.demo(), delay);
  },
  clear() {
    clearInterval(this.refresh); clearTimeout(this.idle);
    this.opts = null; this.shown = false; cueLayer.innerHTML = ''; this.stopDemo(); this.unNudge();
    if (this.target) this.target.classList.remove('drop-target');
    this.target = null;
  },
  armNudge() {
    this.unNudge();
    if (!this.opts || this.shown) return;
    this.nudge = setTimeout(() => {
      helpBtn.classList.add('nudge');
      bubbleEl.classList.remove('pop'); void bubbleEl.offsetWidth; bubbleEl.classList.add('pop');
    }, NUDGE_MS);
  },
  unNudge() { clearTimeout(this.nudge); helpBtn.classList.remove('nudge'); },
  poke() { // l'enfant a touché l'écran : on cache la main, elle reviendra si rien ne se passe
    if (!this.opts) return;
    if (!this.shown) { this.armNudge(); return; }
    this.stopDemo(); clearTimeout(this.idle);
    this.idle = setTimeout(() => this.demo(), 4000);
  },
  draw() {
    const o = this.opts; if (!o) return;
    const to = o.to && o.to(), from = o.from && o.from();
    if (this.target !== to) {
      if (this.target) this.target.classList.remove('drop-target');
      this.target = to; if (to) to.classList.add('drop-target');
    }
    if (!from || !to) { cueLayer.innerHTML = ''; return; }
    const a = centerOf(from), b = centerOf(to);
    const rb = to.getBoundingClientRect(), stop = Math.min(rb.width, rb.height) * 0.42;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ex = b.x - (b.x - a.x) / len * stop, ey = b.y - (b.y - a.y) / len * stop;
    const sx = a.x + (b.x - a.x) / len * 50, sy = a.y + (b.y - a.y) / len * 50;
    const mx = (sx + ex) / 2, my = Math.min(sy, ey) - 60;
    cueLayer.innerHTML = `<svg width="100%" height="100%"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ff9f1c"/></marker></defs>
      <path class="cue-path" d="M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}" marker-end="url(#ah)"/></svg>`;
  },
  stopDemo() { if (this.demoAnim) this.demoAnim.cancel(); this.demoAnim = null; handEl.classList.add('hidden'); },
  demo() {
    const o = this.opts; if (!o) return;
    const to = o.to && o.to(); if (!to) return;
    const from = o.from && o.from();
    const b = centerOf(to), r = to.getBoundingClientRect();
    let frames;
    if (o.circle) {
      frames = [];
      for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 4; frames.push({ left: b.x + Math.cos(a) * r.width * .25 + 'px', top: b.y + Math.sin(a) * r.height * .25 + 'px', transform: 'scale(.9)' }); }
    } else if (o.swipe) {
      frames = [0, 1, 2, 3, 4, 5, 6].map(i => ({ left: b.x + (i % 2 ? 1 : -1) * r.width * .3 + 'px', top: b.y + (i - 3) * r.height * .06 + 'px', transform: 'scale(.85)' }));
    } else if (from) {
      const a = centerOf(from);
      frames = [
        { left: a.x + 'px', top: a.y + 'px', transform: 'scale(1)', opacity: 0, offset: 0 },
        { left: a.x + 'px', top: a.y + 'px', transform: 'scale(1)', opacity: 1, offset: .15 },
        { left: a.x + 'px', top: a.y + 'px', transform: 'scale(.8)', offset: .3 },
        { left: b.x + 'px', top: b.y + 'px', transform: 'scale(.8)', offset: .8 },
        { left: b.x + 'px', top: b.y + 'px', transform: 'scale(1)', opacity: 1, offset: .9 },
        { left: b.x + 'px', top: b.y + 'px', transform: 'scale(1)', opacity: 0, offset: 1 },
      ];
    } else {
      frames = [0, .2, .4, .6, .8, 1].map((k, i) => ({ left: b.x + 'px', top: b.y + 'px', transform: `scale(${i % 2 ? .75 : 1})` }));
    }
    handEl.classList.remove('hidden');
    this.demoAnim = handEl.animate(frames, { duration: o.circle || o.swipe ? 2600 : 1800, iterations: 2, easing: 'ease-in-out' });
    this.demoAnim.onfinish = () => { handEl.classList.add('hidden'); this.idle = setTimeout(() => this.demo(), 4000); };
  },
};
document.addEventListener('pointerdown', () => Cue.poke(), true);

/* ====== Effets visuels ====== */
const fx = $('#fx');
const STAR = c => `<svg viewBox="0 0 100 100"><path d="M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38Z" fill="${c}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`;
function sparkle(x, y, n = 8) {
  const cols = ['#ffd23f', '#ff8fb1', '#7ed4ff', '#9be38a', '#ffb703'];
  for (let i = 0; i < n; i++) {
    const s = el('div', 'spark', STAR(pick(cols)));
    const a = (i / n) * Math.PI * 2, d = rand(60, 140);
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--dx', `calc(-50% + ${Math.cos(a) * d}px)`);
    s.style.setProperty('--dy', `calc(-50% + ${Math.sin(a) * d}px)`);
    fx.appendChild(s); setTimeout(() => s.remove(), 1000);
  }
}
function sparkleOn(node, n) { const c = centerOf(node); sparkle(c.x, c.y, n); }
function confetti(n = 80) {
  const colors = ['#ff5c93', '#ffd23f', '#2ec4b6', '#8e6bff', '#ff9f1c', '#6ad35a', '#4fb8ee'];
  for (let i = 0; i < n; i++) {
    const c = el('div', 'confetti');
    c.style.left = rand(0, 100) + 'vw'; c.style.background = pick(colors);
    c.style.animationDuration = rand(2, 4) + 's'; c.style.animationDelay = rand(0, 1) + 's';
    fx.appendChild(c); setTimeout(() => c.remove(), 5200);
  }
}
function bigWord(text) { const w = el('div', 'big-word', text); document.body.appendChild(w); setTimeout(() => w.remove(), 1300); }

/* Fait voler un dessin d'un point à un autre (en arc) */
function fly(name, from, to, { size = 14, dur = 650, endScale = 0.5 } = {}) {
  return new Promise(res => {
    const f = el('div', 'flyer', art(name));
    f.style.width = f.style.height = size + 'vmin';
    f.style.left = from.x + 'px'; f.style.top = from.y + 'px';
    document.body.appendChild(f);
    const dx = to.x - from.x, dy = to.y - from.y, lift = -Math.min(200, Math.abs(dx) * 0.4 + 60);
    const anim = f.animate([
      { transform: 'translate(-50%,-50%) scale(1)' },
      { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 + lift}px)) scale(1.1) rotate(-15deg)`, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${endScale}) rotate(10deg)` },
    ], { duration: dur, easing: 'ease-in-out' });
    anim.onfinish = () => { f.remove(); res(); };
  });
}

/* ====== Glisser-déposer (une simple tape marche aussi) ====== */
function hitTest(x, y, target, pad = 40) {
  const r = target.getBoundingClientRect();
  return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
}
function draggable(node, { target, onDrop, canStart = () => true }) {
  let start = null, moved = false;
  node.addEventListener('pointerdown', e => {
    if (start || !canStart()) return;
    e.preventDefault();
    try { node.setPointerCapture(e.pointerId); } catch (_) {}
    start = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false;
    node.classList.add('dragging');
    node.style.transition = 'none';
    node.style.transform = 'scale(1.15)';
  });
  node.addEventListener('pointermove', e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 12) moved = true;
    node.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
    const t = target();
    if (t) t.classList.toggle('target-hover', hitTest(e.clientX, e.clientY, t));
  });
  const end = e => {
    if (!start || e.pointerId !== start.id) return;
    const t = target();
    const over = t && hitTest(e.clientX, e.clientY, t);
    if (t) t.classList.remove('target-hover');
    start = null;
    node.classList.remove('dragging');
    if (!moved || over) {
      const from = centerOf(node);
      node.style.transform = ''; node.style.transition = '';
      onDrop(over ? { x: e.clientX, y: e.clientY } : null, from);
    } else {
      node.style.transition = 'transform .35s cubic-bezier(.3,1.6,.5,1)';
      node.style.transform = '';
    }
  };
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
}

/* ====== Le plat (bol, poêle, moule, assiette) ======
   dish = { type, base, fs, sauce, ss, items: [{ id, art, x, y, r, s }] } */
let itemId = 0;
const clone = o => JSON.parse(JSON.stringify(o));
function newDish(spec) {
  return { type: spec.type, base: spec.base ? clone(spec.base) : null, fs: spec.fs || 0,
    sauce: spec.sauce ? clone(spec.sauce) : null, ss: spec.ss || 0,
    items: (spec.items || []).map(i => ({ id: ++itemId, r: 0, s: 1, ...i })) };
}
function randomSpot(maxR = 27) {
  const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * maxR;
  return { x: 50 + Math.cos(a) * r, y: 50 + Math.sin(a) * r };
}
function addItem(d, name, pos, s = rand(0.8, 0.95)) {
  const p = pos || randomSpot();
  const it = { id: ++itemId, art: name, x: p.x, y: p.y, r: rand(-30, 30), s };
  d.items.push(it); return it;
}
function makeDishEl() {
  const node = el('div', 'dish');
  node.appendChild(el('div', 'fill'));
  node.appendChild(el('div', 'fill sauce'));
  node.appendChild(el('div', 'items'));
  return node;
}
const baseKey = b => b ? `${b.kind}|${b.color || ''}|${(b.t || 0).toFixed(2)}` : '';
function drawDish(node, d) {
  node.classList.remove('bowl', 'pan', 'mold', 'plate', 'pot', 'sheet'); node.classList.add('dish', d.type);
  const [fill, sauce] = node.querySelectorAll('.fill');
  [[fill, d.base, d.fs], [sauce, d.sauce, d.ss]].forEach(([f, b, s]) => {
    const k = baseKey(b);
    if (f.dataset.key !== k) { f.dataset.key = k; f.innerHTML = fillSVG(b); }
    f.style.setProperty('--fs', b ? s : 0);
  });
  const box = node.querySelector('.items');
  const keep = new Set(d.items.map(i => String(i.id)));
  [...box.children].forEach(c => {
    if (!keep.has(c.dataset.id)) { c.style.opacity = 0; c.style.setProperty('--s', 0); c.dataset.id = 'x'; setTimeout(() => c.remove(), 500); }
  });
  d.items.forEach(it => {
    let c = box.querySelector(`[data-id="${it.id}"]`);
    if (!c) { c = el('div', 'it'); c.dataset.id = it.id; c.style.setProperty('--s', 0); box.appendChild(c); void c.offsetWidth; }
    if (c.dataset.art !== it.art) { c.dataset.art = it.art; c.innerHTML = art(it.art); }
    c.style.left = it.x + '%'; c.style.top = it.y + '%';
    c.style.setProperty('--r', it.r + 'deg'); c.style.setProperty('--s', it.s);
  });
}
/* place le plat dans la scène : x, y en % de la scène, taille en vmin */
function placeDish(node, x, y, size = 46) {
  node.style.setProperty('--size', size + 'vmin');
  node.style.left = `calc(${x}% - ${size / 2}vmin)`;
  node.style.top = `calc(${y}% - ${size / 2}vmin)`;
}

/* ====== Partie ====== */
const stage = $('#stage');
const game = { recipe: null, step: 0, dish: null, dishEl: null };
const stepIcon = st => ({ add: st.src, cut: st.src, mix: st.tool || 'spoon', pour: st.to + '-icon', cook: st.with + '-icon', decorate: 'sprinkles',
  shape: st.src, roll: 'rolling-pin', spread: st.src, skewer: 'brochette',
  crack: 'egg', grate: 'grater', squeeze: 'juicer', stamp: 'cutter-star', sift: 'sieve' })[st.type];

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  guideEl.classList.toggle('hidden', id !== 'game');
  document.body.dataset.screen = id; // place des boutons 🌈/🔄 selon l'écran (style.css)
}
function resetStage() {
  stage.onpointerdown = stage.onpointermove = stage.onpointerup = stage.onpointercancel = null;
  stage.innerHTML = '';
}

function startRecipe(recipe) {
  T.clear(); Cue.clear(); resetStage();
  game.recipe = recipe;
  game.dish = newDish(recipe.start);
  game.dishEl = makeDishEl();
  drawDish(game.dishEl, game.dish);
  const prog = $('#progress'); prog.innerHTML = '';
  prog.classList.toggle('many', recipe.steps.length > 6);
  prog.classList.toggle('lots', recipe.steps.length > 9);
  recipe.steps.forEach(st => prog.appendChild(el('div', 'pstep', art(stepIcon(st)) + '<span class="tick">' + art('check') + '</span>')));
  show('game');
  runStep(0);
}

function runStep(i) {
  T.clear(); Cue.clear(); resetStage();
  game.step = i;
  [...$('#progress').children].forEach((d, k) => { d.className = 'pstep' + (k < i ? ' done' : k === i ? ' current' : ''); });
  const st = game.recipe.steps[i];
  STEPS[st.type](st, { dish: game.dish, dishEl: game.dishEl, redraw: () => drawDish(game.dishEl, game.dish), done: stepDone });
}

function stepDone() {
  Cue.clear();
  const next = game.step + 1;
  bigWord(pick(BRAVOS));
  sparkleOn(game.dishEl, 12);
  card(['check']);
  T.later(() => next < game.recipe.steps.length ? runStep(next) : finish(), 1500);
}

function finish() {
  T.clear(); Cue.clear();
  const r = game.recipe;
  const done = JSON.parse(localStorage.getItem('thea-cuisine') || '{}');
  done[r.id] = (done[r.id] || 0) + 1;
  localStorage.setItem('thea-cuisine', JSON.stringify(done));

  show('end');
  $('#end-title').textContent = `Bravo ${PRENOM} !`;
  const holder = $('#end-dish'); holder.innerHTML = '';
  const d = clone(game.dish);
  const node = makeDishEl(); node.style.setProperty('--size', '40vmin');
  holder.appendChild(node); drawDish(node, d);
  node.classList.add('drop-target');
  $('#end-stars').innerHTML = [0, 1, 2].map(i => `<span style="animation-delay:${0.4 + i * 0.3}s">${STAR('#ffd23f')}</span>`).join('');
  confetti();

  // On "mange" le plat : chaque tape croque un morceau LÀ où on tape (marque de dents),
  // les décorations sous la bouchée disparaissent, et au bout de BITES bouchées il ne reste que des miettes.
  const BITES = 7;
  const bites = []; // centres en % du plat
  node.onclick = e => {
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    bites.push({ x, y, r: 17 });
    node.classList.remove('drop-target', 'wobble'); void node.offsetWidth; node.classList.add('wobble');
    sparkle(e.clientX, e.clientY, 5);
    d.items = d.items.filter(it => Math.hypot(it.x - x, it.y - y) > 15);
    if (bites.length >= BITES) {
      d.base = null; d.sauce = null; d.items = [];
      addItem(d, 'crumbs', { x: 50, y: 50 }, 2.6); node.onclick = null; bigWord('Miam !');
      drawDish(node, d); biteMask(node, []);
      return;
    }
    drawDish(node, d); biteMask(node, bites);
  };
}

/* Trous de bouchées dans le contenu du plat (pas dans l'assiette) : un grand rond + des petites dents tout autour.
   Masque CSS : chaque rond est un dégradé transparent, les calques se combinent en intersection. */
function biteMask(node, bites) {
  const nr = node.getBoundingClientRect();
  node.querySelectorAll('.fill, .items').forEach(layer => {
    if (!bites.length) { layer.style.webkitMaskImage = layer.style.maskImage = ''; return; }
    const lr = layer.getBoundingClientRect();
    if (lr.width < 1) return;
    const holes = [];
    bites.forEach(b => {
      const cx = nr.left + nr.width * b.x / 100, cy = nr.top + nr.height * b.y / 100, rr = nr.width * b.r / 100;
      holes.push([cx, cy, rr]);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + b.x; holes.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, rr * .32]); }
    });
    const g = holes.map(([cx, cy, rr]) => {
      const px = (cx - lr.left) / lr.width * 100, py = (cy - lr.top) / lr.height * 100;
      const rx = rr / lr.width * 100, ry = rr / lr.height * 100;
      return `radial-gradient(ellipse ${rx.toFixed(2)}% ${ry.toFixed(2)}% at ${px.toFixed(2)}% ${py.toFixed(2)}%, transparent 97%, #000 100%)`;
    }).join(',');
    layer.style.webkitMaskImage = layer.style.maskImage = g;
    layer.style.webkitMaskComposite = 'source-in'; layer.style.maskComposite = 'intersect';
  });
}

function goHome() {
  T.clear(); Cue.clear(); resetStage();
  buildHome();
  show('home');
}

/* ====== Accueil : chaque carte montre le plat fini ====== */
function buildHome() {
  $('#title-name').textContent = PRENOM;
  const done = JSON.parse(localStorage.getItem('thea-cuisine') || '{}');
  const list = $('#recipe-list'); list.innerHTML = '';
  RECIPES.forEach((r, i) => {
    const c = el('button', 'recipe-card');
    c.style.setProperty('--c', r.color);
    c.style.animationDelay = i * 0.1 + 's';
    const pv = makeDishEl(); pv.style.setProperty('--size', '18vmin');
    c.appendChild(pv); drawDish(pv, newDish(r.preview));
    c.appendChild(el('div', 'name', r.name));
    if (r.level > 2) c.appendChild(el('div', 'level two', art('chef-hat') + art('chef-hat')));
    else if (r.level > 1) c.appendChild(el('div', 'level', art('chef-hat')));
    if (done[r.id]) c.appendChild(el('div', 'stars', STAR('#ffd23f')));
    c.onclick = () => startRecipe(r);
    list.appendChild(c);
  });
}

/* ====== Boutons ====== */
// Pendant une recette, la maison demande 2 tapes (évite de quitter par erreur avec la paume)
let homeArmed = null;
$('#btn-home').onclick = e => {
  const b = e.currentTarget;
  if (homeArmed) { clearTimeout(homeArmed); homeArmed = null; b.classList.remove('armed'); goHome(); return; }
  b.classList.add('armed');
  homeArmed = setTimeout(() => { homeArmed = null; b.classList.remove('armed'); }, 2000);
};
$('#btn-menu').onclick = goHome;
$('#btn-again').onclick = () => startRecipe(game.recipe);
// Aide : la flèche, la cible et la main apparaissent (sinon l'ours remontre sa carte)
helpBtn.onclick = () => {
  if (Cue.opts) Cue.show();
  else { bubbleEl.classList.remove('pop'); void bubbleEl.offsetWidth; bubbleEl.classList.add('pop'); }
};

/* Plein écran : bouton du kit commun (thea-kit.js), placé selon l'écran dans style.css */

/* Pas de zoom, pas de menu, pas de sélection sur tablette */
['contextmenu', 'gesturestart', 'gesturechange', 'dblclick', 'selectstart', 'dragstart'].forEach(t =>
  document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });

/* L'écran ne se met pas en veille pendant qu'on joue */
let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) { /* pas grave */ }
}
document.addEventListener('pointerdown', keepAwake);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });

/* Hors ligne : une fois ouvert depuis un site (https), le jeu marche sans internet */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

window.addEventListener('resize', () => Cue.draw());
document.body.dataset.screen = 'home';
buildHome();
