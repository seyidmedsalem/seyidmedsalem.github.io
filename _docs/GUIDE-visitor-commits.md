# Visitor Commits : comment ça marche

> Depuis la 9.4, le mur des visiteurs n'est plus affiché : il vivait dans la version détaillée, supprimée. `data/commits.json` et `_tools/commits.py` sont gardés.

Les visiteurs laissent un mot sur l'accueil, section « Laissez votre empreinte. ». Le site est statique (GitHub Pages) : il n'a pas de base de données. Le chemin d'une empreinte est donc celui-ci.

1. Le visiteur écrit un message (3 à 140 caractères), un nom s'il le veut, et choisit une réaction.
2. Le navigateur contrôle le texte et l'envoie à Formspree, avec la même adresse que le formulaire de contact (`_config/contact.json`).
3. Tu reçois un e-mail « Visitor Commit abc1234 ». Le visiteur voit son empreinte sur son appareil, marquée « En attente de relecture ».
4. Tu relis. Si le message te convient, tu l'ajoutes au fichier `data/commits.json`, puis tu mets le site en ligne. Tout le monde le voit.

## Publier une empreinte

Copie le champ `commit` de l'e-mail (la ligne qui commence par `{` et finit par `}`), puis :

```bash
cd ~/Portfolio/v3 && python3 _tools/commits.py ajouter 'COLLE LA LIGNE ICI'
```

Si le message contient une apostrophe `'`, remplace-la par `'\''` dans la commande.

Voir la liste :

```bash
cd ~/Portfolio/v3 && python3 _tools/commits.py liste
```

Retirer une empreinte, par exemple si son auteur le demande :

```bash
cd ~/Portfolio/v3 && python3 _tools/commits.py retirer abc1234
```

## Protections en place

- **Relecture** : rien n'apparaît pour les autres visiteurs avant ton accord.
- **Contrôle** : longueur, caractères invisibles, réaction connue, date lisible. Les liens et les balises sont refusés. Le même contrôle est refait par `_tools/commits.py`, qui recalcule aussi l'identifiant : un texte modifié est refusé.
- **Injection** : les textes sont toujours affichés comme du texte, jamais comme du code.
- **Spam** : champ piège, trois secondes au moins sur la page, dix minutes entre deux envois, trois envois par jour et par appareil. Un robot décidé peut contourner les limites de l'appareil ; Formspree filtre alors de son côté.
- **Vie privée** : aucune adresse e-mail demandée, aucun traceur. L'empreinte en attente reste dans la mémoire du navigateur du visiteur.

## Limites

- Le quota mensuel de Formspree est partagé avec le formulaire de contact. S'il est atteint, le visiteur lit un message clair et rien n'est perdu à l'écran.
- La publication n'est pas immédiate. Pour qu'elle le soit, il faudrait un petit service avec une base de données (par exemple un Worker Cloudflare avec D1), donc un compte à créer et à surveiller.
