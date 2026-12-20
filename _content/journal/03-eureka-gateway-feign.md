---
slug: eureka-gateway-openfeign
title: Eureka, Gateway et OpenFeign : faire se parler des microservices Spring
description: Le rôle de chaque brique dans le projet de tournois sportifs.
date: 2026-12-20
category: Microservices
tags: [Spring Boot, Spring Cloud, Eureka, OpenFeign]
lang: fr
status: draft
---

## L'architecture

| Service | Port | Rôle |
|---|---|---|
| discovery-service (Eureka) | 8761 | annuaire des services |
| config-service | 9999 | configuration centralisée |
| gateway-service | 8888 | point d'entrée unique |
| equipe-service | 7771 | équipes |
| tournoi-service | 7772 | tournois |
| match-service | 7773 | matchs |

## Eureka : se trouver par son nom

Chaque service s'enregistre auprès d'Eureka. Les autres l'appellent par son **nom logique** (`equipe-service`), jamais par une adresse fixe.

## OpenFeign : un appel HTTP qui ressemble à une méthode

```java
@FeignClient(name = "equipe-service", path = "/equipes")
public interface EquipeFeignClient {
    @GetMapping("/{id}")
    EquipeDTO getEquipeById(@PathVariable("id") Long id);
}
```

Feign demande l'adresse à Eureka, envoie la requête et convertit la réponse JSON en `EquipeDTO`.

## La passerelle

Le client ne connaît qu'une adresse : la passerelle, qui route vers le bon service.

## Ce que je retiens

Un appel Feign reste un appel réseau : il peut échouer. C'est le sujet de l'article sur la dégradation contrôlée.
