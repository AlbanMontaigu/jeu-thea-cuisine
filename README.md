# La cuisine de Théa

Petit jeu de cuisine pour une enfant de 3 ans, pensé pour la tablette.
HTML / CSS / SVG / JavaScript, animé avec GSAP (copié dans `vendor/`) : aucune installation, aucun son, aucune lecture nécessaire.
Conçu selon le framework commun des jeux de Théa (`docs/FRAMEWORK.md`).

## Jouer

- Sur ordinateur : double-clic sur `index.html`.
- Sur tablette : https://thea.montaigu.org/cuisine/ (Coolify, derrière Cloudflare Access). Pas de manifeste propre : on installe l'appli unique depuis l'accueil https://thea.montaigu.org (14/12/2026).
  Le jeu s'ouvre alors en plein écran comme une appli et fonctionne hors ligne.

## Recettes

| Recette | Étapes |
|---|---|
| Crêpes | farine, œufs (cassés), lait → mélanger → verser dans la poêle → allumer le feu → retourner → décorer |
| Gâteau | farine, œufs, beurre, chocolat → mélanger → verser dans le moule → four → démouler → décorer |
| Pizza | sauce tomate, fromage râpé, champignons en lamelles, olives en rondelles → four (le fromage fond) |
| Salade de fruits | couper banane (rondelles), fraises (moitiés), pomme (quartiers) → jus d'orange → mélanger → décorer |

Recettes plus difficiles (une toque sur la carte de l'accueil). De mauvais ingrédients sont mélangés aux bons dans les racks du meuble : il faut regarder la carte de l'ours.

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

Gestes de préparation avancés (`gestes.js`, ajoutés le 28/11/2026), utilisés dans les recettes 2 et 3 toques :

| Geste | Ce que fait l'enfant | Utilisé dans |
|---|---|---|
| `crack` casser les œufs | pose l'œuf sur le bord du bol, 1re tape il se fêle, 2e tape la coquille s'ouvre et l'œuf tombe | cookies, cupcakes, omelette, gâteau d'anniversaire, sablés |
| `grate` râper | frotte le morceau (fromage, carotte) de haut en bas sur la râpe ; les copeaux tombent dans le plat | pizza du chef, omelette, carottes râpées |
| `squeeze` presser | pose la demi-orange sur le presse-agrumes et tourne autour (2 tours) ; le jus coule goutte à goutte | smoothie, carottes râpées |
| `stamp` emporte-pièce | tape sur la pâte étalée : une étoile se découpe ; puis glisse chaque étoile sur la plaque | sablés étoiles |
| `sift` sucre glace | vide le sucre dans la passoire puis la secoue au-dessus du plat | tarte aux fraises, sablés étoiles |

Nouvelles recettes : **Carottes râpées** (une toque : râper, presser l'orange, miel, mélanger, décorer) et **Sablés étoiles** (deux toques, 10 étapes : farine, sucre, beurre, casser l'œuf, pétrir, étaler, emporte-pièce, four, sucre glace).

Nouveaux ustensiles et gestes (`ustensiles.js`, ajoutés le 29/11/2026) :

| Geste | Ustensile | Ce que fait l'enfant | Utilisé dans |
|---|---|---|---|
| `peel` éplucher | économe | frotte sur la pomme : une bande de peau part à chaque passage et tombe dans le bol à épluchures | compote |
| `mash` écraser | presse-purée | tape dans la marmite : les morceaux s'aplatissent, la compote se forme | compote |
| `whip` fouetter | fouet | frotte dans le bol : la crème liquide monte en chantilly | fraises chantilly |
| `scoop` servir | cuillère à glace | tape un bac (ou le glisse sur la coupe) : la cuillère racle, une boule part dans la coupe | coupe glacée |
| `pipe` décorer | poche à douille | tape sur le plat : une rosette de chantilly s'y pose | coupe glacée |
| `waffle` cuire | gaufrier | ferme le couvercle, attend que ça dore, l'ouvre : la gaufre va sur l'assiette | gaufres |

Nouvelles recettes : **Coupe glacée** (facile : trois boules, chantilly à la poche, décorer), **Fraises chantilly** (une toque : crème, sucre, fouetter, couper les fraises, décorer), **Gaufres** (une toque : farine, sucre, œufs, lait, mélanger, verser dans le gaufrier, cuire, sucre glace, décorer) et **Compote de pommes** (deux toques : éplucher 2 pommes, couper en morceaux, eau, sucre, cuire, écraser, verser dans le bol).

## Règles de réalisme

- **Verser** : le récipient d'arrivée est toujours **en bas**. Le bol monte au-dessus, penche vers lui (bord droit vers le bas) et passe devant ; le filet tombe du bec jusque dedans.
- **Four** : il faut d'abord **l'allumer** (le bouton du milieu appelle) ; la vitre rougit, le thermomètre monte, puis seulement on enfourne. Un plat posé dans un four froid est refusé (l'ours dit non). Au « Ding », le four s'éteint.
- **Plaque** : on pose la poêle puis on allume le feu.
- **Gaufrier** : on verse la pâte sur la plaque, on ferme le couvercle, on ouvre quand c'est doré (« Ding »).
- **Compote** : on épluche les pommes avant de les couper ; on les écrase une fois cuites.

## Fin de recette

On mange le plat comme une vraie bouchée : chaque tape croque le bord du côté où l'on tape (une demi-lune avec la marque des dents), et recroquer du même côté s'enfonce vers le centre ; les décorations prises dans la bouchée sont mangées ; au bout de 7 bouchées il ne reste que des miettes.

## Mise en page : jamais un bouton sur le jeu

- L'ours et sa carte ont leur bande à eux (à gauche en paysage, en bas en portrait), avec les boutons 🏠 👆 🌈 ⛶ 🔄 ; le jeu est dans `#stage` uniquement, sur toute la hauteur.
- Pas de frise des étapes (14/12/2026) : seul l'ours, avec sa carte, montre l'étape en cours.
- Les boutons du kit (🌈, 🔄, plein écran) ont leurs coins réservés, placés par écran dans `style.css` (`body[data-screen=…]`).
- Chaque étape range ses éléments selon la taille réelle de la scène (`stageSize()`, `share()` dans `steps.js`).
- Partie complète : `node tools/play-check.js [--only sables,carottes] [--size 1280x800]` joue chaque recette du début à la fin (tapes, glissés, tours), vérifie qu'aucune étape ne bloque, que le four froid refuse le plat et qu'en versant le bol est au-dessus et devant ; dernière ligne `VERDICT: OK|FAIL`. Il tape un objet une fois arrivé à sa place (fin de ses transitions CSS).
- Contrôle : `npm i playwright-core` puis `node tools/overlap-check.js [--shots DIR]` : accueil, chaque étape de chaque recette et écran de fin, sur 6 tailles de tablette/téléphone ; dernière ligne `VERDICT: OK|FAIL`. À relancer après chaque ajout de recette ou de geste. Les apparitions et rebonds GSAP (`data: 'pop'`) sont terminés d'un coup avant chaque mesure.

## Comment l'enfant est guidée (sans texte ni voix)

- L'ourson montre une **carte-image** : ingrédient → récipient, avec des points pour compter. Un mauvais ingrédient : l'ours fait « non » de la tête.
- **Bouton d'aide** (la main, en haut à droite) : une **flèche animée** va de l'objet à prendre vers l'endroit où le poser, qui **pulse**, et une **main** montre le geste.
  Ces aides n'apparaissent que sur demande ; si rien ne se passe pendant 10 s, le bouton d'aide se met à bouger.
  Pour les afficher tout le temps : `AIDE_AUTO = true` dans `game.js`.
- Pour déplacer un objet (ingrédient, bol, plat, décoration…), il faut le **glisser** à sa place ; une tape le fait juste sauter vers l'endroit où aller. Tourner, frotter, éplucher se font vraiment ; couper, casser l'œuf, appuyer sur un bouton restent des tapes.
- Chaque transformation a un résultat visible : œuf cassé, pâte qui devient lisse, crêpe qui dore, gâteau qui brunit et se fissure, fromage qui fond…

## Pour les parents

- Bouton maison : **2 tapes** pendant une recette (évite de quitter par erreur).
- Changer le prénom : `PRENOM` dans `recipes.js`.
- Ajouter une recette : `recipes.js` (les dessins disponibles sont dans `art.js`).
- Après une modification : `python3 ../jeux-thea/tools/build.py` (nouveau numéro de build, et `VERSION` de `sw.js` au même numéro) pour que la tablette propose la nouvelle version.

## Fichiers

- `index.html`, `style.css` : page, mise en page et décor (le CSS n'anime que le décor)
- `art.js` : tous les dessins (SVG style livre d'enfant) ; les ingrédients de départ listés dans `PAINTED` sont des images peintes (`art/ing/`)
- `art/` : graphismes peints par Gemini (14/12/2026, ≈ 525 Ko au total, mis en cache par le SW) : mur de cuisine (`wall-l` paysage, `wall-p` portrait), dessus du plan de travail (`worktop`, planches de bois répétées en hauteur, hauteur selon ce qui est posé dessus), meuble à racks sous le plan de travail (`cabinet`, étiré par border-image, + `plank` pour le 2e rack), tous les récipients vus de face un peu plongeants et posés sur le plan de travail (`bowl`, `plate`, `pan`, `mold`, `pot`, `sheet`, `coupe`, `glass`, `waffle` : ouverture décrite par `DISH` dans `steps.js`, même peinture sur la carte de l'ours), planche à découper et plaque vues de même, four (corps + porte qui s'ouvre), 10 ustensiles (`tool/`, couchés sur le plan de travail au repos) et les ingrédients détourés (`ing/`). Ce qui change d'état (pâte, morceaux, cuisson, bouchées, ours) reste en SVG/CSS. Sources, prompts et planches : `art-src/` (gitignoré) ; outils `tools/gpt-img.py` (génère ; `gemini-img.py` en secours, sur décision d'Alban) et `tools/cutout.py` (détoure une planche sur fond blanc)
- `recipes.js` : les recettes
- `game.js` : moteur — écrans, plat, l'ours et les aides, effets, et les briques GSAP communes (portée d'étape, glisser-déposer, vols)
- `steps.js` : positions, gestes communs (racks du meuble `shelfOf` / `pantryShelf`, frotter, tourner) et étapes de base (ajouter, couper, mélanger, verser, cuire, décorer)
- `gestes.js` : gestes de préparation (façonner, rouleau, étaler, brochettes, casser, râper, presser, emporte-pièce, sucre glace)
- `ustensiles.js` : gestes avec les ustensiles (économe, presse-purée, fouet, cuillère à glace, poche à douille, gaufrier)
- `vendor/` : GSAP 3.15.1 (cœur, Draggable, MotionPathPlugin) et canvas-confetti 1.9.4, copiés pour marcher hors ligne et derrière Cloudflare Access
- `manifest.json`, `sw.js`, `icons/` : mode appli tablette et hors ligne
- `tools/` : tests automatiques (partie complète, chevauchements) ; `tools/shot.js` = captures de relecture (accueil, recette, découpe, plaque, four froid/chaud, fin ; paysage, portrait, téléphone) dans `/tmp/cuisine-art/`

## Animations (GSAP)

- Tout ce qui réagit à l'enfant est animé par GSAP : prendre/glisser un ingrédient (Draggable), vols en arc (MotionPath), verser, retourner la crêpe, la main qui montre le geste, les étoiles, la cuisson (une animation de 0 à 1 qu'on met en pause pour retourner la crêpe).
- Chaque étape a sa portée (`gsap.context`) : en changeant d'étape tout s'arrête net, aucune minuterie ne déborde sur l'étape suivante.
- Mélanger et presser : on tourne autour du bol (Draggable « rotation » sur un pivot invisible). Rouler, étaler, râper, tamiser : l'outil suit le doigt (Draggable sur toute la scène).
- La fête de fin : confettis canvas-confetti.

## Kit commun des jeux de Théa

`thea-kit.js` (copie du kit dont la source est dans le dépôt `jeux-thea` ; ne pas la modifier ici) ajoute :
- un bouton 🌈 en bas à gauche pour revenir à la liste des jeux (https://thea.montaigu.org), une tape suffit ;
- la date du build en tout petit (tout en haut à droite) et un petit bouton 🔄 discret (blanc, pastille verte ; pendant une partie, dans la bande de l'ours) qui n'apparaît que si le serveur a un autre numéro de build (vérification toutes les 60 s) ; une tape recharge le jeu ;
- un bouton plein écran (en haut à gauche sur l'accueil, à côté du 🌈 pendant une recette).
