/* =====================================================================
   Gestes avec les ustensiles ajoutés le 29/11/2026 (même contrat que steps.js : (st, ctx), tout dans la
   portée de l'étape) :
     peel   : économe — frotter sur le fruit : une bande de peau part à chaque passage
     mash   : presse-purée — taper dans la marmite : les morceaux s'écrasent en compote
     whip   : fouet — frotter dans le bol : la crème liquide monte en chantilly
     scoop  : cuillère à glace — taper un bac (ou le glisser sur la coupe) : la cuillère racle, une boule part
     pipe   : poche à douille — taper sur le plat : une rosette de chantilly se pose
     waffle : gaufrier — fermer le couvercle, attendre que ça dore, ouvrir : la gaufre va sur l'assiette
   Chaque geste a un résultat visible ; rien ne se pose sur l'ours ni les boutons (node tools/overlap-check.js).
   ===================================================================== */

/* Ustensile tenu en main : posé en left/top (rub / toolAt), sa prise (xPercent / yPercent) et son
   inclinaison sont données à GSAP, qui l'anime (FRAMEWORK § 6.9 : pas de translate CSS). */
function handTool(name, size, grip = [-50, -80], rotation = -20) {
  const t = el('div', 'tool ' + name, art(name));
  t.style.width = t.style.height = size + 'vmin';
  stage.appendChild(t);
  gsap.set(t, { xPercent: grip[0], yPercent: grip[1], rotation });
  return t;
}
/* De la vapeur qui monte au-dessus d'un point (vmin de la scène) tant que l'animation renvoyée tourne */
function steamAbove(cx, cy) {
  return gsap.to({}, { duration: .5, repeat: -1, onRepeat: () => {
    const s = el('div', 'steam'); stage.appendChild(s);
    s.style.left = (cx + rand(-8, 8) - 3) + 'vmin'; s.style.top = cy + 'vmin';
    Scope.run(() => gsap.timeline({ onComplete: () => s.remove() })
      .fromTo(s, { opacity: 0, scale: .6, y: 0 }, { y: vm(-12), scale: 1.3, duration: 2, ease: 'power1.out' })
      .to(s, { opacity: .9, duration: .6 }, 0)
      .to(s, { opacity: 0, duration: 1.4 }, .6));
  } });
}

Object.assign(STEPS, {

  /* ---------- Éplucher à l'économe : 4 bandes de peau par fruit, elles tombent dans le bol à épluchures ---------- */
  peel(st, ctx) {
    const n = st.n || 1, STRIPS = 4, src = st.src;
    const veg = el('div', 'peel-veg'); stage.appendChild(veg);
    const peels = newDish({ type: 'bowl' }), bin = makeDishEl(); stage.appendChild(bin); drawDish(bin, peels);
    const peeled = newDish({ type: 'plate' }), plate = makeDishEl(); stage.appendChild(plate); drawDish(plate, peeled);
    { const { W, H } = stageSize(), V = Math.min(40, H - 8, W * .5), S = Math.max(18, Math.min(26, (H - 14) / 2));
      if (W >= V + S + 18) { const [vx, sx] = share([V, S], W); putAt(veg, vx, H / 2, V, V); putDish(plate, sx, H / 2 - S / 2 - 3, S); putDish(bin, sx, H / 2 + S / 2 + 3, S); }
      else { const [vy, sy] = share([V, S], H), [px, bx] = share([S, S], W); putAt(veg, W / 2, vy, V, V); putDish(plate, px, sy, S); putDish(bin, bx, sy, S); }
      veg.style.width = veg.style.height = V + 'vmin'; }
    const tool = handTool('peeler', 18, [-50, -12], 20);
    restTool(tool, veg, 1, 0);
    let count = 0, k = 0, progress = 0, busy = false;
    const show = () => { veg.innerHTML = art(k === 0 ? src : k >= STRIPS ? src + '-peeled' : `${src}-peel-${k}`); };
    show(); popIn(veg, .1);
    card([src, 'peeler', 'arrow', src + '-peeled'].concat(n > 1 ? [{ dots: n }] : []));
    Cue.set({ to: () => veg, swipe: true });
    // le fruit épluché va sur l'assiette ; le suivant arrive
    const next = () => {
      count++; cardCount(count);
      const spot = n > 1 ? { x: 32 + (count - 1) * 36 / (n - 1), y: 50 } : { x: 50, y: 50 }, V = vOf(veg.getBoundingClientRect().width);
      fly(src + '-peeled', centerOf(veg), spotToScreen(plate, spot), { size: V, endScale: landScale(plate, src + '-peeled', .9, V) }).then(() => {
        addItem(peeled, src + '-peeled', spot, .9).r = 0; drawDish(plate, peeled); bump(plate);
        if (count === n) { r.disable(); Cue.clear(); restTool(tool, veg); later(.5, ctx.done); }
        else { k = 0; progress = 0; busy = false; show(); popIn(veg); }
      });
      veg.innerHTML = '';
    };
    const r = rub(veg, tool, 1.6, d => {
      if (busy) return;
      progress = Math.min(1, progress + d);
      while (!busy && progress >= (k + 1) / STRIPS - 1e-6) { // une bande de peau part dans le bol
        k++; show(); sparkleOn(veg, 3);
        const v = veg.getBoundingClientRect(), spot = randomSpot(20);
        fly(src + '-skin', { x: v.left + v.width * (.2 + .2 * k), y: v.top + v.height * .5 }, spotToScreen(bin, spot),
          { size: 10, endScale: landScale(bin, src + '-skin', .9, 10), dur: .5 })
          .then(() => { addItem(peels, src + '-skin', spot, .9); drawDish(bin, peels); });
        if (k >= STRIPS) { busy = true; later(.35, next); }
      }
    });
  },

  /* ---------- Écraser au presse-purée : chaque appui écrase un peu plus, la compote se forme ---------- */
  mash(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    { const { W, H } = stageSize(), D = Math.min(54, H - 10, W - 34); putDishOn(dishEl, (W - 16) / 2, H - 5, D); }
    const tool = handTool('masher', 22, [-50, -88], 0);
    restTool(tool, dishEl, 1, 0);
    const n = st.n || 6, fs0 = dish.fs || 0, s0 = dish.items.map(i => i.s);
    let count = 0, busy = false;
    card(['masher', 'tap', { dots: n }]);
    Cue.set({ to: () => dishEl });
    onStageTap(e => {
      if (busy || count >= n || !hitTest(e.clientX, e.clientY, dishEl, 10)) return;
      busy = true;
      const p = toStage(spotToScreen(dishEl, screenToSpot(dishEl, { x: e.clientX, y: e.clientY }, 22)));
      gsap.timeline()
        .to(tool, { ...lt(p), ...inHand(tool), duration: .2, ease: 'power2.out' })
        .to(tool, { scaleY: .8, y: vm(1.5), duration: .12, ease: 'power2.in' })
        .call(Scope.bind(() => {
          count++; cardCount(count);
          const k = count / n; // les morceaux s'aplatissent, la compote monte
          dish.items.forEach((it, i) => { it.s = Math.max(.01, (s0[i] || .8) * (1 - k)); });
          dish.base = clone(st.base); dish.fs = Math.max(fs0, .35 + .55 * k);
          ctx.redraw(); sparkle(e.clientX, e.clientY, 4);
        }))
        .to(tool, { scaleY: 1, y: 0, duration: .15, ease: 'back.out(2)' })
        .call(Scope.bind(() => {
          busy = false;
          if (count < n) return;
          dish.items = []; ctx.redraw(); Cue.clear();
          restTool(tool, dishEl); sparkleOn(dishEl, 8); later(.5, ctx.done);
        }));
    });
  },

  /* ---------- Fouetter : la crème liquide monte en chantilly (frotter) ---------- */
  whip(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    { const { W, H } = stageSize(), s = Math.min(56, H - 10, W - 24); putDishOn(dishEl, W / 2, H - 5, s); }
    const tool = handTool('whisk', 20, [-50, -85], 10);
    restTool(tool, dishEl, 1, 0);
    card(['whisk', 'swipe']);
    Cue.set({ to: () => dishEl, swipe: true });
    const fs0 = dish.fs || .5, goal = st.fs || .95, s0 = dish.items.map(i => i.s);
    let progress = 0, lastDraw = 0;
    const r = rub(dishEl, tool, 6, k => {
      if (progress >= 1) return;
      progress = Math.min(1, progress + k);
      gsap.fromTo(tool, { rotation: 18 }, { rotation: 2, duration: .07, yoyo: true, repeat: 1 }); // ça fouette
      dish.base = { kind: 'whipped', t: progress }; dish.fs = fs0 + (goal - fs0) * progress;
      dish.items.forEach((it, i) => { it.s = Math.max(.01, (s0[i] || .8) * (1 - progress)); }); // le sucre fond dans la crème
      const now = performance.now();
      if (now - lastDraw > 80) { lastDraw = now; ctx.redraw(); }
      if (progress >= 1) {
        r.disable(); dish.items = []; ctx.redraw(); Cue.clear();
        restTool(tool, dishEl); sparkleOn(dishEl, 8); later(.5, ctx.done);
      }
    });
  },

  /* ---------- Cuillère à glace : une boule de chaque bac, dans la coupe ---------- */
  scoop(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const flavors = st.flavors, n = flavors.length;
    // deux boules posées dans la coupe, la troisième par-dessus (posée sur les deux autres)
    const slots = [{ x: 33, y: 56 }, { x: 67, y: 56 }, { x: 50, y: 2 }, { x: 50, y: 62 }].slice(0, n);
    const shelf = pantryShelf(n);
    const tubs = flavors.map(f => { const t = shelfItem('tub-' + f); shelf.appendChild(t); return t; });
    popIn(shelf.children, .2, .12);
    { const { W, H } = stageSize(), size = Math.max(22, Math.min(H > 90 ? 54 : 44, H - 22, W - 34)); // la coupe est la vedette ; place au-dessus pour les boules
      putDishOn(dishEl, (W - 14) / 2, H - 5, size); }
    const tool = handTool('ice-scoop', 18, [-50, -20], 20);
    const park = (d = .4) => restTool(tool, dishEl, 1, d);
    park(0);
    let count = 0, busy = false;
    tubs.forEach((tub, i) => drag(tub, { target: () => dishEl, canStart: () => !busy && !tub.classList.contains('done'), onDrop: () => {
      busy = true; tub.classList.add('done');
      const f = flavors[i], spot = slots[count], b = tub.getBoundingClientRect(), at = toStage({ x: b.left + b.width / 2, y: b.top + b.height * .3 });
      gsap.timeline()
        .to(tool, { ...lt(at), ...inHand(tool), duration: .3, ease: 'power2.out' })
        .to(tool, { rotation: 85, duration: .25, ease: 'power1.inOut' }) // on racle le bac
        .to(tool, { rotation: 20, duration: .2 })
        .call(Scope.bind(() => {
          fly('ice-' + f, centerOf(tool), spotToScreen(dishEl, spot), { size: 12, endScale: landScale(dishEl, 'ice-' + f, 1, 12) }).then(() => {
            addItem(dish, 'ice-' + f, spot, 1).r = rand(-12, 12); ctx.redraw(); bump(dishEl);
            const s = spotToScreen(dishEl, spot); sparkle(s.x, s.y, 5);
            count++; cardCount(count); busy = false;
            if (count === n) { Cue.clear(); later(.6, ctx.done); }
          });
          park();
        }));
    } }));
    card(['ice-scoop', 'arrow', dish.type + '-icon', { dots: n }]);
    Cue.set({ from: () => tubs.find(t => !t.classList.contains('done')), to: () => dishEl });
  },

  /* ---------- Poche à douille : une rosette de chantilly à chaque tape, à la place libre la plus proche ---------- */
  pipe(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    { const { W, H } = stageSize(), D = Math.min(56, H - 10, W - 34); putDishOn(dishEl, (W - 16) / 2, H - 5, D); }
    const tool = handTool('piping-bag', 16, [-50, -95], 0);
    const park = (d = .4) => restTool(tool, dishEl, 1, d);
    park(0);
    const n = st.n || 6;
    const spots = (st.spots || Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return [50 + Math.cos(a) * 25, 50 + Math.sin(a) * 25]; }))
      .map(([x, y]) => ({ x, y }));
    let count = 0, busy = false;
    card(['piping-bag', 'tap', { dots: n }]);
    Cue.set({ to: () => dishEl });
    onStageTap(e => {
      if (busy || count >= n || !hitTest(e.clientX, e.clientY, dishEl, 10)) return;
      const s = nearest(spots.filter(s => !s.used), screenToSpot(dishEl, { x: e.clientX, y: e.clientY }, 30));
      s.used = true; busy = true;
      gsap.timeline()
        .to(tool, { ...lt(toStage(spotToScreen(dishEl, s))), ...inHand(tool), duration: .25, ease: 'power2.out' })
        .to(tool, { scaleX: 1.12, scaleY: .88, duration: .16, yoyo: true, repeat: 1 }) // on presse la poche
        .call(Scope.bind(() => {
          addItem(dish, st.res || 'cream-swirl', s, st.rs || .8).r = rand(0, 360); ctx.redraw();
          const c = spotToScreen(dishEl, s); sparkle(c.x, c.y, 3);
          count++; cardCount(count); busy = false;
          if (count === n) { Cue.clear(); park(); later(.5, ctx.done); }
        }), null, .3);
    });
  },

  /* ---------- Gaufrier : fermer (tape), ça dore, « Ding », ouvrir (tape), la gaufre va sur l'assiette ---------- */
  waffle(st, ctx) {
    const { dish, dishEl } = ctx;
    stage.appendChild(dishEl); ctx.redraw();
    const lid = el('div', 'waffle-lid'); stage.appendChild(lid);
    const timer = el('div', 'timer', art('clock')); timer.style.display = 'none'; stage.appendChild(timer);
    // le couvercle ouvert se dresse au-dessus du gaufrier : on lui laisse la place en haut
    const { W, H } = stageSize(), D = Math.min(44, (H - 6) / 1.55, W - 44), cx = (W - 22) / 2, cy = H - D / 2 - 3;
    // le couvercle : une ellipse de la taille de la plaque peinte (ouverture DISH.waffle), charnière à l'arrière
    const LW = D * .94, LH = LW * .62, ly = cy - D / 2 + DISH.waffle.cy * D + LH * .06;
    putDish(dishEl, cx, cy, D); putAt(lid, cx, ly, LW, LH); lid.style.width = LW + 'vmin'; lid.style.height = LH + 'vmin';
    putAt(timer, Math.min(W - 9, cx + D / 2 + 12), cy, 16, 16);
    gsap.set(lid, { transformOrigin: '50% 0%', transformPerspective: vm(140), rotationX: -104 }); // ouvert
    let phase = 'close', lastDraw = 0, steam = null;
    card(['waffle-icon', 'tap']);
    Cue.set({ to: () => lid });
    const heat = { p: 0 }, t0 = dish.base ? dish.base.t || 0 : 0;
    const cooking = gsap.to(heat, { p: 1, duration: st.time || 5, ease: 'none', paused: true,
      onUpdate() {
        timer.style.setProperty('--p', heat.p * 100);
        if (dish.base) dish.base.t = t0 + (1 - t0) * heat.p; // ça dore (on le verra en ouvrant)
        const now = performance.now();
        if (now - lastDraw > 250) { lastDraw = now; ctx.redraw(); }
      },
      onComplete() {
        steam.kill(); phase = 'ready'; ctx.redraw();
        bigWord('Ding !');
        card(['waffle-icon', 'arrow', 'plate-icon']);
        Cue.set({ to: () => lid });
      } });
    onStageTap(e => {
      if (phase === 'close' && e.target.closest('.waffle-lid, .dish')) {
        phase = 'cooking'; Cue.clear(); card(['clock']);
        gsap.to(lid, { rotationX: 0, duration: .5, ease: 'power2.in' }); // on ferme
        later(.5, () => { timer.style.display = 'flex'; steam = steamAbove(cx, cy - D / 2 - 6); cooking.play(); });
      } else if (phase === 'cooking') {
        sparkle(e.clientX, e.clientY, 3);
      } else if (phase === 'ready') {
        phase = 'out'; Cue.clear(); timer.remove();
        gsap.to(lid, { rotationX: -104, duration: .5, ease: 'power2.out' }); // on ouvre : elle est dorée
        later(.9, () => {
          gsap.to(lid, { opacity: 0, duration: .3 });
          dish.type = st.after || 'plate';
          putDishOn(dishEl, W / 2, H - 5, Math.min(50, H - 8)); ctx.redraw();
          sparkleOn(dishEl, 10); later(.7, ctx.done);
        });
      }
    });
  },
});
