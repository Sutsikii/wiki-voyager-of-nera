# Modifier le contenu

Tout le contenu du jeu est dans `src/data/`. La forme de chaque fiche est décrite champ par champ dans `src/data/types.ts`, et ton éditeur signale un champ oublié ou mal écrit.

**Le nom anglais (`en`) relie tout.** Ingrédients, butins et comparaisons désignent un objet par son nom anglais exact. Une faute casse le lien, et `npm run test` dit lequel.

| Fichier                                              | Contenu                                        |
| ---------------------------------------------------- | ---------------------------------------------- |
| `recettes.ts`                                        | Crafts et constructions, une recette par ligne |
| `ressources.ts`                                      | Ce qui se ramasse, et où                       |
| `plats.ts`                                           | Cuisine, philtres et bouillons                 |
| `creatures.ts`                                       | Bestiaire                                      |
| `coffres.ts`                                         | Ce que contiennent les coffres, par biome      |
| `familles.ts`                                        | Les tableaux « Quelle différence ? »           |
| `astuces.ts`                                         | Astuces et bêtises                             |
| `glitchs.ts`                                         | Glitchs, leurs étapes et leur schéma           |
| `patchs.ts`                                          | Patch notes, du plus récent au plus ancien     |
| `suite.ts`                                           | Annonces officielles, pistes et rumeurs        |
| `nouveautes.ts`                                      | Les trois cartes « Quoi de neuf » de l'accueil |
| `premiereHeure.ts`                                   | Les étapes à cocher de la première heure       |
| `base.ts`, `esprits.ts`, `plongee.ts`, `stations.ts` | Les chiffres et les noms de ces pages          |
| `photos.ts`                                          | Légendes et crédits des photos                 |
| `rubriques.ts`                                       | Le menu                                        |
| `contact.ts`                                         | Où arrivent les messages des joueurs           |

Les autres textes sont directement dans leur page, dans `src/pages/`.

## Corriger une info

Cherche le nom anglais ou français dans `src/data/`, change la valeur, lance `npm run verifier`. Indique la source dans la PR.

## Ajouter une recette, une ressource, un plat ou une créature

1. Copie la ligne d'une fiche proche et change ses valeurs. L'`id` est le nom anglais en minuscules avec des tirets (pour une créature, en général le nom français). Il fait l'adresse de la page, donc il ne changera plus.
2. `statutNom` dit d'où vient le nom français : `officiel` s'il est écrit dans le jeu, `deduit` s'il vient d'un autre texte du jeu, `maison` si c'est nous qui traduisons.
3. **L'icône.** Les icônes sont rangées dans des planches fabriquées par des scripts qui ne sont pas dans ce repo. Sans icône, la fiche marche mais son image reste vide. Ajoute alors l'objet à `ICONES_ATTENDUES` dans `tests/unitaires/donnees.test.ts`, et dis-le dans la PR pour que la planche soit refaite.
4. Certains textes donnent un nombre écrit à la main, comme « Vingt-deux créatures » dans `Bestiaire.tsx`. Corrige-le aussi.

## Ajouter un patch

Ajoute-le en haut de `patchs.ts`. Reporte ensuite ses changements dans les fiches concernées : une recette modifiée se corrige aussi dans `recettes.ts`. Mets à jour `versionDuJeu` dans le même fichier, et `nouveautes.ts` si c'est une grosse mise à jour.

## Ajouter une photo

1. Vérifie qu'on a le droit de l'utiliser : kit presse officiel, ou capture faite par nous.
2. Enregistre-la en `.webp`, 1600 px de large au plus, dans `public/img/photos/`.
3. Ajoute sa légende et son crédit dans `photos.ts`.
4. Affiche-la avec `<Photo nom="..." />`, ou `photo="..."` sur `<Page>` pour la mettre en haut.

## Ajouter un glitch

Décris-le dans `glitchs.ts` : il s'affiche aussitôt avec son schéma animé. Le film 3D est facultatif : c'est un fichier dans `src/scenes/glitchs/films/`, déclaré dans `films/index.ts` sous le même `id`.

## Carte interactive

`generated/points.json` ne se modifie pas à la main. Un joueur peut proposer un point depuis la carte, avec le bouton prévu, et nous l'envoyer.
