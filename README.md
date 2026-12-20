# Portfolio de Seyid Ahmedsalem Cheikh — version 3

Site statique multipage, publié avec GitHub Pages : https://seyidmedsalem.github.io

Aucun framework ni étape de compilation côté serveur : HTML, CSS et JavaScript. Un petit script Python
génère les pages HTML à partir de modèles.

## Démarrer

```bash
python3 _tools/build.py --drafts     # aperçu local (brouillons du journal inclus, marqués « Brouillon »)
python3 -m http.server 8767          # puis ouvrir http://localhost:8767
```

Avant de publier :

```bash
python3 _tools/build.py              # version publique : aucun brouillon
```

Puis committer **tous** les fichiers générés (index.html, */index.html, sitemap.xml, data/journal.json, js/media.js).

## Structure

| Dossier / fichier | Rôle | Publié ? |
|---|---|---|
| `_src/shell.html`, `_src/pages/*.html` | modèles des pages | non |
| `_src/media.json` | captures et vidéos attendues par projet | non |
| `_content/journal/*.md` | articles du journal (Markdown) | non |
| `_tools/build.py` | générateur | non |
| `_docs/` | guides et rapports | non |
| `js/i18n.js`, `js/content-extra.js`, `js/content-v3.js` | textes FR/EN/AR et données du profil | oui |
| `js/content-stories.js` | études techniques | oui |
| `js/core.js` | langue, modes, préférences, menu, chargement différé | oui |
| `js/datalab/` | les 7 modules du Data Lab | oui |
| `css/global.css`, `css/sections.css`, `css/v3.css` | styles | oui |
| `assets/brand/` | logo SAC, favicons, image de partage | oui |

Les dossiers qui commencent par `_` ne sont pas servis par GitHub Pages (Jekyll les ignore).
**Ne jamais ajouter de fichier `.nojekyll`**, sinon ils deviendraient publics.

## Guides

- [Maintenance](_docs/GUIDE-maintenance.md)
- [Ajouter un projet](_docs/GUIDE-ajouter-un-projet.md)
- [Publier un article](_docs/GUIDE-publier-un-article.md)
- [Modifier mes informations](_docs/GUIDE-modifier-mes-infos.md)
- [Configurer le formulaire de contact](_docs/GUIDE-formulaire.md)
- [Fichiers à fournir](_docs/RESSOURCES-MANQUANTES.md)
- [Historique des versions](_docs/CHANGELOG.md)

## Règles du projet

- Aucune clé d'API dans le site. L'assistant SEYID AI est entièrement local.
- Aucun numéro de téléphone publié, ni dans le site, ni dans le CV, ni dans la vCard.
- Rien d'inventé : projets, résultats, certifications, niveaux et chiffres viennent du profil réel ou des dépôts.
- Les dépôts privés ne sont pas montrés.
