// Contrôle des chevauchements : node tools/overlap-check.js [--shots DIR] [--only crepes,pizza]
// Ouvre le jeu dans Chrome sans écran, sur plusieurs tailles de tablette/téléphone,
// passe par l'accueil, chaque étape de chaque recette (et ses sous-états) puis l'écran de fin,
// et vérifie qu'AUCUN bouton fixe (🏠, aide, 🌈, 🔄, plein écran, ours + sa carte)
// ne touche un élément de jeu (ingrédients, plats, planche, four, plateau, bouton ✓, cartes de recettes…),
// que les éléments de jeu ne se chevauchent pas entre eux et qu'ils restent dans l'écran.
// Dépendance de dev : playwright-core (npm i playwright-core) + Chrome / Chromium.
// Dernière ligne : VERDICT: OK|FAIL (exit 1 si FAIL).
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) {
  console.error('playwright-core manquant : npm i playwright-core (ou NODE_PATH vers un node_modules qui l\'a)'); process.exit(2);
}
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const SHOTS = opt('--shots'), ONLY = (opt('--only') || '').split(',').filter(Boolean);
const VIEWPORTS = [
  [1280, 800, 'tablette 16:10 paysage'], [1024, 768, 'tablette 4:3 paysage'], [1180, 820, 'iPad Air paysage'],
  [800, 1280, 'tablette 16:10 portrait'], [768, 1024, 'tablette 4:3 portrait'], [915, 412, 'téléphone paysage'],
  [384, 832, 'téléphone portrait (S25+)'], [360, 800, 'téléphone portrait 360'],
];
const CHROME = process.env.CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium', '/usr/bin/google-chrome',
].find(p => fs.existsSync(p));

// petit serveur statique (le kit 🌈/🔄 fait des fetch, file:// ne suffit pas)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

/* ---------- exécuté dans la page ---------- */
const PAGE_HELPERS = () => {
  window.__measure = () => {
    const vis = n => {
      if (!n || !n.isConnected) return false;
      for (let e = n; e && e !== document.documentElement; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      }
      const r = n.getBoundingClientRect(); return r.width > 2 && r.height > 2;
    };
    // un élément dans une zone qui défile n'est visible que dans cette zone
    const clip = (n, r) => {
      for (let e = n.parentElement; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (/(auto|scroll|hidden)/.test(cs.overflowY + cs.overflowX) && e !== document.body && e !== document.documentElement) {
          const c = e.getBoundingClientRect();
          r = { left: Math.max(r.left, c.left), top: Math.max(r.top, c.top), right: Math.min(r.right, c.right), bottom: Math.min(r.bottom, c.bottom) };
        }
      }
      return r;
    };
    const box = (n, name, grow = 0) => {
      const b = n.getBoundingClientRect();
      let r = { left: b.left - grow, top: b.top - grow, right: b.right + grow, bottom: b.bottom + grow };
      r = clip(n, r);
      if (r.right - r.left < 2 || r.bottom - r.top < 2) return null;
      return { name, ...r };
    };
    const vmin = Math.min(innerWidth, innerHeight) / 100;
    const label = n => n.id ? '#' + n.id : '.' + [...n.classList].join('.') + (n.dataset.name ? `[${n.dataset.name}]` : '');
    const screen = document.querySelector('.screen.active');
    // boutons et repères fixes (gonflés de 0,8 vmin : ils pulsent / grossissent un peu)
    const FIXED = ['#btn-home', '#btn-help', '.tk-home', '.tk-upd', '.tk-fs', '#guide .guide-char', '#bubble', '.tk-build'];
    const fixed = [];
    FIXED.forEach(s => document.querySelectorAll(s).forEach(n => { if (vis(n)) { const b = box(n, s, (s === '#bubble' || s === '.tk-build') ? 0 : .8 * vmin); if (b) fixed.push(b); } }));
    // éléments de jeu
    const GAME = ['.ingredient:not(.used)', '.dish', '.peel-veg', '.waffle-lid', '.board', '.done-btn', '.stick', '.shelf', '.oven', '.stove', '.timer', '.grater', '.juicer', '.recipe-card', '.big-btn', '.end-title', '.title'];
    const items = [];
    GAME.forEach(s => screen.querySelectorAll(s).forEach(n => {
      if (!vis(n) || n.closest('.recipe-card') && !n.classList.contains('recipe-card')) return;
      const b = box(n, label(n)); if (b) { b.el = n; items.push(b); }
    }));
    const inter = (a, b, tol = 1) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > tol && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > tol;
    const issues = [];
    items.forEach(it => fixed.forEach(f => { if (inter(it, f)) issues.push(`${f.name} touche ${it.name}`); }));
    // boutons fixes entre eux (🌈 sur l'ours, 🔄 sur la carte…)
    for (let i = 0; i < fixed.length; i++) for (let j = i + 1; j < fixed.length; j++)
      if (fixed[i].name !== fixed[j].name && inter(fixed[i], fixed[j], 1)) issues.push(`${fixed[i].name} touche ${fixed[j].name}`);
    // chevauchements voulus : la boule de pâte posée dans le bol, le plat posé sur le four / la plaque
    const allowed = (a, b) => [[a, b], [b, a]].some(([p, q]) =>
      (p.el.classList.contains('on-dish') && (q.el.classList.contains('dish') || q.el.classList.contains('juicer'))) ||
      (p.el.classList.contains('waffle-lid') && q.el.classList.contains('dish')) || // le couvercle du gaufrier est attaché à sa plaque
      (p.el.classList.contains('dish') && window.__onAppliance && (q.el.classList.contains('stove') || q.el.classList.contains('oven'))));
    // un ustensile tenu en main est toujours DEVANT les plats (jamais caché derrière) : on regarde, en quelques
    // points de l'ustensile posé sur un plat, ce qui est dessiné au-dessus (elementsFromPoint ignore pointer-events:none,
    // on le rétablit le temps de la mesure)
    screen.querySelectorAll('.tool, .spoon, .pin, .cutter, .sieve, .knife, .held, .egg-rim').forEach(t => {
      if (!vis(t)) return;
      const pe = t.style.pointerEvents; t.style.pointerEvents = 'auto';
      const r = t.getBoundingClientRect();
      for (const [fx, fy] of [.1, .3, .5, .7, .9].flatMap(x => [.1, .3, .5, .7, .9].map(y => [x, y]))) { // grille 5 × 5
        const stack = document.elementsFromPoint(r.left + r.width * fx, r.top + r.height * fy);
        const ti = stack.findIndex(e => t.contains(e)), di = stack.findIndex(e => e.closest && e.closest('.dish') && !t.contains(e));
        if (ti >= 0 && di >= 0 && di < ti) { issues.push(`${label(t)} derrière ${label(stack[di].closest('.dish'))}`); break; }
      }
      t.style.pointerEvents = pe;
    });
    // éléments de jeu entre eux (un conteneur et ce qu'il contient ne comptent pas)
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (a.el.closest('.recipe-list') && b.el.closest('.recipe-list')) { if (inter(a, b, 1)) issues.push(`${a.name} / ${b.name}`); continue; }
      if (inter(a, b, 1) && !allowed(a, b)) issues.push(`${a.name} chevauche ${b.name}`);
    }
    // tout ce qui est dans la scène y reste (sinon ça déborde sur l'ours ou les boutons)
    const st = document.querySelector('#game.active #stage');
    if (st) {
      const s = st.getBoundingClientRect();
      items.forEach(it => { if (!st.contains(it.el)) return; const b = it.el.getBoundingClientRect();
        if (b.left < s.left - 1 || b.top < s.top - 1 || b.right > s.right + 1 || b.bottom > s.bottom + 1) issues.push(`${it.name} déborde de la scène`); });
    }
    // dans l'écran
    items.forEach(it => {
      const b = it.el.getBoundingClientRect();
      if (it.el.closest('.recipe-list')) return; // la liste défile
      if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) issues.push(`${it.name} sort de l'écran`);
    });
    fixed.forEach(f => { if (f.left < -2 || f.right > innerWidth + 2 || f.top < -2 || f.bottom > innerHeight + 2) issues.push(`${f.name} sort de l'écran`); });
    // échelle (Alban, 14/12/2026 : « les ingrédients plus gros que le bol […] bof ») : le récipient de l'étape est la vedette,
    // un ingrédient du meuble est dessiné à moins de la moitié de sa largeur, sa zone de touche reste ≥ 56 px ;
    // en portrait, le meuble prend au plus 25 % de la hauteur
    if (st) {
      const hosts = [...st.querySelectorAll('.dish, .board, .oven, .stove, .stick')].filter(vis).map(n => n.getBoundingClientRect().width);
      const big = Math.max(0, ...hosts);
      document.querySelectorAll('#pantry .shelf .ingredient:not(.used)').forEach(n => {
        if (!vis(n)) return;
        const c = n.getBoundingClientRect(), d = (n.querySelector('svg') || n).getBoundingClientRect().width * .9;
        if (big && d >= big / 2) issues.push(`${label(n)} dessiné ${Math.round(d)} px ≥ ½ du récipient (${Math.round(big)} px)`);
        if (Math.min(c.width, c.height) < 56) issues.push(`${label(n)} : zone de touche ${Math.round(Math.min(c.width, c.height))} px < 56`);
        // posé, pas flottant (Alban, 14/12/2026) : bas du dessin à ≤ 4 px du fond de son casier ; le rang du bas sur le fond peint du meuble
        const svg = n.querySelector('svg'), g = svg && svg.querySelector('image, path, circle, ellipse, rect, polygon') && svg.getBBox();
        if (g) {
          const m = svg.getScreenCTM(), drawn = m.d * (g.y + g.height) + m.f;
          if (Math.abs(c.bottom - drawn) > 4 + (svg.querySelector('image') ? 0 : 2 * m.d)) issues.push(`${label(n)} flotte : bas du dessin à ${Math.round(c.bottom - drawn)} px du fond du casier`);
        }
        const pan = document.querySelector('#pantry'), pb = pan.getBoundingClientRect(), floor = pb.bottom - parseFloat(getComputedStyle(pan).borderBottomWidth);
        if (c.bottom > floor - 2 && (c.bottom < floor - 2 || c.bottom > floor + Math.min(innerWidth, innerHeight) * .03))
          issues.push(`${label(n)} hors du fond du meuble (${Math.round(c.bottom - floor)} px)`);
      });
      const pan = document.querySelector('#pantry');
      if (innerHeight > innerWidth && vis(pan) && pan.getBoundingClientRect().height > innerHeight * .25)
        issues.push(`#pantry ${Math.round(pan.getBoundingClientRect().height / innerHeight * 100)} % de la hauteur > 25 %`);
    }
    // posés sur le plan de travail (Alban, 14/12/2026 : la coupe et la cuillère à glace flottaient sur le mur) :
    // le bas de chaque récipient de la scène est sous la ligne avant du plan de travail (haut de .stage::before),
    // et un ustensile qui n'est pas en main (pas de doigt posé pendant la mesure) aussi
    if (st && document.querySelector('#game.active')) {
      const s = st.getBoundingClientRect(), top = s.bottom - parseFloat(getComputedStyle(st, '::before').height);
      st.querySelectorAll(':scope > .dish:not(.pouring), :scope > .board').forEach(n => {
        if (!vis(n) || gsap.getProperty(n, 'y') || gsap.getProperty(n, 'rotationX')) return; // en vol / retourné : geste en cours
        if (window.__onAppliance && n.classList.contains('dish')) return; // posé sur le foyer de la plaque (lui-même posé)
        const b = n.getBoundingClientRect();
        if (b.bottom < top + 2) issues.push(`${label(n)} flotte au-dessus du plan de travail (${Math.round(top - b.bottom)} px)`);
      });
      if (!window.__pointerDown) st.querySelectorAll(':scope > .tool, :scope > .spoon:not(.blender), :scope > .sieve, :scope > .cutter').forEach(n => {
        if (!vis(n) || +getComputedStyle(n).opacity < .1) return;
        const b = n.getBoundingClientRect();
        if (b.bottom < top + 2) issues.push(`${label(n)} flotte au-dessus du plan de travail (${Math.round(top - b.bottom)} px)`);
      });
    }
    return [...new Set(issues)];
  };
};

(async () => {
  if (!CHROME) { console.error('Chrome introuvable (variable CHROME)'); process.exit(2); }
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let total = 0, bad = 0;
  const results = await Promise.all(VIEWPORTS.map(async ([w, h, name]) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 1 });
    const out = [];
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(url);
    await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important}' });
    await page.evaluate(PAGE_HELPERS);
    // le bouton 🔄 n'apparaît qu'après une mise en ligne : on le force pour réserver sa place
    await page.evaluate(() => {
      if (document.querySelector('.tk-upd')) return;
      const b = document.createElement('button'); b.className = 'tk-btn tk-upd tk-' + (document.querySelector('script[src*="thea-kit"]').dataset.updatePos || 'top-center');
      b.textContent = '🔄'; document.body.appendChild(b);
    });
    const shot = async tag => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${w}x${h}-${tag}.png`) }); };
    const check = async tag => {
      await page.waitForTimeout(120);
      // les apparitions « pop » (GSAP, data:'pop') sont finies d'un coup : on mesure la taille réelle
      await page.evaluate(() => gsap.globalTimeline.getChildren(true, true, false).forEach(t => t.data === 'pop' && t.progress(1)));
      const iss = await page.evaluate(() => window.__measure());
      total++; if (iss.length) { bad++; out.push(`  ✗ ${tag} : ${iss.join(' ; ')}`); await shot(tag); }
    };
    const tapCenter = async sel => {
      const b = await page.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
      if (b) { await page.mouse.move(b.x, b.y); await page.mouse.down(); await page.mouse.up(); }
      return !!b;
    };
    // déplacer un objet : le glisser jusqu'à la cible (une tape ne déplace rien)
    const dragTo = async (sel, to) => {
      const [a, b] = await page.evaluate(ss => ss.map(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), [sel, to]);
      if (!a || !b) return false;
      await page.mouse.move(a.x, a.y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 8, a.y + (b.y - a.y) * k / 8);
      await page.mouse.up(); return true;
    };
    // accueil : haut et bas de la liste
    await check('accueil');
    await page.evaluate(() => { const l = document.querySelector('#recipe-list'); l.scrollTop = l.scrollHeight; });
    await check('accueil-bas');
    await page.evaluate(() => { const l = document.querySelector('#recipe-list'); l.scrollTop = 0; });
    const ids = await page.evaluate(() => RECIPES.map(r => r.id));
    for (let k = 0; k < ids.length; k++) {
      if (ONLY.length && !ONLY.includes(ids[k])) continue;
      const steps = await page.evaluate(k => { startRecipe(RECIPES[k]); return RECIPES[k].steps.map(s => s.type); }, k);
      for (let i = 0; i < steps.length; i++) {
        await page.evaluate(i => runStep(i), i);
        await page.waitForTimeout(150);
        const tag = `${ids[k]}-${i + 1}-${steps[i]}`;
        await check(tag);
        if (steps[i] === 'decorate') {
          for (let t = 0; t < 3; t++) { await dragTo('#pantry .ingredient', '#stage > .dish'); await page.waitForTimeout(750); }
          await page.waitForTimeout(300);
          await check(tag + '-fini');
        }
        if (steps[i] === 'cook') {
          // le four s'allume d'abord : un plat posé dans un four froid est refusé
          if (await tapCenter('#stage > .oven .knobs')) {
            await page.waitForTimeout(2100);
            const ok = await page.evaluate(() => document.querySelector('#stage > .oven').classList.contains('hot'));
            total++; if (!ok) { bad++; out.push(`  ✗ ${tag} : le four ne chauffe pas après le bouton`); }
          }
          await dragTo('#stage > .dish', '#stage > .oven, #stage > .stove'); await page.waitForTimeout(1200);
          await page.evaluate(() => { window.__onAppliance = true; });
          await check(tag + '-pose');
          await page.evaluate(() => { window.__onAppliance = false; });
        }
        if (steps[i] === 'pour' || steps[i] === 'shape') {
          // ces étapes remplacent le plat : on revient à un état cohérent pour la suite
          await page.evaluate(() => { Scope.reset(); });
        }
      }
      await page.evaluate(() => finish());
      await check(`${ids[k]}-fin`);
      if (k === 0 || ids[k] === 'gateau-anniv') { // on croque 3 fois : pas d'erreur, et une capture pour l'œil
        const r = await page.evaluate(() => { const b = document.querySelector('#end-dish .dish').getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width }; });
        for (const [fx, fy] of [[.3, .35], [.7, .4], [.5, .75]]) { await page.mouse.click(r.x + r.w * fx, r.y + r.w * fy); await page.waitForTimeout(200); }
        if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${w}x${h}-${ids[k]}-croque.png`) });
      }
    }
    await page.close();
    return { name: `${w}x${h} ${name}`, out, errs };
  }));
  results.forEach(r => {
    console.log(`${r.out.length ? '✗' : '✓'} ${r.name}${r.out.length ? ` — ${r.out.length} problème(s)` : ''}`);
    r.out.forEach(l => console.log(l));
    r.errs.forEach(e => { console.log('  ⚠️ erreur JS : ' + e); bad++; });
  });
  await browser.close(); server.close();
  console.log(`${total} écrans contrôlés, ${bad} avec un problème`);
  console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });
