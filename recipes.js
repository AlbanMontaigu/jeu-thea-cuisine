/* Prénom affiché (modifiable) */
const PRENOM = 'Théa';

/*
  Chaque recette :
    start   : le récipient de départ { type: 'bowl' | 'plate', base, fs }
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
      { art: 'banana-slice', x: 62, y: 36, s: .8 }, { art: 'choc-drops', x: 40, y: 62, s: .9 }] },
    steps: [
      { type: 'add', src: 'flour', n: 1, base: { kind: 'flour' }, fs: .55, label: 'la farine' },
      { type: 'add', src: 'egg', n: 2, res: 'egg-cracked', label: 'deux œufs' },
      { type: 'add', src: 'milk', n: 1, base: { kind: 'liquid', color: '#fbf6ea' }, fs: .92, label: 'le lait' },
      { type: 'mix', batter: '#f3dc9c', label: 'on mélange' },
      { type: 'pour', to: 'pan', base: { kind: 'crepe', t: 0 }, fs: .94, label: 'dans la poêle' },
      { type: 'cook', with: 'stove', time: 6, flip: true, after: 'plate', label: 'on fait cuire' },
      { type: 'decorate', label: 'on décore', toppings: [
        { src: 'strawberry', res: 'strawberry-half' }, { src: 'chocolate', res: 'choc-drops' },
        { src: 'banana', res: 'banana-slice' }, { src: 'honey', res: 'honey-drizzle' }] },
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
      { art: 'mushroom-slice', x: 60, y: 36, s: .7 }, { art: 'olive-ring', x: 38, y: 60, s: .6 }, { art: 'olive-ring', x: 52, y: 50, s: .5 }] },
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
      { art: 'strawberry-half', x: 56, y: 60, s: .8 }, { art: 'blueberry', x: 38, y: 60, s: .7 }, { art: 'mint', x: 50, y: 48, s: .6 }] },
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
