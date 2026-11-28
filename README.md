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
