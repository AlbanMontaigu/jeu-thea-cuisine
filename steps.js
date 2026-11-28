/* ====== Outils de position dans un plat ====== */
function spotToScreen(node, s) {
  const r = node.getBoundingClientRect();
  return { x: r.left + r.width * s.x / 100, y: r.top + r.height * s.y / 100 };
}
function screenToSpot(node, p, maxR = 28) {
  if (!p) return randomSpot(maxR);
  const r = node.getBoundingClientRect();
  let x = (p.x - r.left) / r.width * 100 - 50, y = (p.y - r.top) / r.height * 100 - 50;
  const d = Math.hypot(x, y);
  if (d > maxR) { x *= maxR / d; y *= maxR / d; }
  return { x: 50 + x, y: 50 + y };
}
/* place un élément (four, planche...) centré en x%, y% de la scène */
function placeAt(node, x, y, w, h) {
  node.style.left = `calc(${x}% - ${w / 2}vmin)`;
  node.style.top = `calc(${y}% - ${h / 2}vmin)`;
}
/* position d'un point de l'écran dans la scène (px) */
function toStage(p) { const s = stage.getBoundingClientRect(); return { x: p.x - s.left, y: p.y - s.top }; }

/* ====== Mise en page selon la taille réelle de la scène (en vmin) ======
   La scène n'a que le jeu (l'ours et les boutons ont leurs zones à eux) : chaque étape
   range ses éléments côte à côte s'il y a la place, sinon les uns sous les autres.
   Contrôle : node tools/overlap-check.js */
const VM = () => Math.min(innerWidth, innerHeight) / 100;
function stageSize() { const r = stage.getBoundingClientRect(), v = VM(); return { W: r.width / v, H: r.height / v }; }
const vOf = px => px / VM();
/* centre en (cx, cy) vmin de la scène, converti en % pour suivre un redimensionnement */
function putAt(node, cx, cy, w, h) { const { W, H } = stageSize(); placeAt(node, cx / W * 100, cy / H * 100, w, h); }
function putDish(node, cx, cy, size) { const { W, H } = stageSize(); placeDish(node, cx / W * 100, cy / H * 100, size); }
/* répartit des tailles sur une longueur, avec des marges égales ; renvoie les centres */
function share(sizes, L) {
  const g = Math.max(0, L - sizes.reduce((a, b) => a + b, 0)) / (sizes.length + 1);
  let x = g; return sizes.map(s => { const c = x + s / 2; x += s + g; return c; });
}
/* bas d'un élément, en vmin depuis le haut de la scène */
const bottomOf = n => vOf(n.getBoundingClientRect().bottom - stage.getBoundingClientRect().top);
const topOf = n => vOf(n.getBoundingClientRect().top - stage.getBoundingClientRect().top);

const STEPS = {

  /* ---------- Mettre des ingrédients : chacun donne un résultat visible ---------- */
  add(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const shelf = el('div', 'shelf'); stage.appendChild(shelf);
    const startFs = dish.base ? dish.fs : 0;
    let count = 0;
    const ings = [];
    // recettes plus dures : de mauvais ingrédients sont mélangés aux bons
    const list = Array(st.n).fill(st.src).concat(st.wrong || []);
    if (st.wrong) shuffle(list);
    if (list.length > 4) shelf.classList.add('many');
    list.forEach((name, k) => {
      const ing = el('div', 'ingredient', art(name));
      ing.style.animationDelay = (0.2 + k * 0.12) + 's';
      ing.dataset.name = name;
      shelf.appendChild(ing);
      if (name !== st.src) { draggable(ing, { target: () => dishEl, onDrop: () => nope(ing) }); return; }
      ings.push(ing);
      draggable(ing, {
        target: () => dishEl,
        canStart: () => !ing.classList.contains('used'),
        onDrop: (p, from) => {
          ing.classList.add('used');
          const spot = st.center ? { x: 50, y: 50 } : screenToSpot(dishEl, p);
          fly(st.src, from, spotToScreen(dishEl, spot), { endScale: st.res ? 0.55 : 0.3 }).then(() => {
            count++;
            cardCount(count);
            if (st.res) addItem(dish, st.res, spot, st.rs || 0.85);
            if (st.base) { dish.base = clone(st.base); dish.fs = startFs + (st.fs - startFs) * count / st.n; }
            if (st.sauce) { dish.sauce = clone(st.sauce); dish.ss = st.ss * (0.5 + 0.5 * count / st.n); }
            const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 5);
            ctx.redraw(); bump(dishEl);
            if (count === st.n) { Cue.clear(); T.later(ctx.done, 600); }
          });
        },
      });
    });
    // le plat sous l'étagère, aussi grand que la place le permet
    { const { W, H } = stageSize(), sb = bottomOf(shelf);
      const size = Math.max(22, Math.min(44, H - sb - 6, W - 6));
      putDish(dishEl, W / 2, (sb + H) / 2, size); }
    card([st.src, 'arrow', dish.type + '-icon'].concat(st.n > 1 ? [{ dots: st.n }] : []), st.label);
    Cue.set({ from: () => ings.find(i => !i.classList.contains('used')), to: () => dishEl });
  },

  /* ---------- Couper : la planche montre les morceaux après chaque coupe ---------- */
  cut(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const board = el('div', 'board');
    { const { W, H } = stageSize(), BW = 44, BH = 32, K = 10; // K : le couteau dépasse au-dessus de la planche
      if (W >= BW + 32 + 16) { const [bx, dx] = share([BW + 5, 32], W); putAt(board, bx - 2.5, Math.max(H / 2, BH / 2 + K + 1), BW, BH); putDish(dishEl, dx, H / 2, 32); }
      else { const ds = Math.max(20, Math.min(32, H - BH - K - 8)), [by, dy] = share([BH + K, ds], H); putAt(board, W / 2, by + K / 2, BW, BH); putDish(dishEl, W / 2, dy, ds); } }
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
    card(['knife', st.src, 'arrow', st.res], st.label);
    Cue.set({ to: () => pieces });
    board.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (busy || stageIdx >= st.stages.length - 1) return;
      busy = true;
      knife.classList.remove('cut'); void knife.offsetWidth; knife.classList.add('cut');
      T.later(() => {
        stageIdx++; showPieces(); sparkleOn(pieces, 5);
        if (stageIdx < st.stages.length - 1) { busy = false; return; }
        // c'est coupé : les morceaux sautent dans le bol un par un
        Cue.clear();
        const all = [...pieces.children];
        all.forEach((p, i) => T.later(() => {
          const a = i / all.length * Math.PI * 2 - Math.PI / 2;
          const spot = st.ring ? { x: 50 + Math.cos(a) * 27, y: 50 + Math.sin(a) * 27 } : randomSpot(26);
          p.style.visibility = 'hidden';
          fly(st.res, centerOf(p), spotToScreen(dishEl, spot), { size: 9, endScale: 0.75 }).then(() => {
            const it = addItem(dish, st.res, spot, st.ring ? 0.9 : 0.7);
            if (st.ring) it.r = a * 180 / Math.PI + 90; // tranches bien rangées en rond
            ctx.redraw(); bump(dishEl);
            if (i === all.length - 1) T.later(ctx.done, 400);
          });
        }, 350 + i * 220));
      }, 180);
    });
  },

  /* ---------- Mélanger : les ingrédients disparaissent, la pâte devient lisse ---------- */
  mix(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const ring = el('div', 'mix-ring', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="bg"/><circle cx="50" cy="50" r="46" class="fg" pathLength="100"/></svg>');
    { const { W, H } = stageSize(), s = Math.min(54, H - 16, W - 16);
      putDish(dishEl, W / 2, H / 2, s); ring.style.width = ring.style.height = (s + 12) + 'vmin'; putAt(ring, W / 2, H / 2, s + 12, s + 12); }
    stage.insertBefore(ring, dishEl);
    const fg = ring.querySelector('.fg');
    const tool = st.tool || 'spoon', keep = st.keep || [];
    const spoon = el('div', 'spoon ' + tool, art(tool)); stage.appendChild(spoon);
    const startColor = (dish.base && dish.base.color) || '#f4ede0';
    const startItems = dish.items.map(i => i.s);
    const parkSpoon = () => {
      const r = dishEl.getBoundingClientRect(), p = toStage({ x: r.right - r.width * 0.22, y: r.top + r.height * 0.3 });
      spoon.style.transition = 'left .4s, top .4s'; spoon.style.left = p.x + 'px'; spoon.style.top = p.y + 'px';
    };
    T.later(parkSpoon, 50);
    card([tool, 'turn'], st.label);
    Cue.set({ to: () => dishEl, circle: true });

    let progress = 0, lastAngle = 0, lastDraw = 0, finished = false, active = false, finger = null;
    const update = dA => {
      if (finished) return;
      progress = Math.min(1, progress + Math.abs(dA) / (Math.PI * 2 * 4)); // 4 tours
      fg.style.strokeDashoffset = 100 - progress * 100;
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
        finished = true; active = false;
        if (st.batter) { dish.items = dish.items.filter(i => keep.includes(i.art)); dish.base = { kind: 'batter', color: st.batter, t: 1 }; }
        ctx.redraw(); parkSpoon(); Cue.clear();
        T.later(ctx.done, 300);
      }
    };
    const angleOf = e => { const c = centerOf(dishEl); return Math.atan2(e.clientY - c.y, e.clientX - c.x); };
    const moveSpoon = e => { const p = toStage({ x: e.clientX, y: e.clientY }); spoon.style.transition = 'none'; spoon.style.left = p.x + 'px'; spoon.style.top = p.y + 'px'; };
    stage.onpointerdown = e => {
      if (finished || active) return;
      finger = e.pointerId; active = true; try { stage.setPointerCapture(finger); } catch (_) {}
      lastAngle = angleOf(e); moveSpoon(e);
      update(0.3); // une simple tape fait aussi avancer
    };
    stage.onpointermove = e => {
      if (!active || finished || e.pointerId !== finger) return;
      moveSpoon(e);
      const a = angleOf(e); let dA = a - lastAngle;
      if (dA > Math.PI) dA -= Math.PI * 2; if (dA < -Math.PI) dA += Math.PI * 2;
      lastAngle = a; update(dA);
    };
    stage.onpointerup = stage.onpointercancel = e => { if (e.pointerId === finger) active = false; };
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
    if (W >= 40 + TS + 12) { const [a, b] = share([40, TS], W); tx = b; putDish(dishEl, a, Math.max(21, Math.min(H * .38, ty - 30)), 40); }
    else { tx = W * .64; putDish(dishEl, W * .3, 22, 40); } // en diagonale
    putDish(tEl, tx, ty, TS);
    card([dish.type + '-icon', 'arrow', st.to + '-icon'], st.label);
    Cue.set({ from: () => dishEl, to: () => tEl });
    let poured = false;
    draggable(dishEl, {
      target: () => tEl,
      canStart: () => !poured,
      onDrop: () => {
        poured = true; Cue.clear();
        // bec du bol = son bord droit ; penché de A degrés (sens des aiguilles), il descend vers la droite.
        // On place le bol pour que ce bec soit juste AU-DESSUS du centre du récipient d'arrivée.
        const A = 45, ra = A * Math.PI / 180, lip = [.48, -.04];
        const lx = lip[0] * Math.cos(ra) - lip[1] * Math.sin(ra), ly = lip[0] * Math.sin(ra) + lip[1] * Math.cos(ra);
        const lipY = ty - TS / 2 - 5; // le bec reste au-dessus du bord
        const PS = Math.max(20, Math.min(32, (lipY - 2) / (ly + .72))); // le bol penché tient dans la scène
        const cx = tx - lx * PS, cy = lipY - ly * PS;
        dishEl.classList.add('pouring');
        putDish(dishEl, cx, cy, PS);
        dishEl.style.transition = 'left .6s, top .6s, transform .6s, width .6s, height .6s';
        dishEl.style.transform = `rotate(${A}deg)`;
        const color = (dish.base && dish.base.color) || '#f3dc9c';
        T.later(() => {
          // un filet de pâte tombe du bec jusqu'au fond du récipient (dessiné entre les deux)
          const v = VM(), b = toStage(centerOf(tEl)), ax = tx * v, ay = lipY * v;
          const stream = el('div', 'stream');
          stream.style.left = (ax - 12) + 'px'; stream.style.top = ay + 'px';
          stream.style.height = Math.max(20, b.y - ay) + 'px'; stream.style.background = color;
          stage.insertBefore(stream, dishEl);
          target.base = clone(st.base); target.fs = 0.25; drawDish(tEl, target);
          T.later(() => {
            target.fs = st.fs;
            // carry : les morceaux déjà dans le bol suivent (omelette aux légumes)
            if (st.carry) { target.items = dish.items.map(i => ({ ...i, id: ++itemId })); dish.items = []; }
            drawDish(tEl, target); dish.fs = 0.05; ctx.redraw();
          }, 300);
          T.later(() => stream.classList.add('end'), 1300);
        }, 600);
        T.later(() => { dishEl.style.transform = 'translateY(-120vh)'; sparkleOn(tEl, 8); }, 2000);
        T.later(() => {
          dishEl.remove(); dishEl.style.transform = ''; dishEl.style.transition = ''; dishEl.classList.remove('pouring');
          game.dish = target; game.dishEl = tEl;
          ctx.done();
        }, 2500);
      },
    });
  },
};

Object.assign(STEPS, {

  /* ---------- Cuire : on voit la pâte dorer / le gâteau brunir / le fromage fondre ---------- */
  cook(st, ctx) {
    const { dish, dishEl } = ctx;
    const isOven = st.with === 'oven';
    let app, knob = null, mini = null;
    if (isOven) {
      app = el('div', 'oven', '<div class="knobs"><span></span><span></span><span></span></div><div class="thermo"><i></i></div>' +
        '<div class="door"><div class="handle"></div><div class="glass"><div class="inside"></div></div></div>');
    } else {
      app = el('div', 'stove', '<div class="burner"></div><div class="flames">' + art('flame') + art('flame') + art('flame') + '</div><div class="knob"></div>');
      knob = app.querySelector('.knob');
    }
    // le plat à côté de l'appareil (ou au-dessus s'il manque de largeur) ; le minuteur prendra la place du plat
    const AW = isOven ? 50 : 56, AH = isOven ? 52 : 44, DS = 28, { W, H } = stageSize();
    let ax, ay, dx, dy;
    if (W >= AW + DS + 10) { [dx, ax] = share([DS, AW], W); ay = H / 2 + 1; dy = H / 2; }
    else { [dy, ay] = share([DS, AH], H); ax = dx = W / 2; }
    putAt(app, ax, ay, AW, AH);
    stage.appendChild(app);
    stage.appendChild(dishEl); putDish(dishEl, dx, dy, DS); ctx.redraw();
    const timer = el('div', 'timer', art('clock')); putAt(timer, dx, dy, 16, 16); timer.style.display = 'none';
    stage.appendChild(timer);

    // le four s'allume d'abord (il chauffe), ensuite seulement on enfourne ; la plaque : on pose la poêle puis on allume
    let phase = isOven ? 'preheat' : 'put';
    const icon = dish.type + '-icon';
    const askPut = () => { card([icon, 'arrow', isOven ? 'oven-icon' : 'stove-icon'], st.label); Cue.set({ from: () => dishEl, to: () => app }); };
    if (isOven) {
      app.classList.add('cold');
      card(['knob-icon', 'arrow', 'oven-icon', 'flame'], 'on allume le four');
      Cue.set({ to: () => app.querySelector('.knobs') });
    } else askPut();

    const redrawAll = () => { ctx.redraw(); if (mini) drawDish(mini, dish); };
    let elapsed = 0, flipped = !st.flip, steamTimer = null, tickId = null;
    const t0 = dish.base ? dish.base.t || 0 : 0, fs0 = dish.fs;
    // melt : { cru: cuit } à mi-cuisson, ou [[moment, { cru: cuit }], ...] pour plusieurs étapes
    const melts = Array.isArray(st.melt) ? st.melt : st.melt ? [[0.5, st.melt]] : [];

    draggable(dishEl, {
      target: () => app,
      canStart: () => phase === 'put' || phase === 'preheat' || phase === 'heating',
      onDrop: () => {
        if (phase !== 'put') { nope(dishEl); return; } // four froid : l'ours dit non, le plat reste là
        phase = 'moving'; Cue.clear();
        if (isOven) {
          putDish(dishEl, ax, ay + 8, 18);
          T.later(() => {
            dishEl.remove();
            mini = makeDishEl(); mini.style.setProperty('--size', '22vmin');
            mini.style.left = '-11vmin'; mini.style.top = '-11vmin';
            app.querySelector('.inside').appendChild(mini); drawDish(mini, dish);
            app.classList.add('on');
            startCooking();
          }, 650);
        } else {
          putDish(dishEl, ax, ay, 30);
          T.later(() => {
            phase = 'light';
            card(['knob-icon', 'arrow', 'flame']);
            Cue.set({ to: () => knob });
          }, 650);
        }
      },
    });

    const startCooking = () => {
      phase = 'cooking'; Cue.clear();
      card(['clock']);
      timer.style.display = 'flex';
      steamTimer = T.every(() => {
        const s = el('div', 'steam');
        s.style.left = (ax + rand(-10, 10) - 3) + 'vmin'; s.style.top = (ay - (isOven ? 30 : 18)) + 'vmin';
        stage.appendChild(s); setTimeout(() => s.remove(), 2000);
      }, 500);
      tick();
    };
    const tick = () => {
      tickId = T.every(() => {
        if (phase !== 'cooking') { clearInterval(tickId); return; }
        elapsed += 0.1;
        const p = Math.min(1, elapsed / st.time);
        timer.style.setProperty('--p', p * 100);
        // la cuisson se voit : la couleur change petit à petit
        if (dish.base) {
          dish.base.t = t0 + (1 - t0) * p;
          if (dish.base.to) dish.base.color = lerpColor(dish.base.from, dish.base.to, p);
          if (dish.base.kind === 'cake' || dish.base.kind === 'sponge') dish.fs = fs0 + (1 - fs0) * p;
        }
        if (dish.sauce) dish.sauce.t = p;
        melts.forEach(([at, map]) => { if (p > at) dish.items.forEach(it => { if (map[it.art]) { it.art = map[it.art]; it.s *= 1.1; } }); });
        if (Math.round(elapsed * 10) % 3 === 0) redrawAll();
        if (!flipped && p >= 0.5) {
          phase = 'flip'; clearInterval(tickId);
          card(['pan-icon', 'flip']);
          Cue.set({ to: () => dishEl });
        }
        if (p >= 1) {
          clearInterval(tickId); clearInterval(steamTimer);
          phase = 'ready'; redrawAll();
          app.classList.remove('on', 'hot'); // on éteint le four
          bigWord('Ding !');
          card([isOven ? 'oven-icon' : 'stove-icon', 'arrow', (st.after || dish.type) + '-icon']);
          Cue.set({ to: () => (isOven ? app : dishEl) });
        }
      }, 100);
    };

    stage.onpointerdown = e => {
      if (phase === 'preheat' && e.target.closest && e.target.closest('.oven')) {
        // on tourne le bouton : la vitre rougit, le thermomètre monte, puis « Ding » c'est chaud
        phase = 'heating'; Cue.clear(); app.classList.remove('cold'); app.classList.add('on', 'heating');
        card(['oven-icon', 'clock']);
        T.later(() => { app.classList.remove('heating'); app.classList.add('hot'); sparkleOn(app, 6); phase = 'put'; askPut(); }, 1800);
      } else if (phase === 'light') {
        phase = 'lit'; Cue.clear(); app.classList.add('on');
        T.later(startCooking, 700);
      } else if (phase === 'flip') {
        phase = 'cooking'; flipped = true; Cue.clear(); card(['clock']);
        dishEl.animate([
          { transform: 'translateY(0) rotateX(0)' },
          { transform: 'translateY(-22vmin) rotateX(180deg)', offset: 0.5 },
          { transform: 'translateY(0) rotateX(360deg)' },
        ], { duration: 800, easing: 'ease-in-out' });
        T.later(() => bigWord('Hop !'), 400);
        tick();
      } else if (phase === 'cooking') {
        sparkle(e.clientX, e.clientY, 4);
      } else if (phase === 'ready') {
        phase = 'out'; Cue.clear();
        if (isOven) app.classList.add('open');
        T.later(() => {
          if (st.after) dish.type = st.after;
          app.style.transition = 'opacity .5s'; app.style.opacity = 0; timer.remove();
          if (mini) mini.remove();
          stage.appendChild(dishEl);
          putDish(dishEl, W / 2, H / 2, Math.min(46, H - 8)); ctx.redraw();
          sparkleOn(dishEl, 10);
          T.later(ctx.done, 700);
        }, isOven ? 400 : 100);
      }
    };
  },

  /* ---------- Décorer ---------- */
  decorate(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const tray = el('div', 'tray'); stage.appendChild(tray);
    tray.style.left = '50%'; tray.style.bottom = '2vmin'; tray.style.top = 'auto';
    let count = 0, btn = null;
    st.toppings.forEach((t, k) => {
      const ing = el('div', 'ingredient', art(t.src));
      ing.style.animationDelay = (0.2 + k * 0.1) + 's';
      tray.appendChild(ing);
      draggable(ing, {
        target: () => dishEl,
        onDrop: (p, from) => {
          if (count >= 20) return;
          const spot = screenToSpot(dishEl, p, 30);
          fly(t.src, from, spotToScreen(dishEl, spot), { endScale: 0.5 }).then(() => {
            addItem(dish, t.res, spot, 0.8); ctx.redraw();
            const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 4);
            count++;
            if (count === 3 && !btn) {
              btn = el('button', 'done-btn', art('check'));
              btn.style.right = btn.style.bottom = 'auto'; putAt(btn, doneX, dishY, 20, 20);
              stage.appendChild(btn);
              btn.onclick = () => { btn.disabled = true; ctx.done(); };
              card([st.toppings[0].src, 'arrow', 'plate-icon', 'check']);
              Cue.set({ to: () => btn, delay: 8000 });
            }
          });
        },
      });
    });
    // le plat au-dessus du plateau, le bouton ✓ (qui viendra) à sa droite
    const { W, H } = stageSize(), tt = H - 2 - vOf(tray.getBoundingClientRect().height);
    const D = Math.max(22, Math.min(50, tt - 6, W - 2 * 27));
    const dishY = tt / 2, dishX = (W - D - 25) / 2 + D / 2, doneX = dishX + D / 2 + 15;
    putDish(dishEl, dishX, dishY, D);
    card([st.toppings[0].src, st.toppings[1].src, 'arrow', dish.type + '-icon'], st.label);
    Cue.set({ from: () => tray.firstChild, to: () => dishEl });
  },
});

/* Frotter / rouler sur le plat : ça avance selon le chemin parcouru par le doigt (une tape aide un peu) */
function rub(dishEl, toolEl, perWidth, onStep) {
  let finger = null, last = null;
  const move = e => { const p = toStage({ x: e.clientX, y: e.clientY }); toolEl.style.transition = 'none'; toolEl.style.left = p.x + 'px'; toolEl.style.top = p.y + 'px'; };
  stage.onpointerdown = e => {
    if (finger !== null) return;
    finger = e.pointerId; try { stage.setPointerCapture(finger); } catch (_) {}
    last = { x: e.clientX, y: e.clientY }; move(e);
    if (hitTest(e.clientX, e.clientY, dishEl, 20)) onStep(0.03);
  };
  stage.onpointermove = e => {
    if (e.pointerId !== finger) return;
    move(e);
    const d = Math.hypot(e.clientX - last.x, e.clientY - last.y); last = { x: e.clientX, y: e.clientY };
    if (hitTest(e.clientX, e.clientY, dishEl, 20)) onStep(d / (dishEl.getBoundingClientRect().width * perWidth));
  };
  stage.onpointerup = stage.onpointercancel = e => { if (e.pointerId === finger) finger = null; };
}
function stopRub() { stage.onpointerdown = stage.onpointermove = stage.onpointerup = stage.onpointercancel = null; }
/* range un outil (rouleau, cuillère) au bord du plat */
function parkTool(tool, dishEl, fx, fy) {
  const r = dishEl.getBoundingClientRect(), p = toStage({ x: r.left + r.width * fx, y: r.top + r.height * fy });
  tool.style.transition = 'left .4s, top .4s'; tool.style.left = p.x + 'px'; tool.style.top = p.y + 'px';
}

Object.assign(STEPS, {

  /* ---------- Façonner : on prend des boules de pâte dans le bol et on les pose sur la plaque ---------- */
  shape(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const target = newDish({ type: st.to });
    const tEl = makeDishEl(); stage.appendChild(tEl); drawDish(tEl, target);
    const { W, H } = stageSize();
    let B = 36, S = 50, bx, by, sx, sy;
    if (W >= (B + S) * .8 + 12) { const k = Math.min(1, (W - 12) / (B + S), (H - 6) / S); B *= k; S *= k; [bx, sx] = share([B, S], W); by = sy = H / 2; }
    else { const k = Math.min(1, (H - 12) / (B + S)); B *= k; S *= k; [by, sy] = share([B, S], H); bx = sx = W / 2; }
    putDish(dishEl, bx, by, B); putDish(tEl, sx, sy, S);
    const spots = [[24, 30], [50, 30], [76, 30], [24, 70], [50, 70], [76, 70]].map(([x, y]) => ({ x, y }));
    // la boule est posée DANS le bol (on la prend dedans) : seul chevauchement voulu
    const ball = el('div', 'ingredient loose on-dish', art(st.src)); putAt(ball, bx, by, 17, 17); stage.appendChild(ball);
    const fs0 = dish.fs, n0 = dish.items.length;
    let count = 0, busy = false;
    draggable(ball, {
      target: () => tEl,
      canStart: () => !busy && count < spots.length,
      onDrop: (p, from) => {
        busy = true;
        const spot = spots[count];
        ball.style.visibility = 'hidden';
        // il reste de moins en moins de pâte dans le bol
        const left = 1 - (count + 1) / spots.length;
        dish.fs = Math.max(0.1, fs0 * (0.15 + 0.85 * left));
        dish.items = dish.items.slice(0, Math.round(n0 * left));
        ctx.redraw();
        fly(st.src, from, spotToScreen(tEl, spot), { size: 12, endScale: 0.8 }).then(() => {
          addItem(target, st.res, spot, 1); drawDish(tEl, target); bump(tEl);
          const s = spotToScreen(tEl, spot); sparkle(s.x, s.y, 4);
          count++; cardCount(count);
          if (count === spots.length) {
            Cue.clear(); ball.remove();
            T.later(() => { dishEl.remove(); game.dish = target; game.dishEl = tEl; ctx.done(); }, 500);
          } else {
            busy = false; ball.style.visibility = ''; ball.style.transform = '';
            ball.style.animation = 'none'; void ball.offsetWidth; ball.style.animation = '';
          }
        });
      },
    });
    card([st.src, 'arrow', st.to + '-icon', { dots: spots.length }], st.label);
    Cue.set({ from: () => ball, to: () => tEl });
  },

  /* ---------- Étaler la pâte au rouleau : la boule devient un grand disque ---------- */
  roll(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    { const { W, H } = stageSize(), s = Math.min(60, H - 22, W - 10); putDish(dishEl, W / 2, (H - 8) / 2, s); }
    const pin = el('div', 'pin', art('rolling-pin')); stage.appendChild(pin);
    T.later(() => parkTool(pin, dishEl, .5, .92), 50);
    card(['rolling-pin', 'swipe'], st.label);
    Cue.set({ to: () => dishEl, swipe: true });
    const fs0 = dish.fs, goal = st.fs || 1;
    let progress = 0, lastDraw = 0, finished = false;
    rub(dishEl, pin, 5, k => {
      if (finished) return;
      progress = Math.min(1, progress + k);
      dish.fs = fs0 + (goal - fs0) * progress;
      const now = performance.now();
      if (now - lastDraw > 80) { lastDraw = now; ctx.redraw(); }
      if (progress >= 1) {
        finished = true; stopRub(); ctx.redraw(); Cue.clear();
        parkTool(pin, dishEl, .5, .92); sparkleOn(dishEl, 8);
        T.later(ctx.done, 500);
      }
    });
  },

  /* ---------- Étaler : on verse un peu (compote, sauce) puis on l'étale avec la cuillère ---------- */
  spread(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const jar = el('div', 'ingredient loose', art(st.src));
    { const { W, H } = stageSize(), D = Math.min(56, H - 8, W - 17 - 16), [dx, jx] = share([D, 17], W);
      putDish(dishEl, dx, H / 2, D); putAt(jar, jx, Math.max(10.5, H / 2 - D / 2 + 8.5), 17, 17); }
    stage.appendChild(jar);
    card([st.src, 'arrow', dish.type + '-icon'], st.label);
    Cue.set({ from: () => jar, to: () => dishEl });
    let phase = 'jar';
    draggable(jar, {
      target: () => dishEl,
      canStart: () => phase === 'jar',
      onDrop: (p, from) => {
        phase = 'wait'; jar.classList.add('used'); Cue.clear();
        fly(st.src, from, centerOf(dishEl), { endScale: 0.3 }).then(() => {
          // un petit tas au milieu...
          dish.sauce = clone(st.sauce); dish.ss = 0.22; ctx.redraw(); bump(dishEl);
          const spoon = el('div', 'spoon', art('spoon')); stage.appendChild(spoon);
          T.later(() => parkTool(spoon, dishEl, .82, .3), 50);
          card(['spoon', 'swipe']);
          Cue.set({ to: () => dishEl, swipe: true });
          // ... qu'on étale jusqu'au bord
          let progress = 0, lastDraw = 0;
          rub(dishEl, spoon, 4, k => {
            if (progress >= 1) return;
            progress = Math.min(1, progress + k);
            dish.ss = 0.22 + (st.ss - 0.22) * progress;
            const now = performance.now();
            if (now - lastDraw > 80) { lastDraw = now; ctx.redraw(); }
            if (progress >= 1) {
              stopRub(); ctx.redraw(); Cue.clear();
              parkTool(spoon, dishEl, .82, .3); sparkleOn(dishEl, 8);
              T.later(ctx.done, 500);
            }
          });
        });
      },
    });
  },

  /* ---------- Brochettes : enfiler les fruits dans l'ordre montré par l'ours ---------- */
  skewer(st, ctx) {
    const seq = [];
    for (let r = 0; r < (st.reps || 2); r++) seq.push(...st.pattern);
    const total = st.count || 2;
    const plate = newDish({ type: st.to || 'plate' });
    const pEl = makeDishEl(); stage.appendChild(pEl); drawDish(pEl, plate);
    const stick = el('div', 'stick'); stage.appendChild(stick);
    const tray = el('div', 'tray side'); stage.appendChild(tray);
    const slots = total > 2 ? [{ x: 50, y: 32 }, { x: 50, y: 50 }, { x: 50, y: 68 }] : [{ x: 50, y: 40 }, { x: 50, y: 62 }];
    const xAt = i => 14 + i * 72 / (seq.length - 1); // position (en %) de chaque fruit sur le pique
    const ings = {};
    let made = 0, filled = 0, busy = false;

    const markCard = () => bubbleEl.querySelectorAll('.card-art').forEach((c, i) => {
      c.classList.toggle('done', i < filled); c.classList.toggle('next', i === filled);
    });
    const newSkewer = () => {
      filled = 0;
      card(seq, st.label); markCard();
      Cue.set({ from: () => ings[seq[filled]], to: () => stick });
    };
    const take = (name, ing, from) => {
      if (busy || filled >= seq.length) return;
      if (name !== seq[filled]) { nope(ing); return; }
      busy = true;
      const i = filled++; markCard();
      const r = stick.getBoundingClientRect();
      fly(name, from, { x: r.left + r.width * xAt(i) / 100, y: r.top + r.height / 2 }, { size: 9, endScale: 1 }).then(() => {
        const pc = el('div', 'skewer-piece', art(name)); pc.style.left = xAt(i) + '%'; stick.appendChild(pc);
        const c = centerOf(pc); sparkle(c.x, c.y, 3);
        busy = false;
        if (filled === seq.length) done1();
      });
    };
    // une brochette finie va sur l'assiette
    const done1 = () => {
      Cue.clear(); busy = true;
      const slot = slots[made++];
      const to = spotToScreen(pEl, slot), c = centerOf(stick);
      const anim = stick.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${to.x - c.x}px, ${to.y - c.y}px) scale(.45) rotate(-20deg)`, opacity: .3 },
      ], { duration: 700, easing: 'ease-in', fill: 'forwards' });
      anim.onfinish = () => {
        const it = addItem(plate, st.art || 'brochette', slot, 3.4); it.r = -20;
        drawDish(pEl, plate); bump(pEl); sparkleOn(pEl, 8);
        anim.cancel(); stick.innerHTML = '';
        if (made < total) {
          busy = false;
          stick.style.animation = 'none'; void stick.offsetWidth; stick.style.animation = '';
          newSkewer();
        } else T.later(() => { game.dish = plate; game.dishEl = pEl; ctx.done(); }, 500);
      };
    };

    shuffle(st.pattern.slice()).forEach((name, k) => {
      const ing = el('div', 'ingredient', art(name));
      ing.style.animationDelay = (0.2 + k * 0.1) + 's';
      ing.dataset.name = name; tray.appendChild(ing); ings[name] = ing;
      draggable(ing, { target: () => stick, canStart: () => !busy, onDrop: (p, from) => take(name, ing, from) });
    });
    // le plateau à droite (centré en hauteur), le pique en haut et l'assiette dessous dans la place qui reste
    { const { W, H } = stageSize(), th = vOf(tray.getBoundingClientRect().height), tw = vOf(tray.getBoundingClientRect().width);
      tray.style.top = Math.max(1, (H - th) / 2) + 'vmin';
      const A = W - tw - 6, SW = Math.min(76, A - 4), P = Math.max(22, Math.min(34, H - 26, A - 4));
      stick.style.width = SW + 'vmin'; putAt(stick, A / 2 + 1, 11, SW, 14);
      stick.style.setProperty('--pc', Math.min(9, SW * .72 / Math.max(1, seq.length - 1) * 1.15) + 'vmin');
      putDish(pEl, A / 2 + 1, (20 + H) / 2, P); }
    newSkewer();
  },
});
