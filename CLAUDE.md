# La cuisine de Théa

https://cuisine.montaigu.org — recettes guidées par un ours, sans texte ni son. 16 recettes (faciles, une toque, deux toques). Détail recette par recette et règles de réalisme : `README.md`.

## Fichiers (où chercher)

- `game.js` : **moteur** — écrans, plat, repères visuels, glisser-déposer maison `draggable()`.
- `steps.js` : une fonction par type d'étape (ajouter, couper, mélanger, verser, cuire, décorer…) ; `stageSize()`, `share()` pour placer selon la taille réelle.
- `gestes.js` : gestes avancés (casser, râper, presser, emporte-pièce, sucre glace).
- `recipes.js` : **contenu** — les recettes (données seulement). `PRENOM` ici.
- `art.js` : **dessins** SVG. Gros fichier : `grep -n`, jamais lu en entier.
- `style.css` : mise en page ; coins réservés des boutons par écran (`body[data-screen=…]`).
- `sw.js` : hors ligne. **Incrémenter `VERSION` après chaque modification.**
- `thea-kit.js` : copie du kit commun, ne pas modifier ici (FRAMEWORK § 9).
- `docs/FRAMEWORK.md` : copie synchronisée du framework.

## Règles propres à la cuisine

- L'ours et sa carte ont leur bande (gauche en paysage, bas en portrait) ; le jeu est dans `#stage` uniquement.
- Verser : le bol monte au-dessus du récipient, penche, passe devant ; le filet tombe dedans.
- Four : l'allumer d'abord ; un plat dans un four froid est refusé ; au « Ding » il s'éteint. Plaque : poêle d'abord, puis le feu.
- Fin de recette : on mange le plat, une bouchée par tape, 7 bouchées.
- Aides : bouton main (flèche animée + main qui montre le geste), il bouge après 10 s d'inactivité. `AIDE_AUTO` dans `game.js`.

## Tester (obligatoire avant mise en ligne)

- `node tools/play-check.js --only crepes,sables 2>&1 | tail -20` pendant le dev ; sans `--only` à la fin (lent : une recette par processus en parallèle si besoin).
- `node tools/overlap-check.js 2>&1 | tail -20` : chevauchements sur 6 tailles d'écran.

## Mise en ligne

`git push`, puis `python3 ~/.openclaw/scripts/coolify-deploy.py cuisine` (Coolify construit depuis le dépôt ; pas de webhook).

## Migration vers le framework (FRAMEWORK § 13)

Pas encore commencée. Ordre prévu : `vendor/` + balises script → **un** geste (« verser » ou « casser l'œuf ») en GSAP, lignes comptées avant/après, validé sur tablette → `draggable()` remplacé par Draggable → les autres gestes un par un → `setTimeout` remplacés par timelines / `delayedCall`.

<!-- COMMUN:DEBUT (bloc synchronisé depuis jeux-thea/docs/CLAUDE-commun.md, ne pas éditer ici) -->
## Consignes communes aux jeux de Théa

> Bloc synchronisé : source `jeux-thea/docs/CLAUDE-commun.md`. **Ne pas le modifier dans un jeu** : modifier la source, puis `python3 ../jeux-thea/tools/sync.py` (depuis un jeu) ou `python3 tools/sync.py` (depuis `jeux-thea`).
> Référence complète : `docs/FRAMEWORK.md` (copie synchronisée dans chaque dépôt). **La lire par section** (sommaire en tête), jamais en entière sans raison.

### Pour qui
Théa, **3 ans**, sur tablette. Elle ne lit pas.

### Règles de conception (Alban, non négociables) → FRAMEWORK § 3
- **Aucun texte à lire**, tout passe par l'image, l'animation et le geste.
- **Pas de voix de synthèse** (ni `speechSynthesis`, ni voix générée). Bruitages permis, mais le jeu reste compréhensible son coupé.
- **Jamais un bouton posé sur un élément de jeu**, ni un élément sur un autre (contrôlé par test).
- **Pas d'échec** : une erreur fait gigoter l'objet ou dire « non » au guide, rien de plus.
- **Gestes réalistes** : en versant, le récipient d'arrivée est en dessous ; le four s'allume avant d'enfourner ; etc.
- **Chaque geste a un résultat visible.** Une tape suffit partout, le glisser marche aussi.
- Grandes cibles (≈ 12 vmin min.), retour immédiat à chaque tape, aide visuelle si rien ne se passe (≈ 10 s).

### Pile technique → FRAMEWORK § 2, 5, 6
- **HTML + CSS + SVG + JS pur**, `<script>` classiques, pas de modules, pas d'outil de construction, pas de React/Vue.
- **GSAP 3.15.1** (cœur + Draggable + InertiaPlugin + MotionPathPlugin + Flip) pour toute animation qui réagit à l'enfant, tout enchaînement et tout glisser-déposer. Optionnels : Physics2DPlugin, MorphSVGPlugin.
- **Howler.js 2.2.4** pour les bruitages, **canvas-confetti 1.9.4** pour la fête de fin.
- Bibliothèques **copiées dans `vendor/`**, jamais chargées depuis un CDN (hors ligne + Cloudflare Access). Ajouter les nouveaux fichiers à `sw.js` et incrémenter `VERSION`.
- Phaser / KAPLAY / PixiJS : non (KAPLAY seulement pour un futur jeu d'action). Rive / Lottie : non.
- Kit commun `thea-kit.js` : **source dans `jeux-thea`**, copie dans chaque jeu, **jamais modifiée dans un jeu** (FRAMEWORK § 9).

### Économie de tokens (obligatoire) → FRAMEWORK § 12
1. Lire ce fichier, puis seulement la section utile de `docs/FRAMEWORK.md`.
2. **Ne jamais lire en entier** un fichier de contenu (dessins, recettes, tableaux) : `grep -n` puis lire autour.
3. **Ne jamais ouvrir `vendor/`, `node_modules/`.**
4. **Ne jamais réécrire ce que la pile fait** : glisser → Draggable ; enchaînement → `gsap.timeline()` ; attente → `gsap.delayedCall()` ; déplacement dans le DOM → Flip ; son → Howler. Un `pointermove` fait main ou des `setTimeout` en cascade = signal d'alerte.
5. Éditions ciblées, jamais réécrire un fichier entier. Un sujet par modification.
6. Tests : ne lire que la fin (`… 2>&1 | tail -20`), sous-ensemble pendant le dev, tout à la fin.
7. Le contenu est déclaratif : ajouter une recette ou un tableau ne touche pas au moteur.
8. Mettre à jour README + partie spécifique de ce `CLAUDE.md` quand la structure change.

### Tests et mise en ligne → FRAMEWORK § 10, 11
- **Aucune mise en ligne sans tests verts** (dernière ligne `VERDICT: OK`). `playwright-core` est installé dans `~/thea-jeux/node_modules` (Chrome : `/Applications/Google Chrome.app`).
- Les nouveaux dessins restent à valider par Alban sur la tablette.
- **Un `git push` ne met pas en ligne** : voir la commande propre au jeu ci-dessous.
- Commits en français, messages courts et parlants. Dépôts publics : jamais de secret, jamais `deploy.py` (local, gitignoré).
<!-- COMMUN:FIN -->
