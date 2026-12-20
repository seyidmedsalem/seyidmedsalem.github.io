---
slug: feign-degradation-controlee
title: Répondre quand même : dégradation contrôlée avec Feign
description: Le détail d'un match reste disponible même si un service voisin tombe.
date: 2026-12-20
category: Microservices
tags: [OpenFeign, Résilience, Spring Boot]
lang: fr
status: draft
---

## Le problème

`GET /matchs/{id}/detail` assemble le match, ses deux équipes et son tournoi, venant de trois services. Si l'un ne répond pas, l'exception Feign ferait échouer toute la réponse.

## La solution

Le match est stocké localement : on le renvoie toujours, et les appels distants sont entourés d'un `try/catch`.

```java
res.put("match", m);
try {
    EquipeDTO e1 = equipeClient.getEquipeById(m.getIdEquipe1());
    EquipeDTO e2 = equipeClient.getEquipeById(m.getIdEquipe2());
    TournoiDTO t = tournoiClient.getTournoiById(m.getIdTournois());
    ...
} catch (Exception ex) {
    res.put("warning", "Impossible de récupérer certains détails via Feign: " + ex.getMessage());
}
```

## Les limites

- Les trois appels partagent un seul bloc : si le tournoi échoue, les équipes déjà obtenues sont perdues.
- Le message d'exception brut est renvoyé au client.
- Aucun délai d'attente propre n'est configuré.

## À améliorer

Un `try/catch` par appel ou un fallback Resilience4j, des délais explicites, et un avertissement neutre.
