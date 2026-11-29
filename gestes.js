/* =====================================================================
   Gestes de préparation (même contrat que steps.js : (st, ctx), tout dans la portée de l'étape) :
     shape   : façonner — prendre des boules de pâte dans le bol, les poser sur la plaque
     roll    : étaler la pâte au rouleau
     spread  : verser un peu (compote, sauce) puis l'étaler à la cuillère
     skewer  : enfiler les fruits dans l'ordre montré par l'ours
     crack   : casser les œufs sur le bord du bol — 1re tape ça se fêle, 2e tape ça s'ouvre et l'œuf tombe
     grate   : râper (fromage, carotte) — frotter sur la râpe, les copeaux tombent dans le plat
     squeeze : presser les oranges — poser la demi-orange sur le presse-agrumes et tourner ; le jus coule
     stamp   : emporte-pièce — taper sur la pâte étalée pour découper les formes, puis les poser sur la plaque
     sift    : sucre glace — vider le sucre dans la passoire puis la secouer au-dessus du plat
   Chaque geste a un résultat visible, rien ne se pose sur l'ours ni les boutons (node tools/overlap-check.js).
   ===================================================================== */

Object.assign(STEPS, {

  /* ---------- Casser les œufs ---------- */
  crack(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    let count = 0, busy = false;
    const ask = () => { card(['egg', 'arrow', dish.type + '-icon', { dots: st.n }], st.label); cardCount(count); Cue.set({ from: sh.next, to: () => dishEl }); };
    const sh = shelfOf(st, 'egg', { target: () => dishEl, canStart: () => !busy, drop: (ing, p, from) => { busy = true; onRim(from); } });
    { const { W, H } = stageSize(), sb = bottomOf(sh.shelf), avail = H - sb;
      const size = Math.max(22, Math.min(42, avail - 16, W - 6));
      putDish(dishEl, W / 2, sb + (avail + 8) / 2, size); }
    ask();

    // l'œuf se pose sur le bord du bol ; on tape dessus pour le casser
    const onRim = from => {
      Cue.clear();
      const egg = el('div', 'egg-rim on-dish', art('egg'));
      egg.style.width = egg.style.height = '15vmin';
      gsap.set(egg, { ...lt(stagePt(dishEl, .5, .1)), xPercent: -50, yPercent: -50 });
      stage.appendChild(egg);
      fly('egg', from, centerOf(egg), { size: 15, endScale: 1, dur: .45 }).then(() => {
        egg.classList.add('in');
        card(['egg', 'tap', 'tap'], 'on casse l\'œuf'); Cue.set({ to: () => egg });
      });
      let taps = 0;
      onTap(egg, () => {
        if (taps >= 2 || !egg.classList.contains('in')) return;
        taps++;
        gsap.to(egg, { keyframes: { yPercent: [-50, -38, -50], rotation: [0, -12, 0] }, duration: .25 }); // toc sur le bord
        if (taps === 1) { egg.innerHTML = art('egg-crack'); sparkleOn(egg, 3); return; }
        // 2e tape : la coquille s'ouvre en deux, le jaune tombe dans le bol
        Cue.clear(); egg.innerHTML = art('egg-open');
        const spot = randomSpot(22);
        later(.25, () => {
          gsap.to(egg, { opacity: 0, duration: .4 });
          fly('egg-cracked', centerOf(egg), spotToScreen(dishEl, spot), { size: 10, endScale: landScale(dishEl, 'egg-cracked', .85, 10), dur: .5 }).then(() => {
            addItem(dish, 'egg-cracked', spot, .85); ctx.redraw(); bump(dishEl);
            const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 5);
            egg.remove(); count++;
            if (count === st.n) { cardCount(count); later(.5, ctx.done); } else { busy = false; ask(); }
          });
        });
      });
    };
  },

  /* ---------- Râper : on frotte le fromage (ou la carotte) sur la râpe ---------- */
  grate(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const grater = el('div', 'grater', art('grater')); stage.appendChild(grater);
    const block = el('div', 'held', art(st.src)); stage.appendChild(block);
    gsap.set(block, { xPercent: -50, yPercent: -50 });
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
    let progress = 0, sent = 0;
    const r = rub(grater, block, 7, k => {
      if (progress >= 1) return;
      progress = Math.min(1, progress + k);
      gsap.set(block, { scale: 1 - progress * .6 }); // le morceau rapetisse
      gsap.fromTo(grater, { y: 0 }, { y: vm(.6), duration: .075, yoyo: true, repeat: 1 });
      while (sent < Math.floor(progress * n + 1e-6)) { // un tas de copeaux tombe dans le plat
        sent++;
        const gr = grater.getBoundingClientRect(), spot = randomSpot(24);
        fly(st.res, { x: gr.left + gr.width / 2, y: gr.bottom - gr.height * .1 }, spotToScreen(dishEl, spot), { size: 9, endScale: landScale(dishEl, st.res, .85, 9), dur: .45 }).then(() => {
          addItem(dish, st.res, spot, .85); ctx.redraw(); bump(dishEl);
        });
      }
      if (progress >= 1) {
        r.disable(); Cue.clear();
        gsap.to(block, { opacity: 0, duration: .4 });
        later(.7, () => { sparkleOn(dishEl, 8); ctx.done(); });
      }
    });
  },

  /* ---------- Presser les oranges : 2 tours par demi-orange, le jus coule par gouttes ---------- */
  squeeze(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const juicer = el('div', 'juicer', art('juicer')); stage.appendChild(juicer);
    let count = 0, phase = 'take';
    const fs0 = dish.base ? dish.fs : 0, n = st.n || 2;
    const ask = () => { phase = 'take'; card(['orange-half', 'arrow', 'juicer', { dots: n }], st.label); cardCount(count); Cue.set({ from: sh.next, to: () => juicer }); };
    const sh = shelfOf(st, 'orange-half', { target: () => juicer, canStart: () => phase === 'take', drop: (ing, p, from) => onCone(from) });
    { const { W, H } = stageSize(), sb = bottomOf(sh.shelf), A = H - sb, J = 28;
      if (W >= J + 34 + 16) { const D = Math.max(26, Math.min(40, A - 6, W - J - 20)), [jx, dx] = share([J, D], W), y = sb + A / 2;
        putAt(juicer, jx, y, J, J); putDish(dishEl, dx, y, D); }
      else { const D = Math.max(24, Math.min(36, A - J - 8)), [jy, dy] = share([J, D], A); putAt(juicer, W / 2, sb + jy, J, J); putDish(dishEl, W / 2, sb + dy, D); } }
    ask();

    const onCone = from => {
      phase = 'wait'; Cue.clear();
      const half = el('div', 'held on-dish orange-on', art('orange-half')); stage.appendChild(half);
      const p = stagePt(juicer, .5, .42);
      gsap.set(half, { ...lt(p), xPercent: -50, yPercent: -50 });
      const s = stage.getBoundingClientRect();
      fly('orange-half', from, { x: s.left + p.x, y: s.top + p.y }, { size: 16, endScale: 1, dur: .45 }).then(() => {
        half.classList.add('in'); phase = 'turn';
        card(['orange-half', 'turn']); Cue.set({ to: () => juicer, circle: true });
        let progress = 0, drops = 0, rot = 0;
        const spin = turn(juicer, dA => {
          if (phase !== 'turn') return;
          progress = Math.min(1, progress + Math.abs(dA) / (Math.PI * 4));
          rot += dA * 180 / Math.PI; gsap.set(half, { rotation: rot });
          while (drops < Math.floor(progress * 4 + 1e-6)) {
            drops++;
            const jr = juicer.getBoundingClientRect(), spot = randomSpot(18), k = drops;
            fly('juice-drop', { x: jr.left + jr.width * .8, y: jr.top + jr.height * .75 }, spotToScreen(dishEl, spot), { size: 6, endScale: .6, dur: .42 }).then(() => {
              dish.base = clone(st.base); dish.fs = fs0 + (st.fs - fs0) * Math.min(1, (count + k / 4) / n); ctx.redraw();
            });
          }
          if (progress >= 1) {
            phase = 'next'; spin.kill(); Cue.clear();
            half.innerHTML = art('orange-squeezed'); gsap.to(half, { opacity: 0, duration: .4 });
            later(.6, () => {
              half.remove(); count++; bump(dishEl);
              if (count === n) { cardCount(count); sparkleOn(dishEl, 8); later(.4, ctx.done); } else ask();
            });
          }
        }, { tap: .35 });
      });
    };
  },

  /* ---------- Emporte-pièce : découper les formes dans la pâte, puis les poser sur la plaque ---------- */
  stamp(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const target = newDish({ type: st.to || 'sheet' });
    const tEl = makeDishEl(); stage.appendChild(tEl); drawDish(tEl, target);
    const cutter = el('div', 'cutter', art(st.tool || 'cutter-star')); stage.appendChild(cutter);
    gsap.set(cutter, { xPercent: -50, yPercent: -50 });
    const { W, H } = stageSize();
    let B = 46, S = 40, bx, by, sx, sy;
    if (W >= (B + S) * .8 + 12) { const k = Math.min(1, (W - 12) / (B + S), (H - 6) / B); B *= k; S *= k; [bx, sx] = share([B, S], W); by = sy = H / 2; }
    else { const k = Math.min(1, (H - 12) / (B + S)); B *= k; S *= k; [by, sy] = share([B, S], H); bx = sx = W / 2; }
    putDish(dishEl, bx, by, B); putDish(tEl, sx, sy, S);
    toolAt(cutter, dishEl, .88, .1, 0);
    const n = st.n || 6;
    const SPOTS = [[32, 34], [50, 27], [68, 34], [32, 64], [50, 72], [68, 64]].map(([x, y]) => ({ x, y }));
    const SHEET = COOKIE_SPOTS.map(([x, y]) => ({ x, y }));
    const cut = [];  // items découpés dans la pâte, pas encore sur la plaque
    let phase = 'cut', count = 0, moved = 0, busy = false;
    card([st.tool || 'cutter-star', 'tap', { dots: n }], st.label);
    Cue.set({ to: () => dishEl });
    onStageTap(e => {
      if (busy || !hitTest(e.clientX, e.clientY, dishEl, 10)) return;
      const p = screenToSpot(dishEl, { x: e.clientX, y: e.clientY }, 30);
      if (phase === 'cut') {
        // la forme se découpe à la place libre la plus proche du doigt
        const s = nearest(SPOTS.filter(s => !s.used), p);
        s.used = true; busy = true;
        gsap.timeline()
          .to(cutter, { ...lt(toStage(spotToScreen(dishEl, s))), duration: .25, ease: 'power2.out' })
          .to(cutter, { scale: .82, duration: .15, yoyo: true, repeat: 1 })
          .call(Scope.bind(() => {
            const it = addItem(dish, st.res, s, 1); it.r = 0; cut.push(it); ctx.redraw();
            const c = spotToScreen(dishEl, s); sparkle(c.x, c.y, 4);
            count++; cardCount(count); busy = false;
            if (count === n) {
              phase = 'move'; Cue.clear(); later(.3, () => toolAt(cutter, dishEl, .88, .1));
              // deuxième geste : chaque forme part sur la plaque
              later(.5, () => { card([st.res, 'arrow', target.type + '-icon', { dots: n }]); Cue.set({ from: () => dishEl, to: () => tEl }); });
            }
          }), null, .26);
      } else if (phase === 'move' && cut.length) {
        const it = nearest(cut, p);
        if (!Mode.easy && Math.hypot(it.x - p.x, it.y - p.y) > 14) return; // il faut prendre une étoile
        cut.splice(cut.indexOf(it), 1); busy = true;
        const from = spotToScreen(dishEl, it), spot = SHEET[moved];
        dish.items = dish.items.filter(i => i !== it); ctx.redraw();
        const land = start => fly(st.res, start, spotToScreen(tEl, spot), { size: 12, endScale: .85, dur: .55 }).then(() => {
          addItem(target, st.res, spot, 1.15).r = 0; drawDish(tEl, target); bump(tEl);
          moved++; cardCount(moved); busy = false;
          if (moved === n) {
            Cue.clear(); cutter.remove();
            later(.4, () => { dishEl.remove(); game.dish = target; game.dishEl = tEl; ctx.done(); });
          }
        });
        if (Mode.easy) { land(from); return; }
        // mode normal : l'étoile suit le doigt ; lâchée sur la plaque elle s'y pose, ailleurs elle retourne dans la pâte
        const ghost = el('div', 'ghost', art(st.res)); stage.appendChild(ghost);
        ghost.style.width = ghost.style.height = dishEl.getBoundingClientRect().width * .22 * itemSize(st.res) + 'px';
        gsap.set(ghost, { ...lt(toStage(from)), xPercent: -50, yPercent: -50, scale: 1.15 });
        Draggable.create(ghost, { type: 'x,y', zIndexBoost: false,
          onRelease: Scope.bind(function () {
            if (hitTest(this.pointerX, this.pointerY, tEl)) { const c = centerOf(ghost); ghost.remove(); land(c); return; }
            gsap.to(ghost, { x: 0, y: 0, scale: 1, duration: .3, ease: 'back.out(2)', onComplete: Scope.bind(() => {
              ghost.remove(); dish.items.push(it); cut.push(it); ctx.redraw(); busy = false;
            }) });
          }) })[0].startDrag(e);
      }
    });
  },

  /* ---------- Sucre glace : on vide le sucre dans la passoire, puis on la secoue au-dessus du plat ---------- */
  sift(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const jar = el('div', 'ingredient loose', art(st.src || 'sugar'));
    { const { W, H } = stageSize(), D = Math.min(56, H - 8, W - 17 - 16), [dx, jx] = share([D, 17], W);
      putDish(dishEl, dx, H / 2, D); putAt(jar, jx, Math.max(10.5, H / 2 - D / 2 + 8.5), 17, 17); }
    stage.appendChild(jar); popIn(jar, .2);
    card([st.src || 'sugar', 'arrow', 'sieve'], st.label);
    Cue.set({ from: () => jar, to: () => dishEl });
    drag(jar, { target: () => dishEl, onDrop: () => {
      jar.classList.add('used'); Cue.clear();
      const sieve = el('div', 'sieve', art('sieve')); stage.appendChild(sieve);
      gsap.set(sieve, { xPercent: -50, yPercent: -50 });
      toolAt(sieve, dishEl, .5, .5, 0);
      card(['sieve', 'swipe']);
      Cue.set({ to: () => dishEl, swipe: true });
      const n = st.n || 6;
      let progress = 0, dusts = 0;
      const r = rub(dishEl, sieve, 4, k => {
        if (progress >= 1) return;
        progress = Math.min(1, progress + k);
        gsap.fromTo(sieve, { rotation: 0, xPercent: -50 }, { rotation: 4, xPercent: -46, duration: .09, yoyo: true, repeat: 1 }); // on secoue
        while (dusts < Math.floor(progress * n + 1e-6)) { dusts++; addItem(dish, 'sugar-dust', randomSpot(20), 1.6); ctx.redraw(); }
        if (progress >= 1) {
          r.disable(); Cue.clear(); gsap.to(sieve, { opacity: 0, duration: .4 });
          sparkleOn(dishEl, 10); later(.6, ctx.done);
        }
      });
    } });
  },
});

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
    const spots = COOKIE_SPOTS.map(([x, y]) => ({ x, y }));
    // la boule est posée DANS le bol (on la prend dedans) : seul chevauchement voulu
    const ball = el('div', 'ingredient loose on-dish', art(st.src)); putAt(ball, bx, by, 17, 17); stage.appendChild(ball);
    popIn(ball, .2);
    const fs0 = dish.fs, n0 = dish.items.length;
    let count = 0, busy = false;
    drag(ball, {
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
            later(.5, () => { dishEl.remove(); game.dish = target; game.dishEl = tEl; ctx.done(); });
          } else {
            busy = false; ball.style.visibility = ''; popIn(ball); // une nouvelle boule dans le bol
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
    toolAt(pin, dishEl, .5, .92, 0);
    card(['rolling-pin', 'swipe'], st.label);
    Cue.set({ to: () => dishEl, swipe: true });
    const fs0 = dish.fs, goal = st.fs || 1;
    let progress = 0, lastDraw = 0;
    const r = rub(dishEl, pin, 5, k => {
      if (progress >= 1) return;
      progress = Math.min(1, progress + k);
      dish.fs = fs0 + (goal - fs0) * progress;
      const now = performance.now();
      if (now - lastDraw > 80) { lastDraw = now; ctx.redraw(); }
      if (progress >= 1) {
        r.disable(); ctx.redraw(); Cue.clear();
        toolAt(pin, dishEl, .5, .92); sparkleOn(dishEl, 8);
        later(.5, ctx.done);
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
    stage.appendChild(jar); popIn(jar, .2);
    card([st.src, 'arrow', dish.type + '-icon'], st.label);
    Cue.set({ from: () => jar, to: () => dishEl });
    drag(jar, { target: () => dishEl, onDrop: (p, from) => {
      jar.classList.add('used'); Cue.clear();
      fly(st.src, from, centerOf(dishEl), { endScale: 0.3 }).then(() => {
        // un petit tas au milieu...
        dish.sauce = clone(st.sauce); dish.ss = 0.22; ctx.redraw(); bump(dishEl);
        const spoon = el('div', 'spoon', art('spoon')); stage.appendChild(spoon);
        toolAt(spoon, dishEl, .82, .3, 0);
        card(['spoon', 'swipe']);
        Cue.set({ to: () => dishEl, swipe: true });
        // ... qu'on étale jusqu'au bord
        let progress = 0, lastDraw = 0;
        const r = rub(dishEl, spoon, 4, k => {
          if (progress >= 1) return;
          progress = Math.min(1, progress + k);
          dish.ss = 0.22 + (st.ss - 0.22) * progress;
          const now = performance.now();
          if (now - lastDraw > 80) { lastDraw = now; ctx.redraw(); }
          if (progress >= 1) {
            r.disable(); ctx.redraw(); Cue.clear();
            toolAt(spoon, dishEl, .82, .3); sparkleOn(dishEl, 8);
            later(.5, ctx.done);
          }
        });
      });
    } });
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
      if (name !== seq[filled]) return false; // pas le bon fruit : l'ours dit non
      busy = true;
      const i = filled++; markCard();
      const r = stick.getBoundingClientRect();
      fly(name, from, { x: r.left + r.width * xAt(i) / 100, y: r.top + r.height / 2 }, { size: 9, endScale: parseFloat(getComputedStyle(stick).getPropertyValue('--pc')) / 9 * itemSize(name) }).then(() => {
        const pc = el('div', 'skewer-piece', art(name)); pc.style.left = xAt(i) + '%'; pc.style.setProperty('--k', itemSize(name)); stick.appendChild(pc);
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
      gsap.to(stick, { x: to.x - c.x, y: to.y - c.y, scale: .45, rotation: -20, opacity: .3, duration: .7, ease: 'power2.in' });
      later(.7, () => {
        const it = addItem(plate, st.art || 'brochette', slot, 3.4); it.r = -20;
        drawDish(pEl, plate); bump(pEl); sparkleOn(pEl, 8);
        stick.innerHTML = ''; gsap.set(stick, { clearProps: 'transform,opacity' });
        if (made < total) { busy = false; popIn(stick); newSkewer(); }
        else later(.5, () => { game.dish = plate; game.dishEl = pEl; ctx.done(); });
      });
    };

    shuffle(st.pattern.slice()).forEach(name => {
      const ing = el('div', 'ingredient', art(name));
      ing.dataset.name = name; tray.appendChild(ing); ings[name] = ing;
      drag(ing, { target: () => stick, canStart: () => !busy, onDrop: (p, from) => take(name, ing, from) });
    });
    popIn(stick); popIn(tray.children, .2, .1);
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
