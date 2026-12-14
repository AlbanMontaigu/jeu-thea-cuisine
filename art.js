/* =====================================================================
   Dessins des ingrédients, des plats et des outils (SVG, style livre d'enfant :
   gros contour brun, couleurs douces). Tout est dessiné dans un carré 0..100.
   ===================================================================== */
const OL = '#5b3a29';
const S = (w = 3) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const svgWrap = (inner, cls = '') => `<svg class="${cls}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

/* -- petits outils -- */
function rng(seed) { let a = seed * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function lerpColor(a, b, t) {
  const A = hex2rgb(a), B = hex2rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join('');
}
const shade = (c, k) => lerpColor(c, k < 0 ? '#000000' : '#ffffff', Math.abs(k));
/* contour "pâte à modeler" : cercle légèrement bosselé */
function blob(cx, cy, r, wob = 0.08, n = 9, seed = 1) {
  const R = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, rr = r * (1 + (R() * 2 - 1) * wob);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let d = `M${mid(pts[n - 1], pts[0]).map(v => v.toFixed(1)).join(' ')}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i], m = mid(p, pts[(i + 1) % n]);
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return d + 'Z';
}
function dots(seed, n, r0, r1, color, size, op = 1) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = r0 + R() * (r1 - r0);
    s += `<ellipse cx="${(50 + Math.cos(a) * d).toFixed(1)}" cy="${(50 + Math.sin(a) * d).toFixed(1)}" rx="${size}" ry="${(size * 0.7).toFixed(1)}" fill="${color}" opacity="${op}" transform="rotate(${(R() * 180).toFixed(0)} ${(50 + Math.cos(a) * d).toFixed(1)} ${(50 + Math.sin(a) * d).toFixed(1)})"/>`;
  }
  return s;
}
function cube(x, y, s, top, left, right) {
  return `<path d="M${x} ${y} l${s} ${-s * .45} l${s} ${s * .45} l${-s} ${s * .45}Z" fill="${top}" ${S(2.5)}/>` +
    `<path d="M${x} ${y} l${s} ${s * .45} v${s * .9} l${-s} ${-s * .45}Z" fill="${left}" ${S(2.5)}/>` +
    `<path d="M${x + s} ${y + s * .45} l${s} ${-s * .45} v${s * .9} l${-s} ${s * .45}Z" fill="${right}" ${S(2.5)}/>`;
}
/* petite flaque de liquide épais (miel, chocolat fondu) : plate (attribut opacity = pas de relief bombé, cf. RELIEF),
   bord irrégulier d'un ton plus foncé, reflet en trait, une ou deux éclaboussures. op < 1 : on voit le plat à travers (miel). */
function liquidSpot(color, seed, op = 1) {
  const rim = shade(color, -.35), f = `fill="${color}" fill-opacity="${op}" stroke="${rim}" stroke-width="1.6" stroke-linejoin="round"`;
  return `<g transform="translate(50 54) scale(1 .78) translate(-50 -54)">` +
    `<path d="${blob(48, 54, 27, .2, 11, seed)}" ${f}/>` +
    `<path d="${blob(81, 30, 6.5, .25, 7, seed + 1)}" ${f}/>` +
    `<path d="${blob(22, 80, 4.5, .25, 6, seed + 2)}" ${f}/></g>` +
    `<path d="M33 46 Q40 39 50 40" stroke="#fff" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".6"/>` +
    `<circle cx="57" cy="41" r="1.5" fill="#fff" opacity=".5"/>`;
}
const STRAW = 'M50 90 Q18 72 19 44 Q20 27 36 28 Q44 28 50 34 Q56 28 64 28 Q80 27 81 44 Q82 72 50 90Z';
const APPLE = 'M50 30 Q34 18 22 32 Q10 50 22 72 Q34 92 50 85 Q66 92 78 72 Q90 50 78 32 Q66 18 50 30Z';

/* ================= INGRÉDIENTS ================= */
const ART = {
  flour: () =>
    `<path d="M24 34 L76 34 L82 90 Q50 97 18 90 Z" fill="#efdcb5" ${S()}/>` +
    `<path d="M24 34 Q28 21 36 29 Q42 17 50 27 Q58 17 64 29 Q72 21 76 34 Z" fill="#fff" ${S()}/>` +
    `<rect x="33" y="48" width="34" height="30" rx="7" fill="#fff8e6" ${S(2)}/>` +
    `<path d="M50 74 V53" stroke="#c98d2b" stroke-width="3" stroke-linecap="round"/>` +
    [56, 62, 68].map(y => `<ellipse cx="45" cy="${y}" rx="2.6" ry="4.5" fill="#e0a640" transform="rotate(-35 45 ${y})"/><ellipse cx="55" cy="${y}" rx="2.6" ry="4.5" fill="#e0a640" transform="rotate(35 55 ${y})"/>`).join(''),

  egg: () =>
    `<ellipse cx="50" cy="54" rx="27" ry="34" fill="#f6e2c6" ${S()}/>` +
    `<ellipse cx="40" cy="40" rx="7" ry="11" fill="#fff" opacity=".85"/>` +
    `<circle cx="62" cy="70" r="2" fill="#d9b48c"/><circle cx="56" cy="78" r="1.5" fill="#d9b48c"/>`,

  /* œuf cru dans le bol, vu un peu de biais : blanc transparent et brillant (pas un œuf au plat), jaune bombé */
  'egg-cracked': () =>
    `<path d="M10 58 C8 40 30 30 50 31 C74 30 94 40 91 58 C89 74 70 80 50 79 C28 80 12 74 10 58 Z" fill="#ffffff" opacity=".42"/>` +
    `<path d="M20 60 C20 48 36 42 52 42 C68 42 82 48 80 60 C78 70 64 73 50 73 C34 73 20 70 20 60 Z" fill="#ffffff" opacity=".3"/>` +
    `<path d="M10 58 C8 40 30 30 50 31 C74 30 94 40 91 58 C89 74 70 80 50 79 C28 80 12 74 10 58 Z" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".95"/>` +
    `<path d="M18 50 C24 40 36 36 46 36" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".95"/>` +
    `<ellipse cx="53" cy="60" rx="19" ry="8" fill="#c9861c" opacity=".25"/>` +
    `<circle cx="52" cy="50" r="19" fill="#ffb31a" stroke="#e08a00" stroke-width="2.5"/>` +
    `<ellipse cx="45" cy="42" rx="6" ry="3.8" fill="#fff" opacity=".9" transform="rotate(-25 45 42)"/>` +
    `<circle cx="59" cy="46" r="1.6" fill="#fff" opacity=".8"/>`,

  milk: () =>
    `<path d="M38 18 H62 V28 Q74 36 74 48 V86 Q74 93 67 93 H33 Q26 93 26 86 V48 Q26 36 38 28 Z" fill="#fff" ${S()}/>` +
    `<rect x="35" y="7" width="30" height="13" rx="4" fill="#4fa3e0" ${S()}/>` +
    `<path d="M26 54 H74 V78 H26 Z" fill="#8cc8f2" ${S(2)}/>` +
    `<path d="M50 58 Q42 68 50 73 Q58 68 50 58Z" fill="#fff"/>` +
    `<rect x="31" y="40" width="5" height="12" rx="2.5" fill="#e3f1ff"/>`,

  butter: () =>
    `<path d="M14 56 L50 42 L86 56 L50 70 Z" fill="#fff3a6" ${S()}/>` +
    `<path d="M14 56 L50 70 V84 L14 70 Z" fill="#ffe066" ${S()}/>` +
    `<path d="M50 70 L86 56 V70 L50 84 Z" fill="#f2c935" ${S()}/>` +
    `<path d="M14 64 L50 78 L86 64 V70 L50 84 L14 70Z" fill="#e4ebf2" ${S(2)}/>`,
  'butter-cube': () => cube(22, 40, 16, '#fff3a6', '#ffe066', '#f2c935') + cube(48, 54, 14, '#fff3a6', '#ffe066', '#f2c935'),

  chocolate: () =>
    `<rect x="20" y="14" width="60" height="72" rx="6" fill="#6b3b22" ${S()}/>` +
    `<path d="M40 14 V52 M60 14 V52 M20 33 H80" stroke="#43200f" stroke-width="2.5"/>` +
    `<rect x="24" y="18" width="12" height="11" rx="2" fill="#8a5232"/><rect x="44" y="18" width="12" height="11" rx="2" fill="#8a5232"/><rect x="64" y="18" width="12" height="11" rx="2" fill="#8a5232"/>` +
    `<path d="M18 52 H82 V86 Q82 92 76 92 H24 Q18 92 18 86 Z" fill="#e8505b" ${S()}/>` +
    `<rect x="32" y="63" width="36" height="16" rx="8" fill="#ffd23f" ${S(2)}/>`,
  'choc-piece': () =>
    `<path d="${blob(50, 52, 30, .15, 8, 7)}" fill="#5a2f19" ${S(2)}/>` +
    `<rect x="26" y="26" width="18" height="16" rx="3" fill="#6b3b22" ${S(2)} transform="rotate(-15 35 34)"/>` +
    `<rect x="56" y="54" width="18" height="16" rx="3" fill="#6b3b22" ${S(2)} transform="rotate(20 65 62)"/>` +
    `<ellipse cx="44" cy="58" rx="8" ry="4" fill="#8a5232" opacity=".8"/>`,

  'sauce-jar': () =>
    `<rect x="30" y="12" width="40" height="15" rx="4" fill="#3d9a4a" ${S()}/>` +
    `<path d="M28 27 H72 Q80 35 80 50 V84 Q80 92 72 92 H28 Q20 92 20 84 V50 Q20 35 28 27Z" fill="#d83a24" ${S()}/>` +
    `<rect x="28" y="48" width="44" height="28" rx="7" fill="#fff6e8" ${S(2)}/>` +
    `<circle cx="50" cy="63" r="9" fill="#e64a2e" ${S(2)}/><path d="M45 55 L50 58 L55 55" stroke="#3d9a4a" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<rect x="24" y="38" width="5" height="34" rx="2.5" fill="#fff" opacity=".4"/>`,

  cheese: () =>
    `<path d="M10 70 L80 34 L90 44 L90 70 Z" fill="#ffd84d" ${S()}/>` +
    `<path d="M10 70 H90 V84 H10 Z" fill="#f4bf2a" ${S()}/>` +
    `<ellipse cx="62" cy="56" rx="6" ry="4" fill="#efb41b"/><ellipse cx="78" cy="50" rx="4" ry="3" fill="#efb41b"/><ellipse cx="40" cy="64" rx="4" ry="2.5" fill="#efb41b"/>` +
    `<circle cx="30" cy="77" r="3.5" fill="#dca21a"/><circle cx="70" cy="78" r="3" fill="#dca21a"/>`,
  'cheese-shred': () => {
    const R = rng(11); let s = '';
    for (let i = 0; i < 7; i++) {
      const x = 22 + R() * 50, y = 22 + R() * 50, a = R() * Math.PI, l = 14 + R() * 8;
      const d = `M${x} ${y} q${Math.cos(a) * l / 2} ${Math.sin(a) * l / 2 - 4} ${Math.cos(a) * l} ${Math.sin(a) * l}`;
      s += `<path d="${d}" stroke="#c99a1a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffe066" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  },
  'cheese-melted': () =>
    `<path d="${blob(50, 50, 38, .22, 11, 5)}" fill="#ffe48a" stroke="#f0b52a" stroke-width="2.5"/>` +
    `<path d="${blob(46, 46, 20, .25, 8, 6)}" fill="#fff3bf"/>` +
    `<circle cx="62" cy="60" r="4" fill="#e09a2a" opacity=".7"/><circle cx="36" cy="58" r="3" fill="#e09a2a" opacity=".6"/>`,

  mushroom: () =>
    `<path d="M38 52 L35 86 Q50 93 65 86 L62 52 Z" fill="#f6ead7" ${S()}/>` +
    `<path d="M12 56 Q12 16 50 16 Q88 16 88 56 Q50 64 12 56Z" fill="#c4875a" ${S()}/>` +
    `<ellipse cx="36" cy="34" rx="7" ry="5" fill="#e2b58f"/><ellipse cx="62" cy="28" rx="5" ry="3.5" fill="#e2b58f"/><ellipse cx="68" cy="44" rx="4" ry="3" fill="#e2b58f"/>`,
  'mushroom-slice': () =>
    `<path d="M16 50 Q16 20 50 20 Q84 20 84 50 Q84 57 64 57 L62 82 Q50 87 38 82 L36 57 Q16 57 16 50Z" fill="#f4e4cc" stroke="#9c6b43" stroke-width="4" stroke-linejoin="round"/>` +
    `<path d="M24 48 Q26 28 50 27 Q74 28 76 48" fill="none" stroke="#d9bb98" stroke-width="3" stroke-linecap="round"/>`,

  olive: () =>
    `<ellipse cx="50" cy="52" rx="25" ry="31" fill="#2f2a2e" ${S()}/>` +
    `<ellipse cx="41" cy="40" rx="6" ry="10" fill="#fff" opacity=".45"/>`,
  'olive-ring': () =>
    `<circle cx="50" cy="50" r="27" fill="none" stroke="${OL}" stroke-width="20"/>` +
    `<circle cx="50" cy="50" r="27" fill="none" stroke="#2f2a2e" stroke-width="15"/>` +
    `<path d="M33 38 Q40 28 52 27" stroke="#6d6470" stroke-width="4" fill="none" stroke-linecap="round"/>`,

  banana: () =>
    `<path d="M15 32 Q20 78 62 82 Q83 82 89 70 Q80 66 66 67 Q36 62 27 28 Z" fill="#ffd93b" ${S()}/>` +
    `<path d="M15 32 L27 28 L25 20 L14 23 Z" fill="#7a5a2c" ${S(2)}/>` +
    `<path d="M29 44 Q40 66 72 73" stroke="#e6b422" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="87" cy="70" r="2.5" fill="#7a5a2c"/>`,
  'banana-half': () =>
    `<path d="M24 34 Q30 68 66 74 L68 54 Q44 50 40 30 Z" fill="#ffd93b" ${S()}/>` +
    `<ellipse cx="32" cy="32" rx="8" ry="5" fill="#fff3c4" ${S(2)} transform="rotate(-15 32 32)"/>` +
    `<ellipse cx="67" cy="64" rx="5" ry="10" fill="#fff3c4" ${S(2)} transform="rotate(10 67 64)"/>`,
  'banana-slice': () =>
    `<circle cx="50" cy="50" r="30" fill="#fff3c4" stroke="#e8c23a" stroke-width="7"/>` +
    `<circle cx="50" cy="50" r="34" fill="none" ${S(2.5)}/>` +
    `<circle cx="50" cy="44" r="2.5" fill="#c9a24a"/><circle cx="44" cy="54" r="2.5" fill="#c9a24a"/><circle cx="56" cy="54" r="2.5" fill="#c9a24a"/>`,

  strawberry: () =>
    `<path d="${STRAW}" fill="#ee3b4a" ${S()}/>` +
    `<path d="M33 31 L40 17 L50 27 L60 17 L67 31 Q50 39 33 31Z" fill="#4caf50" ${S(2.5)}/>` +
    [[38, 48], [52, 46], [64, 52], [44, 62], [58, 64], [50, 76], [34, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="3" fill="#ffe07a"/>`).join('') +
    `<ellipse cx="32" cy="42" rx="4" ry="7" fill="#fff" opacity=".35"/>`,
  'strawberry-half': () =>
    `<path d="${STRAW}" fill="#e8323f" ${S()}/>` +
    `<g transform="translate(50 56) scale(.78) translate(-50 -56)"><path d="${STRAW}" fill="#ff8f9b"/></g>` +
    `<g transform="translate(50 58) scale(.42) translate(-50 -58)"><path d="${STRAW}" fill="#ffe1e5"/></g>` +
    `<path d="M40 31 L45 22 L50 29 L55 22 L60 31 Q50 35 40 31Z" fill="#4caf50" ${S(2)}/>`,

  apple: () =>
    `<path d="${APPLE}" fill="#e53935" ${S()}/>` +
    `<path d="M50 30 Q50 18 56 11" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
    `<path d="M55 19 Q66 7 77 15 Q66 25 55 19Z" fill="#5cb85c" ${S(2.5)}/>` +
    `<ellipse cx="32" cy="46" rx="6" ry="11" fill="#fff" opacity=".4"/>`,
  'apple-half': () =>
    `<path d="${APPLE}" fill="#e53935" ${S()}/>` +
    `<g transform="translate(50 56) scale(.86) translate(-50 -56)"><path d="${APPLE}" fill="#fff3d6"/></g>` +
    `<path d="M50 40 Q60 56 50 72 Q40 56 50 40Z" fill="#f3dca2"/>` +
    `<ellipse cx="46" cy="56" rx="2.5" ry="4.5" fill="${OL}"/><ellipse cx="54" cy="56" rx="2.5" ry="4.5" fill="${OL}"/>`,
  'apple-quarter': () =>
    `<path d="M16 76 Q10 34 54 18 L66 74 Z" fill="#fff3d6" ${S(2.5)}/>` +
    `<path d="M16 76 Q10 34 54 18" fill="none" stroke="#e53935" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M16 76 Q10 34 54 18 L66 74 Z" fill="none" ${S(2.5)}/>` +
    `<path d="M58 30 Q50 52 62 70" stroke="#f3dca2" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="55" cy="52" rx="2.5" ry="4.5" fill="${OL}" transform="rotate(-15 55 52)"/>`,

  'orange-half': () =>
    `<circle cx="50" cy="50" r="38" fill="#ff9f1c" ${S()}/>` +
    `<circle cx="50" cy="50" r="31" fill="#ffd28a"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="M50 50 L${(50 + Math.cos(a) * 29).toFixed(1)} ${(50 + Math.sin(a) * 29).toFixed(1)}" stroke="#ffb347" stroke-width="3"/>`; }).join('') +
    `<circle cx="50" cy="50" r="4" fill="#fff1d6"/>`,

  /* ---- décorations ---- */
  'choc-drops': () => [[34, 38], [62, 34], [46, 62], [70, 64], [28, 66]].map(([x, y]) =>
    `<path d="M${x} ${y - 10} Q${x + 9} ${y + 4} ${x} ${y + 7} Q${x - 9} ${y + 4} ${x} ${y - 10}Z" fill="#5a2f19" ${S(2)}/><ellipse cx="${x - 2}" cy="${y}" rx="1.6" ry="3" fill="#a06a45"/>`).join(''),
  honey: () =>
    `<rect x="24" y="28" width="52" height="13" rx="6" fill="#d98a0b" ${S()}/>` +
    `<path d="M27 41 Q18 62 28 84 Q50 95 72 84 Q82 62 73 41 Z" fill="#f2a51c" ${S()}/>` +
    `<path d="M30 41 Q32 54 37 48 Q40 58 45 46 Q50 56 55 45 Q60 53 64 44 Q68 50 70 41Z" fill="#ffcc3d"/>` +
    `<rect x="36" y="58" width="28" height="18" rx="5" fill="#fff6e0" ${S(2)}/>` +
    `<path d="M62 30 L82 8" stroke="#c98a4c" stroke-width="5" stroke-linecap="round"/>`,
  /* miel et chocolat fondu : une petite flaque brillante et une ou deux éclaboussures (pas des filets, pas des gouttes) */
  'honey-spot': () => liquidSpot('#f0a020', 21, .82),
  cherry: () =>
    `<path d="M36 62 Q40 30 58 14 M64 66 Q62 36 58 14" stroke="#5d8a2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
    `<path d="M58 14 Q72 6 80 16 Q68 22 58 14Z" fill="#5cb85c" ${S(2)}/>` +
    `<circle cx="34" cy="70" r="16" fill="#d81b3c" ${S()}/><circle cx="66" cy="72" r="16" fill="#c2142f" ${S()}/>` +
    `<ellipse cx="28" cy="64" rx="4" ry="6" fill="#fff" opacity=".5"/><ellipse cx="60" cy="66" rx="4" ry="6" fill="#fff" opacity=".5"/>`,
  candle: () =>
    `<rect x="40" y="34" width="20" height="58" rx="5" fill="#fff" ${S()}/>` +
    `<path d="M41 44 L59 36 M41 58 L59 50 M41 72 L59 64 M41 86 L59 78" stroke="#ff8fb1" stroke-width="5"/>` +
    `<rect x="40" y="34" width="20" height="58" rx="5" fill="none" ${S()}/>` +
    `<path d="M50 34 V27" stroke="${OL}" stroke-width="2.5"/>` +
    `<path d="M50 5 Q62 18 50 28 Q38 18 50 5Z" fill="#ffb300" ${S(2)}/><path d="M50 13 Q55 20 50 25 Q45 20 50 13Z" fill="#fff59d"/>`,
  sprinkles: () => {
    const R = rng(21), cols = ['#ff5c93', '#ffd23f', '#2ec4b6', '#8e6bff', '#6ad35a', '#4fb8ee', '#ff9f1c'];
    let s = '';
    for (let i = 0; i < 14; i++) {
      const x = 18 + R() * 64, y = 18 + R() * 64, a = R() * 180;
      s += `<rect x="${x - 7}" y="${y - 2.5}" width="14" height="5" rx="2.5" fill="${cols[i % cols.length]}" stroke="${OL}" stroke-width="1" transform="rotate(${a} ${x} ${y})"/>`;
    }
    return s;
  },
  blueberry: () => [[36, 40, 17], [64, 44, 15], [48, 68, 16]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a5fc1" ${S(2.5)}/><ellipse cx="${x - r * .35}" cy="${y - r * .35}" rx="${r * .25}" ry="${r * .35}" fill="#fff" opacity=".35"/>` +
    `<path d="M${x - 4} ${y - r + 3} l4 4 l4 -4" stroke="#2c3a80" stroke-width="2" fill="none"/>`).join(''),
  grape: () =>
    `<path d="M50 12 V26 M50 16 Q60 8 70 14" stroke="#5d8a2e" stroke-width="3.5" fill="none" stroke-linecap="round"/>` +
    [[38, 34], [62, 34], [50, 42], [32, 54], [56, 58], [44, 72], [66, 52]].map(([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="12" fill="#8e44ad" ${S(2.5)}/><ellipse cx="${x - 4}" cy="${y - 4}" rx="3" ry="4" fill="#fff" opacity=".35"/>`).join(''),
  mint: () =>
    `<path d="M50 90 Q14 62 28 24 Q50 8 72 24 Q86 62 50 90Z" fill="#43a047" ${S()}/>` +
    `<path d="M50 86 V22 M50 40 L36 32 M50 40 L64 32 M50 56 L34 48 M50 56 L66 48 M50 72 L38 66 M50 72 L62 66" stroke="#2e7d32" stroke-width="2.5" stroke-linecap="round"/>`,
  crumbs: () => dots(31, 9, 6, 30, '#c98a3a', 3.5) + dots(32, 6, 10, 32, '#8a5232', 2.5),

  /* ---- outils ---- */
  spoon: () =>
    `<rect x="45" y="40" width="10" height="56" rx="5" fill="#d9a066" ${S()}/>` +
    `<ellipse cx="50" cy="24" rx="17" ry="21" fill="#d9a066" ${S()}/><ellipse cx="50" cy="24" rx="10" ry="13" fill="#c48348"/>`,
  knife: () =>
    `<path d="M34 8 Q66 8 62 56 L40 56 Z" fill="#e3e9f0" ${S()}/><path d="M40 16 Q50 14 54 22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    `<rect x="37" y="54" width="28" height="40" rx="11" fill="#ff8fb1" ${S()}/><circle cx="51" cy="74" r="4" fill="#fff" opacity=".7"/>`,

  /* ---- pictos (cartes d'instruction) ---- */
  'bowl-icon': () => `<path d="M10 42 H90 Q88 86 50 88 Q12 86 10 42Z" fill="#ff8fb1" ${S()}/><ellipse cx="50" cy="42" rx="40" ry="9" fill="#ffd1e0" ${S()}/>`,
  'pan-icon': () => `<path d="M60 52 L94 44" stroke="#e8505b" stroke-width="9" stroke-linecap="round"/><ellipse cx="38" cy="56" rx="32" ry="18" fill="#4b4b55" ${S()}/><ellipse cx="38" cy="53" rx="25" ry="12" fill="#6a6a76"/>`,
  'mold-icon': () => `<path d="M14 40 V66 Q50 84 86 66 V40" fill="#b9c4cf" ${S()}/><ellipse cx="50" cy="40" rx="36" ry="12" fill="#e9eef3" ${S()}/>`,
  'plate-icon': () => `<ellipse cx="50" cy="58" rx="42" ry="20" fill="#fff" ${S()}/><ellipse cx="50" cy="56" rx="28" ry="11" fill="#eaf6ff"/>`,
  'oven-icon': () => `<rect x="12" y="10" width="76" height="82" rx="12" fill="#ff7fa8" ${S()}/><rect x="22" y="34" width="56" height="48" rx="7" fill="#ffb347" ${S()}/>` +
    `<circle cx="32" cy="22" r="5" fill="#fff" ${S(2)}/><circle cx="50" cy="22" r="5" fill="#fff" ${S(2)}/><circle cx="68" cy="22" r="5" fill="#fff" ${S(2)}/>`,
  'stove-icon': () => `<rect x="8" y="30" width="84" height="56" rx="10" fill="#7ed4ff" ${S()}/><ellipse cx="50" cy="56" rx="26" ry="14" fill="#3a3a40" ${S()}/>` +
    `<path d="M34 62 Q36 50 40 58 Q44 46 50 58 Q56 46 60 58 Q64 50 66 62Z" fill="#ff7b00"/>`,
  'knob-icon': () => `<circle cx="50" cy="50" r="34" fill="#fff" ${S(4)}/><rect x="45" y="20" width="10" height="34" rx="5" fill="#2f94c9" ${S(2)}/>`,
  flame: () => `<path d="M50 8 Q78 40 70 66 Q64 90 50 90 Q36 90 30 66 Q24 44 40 30 Q42 46 50 48 Q46 28 50 8Z" fill="#ff7b00" ${S()}/><path d="M50 52 Q62 64 58 78 Q50 86 42 78 Q40 66 50 52Z" fill="#ffd23f"/>`,
  arrow: () => `<path d="M10 50 H70" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M58 30 L84 50 L58 70" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  turn: () => `<path d="M80 50 A30 30 0 1 1 64 23" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M52 12 L70 22 L58 38" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  flip: () => `<path d="M24 64 Q50 4 76 64" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M64 56 L77 66 L84 50" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  check: () => `<circle cx="50" cy="50" r="42" fill="#6ad35a" ${S()}/><path d="M30 52 L44 66 L72 36" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  tap: () => `<circle cx="50" cy="50" r="40" fill="none" stroke="#ffd23f" stroke-width="6" stroke-dasharray="10 8"/><circle cx="50" cy="50" r="16" fill="#ffd23f" ${S(3)}/>`,
  clock: () => `<circle cx="50" cy="54" r="38" fill="#fff" ${S(4)}/><path d="M50 54 V30 M50 54 L66 62" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><rect x="42" y="6" width="16" height="10" rx="3" fill="#ff9f1c" ${S(2)}/>`,

  /* ---- le guide : petit ours cuisinier ---- */
  bear: () =>
    `<circle cx="26" cy="44" r="12" fill="#a86b4a" ${S()}/><circle cx="74" cy="44" r="12" fill="#a86b4a" ${S()}/>` +
    `<circle cx="26" cy="44" r="6" fill="#e6b08f"/><circle cx="74" cy="44" r="6" fill="#e6b08f"/>` +
    `<circle cx="50" cy="64" r="32" fill="#b77a55" ${S()}/>` +
    `<ellipse cx="50" cy="75" rx="14" ry="10" fill="#f3d6b8" ${S(2.5)}/>` +
    `<ellipse cx="50" cy="70" rx="5" ry="3.5" fill="${OL}"/><path d="M44 77 Q50 83 56 77" stroke="${OL}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
    `<circle cx="38" cy="58" r="4" fill="${OL}"/><circle cx="62" cy="58" r="4" fill="${OL}"/><circle cx="39.5" cy="56.5" r="1.4" fill="#fff"/><circle cx="63.5" cy="56.5" r="1.4" fill="#fff"/>` +
    `<circle cx="30" cy="70" r="5" fill="#ff8fb1" opacity=".55"/><circle cx="70" cy="70" r="5" fill="#ff8fb1" opacity=".55"/>` +
    `<path d="M30 36 Q22 22 32 14 Q36 2 50 6 Q64 2 68 14 Q78 22 70 36 Z" fill="#fff" ${S()}/>` +
    `<rect x="30" y="30" width="40" height="11" rx="3" fill="#fff" ${S()}/>`,
};

/* ================= CONTENU DES PLATS (fond) =================
   base = { kind, color, t }  (t = mélange ou cuisson, de 0 à 1) */
const FILL = {
  /* dans le bol vu de profil (contenu écrasé à .42) : un petit tas de farine blanche, poudreux, dessiné étiré en hauteur
     pour qu'il garde sa bosse une fois écrasé (Alban, 14/12/2026 : la galette grise était illisible) ; ailleurs, vue du dessus */
  flour: (b, type) => type === 'bowl'
    ? `<path d="M5 54 C16 34 30 -26 50 -30 C70 -26 84 34 95 54 A45 45 0 0 1 5 54 Z" fill="#fffdf8" stroke="#e4d8c2" stroke-width="2.5"/>` +
      `<path d="M50 -30 C70 -26 84 34 95 54 A45 45 0 0 1 58 98 C70 60 66 10 50 -30 Z" fill="#d8c9ad" opacity=".35"/>` +
      `<path d="M44 -18 C36 0 28 30 24 50" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>` +
      dots(43, 14, 4, 40, '#e2d4ba', 1.8, .9) + dots(44, 10, 4, 36, '#ffffff', 2.4, .9)
    : `<path d="${blob(50, 50, 47, .07, 10, 1)}" fill="#ece2d0"/>` +
    `<path d="${blob(47, 46, 36, .09, 8, 3)}" fill="#f7f1e6"/>` +
    `<path d="${blob(43, 41, 21, .12, 7, 5)}" fill="#fffdf8"/>` + dots(41, 10, 10, 44, '#e2d5bd', 1.6),
  liquid: ({ color }) =>
    `<circle cx="50" cy="50" r="48" fill="${color}"/>` +
    `<circle cx="50" cy="50" r="46.5" fill="none" stroke="${shade(color, -.07)}" stroke-width="2"/>` +
    `<ellipse cx="36" cy="30" rx="16" ry="6" fill="#fff" opacity=".45" transform="rotate(-25 36 30)"/>`,
  batter: ({ color, t = 1 }) =>
    FILL.liquid({ color }) +
    `<path d="M50 50 m-30 0 a30 30 0 1 1 30 30 a20 20 0 1 1 -20 -20 a10 10 0 1 1 10 10" fill="none" stroke="${shade(color, .25)}" stroke-width="3.5" stroke-linecap="round" opacity="${.3 + .4 * t}"/>`,
  juice: () => FILL.liquid({ color: '#ffbe5c' }) + dots(51, 8, 8, 40, '#ffe1a8', 2.2, .8),
  crepe: ({ t = 0 }) => {
    const c = lerpColor('#f7e9bf', '#e6a74c', t);
    return `<path d="${blob(50, 50, 47, .04, 12, 8)}" fill="${c}" stroke="${lerpColor('#ead39a', '#b87a30', t)}" stroke-width="3"/>` +
      dots(61, 10, 4, 40, '#a85a1b', 2.4, (.05 + .5 * t).toFixed(2)) + dots(62, 7, 8, 40, '#c77a2c', 4.5, (.3 * t).toFixed(2)) +
      `<ellipse cx="36" cy="30" rx="14" ry="5" fill="#fff" opacity="${(.4 * (1 - t)).toFixed(2)}" transform="rotate(-25 36 30)"/>`;
  },
  cake: ({ t = 0 }) =>
    `<circle cx="50" cy="50" r="48" fill="${lerpColor('#6e3b20', '#4b2714', t)}"/>` +
    `<circle cx="50" cy="48" r="${40 + 4 * t}" fill="${lerpColor('#80482a', '#6a3a1f', t)}"/>` +
    `<ellipse cx="36" cy="30" rx="16" ry="6" fill="#fff" opacity="${(.4 * (1 - t)).toFixed(2)}" transform="rotate(-25 36 30)"/>` +
    `<path d="M14 40 L28 46 L36 40 L48 50 L58 45 L70 54 L86 52" fill="none" stroke="#2e170a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${t.toFixed(2)}"/>` +
    dots(71, 14, 6, 40, '#8c5534', 2.5, (.7 * t).toFixed(2)),
  dough: ({ t = 0 }) =>
    `<circle cx="50" cy="50" r="48" fill="${lerpColor('#ebc684', '#cf842f', t)}"/>` +
    `<circle cx="50" cy="50" r="40" fill="${lerpColor('#f6e0b0', '#f2c77f', t)}"/>` +
    dots(81, 14, 42, 47, '#9c561a', 3, (.75 * t).toFixed(2)) + dots(82, 10, 6, 36, '#e2c48e', 3, .5),
  sauce: ({ t = 0 }) =>
    `<path d="${blob(50, 50, 47, .06, 11, 9)}" fill="${lerpColor('#e0442a', '#b5301b', t)}"/>` +
    dots(91, 12, 5, 40, '#ff7a5c', 2.5, .6) + dots(92, 8, 8, 40, '#4c8a3a', 1.6, .8),
};
/* ================= TAILLES =================
   Proportions des morceaux posés dans un plat ou enfilés sur une brochette.
   ITEM_REAL : taille de l'aliment par rapport à une demi-fraise (= 1), d'après la réalité, écarts un peu
   resserrés pour qu'une myrtille reste bien visible pour une enfant (un œuf cassé est bien plus grand qu'une
   cerise, une rondelle d'olive bien plus petite qu'un quart de pomme).
   ITEM_FOOT : emprise du dessin dans son cadre (mesurée, ne pas écrire à la main : node tools/proportions.js --write).
   Absent de ITEM_REAL = 1 (gâteaux, cookies, décors qui couvrent le plat : leur taille vient de la recette). */
const ITEM_REAL = {
  'egg-cracked': 1.45, candle: 1.25, 'apple-slice': 1.15, 'apple-slice-baked': 1.15, 'apple-quarter': 1.1,
  'honey-spot': .9, 'cheese-melted': 1.05, strawberry: 1, 'strawberry-half': 1, grape: 1, 'cream-swirl': 1,
  'tomato-quarter': .9, 'mushroom-slice': .9, 'sugar-pile': .9, cherry: .85, 'carrot-shred': .85,
  'banana-slice': .8, 'cheese-shred': .8, 'butter-cube': .75, 'choc-piece': .75, mint: .75, parsley: .75,
  'carrot-round': .7, 'grape-one': .65, blueberry: .65, 'potato-cube': .65, 'choc-drops': .6, 'choc-spot': .9, crouton: .6,
  raisin: .55, 'olive-ring': .55, 'blueberry-one': .5,
  'apple-cube': .6, 'apple-soft': .6, 'apple-skin': .9, 'ice-vanilla': 1.45, 'ice-strawberry': 1.45, 'ice-chocolate': 1.45,
};
const ITEM_FOOT = {
  'egg-cracked': 0.81, 'candle': 0.87, 'apple-slice': 0.76, 'apple-slice-baked': 0.76, 'apple-quarter': 0.58,
  'honey-spot': 0.68, 'cheese-melted': 0.75, 'strawberry': 0.73, 'strawberry-half': 0.68, 'grape': 0.73,
  'cream-swirl': 0.68, 'tomato-quarter': 0.5, 'mushroom-slice': 0.68, 'sugar-pile': 0.66, 'cherry': 0.78,
  'carrot-shred': 0.65, 'banana-slice': 0.68, 'cheese-shred': 0.62, 'butter-cube': 0.54, 'choc-piece': 0.56,
  'mint': 0.74, 'parsley': 0.66, 'carrot-round': 0.64, 'grape-one': 0.7, 'blueberry': 0.61, 'potato-cube': 0.44,
  'choc-drops': 0.51, 'choc-spot': 0.69, 'crouton': 0.62, 'raisin': 0.52, 'olive-ring': 0.54,
  'blueberry-one': 0.6, 'apple-cube': 0.56, 'apple-soft': 0.56, 'apple-skin': 0.7, 'ice-vanilla': 0.65,
  'ice-strawberry': 0.64, 'ice-chocolate': 0.66,
};
const itemSize = name => (ITEM_REAL[name] ? ITEM_REAL[name] * ITEM_FOOT['strawberry-half'] / ITEM_FOOT[name] : 1);

/* ================= RELIEF =================
   Un peu de volume sur des dessins qui restent simples : chaque forme pleine reçoit un dégradé radial
   (lumière en haut à gauche, ombre en bas à droite) ; les remplissages des plats (FILL), un léger creux
   (bord plus sombre, comme une surface dans un récipient). Le contour brun s'adoucit un peu.
   Restent tels quels : les textures et reflets (attribut opacity), les reflets blancs sans contour,
   et les pictogrammes de la carte de l'ours (FLAT). Ids uniques par dessin : un dégradé défini dans
   un SVG caché ne s'afficherait pas dans un autre qui le référencerait. */
let reliefId = 0;
const FLAT = new Set(['arrow', 'turn', 'flip', 'swipe', 'tap', 'check', 'clock', 'knob-icon']);
const lum = c => { const [r, g, b] = hex2rgb(c); return (.2126 * r + .7152 * g + .0722 * b) / 255; };
function relief(inner, mode) {
  const grads = {}; let defs = '';
  const grad = c => {
    if (grads[c]) return grads[c];
    const id = 'rl' + (++reliefId), soft = lum(c) > .85 ? .45 : 1; // les blancs : une ombre légère, pas du gris
    defs += mode === 'fill'
      ? `<radialGradient id="${id}" cx=".5" cy=".45" r=".62"><stop offset=".5" stop-color="${shade(c, .06)}"/><stop offset="1" stop-color="${shade(c, -.2 * soft)}"/></radialGradient>`
      : `<radialGradient id="${id}" cx=".4" cy=".34" r=".74" fx=".3" fy=".24"><stop offset="0" stop-color="${shade(c, .42)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.26 * soft)}"/></radialGradient>`;
    return (grads[c] = id);
  };
  const out = inner.replace(/<(path|circle|ellipse|rect|polygon)\b([^>]*?)(\/?)>/g, (m, tag, attrs, close) => {
    if (/\bopacity=/.test(attrs)) return m;
    const outlined = /\bstroke="#/.test(attrs);
    let col = null;
    const a = attrs
      .replace(/\bfill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/, (f, c) => {
        c = c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c.toLowerCase();
        if (!outlined && lum(c) > .9) return f;
        col = c; return `fill="url(#${grad(c)})"`;
      })
      // contour de la couleur de l'objet, en plus foncé (un peu de brun pour qu'il reste bien lisible)
      .replace('stroke="' + OL + '"', () => 'stroke="' + (col ? lerpColor(shade(col, lum(col) > .85 ? -.45 : -.55), OL, .4) : OL) + '"');
    return `<${tag}${a}${close}>`;
  });
  return defs ? `<defs>${defs}</defs>${out}` : out;
}
function fillSVG(base, type) { return base ? svgWrap(relief(FILL[base.kind](base, type), 'fill')) : ''; }
/* Ingrédients peints (Gemini, détourés : art/ing/*.webp, sources dans art-src/) : la même image partout (étagère,
   carte de l'ours, barre d'étapes), l'ombre et le volume sont dans la peinture. Seulement des ingrédients de départ
   qui ne se posent jamais tels quels dans un plat (ITEM_FOOT inchangé) et qui ne changent pas d'état (pas l'œuf,
   ni la pomme qu'on épluche, ni l'orange pressée). Un ingrédient absent de PAINTED reste en SVG. */
const PAINTED = new Set(['flour', 'sugar', 'milk', 'butter', 'chocolate', 'honey', 'cream', 'cheese', 'water',
  'sauce-jar', 'compote', 'bread', 'olive', 'banana', 'tomato', 'mushroom', 'carrot', 'potato']);
/* Peints aussi, mais seulement là où on les prend (meuble, carte de l'ours, vol vers le plat, œuf sur le bord du bol) :
   dans le plat, sur la brochette ou une fois changés (œuf cassé, orange pressée), ils restent en SVG (art(name)). */
const PAINTED_SHELF = new Set(['egg', 'strawberry', 'cherry', 'apple', 'orange-half', 'blueberry', 'grape', 'mint', 'candle',
  'sprinkles', 'tub-vanilla', 'tub-strawberry', 'tub-chocolate', 'parsley', 'banana-slice', 'grape-one', 'blueberry-one']);
/* Taille dessinée dans un emplacement du meuble (1 = l'emplacement entier, ≈ une bouteille de lait) : d'après la réalité,
   une olive bien plus petite qu'un œuf, un œuf plus petit qu'une brique. L'emplacement (zone de touche) garde sa taille. */
const SHELF_K = {
  milk: 1, water: 1, bread: 1, banana: 1, carrot: 1, flour: 1, sugar: .98, 'sauce-jar': .96, compote: .96, honey: .93,
  cheese: .93, chocolate: .93, butter: .88, cream: .88, potato: .86, tomato: .84, apple: .88, 'orange-half': .84,
  'tub-vanilla': .9, 'tub-strawberry': .9, 'tub-chocolate': .9, sprinkles: .88, candle: .88, egg: .78, mushroom: .78,
  grape: .8, parsley: .8, strawberry: .74, cherry: .78, mint: .7, olive: .66, blueberry: .68, 'banana-slice': .68,
  'grape-one': .58, 'blueberry-one': .56,
};
/* Récipients et appareils peints (art/<type>.webp, vus de face un peu plongeants) : le pictogramme de la carte de l'ours
   est la MÊME peinture que le récipient à l'écran (Alban, 14/12/2026 : la carte montrait un verre rose, la scène une coupe bleue). */
const PAINTED_DISH = new Set(['bowl', 'plate', 'pan', 'mold', 'pot', 'sheet', 'coupe', 'glass', 'waffle', 'stove', 'oven']);
/* Ustensiles peints (art/tool/*.webp) : dans la scène et sur la carte */
const PAINTED_TOOL = new Set(['ice-scoop', 'whisk', 'masher', 'rolling-pin', 'piping-bag', 'peeler', 'spoon', 'knife', 'sieve', 'blender']);
function art(name, shelf) {
  const dish = name.endsWith('-icon') && name.slice(0, -5);
  if (dish && PAINTED_DISH.has(dish)) return svgWrap(`<image href="art/${dish}.webp" x="2" y="2" width="96" height="96" preserveAspectRatio="xMidYMid meet"/>`, 'art painted');
  if (PAINTED_TOOL.has(name)) return svgWrap(`<image href="art/tool/${name}.webp" x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`, 'art painted');
  if (PAINTED.has(name) || (shelf && PAINTED_SHELF.has(name))) return svgWrap(`<image href="art/ing/${name}.webp" x="5" y="5" width="90" height="90" preserveAspectRatio="xMidYMax meet"/>`, 'art painted');
  return svgWrap(FLAT.has(name) ? ART[name]() : relief(ART[name](), 'object'), 'art');
}

/* ================= DESSINS DES RECETTES "PLUS DUR" ================= */
const chip = (x, y, s = 1) => `<path d="M${x} ${y - 4 * s} Q${x + 4 * s} ${y + 2 * s} ${x} ${y + 3 * s} Q${x - 4 * s} ${y + 2 * s} ${x} ${y - 4 * s}Z" fill="#4a2512"/>`;
const CHIPS = [[36, 40], [60, 36], [48, 56], [66, 60], [34, 64], [54, 72]];
const cookie = (fill, edge, crack) =>
  `<path d="${blob(50, 50, 40, .08, 11, 41)}" fill="${fill}" stroke="${edge}" stroke-width="4"/>` +
  `<path d="M30 46 Q38 42 42 48 M58 50 Q64 44 70 48 M44 66 Q50 60 56 66" stroke="${edge}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="${crack}"/>` +
  CHIPS.map(([x, y]) => chip(x, y, 1.3)).join('');
const piece = (name, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)">${ART[name]()}</g>`;
/* motif des brochettes (la recette l'utilise aussi) */
const BROCHETTE = ['strawberry', 'banana-slice', 'grape-one'];

Object.assign(ART, {
  sugar: () =>
    `<path d="M24 30 L76 30 L80 90 Q50 96 20 90 Z" fill="#eef6ff" ${S()}/>` +
    `<path d="M24 30 L30 14 L70 14 L76 30Z" fill="#cfe5ff" ${S()}/>` +
    `<rect x="28" y="40" width="44" height="40" rx="8" fill="#4fa3e0" ${S(2)}/>` +
    cube(36, 52, 14, '#fff', '#eef3f8', '#d6e0ea'),
  'sugar-pile': () =>
    `<path d="${blob(50, 54, 34, .12, 9, 13)}" fill="#fff" stroke="#cfdbe6" stroke-width="3"/>` +
    `<path d="${blob(46, 48, 18, .15, 7, 14)}" fill="#f2f7fc"/>` + dots(15, 12, 6, 30, '#d4dfea', 2),
  'sugar-dust': () => dots(17, 26, 4, 44, '#ffffff', 2.4) + dots(18, 14, 4, 44, '#f1e6cf', 1.8),

  'dough-ball': () =>
    `<path d="${blob(50, 54, 32, .1, 9, 23)}" fill="#e2b77a" ${S()}/>` +
    `<ellipse cx="40" cy="42" rx="9" ry="6" fill="#f3d6a5"/>` + [[56, 48], [42, 64], [62, 66]].map(([x, y]) => chip(x, y, 1.4)).join(''),
  'cookie-raw': () => cookie('#efd29e', '#d2a86a', 0),
  'cookie-mid': () => cookie('#e2b26c', '#bf8642', .5),
  cookie: () => cookie('#cf8b42', '#9a5a22', 1),

  water: () =>
    `<path d="M38 8 H62 V22 Q78 30 78 50 V84 Q78 93 68 93 H32 Q22 93 22 84 V50 Q22 30 38 22 Z" fill="#eef9ff" ${S()}/>` +
    `<path d="M23 50 H77 V84 Q77 92 68 92 H32 Q23 92 23 84Z" fill="#8fd3ff"/>` +
    `<path d="M38 8 H62 V22 Q78 30 78 50 V84 Q78 93 68 93 H32 Q22 93 22 84 V50 Q22 30 38 22 Z" fill="none" ${S()}/>` +
    `<rect x="30" y="56" width="5" height="26" rx="2.5" fill="#fff" opacity=".7"/>` +
    `<path d="M56 62 Q48 72 56 78 Q64 72 56 62Z" fill="#fff" opacity=".8"/>`,

  carrot: () =>
    `<path d="M50 94 Q38 62 28 32 Q50 22 72 32 Q62 62 50 94Z" fill="#ff8c1a" ${S()}/>` +
    `<path d="M36 46 H45 M55 58 H63 M41 72 H48" stroke="#d96a00" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M50 30 Q36 8 44 4 Q50 14 50 26 Q52 6 62 6 Q62 18 53 30Z" fill="#4caf50" ${S(2.5)}/>`,
  'carrot-half': () =>
    `<path d="M50 92 Q42 72 34 46 L66 46 Q58 72 50 92Z" fill="#ff8c1a" ${S()}/>` +
    `<ellipse cx="50" cy="46" rx="16" ry="6" fill="#ffb15c" ${S(2.5)}/>` +
    `<path d="M42 62 H48 M52 74 H57" stroke="#d96a00" stroke-width="3" stroke-linecap="round"/>`,
  'carrot-round': () =>
    `<circle cx="50" cy="50" r="32" fill="#ff8c1a" ${S()}/><circle cx="50" cy="50" r="22" fill="#ffa64d"/><circle cx="50" cy="50" r="9" fill="#ffc685"/>` +
    [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3; return `<path d="M${(50 + Math.cos(a) * 11).toFixed(1)} ${(50 + Math.sin(a) * 11).toFixed(1)} L${(50 + Math.cos(a) * 20).toFixed(1)} ${(50 + Math.sin(a) * 20).toFixed(1)}" stroke="#ffc685" stroke-width="2.5" stroke-linecap="round"/>`; }).join(''),

  potato: () =>
    `<g transform="translate(50 52) scale(1.18 .86) translate(-50 -52)"><path d="${blob(50, 52, 34, .1, 9, 33)}" fill="#d9a865" ${S()}/></g>` +
    `<path d="M34 44 q3 -3 6 0 M60 40 q3 -3 6 0 M52 64 q3 -3 6 0 M30 60 q2 -2 4 0" stroke="#8a5a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
    `<ellipse cx="38" cy="38" rx="8" ry="4" fill="#ecc68e"/>`,
  'potato-half': () =>
    `<g transform="translate(50 52) scale(1.1 .8) translate(-50 -52)"><path d="${blob(50, 52, 34, .1, 9, 34)}" fill="#c99552" ${S()}/>` +
    `<path d="${blob(50, 52, 28, .08, 9, 35)}" fill="#fbe9b6"/></g>` + dots(36, 6, 4, 18, '#f0d48c', 2),
  'potato-cube': () => cube(28, 40, 22, '#fff2c4', '#f5dd99', '#e8c877'),

  tomato: () =>
    `<circle cx="50" cy="56" r="34" fill="#e8402a" ${S()}/>` +
    `<path d="M50 24 L42 16 L46 28 L32 26 L44 32 L50 40 L56 32 L68 26 L54 28 L58 16Z" fill="#4caf50" ${S(2)}/>` +
    `<ellipse cx="36" cy="48" rx="6" ry="10" fill="#fff" opacity=".35"/>`,
  'tomato-half': () =>
    `<circle cx="50" cy="52" r="34" fill="#e8402a" ${S()}/><circle cx="50" cy="52" r="27" fill="#ff7a5c"/>` +
    [0, 1, 2].map(i => { const a = i * Math.PI * 2 / 3 - Math.PI / 2; const x = 50 + Math.cos(a) * 13, y = 52 + Math.sin(a) * 13; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="6" fill="#ffd0b8" transform="rotate(${(a * 180 / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="#f2c94c"/>`; }).join('') +
    `<circle cx="50" cy="52" r="5" fill="#ff9c80"/>`,
  'tomato-quarter': () =>
    `<path d="M50 20 Q86 28 84 70 L50 70 Z" fill="#ff7a5c" ${S()}/>` +
    `<path d="M50 20 Q86 28 84 70" fill="none" stroke="#e8402a" stroke-width="8" stroke-linecap="round"/>` +
    `<path d="M50 20 Q86 28 84 70 L50 70 Z" fill="none" ${S()}/>` +
    `<ellipse cx="64" cy="54" rx="7" ry="5" fill="#ffd0b8"/><circle cx="64" cy="54" r="2" fill="#f2c94c"/>`,

  blender: () =>
    `<rect x="45" y="40" width="10" height="38" fill="#c7d0d8" ${S(2.5)}/>` +
    `<path d="M30 92 Q30 72 50 72 Q70 72 70 92Z" fill="#dfe6ec" ${S()}/>` +
    `<rect x="34" y="4" width="32" height="42" rx="13" fill="#ff8fb1" ${S()}/>` +
    `<circle cx="50" cy="20" r="5" fill="#fff" ${S(2)}/><rect x="40" y="10" width="4" height="22" rx="2" fill="#fff" opacity=".5"/>`,

  cream: () =>
    `<path d="M24 34 H76 L72 86 Q50 92 28 86 Z" fill="#fff" ${S()}/>` +
    `<ellipse cx="50" cy="34" rx="27" ry="8" fill="#eaf6ff" ${S()}/>` +
    `<rect x="30" y="50" width="40" height="20" rx="6" fill="#4fa3e0" ${S(2)}/>` +
    `<path d="M40 60 Q50 52 60 60" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  'cream-swirl': () =>
    `<path d="${blob(50, 50, 34, .14, 9, 52)}" fill="#fffdf6" stroke="#eee3cf" stroke-width="3"/>` +
    `<path d="M50 50 m-18 0 a18 18 0 1 1 18 18 a12 12 0 1 1 -12 -12 a6 6 0 1 1 6 6" fill="none" stroke="#efe4cf" stroke-width="3" stroke-linecap="round"/>`,
  bread: () =>
    `<path d="M10 64 Q8 44 30 38 L74 26 Q92 24 92 40 Q92 54 72 60 L28 74 Q12 78 10 64Z" fill="#e3a554" ${S()}/>` +
    `<path d="M30 52 L42 44 M48 46 L60 38 M66 40 L76 34" stroke="#b97526" stroke-width="4" stroke-linecap="round"/>`,
  crouton: () => cube(16, 44, 16, '#f2c27a', '#e0a24e', '#c98a3a') + cube(48, 32, 15, '#f2c27a', '#e0a24e', '#c98a3a') + cube(44, 60, 13, '#f2c27a', '#e0a24e', '#c98a3a'),
  parsley: () => [[38, 40, 14], [60, 36, 13], [50, 58, 15], [32, 62, 11], [68, 58, 11]].map(([x, y, r], i) =>
    `<path d="${blob(x, y, r, .25, 7, 60 + i)}" fill="${i % 2 ? '#3f9b45' : '#4caf50'}" ${S(2)}/>`).join('') +
    `<path d="M50 90 V60 M50 74 L36 64 M50 70 L64 60" stroke="#2e7d32" stroke-width="3" stroke-linecap="round"/>`,

  'rolling-pin': () =>
    `<rect x="2" y="44" width="20" height="12" rx="6" fill="#c98a4c" ${S(2.5)}/><rect x="78" y="44" width="20" height="12" rx="6" fill="#c98a4c" ${S(2.5)}/>` +
    `<rect x="18" y="36" width="64" height="28" rx="12" fill="#ecc08a" ${S()}/>` +
    `<rect x="26" y="41" width="44" height="5" rx="2.5" fill="#fff" opacity=".5"/>`,
  swipe: () => `<path d="M14 50 H86" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M30 32 L12 50 L30 68 M70 32 L88 50 L70 68" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,

  compote: () =>
    `<rect x="26" y="12" width="48" height="14" rx="4" fill="#e8505b" ${S()}/>` +
    `<circle cx="38" cy="19" r="2.5" fill="#fff"/><circle cx="50" cy="19" r="2.5" fill="#fff"/><circle cx="62" cy="19" r="2.5" fill="#fff"/>` +
    `<path d="M26 26 H74 Q80 32 80 46 V84 Q80 92 72 92 H28 Q20 92 20 84 V46 Q20 32 26 26Z" fill="#f2d27a" ${S()}/>` +
    `<path d="M26 34 H74" stroke="#fff" stroke-width="3" opacity=".6"/>` +
    `<g transform="translate(50 64) scale(.34) translate(-50 -56)"><path d="${APPLE}" fill="#e53935" ${S(5)}/></g>` +
    `<rect x="25" y="40" width="5" height="40" rx="2.5" fill="#fff" opacity=".45"/>`,
  'apple-slice': () =>
    `<path d="M12 64 Q50 8 88 64 Q50 44 12 64Z" fill="#fff3d6" ${S(2.5)}/>` +
    `<path d="M12 64 Q50 8 88 64" fill="none" stroke="#e53935" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M12 64 Q50 8 88 64 Q50 44 12 64Z" fill="none" ${S(2.5)}/>`,
  'apple-slice-baked': () =>
    `<path d="M12 64 Q50 8 88 64 Q50 44 12 64Z" fill="#f2c27a" ${S(2.5)}/>` +
    `<path d="M12 64 Q50 8 88 64" fill="none" stroke="#a8322a" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M24 56 Q50 30 76 56" fill="none" stroke="#d98f3a" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M12 64 Q50 8 88 64 Q50 44 12 64Z" fill="none" ${S(2.5)}/>`,

  'grape-one': () => `<circle cx="50" cy="52" r="30" fill="#8e44ad" ${S()}/><ellipse cx="40" cy="40" rx="7" ry="10" fill="#fff" opacity=".35"/><path d="M50 22 V12" stroke="#5d8a2e" stroke-width="4" stroke-linecap="round"/>`,
  brochette: () =>
    `<path d="M4 50 H96" stroke="#c98a4c" stroke-width="5" stroke-linecap="round"/><path d="M4 50 H96" stroke="${OL}" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>` +
    [0, 1, 2, 3, 4, 5].map(i => piece(BROCHETTE[i % 3], 16 + i * 14, 50, .17)).join(''),
  'choc-spot': () => liquidSpot('#5a2f19', 33),

  'sheet-icon': () =>
    `<rect x="6" y="24" width="88" height="56" rx="8" fill="#b9c4cf" ${S()}/><rect x="14" y="31" width="72" height="42" rx="4" fill="#f8f1e3"/>` +
    [[30, 44], [50, 44], [70, 44], [30, 62], [50, 62], [70, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#d9a05a" ${S(2)}/>`).join(''),
  'pot-icon': () =>
    `<rect x="2" y="46" width="16" height="9" rx="4.5" fill="#4b4b55" ${S(2)}/><rect x="82" y="46" width="16" height="9" rx="4.5" fill="#4b4b55" ${S(2)}/>` +
    `<path d="M16 38 H84 V78 Q84 88 74 88 H26 Q16 88 16 78Z" fill="#b9c4cf" ${S()}/>` +
    `<rect x="12" y="32" width="76" height="10" rx="5" fill="#dfe6ec" ${S()}/><rect x="24" y="48" width="6" height="30" rx="3" fill="#fff" opacity=".5"/>`,
  'chef-hat': () =>
    `<path d="M28 60 Q12 56 16 40 Q20 26 34 30 Q38 14 52 16 Q66 14 70 30 Q84 26 86 42 Q88 56 72 60 Z" fill="#fff" ${S()}/>` +
    `<rect x="28" y="58" width="44" height="20" rx="4" fill="#fff" ${S()}/>`,
});

/* ================= DESSINS DES RECETTES "CHEF" (deux toques) ================= */
const cupcake = (dome, edge, rise, shine) =>
  `<path d="M22 52 L30 90 H70 L78 52 Z" fill="#ff8fb1" ${S()}/>` +
  `<path d="M36 53 L40 89 M50 53 V89 M64 53 L60 89" stroke="#e86b97" stroke-width="3.5" stroke-linecap="round"/>` +
  `<path d="M17 54 Q16 ${54 - rise} 50 ${50 - rise} Q84 ${54 - rise} 83 54 Q50 60 17 54Z" fill="${dome}" stroke="${edge}" stroke-width="3.5" stroke-linejoin="round"/>` +
  `<ellipse cx="38" cy="${52 - rise * .6}" rx="8" ry="${2 + rise * .12}" fill="#fff" opacity="${shine}"/>`;
const BROCHETTE_ARC = ['strawberry', 'banana-slice', 'grape-one', 'blueberry-one'];

Object.assign(ART, {
  'cupcake-raw': () => cupcake('#f6dca6', '#d9b57a', 4, .5),
  'cupcake-mid': () => cupcake('#ebbd74', '#c18a45', 18, .3),
  cupcake: () => cupcake('#d99445', '#9a5a22', 30, .35),
  straw: () =>
    `<rect x="42" y="6" width="16" height="88" rx="8" fill="#fff" ${S()} transform="rotate(14 50 50)"/>` +
    `<g transform="rotate(14 50 50)">${[14, 32, 50, 68].map(y => `<path d="M43 ${y} L57 ${y + 10}" stroke="#ff5c93" stroke-width="6"/>`).join('')}</g>` +
    `<rect x="42" y="6" width="16" height="88" rx="8" fill="none" ${S()} transform="rotate(14 50 50)"/>`,
  'glass-icon': () =>
    `<path d="M24 12 H76 L69 90 Q50 95 31 90 Z" fill="#e6f6ff" ${S()}/>` +
    `<path d="M27 38 H73 L69 88 Q50 92 31 88 Z" fill="#f7a1c0"/>` +
    `<path d="M24 12 H76 L69 90 Q50 95 31 90 Z" fill="none" ${S()}/><rect x="31" y="20" width="5" height="58" rx="2.5" fill="#fff" opacity=".6"/>`,
  'blueberry-one': () =>
    `<circle cx="50" cy="52" r="30" fill="#4a5fc1" ${S()}/><ellipse cx="40" cy="40" rx="7" ry="10" fill="#fff" opacity=".35"/>` +
    `<path d="M42 26 l8 8 l8 -8" stroke="#2c3a80" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  'brochette-arc': () =>
    `<path d="M4 50 H96" stroke="#c98a4c" stroke-width="5" stroke-linecap="round"/>` +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => piece(BROCHETTE_ARC[i % 4], 12 + i * 10.6, 50, .13)).join(''),
});

Object.assign(FILL, {
  omelette: ({ t = 0 }) =>
    `<path d="${blob(50, 50, 47, .05, 12, 27)}" fill="${lerpColor('#ffe27a', '#f2b544', t)}" stroke="${lerpColor('#f5c842', '#c98a1a', t)}" stroke-width="3"/>` +
    dots(63, 9, 6, 40, '#fff3b0', 4, (.7 * (1 - t)).toFixed(2)) + dots(64, 10, 6, 42, '#c77a2c', 3, (.45 * t).toFixed(2)),
  custard: () =>
    `<path d="${blob(50, 50, 47, .06, 11, 29)}" fill="#ffe9a8"/>` +
    `<path d="M50 50 m-26 0 a26 26 0 1 1 26 26 a17 17 0 1 1 -17 -17" fill="none" stroke="#fff6d6" stroke-width="4" stroke-linecap="round"/>` +
    dots(65, 10, 6, 40, '#3b2a1a', 1, .5),
  frosting: () =>
    `<path d="${blob(50, 50, 47, .07, 13, 31)}" fill="#ffc2d8" stroke="#f59ab9" stroke-width="2.5"/>` +
    `<path d="M50 50 m-28 0 a28 28 0 1 1 28 28 a18 18 0 1 1 -18 -18 a9 9 0 1 1 9 9" fill="none" stroke="#ffe3ee" stroke-width="4" stroke-linecap="round"/>`,
  sponge: ({ t = 0 }) =>
    `<circle cx="50" cy="50" r="48" fill="${lerpColor('#ecc98a', '#c98a3e', t)}"/>` +
    `<circle cx="50" cy="48" r="${40 + 4 * t}" fill="${lerpColor('#f6dca6', '#e2a95a', t)}"/>` +
    `<ellipse cx="36" cy="30" rx="16" ry="6" fill="#fff" opacity="${(.4 * (1 - t)).toFixed(2)}" transform="rotate(-25 36 30)"/>` +
    dots(73, 14, 6, 40, '#c78a42', 2.5, (.6 * t).toFixed(2)),
});

Object.assign(FILL, {
  compote: ({ t = 0 }) =>
    `<path d="${blob(50, 50, 47, .07, 11, 19)}" fill="${lerpColor('#f4d98a', '#e2a94e', t)}"/>` +
    dots(93, 14, 5, 40, lerpColor('#fff0b8', '#f2c27a', t), 3, .8) + dots(94, 8, 8, 40, '#c98a3a', 1.6, (.2 + .5 * t).toFixed(2)),
});

/* ================= GESTES DE CHEF (gestes.js) ================= */
const starPath = (cx, cy, R, r, n = 5) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) + ' '; }
  return d + 'Z';
};
const starCookie = (fill, edge, shine) =>
  `<path d="${starPath(50, 53, 44, 21)}" fill="${fill}" stroke="${edge}" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="${starPath(50, 53, 30, 14)}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" opacity="${shine}"/>` +
  dots(97, 6, 4, 18, edge, 2, .5);
const EGG_SHELL = '#f6e2c6';
Object.assign(ART, {
  'egg-crack': () => ART.egg() +
    `<path d="M23 56 L31 49 L37 58 L45 48 L52 58 L60 49 L67 57 L77 51" fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`,
  'egg-open': () =>
    `<path d="M24 40 Q26 6 50 6 Q74 6 76 40 L68 33 L60 42 L51 33 L42 42 L33 33 Z" fill="${EGG_SHELL}" ${S()} transform="rotate(-28 50 30) translate(-8 -6)"/>` +
    `<path d="M24 64 L32 57 L41 66 L50 57 L59 66 L68 57 L76 64 Q76 95 50 95 Q24 95 24 64Z" fill="${EGG_SHELL}" ${S()} transform="rotate(18 50 78) translate(6 2)"/>` +
    `<path d="M50 36 Q62 50 60 58 Q58 68 50 68 Q42 68 40 58 Q38 50 50 36Z" fill="#ffc21a" stroke="#e59400" stroke-width="2.5"/>`,
  grater: () =>
    `<rect x="38" y="2" width="24" height="14" rx="7" fill="none" stroke="#ff8fb1" stroke-width="7"/>` +
    `<path d="M28 14 H72 L82 96 H18 Z" fill="#dfe6ec" ${S()}/>` +
    `<path d="M33 18 H44 L40 92 H24 Z" fill="#fff" opacity=".45"/>` +
    [26, 38, 50, 62, 74, 86].map((y, j) => [0, 1, 2, 3].map(i => { const w = 44 + (y - 14) * .24, x = 50 - w / 2 + (i + .5 + (j % 2) * .3) * w / 4.3;
      return `<path d="M${(x - 4).toFixed(1)} ${y} Q${x.toFixed(1)} ${y - 5} ${(x + 4).toFixed(1)} ${y}" fill="#8796a5" stroke="#5f6e7c" stroke-width="1.6"/>`; }).join('')).join(''),
  juicer: () =>
    `<path d="M86 66 Q98 66 96 76 Q94 84 84 80" fill="none" stroke="#4fb8ee" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M10 62 H90 Q88 94 50 94 Q12 94 10 62Z" fill="#7ed4ff" ${S()}/>` +
    `<ellipse cx="50" cy="62" rx="40" ry="10" fill="#d4f1ff" ${S()}/>` +
    `<path d="M30 61 Q50 6 70 61 Q50 68 30 61Z" fill="#f2fbff" ${S()}/>` +
    `<path d="M50 16 V60 M42 26 L38 60 M58 26 L62 60" stroke="#9fd6f2" stroke-width="2.5" stroke-linecap="round"/>`,
  'juice-drop': () =>
    `<path d="M50 8 Q78 48 74 64 Q68 92 50 92 Q32 92 26 64 Q22 48 50 8Z" fill="#ffb347" ${S()}/><ellipse cx="41" cy="62" rx="6" ry="10" fill="#fff" opacity=".6"/>`,
  'orange-squeezed': () =>
    `<path d="${blob(50, 52, 36, .16, 10, 37)}" fill="#ff9f1c" ${S()}/>` +
    `<path d="${blob(50, 52, 26, .22, 9, 38)}" fill="#ffe2b0"/>` + dots(39, 7, 4, 20, '#ffc56b', 3, .9),
  'cutter-star': () =>
    `<path d="${starPath(50, 54, 42, 19)}" fill="none" stroke="${OL}" stroke-width="13" stroke-linejoin="round"/>` +
    `<path d="${starPath(50, 54, 42, 19)}" fill="none" stroke="#c3cdd6" stroke-width="8" stroke-linejoin="round"/>` +
    `<path d="${starPath(50, 54, 42, 19)}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" opacity=".8"/>`,
  'star-raw': () => starCookie('#f6e1b4', '#d9b57a', .5),
  'star-mid': () => starCookie('#ebc684', '#c4914a', .3),
  'star-cookie': () => starCookie('#e0a050', '#a8682a', .2),
  sieve: () =>
    `<path d="M72 36 L97 16" stroke="#ff8fb1" stroke-width="9" stroke-linecap="round"/>` +
    `<circle cx="44" cy="52" r="34" fill="#c3cdd6" ${S()}/>` +
    `<circle cx="44" cy="52" r="27" fill="#eef2f6"/>` +
    [-18, -9, 0, 9, 18].map(o => `<path d="M${44 + o} 27 V77 M19 ${52 + o} H69" stroke="#aab6c2" stroke-width="1.5"/>`).join('') +
    `<path d="${blob(44, 50, 17, .15, 8, 41)}" fill="#fff" stroke="#dbe4ec" stroke-width="2"/>`,
  'carrot-shred': () => {
    const R = rng(43); let s = '';
    for (let i = 0; i < 8; i++) {
      const x = 20 + R() * 54, y = 20 + R() * 54, a = R() * Math.PI, l = 16 + R() * 10;
      const d = `M${x.toFixed(1)} ${y.toFixed(1)} q${(Math.cos(a) * l / 2).toFixed(1)} ${(Math.sin(a) * l / 2 - 5).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
      s += `<path d="${d}" stroke="#c45a00" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ff8c1a" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  },
  raisin: () => [[36, 40], [62, 38], [48, 64]].map(([x, y], i) =>
    `<path d="${blob(x, y, 13, .25, 7, 50 + i)}" fill="#6b3a5a" ${S(2.5)}/><path d="M${x - 5} ${y - 3} q5 -3 9 1" stroke="#8e5a7c" stroke-width="2" fill="none"/>`).join(''),
});

/* =====================================================================
   Ustensiles et aliments ajoutés le 29/11/2026 (gestes : ustensiles.js)
   ===================================================================== */
/* pomme qu'on épluche : k bandes de peau (sur 4) déjà parties, de gauche à droite */
function applePeeling(k) {
  const id = 'pl' + (++reliefId);
  const keep = [0, 1, 2, 3].filter(i => i >= k).map(i => `<rect x="${10 + i * 20}" y="0" width="20" height="100"/>`).join('');
  return `<path d="${APPLE}" fill="#fff1cf" ${S()}/>` + `<path d="M50 40 Q46 56 50 70" stroke="#f3dca2" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<clipPath id="${id}">${keep}</clipPath><g clip-path="url(#${id})"><path d="${APPLE}" fill="#e53935" ${S()}/>` +
    `<ellipse cx="32" cy="46" rx="6" ry="11" fill="#fff" opacity=".4"/></g>` +
    `<path d="M50 30 Q50 18 56 11" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
}
const tub = (ice, dots, band) =>
  `<path d="${blob(50, 36, 25, .1, 9, 71)}" fill="${ice}" ${S()}/>` + dots +
  `<path d="M20 40 H80 L73 90 Q50 96 27 90 Z" fill="#fff" ${S()}/>` +
  `<path d="M22 54 H78 L76 70 H24 Z" fill="${band}"/>` +
  `<ellipse cx="34" cy="28" rx="7" ry="4" fill="#fff" opacity=".5" transform="rotate(-25 34 28)"/>`;
const scoopBall = (ice, dark, seed, bits) =>
  `<path d="${blob(50, 46, 34, .07, 11, seed)}" fill="${ice}" ${S()}/>` +
  `<path d="M18 56 Q26 66 34 58 Q42 68 50 59 Q58 68 66 58 Q74 66 82 56 Q80 70 50 74 Q20 70 18 56Z" fill="${dark}" ${S(2)}/>` + bits +
  `<ellipse cx="36" cy="30" rx="9" ry="5" fill="#fff" opacity=".55" transform="rotate(-25 36 30)"/>`;

Object.assign(ART, {
  /* ---- ustensiles ---- */
  peeler: () =>
    `<rect x="42" y="50" width="16" height="44" rx="8" fill="#ff8fb1" ${S()}/>` +
    `<path d="M43 52 V14 Q50 4 57 14 V52 Z" fill="#dfe6ec" ${S()}/>` +
    `<path d="M50 14 V44" stroke="#8796a5" stroke-width="3.5" stroke-linecap="round"/>` +
    `<circle cx="50" cy="82" r="3" fill="#fff" opacity=".7"/>`,
  masher: () =>
    `<rect x="24" y="4" width="52" height="13" rx="6.5" fill="#ff8fb1" ${S()}/>` +
    `<path d="M50 17 V66 M50 66 L22 76 M50 66 L78 76" stroke="${OL}" stroke-width="9" stroke-linecap="round" fill="none"/>` +
    `<path d="M50 17 V66 M50 66 L22 76 M50 66 L78 76" stroke="#c3cdd6" stroke-width="4.5" stroke-linecap="round" fill="none"/>` +
    `<path d="M18 80 Q26 70 34 80 T50 80 T66 80 T82 80" stroke="${OL}" stroke-width="9" stroke-linecap="round" fill="none"/>` +
    `<path d="M18 80 Q26 70 34 80 T50 80 T66 80 T82 80" stroke="#c3cdd6" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
  whisk: () =>
    [22, 14, 6].map(rx => `<ellipse cx="50" cy="34" rx="${rx}" ry="29" fill="none" stroke="${OL}" stroke-width="5"/>` +
      `<ellipse cx="50" cy="34" rx="${rx}" ry="29" fill="none" stroke="#c3cdd6" stroke-width="2.2"/>`).join('') +
    `<rect x="43" y="60" width="14" height="36" rx="7" fill="#ff8fb1" ${S()}/>`,
  'ice-scoop': () =>
    `<rect x="44" y="48" width="12" height="46" rx="6" fill="#4fb8ee" ${S()}/>` +
    `<path d="M22 28 Q22 56 50 56 Q78 56 78 28 Z" fill="#dfe6ec" ${S()}/>` +
    `<ellipse cx="50" cy="28" rx="28" ry="8" fill="#eef2f6" ${S(2.5)}/>` +
    `<path d="M30 36 Q34 48 46 50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`,
  'piping-bag': () =>
    `<path d="M40 6 Q50 14 60 6 L62 16 H38 Z" fill="#cfe8f7" ${S(2.5)}/>` +
    `<path d="M16 16 H84 L57 80 H43 Z" fill="#eaf5fc" ${S()}/>` +
    `<path d="M30 30 Q50 40 70 30 L60 56 Q50 60 40 56 Z" fill="#fffdf6" opacity=".9"/>` +
    `<path d="M43 80 H57 L54 95 L50 91 L46 95 Z" fill="#c3cdd6" ${S(2.5)}/>`,
  'waffle-icon': () =>
    `<path d="M14 46 Q14 20 50 18 Q86 20 86 46 Z" fill="#ff8fb1" ${S()}/>` +
    `<rect x="10" y="46" width="80" height="34" rx="12" fill="#ff7fa7" ${S()}/>` +
    `<path d="M22 58 H78 M22 68 H78 M34 50 V78 M50 50 V78 M66 50 V78" stroke="#d94c7a" stroke-width="3"/>` +
    `<rect x="86" y="58" width="10" height="8" rx="3" fill="#5b3a29"/>`,
  /* ---- pommes à éplucher, épluchures, morceaux ---- */
  'apple-peel-1': () => applePeeling(1),
  'apple-peel-2': () => applePeeling(2),
  'apple-peel-3': () => applePeeling(3),
  'apple-peeled': () => applePeeling(4),
  'apple-skin': () =>
    `<path d="M14 70 Q24 34 46 48 T84 28" stroke="${OL}" stroke-width="15" fill="none" stroke-linecap="round"/>` +
    `<path d="M14 70 Q24 34 46 48 T84 28" stroke="#e53935" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<path d="M16 66 Q26 38 46 52 T82 32" stroke="#fff1cf" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  'apple-peeled-half': () =>
    `<path d="${APPLE}" fill="#fff1cf" ${S()}/>` +
    `<g transform="translate(50 56) scale(.84) translate(-50 -56)"><path d="${APPLE}" fill="#fff8e4"/></g>` +
    `<path d="M50 40 Q60 56 50 72 Q40 56 50 40Z" fill="#f3dca2"/>` +
    `<ellipse cx="46" cy="56" rx="2.5" ry="4.5" fill="${OL}"/><ellipse cx="54" cy="56" rx="2.5" ry="4.5" fill="${OL}"/>`,
  'apple-cube': () => cube(22, 36, 28, '#fff8e4', '#f6e6bd', '#ecd59c'),
  'apple-soft': () => cube(22, 40, 28, '#f6d98c', '#ecc566', '#ddb04c') +
    `<ellipse cx="44" cy="44" rx="6" ry="3" fill="#fff" opacity=".45"/>`,
  /* ---- glaces : bacs (étagère) et boules (dans la coupe) ---- */
  'tub-vanilla': () => tub('#fff3c4', dots(72, 6, 4, 16, '#3b2a1a', 1.2, .6).replace(/cy="(\d+\.?\d*)"/g, (m, y) => `cy="${(+y - 14).toFixed(1)}"`), '#ffe08a'),
  'tub-strawberry': () => tub('#ffb3c8', dots(73, 6, 4, 16, '#e0445e', 1.8, .8).replace(/cy="(\d+\.?\d*)"/g, (m, y) => `cy="${(+y - 14).toFixed(1)}"`), '#ff8fb1'),
  'tub-chocolate': () => tub('#8a4b2a', dots(74, 6, 4, 16, '#5a2f19', 1.8, .8).replace(/cy="(\d+\.?\d*)"/g, (m, y) => `cy="${(+y - 14).toFixed(1)}"`), '#a0623e'),
  'ice-vanilla': () => scoopBall('#fff3c4', '#f3dfa0', 81, dots(82, 7, 6, 26, '#3b2a1a', 1.2, .55)),
  'ice-strawberry': () => scoopBall('#ffb3c8', '#f58fac', 83, dots(84, 7, 6, 26, '#e0445e', 2, .85)),
  'ice-chocolate': () => scoopBall('#8a4b2a', '#6e3a20', 85, dots(86, 7, 6, 26, '#4a2412', 2, .8)),
});

Object.assign(FILL, {
  /* crème qui monte en chantilly (t : 0 liquide → 1 ferme, avec des pics) */
  whipped: ({ t = 0 }) =>
    `<path d="${blob(50, 50, 47, .03 + .1 * t, 13, 61)}" fill="${lerpColor('#f8ecd0', '#fffaf0', t)}" stroke="#e6d6b6" stroke-width="3"/>` +
    `<path d="M50 50 m-26 0 a26 26 0 1 1 26 26 a17 17 0 1 1 -17 -17 a8 8 0 1 1 8 8" fill="none" stroke="#e3d2b0" stroke-width="4.5" stroke-linecap="round" opacity="${(.1 + .9 * t).toFixed(2)}"/>` +
    dots(62, 12, 10, 40, '#e9dbbd', 4, (.9 * t).toFixed(2)) + dots(63, 8, 8, 38, '#fff', 3, (.8 * t).toFixed(2)),
  /* gaufre : pâte claire qui dore (t), quadrillage */
  waffle: ({ t = 0 }) => {
    const c = lerpColor('#f3dfa6', '#e0a54c', t), d = lerpColor('#e6cd8c', '#b8762c', t);
    let s = `<circle cx="50" cy="50" r="47" fill="${c}"/>`;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const x = 13 + i * 15.5, y = 13 + j * 15.5;
      if (Math.hypot(x + 5.5 - 50, y + 5.5 - 50) < 38) s += `<rect x="${x}" y="${y}" width="11" height="11" rx="2.5" fill="${d}" opacity=".85"/>`;
    }
    return s;
  },
});
