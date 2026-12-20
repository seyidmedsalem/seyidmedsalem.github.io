---
slug: pompe-garde-fous-firmware
title: Une pompe ne doit jamais tourner à vide : garde-fous dans le firmware
description: Les limites appliquées par la carte, quoi que demande le serveur.
date: 2026-12-20
category: IoT
tags: [ESP32, Sécurité, C++]
lang: fr
status: draft
---

## Contexte

Dans le projet d'arrosage, la pompe (relais sur GPIO 23) peut démarrer de trois façons : seuil automatique, commande manuelle depuis le tableau de bord, ou planification.

## Principe : la carte est la dernière ligne de défense

Le serveur borne déjà la durée demandée entre 1 et 60 s. Mais une commande peut être perdue ou erronée : le firmware applique donc ses propres limites.

```cpp
const unsigned long MAX_PUMP_RUN_MS = 30000;    // 30 secondes max
const unsigned long COOLDOWN_MS     = 60000;    // pause entre deux arrosages auto
```

## Les quatre garde-fous

1. Refus de démarrer si le capteur de niveau signale un réservoir vide.
2. Toute durée est plafonnée à 30 s.
3. Pendant l'arrosage, le niveau d'eau est vérifié à chaque tour de boucle : arrêt d'urgence s'il manque de l'eau.
4. Après un arrosage automatique (12 s), 60 s de pause avant le suivant, pour laisser l'eau s'infiltrer.

## Une incohérence trouvée en relisant

Le backend accepte jusqu'à 60 s alors que la carte coupe à 30 s. Une demande de 60 s ne donne donc que 30 s, sans que l'utilisateur le sache. L'historique est corrigé à l'arrêt grâce au message d'état de la pompe.

## À améliorer

Aligner la borne du serveur sur 30 s et l'afficher dans l'interface.
