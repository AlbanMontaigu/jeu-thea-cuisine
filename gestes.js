/* =====================================================================
   Gestes de préparation avancés (recettes de chef) :
     crack   : casser les œufs sur le bord du bol — 1re tape ça se fêle, 2e tape ça s'ouvre et l'œuf tombe
     grate   : râper (fromage, carotte) — frotter sur la râpe, les copeaux tombent dans le plat
     squeeze : presser les oranges — poser la demi-orange sur le presse-agrumes et tourner ; le jus coule
     stamp   : emporte-pièce — taper sur la pâte étalée pour découper les formes, puis les poser sur la plaque
     sift    : sucre glace — vider le sucre dans la passoire puis la secouer au-dessus du plat
   Même règle que le reste : chaque geste a un résultat visible, rien ne se pose sur l'ours ni les boutons
   (contrôle : node tools/overlap-check.js).
   ===================================================================== */

/* place le CENTRE d'un élément en (cx, cy) vmin de la scène (l'élément a translate(-50%,-50%)) */
function centerAt(node, cx, cy) { const { W, H } = stageSize(); node.style.left = cx / W * 100 + '%'; node.style.top = cy / H * 100 + '%'; }
/* étagère d'ingrédients : les bons (src × n) mélangés aux intrus ; renvoie les bons */
function shelfOf(st, src, onGood, onlyIf = () => true) {
  const shelf = el('div', 'shelf'); stage.appendChild(shelf);
  const list = Array(st.n || 1).fill(src).concat(st.wrong || []);
  if (st.wrong) shuffle(list);
  if (list.length > 4) shelf.classList.add('many');
  const good = [];
  list.forEach((name, k) => {
    const ing = el('div', 'ingredient', art(name));
    ing.style.animationDelay = (0.2 + k * 0.12) + 's';
    ing.dataset.name = name; shelf.appendChild(ing);
    if (name !== src) { draggable(ing, { target: () => null, onDrop: () => nope(ing) }); return; }
    good.push(ing);
    draggable(ing, { target: onGood.target, canStart: () => onlyIf() && !ing.classList.contains('used'),
      onDrop: (p, from) => { ing.classList.add('used'); onGood.drop(ing, from); } });
  });
  return { shelf, good, next: () => good.find(i => !i.classList.contains('used')) };
}

Object.assign(STEPS, {

  /* ---------- Casser les œufs ---------- */
  crack(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    let count = 0, busy = false;
    const ask = () => { card(['egg', 'arrow', dish.type + '-icon', { dots: st.n }], st.label); cardCount(count); Cue.set({ from: () => sh.next(), to: () => dishEl }); };
    const sh = shelfOf(st, 'egg', { target: () => dishEl, drop: (ing, from) => { busy = true; onRim(from); } }, () => !busy);
    { const { W, H } = stageSize(), sb = bottomOf(sh.shelf), avail = H - sb;
      const size = Math.max(22, Math.min(42, avail - 16, W - 6));
      putDish(dishEl, W / 2, sb + (avail + 8) / 2, size); }
    ask();

    // l'œuf se pose sur le bord du bol ; on tape dessus pour le casser
    const onRim = from => {
      Cue.clear();
      const r = dishEl.getBoundingClientRect(), ES = 15;
      const egg = el('div', 'egg-rim on-dish', art('egg'));
      egg.style.width = egg.style.height = ES + 'vmin';
      const p = toStage({ x: r.left + r.width * .5, y: r.top + r.height * .1 });
      egg.style.left = p.x + 'px'; egg.style.top = p.y + 'px';
      stage.appendChild(egg);
      fly('egg', from, centerOf(egg), { size: 15, endScale: 1, dur: 450 }).then(() => egg.classList.add('in'));
      let taps = 0;
      T.later(() => { card(['egg', 'tap', 'tap'], 'on casse l\'œuf'); Cue.set({ to: () => egg }); }, 450);
      egg.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation(); Cue.poke();
        if (taps >= 2 || !egg.classList.contains('in')) return;
        taps++;
        egg.classList.remove('knock'); void egg.offsetWidth; egg.classList.add('knock');
        if (taps === 1) { egg.innerHTML = art('egg-crack'); const c = centerOf(egg); sparkle(c.x, c.y, 3); return; }
        // 2e tape : la coquille s'ouvre en deux, le jaune tombe dans le bol
        Cue.clear(); egg.innerHTML = art('egg-open');
        const spot = randomSpot(22);
        T.later(() => {
          egg.classList.add('away');
          fly('egg-cracked', centerOf(egg), spotToScreen(dishEl, spot), { size: 10, endScale: .9, dur: 500 }).then(() => {
            addItem(dish, 'egg-cracked', spot, .85); ctx.redraw(); bump(dishEl);
            const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 5);
            egg.remove(); count++;
            if (count === st.n) { cardCount(count); T.later(ctx.done, 500); } else { busy = false; ask(); }
          });
        }, 250);
      });
    };
  },

  /* ---------- Râper : on frotte le fromage (ou la carotte) sur la râpe ---------- */
  grate(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const grater = el('div', 'grater', art('grater')); stage.appendChild(grater);
    const block = el('div', 'held', art(st.src)); stage.appendChild(block);
    const { W, H } = stageSize(), GW = 22, GH = 36, BS = 17;
    let gx, gy, bx, by, dx, dy, D;
    if (W >= BS + GW + 34 + 20) { // côte à côte : morceau | râpe | plat
      D = Math.max(30, Math.min(46, H - 8, W - BS - GW - 24)); [bx, gx, dx] = share([BS, GW, D], W); gy = dy = H / 2; by = gy - GH / 4;
    } else { // la râpe et le morceau en haut, le plat dessous
      D = Math.max(26, Math.min(42, H - GH - 14, W - 8)); const [ry, ddy] = share([GH, D], H); [bx, gx] = share([BS, GW], W); gy = ry; by = ry - GH / 4; dx = W / 2; dy = ddy;
    }
    putAt(grater, gx, gy, GW, GH); centerAt(block, bx, by); putDish(dishEl, dx, dy, D);
    card([st.src, 'grater', 'arrow', dish.type + '-icon'], st.label);
    Cue.set({ to: () => grater, swipe: true });
    const n = st.n || 4;
    let progress = 0, sent = 0, finished = false;
    rub(grater, block, 7, k => {
      if (finished) return;
      progress = Math.min(1, progress + k);
      block.style.setProperty('--k', 1 - progress * .6); // le morceau rapetisse
      grater.classList.remove('shake'); void grater.offsetWidth; grater.classList.add('shake');
      while (sent < Math.floor(progress * n + 1e-6)) { // un tas de copeaux tombe dans le plat
        sent++;
        const gr = grater.getBoundingClientRect(), spot = randomSpot(24);
        fly(st.res, { x: gr.left + gr.width / 2, y: gr.bottom - gr.height * .1 }, spotToScreen(dishEl, spot), { size: 9, endScale: .9, dur: 450 }).then(() => {
          addItem(dish, st.res, spot, .85); ctx.redraw(); bump(dishEl);
        });
      }
      if (progress >= 1) {
        finished = true; stopRub(); Cue.clear();
        block.style.transition = 'opacity .4s'; block.style.opacity = 0;
        T.later(() => { sparkleOn(dishEl, 8); ctx.done(); }, 700);
      }
    });
  },

  /* ---------- Presser les oranges ---------- */
  squeeze(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const juicer = el('div', 'juicer', art('juicer')); stage.appendChild(juicer);
    let count = 0, phase = 'take', half = null;
    const fs0 = dish.base ? dish.fs : 0, n = st.n || 2;
    const ask = () => { phase = 'take'; card(['orange-half', 'arrow', 'juicer', { dots: n }], st.label); cardCount(count); Cue.set({ from: () => sh.next(), to: () => juicer }); };
    const sh = shelfOf(st, 'orange-half', { target: () => juicer, drop: (ing, from) => onCone(from) }, () => phase === 'take');
    { const { W, H } = stageSize(), sb = bottomOf(sh.shelf), A = H - sb, J = 28;
      if (W >= J + 34 + 16) { const D = Math.max(26, Math.min(40, A - 6, W - J - 20)), [jx, dx] = share([J, D], W), y = sb + A / 2;
        putAt(juicer, jx, y, J, J); putDish(dishEl, dx, y, D); }
      else { const D = Math.max(24, Math.min(36, A - J - 8)), [jy, dy] = share([J, D], A); putAt(juicer, W / 2, sb + jy, J, J); putDish(dishEl, W / 2, sb + dy, D); } }
    ask();

    const onCone = from => {
      phase = 'wait'; Cue.clear();
      const jr = juicer.getBoundingClientRect();
      half = el('div', 'held on-dish orange-on', art('orange-half')); stage.appendChild(half);
      const p = toStage({ x: jr.left + jr.width / 2, y: jr.top + jr.height * .42 });
      half.style.left = p.x + 'px'; half.style.top = p.y + 'px';
      fly('orange-half', from, { x: jr.left + jr.width / 2, y: jr.top + jr.height * .42 }, { size: 16, endScale: 1, dur: 450 }).then(() => {
        half.classList.add('in'); phase = 'turn';
        card(['orange-half', 'turn']); Cue.set({ to: () => juicer, circle: true });
      });
    };
    // on tourne autour du presse-agrumes : 2 tours par demi-orange, le jus coule par gouttes
    let progress = 0, lastAngle = 0, active = false, finger = null, drops = 0, rot = 0;
    const angleOf = e => { const c = centerOf(juicer); return Math.atan2(e.clientY - c.y, e.clientX - c.x); };
    const update = dA => {
      if (phase !== 'turn') return;
      progress = Math.min(1, progress + Math.abs(dA) / (Math.PI * 4));
      rot += dA * 180 / Math.PI; half.style.setProperty('--rot', rot + 'deg');
      while (drops < Math.floor(progress * 4 + 1e-6)) {
        drops++;
        const jr = juicer.getBoundingClientRect(), spot = randomSpot(18);
        fly('juice-drop', { x: jr.left + jr.width * .8, y: jr.top + jr.height * .75 }, spotToScreen(dishEl, spot), { size: 6, endScale: .6, dur: 420 }).then(() => {
          dish.base = clone(st.base); dish.fs = fs0 + (st.fs - fs0) * Math.min(1, (count + drops / 4) / n); ctx.redraw();
        });
      }
      if (progress >= 1) {
        phase = 'next'; active = false; Cue.clear();
        half.innerHTML = art('orange-squeezed'); half.classList.add('away');
        T.later(() => {
          half.remove(); count++; progress = 0; drops = 0; bump(dishEl);
          if (count === n) { cardCount(count); sparkleOn(dishEl, 8); T.later(ctx.done, 400); } else ask();
        }, 600);
      }
    };
    stage.onpointerdown = e => {
      if (phase !== 'turn' || active) return;
      finger = e.pointerId; active = true; try { stage.setPointerCapture(finger); } catch (_) {}
      lastAngle = angleOf(e); update(0.35); // une tape fait aussi avancer
    };
    stage.onpointermove = e => {
      if (!active || e.pointerId !== finger) return;
      const a = angleOf(e); let dA = a - lastAngle;
      if (dA > Math.PI) dA -= Math.PI * 2; if (dA < -Math.PI) dA += Math.PI * 2;
      lastAngle = a; update(dA);
    };
    stage.onpointerup = stage.onpointercancel = e => { if (e.pointerId === finger) active = false; };
  },

  /* ---------- Emporte-pièce : découper les formes dans la pâte, puis les poser sur la plaque ---------- */
  stamp(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const target = newDish({ type: st.to || 'sheet' });
    const tEl = makeDishEl(); stage.appendChild(tEl); drawDish(tEl, target);
    const cutter = el('div', 'cutter', art(st.tool || 'cutter-star')); stage.appendChild(cutter);
    const { W, H } = stageSize();
    let B = 46, S = 40, bx, by, sx, sy;
    if (W >= (B + S) * .8 + 12) { const k = Math.min(1, (W - 12) / (B + S), (H - 6) / B); B *= k; S *= k; [bx, sx] = share([B, S], W); by = sy = H / 2; }
    else { const k = Math.min(1, (H - 12) / (B + S)); B *= k; S *= k; [by, sy] = share([B, S], H); bx = sx = W / 2; }
    putDish(dishEl, bx, by, B); putDish(tEl, sx, sy, S);
    const park = () => parkTool(cutter, dishEl, .88, .1);
    T.later(park, 50);
    const n = st.n || 6;
    const SPOTS = [[32, 34], [50, 27], [68, 34], [32, 64], [50, 72], [68, 64]].map(([x, y]) => ({ x, y }));
    const SHEET = COOKIE_SPOTS.map(([x, y]) => ({ x, y }));
    const cut = [];  // items découpés dans la pâte, pas encore sur la plaque
    let phase = 'cut', count = 0, moved = 0, busy = false;
    card([st.tool || 'cutter-star', 'tap', { dots: n }], st.label);
    Cue.set({ to: () => dishEl });
    stage.onpointerdown = e => {
      if (busy || !hitTest(e.clientX, e.clientY, dishEl, 10)) return;
      const p = screenToSpot(dishEl, { x: e.clientX, y: e.clientY }, 30);
      if (phase === 'cut') {
        // la forme se découpe à la place libre la plus proche du doigt
        const free = SPOTS.filter(s => !s.used);
        const s = free.reduce((a, b) => Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a);
        s.used = true; busy = true;
        const at = toStage(spotToScreen(dishEl, s));
        cutter.style.transition = 'left .25s, top .25s'; cutter.style.left = at.x + 'px'; cutter.style.top = at.y + 'px';
        T.later(() => {
          cutter.classList.remove('press'); void cutter.offsetWidth; cutter.classList.add('press');
          const it = addItem(dish, st.res, s, 1); it.r = 0; cut.push(it); ctx.redraw();
          const c = spotToScreen(dishEl, s); sparkle(c.x, c.y, 4);
          count++; cardCount(count); busy = false;
          if (count === n) {
            phase = 'move'; Cue.clear(); T.later(park, 300);
            // deuxième geste : chaque forme part sur la plaque
            T.later(() => { card([st.res, 'arrow', target.type + '-icon', { dots: n }]); Cue.set({ from: () => dishEl, to: () => tEl }); }, 500);
          }
        }, 260);
      } else if (phase === 'move' && cut.length) {
        const it = cut.reduce((a, b) => Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a);
        cut.splice(cut.indexOf(it), 1); busy = true;
        const from = spotToScreen(dishEl, it); const spot = SHEET[moved];
        dish.items = dish.items.filter(i => i !== it); ctx.redraw();
        fly(st.res, from, spotToScreen(tEl, spot), { size: 12, endScale: .85, dur: 550 }).then(() => {
          addItem(target, st.res, spot, 1.15).r = 0; drawDish(tEl, target); bump(tEl);
          moved++; cardCount(moved); busy = false;
          if (moved === n) {
            Cue.clear(); cutter.remove();
            T.later(() => { dishEl.remove(); game.dish = target; game.dishEl = tEl; ctx.done(); }, 400);
          }
        });
      }
    };
  },

  /* ---------- Sucre glace : on vide le sucre dans la passoire, puis on la secoue au-dessus du plat ---------- */
  sift(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const jar = el('div', 'ingredient loose', art(st.src || 'sugar'));
    { const { W, H } = stageSize(), D = Math.min(56, H - 8, W - 17 - 16), [dx, jx] = share([D, 17], W);
      putDish(dishEl, dx, H / 2, D); putAt(jar, jx, Math.max(10.5, H / 2 - D / 2 + 8.5), 17, 17); }
    stage.appendChild(jar);
    card([st.src || 'sugar', 'arrow', 'sieve'], st.label);
    Cue.set({ from: () => jar, to: () => dishEl });
    let phase = 'jar';
    draggable(jar, {
      target: () => dishEl,
      canStart: () => phase === 'jar',
      onDrop: () => {
        phase = 'shake'; jar.classList.add('used'); Cue.clear();
        const sieve = el('div', 'sieve', art('sieve')); stage.appendChild(sieve);
        T.later(() => parkTool(sieve, dishEl, .5, .5), 50);
        card(['sieve', 'swipe']);
        Cue.set({ to: () => dishEl, swipe: true });
        const n = st.n || 6;
        let progress = 0, dusts = 0;
        rub(dishEl, sieve, 4, k => {
          if (progress >= 1) return;
          progress = Math.min(1, progress + k);
          sieve.classList.remove('shake'); void sieve.offsetWidth; sieve.classList.add('shake');
          while (dusts < Math.floor(progress * n + 1e-6)) { dusts++; addItem(dish, 'sugar-dust', randomSpot(20), 1.6); ctx.redraw(); }
          if (progress >= 1) {
            stopRub(); Cue.clear(); sieve.style.transition = 'opacity .4s'; sieve.style.opacity = 0;
            sparkleOn(dishEl, 10); T.later(ctx.done, 600);
          }
        });
      },
    });
  },
});
