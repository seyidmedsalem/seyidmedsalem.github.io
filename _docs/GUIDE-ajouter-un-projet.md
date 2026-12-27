# Ajouter un projet

## 1. Les données

Dans `js/i18n.js`, tableau `projects` : ajoutez un objet avec un `id` unique, le dépôt GitHub (`repo`),
le titre `t` et la description `d` en FR/EN/AR, et les `tags`.

Dans `js/content-extra.js`, objet `X`, ajoutez la fiche détaillée sous le même `id` :
`slug` (adresse de la page, ex. `mon-projet`), `cats` (filtres : `iot`, `web`, `java`, `micro`, `data`…),
contexte, problème, objectifs, solution, ma contribution, résultats, apprentissages, améliorations.

N'écrivez que des faits vérifiables dans le dépôt ou dans votre travail réel.

## 2. Les captures (facultatif)

1. Créez `assets/projets/<slug>/` et déposez les images en **WebP** (1600 px de large conseillé).
2. Déclarez-les dans `_src/media.json` avec un texte alternatif FR/EN/AR. Mettez `"main": true` sur l'image principale.
   Pour une vidéo : `"type": "video"`, fichier `.mp4` et une image `poster`.
3. Relancez le générateur. Seuls les fichiers **réellement présents** apparaissent ; une galerie vide n'est jamais affichée.

## 3. Une étude technique (facultatif)

Dans `js/content-stories.js`, ajoutez un objet avec `proj` égal à l'`id` du projet. Le bouton
« Décisions techniques » apparaît alors sur la page du projet.

## 4. Générer

`python3 _tools/build.py` ajoute le projet : sa fiche s'ouvre sur l'accueil, à l'adresse `/#projet/<slug>`.
