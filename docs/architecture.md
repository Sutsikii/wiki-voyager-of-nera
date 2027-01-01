# Comment le site est construit

Un site statique : `npm run build` produit des fichiers qu'on peut poser sur n'importe quel hébergeur, à la racine ou dans un sous-dossier. Il n'y a ni serveur, ni base de données, ni compte. La progression du joueur reste dans son navigateur.

```
src/
├── main.tsx        démarrage : polices, style, React
├── App.tsx         l'écran complet, et la page ouverte selon l'adresse
├── data/           le contenu, sans code
├── lib/            calculs, recherche, mémoire : aucun affichage
├── navigation/     adresses et routes
├── components/     morceaux partagés
├── layout/         barre, menu, pied de page
├── fenetres/       recherche, liste, menu du téléphone, photo en grand
├── pages/          une page par fichier
├── scenes/         3D et animations, sans React
└── styles/         CSS
```

Chaque couche ne se sert que de celles du dessous : une page utilise des composants, un composant utilise `lib`, `lib` lit `data`. Jamais l'inverse.

## Adresses

L'adresse d'une page vient après un `#` : `#crafts`, `#craft-stone-pickaxe`, `#creature-rua`, `#ressource-effilithe`, `#comparer-pioches`, `#glitch-archer-volant`. L'hébergeur n'a donc rien à régler, et les liens partagés avant le passage à React marchent toujours.

`navigation/routes.tsx` dit quelle page ouvrir. Une adresse inconnue ramène à l'accueil. `navigation/adresse.ts` gère la hauteur de page, y compris au retour en arrière. C'est assez court pour se passer d'une bibliothèque.

Pour ajouter une page au menu : une ligne dans `data/rubriques.ts`, son composant dans `pagesDuMenu`, et ses deux images dans `public/img/rubriques/` (`grandes` et `petites`).

## Mémoire

`lib/magasins.ts` liste tout ce que le site retient. `creerMagasin(valeur, "nera-…")` enregistre dans le navigateur ; sans clé, la valeur dure le temps de la visite. Un composant la lit avec `useMagasin`. L'état qui ne sert qu'à un composant reste dans un simple `useState`.

Changer la **forme** d'une valeur enregistrée demande de savoir relire l'ancienne, sinon les joueurs perdent leur progression.

## Recherche

`lib/recherche/entrees.ts` rassemble tout ce qui se cherche, `note.ts` compare les mots en tolérant quelques fautes, `chercher.ts` classe les résultats. Les mots de tous les jours (« bouffe » pour « cuisine ») sont dans `mots.ts`. Les paragraphes des pages de guide sont lus à la première recherche, par `fenetres/blocsDesPages.tsx` : rien à recopier quand un texte change.

## 3D

Les scènes sont des classes sans React, parce qu'elles redessinent soixante fois par seconde. Un composant leur donne un élément de la page, et elles s'occupent du reste.

- `scenes/accueil/` : la mer (WebGL) et les îles (images posées par-dessus). Construite une seule fois, puis mise en pause quand on lit une page.
- `scenes/glitchs/` : un décor commun et un film par glitch.
- `scenes/visionneuse/` : les modèles à faire tourner sont des images prises sous 24 angles.
- `scenes/atlas/` : déplacement et zoom de la carte interactive.

three.js et les modèles ne sont téléchargés que par les pages qui s'en servent. Sans WebGL, l'accueil devient une liste de liens et les glitchs gardent leur schéma. Si le joueur a demandé moins d'animations dans son système, tout reste fixe. Un nouvel effet doit respecter ces deux cas.

## Style

Du CSS simple, découpé par partie et numéroté dans l'ordre de chargement : à force égale, le dernier l'emporte. Les couleurs et les polices sont des variables dans `01-fondations.css`. `12-matieres.css` ajoute les textures de pierre par-dessus le reste.

## Docker

Le `Dockerfile` construit le site avec Node, puis ne garde que `dist/`, servi par nginx sans droits administrateur. `docker/nginx.conf` règle la compression et la durée pendant laquelle le navigateur garde les fichiers : un an pour `assets/`, dont les noms changent à chaque construction, une heure pour les images, et jamais sans revérifier pour la page elle-même.

`compose.yaml` lance le tout sur `127.0.0.1`, donc sans l'ouvrir au réseau. Aucune image n'est publiée.

## Tests

- `tests/unitaires/donnees.test.ts` : les liens entre fiches, les icônes, les photos, les doublons.
- `tests/unitaires/pages.test.tsx` : chaque adresse s'affiche, sans lien mort.
- `tests/unitaires/recherche.test.tsx` et `lib.test.ts` : la recherche et les calculs.
- `tests/unitaires/progression.test.ts` : la progression déjà enregistrée chez les joueurs se relit, et aucun lien déjà partagé ne casse. Les adresses publiées sont dans `adresses-partagees.json`.
- `tests/unitaires/carte.test.ts` : les points de la carte interactive et leur partage.
- `tests/unitaires/gestes.test.tsx` et `signalement.test.tsx` : listes, filtres, repas, cases à cocher et formulaire.
- `tests/e2e/` : les gestes principaux, dans un vrai navigateur, sur ordinateur et téléphone.

GitHub les relance à chaque PR (`.github/workflows/ci.yml`). Ce fichier ne met rien en ligne.
