---
slug: docker-compose-depends-on-healthcheck
title: depends_on n'attend pas que le service soit prêt
description: Ordre de démarrage de six microservices avec Docker Compose, et ce qu'il ne garantit pas.
date: 2026-12-20
category: DevOps
tags: [Docker, Docker Compose, Spring Boot]
lang: fr
status: draft
---

## Ce que fait le fichier

Dans le projet de tournois, `docker-compose.yml` déclare l'ordre de démarrage :

```yaml
match-service:
  ports:
    - "7773:7773"
  depends_on:
    - equipe-service
    - tournoi-service
    - discovery-service
    - config-service
```

## Le piège

Sans healthcheck, `depends_on` attend que le **conteneur** démarre, pas que l'**application** soit prête. Un service Spring Boot peut mettre plusieurs secondes à démarrer : un voisin peut donc arriver avant qu'Eureka accepte les inscriptions.

## La correction possible

```yaml
discovery-service:
  healthcheck:
    test: ["CMD", "curl", "-f", "http://localhost:8761/actuator/health"]
    interval: 10s
    retries: 10
match-service:
  depends_on:
    discovery-service:
      condition: service_healthy
```

Cela suppose qu'Actuator soit exposé et que `curl` existe dans l'image : à vérifier avant d'appliquer.

## Ce que je retiens

L'ordre de démarrage n'est pas la disponibilité. Les services doivent aussi savoir réessayer.
