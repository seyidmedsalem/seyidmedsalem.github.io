# Fichiers à fournir

Le site fonctionne sans ces fichiers : rien de vide n'est affiché. Chaque fichier ajouté apparaît
automatiquement à la prochaine génération.

## 1. Captures et vidéos des projets

Format conseillé : WebP, 1600 px de large ; vidéos MP4 (H.264) de moins de 15 Mo.
Uniquement de **vraies** captures de vos projets. Ne montrez ni mot de passe, ni clé, ni donnée personnelle.

| Fichier à créer | Type | Ce qu'il doit montrer |
|---|---|---|
| `assets/projets/arrosage-intelligent/dashboard.webp` | image principale | Tableau de bord React : humidité du sol, état de la pompe et historique |
| `assets/projets/arrosage-intelligent/montage-esp32.webp` | image | Montage réel : ESP32, capteur d'humidité, relais et pompe |
| `assets/projets/arrosage-intelligent/wokwi.webp` | image | Simulation du circuit dans Wokwi |
| `assets/projets/arrosage-intelligent/demo.mp4` | video | Démonstration vidéo : arrosage automatique déclenché par un sol sec |
| `assets/projets/arrosage-intelligent/demo-poster.webp` | image d'aperçu de la vidéo | première image de la vidéo ci-dessus |
| `assets/projets/tournois-sportifs/eureka.webp` | image principale | Tableau de bord Eureka : services équipe, tournoi et match enregistrés |
| `assets/projets/tournois-sportifs/gateway-requete.webp` | image | Requête passant par la Gateway (port 8888) vers le service match |
| `assets/projets/tournois-sportifs/docker-compose.webp` | image | Conteneurs lancés avec Docker Compose |
| `assets/projets/ecommerce-microservices/eureka.webp` | image principale | Tableau de bord Eureka du projet e-commerce |
| `assets/projets/ecommerce-microservices/commande-api.webp` | image | Création d'une commande via POST /api/orders |
| `assets/projets/ascenseur-intelligent/interface-swing.webp` | image principale | Interface Swing de la simulation d'ascenseur (5 étages) |
| `assets/projets/ascenseur-intelligent/demo.mp4` | video | Vidéo : arrivée des personnes et déplacement de l'ascenseur |
| `assets/projets/ascenseur-intelligent/demo-poster.webp` | image d'aperçu de la vidéo | première image de la vidéo ci-dessus |

Les projets « Gestion de pharmacie (Syskat) » et « NIC.mr » n'ont pas d'emplacement : il s'agit de travaux
de stage. N'ajoutez des captures que si l'entreprise l'autorise.

## 2. Formulaire de contact

L'adresse Formspree (`https://formspree.io/f/…`), voir le [guide du formulaire](GUIDE-formulaire.md).

## 3. Certifications et attestations (facultatif)

Aucune n'est publiée aujourd'hui. Si vous en avez, fournissez les PDF **publics** (sans numéro d'identité,
signature manuscrite ni coordonnées privées). Ils se déclarent dans `CONTENT.documents` (`js/content-v3.js`).

## 4. Photo (facultatif)

Le site n'utilise aucune photo : la carte de visite affiche le logo SAC. Si vous souhaitez une photo, fournissez
un portrait carré d'au moins 800 px.

## 5. CV en anglais (facultatif)

Seul le CV en français existe. Un CV anglais (sans téléphone) pourrait être ajouté à la page Documents.

## 6. Articles du journal

Les 7 brouillons de `_content/journal/` attendent votre relecture avant publication
(voir le [guide](GUIDE-publier-un-article.md)).
