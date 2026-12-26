/* ====== Étapes de recette : une fonction par type (ajouter, couper, mélanger, verser, cuire, décorer…) ======
   Chaque étape reçoit (st, ctx) : st = l'étape de recipes.js, ctx = { dish, dishEl, redraw(), done() }.
   Tout ce qu'elle crée avec GSAP vit dans la portée de l'étape (game.js, Scope) et s'arrête avec elle.
   Gestes avancés (casser, râper, presser, emporte-pièce, sucre glace) : gestes.js. */

/* ====== Positions ======
   La scène n'a que le jeu (l'ours et les boutons ont leurs zones à eux) : chaque étape range ses éléments
   côte à côte s'il y a la place, sinon les uns sous les autres, en vmin de la scène.
   Contrôle : node tools/overlap-check.js */
function stageSize() { const r = stage.getBoundingClientRect(), v = VM(); return { W: r.width / v, H: r.height / v }; }
const vOf = px => px / VM();
/* place un élément centré en (cx, cy) vmin de la scène, converti en % pour suivre un redimensionnement ;
   retient sa boîte (node.box) pour viser un point de l'élément sans attendre la fin d'une transition */
function putAt(node, cx, cy, w, h) {
  const { W, H } = stageSize();
  node.style.left = `calc(${cx / W * 100}% - ${w / 2}vmin)`;
  node.style.top = `calc(${cy / H * 100}% - ${h / 2}vmin)`;
  node.box = { cx, cy, w, h };
}
/* agrandit d'un facteur z un appareil dessiné en vmin (planche, four, plaque) : propriété CSS scale (--z, style.css),
   indépendante du transform de GSAP ; node.box = la taille vue, pour viser et poser le plan de travail */
function zoomAt(node, cx, cy, w, h, z) { putAt(node, cx, cy, w, h); node.style.setProperty('--z', z); node.box = { cx, cy, w: w * z, h: h * z }; }
function putDish(node, cx, cy, size) { node.style.setProperty('--size', size + 'vmin'); putAt(node, cx, cy, size, size); }
/* place le CENTRE d'un élément centré par translate(-50%, -50%) */
function centerAt(node, cx, cy) { const { W, H } = stageSize(); node.style.left = cx / W * 100 + '%'; node.style.top = cy / H * 100 + '%'; }
/* répartit des tailles sur une longueur, avec des marges égales ; renvoie les centres */
function share(sizes, L) {
  const g = Math.max(0, L - sizes.reduce((a, b) => a + b, 0)) / (sizes.length + 1);
  let x = g; return sizes.map(s => { const c = x + s / 2; x += s + g; return c; });
}
/* point de l'écran → px dans la scène */
function toStage(p) { const s = stage.getBoundingClientRect(); return { x: p.x - s.left, y: p.y - s.top }; }
/* point (fx, fy) d'un élément placé par putAt / putDish, en px dans la scène (sa place prévue) */
function stagePt(node, fx = .5, fy = .5) { const b = node.box; return { x: vm(b.cx + b.w * (fx - .5)), y: vm(b.cy + b.h * (fy - .5)) }; }
/* échelle de fin d'un vol pour qu'il se pose à la taille exacte du morceau (largeur .it = 22 % du plat, cf. style.css) */
const landScale = (dishEl, name, s, flyVmin = 14) => dishEl.getBoundingClientRect().width * .22 * s * itemSize(name) / vm(flyVmin);
/* Récipients peints, vus de face un peu plongeants et POSÉS (Alban, 14/12/2026 : plus de disque vu du dessus collé au mur).
   Le plat est une boîte carrée (--size) ; sa peinture (art/<type>.webp) est posée en bas de la boîte : largeur iw × la boîte
   (une poêle ou une marmite déborde par son manche / ses anses), décalée de ix, rapport hauteur / largeur ar.
   Le contenu est dans l'ouverture : ellipse centrée à cy (fraction de la hauteur de la boîte), large de ow, écrasée à k ;
   moins plein, il descend de drop (fraction de la boîte). Mesuré sur chaque peinture ; style.css lit ces valeurs (drawDish).
   Point d'un plat (x, y en %) ↔ point de l'écran : spotToScreen / screenToSpot. */
const DISH = {
  bowl:   { iw: 1,    ix: 0,     ar: .461, cy: .68, k: .28, ow: .84, drop: .06 },
  plate:  { iw: 1,    ix: 0,     ar: .527, cy: .70, k: .42, ow: .80, drop: 0 },
  pan:    { iw: 1.45, ix: -.01,  ar: .483, cy: .55, k: .42, ow: .84, drop: 0, shx: .34 },
  mold:   { iw: 1,    ix: 0,     ar: .689, cy: .54, k: .36, ow: .86, drop: .06 },
  pot:    { iw: 1.25, ix: -.125, ar: .714, cy: .27, k: .31, ow: .88, drop: .10 },
  sheet:  { iw: 1,    ix: 0,     ar: .425, cy: .77, k: .35, ow: .84, drop: 0 },
  coupe:  { iw: 1,    ix: 0,     ar: 1,    cy: .19, k: .26, ow: .86, drop: .04 },
  glass:  { iw: .6,   ix: .2,    ar: 1.66, cy: .07, k: .17, ow: .52, drop: 0, fond: .88 },   // fond : verre transparent, ce qu'on verse coule jusqu'en bas
  waffle: { iw: 1,    ix: 0,     ar: .708, cy: .55, k: .52, ow: .86, drop: 0 },
};
const dishType = node => Object.keys(DISH).find(t => node.classList.contains(t)) || 'plate';
const spotFrame = node => { const f = DISH[dishType(node)]; return { cy: f.cy * 100, k: f.k }; };
/* bas du dessin d'un plat placé par putDish (vmin de la scène) = bas de sa boîte ; poser un plat : son bas sur baseY */
const putDishOn = (node, cx, baseY, size) => putDish(node, cx, baseY - size / 2, size);
function spotToScreen(node, s) {
  const r = node.getBoundingClientRect(), f = spotFrame(node);
  return { x: r.left + r.width * s.x / 100, y: r.top + r.height * (f.cy + (s.y - 50) * f.k) / 100 };
}
function screenToSpot(node, p, maxR = 28) {
  if (!p) return randomSpot(maxR);
  const r = node.getBoundingClientRect(), f = spotFrame(node);
  let x = (p.x - r.left) / r.width * 100 - 50, y = ((p.y - r.top) / r.height * 100 - f.cy) / f.k;
  const d = Math.hypot(x, y);
  if (d > maxR) { x *= maxR / d; y *= maxR / d; }
  return { x: 50 + x, y: 50 + y };
}
/* Le dessus du plan de travail (.stage::before) monte jusque derrière ce qui est posé dessus : un objet debout (bol, four,
   râpe…, et tous les plats peints) y pose sa base, la planche vue du dessus y est en entier ; au moins 18 vmin.
   En % de la scène (--counter) : il suit un redimensionnement comme le reste. Appelé après la mise en place d'une étape. */
const UPRIGHT = '.dish, .board, .oven, .stove, .grater, .juicer, .peel-veg, .ingredient.loose:not(.on-dish)';
function layCounter() {
  const { H } = stageSize(); let top = H - 18;
  for (const n of stage.children) {
    const b = n.box; if (!b) continue;
    if (n.matches(UPRIGHT)) top = Math.min(top, b.cy + b.h / 2 - 7);
    else if (n.matches('.dish, .board')) top = Math.min(top, b.cy - b.h / 2 - 3);
  }
  stage.style.setProperty('--counter', Math.min(100, (H - Math.max(0, top)) / H * 100).toFixed(1) + '%');
}
/* {x, y} px → position left/top (les outils et le pivot sont placés en left/top, leur transform reste au CSS) */
const lt = p => ({ left: p.x, top: p.y });
const nearest = (list, p) => list.reduce((a, b) => (Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a));

/* ====== Gestes communs ====== */
/* Une tape sur la scène (ou sur un élément) pendant l'étape */
const onStageTap = fn => { stage.onpointerdown = Scope.bind(e => { e.preventDefault(); fn(e); }); };
const onTap = (node, fn) => node.addEventListener('pointerdown', Scope.bind(e => { e.preventDefault(); e.stopPropagation(); fn(e); }));

/* Le meuble sous le plan de travail (#pantry, sous la scène) : des racks ouverts où sont posés les objets à prendre,
   un emplacement par objet (Alban, 14/12/2026 : « comme un meuble avec des racks en dessous du plan de travail »).
   Une seule rangée basse ; 6 objets ou plus : deux racks sur téléphone en portrait (--n2 par rack, style.css).
   Un objet lâché à côté revient à sa place (drag). */
function pantryShelf(n) {
  const shelf = el('div', 'shelf'); shelf.style.setProperty('--n', n); shelf.style.setProperty('--n2', Math.ceil(n / 2));
  if (n >= 6) shelf.dataset.two = ''; pantry.appendChild(shelf); return shelf;
}
/* un objet du meuble : peint, dessiné à sa taille réelle (--k, SHELF_K) dans un emplacement qui garde sa zone de touche
   (Alban, 14/12/2026 : « les ingrédients plus gros que le bol […] bof ») */
function shelfItem(name, cls = 'ingredient') {
  const ing = el('div', cls, art(name, true)); ing.dataset.name = name;
  ing.style.setProperty('--k', SHELF_K[name] || .7); return ing;
}
/* Posé, pas flottant (Alban, 14/12/2026 : « moins des ingrédients qui flottent en l'air dans le box ») : le bas du dessin
   descend sur le fond de son emplacement (viewBox décalé du vide mesuré sous le dessin, contour compris), et le casier
   prend la hauteur du plus grand objet du rack (--kmax, style.css) au lieu d'un carré vide. */
function seatShelf(shelf) {
  let hmax = 0;
  shelf.querySelectorAll('.ingredient').forEach(ing => {
    const svg = ing.querySelector('svg'), k = +ing.style.getPropertyValue('--k') || .7;
    if (!svg) return;
    if (!svg.dataset.seat) {
      let bb; try { bb = svg.getBBox(); } catch (e) { return; }
      if (!bb.height) return;
      const pad = svg.querySelector('image') ? 0 : 2, bottom = Math.min(100, bb.y + bb.height + pad);
      svg.setAttribute('viewBox', `0 ${(bottom - 100).toFixed(1)} 100 100`);
      svg.dataset.seat = Math.min(1, (bottom - Math.max(0, bb.y - pad)) / 100).toFixed(3); // part haute dessinée
    }
    hmax = Math.max(hmax, k * svg.dataset.seat);
  });
  if (hmax) shelf.style.setProperty('--kmax', hmax.toFixed(3));
}
{ const p = document.getElementById('pantry'); new MutationObserver(() => p.querySelectorAll('.shelf').forEach(seatShelf)).observe(p, { childList: true, subtree: true }); }
/* taille dessinée d'un objet du meuble, en vmin : le vol qui en part démarre à cette taille */
const drawnV = ing => vOf((ing.querySelector('svg') || ing).getBoundingClientRect().width);
/* Étagère : les bons ingrédients (src × st.n) mélangés aux intrus (st.wrong).
   Un intrus posé ou tapé : l'ours dit non. drop(ing, p, from) pour un bon ; renvoie { shelf, next() }. */
function shelfOf(st, src, { target, drop, canStart = () => true }) {
  const list = Array(st.n || 1).fill(src).concat(st.wrong || []);
  if (st.wrong) shuffle(list);
  const shelf = pantryShelf(list.length);
  const good = [];
  list.forEach(name => {
    const ing = shelfItem(name); shelf.appendChild(ing);
    if (name !== src) { drag(ing, { target, onDrop: () => false }); return; }
    good.push(ing);
    drag(ing, { target, canStart: () => canStart() && !ing.classList.contains('used'),
      onDrop: (p, from) => { ing.classList.add('used'); drop(ing, p, from); } });
  });
  popIn(shelf.children, .2, .12);
  return { shelf, next: () => good.find(i => !i.classList.contains('used')) };
}

/* Frotter / rouler / tamiser : l'outil suit le doigt partout sur la scène (Draggable left,top), et ça avance
   selon le chemin parcouru au-dessus de `zone` (perWidth = largeurs de zone à parcourir). */
function rub(zone, tool, perWidth, onStep) {
  const over = d => hitTest(d.pointerX, d.pointerY, zone, 20);
  return Draggable.create(tool, {
    type: 'left,top', trigger: stage, zIndexBoost: false,
    onPressInit() { gsap.set(tool, { ...lt(toStage({ x: this.pointerX, y: this.pointerY })), ...inHand(tool) }); }, // l'outil saute sous le doigt (et se redresse)
    onDrag: Scope.bind(function () {
      if (over(this)) onStep(Math.hypot(this.deltaX, this.deltaY) / (zone.getBoundingClientRect().width * perWidth));
    }),
  })[0];
}
/* Tourner autour d'un élément (mélanger, presser) : Draggable « rotation » sur un pivot invisible posé
   au centre, déclenché par toute la scène. onTurn(angle en radians).
   follow(d) : pour qu'un outil suive le doigt (d.pointerX, d.pointerY). */
function turn(center, onTurn, { follow } = {}) {
  const pivot = el('div', 'pivot'); stage.appendChild(pivot);
  gsap.set(pivot, lt(stagePt(center)));
  let last = 0;
  return Draggable.create(pivot, {
    type: 'rotation', trigger: stage, zIndexBoost: false,
    onPress: Scope.bind(function () { last = this.rotation; if (follow) follow(this); }),
    onDrag: Scope.bind(function () { if (follow) follow(this); onTurn((this.rotation - last) * Math.PI / 180); last = this.rotation; }),
  })[0];
}
/* l'outil (cuillère, rouleau, passoire…) va se ranger au point (fx, fy) d'un élément */
const toolAt = (tool, node, fx, fy, duration = .4) => gsap.to(tool, { ...lt(stagePt(node, fx, fy)), duration, ease: 'power2.out' });
/* l'outil suit le doigt (il se redresse s'il était couché) */
const follow = tool => d => gsap.set(tool, { ...lt(toStage({ x: d.pointerX, y: d.pointerY })), ...inHand(tool) });
/* Ustensile au repos : COUCHÉ sur le plan de travail, à côté du plat, sur la ligne de sa base (Alban, 14/12/2026 : jamais
   flottant sur le mur ; contrôlé par overlap-check). side : 1 à droite du plat, -1 à gauche (s'il n'y a pas la place, de
   l'autre côté). L'ustensile garde sa prise (xPercent / yPercent) : on vise le centre de son dessin. inHand(tool) = les
   propriétés qui le redressent (à mettre dans le premier gsap.set / to du geste). */
function restTool(tool, node, side = 1, duration = .4) {
  if (tool._use === undefined) tool._use = gsap.getProperty(tool, 'rotation');
  const b = node.box, { W, H } = stageSize(), w = tool.offsetWidth, h = tool.offsetHeight, L = vOf(h) * .9;
  const right = b.cx + b.w / 2 + L / 2 + 1, left = b.cx - b.w / 2 - L / 2 - 1;
  let cx = side > 0 ? (right + L / 2 < W ? right : left) : (left - L / 2 > 0 ? left : right);
  cx = Math.max(L / 2 + 1, Math.min(W - L / 2 - 1, cx));
  const cy = Math.min(H - 3, b.cy + b.h / 2 - 2);
  const xp = gsap.getProperty(tool, 'xPercent') / 100, yp = gsap.getProperty(tool, 'yPercent') / 100;
  tool.classList.add('resting');
  return gsap.to(tool, { left: vm(cx) - w / 2 - xp * w, top: vm(cy) - h / 2 - yp * h, rotation: side > 0 ? 90 : -90, scaleX: 1, scaleY: 1, x: 0, y: 0, duration, ease: 'power2.out' });
}
const inHand = tool => { if (!tool.classList.contains('resting')) return {}; tool.classList.remove('resting'); return { rotation: tool._use }; };

const STEPS = {

  /* ---------- Mettre des ingrédients : chacun donne un résultat visible ---------- */
  add(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const startFs = dish.base ? dish.fs : 0;
    let count = 0;
    const sh = shelfOf(st, st.src, { target: () => dishEl, drop: (ing, p, from) => {
      const spot = st.center ? { x: 50, y: 50 } : screenToSpot(dishEl, p);
      const fs = drawnV(ing);
      fly(st.src, from, spotToScreen(dishEl, spot), { shelf: true, size: fs, endScale: st.res ? landScale(dishEl, st.res, st.rs || 0.85, fs) : 0.3 }).then(() => {
        count++;
        cardCount(count);
        if (st.res) addItem(dish, st.res, spot, st.rs || 0.85);
        if (st.base) { dish.base = clone(st.base); dish.fs = startFs + (st.fs - startFs) * count / st.n; }
        if (st.sauce) { dish.sauce = clone(st.sauce); dish.ss = st.ss * (0.5 + 0.5 * count / st.n); }
        const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 5);
        ctx.redraw(); bump(dishEl);
        if (count === st.n) { Cue.clear(); later(.6, ctx.done); }
      });
    } });
    // le plat posé sur le plan de travail, au plus près du meuble (glisser court) ; scène haute (portrait) : un peu plus grand
    // (Alban, 14/12/2026 : le bol est la vedette, entre trop gros (64) et rikiki (44) ; les ingrédients restent bien plus petits)
    { const { W, H } = stageSize(), size = Math.max(22, Math.min(H > 90 ? 58 : 44, H - 6, W - 6));
      putDish(dishEl, W / 2, Math.max(H / 2, H - size / 2 - 8), size); }
    card([st.src, 'arrow', dish.type + '-icon'].concat(st.n > 1 ? [{ dots: st.n }] : []));
    Cue.set({ from: sh.next, to: () => dishEl });
  },

  /* ---------- Couper : la planche montre les morceaux après chaque coupe ---------- */
  cut(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const board = el('div', 'board');
    { const { W, H } = stageSize(), BW = 46, BH = 19, K = 18; // K : les morceaux et le couteau dépassent au-dessus de la planche
      // côte à côte, posés ; l'un derrière l'autre si la place manque en largeur ou si la scène est haute (téléphone en portrait)
      if (H < W * 1.3 && W >= BW + 32 + 16) { const [bx, dx] = share([BW + 5, 32], W); putAt(board, bx - 2.5, H - 5 - BH / 2, BW, BH); putDishOn(dishEl, dx, H - 5, 32); }
      else { // scène haute : la planche est la vedette, agrandie (jusqu'à × 1,5)
        const ds = Math.max(20, Math.min(36, H - BH - K - 8)), z = Math.max(1, Math.min(1.5, (W - 8) / BW, (H - ds - 16) / (BH + K)));
        const [by, dy] = share([(BH + K) * z, ds], H); zoomAt(board, W / 2, by + K * z / 2, BW, BH, z); putDish(dishEl, W / 2, dy, ds); } }
    const pieces = el('div', 'pieces'); board.appendChild(pieces);
    const knife = el('div', 'knife', art('knife')); board.appendChild(knife);
    stage.appendChild(board);
    let stageIdx = 0, busy = false;
    const showPieces = () => {
      const list = st.stages[stageIdx];
      pieces.innerHTML = '';
      pieces.dataset.n = list.length;
      list.forEach((a, i) => { const p = el('div', 'piece', art(a)); p.style.setProperty('--r', ((i % 2 ? 1 : -1) * rand(4, 16)) + 'deg'); pieces.appendChild(p); });
    };
    showPieces();
    card(['knife', st.src, 'arrow', st.res]);
    Cue.set({ to: () => pieces });
    // c'est coupé : les morceaux sautent dans le plat un par un
    const toDish = () => {
      Cue.clear();
      const all = [...pieces.children];
      all.forEach((p, i) => later(.35 + i * .22, () => {
        const a = i / all.length * Math.PI * 2 - Math.PI / 2;
        const spot = st.ring ? { x: 50 + Math.cos(a) * 27, y: 50 + Math.sin(a) * 27 } : randomSpot(26);
        p.style.visibility = 'hidden';
        fly(st.res, centerOf(p), spotToScreen(dishEl, spot), { size: 9, endScale: landScale(dishEl, st.res, st.ring ? 0.9 : 0.7, 9) }).then(() => {
          const it = addItem(dish, st.res, spot, st.ring ? 0.9 : 0.7);
          if (st.ring) it.r = a * 180 / Math.PI + 90; // tranches bien rangées en rond
          ctx.redraw(); bump(dishEl);
          if (i === all.length - 1) later(.4, ctx.done);
        });
      }));
    };
    onTap(board, () => {
      if (busy || stageIdx >= st.stages.length - 1) return;
      busy = true;
      gsap.timeline()
        .to(knife, { x: vm(-8), y: vm(12), rotation: -25, duration: .125, ease: 'power2.in' })
        .call(Scope.bind(() => { stageIdx++; showPieces(); sparkleOn(pieces, 5); if (stageIdx < st.stages.length - 1) busy = false; else toDish(); }))
        .to(knife, { x: 0, y: 0, rotation: 0, duration: .125, ease: 'power2.out' });
    });
  },

  /* ---------- Mélanger : les ingrédients disparaissent, la pâte devient lisse ---------- */
  mix(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const ring = el('div', 'mix-ring', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="bg"/><circle cx="50" cy="50" r="46" class="fg" pathLength="100"/></svg>');
    { const { W, H } = stageSize(), s = Math.min(H > 90 ? 58 : 44, H - 16, W - 16);
      putDishOn(dishEl, W / 2, H - 5, s); ring.style.width = ring.style.height = (s + 12) + 'vmin'; putAt(ring, W / 2, H - 5 - s / 2, s + 12, s + 12); }
    stage.insertBefore(ring, dishEl);
    const fg = ring.querySelector('.fg');
    const tool = st.tool || 'spoon', keep = st.keep || [];
    const spoon = el('div', 'spoon ' + tool, art(tool)); stage.appendChild(spoon);
    const rest = d => (tool === 'blender' ? toolAt(spoon, dishEl, .62, DISH[dish.type].cy, d) : restTool(spoon, dishEl, 1, d)); // le mixeur reste dans la marmite
    rest(0);
    const startColor = (dish.base && dish.base.color) || '#f4ede0';
    const startItems = dish.items.map(i => i.s);
    card([tool, 'turn']);
    Cue.set({ to: () => dishEl, circle: true });

    let progress = 0, lastDraw = 0, finished = false;
    const spin = turn(dishEl, dA => {
      if (finished) return;
      progress = Math.min(1, progress + Math.abs(dA) / (Math.PI * 2 * 4)); // 4 tours
      fg.style.strokeDashoffset = 100 - progress * 100; // l'anneau se remplit (transition CSS)
      dish.items.forEach((it, k) => {
        const x = it.x - 50, y = it.y - 50, a = Math.atan2(y, x) + dA * 0.9, d = Math.hypot(x, y);
        it.x = 50 + Math.cos(a) * d; it.y = 50 + Math.sin(a) * d; it.r += dA * 40;
        if (st.batter) it.s = keep.includes(it.art) ? Math.max(0.5, (startItems[k] || .8) * (1 - progress * .45))
          : Math.max(0.01, (startItems[k] || .8) * (1 - progress * 1.2));
      });
      if (st.batter) { dish.base = { kind: 'batter', color: lerpColor(startColor, st.batter, Math.min(1, progress * 1.3)), t: progress }; dish.fs = Math.max(dish.fs, 0.92); }
      const now = performance.now();
      if (now - lastDraw > 70) { lastDraw = now; ctx.redraw(); }
      if (progress >= 1) {
        finished = true; spin.disable();
        if (st.batter) { dish.items = dish.items.filter(i => keep.includes(i.art)); dish.base = { kind: 'batter', color: st.batter, t: 1 }; }
        ctx.redraw(); rest(.4); Cue.clear();
        later(.3, ctx.done);
      }
    }, { follow: follow(spoon) });
  },

  /* ---------- Verser : la pâte coule du bol dans la poêle / le moule ----------
     Le récipient d'arrivée est TOUJOURS en dessous : le bol monte au-dessus, penche vers lui
     (bord droit vers le bas) et le filet tombe du bec jusque dedans. Le bol passe devant. */
  pour(st, ctx) {
    const { dish, dishEl } = ctx;
    const target = newDish({ type: st.to });
    const tEl = makeDishEl(); stage.appendChild(tEl); drawDish(tEl, target);
    stage.appendChild(dishEl); ctx.redraw(); // le bol après : il est dessiné par-dessus
    const { W, H } = stageSize(), TS = 42;
    let tx, ty = H - TS / 2 - 1; // en bas de la scène
    if (W >= 40 + TS + 12) { const [a, b] = share([40, TS], W); tx = b; putDishOn(dishEl, a, H - 3, 40); } // côte à côte, posés
    else { tx = W * .64; putDish(dishEl, W * .3, 22, 40); } // en diagonale
    putDish(tEl, tx, ty, TS);
    card([dish.type + '-icon', 'arrow', st.to + '-icon']);
    Cue.set({ from: () => dishEl, to: () => tEl });
    const d = drag(dishEl, { target: () => tEl, stay: true, onDrop: () => {
      d.disable(); Cue.clear();
      // bec du bol = son bord droit ; penché de A degrés (sens des aiguilles), il descend vers la droite.
      // On place le bol pour que ce bec soit juste AU-DESSUS du centre du récipient d'arrivée.
      const A = 45, ra = A * Math.PI / 180, lip = [.48, -.04];
      const lx = lip[0] * Math.cos(ra) - lip[1] * Math.sin(ra), ly = lip[0] * Math.sin(ra) + lip[1] * Math.cos(ra);
      const lipY = ty - TS / 2 - 5; // le bec reste au-dessus du bord
      const PS = Math.max(20, Math.min(32, (lipY - 2) / (ly + .72))); // le bol penché tient dans la scène
      dishEl.classList.add('pouring');
      putDish(dishEl, tx - lx * PS, lipY - ly * PS, PS); // place et taille : transition CSS de .dish.pouring
      // un filet de pâte tombe du bec jusqu'au fond du récipient (dessiné entre les deux)
      const stream = el('div', 'stream'), ax = vm(tx), ay = vm(lipY);
      Object.assign(stream.style, { left: (ax - 12) + 'px', top: ay + 'px', height: Math.max(20, stagePt(tEl, .5, DISH[st.to].fond || DISH[st.to].cy).y - ay) + 'px', // jusqu'au fond de l'ouverture
        background: (dish.base && dish.base.color) || '#f3dc9c' });
      stage.insertBefore(stream, dishEl);
      gsap.timeline()
        .to(dishEl, { x: 0, y: 0, scale: 1, rotation: A, duration: .6, ease: 'power2.inOut' })
        .fromTo(stream, { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: .4, ease: 'power1.out' })
        .call(Scope.bind(() => { target.base = clone(st.base); target.fs = 0.25; drawDish(tEl, target); }), null, '<')
        .call(Scope.bind(() => {
          target.fs = st.fs;
          // carry : les morceaux déjà dans le bol suivent (omelette aux légumes)
          if (st.carry) { target.items = dish.items.map(i => ({ ...i, id: ++itemId })); dish.items = []; }
          drawDish(tEl, target); dish.fs = 0.05; ctx.redraw();
        }), null, '<.3')
        .to(stream, { scaleY: 0, opacity: 0, transformOrigin: '50% 100%', duration: .4 }, 1.9)
        .to(dishEl, { y: -innerHeight * 1.2, duration: .5, ease: 'power2.in' }, 2)
        .call(Scope.bind(() => sparkleOn(tEl, 8)), null, 2)
        .call(Scope.bind(() => {
          dishEl.remove(); gsap.set(dishEl, { clearProps: 'transform' }); dishEl.classList.remove('pouring');
          game.dish = target; game.dishEl = tEl;
          ctx.done();
        }), null, 2.5);
    } });
  },
};

Object.assign(STEPS, {

  /* ---------- Cuire : on voit la pâte dorer / le gâteau brunir / le fromage fondre ----------
     Four : l'allumer d'abord (il chauffe), ensuite seulement on enfourne ; un plat dans un four froid
     est refusé. Plaque : on pose la poêle puis on allume. La cuisson est une animation GSAP de 0 à 1. */
  cook(st, ctx) {
    const { dish, dishEl } = ctx;
    const isOven = st.with === 'oven';
    let app, knob = null, mini = null;
    if (isOven) {
      app = el('div', 'oven', '<div class="knobs"><span></span><span></span><span></span></div><div class="thermo"><i></i></div>' +
        '<div class="door"><div class="glass"><div class="inside"></div></div></div>');
    } else {
      app = el('div', 'stove', '<div class="burner"></div><div class="flames">' + art('flame') + art('flame') + art('flame') + '</div><div class="knob"></div>');
      knob = app.querySelector('.knob');
    }
    // le plat à côté de l'appareil (au-dessus s'il manque de largeur ou si la scène est haute) ; le minuteur prendra la place du plat
    const AW = isOven ? 50 : 56, AH = isOven ? 52 : 37.5, DS = 28, { W, H } = stageSize();
    let ax, ay, dx, dy, z = 1;
    if (H < W * 1.3 && W >= AW + DS + 10) { [dx, ax] = share([DS, AW], W); ay = H - 4 - AH / 2; dy = H - 4 - DS / 2; } // posés côte à côte
    else { z = Math.max(1, Math.min(1.35, (W - 8) / AW, (H - 14) / (AH + DS))); [dy, ay] = share([DS * z, AH * z], H); ax = dx = W / 2; } // scène haute : appareil agrandi
    zoomAt(app, ax, ay, AW, AH, z);
    stage.appendChild(app);
    stage.appendChild(dishEl); putDish(dishEl, dx, dy, DS * z); ctx.redraw();
    const timer = el('div', 'timer', art('clock')); putAt(timer, dx, dy, 16, 16); timer.style.display = 'none';
    stage.appendChild(timer);

    let phase = isOven ? 'preheat' : 'put';
    const icon = dish.type + '-icon';
    const askPut = () => { card([icon, 'arrow', isOven ? 'oven-icon' : 'stove-icon']); Cue.set({ from: () => dishEl, to: () => app }); };
    if (isOven) {
      app.classList.add('cold');
      card(['knob-icon', 'arrow', 'oven-icon', 'flame']);
      Cue.set({ to: () => app.querySelector('.knobs') });
    } else askPut();

    const redrawAll = () => { ctx.redraw(); if (mini) drawDish(mini, dish); };
    let flipped = !st.flip, lastDraw = 0, steam = null;
    const t0 = dish.base ? dish.base.t || 0 : 0, fs0 = dish.fs;
    // melt : { cru: cuit } à mi-cuisson, ou [[moment, { cru: cuit }], ...] pour plusieurs étapes
    const melts = Array.isArray(st.melt) ? st.melt : st.melt ? [[0.5, st.melt]] : [];
    const heat = { p: 0 };
    const cooking = gsap.to(heat, { p: 1, duration: st.time, ease: 'none', paused: true,
      onUpdate() {
        const p = heat.p;
        const pc = Math.round(p * 100); // au pour-cent près : le cadran ne se repeint que s'il change
        if (pc !== timer._p) { timer._p = pc; timer.style.setProperty('--p', pc); }
        // la cuisson se voit : la couleur change petit à petit
        if (dish.base) {
          dish.base.t = t0 + (1 - t0) * p;
          if (dish.base.to) dish.base.color = lerpColor(dish.base.from, dish.base.to, p);
          if (dish.base.kind === 'cake' || dish.base.kind === 'sponge') dish.fs = fs0 + (1 - fs0) * p;
        }
        if (dish.sauce) dish.sauce.t = p;
        melts.forEach(([at, map]) => { if (p > at) dish.items.forEach(it => { if (map[it.art]) { it.art = map[it.art]; it.s *= 1.1; } }); });
        const now = performance.now();
        if (now - lastDraw > 250) { lastDraw = now; redrawAll(); }
        if (!flipped && p >= 0.5) { // la crêpe : on la retourne à mi-cuisson
          cooking.pause(); phase = 'flip';
          card(['pan-icon', 'flip']);
          Cue.set({ to: () => dishEl });
        }
      },
      onComplete() {
        steam.kill();
        phase = 'ready'; redrawAll();
        app.classList.remove('on', 'hot'); // on éteint le four
        bigWord('Ding !');
        card([isOven ? 'oven-icon' : 'stove-icon', 'arrow', (st.after || dish.type) + '-icon']);
        Cue.set({ to: () => (isOven ? app : dishEl) });
      } });
    // de la vapeur monte pendant la cuisson
    const puff = () => {
      const s = el('div', 'steam'); stage.appendChild(s);
      s.style.left = (ax + rand(-10, 10) - 3) + 'vmin'; s.style.top = (ay - (isOven ? 30 : 18)) + 'vmin';
      Scope.run(() => gsap.timeline({ onComplete: () => s.remove() })
        .fromTo(s, { opacity: 0, scale: .6, y: 0 }, { y: vm(-12), scale: 1.3, duration: 2, ease: 'power1.out' })
        .to(s, { opacity: .9, duration: .6 }, 0)
        .to(s, { opacity: 0, duration: 1.4 }, .6));
    };
    const startCooking = () => {
      phase = 'cooking'; Cue.clear();
      card(['clock']);
      timer.style.display = 'flex';
      steam = gsap.to({}, { duration: .5, repeat: -1, onRepeat: puff });
      cooking.play();
    };

    const d = drag(dishEl, { target: () => app, stay: true, onDrop: () => {
      if (phase !== 'put') return false; // four froid : l'ours dit non, le plat revient
      phase = 'moving'; d.disable(); Cue.clear();
      gsap.to(dishEl, { x: 0, y: 0, scale: 1, duration: .6 });
      if (isOven) {
        putDish(dishEl, ax, ay + 8 * z, 18 * z);
        later(.65, () => {
          dishEl.remove();
          mini = makeDishEl(); mini.style.setProperty('--size', '18vmin'); // tient dans la vitre peinte
          mini.style.left = '-9vmin'; mini.style.top = '-9vmin';
          app.querySelector('.inside').appendChild(mini); drawDish(mini, dish);
          app.classList.add('on');
          startCooking();
        });
      } else {
        // la poêle / la marmite posée sur le foyer peint (centre à 46 % / 32 % de la plaque, style.css .stove .burner)
        putDishOn(dishEl, ax + (.46 - .5) * AW * z, ay + (.32 - .5 + .14) * AH * z, 30 * z);
        later(.65, () => {
          phase = 'light';
          card(['knob-icon', 'arrow', 'flame']);
          Cue.set({ to: () => knob });
        });
      }
    } });

    onStageTap(e => {
      if (phase === 'preheat' && e.target.closest('.oven')) {
        // on tourne le bouton : la vitre rougit, le thermomètre monte, puis c'est chaud
        phase = 'heating'; Cue.clear(); app.classList.remove('cold'); app.classList.add('on', 'heating');
        card(['oven-icon', 'clock']);
        later(1.8, () => { app.classList.remove('heating'); app.classList.add('hot'); sparkleOn(app, 6); phase = 'put'; askPut(); });
      } else if (phase === 'light') {
        phase = 'lit'; Cue.clear(); app.classList.add('on');
        later(.7, startCooking);
      } else if (phase === 'flip') {
        phase = 'cooking'; flipped = true; Cue.clear(); card(['clock']);
        gsap.timeline()
          .to(dishEl, { y: vm(-22), rotationX: 180, duration: .4, ease: 'power1.out' })
          .to(dishEl, { y: 0, rotationX: 360, duration: .4, ease: 'power1.in' })
          .set(dishEl, { rotationX: 0 });
        later(.4, () => bigWord('Hop !'));
        cooking.resume();
      } else if (phase === 'cooking') {
        sparkle(e.clientX, e.clientY, 4);
      } else if (phase === 'ready') {
        phase = 'out'; Cue.clear();
        if (isOven) app.classList.add('open');
        later(isOven ? .4 : .1, () => {
          if (st.after) dish.type = st.after;
          gsap.to(app, { opacity: 0, duration: .5 }); timer.remove();
          if (mini) mini.remove();
          stage.appendChild(dishEl);
          putDishOn(dishEl, W / 2, H - 5, Math.min(50, H - 8)); ctx.redraw();
          sparkleOn(dishEl, 10);
          later(.7, ctx.done);
        });
      }
    });
  },

  /* ---------- Décorer : on pose ce qu'on veut, puis ✓ quand on a fini ---------- */
  decorate(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const tray = pantryShelf(st.toppings.length);
    let count = 0, btn = null;
    st.toppings.forEach(t => {
      const ing = shelfItem(t.src);
      tray.appendChild(ing);
      drag(ing, { target: () => dishEl, onDrop: (p, from) => {
        if (count >= 20) return;
        const spot = screenToSpot(dishEl, p, 30);
        const fs = drawnV(ing);
        fly(t.src, from, spotToScreen(dishEl, spot), { shelf: true, size: fs, endScale: landScale(dishEl, t.res, 0.8, fs) }).then(() => {
          addItem(dish, t.res, spot, 0.8); ctx.redraw();
          const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 4);
          count++;
          if (count === 3 && !btn) {
            btn = el('button', 'done-btn', art('check'));
            putAt(btn, doneX, dishY + D / 2 - 14, 20, 20);
            stage.appendChild(btn);
            btn.onclick = Scope.bind(() => { btn.disabled = true; ctx.done(); });
            card([st.toppings[0].src, 'arrow', 'plate-icon', 'check']);
            Cue.set({ to: () => btn, delay: 8 });
          }
        });
      } });
    });
    popIn(tray.children, .2, .1);
    // le plat sur le plan de travail (les décorations sont dans l'étagère du bas), le bouton ✓ (qui viendra) à sa droite
    const { W, H } = stageSize(), tt = H - 2;
    const D = Math.max(22, Math.min(50, tt - 6, W - 2 * 27));
    const dishY = H - 5 - D / 2, dishX = (W - D - 25) / 2 + D / 2, doneX = dishX + D / 2 + 15;
    putDish(dishEl, dishX, dishY, D);
    card([st.toppings[0].src, st.toppings[1].src, 'arrow', dish.type + '-icon']);
    Cue.set({ from: () => tray.firstChild, to: () => dishEl });
  },
});

