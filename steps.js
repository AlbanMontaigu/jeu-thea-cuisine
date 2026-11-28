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
function bump(node) { node.classList.remove('wobble'); void node.offsetWidth; node.classList.add('wobble'); }
/* place un élément (four, planche...) centré en x%, y% de la scène */
function placeAt(node, x, y, w, h) {
  node.style.left = `calc(${x}% - ${w / 2}vmin)`;
  node.style.top = `calc(${y}% - ${h / 2}vmin)`;
}
/* position d'un point de l'écran dans la scène (px) */
function toStage(p) { const s = stage.getBoundingClientRect(); return { x: p.x - s.left, y: p.y - s.top }; }

const STEPS = {

  /* ---------- Mettre des ingrédients : chacun donne un résultat visible ---------- */
  add(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); placeDish(dishEl, 58, 62, 44); ctx.redraw();
    const shelf = el('div', 'shelf'); stage.appendChild(shelf);
    const startFs = dish.base ? dish.fs : 0;
    let count = 0;
    const ings = [];
    for (let k = 0; k < st.n; k++) {
      const ing = el('div', 'ingredient', art(st.src));
      ing.style.animationDelay = (0.2 + k * 0.12) + 's';
      shelf.appendChild(ing); ings.push(ing);
      draggable(ing, {
        target: () => dishEl,
        canStart: () => !ing.classList.contains('used'),
        onDrop: (p, from) => {
          ing.classList.add('used');
          const spot = screenToSpot(dishEl, p);
          fly(st.src, from, spotToScreen(dishEl, spot), { endScale: st.res ? 0.55 : 0.3 }).then(() => {
            count++;
            cardCount(count);
            if (st.res) addItem(dish, st.res, spot, 0.85);
            if (st.base) { dish.base = clone(st.base); dish.fs = startFs + (st.fs - startFs) * count / st.n; }
            if (st.sauce) { dish.sauce = clone(st.sauce); dish.ss = st.ss * (0.5 + 0.5 * count / st.n); }
            const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 5);
            ctx.redraw(); bump(dishEl);
            if (count === st.n) { Cue.clear(); T.later(ctx.done, 600); }
          });
        },
      });
    }
    card([st.src, 'arrow', dish.type + '-icon'].concat(st.n > 1 ? [{ dots: st.n }] : []), st.label);
    Cue.set({ from: () => ings.find(i => !i.classList.contains('used')), to: () => dishEl });
  },

  /* ---------- Couper : la planche montre les morceaux après chaque coupe ---------- */
  cut(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); placeDish(dishEl, 81, 52, 32); ctx.redraw();
    const board = el('div', 'board'); placeAt(board, 47, 46, 46, 34);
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
          const spot = randomSpot(26);
          p.style.visibility = 'hidden';
          fly(st.res, centerOf(p), spotToScreen(dishEl, spot), { size: 9, endScale: 0.75 }).then(() => {
            addItem(dish, st.res, spot, 0.7); ctx.redraw(); bump(dishEl);
            if (i === all.length - 1) T.later(ctx.done, 400);
          });
        }, 350 + i * 220));
      }, 180);
    });
  },

  /* ---------- Mélanger : les ingrédients disparaissent, la pâte devient lisse ---------- */
  mix(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); placeDish(dishEl, 52, 52, 54); ctx.redraw();
    const ring = el('div', 'mix-ring', '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="bg"/><circle cx="50" cy="50" r="46" class="fg" pathLength="100"/></svg>');
    placeAt(ring, 52, 52, 66, 66); stage.insertBefore(ring, dishEl);
    const fg = ring.querySelector('.fg');
    const spoon = el('div', 'spoon', art('spoon')); stage.appendChild(spoon);
    const startColor = (dish.base && dish.base.color) || '#f4ede0';
    const startItems = dish.items.map(i => i.s);
    const parkSpoon = () => {
      const r = dishEl.getBoundingClientRect(), p = toStage({ x: r.right - r.width * 0.22, y: r.top + r.height * 0.3 });
      spoon.style.transition = 'left .4s, top .4s'; spoon.style.left = p.x + 'px'; spoon.style.top = p.y + 'px';
    };
    T.later(parkSpoon, 50);
    card(['spoon', 'turn'], st.label);
    Cue.set({ to: () => dishEl, circle: true });

    let progress = 0, lastAngle = 0, lastDraw = 0, finished = false, active = false, finger = null;
    const update = dA => {
      if (finished) return;
      progress = Math.min(1, progress + Math.abs(dA) / (Math.PI * 2 * 4)); // 4 tours
      fg.style.strokeDashoffset = 100 - progress * 100;
      dish.items.forEach((it, k) => {
        const x = it.x - 50, y = it.y - 50, a = Math.atan2(y, x) + dA * 0.9, d = Math.hypot(x, y);
        it.x = 50 + Math.cos(a) * d; it.y = 50 + Math.sin(a) * d; it.r += dA * 40;
        if (st.batter) it.s = Math.max(0.01, (startItems[k] || .8) * (1 - progress * 1.2));
      });
      if (st.batter) { dish.base = { kind: 'batter', color: lerpColor(startColor, st.batter, Math.min(1, progress * 1.3)), t: progress }; dish.fs = Math.max(dish.fs, 0.92); }
      const now = performance.now();
      if (now - lastDraw > 70) { lastDraw = now; ctx.redraw(); }
      if (progress >= 1) {
        finished = true; active = false;
        if (st.batter) { dish.items = []; dish.base = { kind: 'batter', color: st.batter, t: 1 }; }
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

  /* ---------- Verser : la pâte coule du bol dans la poêle / le moule ---------- */
  pour(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); placeDish(dishEl, 30, 42, 40); ctx.redraw();
    const target = newDish({ type: st.to });
    const tEl = makeDishEl(); stage.appendChild(tEl); placeDish(tEl, 70, 60, 42); drawDish(tEl, target);
    card([dish.type + '-icon', 'arrow', st.to + '-icon'], st.label);
    Cue.set({ from: () => dishEl, to: () => tEl });
    let poured = false;
    draggable(dishEl, {
      target: () => tEl,
      canStart: () => !poured,
      onDrop: () => {
        poured = true; Cue.clear();
        placeDish(dishEl, 56, 34, 40);
        dishEl.style.transition = 'left .6s, top .6s, transform .6s';
        dishEl.style.transform = 'rotate(-40deg)';
        const color = (dish.base && dish.base.color) || '#f3dc9c';
        T.later(() => {
          // un filet de pâte coule du bol
          const a = toStage(spotToScreen(dishEl, { x: 85, y: 55 })), b = toStage(centerOf(tEl));
          const stream = el('div', 'stream');
          stream.style.left = (a.x - 12) + 'px'; stream.style.top = a.y + 'px';
          stream.style.height = Math.max(20, b.y - a.y) + 'px'; stream.style.background = color;
          stage.insertBefore(stream, tEl.nextSibling);
          target.base = clone(st.base); target.fs = 0.25; drawDish(tEl, target);
          T.later(() => { target.fs = st.fs; drawDish(tEl, target); dish.fs = 0.05; ctx.redraw(); }, 300);
          T.later(() => stream.classList.add('end'), 1300);
        }, 600);
        T.later(() => { dishEl.style.transform = 'translateY(-120vh)'; sparkleOn(tEl, 8); }, 2000);
        T.later(() => {
          dishEl.remove(); dishEl.style.transform = ''; dishEl.style.transition = '';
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
      app = el('div', 'oven', '<div class="knobs"><span></span><span></span><span></span></div>' +
        '<div class="door"><div class="handle"></div><div class="glass"><div class="inside"></div></div></div>');
      placeAt(app, 62, 54, 50, 52);
    } else {
      app = el('div', 'stove', '<div class="burner"></div><div class="flames">' + art('flame') + art('flame') + art('flame') + '</div><div class="knob"></div>');
      placeAt(app, 62, 56, 56, 44);
      knob = app.querySelector('.knob');
    }
    stage.appendChild(app);
    stage.appendChild(dishEl); placeDish(dishEl, 18, 40, 28); ctx.redraw();
    const timer = el('div', 'timer', art('clock')); placeAt(timer, 90, 20, 16, 16); timer.style.display = 'none';
    stage.appendChild(timer);

    let phase = 'put';
    const icon = dish.type + '-icon';
    card([icon, 'arrow', isOven ? 'oven-icon' : 'stove-icon'], st.label);
    Cue.set({ from: () => dishEl, to: () => app });

    const redrawAll = () => { ctx.redraw(); if (mini) drawDish(mini, dish); };
    let elapsed = 0, flipped = !st.flip, steamTimer = null, tickId = null;
    const t0 = dish.base ? dish.base.t || 0 : 0, fs0 = dish.fs;

    draggable(dishEl, {
      target: () => app,
      canStart: () => phase === 'put',
      onDrop: () => {
        phase = 'moving'; Cue.clear();
        if (isOven) {
          placeDish(dishEl, 62, 62, 18);
          T.later(() => {
            dishEl.remove();
            mini = makeDishEl(); mini.style.setProperty('--size', '22vmin');
            mini.style.left = '-11vmin'; mini.style.top = '-11vmin';
            app.querySelector('.inside').appendChild(mini); drawDish(mini, dish);
            app.classList.add('on');
            startCooking();
          }, 650);
        } else {
          placeDish(dishEl, 62, 56, 30);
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
        s.style.left = `calc(${rand(52, 70)}% - 3vmin)`; s.style.top = `calc(54% - ${isOven ? 30 : 16}vmin)`;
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
        if (dish.base) { dish.base.t = t0 + (1 - t0) * p; if (dish.base.kind === 'cake') dish.fs = fs0 + (1 - fs0) * p; }
        if (dish.sauce) dish.sauce.t = p;
        if (st.melt && p > 0.5) dish.items.forEach(it => { if (st.melt[it.art]) { it.art = st.melt[it.art]; it.s *= 1.15; } });
        if (Math.round(elapsed * 10) % 3 === 0) redrawAll();
        if (!flipped && p >= 0.5) {
          phase = 'flip'; clearInterval(tickId);
          card(['pan-icon', 'flip']);
          Cue.set({ to: () => dishEl });
        }
        if (p >= 1) {
          clearInterval(tickId); clearInterval(steamTimer);
          phase = 'ready'; redrawAll();
          app.classList.remove('on');
          bigWord('Ding !');
          card([isOven ? 'oven-icon' : 'pan-icon', 'arrow', 'plate-icon']);
          Cue.set({ to: () => (isOven ? app : dishEl) });
        }
      }, 100);
    };

    stage.onpointerdown = e => {
      if (phase === 'light') {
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
          placeDish(dishEl, 50, 50, 46); ctx.redraw();
          sparkleOn(dishEl, 10);
          T.later(ctx.done, 700);
        }, isOven ? 400 : 100);
      }
    };
  },

  /* ---------- Décorer ---------- */
  decorate(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); placeDish(dishEl, 52, 40, 50); ctx.redraw();
    const tray = el('div', 'tray'); stage.appendChild(tray);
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
              stage.appendChild(btn);
              btn.onclick = () => { btn.disabled = true; ctx.done(); };
              card([st.toppings[0].src, 'arrow', 'plate-icon', 'check']);
              Cue.set({ to: () => btn, delay: 8000 });
            }
          });
        },
      });
    });
    card([st.toppings[0].src, st.toppings[1].src, 'arrow', dish.type + '-icon'], st.label);
    Cue.set({ from: () => tray.firstChild, to: () => dishEl });
  },
});
