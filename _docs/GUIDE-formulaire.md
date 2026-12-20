# Configurer le formulaire de contact

Sans configuration, le formulaire fonctionne déjà : il prépare le message dans la messagerie du visiteur
(lien `mailto:`). Pour un envoi direct, il faut un service gratuit. Aucune clé secrète n'est nécessaire dans le site.

## Formspree (recommandé)

1. Créez un compte sur formspree.io avec votre adresse e-mail.
2. Créez un formulaire : Formspree vous donne une adresse du type `https://formspree.io/f/abcdwxyz`.
3. Dans `_src/pages/contact.html`, collez-la dans l'attribut `data-endpoint` du formulaire :
   `<form id="form" … data-endpoint="https://formspree.io/f/abcdwxyz">`
4. Relancez `python3 _tools/build.py`, publiez, puis envoyez-vous un message de test.
5. Confirmez l'adresse lors du premier message (Formspree envoie un e-mail de vérification).

## FormSubmit (autre option)

Mettez `https://formsubmit.co/ajax/<votre-adresse>` dans `data-endpoint`. Le premier envoi déclenche un e-mail
d'activation à confirmer.

## Ce qui est déjà en place

- Vérification des champs, avec messages d'erreur dans les 3 langues.
- Anti-spam : champ caché piège et délai minimal avant envoi.
- État « Envoi en cours », délai d'attente de 15 s, message de réussite.
- En cas d'échec : le message est conservé, avec un bouton pour l'envoyer par e-mail ou copier l'adresse.
- Brouillon gardé dans le navigateur du visiteur s'il quitte la page.
