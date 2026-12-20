# Guide de maintenance

## Le cycle habituel

1. Modifier les fichiers sources (`_src/`, `_content/`, `js/content-*.js`, `css/`).
2. `python3 _tools/build.py --drafts` puis `python3 -m http.server 8767` pour vérifier.
3. `python3 _tools/build.py` (sans `--drafts`) juste avant de publier.
4. Committer et pousser sur `main` : GitHub Pages met le site à jour en une à deux minutes.

Le générateur ajoute un numéro de version (`?v=AAAAMMJJhhmmss`) à chaque fichier CSS et JS : les visiteurs
reçoivent toujours la dernière version, sans vider leur cache.

## Pages et menu

La liste des pages est dans `_tools/build.py` (tableau `PAGES`) : chemin, modèle, titre, description, scripts.
Le menu est dans `_src/shell.html`. Il se replie automatiquement (version serrée, puis hamburger) quand la place
manque : il n'y a aucune largeur à régler à la main.

## Textes et langues

Chaque texte existe en français, anglais et arabe. Les clés se trouvent dans `js/i18n.js`, `js/content-extra.js`
et `js/content-v3.js`. Une clé terminée par `.rec` remplace la clé normale en mode recruteur.
Si vous ajoutez une clé, ajoutez-la dans les trois langues.

## Qualité d'affichage

Trois niveaux (Économique, Standard, Haute) dans les réglages (icône engrenage). Par défaut :
Économique sur téléphone ou petit processeur (planète en SVG, pas de Three.js sur l'accueil), Standard ailleurs.

## Anciennes adresses

Les anciennes ancres de la version 1 (`#projet/…`, `#playground`, `#experiences`…) sont redirigées par
`js/boot.js`, et `/projet/<slug>` par `404.html`.

## Vérifications recommandées après une modification

- Pas de défilement horizontal à 320 px, 390 px et 768 px, en français et en arabe.
- Le menu ne chevauche pas le logo à 1280 px.
- Console du navigateur sans erreur.
