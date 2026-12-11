/* ====== La cuisine de Théa : moteur ======
   Écrans, plat, guide (l'ours et sa carte), aides, effets, glisser-déposer.
   Pile (docs/FRAMEWORK.md § 2, 6) : GSAP pour toute animation qui réagit à l'enfant, les enchaînements,
   les minuteries (delayedCall) et le glisser-déposer (Draggable) ; canvas-confetti pour la fête de fin.
   Le CSS ne garde que le décor qui bouge tout seul. */
gsap.registerPlugin(Draggable, MotionPathPlugin);
gsap.defaults({ overwrite: 'auto' }); // une nouvelle animation d'une propriété remplace l'ancienne

/* ====== Raccourcis ====== */
const $ = (s, root = document) => root.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const centerOf = node => { const r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const clone = o => JSON.parse(JSON.stringify(o));
const VM = () => Math.min(innerWidth, innerHeight) / 100; // 1 vmin en px
const vm = n => n * VM();
const hitTest = (x, y, target, pad = 40) => {
  const r = target.getBoundingClientRect();
  return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
};
const stage = $('#stage'), fx = $('#fx');

/* ====== Portée d'une étape (gsap.context, FRAMEWORK § 6.8) ======
   Tout ce qu'une étape lance avec GSAP (animations, minuteries, Draggable) est enregistré dans sa portée ;
   en changeant d'étape ou d'écran, Scope.reset() arrête tout d'un coup : aucune minuterie fantôme,
   aucun vol qui atterrit dans l'étape d'après. */
const Scope = {
  ctx: gsap.context(() => {}),
  reset() { this.ctx.revert(); this.ctx = gsap.context(() => {}); fx.replaceChildren(); },
  /* exécute fn dans la portée : ce qu'elle crée avec GSAP y est enregistré */
  run(fn) { let r; this.ctx.add(() => { r = fn(); }); return r; },
  /* rappel (tape, glisser, arrivée d'un vol) : exécuté dans la portée où il a été créé, jamais si elle est finie */
  bind(fn) {
    const c = this.ctx, scope = this;
    return function (...a) { if (c !== scope.ctx) return; let r; c.add(() => { r = fn.apply(this, a); }); return r; };
  },
};
/* ====== Mode facile (décision d'Alban, 29/11/2026) ======
   Par défaut, déplacer un objet = le GLISSER jusqu'à sa place (une tape le fait seulement sauter vers sa place,
   pour montrer où aller), et les gestes se font vraiment (tourner, frotter, éplucher…). En mode facile (bouton 🐣
   de l'accueil, 2 tapes), une tape suffit pour déplacer et fait avancer les gestes. Retenu sur la tablette. */
const Mode = {
  easy: (() => { try { return localStorage.getItem('thea-cuisine-facile') === '1'; } catch (e) { return false; } })(),
  set(v) {
    this.easy = !!v;
    try { localStorage.setItem('thea-cuisine-facile', v ? '1' : '0'); } catch (e) { /* navigation privée : le réglage ne survit pas */ }
    $('#btn-easy').classList.toggle('on', this.easy);
  },
};
/* « dans s secondes » : remplace setTimeout, s'annule avec l'étape */
const later = (s, fn) => Scope.run(() => gsap.delayedCall(s, Scope.bind(fn)));

/* ====== Petites animations communes ====== */
/* Les petites animations de forme (apparitions, rebonds, « non ») portent data:'pop' : le test de chevauchement
   les termine d'un coup pour mesurer la taille au repos (tools/overlap-check.js). */
const pop = node => Scope.run(() => gsap.fromTo(node, { scale: .6 }, { scale: 1, duration: .35, ease: 'back.out(3)', data: 'pop' }));
/* apparition « pop » (étagère, plateau…) */
const popIn = (nodes, delay = 0, stagger = 0) => Scope.run(() =>
  gsap.from(nodes, { scale: 0, duration: .4, ease: 'back.out(2.5)', delay, stagger, data: 'pop' }));
/* l'objet gigote (mauvais ingrédient, plat qui reçoit quelque chose) */
const bump = node => Scope.run(() =>
  gsap.to(node, { keyframes: { rotation: [0, -6, 6, 0], scale: [1, 1.04, 1.04, 1] }, duration: .5, data: 'pop' }));

/* ====== Le guide : un ours qui montre une carte-image de ce qu'il faut faire ====== */
const guideEl = $('#guide'), bubbleEl = $('#bubble'), bearEl = $('.guide-char');
bearEl.innerHTML = art('bear');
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
  pop(bubbleEl);
}
function cardCount(k) { bubbleEl.querySelectorAll('.card-dots span').forEach((s, i) => s.classList.toggle('on', i < k)); }

/* L'ours fait « non » de la tête (mauvais ingrédient) et remontre sa carte.
   On tourne son dessin, pas .guide-char qui se balance en CSS (les deux se battraient). */
function nope(node) {
  if (node) bump(node);
  Scope.run(() => gsap.to(bearEl.firstElementChild, { keyframes: { rotation: [0, -12, 12, -8, 6, 0] }, duration: .6, transformOrigin: '50% 90%' }));
  pop(bubbleEl);
}

/* ====== Repères visuels : flèche, cible qui pulse, main qui montre le geste ======
   Ils ne s'affichent QUE quand on appuie sur le bouton d'aide (la main).
   Sans aide, c'est la carte de l'ours qui dit quoi faire.
   Si l'enfant ne fait rien pendant un moment, le bouton d'aide se met à bouger.
   opts : { from(), to() } = flèche de l'un vers l'autre ; { to, circle } = tourner ; { to, swipe } = frotter. */
const AIDE_AUTO = false;  // true = flèches toujours visibles (version plus facile)
const NUDGE_S = 10;       // secondes sans rien faire avant que le bouton d'aide bouge
const REDEMO_S = 4;       // la main revient montrer le geste après ce délai
const cueLayer = $('#cue'), handEl = $('#hand'), helpBtn = $('#btn-help');
const Cue = {
  opts: null, shown: false, target: null, loop: null, timer: null, demoTl: null,
  set(opts) {
    this.clear();
    this.opts = opts;
    if (AIDE_AUTO) this.show(opts.delay ?? .9); else this.arm();
  },
  /* l'aide est demandée : flèche + cible + main, jusqu'à la prochaine consigne */
  show(delay = 0) {
    if (!this.opts) return;
    this.shown = true; this.stop();
    if (this.loop) this.loop.kill();
    this.loop = gsap.to({}, { duration: .4, repeat: -1, onRepeat: () => this.draw() }); // suit les objets qui bougent
    this.draw();
    this.wait(delay, () => this.demo());
  },
  clear() {
    this.stop();
    if (this.loop) this.loop.kill();
    this.loop = null; this.opts = null; this.shown = false; cueLayer.innerHTML = ''; cueLayer.dataset.d = '';
    this.mark(null);
  },
  /* arrête la main et l'attente en cours */
  stop() {
    if (this.timer) this.timer.kill();
    if (this.demoTl) this.demoTl.kill();
    this.timer = this.demoTl = null;
    handEl.classList.add('hidden'); helpBtn.classList.remove('nudge');
  },
  wait(s, fn) { if (this.timer) this.timer.kill(); this.timer = gsap.delayedCall(s, fn); },
  arm() {
    this.stop();
    if (this.opts && !this.shown) this.wait(NUDGE_S, () => { helpBtn.classList.add('nudge'); pop(bubbleEl); });
  },
  /* l'enfant a touché l'écran : on cache la main, elle reviendra si rien ne se passe */
  poke() {
    if (!this.opts) return;
    if (!this.shown) { this.arm(); return; }
    this.stop(); this.wait(REDEMO_S, () => this.demo());
  },
  /* cible : deux anneaux (proche orange, loin jaune) dont seule l'opacité pulse, sur leur calque (style.css) ;
     un outline-offset animé repeignait l'objet visé à chaque image. Un innerHTML de la cible les efface : draw() les remet. */
  mark(to) {
    if (this.target === to) { if (to && !to.querySelector(':scope > .cue-ring')) this.ring(to); return; }
    if (this.target) { this.target.classList.remove('drop-target'); this.target.querySelectorAll(':scope > .cue-ring').forEach(r => r.remove()); }
    this.target = to; if (to) { to.classList.add('drop-target'); this.ring(to); }
  },
  ring(to) {
    if (getComputedStyle(to).position === 'static') to.style.position = 'relative';
    to.append(el('i', 'cue-ring'), el('i', 'cue-ring far'));
  },
  draw() {
    const o = this.opts; if (!o) return;
    const to = o.to && o.to(), from = o.from && o.from();
    this.mark(to);
    if (!from || !to) { cueLayer.innerHTML = ''; cueLayer.dataset.d = ''; return; }
    const a = centerOf(from), b = centerOf(to);
    const rb = to.getBoundingClientRect(), stop = Math.min(rb.width, rb.height) * 0.42;
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ex = b.x - (b.x - a.x) / len * stop, ey = b.y - (b.y - a.y) / len * stop;
    const sx = a.x + (b.x - a.x) / len * 50, sy = a.y + (b.y - a.y) / len * 50;
    const mx = (sx + ex) / 2, my = Math.min(sy, ey) - 60;
    const d = `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`;
    if (cueLayer.dataset.d === d) return; // rien n'a bougé : ne pas repeindre la flèche
    cueLayer.dataset.d = d;
    cueLayer.innerHTML = `<svg width="100%" height="100%"><defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ff9f1c"/></marker></defs>
      <path class="cue-path" d="${d}" marker-end="url(#ah)"/></svg>`;
  },
  /* la main montre le geste deux fois, puis revient après REDEMO_S */
  demo() {
    const o = this.opts; if (!o) return;
    const to = o.to && o.to(); if (!to) return;
    const from = o.from && o.from(), b = centerOf(to), r = to.getBoundingClientRect();
    const tl = this.demoTl = gsap.timeline({ repeat: 1, onComplete: () => { handEl.classList.add('hidden'); this.wait(REDEMO_S, () => this.demo()); } });
    handEl.classList.remove('hidden');
    if (o.circle || o.swipe) {
      const path = o.circle
        ? Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 4; return { x: b.x + Math.cos(a) * r.width * .25, y: b.y + Math.sin(a) * r.height * .25 }; })
        : [0, 1, 2, 3, 4, 5, 6].map(i => ({ x: b.x + (i % 2 ? 1 : -1) * r.width * .3, y: b.y + (i - 3) * r.height * .06 }));
      tl.set(handEl, { ...path[0], scale: .9, opacity: 1 })
        .to(handEl, { duration: 2.6, ease: 'sine.inOut', motionPath: { path: path.slice(1), curviness: o.circle ? 1.5 : .6 } });
    } else if (from) {
      const a = centerOf(from);
      tl.set(handEl, { x: a.x, y: a.y, scale: 1, opacity: 0 })
        .to(handEl, { opacity: 1, duration: .27 })
        .to(handEl, { scale: .8, duration: .27 })
        .to(handEl, { x: b.x, y: b.y, duration: .9, ease: 'power1.inOut' })
        .to(handEl, { scale: 1, duration: .18 })
        .to(handEl, { opacity: 0, duration: .18 });
    } else {
      tl.set(handEl, { x: b.x, y: b.y, scale: 1, opacity: 1 })
        .to(handEl, { scale: .75, duration: .36, repeat: 4, yoyo: true, ease: 'sine.inOut' });
    }
  },
};
document.addEventListener('pointerdown', () => Cue.poke(), true);

/* ====== Effets visuels ====== */
const STAR = c => `<svg viewBox="0 0 100 100"><path d="M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38Z" fill="${c}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`;
const SPARK_COLORS = ['#ffd23f', '#ff8fb1', '#7ed4ff', '#9be38a', '#ffb703'];
/* une gerbe d'étoiles autour d'un point de l'écran */
function sparkle(x, y, n = 8) {
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const s = el('div', 'spark', STAR(pick(SPARK_COLORS))); fx.appendChild(s);
      const a = (i / n) * Math.PI * 2, d = rand(60, 140);
      gsap.fromTo(s, { x, y, xPercent: -50, yPercent: -50 },
        { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: .3, rotation: 180, opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => s.remove() });
    }
  });
}
const sparkleOn = (node, n) => { const c = centerOf(node); sparkle(c.x, c.y, n); };
/* un grand mot (« Bravo ! », « Ding ! ») qui apparaît puis s'envole */
function bigWord(text) {
  const w = el('div', 'big-word', text); fx.appendChild(w);
  Scope.run(() => gsap.timeline({ onComplete: () => w.remove() })
    .fromTo(w, { xPercent: -50, yPercent: -50, scale: 0 }, { scale: 1.2, duration: .3, ease: 'back.out(2)' })
    .to(w, { scale: 1, duration: .18 })
    .to(w, { yPercent: -70, opacity: 0, duration: .5, ease: 'power1.in' }, '+=.25'));
}
/* fête de fin (canvas-confetti, FRAMEWORK § 8) */
function party() {
  const opts = { particleCount: 70, spread: 75, startVelocity: 55, disableForReducedMotion: true,
    colors: ['#ff5c93', '#ffd23f', '#2ec4b6', '#8e6bff', '#ff9f1c', '#6ad35a', '#4fb8ee'] };
  confetti({ ...opts, angle: 60, origin: { x: 0, y: .75 } });
  confetti({ ...opts, angle: 120, origin: { x: 1, y: .75 } });
}

/* Fait voler un dessin d'un point de l'écran à un autre, en arc (MotionPath).
   .then(fn) : fn est appelée à l'arrivée, jamais si l'étape a changé entre-temps. */
function fly(name, from, to, { size = 14, dur = .65, endScale = 0.5 } = {}) {
  const f = el('div', 'flyer', art(name)); fx.appendChild(f);
  f.style.width = f.style.height = size + 'vmin';
  const arrive = [];
  const lift = -Math.min(200, Math.abs(to.x - from.x) * 0.4 + 60);
  Scope.run(() => {
    gsap.set(f, { x: from.x, y: from.y, xPercent: -50, yPercent: -50 });
    gsap.timeline({ onComplete: () => { f.remove(); arrive.forEach(fn => fn()); } })
      .to(f, { duration: dur, ease: 'power1.inOut', motionPath: { path: [{ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + lift }, to], curviness: 1 } }, 0)
      .to(f, { duration: dur, keyframes: { scale: [1, 1.1, endScale], rotation: [0, -15, 10] } }, 0);
  });
  return { then(fn) { arrive.push(Scope.bind(fn)); } };
}

/* ====== Prendre un objet : une tape suffit, le glisser jusqu'à la cible marche aussi (Draggable) ======
   onDrop(p, from) : p = point de dépôt (null pour une tape), from = centre de l'objet quand on le lâche.
   onDrop renvoie false = refusé : l'objet revient à sa place, gigote, l'ours dit non.
   Une tape seule ne déplace qu'en mode facile ; sinon l'objet saute un peu vers sa cible et revient (« glisse-moi là »).
   Lâché ailleurs, ou canStart() faux : il revient doucement à sa place, sans punition.
   stay : l'objet garde sa position après le dépôt (l'étape l'anime elle-même : plat qu'on verse, qu'on enfourne). */
function drag(node, { target, onDrop, canStart = () => true, stay = false }) {
  let hov = null;
  const hover = t => {
    if (t === hov) return;
    if (hov) gsap.to(hov, { scale: 1, duration: .15 });
    hov = t; if (t) gsap.to(t, { scale: 1.08, duration: .15 });
  };
  const back = () => gsap.to(node, { x: 0, y: 0, scale: 1, duration: .35, ease: 'back.out(2)' });
  const show = () => { // mode normal, une tape : petit saut vers la cible, puis retour
    const t = target(); if (!t) return back();
    const a = centerOf(node), b = centerOf(t), k = vm(5) / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    gsap.timeline().to(node, { x: (b.x - a.x) * k, y: (b.y - a.y) * k, duration: .18, ease: 'power2.out' })
      .to(node, { x: 0, y: 0, scale: 1, duration: .3, ease: 'back.out(3)' });
  };
  const drop = p => {
    const from = centerOf(node);
    if (!stay) gsap.set(node, { x: 0, y: 0, scale: 1 });
    if (onDrop(p, from) === false) { back(); nope(node); }
  };
  return Draggable.create(node, {
    // zIndexBoost (activé par défaut dans Draggable) laisse un z-index de 1000+ sur l'objet : le plat (le même d'une
    // étape à l'autre) passait alors devant les ustensiles des étapes suivantes. L'ordre de la page suffit (style.css, « Empilement »).
    type: 'x,y', zIndexBoost: false, minimumMovement: 12,
    onPress: Scope.bind(() => { if (canStart()) gsap.to(node, { scale: 1.15, duration: .12 }); }),
    onClick: Scope.bind(() => (!canStart() ? back() : Mode.easy ? drop(null) : show())),
    onDragStart: Scope.bind(() => node.classList.add('dragging')),
    onDrag: Scope.bind(function () { const t = target(); hover(t && hitTest(this.pointerX, this.pointerY, t) ? t : null); }),
    onDragEnd: Scope.bind(function () {
      node.classList.remove('dragging'); hover(null);
      const t = target(), p = { x: this.pointerX, y: this.pointerY };
      if (canStart() && t && hitTest(p.x, p.y, t)) drop(p); else back();
    }),
  })[0];
}

/* ====== Le plat (bol, poêle, moule, assiette) ======
   dish = { type, base, fs, sauce, ss, items: [{ id, art, x, y, r, s }] } */
let itemId = 0;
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
/* Dessine le plat d'après ses données. Le contenu suit en transitions CSS (remplissage, morceaux qui
   apparaissent ou s'en vont) : c'est un affichage de données, pas une animation de geste. */
const baseKey = b => b ? `${b.kind}|${b.color || ''}|${(b.t || 0).toFixed(2)}` : '';
function drawDish(node, d) {
  node.classList.remove('bowl', 'pan', 'mold', 'plate', 'pot', 'sheet', 'glass', 'waffle'); node.classList.add('dish', d.type);
  const [fill, sauce] = node.querySelectorAll('.fill');
  [[fill, d.base, d.fs], [sauce, d.sauce, d.ss]].forEach(([f, b, s]) => {
    const k = baseKey(b);
    if (f.dataset.key !== k) { f.dataset.key = k; f.innerHTML = fillSVG(b); }
    f.style.setProperty('--fs', b ? s : 0);
  });
  const box = node.querySelector('.items');
  const keep = new Set(d.items.map(i => String(i.id)));
  [...box.children].forEach(c => {
    if (keep.has(c.dataset.id) || c.dataset.id === 'x') return;
    c.style.opacity = 0; c.style.setProperty('--s', 0); c.dataset.id = 'x';
    c.addEventListener('transitionend', () => c.remove(), { once: true });
  });
  d.items.forEach(it => {
    let c = box.querySelector(`[data-id="${it.id}"]`);
    if (!c) { c = el('div', 'it'); c.dataset.id = it.id; c.style.setProperty('--s', 0); box.appendChild(c); void c.offsetWidth; /* part de 0 : la transition CSS le fait grandir */ }
    if (c.dataset.art !== it.art) { c.dataset.art = it.art; c.innerHTML = art(it.art); }
    c.style.left = it.x + '%'; c.style.top = it.y + '%';
    c.style.setProperty('--r', it.r + 'deg'); c.style.setProperty('--s', it.s * itemSize(it.art)); // proportions : art.js, ITEM_SIZE
  });
}

/* ====== Partie ====== */
const game = { recipe: null, step: 0, dish: null, dishEl: null };
const stepIcon = st => ({ add: st.src, cut: st.src, mix: st.tool || 'spoon', pour: st.to + '-icon', cook: st.with + '-icon', decorate: 'sprinkles',
  shape: st.src, roll: 'rolling-pin', spread: st.src, skewer: 'brochette',
  crack: 'egg', grate: 'grater', squeeze: 'juicer', stamp: 'cutter-star', sift: 'sieve',
  peel: 'peeler', mash: 'masher', whip: 'whisk', scoop: 'ice-scoop', pipe: 'piping-bag', waffle: 'waffle-icon' })[st.type];

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  guideEl.classList.toggle('hidden', id !== 'game');
  document.body.dataset.screen = id; // place des boutons 🌈/🔄 selon l'écran (style.css)
  // numéro de build du kit : dans la bande de l'ours pendant une partie (le bas de la scène est au jeu)
  if (window.TheaKit && TheaKit.buildIn) TheaKit.buildIn(id === 'game' ? guideEl : null);
}
/* nouvel écran ou nouvelle étape : on arrête tout ce qui tournait et on vide la scène */
function clearAll() {
  Scope.reset(); Cue.clear();
  stage.onpointerdown = null;
  stage.innerHTML = '';
}

function startRecipe(recipe) {
  clearAll();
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
  clearAll();
  game.step = i;
  [...$('#progress').children].forEach((d, k) => { d.className = 'pstep' + (k < i ? ' done' : k === i ? ' current' : ''); });
  const st = game.recipe.steps[i];
  Scope.run(() => STEPS[st.type](st, { dish: game.dish, dishEl: game.dishEl, redraw: () => drawDish(game.dishEl, game.dish), done: stepDone }));
}

function stepDone() {
  Cue.clear();
  const next = game.step + 1;
  bigWord(pick(BRAVOS));
  sparkleOn(game.dishEl, 12);
  card(['check']);
  later(1.5, () => (next < game.recipe.steps.length ? runStep(next) : finish()));
}

function finish() {
  clearAll();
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
  party();

  // On « mange » le plat comme une vraie bouchée : chaque tape croque le BORD, du côté où l'on tape (une
  // demi-lune avec la marque des dents) ; recroquer du même côté s'enfonce vers le centre. Les décorations prises
  // dans la bouchée sont mangées ; au bout de BITES bouchées il ne reste que des miettes.
  const BITES = 7, BR = 17;  // BR : rayon d'une bouchée, en % de la largeur du plat
  const bites = [];          // { x, y, r, a } : centre (% du plat), rayon, côté (angle depuis le centre du plat)
  const eaten = (x, y) => bites.some(b => Math.hypot(x - b.x, y - b.y) < b.r);
  // rayon de ce qui se mange (la garniture, ou à défaut le cercle des morceaux), en % de la largeur du plat
  const foodR = () => {
    const f = node.querySelector('.fill').getBoundingClientRect(), w = node.getBoundingClientRect().width;
    if (d.base && f.width > 1) return f.width / 2 / w * 100;
    return Math.max(20, ...d.items.map(it => Math.hypot(it.x - 50, it.y - 50) + 8));
  };
  node.onclick = Scope.bind(e => {
    const r = node.getBoundingClientRect();
    const a = Math.atan2((e.clientY - r.top) / r.height * 100 - 50, (e.clientX - r.left) / r.width * 100 - 50);
    let edge = foodR(); // le bord qui reste de ce côté
    while (edge > 0 && eaten(50 + Math.cos(a) * edge, 50 + Math.sin(a) * edge)) edge -= 1;
    const c = edge + BR * .45, x = 50 + Math.cos(a) * c, y = 50 + Math.sin(a) * c; // la bouchée mord ~55 % de son rayon
    bites.push({ x, y, r: BR, a });
    node.classList.remove('drop-target'); bump(node);
    sparkle(r.left + r.width * (50 + Math.cos(a) * edge) / 100, r.top + r.height * (50 + Math.sin(a) * edge) / 100, 5);
    d.items = d.items.filter(it => Math.hypot(it.x - x, it.y - y) > BR - 2);
    if (bites.length >= BITES) {
      d.base = null; d.sauce = null; d.items = [];
      addItem(d, 'crumbs', { x: 50, y: 50 }, 2.6); node.onclick = null; bigWord('Miam !');
      drawDish(node, d); biteMask(node, []);
      return;
    }
    drawDish(node, d); biteMask(node, bites);
  });
}

/* Trous de bouchées dans le contenu du plat (pas dans l'assiette) : un grand rond, et des petites dents sur
   l'arc tourné vers l'intérieur du plat (celui qui entame la nourriture), qui donnent le bord festonné d'une bouchée.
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
      for (let k = 0; k < 9; k++) { const a = b.a + Math.PI + (k / 8 - .5) * Math.PI * .9; holes.push([cx + Math.cos(a) * rr * .97, cy + Math.sin(a) * rr * .97, rr * .15]); }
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
  clearAll();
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
  const disarm = () => { if (homeArmed) homeArmed.kill(); homeArmed = null; b.classList.remove('armed'); };
  if (homeArmed) { disarm(); goHome(); return; }
  b.classList.add('armed');
  homeArmed = gsap.delayedCall(2, disarm);
};
$('#btn-menu').onclick = goHome;
// Mode facile : 2 tapes aussi (une tape isolée d'un enfant ne change rien)
let easyArmed = null;
$('#btn-easy').onclick = e => {
  const b = e.currentTarget;
  const disarm = () => { if (easyArmed) easyArmed.kill(); easyArmed = null; b.classList.remove('armed'); };
  if (easyArmed) { disarm(); Mode.set(!Mode.easy); bump(b); return; }
  b.classList.add('armed');
  easyArmed = gsap.delayedCall(2, disarm);
};
Mode.set(Mode.easy);
$('#btn-again').onclick = () => startRecipe(game.recipe);
// Aide : la flèche, la cible et la main apparaissent (sinon l'ours remontre sa carte)
helpBtn.onclick = () => { if (Cue.opts) Cue.show(); else pop(bubbleEl); };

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
