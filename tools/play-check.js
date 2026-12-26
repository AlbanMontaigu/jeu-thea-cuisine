// Joue chaque recette du début à la fin comme un enfant (tapes, glissés, tours) et vérifie qu'aucune étape ne bloque.
// node tools/play-check.js [--only sables,carottes] [--size 1280x800]
// Les objets se GLISSENT à leur place, et le test vérifie qu'une simple tape n'en déplace aucun.
// Contrôle aussi : le four refuse le plat tant qu'il n'est pas allumé ; en versant, le bol est AU-DESSUS du récipient
// d'arrivée et dessiné devant lui. Dernière ligne : VERDICT: OK|FAIL.
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { console.error('playwright-core manquant'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = (opt('--only') || '').split(',').filter(Boolean);
const SIZES = (opt('--size') || '1280x800,768x1024').split(',').map(s => s.split('x').map(Number));
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let bad = 0, played = 0;
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    // mémoire des étoiles illisible : l'accueil montre quand même les recettes (il restait vide avant le 26/12/2026)
    await page.evaluate(() => localStorage.setItem('thea-cuisine', '{abîmé')); await page.reload();
    if (!(await page.evaluate(() => document.querySelectorAll('.recipe-card').length))) { console.log(`✗ ${w}x${h} accueil vide (mémoire illisible)`); bad++; }
    const C = sel => page.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, sel);
    const tapAt = async (x, y) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); };
    // on tape un objet arrivé à sa place : un plat qui glisse (transition CSS left/top) n'est plus sous le doigt
    // quelques ms plus tard. Comparer deux mesures ne suffit pas : sans écran, le navigateur peut ne dessiner
    // aucune image pendant ~200 ms et l'objet paraît immobile. On attend la fin de ses transitions.
    const still = async sel => {
      await page.waitForFunction(s => { const n = document.querySelector(s);
        return !n || !n.getAnimations().some(a => a instanceof CSSTransition && a.playState === 'running'); }, sel, { timeout: 3000 }).catch(() => {});
      return C(sel); };
    const tap = async sel => { const c = await still(sel); if (c) await tapAt(c.x, c.y); return !!c; };
    const drag = async (from, to) => { const a = await C(from), b = await C(to); if (!a || !b) return false;
      await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 8, a.y + (b.y - a.y) * k / 8); await page.mouse.up(); return true; };
    const circle = async (sel, turns, rf = .3) => { const c = await C(sel); if (!c) return; const R = Math.min(c.w, c.h) * rf;
      await page.mouse.move(c.x + R, c.y); await page.mouse.down();
      for (let i = 1; i <= turns * 24; i++) { const a = i / 24 * Math.PI * 2; await page.mouse.move(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R); }
      await page.mouse.up(); };
    const scrub = async (sel, strokes, horiz = true) => { const c = await C(sel); if (!c) return;
      await page.mouse.move(c.x, c.y); await page.mouse.down();
      for (let i = 0; i < strokes; i++) for (const s of [-1, 1]) for (let k = 0; k <= 6; k++) {
        const d = (k / 6 * 2 - 1) * s * (horiz ? c.w : c.h) * .35; await page.mouse.move(horiz ? c.x + d : c.x, horiz ? c.y : c.y + d); }
      await page.mouse.up(); };
    // déplacer un objet : on le glisse jusqu'à la cible
    const dragXY = async (a, b) => { await page.mouse.move(a.x, a.y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 8, a.y + (b.y - a.y) * k / 8); await page.mouse.up(); };
    const move = async (from, to) => { const a = await still(from), b = await C(to); if (!a || !b) return false; await dragXY(a, b); return true; };
    const goodIngredient = src => `#pantry .ingredient[data-name="${src}"]:not(.used)`;
    const ids = await page.evaluate(() => RECIPES.map(r => r.id));
    for (const id of ids) {
      if (ONLY.length && !ONLY.includes(id)) continue;
      const steps = await page.evaluate(id => { startRecipe(RECIPES.find(r => r.id === id)); return RECIPES.find(r => r.id === id).steps; }, id);
      await page.waitForTimeout(500);
      let fail = null, tapChecked = false, flyChecked = false;
      for (let i = 0; i < steps.length && !fail; i++) {
        const st = steps[i];
        for (let tries = 0; tries < 40; tries++) {
          if (await page.evaluate(i => game.step !== i || document.querySelector('#end.active'), i)) break;
          switch (st.type) {
            case 'add':
              if (!tapChecked) { // une tape seule ne doit rien mettre dans le plat
                tapChecked = true; const before = await page.evaluate(() => document.querySelectorAll('.ingredient.used').length);
                await tap(goodIngredient(st.src)); await page.waitForTimeout(700);
                if (await page.evaluate(n => document.querySelectorAll('.ingredient.used').length !== n, before)) { fail = 'une tape a déplacé un ingrédient'; break; }
              }
              await move(goodIngredient(st.src), '#stage > .dish');
              if (!flyChecked) { // l'ingrédient lâché vole jusqu'au plat (vol perdu du 14/12 au 26/12/2026 : il n'était plus ajouté à #fx)
                flyChecked = true;
                if (!(await page.evaluate(() => document.querySelector('#fx .flyer')))) { fail = 'aucun vol visible vers le plat'; break; }
              }
              await page.waitForTimeout(800); break;
            case 'crack':
              if (await C('.egg-rim.in')) { await tap('.egg-rim.in'); await page.waitForTimeout(250); await tap('.egg-rim.in'); await page.waitForTimeout(1000); }
              else { await move(goodIngredient('egg'), '#stage > .dish'); await page.waitForTimeout(700); }
              break;
            case 'cut': await tap('#stage .board .pieces'); await page.waitForTimeout(450); break;
            case 'mix': await circle('#stage > .dish', 5); await page.waitForTimeout(500); break;
            case 'pour': {
              if (!(await C('#stage > .dish.' + (await page.evaluate(() => game.dish.type)) + ':not(.pouring)')) || await C('#stage .stream')) { await page.waitForTimeout(500); break; }
              await move('#stage > .dish.' + (await page.evaluate(() => game.dish.type)), '#stage > .dish.' + st.to);
              await page.waitForTimeout(1300);
              const g = await page.evaluate(to => { const b = document.querySelector('#stage > .dish.pouring'), t = document.querySelector('#stage > .dish.' + to);
                if (!b || !t) return 'introuvable'; const kids = [...document.querySelector('#stage').children];
                const rb = b.getBoundingClientRect(), rt = t.getBoundingClientRect(), s = document.querySelector('#stage .stream').getBoundingClientRect();
                const cb = rb.top + rb.height / 2, ct = rt.top + rt.height / 2;
                if (kids.indexOf(b) < kids.indexOf(t)) return 'le bol est dessiné derrière';
                if (cb >= rt.top) return `centre du bol (${cb | 0}) pas au-dessus du bord (${rt.top | 0})`;
                if (s.top >= rt.top || s.bottom < rt.top + rt.height * .3) return 'le filet ne tombe pas dans le récipient';
                return ''; }, st.to);
              if (g) { fail = `verser : ${g}`; }
              await page.waitForTimeout(1500); break; }
            case 'cook': {
              if (st.with === 'oven' && await C('#stage > .oven.cold')) {
                await move('#stage > .dish', '#stage > .oven'); await page.waitForTimeout(400);
                if (!(await C('#stage > .oven.cold')) || !(await C('#stage > .dish'))) { fail = 'le four froid accepte le plat'; break; }
                await tap('#stage > .oven .knobs'); await page.waitForTimeout(2100); break;
              }
              // poser le plat (glisser sur l'appareil) / allumer la plaque / retourner / sortir : une tape
              const onApp = await page.evaluate(() => { const d = document.querySelector('#stage > .dish'), a = document.querySelector('#stage > .oven, #stage > .stove');
                if (!d || !a) return null; const r = d.getBoundingClientRect(), q = a.getBoundingClientRect(); return !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom); });
              if (onApp === false) await move('#stage > .dish', '#stage > .oven, #stage > .stove');
              else if (!(await tap('#stage > .dish'))) await tap('#stage .oven');
              await page.waitForTimeout(700); break; }
            case 'decorate':
              for (let t = 0; t < 3; t++) { await move('#pantry .ingredient', '#stage > .dish'); await page.waitForTimeout(750); }
              await page.waitForTimeout(300); await tap('#stage .done-btn'); await page.waitForTimeout(600); break;
            case 'shape': await move('#stage .ingredient.on-dish', '#stage > .dish.' + st.to); await page.waitForTimeout(900); break;
            case 'roll': await scrub('#stage > .dish', 4); await page.waitForTimeout(400); break;
            case 'spread':
              if (await C('#stage .ingredient.loose:not(.used)')) { await move('#stage .ingredient.loose:not(.used)', '#stage > .dish'); await page.waitForTimeout(900); }
              else { await scrub('#stage > .dish', 4); await page.waitForTimeout(400); }
              break;
            case 'skewer': {
              const next = await page.evaluate(() => { const c = document.querySelector('#bubble .card-art.next'); if (!c) return null;
                const i = [...document.querySelectorAll('#bubble .card-art')].indexOf(c); return game.recipe.steps[game.step].pattern[i % game.recipe.steps[game.step].pattern.length]; });
              if (next) await move(`#pantry .ingredient[data-name="${next}"]`, '#stage .stick');
              await page.waitForTimeout(800); break; }
            case 'grate': await scrub('#stage .grater', 5, false); await page.waitForTimeout(800); break;
            case 'squeeze':
              if (await C('#stage .orange-on.in')) { await circle('#stage .juicer', 3); await page.waitForTimeout(900); }
              else { await move(goodIngredient('orange-half'), '#stage .juicer'); await page.waitForTimeout(800); }
              break;
            case 'stamp': { // découper : taper sur la pâte ; poser : glisser une étoile de la pâte à la plaque
              const star = await C(`#stage > .dish.plate .it[data-art="${st.res}"]`), sheet = await C('#stage > .dish.' + (st.to || 'sheet'));
              if (star && sheet) await dragXY(star, sheet); else { const c = await C('#stage > .dish.plate'); if (c) await tapAt(c.x, c.y); }
              await page.waitForTimeout(700); break; }
            case 'peel': await scrub('#stage .peel-veg', 1, false); await page.waitForTimeout(650); break;
            case 'mash': await tap('#stage > .dish'); await page.waitForTimeout(600); break;
            case 'whip': await scrub('#stage > .dish', 4); await page.waitForTimeout(400); break;
            case 'scoop': await move('#pantry .ingredient:not(.done)', '#stage > .dish'); await page.waitForTimeout(1400); break;
            case 'pipe': { const c = await C('#stage > .dish'); if (c) await tapAt(c.x, c.y); await page.waitForTimeout(700); break; }
            case 'waffle': await tap('#stage .waffle-lid'); await page.waitForTimeout(900); break; // fermer, puis ouvrir quand c'est prêt
            case 'sift':
              if (await C('#stage .ingredient.loose:not(.used)')) { await move('#stage .ingredient.loose:not(.used)', '#stage > .dish'); await page.waitForTimeout(900); }
              else { await scrub('#stage > .dish', 4); await page.waitForTimeout(400); }
              break;
          }
        }
        if (!fail) {
          // fin d'étape : on attend que la suivante démarre
          for (let k = 0; k < 40; k++) { if (await page.evaluate(i => game.step !== i || !!document.querySelector('#end.active'), i)) break; await page.waitForTimeout(250); }
          if (await page.evaluate(i => game.step === i && !document.querySelector('#end.active'), i)) fail = `étape ${i + 1} (${st.type}) bloquée`;
        }
      }
      if (!fail) { for (let k = 0; k < 20 && !(await C('#end.active')); k++) await page.waitForTimeout(250); if (!(await C('#end.active'))) fail = 'pas d\'écran de fin'; }
      played++;
      console.log(`${fail ? '✗' : '✓'} ${w}x${h} ${id}${fail ? ' — ' + fail : ''}`);
      if (fail) bad++;
    }
    errs.forEach(e => { console.log('  ⚠️ erreur JS : ' + e); bad++; });
    await page.close();
  }
  await browser.close(); server.close();
  // le numéro de build doit suivre le contenu (sinon la tablette ne verra pas le 🔄)
  const build = require('child_process').spawnSync('python3', [path.join(ROOT, '..', 'jeux-thea', 'tools', 'build.py'), ROOT, '--check'], { encoding: 'utf8' });
  if (build.status !== 0) { console.log('✗ ' + (build.stdout || build.stderr || 'build.py introuvable').trim().split('\n')[0]); bad++; }
  console.log(`${played} parties jouées, ${bad} problème(s)`);
  console.log('VERDICT: ' + (bad ? 'FAIL' : 'OK'));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });
