# Nunure : règles du projet

Guide français du jeu Voyagers of Nera. React 19, TypeScript, Vite, three.js. Site statique, sans serveur, destiné à la production.

Les personnes qui contribuent ne sont pas toutes développeuses. Réponds en français, simplement, sans jargon. Fais toi-même les étapes techniques (git, commandes, tests) au lieu de les expliquer, puis dis ce qui a changé et comment le voir à l'écran.

## Ne jamais faire

- **Mettre le site en ligne**, ou ajouter de quoi le faire (GitHub Pages, Netlify, workflow de déploiement), sans l'accord de Sutsikii.
- **Pousser sur `main`** ou fusionner une PR. Tout passe par une branche et une PR, que Sutsikii relit et fusionne.
- **Inventer une info du jeu.** Une donnée sans source ne rentre pas dans le guide. Si elle est douteuse, marque-la `verifier` et demande.
- **Enlever les crédits** à Treehouse Games (pied de page, `README.md`, légendes) : ils font partie de leur accord.
- **Changer ou enlever la licence** (`LICENSE`) sans l'accord de Sutsikii. Le projet n'est pas open source : n'ajoute pas de code copié d'un autre projet sans vérifier que sa licence le permet, et dis-le dans la PR.
- **Renommer une clé `nera-…`** ou l'`id` d'une étape : ils contiennent la progression enregistrée chez les joueurs.
- **Changer l'`id` d'une fiche, ou le nom français d'une ressource, sans prévenir** : ils font l'adresse de la page, donc les liens déjà partagés casseraient.
- **Modifier à la main `src/data/generated/`**, fabriqué par des scripts qui ne sont pas dans ce repo.
- **Mettre un secret dans le code** (mot de passe, clé d'API) : le repo est public.
- **Mettre à jour `three`** : la version 0.128.0 est bloquée exprès, les suivantes changent les couleurs de la mer et des modèles.
- **Contourner un test** (le supprimer, le sauter) pour faire passer une PR. S'il échoue, c'est le changement qu'il faut corriger. Si c'est le test qui a tort, explique pourquoi dans la PR.

## Méthode

1. Pars toujours du dernier `main` : `git switch main && git pull && git switch -c <branche>`. S'il reste des changements non enregistrés, regarde ce que c'est avant de changer de branche, et ne les efface pas.
2. Une branche par sujet, au nom court et clair : `contenu/recette-planeur`, `correction/recherche-accents`, `ajout/page-peche`.
3. Fais le plus petit changement qui répond à la demande. Ce que tu remarques à côté, signale-le, ne le corrige pas dans la même PR.
4. Lance `npm run verifier`. Il faut que tout passe. Si tu as touché à la navigation, aux fenêtres, au style ou à la 3D, lance aussi `npm run test:e2e`.
5. Si l'écran a changé, regarde le résultat avec `npm run dev`, en largeur ordinateur **et** téléphone (390 px).
6. Enregistre au nom de la personne qui a demandé le changement, pas à celui de Claude : `git commit --author="..."`. Les valeurs à copier sont dans la compétence `ouvrir-une-pr`.
7. Ouvre la PR avec la compétence `ouvrir-une-pr`.

## Où ranger quoi

| Je veux...                                    | C'est dans...                                                |
| --------------------------------------------- | ------------------------------------------------------------ |
| Corriger ou ajouter une info du jeu           | `src/data/` (guide : `docs/contenu.md`)                      |
| Changer un texte de page                      | `src/pages/<Page>.tsx`                                       |
| Ajouter une page                              | `src/pages/`, `navigation/routes.tsx` et `data/rubriques.ts` |
| Partager un morceau d'écran entre deux pages  | `src/components/`                                            |
| Écrire un calcul ou une règle, sans affichage | `src/lib/`, avec un test dans `tests/unitaires/`             |
| Retenir un choix du joueur                    | `src/lib/magasins.ts`                                        |
| Toucher à la 3D                               | `src/scenes/`                                                |
| Changer le style                              | `src/styles/`, dans le fichier de la partie concernée        |

Avant d'écrire un composant, regarde dans `src/components/` s'il existe déjà. Le détail est dans `docs/architecture.md`.

## Code

- Noms en français, comme dans le reste du code : `trouverObjet`, `recettes`, `surFermeture`. Un composant ou une classe par fichier, au même nom.
- Pas de nouvelle dépendance sans en parler dans la PR : dire ce qu'elle apporte et ce qu'elle pèse.
- Les textes vont dans la page qui les affiche, les données dans `src/data/`. Jamais la même info à deux endroits.
- Une image s'écrit `image("dossier/nom.webp")`, jamais `/img/...` : le site doit marcher dans un sous-dossier.
- Pas de HTML brut (`dangerouslySetInnerHTML`), pas de `any`, pas de `eslint-disable`.
- L'ordre des fichiers dans `src/styles/index.css` compte : les derniers l'emportent.
- Un commentaire dit pourquoi, pas ce que la ligne fait.
- Accessibilité : un vrai `<button>` ou `<a>`, un texte pour chaque image utile, et tout doit marcher au clavier.

## Textes du guide

On tutoie le joueur, avec des phrases courtes et un ton de copain. Vérifie les accents. Les noms viennent de la version française du jeu quand elle existe.
