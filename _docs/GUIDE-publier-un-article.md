# Publier un article du journal

Les articles sont des fichiers Markdown dans `_content/journal/`.

## En-tête obligatoire

```
---
slug: mon-article
title: Titre de l'article
description: Une phrase de résumé (affichée dans la liste et pour les moteurs de recherche).
date: 2027-01-15
category: IoT
tags: [MQTT, ESP32]
lang: fr
status: draft
---
```

## Brouillon ou publié

- `status: draft` : l'article n'est généré **que** avec `python3 _tools/build.py --drafts`, avec un bandeau
  « Brouillon » et une balise `noindex`. Il n'est jamais dans la version publique.
- `status: published` : l'article est publié à la prochaine génération normale.

Les 7 articles fournis sont des **brouillons rédigés à partir du code de vos dépôts**. Relisez-les, corrigez-les
avec vos propres mots, puis passez-les en `published` un par un, seulement quand vous les validez.

Le générateur supprime à chaque fois les pages d'articles déjà générées : un brouillon vu en aperçu ne peut pas
rester par erreur dans la version publique.

## Markdown accepté

Titres `##` et `###` (ils forment le sommaire), paragraphes, listes, `**gras**`, `*italique*`, `code`,
blocs de code entre ``` (avec bouton Copier), citations `>`, tableaux `| … |`, liens `[texte](url)`.
