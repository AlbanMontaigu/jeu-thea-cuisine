/* Prénom affiché (modifiable) */
const PRENOM = 'Théa';

/*
  Chaque recette :
    start   : le récipient de départ { type: 'bowl' | 'plate' | 'pot' | 'coupe' | 'glass', base, fs } (peintures : DISH, steps.js)
    preview : à quoi ressemble le plat fini (carte de l'accueil)
    steps   : la liste des étapes. Chaque étape a un résultat visible :
      add      : glisser n fois l'ingrédient "src" dans le récipient
                   res   -> ce qu'il devient dans le plat (œuf -> œuf cassé)
                   base  -> il fond dans le fond du plat (farine, lait...), fs = quantité
                   sauce -> il s'étale en sauce (pizza)
      cut      : taper sur le fruit : stages = ce qu'on voit sur la planche après chaque coupe
      mix      : tourner dans le bol ; batter = couleur de la pâte lisse obtenue
      pour     : verser le bol dans "to" ; la pâte devient "base" (pâte à crêpe, pâte à gâteau)
      cook     : four ('oven') ou plaque ('stove') ; la couleur change pendant la cuisson
                   melt -> ce que deviennent certains ingrédients une fois cuits
                   after -> on démoule / on sert sur une assiette
      decorate : poser librement des décorations (src = sur le plateau, res = posé sur le plat)
*/
const Q4 = a => [a, a, a, a];

const RECIPES = [
  {
    id: 'crepes', name: 'Crêpes', color: '#ffb703',
    start: { type: 'bowl' },
    preview: { type: 'plate', base: { kind: 'crepe', t: 1 }, fs: 1, items: [
      { art: 'strawberry-half', x: 38, y: 38, s: .9, r: -20 }, { art: 'strawberry-half', x: 60, y: 60, s: .9, r: 30 },
      { art: 'banana-slice', x: 62, y: 36, s: .8 }, { art: 'choc-spot', x: 40, y: 62, s: .85 }] },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, label: 'la farine' },
      { type: 'add', src: 'egg', n: 2, res: 'egg-cracked', label: 'deux œufs' },
      { type: 'add', src: 'milk', n: 1, base: { kind: 'liquid', color: '#fbf6ea' }, fs: .92, label: 'le lait' },
      { type: 'mix', batter: '#f3dc9c', label: 'on mélange' },
      { type: 'pour', to: 'pan', base: { kind: 'crepe', t: 0 }, fs: .94, label: 'dans la poêle' },
      { type: 'cook', with: 'stove', time: 6, flip: true, after: 'plate', label: 'on fait cuire' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'strawberry', res: 'strawberry-half' }, { src: 'chocolate', res: 'choc-spot' },
        { src: 'banana', res: 'banana-slice' }, { src: 'honey', res: 'honey-spot' }] },
    ],
  },
  {
    id: 'gateau', name: 'Gâteau', color: '#8e6bff',
    start: { type: 'bowl' },
    preview: { type: 'plate', base: { kind: 'cake', t: 1 }, fs: 1, items: [
      { art: 'candle', x: 50, y: 40, s: 1.1 }, { art: 'cherry', x: 34, y: 60, s: .9 },
      { art: 'strawberry', x: 66, y: 60, s: .9 }, { art: 'sprinkles', x: 50, y: 66, s: 1 }] },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, label: 'la farine' },
      { type: 'add', src: 'egg', n: 3, res: 'egg-cracked', label: 'trois œufs' },
      { type: 'add', src: 'butter', n: 1, res: 'butter-cube', label: 'le beurre' },
      { type: 'add', src: 'chocolate', n: 2, res: 'choc-piece', label: 'le chocolat' },
      { type: 'mix', batter: '#6b3a22', label: 'on mélange' },
      { type: 'pour', to: 'mold', base: { kind: 'cake', t: 0 }, fs: .94, label: 'dans le moule' },
      { type: 'cook', with: 'oven', time: 7, after: 'plate', label: 'au four' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'strawberry', res: 'strawberry' }, { src: 'cherry', res: 'cherry' },
        { src: 'candle', res: 'candle' }, { src: 'sprinkles', res: 'sprinkles' }] },
    ],
  },
  {
    id: 'pizza', name: 'Pizza', color: '#ff5c5c',
    start: { type: 'plate', base: { kind: 'dough', t: 0 }, fs: 1 },
    preview: { type: 'plate', base: { kind: 'dough', t: 1 }, fs: 1, sauce: { kind: 'sauce', t: 1 }, ss: .8, items: [
      { art: 'cheese-melted', x: 42, y: 40, s: .9 }, { art: 'cheese-melted', x: 60, y: 58, s: .9 },
      { art: 'mushroom-slice', x: 60, y: 36, s: .7 }, { art: 'olive-ring', x: 38, y: 60, s: .8 }, { art: 'olive-ring', x: 52, y: 50, s: .8 }] },
    steps: [
      { type: 'add', src: 'sauce-jar', n: 1, sauce: { kind: 'sauce', t: 0 }, ss: .8, label: 'la sauce tomate' },
      { type: 'add', src: 'cheese', n: 3, res: 'cheese-shred', label: 'le fromage' },
      { type: 'add', src: 'mushroom', n: 3, res: 'mushroom-slice', label: 'les champignons' },
      { type: 'add', src: 'olive', n: 3, res: 'olive-ring', label: 'les olives' },
      { type: 'cook', with: 'oven', time: 7, melt: { 'cheese-shred': 'cheese-melted' }, label: 'au four' },
    ],
  },
  {
    id: 'fruits', name: 'Salade de fruits', color: '#2ec4b6',
    start: { type: 'bowl' },
    preview: { type: 'bowl', base: { kind: 'juice' }, fs: .9, items: [
      { art: 'apple-quarter', x: 38, y: 40, s: .8, r: 20 }, { art: 'banana-slice', x: 60, y: 38, s: .7 },
      { art: 'strawberry-half', x: 56, y: 60, s: .8 }, { art: 'blueberry', x: 38, y: 60, s: .7 }, { art: 'mint', x: 50, y: 48, s: .8 }] },
    steps: [
      { type: 'cut', src: 'banana', res: 'banana-slice', label: 'la banane',
        stages: [['banana'], ['banana-half', 'banana-half'], ['banana-slice', 'banana-slice', 'banana-slice', 'banana-slice', 'banana-slice', 'banana-slice']] },
      { type: 'cut', src: 'strawberry', res: 'strawberry-half', label: 'les fraises',
        stages: [['strawberry', 'strawberry'], ['strawberry-half', 'strawberry-half', 'strawberry'], Q4('strawberry-half')] },
      { type: 'cut', src: 'apple', res: 'apple-quarter', label: 'la pomme',
        stages: [['apple'], ['apple-half', 'apple-half'], Q4('apple-quarter')] },
      { type: 'add', src: 'orange-half', n: 2, base: { kind: 'juice' }, fs: .9, label: 'le jus d\'orange' },
      { type: 'mix', label: 'on mélange' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'blueberry', res: 'blueberry' }, { src: 'cherry', res: 'cherry' },
        { src: 'grape', res: 'grape' }, { src: 'mint', res: 'mint' }] },
    ],
  },
];

const BRAVOS = ['Bravo !', 'Super !', 'Génial !', 'Youpi !', 'Trop fort !'];

/*
  Recettes plus difficiles (level: 2, une toque sur la carte de l'accueil) :
    - plus d'étapes ;
    - wrong : de mauvais ingrédients sont mélangés aux bons sur l'étagère (il faut regarder la carte de l'ours) ;
    - nouveaux gestes :
      shape  : prendre des boules de pâte et les poser sur la plaque (to)
      roll   : étaler la pâte au rouleau (fs = taille finale)
      spread : verser (src) puis étaler avec la cuillère (sauce, ss)
      skewer : enfiler les fruits dans l'ordre du motif (pattern), reps fois par pique, count piques
      mix    : tool 'blender' = mixeur ; keep = ce qui reste visible dans la pâte (pépites)
      cut    : ring = les morceaux sont rangés en rond (tarte)
      add    : center = posé au milieu, rs = taille du résultat
*/
const N = (a, k) => Array(k).fill(a);
const COOKIE_SPOTS = [[24, 30], [50, 30], [76, 30], [24, 70], [50, 70], [76, 70]];

RECIPES.push(
  {
    id: 'cookies', name: 'Cookies', color: '#c98a3a', level: 2,
    start: { type: 'bowl' },
    preview: { type: 'sheet', items: COOKIE_SPOTS.map(([x, y], i) => ({ art: 'cookie', x, y, s: 1.2, r: i * 50 })) },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, wrong: ['milk', 'cheese'], label: 'la farine' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour', 'sauce-jar'], label: 'le sucre' },
      { type: 'add', src: 'butter', n: 1, res: 'butter-cube', wrong: ['cheese', 'egg'], label: 'le beurre' },
      { type: 'crack', n: 2, wrong: ['olive', 'mushroom'], label: 'deux œufs' },
      { type: 'add', src: 'chocolate', n: 2, res: 'choc-drops', wrong: ['honey'], label: 'les pépites' },
      { type: 'mix', batter: '#dcae72', keep: ['choc-drops'], label: 'on mélange' },
      { type: 'shape', src: 'dough-ball', res: 'cookie-raw', to: 'sheet', label: 'des boules' },
      { type: 'cook', with: 'oven', time: 8, melt: [[.35, { 'cookie-raw': 'cookie-mid' }], [.75, { 'cookie-mid': 'cookie' }]], label: 'au four' },
    ],
  },
  {
    id: 'soupe', name: 'Soupe', color: '#ff8c1a', level: 2,
    start: { type: 'pot' },
    preview: { type: 'bowl', base: { kind: 'batter', color: '#f0913f', t: 1 }, fs: .9, items: [
      { art: 'cream-swirl', x: 50, y: 48, s: 1.3 }, { art: 'crouton', x: 34, y: 62, s: .8 },
      { art: 'parsley', x: 64, y: 36, s: .7 }, { art: 'crouton', x: 66, y: 64, s: .7 }] },
    steps: [
      { type: 'add', src: 'water', n: 1, base: { kind: 'liquid', color: '#cfe9f7', from: '#cfe9f7', to: '#f6c48a' }, fs: .86,
        wrong: ['milk', 'honey'], label: 'l\'eau' },
      { type: 'cut', src: 'carrot', res: 'carrot-round', label: 'la carotte',
        stages: [['carrot'], ['carrot-half', 'carrot-half'], N('carrot-round', 6)] },
      { type: 'cut', src: 'potato', res: 'potato-cube', label: 'la pomme de terre',
        stages: [['potato'], ['potato-half', 'potato-half'], Q4('potato-cube')] },
      { type: 'cut', src: 'tomato', res: 'tomato-quarter', label: 'la tomate',
        stages: [['tomato'], ['tomato-half', 'tomato-half'], Q4('tomato-quarter')] },
      { type: 'cook', with: 'stove', time: 8, label: 'on fait cuire' },
      { type: 'mix', tool: 'blender', batter: '#f0913f', label: 'on mixe' },
      { type: 'pour', to: 'bowl', base: { kind: 'batter', color: '#f0913f', t: 1 }, fs: .9, label: 'dans le bol' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'cream', res: 'cream-swirl' }, { src: 'bread', res: 'crouton' },
        { src: 'parsley', res: 'parsley' }, { src: 'cheese', res: 'cheese-shred' }] },
    ],
  },
  {
    id: 'tarte', name: 'Tarte aux pommes', color: '#e53935', level: 2,
    start: { type: 'plate', base: { kind: 'dough', t: 0 }, fs: .45 },
    preview: { type: 'plate', base: { kind: 'dough', t: 1 }, fs: 1, sauce: { kind: 'compote', t: 1 }, ss: .82,
      items: N('apple-slice-baked', 8).map((a, i) => { const t = i / 8 * Math.PI * 2 - Math.PI / 2;
        return { art: a, x: 50 + Math.cos(t) * 27, y: 50 + Math.sin(t) * 27, s: .8, r: t * 180 / Math.PI + 90 }; }) },
    steps: [
      { type: 'roll', fs: 1, label: 'on étale la pâte' },
      { type: 'spread', src: 'compote', sauce: { kind: 'compote', t: 0 }, ss: .82, label: 'la compote' },
      { type: 'cut', src: 'apple', res: 'apple-slice', ring: true, label: 'la pomme',
        stages: [['apple'], ['apple-half', 'apple-half'], Q4('apple-quarter'), N('apple-slice', 8)] },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-dust', rs: 3.2, center: true, wrong: ['flour', 'cheese'], label: 'le sucre' },
      { type: 'cook', with: 'oven', time: 8, melt: { 'apple-slice': 'apple-slice-baked' }, label: 'au four' },
    ],
  },
  {
    id: 'brochettes', name: 'Brochettes', color: '#8e44ad', level: 2,
    start: { type: 'bowl' },
    preview: { type: 'plate', items: [
      { art: 'brochette', x: 50, y: 40, s: 3.4, r: -20 }, { art: 'brochette', x: 50, y: 62, s: 3.4, r: -20 },
      { art: 'choc-spot', x: 38, y: 46, s: .8 }, { art: 'choc-spot', x: 62, y: 58, s: .75, r: 120 }, { art: 'choc-spot', x: 56, y: 34, s: .7, r: 240 }] },
    steps: [
      { type: 'cut', src: 'banana', res: 'banana-slice', label: 'la banane',
        stages: [['banana'], ['banana-half', 'banana-half'], N('banana-slice', 6)] },
      { type: 'skewer', pattern: BROCHETTE, reps: 2, count: 2, to: 'plate', label: 'dans l\'ordre !' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'chocolate', res: 'choc-spot' }, { src: 'sprinkles', res: 'sprinkles' },
        { src: 'honey', res: 'honey-spot' }, { src: 'mint', res: 'mint' }] },
    ],
  },
);

/*
  Recettes de chef (level: 3, deux toques) : 7 à 11 étapes, des intrus à presque chaque ingrédient
  (parfois l'ingrédient de l'étape d'avant, pour obliger à regarder la carte), plusieurs gestes enchaînés.
    - pour.carry : les morceaux du bol suivent dans la poêle (omelette aux légumes)
    - skewer.art : dessin de la brochette finie ; motif de 4 fruits, 3 brochettes
  Étagère : 5 objets au plus (bons + intrus), sinon elle ne tient pas sur une tablette 4:3.
*/
const RING = (a, n, r = 27) => N(a, n).map((x, i) => { const t = i / n * Math.PI * 2 - Math.PI / 2;
  return { art: x, x: 50 + Math.cos(t) * r, y: 50 + Math.sin(t) * r, s: .8, r: t * 180 / Math.PI + 90 }; });

RECIPES.push(
  {
    id: 'pizza-chef', name: 'Pizza du chef', color: '#d62828', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'plate', base: { kind: 'dough', t: 1 }, fs: 1, sauce: { kind: 'sauce', t: 1 }, ss: .8, items: [
      { art: 'cheese-melted', x: 40, y: 40, s: .9 }, { art: 'cheese-melted', x: 60, y: 60, s: .9 },
      { art: 'tomato-quarter', x: 62, y: 36, s: .7, r: 30 }, { art: 'tomato-quarter', x: 36, y: 62, s: .7, r: -40 },
      { art: 'olive-ring', x: 50, y: 50, s: .8 }, { art: 'olive-ring', x: 66, y: 50, s: .8 }] },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, wrong: ['sugar', 'milk'], label: 'la farine' },
      { type: 'add', src: 'water', n: 1, base: { kind: 'liquid', color: '#efe3c8' }, fs: .8, wrong: ['milk', 'honey'], label: 'l\'eau' },
      { type: 'mix', batter: '#ecd3a0', label: 'on pétrit' },
      { type: 'pour', to: 'plate', base: { kind: 'dough', t: 0 }, fs: .45, label: 'sur l\'assiette' },
      { type: 'roll', fs: 1, label: 'on étale la pâte' },
      { type: 'spread', src: 'sauce-jar', sauce: { kind: 'sauce', t: 0 }, ss: .8, label: 'la sauce tomate' },
      { type: 'cut', src: 'tomato', res: 'tomato-quarter', label: 'la tomate',
        stages: [['tomato'], ['tomato-half', 'tomato-half'], Q4('tomato-quarter')] },
      { type: 'grate', src: 'cheese', res: 'cheese-shred', n: 4, label: 'on râpe le fromage' },
      { type: 'add', src: 'olive', n: 3, res: 'olive-ring', wrong: ['grape-one', 'blueberry-one'], label: 'les olives' },
      { type: 'cook', with: 'oven', time: 8, melt: { 'cheese-shred': 'cheese-melted' }, label: 'au four' },
    ],
  },
  {
    id: 'cupcakes', name: 'Cupcakes', color: '#ff5c93', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'sheet', items: COOKIE_SPOTS.flatMap(([x, y], i) => [{ art: 'cupcake', x, y, s: 1.2 },
      { art: ['cream-swirl', 'cherry', 'sprinkles'][i % 3], x, y: y - 6, s: .7 }]) },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, wrong: ['cheese', 'water'], label: 'la farine' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour', 'olive'], label: 'le sucre' },
      { type: 'crack', n: 2, wrong: ['potato', 'tomato'], label: 'deux œufs' },
      { type: 'add', src: 'butter', n: 1, res: 'butter-cube', wrong: ['cheese', 'egg'], label: 'le beurre' },
      { type: 'add', src: 'milk', n: 1, base: { kind: 'liquid', color: '#fbf6ea' }, fs: .92, wrong: ['water', 'sauce-jar'], label: 'le lait' },
      { type: 'mix', batter: '#f6d9a0', label: 'on mélange' },
      { type: 'shape', src: 'cupcake-raw', res: 'cupcake-raw', to: 'sheet', label: 'dans les moules' },
      { type: 'cook', with: 'oven', time: 8, melt: [[.4, { 'cupcake-raw': 'cupcake-mid' }], [.8, { 'cupcake-mid': 'cupcake' }]], label: 'au four' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'cream', res: 'cream-swirl' }, { src: 'cherry', res: 'cherry' },
        { src: 'sprinkles', res: 'sprinkles' }, { src: 'candle', res: 'candle' }] },
    ],
  },
  {
    id: 'omelette', name: 'Omelette', color: '#f4b400', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'plate', base: { kind: 'omelette', t: 1 }, fs: .92, items: [
      { art: 'mushroom-slice', x: 38, y: 40, s: .7 }, { art: 'tomato-quarter', x: 62, y: 42, s: .7, r: 40 },
      { art: 'cheese-melted', x: 48, y: 60, s: .8 }, { art: 'parsley', x: 64, y: 62, s: .8 }] },
    steps: [
      { type: 'crack', n: 3, wrong: ['potato', 'olive'], label: 'trois œufs' },
      { type: 'add', src: 'milk', n: 1, base: { kind: 'liquid', color: '#fbf6ea' }, fs: .6, wrong: ['water', 'honey'], label: 'un peu de lait' },
      { type: 'mix', batter: '#ffd75e', label: 'on bat les œufs' },
      { type: 'cut', src: 'mushroom', res: 'mushroom-slice', label: 'le champignon',
        stages: [['mushroom'], ['mushroom-slice', 'mushroom-slice'], N('mushroom-slice', 4)] },
      { type: 'cut', src: 'tomato', res: 'tomato-quarter', label: 'la tomate',
        stages: [['tomato'], ['tomato-half', 'tomato-half'], Q4('tomato-quarter')] },
      { type: 'pour', to: 'pan', base: { kind: 'omelette', t: 0 }, fs: .92, carry: true, label: 'dans la poêle' },
      { type: 'grate', src: 'cheese', res: 'cheese-shred', n: 3, label: 'on râpe le fromage' },
      { type: 'cook', with: 'stove', time: 7, flip: true, after: 'plate', melt: { 'cheese-shred': 'cheese-melted' }, label: 'on fait cuire' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'parsley', res: 'parsley' }, { src: 'tomato', res: 'tomato-quarter' },
        { src: 'olive', res: 'olive-ring' }, { src: 'cheese', res: 'cheese-shred' }] },
    ],
  },
  {
    id: 'tarte-fraises', name: 'Tarte aux fraises', color: '#e8323f', level: 3,
    start: { type: 'plate', base: { kind: 'dough', t: 0 }, fs: .45 },
    preview: { type: 'plate', base: { kind: 'dough', t: 1 }, fs: 1, sauce: { kind: 'custard' }, ss: .84,
      items: RING('strawberry-half', 8).concat([{ art: 'mint', x: 50, y: 50, s: .8 }]) },
    steps: [
      { type: 'roll', fs: 1, label: 'on étale la pâte' },
      { type: 'cook', with: 'oven', time: 6, label: 'on cuit la pâte' },
      { type: 'spread', src: 'cream', sauce: { kind: 'custard' }, ss: .84, label: 'la crème' },
      { type: 'cut', src: 'strawberry', res: 'strawberry-half', ring: true, label: 'les fraises',
        stages: [N('strawberry', 4), ['strawberry-half', 'strawberry-half', 'strawberry', 'strawberry', 'strawberry'],
          ['strawberry-half', 'strawberry-half', 'strawberry-half', 'strawberry-half', 'strawberry', 'strawberry'], N('strawberry-half', 8)] },
      { type: 'add', src: 'blueberry', n: 2, res: 'blueberry', wrong: ['olive', 'grape-one'], label: 'les myrtilles' },
      { type: 'sift', src: 'sugar', n: 6, label: 'le sucre glace' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'mint', res: 'mint' }, { src: 'cream', res: 'cream-swirl' },
        { src: 'honey', res: 'honey-spot' }, { src: 'cherry', res: 'cherry' }] },
    ],
  },
  {
    id: 'smoothie', name: 'Smoothie', color: '#f06292', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'glass', base: { kind: 'batter', color: '#f7a1c0', t: 1 }, fs: .9, items: [
      { art: 'straw', x: 60, y: 40, s: 1.6, r: 20 }, { art: 'strawberry-half', x: 36, y: 40, s: .8 },
      { art: 'mint', x: 42, y: 62, s: .7 }, { art: 'banana-slice', x: 62, y: 64, s: .7 }] },
    steps: [
      { type: 'cut', src: 'banana', res: 'banana-slice', label: 'la banane',
        stages: [['banana'], ['banana-half', 'banana-half'], N('banana-slice', 6)] },
      { type: 'cut', src: 'strawberry', res: 'strawberry-half', label: 'les fraises',
        stages: [['strawberry', 'strawberry'], ['strawberry-half', 'strawberry-half', 'strawberry'], Q4('strawberry-half')] },
      { type: 'add', src: 'blueberry', n: 2, res: 'blueberry', wrong: ['grape-one', 'mushroom'], label: 'les myrtilles' },
      { type: 'squeeze', n: 2, base: { kind: 'juice' }, fs: .85, wrong: ['apple', 'tomato'], label: 'on presse les oranges' },
      { type: 'add', src: 'honey', n: 1, res: 'honey-spot', wrong: ['cheese', 'olive'], label: 'le miel' },
      { type: 'mix', tool: 'blender', batter: '#f7a1c0', label: 'on mixe' },
      { type: 'pour', to: 'glass', base: { kind: 'batter', color: '#f7a1c0', t: 1 }, fs: .9, label: 'dans le verre' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'straw', res: 'straw' }, { src: 'strawberry', res: 'strawberry-half' },
        { src: 'mint', res: 'mint' }, { src: 'banana', res: 'banana-slice' }] },
    ],
  },
  {
    id: 'brochettes-arc', name: 'Brochettes arc-en-ciel', color: '#3f51b5', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'plate', items: [
      { art: 'brochette-arc', x: 50, y: 34, s: 3.4, r: -20 }, { art: 'brochette-arc', x: 50, y: 52, s: 3.4, r: -20 },
      { art: 'brochette-arc', x: 50, y: 70, s: 3.4, r: -20 }] },
    steps: [
      { type: 'cut', src: 'banana', res: 'banana-slice', label: 'la banane',
        stages: [['banana'], ['banana-half', 'banana-half'], N('banana-slice', 6)] },
      { type: 'skewer', pattern: BROCHETTE_ARC, reps: 2, count: 3, to: 'plate', art: 'brochette-arc', label: 'dans l\'ordre !' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'chocolate', res: 'choc-spot' }, { src: 'honey', res: 'honey-spot' },
        { src: 'sprinkles', res: 'sprinkles' }, { src: 'mint', res: 'mint' }] },
    ],
  },
  {
    id: 'gateau-anniv', name: 'Gâteau d\'anniversaire', color: '#ab47bc', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'plate', base: { kind: 'sponge', t: 1 }, fs: 1, sauce: { kind: 'frosting' }, ss: .86, items: [
      { art: 'candle', x: 42, y: 40, s: 1 }, { art: 'candle', x: 58, y: 40, s: 1 }, { art: 'candle', x: 50, y: 34, s: 1 },
      { art: 'strawberry', x: 30, y: 58, s: .8 }, { art: 'strawberry', x: 70, y: 58, s: .8 }, { art: 'sprinkles', x: 50, y: 64, s: 1 }] },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, wrong: ['cheese', 'water'], label: 'la farine' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour', 'milk'], label: 'le sucre' },
      { type: 'crack', n: 3, wrong: ['potato'], label: 'trois œufs' },
      { type: 'add', src: 'butter', n: 1, res: 'butter-cube', wrong: ['cheese', 'sugar'], label: 'le beurre' },
      { type: 'add', src: 'milk', n: 1, base: { kind: 'liquid', color: '#fbf6ea' }, fs: .92, wrong: ['water', 'honey'], label: 'le lait' },
      { type: 'mix', batter: '#f3d59a', label: 'on mélange' },
      { type: 'pour', to: 'mold', base: { kind: 'sponge', t: 0 }, fs: .94, label: 'dans le moule' },
      { type: 'cook', with: 'oven', time: 8, after: 'plate', label: 'au four' },
      { type: 'spread', src: 'cream', sauce: { kind: 'frosting' }, ss: .86, label: 'le glaçage' },
      { type: 'add', src: 'strawberry', n: 4, res: 'strawberry', wrong: ['tomato'], label: 'les fraises' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'candle', res: 'candle' }, { src: 'sprinkles', res: 'sprinkles' },
        { src: 'cherry', res: 'cherry' }, { src: 'chocolate', res: 'choc-spot' }] },
    ],
  },
);

/*
  Gestes de préparation avancés (gestes.js) :
    crack   : casser n œufs sur le bord du bol (poser l'œuf, 2 tapes) ; wrong = intrus sur l'étagère
    grate   : râper src (fromage, carotte) ; res = copeaux, n = nombre de tas qui tombent dans le plat
    squeeze : presser n demi-oranges (poser sur le presse-agrumes, tourner 2 tours) ; base/fs = le jus obtenu
    stamp   : découper n formes (res) à l'emporte-pièce dans la pâte étalée, puis les poser sur to (plaque)
    sift    : vider src dans la passoire puis la secouer au-dessus du plat (sucre glace)
*/
RECIPES.push(
  {
    id: 'carottes', name: 'Carottes râpées', color: '#ff8c1a', level: 2,
    start: { type: 'bowl' },
    preview: { type: 'bowl', base: { kind: 'juice' }, fs: .5, items: [
      { art: 'carrot-shred', x: 40, y: 40, s: 1.2 }, { art: 'carrot-shred', x: 60, y: 56, s: 1.2, r: 90 },
      { art: 'carrot-shred', x: 44, y: 62, s: 1.1, r: 40 }, { art: 'raisin', x: 62, y: 36, s: .7 }, { art: 'parsley', x: 50, y: 50, s: .8 }] },
    steps: [
      { type: 'grate', src: 'carrot', res: 'carrot-shred', n: 5, label: 'on râpe la carotte' },
      { type: 'squeeze', n: 1, base: { kind: 'juice' }, fs: .5, wrong: ['apple'], label: 'on presse l\'orange' },
      { type: 'add', src: 'honey', n: 1, res: 'honey-spot', wrong: ['sauce-jar', 'milk'], label: 'le miel' },
      { type: 'mix', label: 'on mélange' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'grape', res: 'raisin' }, { src: 'parsley', res: 'parsley' },
        { src: 'apple', res: 'apple-quarter' }, { src: 'blueberry', res: 'blueberry' }] },
    ],
  },
  {
    id: 'sables', name: 'Sablés étoiles', color: '#f4a300', level: 3,
    start: { type: 'bowl' },
    preview: { type: 'sheet', items: COOKIE_SPOTS.map(([x, y]) => ({ art: 'star-cookie', x, y, s: 1.15 }))
      .concat([{ art: 'sugar-dust', x: 40, y: 40, s: 1.6 }, { art: 'sugar-dust', x: 62, y: 62, s: 1.6 }]) },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, wrong: ['sugar', 'cheese'], label: 'la farine' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour', 'water'], label: 'le sucre' },
      { type: 'add', src: 'butter', n: 1, res: 'butter-cube', wrong: ['cheese', 'egg'], label: 'le beurre' },
      { type: 'crack', n: 1, wrong: ['potato', 'butter'], label: 'un œuf' },
      { type: 'mix', batter: '#ecd3a0', label: 'on pétrit' },
      { type: 'pour', to: 'plate', base: { kind: 'dough', t: 0 }, fs: .45, label: 'sur l\'assiette' },
      { type: 'roll', fs: 1, label: 'on étale la pâte' },
      { type: 'stamp', n: 6, res: 'star-raw', to: 'sheet', label: 'les étoiles' },
      { type: 'cook', with: 'oven', time: 7, melt: [[.4, { 'star-raw': 'star-mid' }], [.8, { 'star-mid': 'star-cookie' }]], label: 'au four' },
      { type: 'sift', src: 'sugar', n: 6, label: 'le sucre glace' },
    ],
  },
);

/*
  Recettes du 29/11/2026, avec les nouveaux ustensiles (gestes : ustensiles.js) :
    peel   : éplucher n fruits src à l'économe (4 bandes de peau chacun) ; ils deviennent src + '-peeled'
    mash   : écraser au presse-purée (n appuis) ; les morceaux disparaissent, base = ce qu'on obtient
    whip   : fouetter la crème liquide du bol ; elle devient chantilly (base 'whipped'), fs = volume final
    scoop  : une boule de chaque parfum de flavors (bacs 'tub-…', boules 'ice-…') dans le récipient
    pipe   : n rosettes de chantilly à la poche à douille ; spots = places [x, y] (sinon en couronne)
    waffle : cuire au gaufrier (après un pour to: 'waffle') ; after = où on sert la gaufre
  Chacune est rangée dans la liste après la dernière recette de même niveau (l'ordre des cartes connu ne bouge pas).
*/
const byLevel = r => { const i = RECIPES.map(x => x.level || 1).lastIndexOf(r.level || 1); RECIPES.splice(i + 1, 0, r); };
[
  {
    id: 'coupe-glacee', name: 'Coupe glacée', color: '#ff7eb6',
    start: { type: 'coupe' },
    preview: { type: 'coupe', items: [
      { art: 'ice-vanilla', x: 34, y: 60, s: 1 }, { art: 'ice-strawberry', x: 66, y: 60, s: 1 }, { art: 'ice-chocolate', x: 50, y: 2, s: 1 },
      { art: 'cream-swirl', x: 50, y: 56, s: .8 }, { art: 'cherry', x: 50, y: 48, s: .85 }] },
    steps: [
      { type: 'scoop', flavors: ['vanilla', 'strawberry', 'chocolate'], label: 'trois boules' },
      { type: 'pipe', n: 3, spots: [[50, 54], [40, 42], [60, 42]], label: 'la chantilly' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'cherry', res: 'cherry' }, { src: 'chocolate', res: 'choc-spot' },
        { src: 'sprinkles', res: 'sprinkles' }, { src: 'strawberry', res: 'strawberry-half' }] },
    ],
  },
  {
    id: 'fraises-chantilly', name: 'Fraises chantilly', color: '#e8476a', level: 2,
    start: { type: 'bowl' },
    preview: { type: 'bowl', base: { kind: 'whipped', t: 1 }, fs: .95, items: [
      { art: 'strawberry-half', x: 36, y: 40, s: .9, r: -20 }, { art: 'strawberry-half', x: 62, y: 42, s: .9, r: 25 },
      { art: 'strawberry-half', x: 50, y: 64, s: .9 }, { art: 'mint', x: 50, y: 46, s: .8 }] },
    steps: [
      { type: 'add', src: 'cream', n: 1, base: { kind: 'liquid', color: '#f6e9c9' }, fs: .6, wrong: ['milk', 'water'], label: 'la crème' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour'], label: 'le sucre' },
      { type: 'whip', fs: .95, label: 'on fouette' },
      { type: 'cut', src: 'strawberry', res: 'strawberry-half', label: 'les fraises',
        stages: [N('strawberry', 3), ['strawberry-half', 'strawberry-half', 'strawberry', 'strawberry'],
          ['strawberry-half', 'strawberry-half', 'strawberry-half', 'strawberry-half', 'strawberry'], N('strawberry-half', 6)] },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'mint', res: 'mint' }, { src: 'blueberry', res: 'blueberry' },
        { src: 'chocolate', res: 'choc-spot' }, { src: 'sprinkles', res: 'sprinkles' }] },
    ],
  },
  {
    id: 'gaufres', name: 'Gaufres', color: '#d98c2b', level: 2,
    start: { type: 'bowl' },
    preview: { type: 'plate', base: { kind: 'waffle', t: 1 }, fs: .92, items: [
      { art: 'sugar-dust', x: 44, y: 44, s: 1.6 }, { art: 'strawberry-half', x: 62, y: 60, s: .9, r: 20 },
      { art: 'cream-swirl', x: 40, y: 62, s: .8 }, { art: 'choc-spot', x: 60, y: 38, s: .8 }] },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, wrong: ['sugar'], label: 'la farine' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour', 'cheese'], label: 'le sucre' },
      { type: 'crack', n: 2, wrong: ['potato'], label: 'deux œufs' },
      { type: 'add', src: 'milk', n: 1, base: { kind: 'liquid', color: '#fbf6ea' }, fs: .92, wrong: ['water'], label: 'le lait' },
      { type: 'mix', batter: '#f1d79a', label: 'on mélange' },
      { type: 'pour', to: 'waffle', base: { kind: 'waffle', t: 0 }, fs: .92, label: 'dans le gaufrier' },
      { type: 'waffle', time: 5, after: 'plate', label: 'on fait cuire' },
      { type: 'sift', src: 'sugar', n: 6, label: 'le sucre glace' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'strawberry', res: 'strawberry-half' }, { src: 'chocolate', res: 'choc-spot' },
        { src: 'cream', res: 'cream-swirl' }, { src: 'banana', res: 'banana-slice' }] },
    ],
  },
  {
    id: 'compote', name: 'Compote de pommes', color: '#8bbf2f', level: 3,
    start: { type: 'pot' },
    preview: { type: 'bowl', base: { kind: 'compote', t: .5 }, fs: .88, items: [
      { art: 'apple-quarter', x: 62, y: 40, s: .8, r: 30 }, { art: 'mint', x: 40, y: 58, s: .8 }] },
    steps: [
      { type: 'peel', src: 'apple', n: 2, label: 'on épluche les pommes' },
      { type: 'cut', src: 'apple-peeled', res: 'apple-cube', label: 'en morceaux',
        stages: [N('apple-peeled', 2), Q4('apple-peeled-half'), N('apple-cube', 8)] },
      { type: 'add', src: 'water', n: 1, base: { kind: 'liquid', color: '#e4f2fa' }, fs: .45, wrong: ['milk', 'honey'], label: 'un peu d\'eau' },
      { type: 'add', src: 'sugar', n: 1, res: 'sugar-pile', wrong: ['flour', 'cheese'], label: 'le sucre' },
      { type: 'cook', with: 'stove', time: 7, melt: { 'apple-cube': 'apple-soft' }, label: 'on fait cuire' },
      { type: 'mash', n: 6, base: { kind: 'compote', t: .4 }, label: 'on écrase' },
      { type: 'pour', to: 'bowl', base: { kind: 'compote', t: .5 }, fs: .85, label: 'dans le bol' },
    ],
  },
].forEach(byLevel);
