// Captures pour relecture des graphismes : node tools/shot.js [dossier] [--tag avant]
// accueil, début des crêpes (étagère + bol), bol farine + œufs (lait), bol à mélanger, découpe (fruits), plaque (crêpes), four (gâteau), fin ; tablette paysage + portrait, téléphone portrait (S25+, 384×832).
// --only telephone[,portrait,paysage] : un seul format.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), ti = args.indexOf('--tag'), TAG = ti >= 0 ? args.splice(ti, 2)[1] + '-' : '';
const oi = args.indexOf('--only'), ONLY = oi >= 0 ? args.splice(oi, 2)[1].split(',') : null;
const OUT = path.resolve(args[0] || '/tmp/cuisine-art'); fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
// [nom, recette, étape] ; étape -1 = écran de fin
// prep : plat dans l'état de l'étape (on saute les étapes d'avant) ; then : classes ajoutées à l'appareil pour voir l'état « allumé »
const EGGS = [{ art: 'egg-cracked', x: 42, y: 46, s: .85, r: -10 }, { art: 'egg-cracked', x: 60, y: 56, s: .85, r: 20 }];
const CASES = [['recette', 'crepes', 0], ['oeufs-intrus', 'cookies', 3, { type: 'bowl', base: { kind: 'flour' }, fs: .55 }], ['oeuf-bord', 'cookies', 3, { type: 'bowl', base: { kind: 'flour' }, fs: .55 }, 'drag=egg'], ['bol-lait', 'crepes', 2, { type: 'bowl', base: { kind: 'flour' }, fs: .55, items: EGGS }],
  ['bol-pate', 'crepes', 3, { type: 'bowl', base: { kind: 'liquid', color: '#fbf6ea' }, fs: .92, items: EGGS }], ['decoupe', 'fruits', 0],
  ['plaque', 'crepes', 5, { type: 'pan', base: { kind: 'crepe', t: 0 }, fs: .94 }, '.stove:on'],
  ['four', 'gateau', 6, { type: 'mold', base: { kind: 'cake', t: 0 }, fs: .94 }],
  ['four-chaud', 'gateau', 6, { type: 'mold', base: { kind: 'cake', t: 0 }, fs: .94 }, '.oven:on'], ['fin', 'gateau', -1],
  ['glace', 'coupe-glacee', 0], ['glace-deco', 'coupe-glacee', 2, { type: 'coupe', items: [{ art: 'ice-vanilla', x: 33, y: 56, s: 1 }, { art: 'ice-strawberry', x: 67, y: 56, s: 1 }, { art: 'ice-chocolate', x: 50, y: 2, s: 1 }] }],
  ['pizza', 'pizza', 2, { type: 'plate', base: { kind: 'dough', t: 0 }, fs: 1, sauce: { kind: 'sauce', t: 0 }, ss: .8 }],
  ['tarte', 'tarte', 1, { type: 'plate', base: { kind: 'dough', t: 0 }, fs: 1 }], ['soupe', 'soupe', 0, { type: 'pot' }],
  ['soupe-feu', 'soupe', 4, { type: 'pot', base: { kind: 'liquid', color: '#cfe9f7' }, fs: .86 }], ['cookies-forme', 'cookies', 6, { type: 'bowl', base: { kind: 'batter', color: '#dcae72', t: 1 }, fs: .8 }], ['gaufre', 'gaufres', 6, { type: 'waffle', base: { kind: 'waffle', t: 0 }, fs: .92 }], ['gaufre-sucre', 'gaufres', 7, { type: 'plate', base: { kind: 'waffle', t: 1 }, fs: .92 }]];
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  for (const [w, h, tag] of [[1280, 800, 'paysage'], [800, 1280, 'portrait'], [384, 832, 'telephone']].filter(f => !ONLY || ONLY.includes(f[2]))) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.goto(url); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(OUT, `${TAG}${tag}-accueil.png`) });
    for (const [name, id, i, prep, then] of (tag === 'telephone' ? CASES.filter(c => c[0] !== 'four-chaud') : CASES)) {
      await p.evaluate(([id, i, prep]) => { const r = RECIPES.find(r => r.id === id); startRecipe(r);
        if (prep) Object.assign(game.dish, newDish(JSON.parse(JSON.stringify(prep))));
        if (i > 0) runStep(i); if (i < 0) finish(); }, [id, i, prep]);
      if (then && then.startsWith('drag=')) { // glisse le 1er objet nommé du meuble sur le plat (œuf posé sur le bord…)
        await p.waitForTimeout(900);
        const [f, t] = await p.evaluate(n => [document.querySelector(`#pantry [data-name="${n}"]`), document.querySelector('#stage > .dish')]
          .map(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), then.slice(5));
        await p.mouse.move(...f); await p.mouse.down(); await p.mouse.move(...t, { steps: 12 }); await p.mouse.up();
      } else if (then) { await p.waitForTimeout(700); await p.evaluate(t => { const [sel, c] = t.split(':'); document.querySelector('#stage ' + sel).classList.add(c); }, then); }
      await p.waitForTimeout(1600);
      await p.screenshot({ path: path.join(OUT, `${TAG}${tag}-${name}.png`) });
    }
    await p.close();
  }
  await b.close(); server.close(); console.log('captures :', OUT);
})().catch(e => { console.error(e); process.exit(1); });
