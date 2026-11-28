# La cuisine de Théa

Petit jeu de cuisine pour une enfant de 3 ans, pensé pour la tablette.
HTML / CSS / JavaScript pur : aucune installation, aucun son, aucune lecture nécessaire.

## Jouer

- Sur ordinateur : double-clic sur `index.html`.
- Sur tablette : héberger le dossier (par ex. GitHub Pages), ouvrir l'adresse puis « Ajouter à l'écran d'accueil ».
  Le jeu s'ouvre alors en plein écran comme une appli et fonctionne hors ligne.

## Recettes

| Recette | Étapes |
|---|---|
| Crêpes | farine, œufs (cassés), lait → mélanger → verser dans la poêle → allumer le feu → retourner → décorer |
| Gâteau | farine, œufs, beurre, chocolat → mélanger → verser dans le moule → four → démouler → décorer |
| Pizza | sauce tomate, fromage râpé, champignons en lamelles, olives en rondelles → four (le fromage fond) |
| Salade de fruits | couper banane (rondelles), fraises (moitiés), pomme (quartiers) → jus d'orange → mélanger → décorer |

Recettes plus difficiles (une toque sur la carte de l'accueil). De mauvais ingrédients sont mélangés aux bons sur l'étagère : il faut regarder la carte de l'ours.

| Recette | Étapes |
|---|---|
| Cookies | farine, sucre, beurre, œufs, pépites → mélanger (les pépites restent) → 6 boules sur la plaque → four (les cookies dorent) |
| Soupe | eau dans la marmite → couper carotte, pomme de terre, tomate → cuire (l'eau devient bouillon) → mixer → verser dans le bol → décorer |
| Tarte aux pommes | étaler la pâte au rouleau → étaler la compote → couper la pomme en tranches (rangées en rond) → sucre → four |
| Brochettes | couper la banane → enfiler fraise, banane, raisin **dans l'ordre** montré par l'ours (2 brochettes) → décorer |

Recettes de chef (deux toques) : 3 à 11 étapes, des intrus presque partout (parfois l'ingrédient de l'étape d'avant).

| Recette | Étapes |
|---|---|
| Pizza du chef | farine, eau → pétrir → sur l'assiette → étaler au rouleau → sauce étalée → couper la tomate → fromage → olives → four |
| Cupcakes | farine, sucre, œufs, beurre, lait → mélanger → 6 moules → four (ils gonflent) → décorer |
| Omelette | 3 œufs, lait → battre → couper champignon et tomate → dans la poêle (les légumes suivent) → fromage → cuire et retourner → décorer |
| Tarte aux fraises | étaler la pâte → la cuire → crème → couper 4 fraises (rangées en rond) → sucre → myrtilles → décorer |
| Smoothie | couper banane et fraises → myrtilles, lait, miel → mixer → verser dans le verre → décorer (paille) |
| Brochettes arc-en-ciel | couper la banane → 3 brochettes au motif de 4 fruits (fraise, banane, raisin, myrtille) → décorer |
| Gâteau d'anniversaire | farine, sucre, 3 œufs, beurre, lait → mélanger → moule → four → glaçage → 4 fraises → bougies |

## Fin de recette

On mange le plat : chaque tape croque une bouchée (marque de dents) là où on tape ; au bout de 7 bouchées il ne reste que des miettes.

## Mise en page : jamais un bouton sur le jeu

- L'ours et sa carte ont leur bande à eux (à gauche en paysage, en bas en portrait) ; le jeu est dans `#stage` uniquement.
- Les boutons du kit (🌈, 🔄, plein écran) ont leurs coins réservés, placés par écran dans `style.css` (`body[data-screen=…]`).
- Chaque étape range ses éléments selon la taille réelle de la scène (`stageSize()`, `share()` dans `steps.js`).
- Contrôle : `npm i playwright-core` puis `node tools/overlap-check.js [--shots DIR]` : accueil, chaque étape de chaque recette et écran de fin, sur 6 tailles de tablette/téléphone ; dernière ligne `VERDICT: OK|FAIL`. À relancer après chaque ajout de recette ou de geste.

## Comment l'enfant est guidée (sans texte ni voix)

- L'ourson montre une **carte-image** : ingrédient → récipient, avec des points pour compter. Un mauvais ingrédient : l'ours fait « non » de la tête.
- **Bouton d'aide** (la main, en haut à droite) : une **flèche animée** va de l'objet à prendre vers l'endroit où le poser, qui **pulse**, et une **main** montre le geste.
  Ces aides n'apparaissent que sur demande ; si rien ne se passe pendant 10 s, le bouton d'aide se met à bouger.
  Pour les afficher tout le temps : `AIDE_AUTO = true` dans `game.js`.
- Une simple **tape** suffit partout (glisser marche aussi).
- Chaque transformation a un résultat visible : œuf cassé, pâte qui devient lisse, crêpe qui dore, gâteau qui brunit et se fissure, fromage qui fond…

## Pour les parents

- Bouton maison : **2 tapes** pendant une recette (évite de quitter par erreur).
- Changer le prénom : `PRENOM` dans `recipes.js`.
- Ajouter une recette : `recipes.js` (les dessins disponibles sont dans `art.js`).
- Après une modification, incrémenter `VERSION` dans `sw.js` pour que la tablette recharge la nouvelle version.

## Fichiers

- `index.html`, `style.css` : page et décor
- `art.js` : tous les dessins (SVG style livre d'enfant)
- `recipes.js` : les recettes
- `steps.js` : le fonctionnement de chaque étape (ajouter, couper, mélanger, verser, cuire, décorer, façonner, étaler, brochettes)
- `game.js` : écrans, plat, repères visuels, glisser-déposer
- `manifest.json`, `sw.js`, `icons/` : mode appli tablette et hors ligne

## Kit commun des jeux de Théa

`thea-kit.js` (copie de `workspace/projects/thea/thea-kit.js` côté OpenClaw) ajoute :
- un bouton 🌈 en bas à gauche pour revenir à la liste des jeux (https://thea.montaigu.org), 2 tapes pour éviter les sorties accidentelles ;
- un petit bouton 🔄 discret (blanc, pastille verte, en haut à droite ; la barre du jeu se décale pour lui laisser le coin) qui apparaît quand une nouvelle version est en ligne (vérification toutes les 60 s) ; une tape recharge le jeu ;
- un bouton plein écran (en haut à gauche sur l'accueil, à côté du 🌈 pendant une recette).
