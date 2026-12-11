// Scénario de mesure pour ../jeux-thea/tools/perf-check.js (FRAMEWORK § 17) :
//   node ../jeux-thea/tools/perf-check.js . 2>&1 | tail -30
// accueil au repos → départ des crêpes → repos en jeu → farine, 2 œufs, lait glissés dans le bol, on mélange, on verse
// → aide 👆 (flèche, cible, main) → cuisson à la plaque (flammes, vapeur, minuteur).
const centre = (h, sel) => h.eval(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
async function move(h, from, to) {
  const a = await centre(h, from), b = await centre(h, to); if (!a || !b) return false;
  await h.drag(a.x, a.y, b.x, b.y, 10); return true;
}
async function circle(h, sel, turns) {
  const c = await centre(h, sel); if (!c) return; const R = Math.min(c.w, c.h) * .3, m = h.page.mouse;
  await m.move(c.x + R, c.y); await m.down();
  for (let i = 1; i <= turns * 16; i++) { const a = i / 16 * Math.PI * 2; await m.move(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R); await h.wait(16); }
  await m.up();
}
const ing = src => `#stage .shelf .ingredient[data-name="${src}"]:not(.used)`;
const step = h => h.eval(() => game.step);
module.exports = {
  hash: '',
  phases: [
    { name: 'accueil', ms: 4000, rest: true },
    { name: 'depart', ms: 3000, run: async (page, h) => { await h.tapEl(() => document.querySelectorAll('.recipe-card')[0]); } },
    { name: 'repos', ms: 5000, rest: true },
    { name: 'jeu', run: async (page, h) => {
      // un geste, puis on attend que l'étape soit prête (le CPU ×6 ralentit les vols et les transitions)
      for (let t = 0; t < 40; t++) {
        const i = await step(h); if (i >= 5) break;
        if (i <= 2) { const src = ['flour', 'egg', 'milk'][i];
          if (!(await h.eval(s => !!document.querySelector(s), ing(src)))) { await h.wait(300); continue; }
          await move(h, ing(src), '#stage > .dish'); }
        else if (i === 3) await circle(h, '#stage > .dish', 4);
        else if (await h.eval(() => !!document.querySelector('#stage > .dish.pan') && !document.querySelector('#stage .dish.pouring'))) await move(h, '#stage > .dish.bowl', '#stage > .dish.pan');
        await h.wait(700);
      }
      await h.wait(1000);
    } },
    { name: 'aide', ms: 4000, run: async (page, h) => { await h.tapEl('#btn-help'); } },
    { name: 'cuisson', ms: 4000, run: async (page, h) => {
      // plaque : poser la poêle (glisser), puis allumer le feu (tape)
      for (let t = 0; t < 4; t++) {
        if (await h.eval(() => !!document.querySelector('#stage > .stove.on'))) break;
        const onApp = await h.eval(() => { const d = document.querySelector('#stage > .dish'), a = document.querySelector('#stage > .stove');
          if (!d || !a) return null; const r = d.getBoundingClientRect(), q = a.getBoundingClientRect(); return !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom); });
        if (onApp === false) await move(h, '#stage > .dish', '#stage > .stove'); else await h.tapEl('#stage > .stove');
        await h.wait(900);
      }
    } },
  ],
};
