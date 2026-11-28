// Proportions des aliments : node tools/proportions.js [--write]
// Mesure dans Chrome l'emprise de chaque dessin listé dans ITEM_REAL (art.js) : la plus grande dimension de
// son contenu, en fraction du cadre 0..100. Un dessin qui ne remplit que le centre de son cadre (deux petits
// cubes de beurre) doit être agrandi d'autant pour paraître à sa taille réelle. Compare à ITEM_FOOT (art.js) ;
// --write réécrit ITEM_FOOT. À relancer après avoir modifié ou ajouté un dessin d'aliment.
// Dernière ligne : VERDICT: OK | FAIL
const path = require('path'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { console.error('playwright-core manquant'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..'), ART = path.join(ROOT, 'art.js');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
(async () => {
  const src = fs.readFileSync(ART, 'utf8');
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const p = await b.newPage();
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: src });
  const foot = await p.evaluate(() => {
    const out = {};
    for (const k of Object.keys(ITEM_REAL)) {
      const d = document.createElement('div'); d.innerHTML = svgWrap(ART[k]()); document.body.appendChild(d);
      const svg = d.firstChild; svg.setAttribute('width', 100); svg.setAttribute('height', 100);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); while (svg.firstChild) g.appendChild(svg.firstChild); svg.appendChild(g);
      const bb = g.getBBox(); out[k] = +(Math.max(bb.width, bb.height) / 100).toFixed(2); d.remove();
    }
    return out;
  });
  await b.close();
  const cur = (src.match(/const ITEM_FOOT = \{([\s\S]*?)\};/) || [])[1] || '';
  const known = Object.fromEntries([...cur.matchAll(/'?([a-z-]+)'?: ([.\d]+)/g)].map(m => [m[1], +m[2]]));
  const off = Object.keys(foot).filter(k => Math.abs((known[k] || 0) - foot[k]) > .02);
  if (process.argv.includes('--write')) {
    const body = Object.entries(foot).map(([k, v]) => `'${k}': ${v}`).join(', ').replace(/(.{1,110})(, |$)/g, '\n  $1,').replace(/,,/g, ',');
    fs.writeFileSync(ART, src.replace(/const ITEM_FOOT = \{[\s\S]*?\};/, `const ITEM_FOOT = {${body}\n};`));
    console.log(`ITEM_FOOT réécrit (${Object.keys(foot).length} dessins)`);
    console.log('VERDICT: OK'); return;
  }
  off.forEach(k => console.log(`✗ ${k} : emprise mesurée ${foot[k]}, ITEM_FOOT dit ${known[k] ?? '(absent)'}`));
  console.log(`${Object.keys(foot).length} dessins mesurés, ${off.length} à mettre à jour (node tools/proportions.js --write)`);
  console.log('VERDICT: ' + (off.length ? 'FAIL' : 'OK'));
  process.exit(off.length ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });
