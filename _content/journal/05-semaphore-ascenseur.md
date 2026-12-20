---
slug: semaphore-synchronized-ascenseur
title: Semaphore et synchronized : un ascenseur simulé avec des threads Java
description: Limiter la cabine à quatre personnes sans bloquer l'ascenseur.
date: 2026-12-20
category: Java
tags: [Java, Concurrence, Threads]
lang: fr
status: draft
---

## La simulation

Un thread ascenseur parcourt 5 étages. Un thread générateur crée une personne toutes les 1,5 s et la confie à un pool de 10 threads, qui l'ajoute à la file de son étage. Une fenêtre Swing affiche l'état.

## Deux outils, deux rôles

- `Semaphore(4)` : les places libres dans la cabine.
- `synchronized` sur chaque étage : une file n'est jamais modifiée par deux threads en même temps.

```java
synchronized(e){
    while(!e.file.isEmpty()){
        Personne p=e.file.peek();
        if(...même direction...){
            if(sem.tryAcquire()){
                cabine.add(p);
                e.file.poll();
            } else break;
        } else break;
    }
}
```

## Pourquoi tryAcquire et pas acquire

`acquire()` bloquerait l'ascenseur tant qu'aucune place ne se libère. Or c'est l'ascenseur lui-même qui libère les places en déposant les passagers : il se bloquerait pour toujours. `tryAcquire()` répond tout de suite, et la cabine pleine repart simplement.

## Limites

- L'interface lit les files sans verrou : l'affichage peut être brièvement décalé.
- La boucle s'arrête à la première personne qui va dans l'autre sens : celles derrière elle attendent.
