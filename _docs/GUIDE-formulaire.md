# Configurer le formulaire de contact

Sans configuration, le formulaire fonctionne déjà : il prépare le message dans la messagerie du visiteur
(lien `mailto:`). Pour un envoi direct, il faut un service gratuit. Aucune clé secrète n'est nécessaire dans le site.

## Le seul réglage : `_config/contact.json`

```json
{ "endpoint": "https://formspree.io/f/abcdwxyz" }
```

Puis `python3 _tools/build.py` et publication. Le build écrit cette adresse dans la page Contact
(`data-endpoint`, `action`, `method="post"`), donc l'envoi marche aussi si le JavaScript ne se charge pas.
Le dossier `_config/` n'est pas publié par GitHub Pages ; l'adresse, elle, est visible dans la page (c'est normal :
un identifiant Formspree est public par conception et ne permet que d'envoyer un message).

Le build **refuse** toute autre forme d'adresse, en particulier une adresse e-mail en clair.

## Paramètres externes à créer (Formspree, recommandé)

1. Créer un compte gratuit sur formspree.io (avec l'adresse qui doit recevoir les messages).
2. Créer un formulaire (« New form »). Formspree donne l'adresse `https://formspree.io/f/<identifiant>`.
3. Dans les réglages (« Settings ») :
   - **reCAPTCHA** (section « Spam protection ») : **désactiver**. Il renvoie vers une page intermédiaire, incompatible
     avec un envoi fait depuis la page : le site afficherait alors un échec.
   - **Restrict to Domain** (réglages du projet) : `seyidmedsalem.github.io`, sans `https://`.
   - Le filtre antispam de Formspree reste actif. Le site ajoute un champ piège `_gotcha` et bloque les envois en moins de 3 secondes.
4. Coller l'adresse dans `_config/contact.json`, reconstruire, publier.
5. Envoyer un vrai message depuis le site en ligne et vérifier qu'il arrive (regarder aussi les indésirables).
   Formspree demande de confirmer l'adresse e-mail. Tant que ce test n'est pas fait, l'envoi n'est pas considéré comme fonctionnel.

Offre gratuite relevée sur formspree.io/plans le 22/12/2026 : 50 messages par mois, historique de 30 jours.
Au-delà, le site affiche un message et propose l'e-mail.

Le texte de confidentialité, la note et le bouton changent tout seuls selon que l'adresse est renseignée ou non.

## FormSubmit (autre option)

FormSubmit envoie d'abord un e-mail d'activation, puis fournit un **jeton aléatoire** qui remplace l'adresse e-mail.
Utilisez uniquement la forme `https://formsubmit.co/ajax/<jeton>` : le build refuse l'adresse e-mail en clair.

## Ce qui est déjà en place (vérifié avec des réponses simulées le 22/12/2026)

- Champs envoyés : `name`, `email`, `subject`, `message`, et `_subject` (« Portfolio : <sujet> · <nom> »).
- Vérification des champs, messages d'erreur dans les 3 langues.
- Anti-spam : champ caché piège et délai minimal de 3 s.
- « Envoi en cours », délai d'attente de 15 s, message de réussite seulement après une réponse positive du service.
- En cas d'échec : le message reste dans le formulaire, avec un bouton pour l'envoyer par e-mail ou copier l'adresse.
- Brouillon gardé dans le navigateur du visiteur s'il recharge la page.
