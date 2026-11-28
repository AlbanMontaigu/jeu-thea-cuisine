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

  'egg-cracked': () =>
    `<path d="${blob(50, 50, 42, .13, 9, 4)}" fill="#fffef6" stroke="#e8dcc0" stroke-width="3"/>` +
    `<circle cx="53" cy="52" r="19" fill="#ffc21a" stroke="#e59400" stroke-width="3"/>` +
    `<ellipse cx="47" cy="45" rx="6" ry="4" fill="#fff" opacity=".75"/>`,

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
  'honey-drizzle': () =>
    `<path d="M18 30 Q30 18 38 34 T58 32 T80 30 M22 56 Q34 44 44 58 T66 56 T84 54 M26 78 Q40 66 50 80 T74 76" stroke="#d48a00" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>` +
    `<path d="M18 30 Q30 18 38 34 T58 32 T80 30 M22 56 Q34 44 44 58 T66 56 T84 54 M26 78 Q40 66 50 80 T74 76" stroke="#ffd25a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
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
  flour: () =>
    `<path d="${blob(50, 50, 47, .07, 10, 1)}" fill="#ece2d0"/>` +
    `<path d="${blob(47, 46, 36, .09, 8, 3)}" fill="#f7f1e6"/>` +
    `<path d="${blob(43, 41, 21, .12, 7, 5)}" fill="#fffdf8"/>` + dots(41, 10, 10, 44, '#e2d5bd', 1.6),
  liquid: ({ color }) =>
    `<circle cx="50" cy="50" r="48" fill="${color}"/>` +
    `<circle cx="50" cy="50" r="46" fill="none" stroke="${shade(color, -.12)}" stroke-width="3"/>` +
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
function fillSVG(base) { return base ? svgWrap(FILL[base.kind](base)) : ''; }
function art(name) { return svgWrap(ART[name](), 'art'); }
