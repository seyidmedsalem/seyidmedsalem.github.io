---
slug: mqtt-lwt-reconnexion-esp32
title: Savoir qu'un ESP32 est hors ligne : Last Will MQTT et reconnexion non bloquante
description: Comment le projet d'arrosage intelligent détecte la disparition d'une carte, côté broker et côté serveur.
date: 2026-12-20
category: IoT
tags: [MQTT, ESP32, Node.js]
lang: fr
status: draft
---

## Le problème

Une carte ESP32 publie l'humidité du sol toutes les 15 secondes. Si elle perd le Wi-Fi ou son alimentation, rien ne l'annonce : le tableau de bord continuerait d'afficher « en ligne ».

## Première ligne : le Last Will

À la connexion, la carte confie au broker un message qu'il publiera **à sa place** si la connexion se coupe sans déconnexion propre :

```cpp
connected = mqttClient.connect(DEVICE_ID, topicStatus.c_str(), 1, true, lwtPayload);
```

- QoS 1 : le message est livré au moins une fois.
- `retain = true` : un client qui s'abonne plus tard reçoit quand même le dernier statut.

Juste après la connexion, la carte publie elle-même `online`, aussi en message retenu.

## Deuxième ligne : ne jamais bloquer la boucle

La boucle `loop()` ne doit pas rester coincée sur le réseau, car elle gère aussi la pompe. Les tentatives sont espacées : Wi-Fi toutes les 10 s, MQTT toutes les 5 s.

> Limite : `connectWiFi()` attend jusqu'à 8 s. Pendant ce temps, la boucle est réellement bloquée.

## Troisième ligne : le serveur ne fait confiance à personne

Le Last Will peut ne jamais arriver (broker redémarré, réseau coupé des deux côtés). Le backend vérifie donc toutes les 45 s les appareils sans mesure depuis 2 minutes, les passe `offline` et crée une alerte.

## Ce que je retiens

- Un seul mécanisme ne suffit pas : le broker et le serveur se complètent.
- Le délai de détection côté serveur peut atteindre environ 2 min 45 s.

## À améliorer

Rendre la connexion Wi-Fi totalement asynchrone, et garder en mémoire les mesures prises hors ligne pour les renvoyer ensuite.
