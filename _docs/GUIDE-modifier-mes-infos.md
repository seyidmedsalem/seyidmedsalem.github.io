# Modifier mes informations

| Information | Fichier | Où |
|---|---|---|
| Formation | `js/i18n.js` | tableau `education` |
| Stages | `js/i18n.js` | tableau `experiences` |
| Compétences | `js/i18n.js` | tableau `skills` |
| Langues parlées | `js/i18n.js` | tableau `langs` |
| Centres d'intérêt | `js/i18n.js` | objet `hobbies` |
| Textes de l'accueil, des cartes de projets et d'Explorer | `js/content-v4.js` | clés `hero.*`, `pjs.*`, `tl.*`, `sk4.*`, `ct.*`, `ex.*` |
| Étapes du parcours (Nouakchott → Rabat) | `js/content-extra.js` | `voyage`, `steps` |
| Modules du Master | `js/content-extra.js` | `sems` |
| Documents publics (CV…) | `js/content-v3.js` | `CONTENT.documents` |
| Carte de visite (rôle, formation, ville) | `js/holo-card.js` | objet `S` |
| LinkedIn, GitHub | `_src/shell.html`, `_src/pages/home.html`, `js/holo-card.js` | liens |
| CV en PDF | `cv-seyid-cheikh.pdf` | remplacer le fichier (sans numéro de téléphone) |

## L'adresse e-mail

Elle n'est écrite qu'à un seul endroit : l'attribut `data-mail` du lien e-mail dans `_src/shell.html`.
Tout le reste du site (bouton Copier, formulaire, assistant, vCard) la lit depuis ce lien.

## L'assistant SEYID AI

Il ne répond qu'à partir des données ci-dessus : mettre à jour le profil met aussi à jour ses réponses.
Ses phrases fixes sont dans `js/assistant.js`, objet `R`.

## Après chaque modification

Relancez `python3 _tools/build.py`, vérifiez en français, anglais et arabe, puis publiez.
