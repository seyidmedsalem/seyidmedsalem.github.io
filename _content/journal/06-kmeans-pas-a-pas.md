---
slug: kmeans-pas-a-pas
title: K-Means pas à pas, avec la démonstration du Data Lab
description: Les trois phases de l'algorithme et le choix de K avec la méthode du coude.
date: 2026-12-20
category: Data
tags: [Machine learning, K-Means, Python]
lang: fr
status: draft
---

> Article pédagogique lié à une démonstration sur des données fictives. Ce n'est pas un projet académique rendu.

## L'idée

K-Means regroupe des points en K groupes : chaque point appartient au centre le plus proche.

## Les trois phases

1. **Initialisation** : choisir K centres, au hasard ou avec k-means++, qui écarte les centres les uns des autres.
2. **Affectation** : chaque point rejoint le centre le plus proche (distance euclidienne ou de Manhattan).
3. **Mise à jour** : chaque centre se déplace à la moyenne de ses points.

On répète 2 et 3 jusqu'à ce que plus rien ne bouge.

## Choisir K : la méthode du coude

L'inertie (somme des distances au carré entre chaque point et son centre) baisse toujours quand K augmente. On cherche le « coude », à partir duquel ajouter un groupe n'apporte presque plus rien.

```python
from sklearn.cluster import KMeans
inerties = [KMeans(n_clusters=k, n_init=5, random_state=0).fit(X).inertia_ for k in range(1, 9)]
```

## Essayer

Dans le Data Lab, chaque clic sur « Pas à pas » montre une phase. Vous pouvez ajouter des points et comparer les deux initialisations.
