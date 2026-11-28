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

## Comment l'enfant est guidée (sans texte ni voix)

- L'ourson montre une **carte-image** : ingrédient → récipient, avec des points pour compter.
- Une **flèche animée** va de l'objet à prendre vers l'endroit où le poser, qui **pulse** en pointillés.
- Une **main** montre le geste au début de chaque étape et revient après 4 s sans action.
- Une simple **tape** suffit partout (glisser marche aussi).
- Chaque transformation a un résultat visible : œuf cassé, pâte qui devient lisse, crêpe qui dore, gâteau qui brunit et se fissure, fromage qui fond…

## Pour les parents

- Bouton maison : **2 tapes** pendant une recette (évite de quitter par erreur).
- Bouton main (en haut à droite) : rejoue la démonstration du geste.
- Changer le prénom : `PRENOM` dans `recipes.js`.
- Ajouter une recette : `recipes.js` (les dessins disponibles sont dans `art.js`).
- Après une modification, incrémenter `VERSION` dans `sw.js` pour que la tablette recharge la nouvelle version.

## Fichiers

- `index.html`, `style.css` : page et décor
- `art.js` : tous les dessins (SVG style livre d'enfant)
- `recipes.js` : les recettes
- `steps.js` : le fonctionnement de chaque étape (ajouter, couper, mélanger, verser, cuire, décorer)
- `game.js` : écrans, plat, repères visuels, glisser-déposer
- `manifest.json`, `sw.js`, `icons/` : mode appli tablette et hors ligne
