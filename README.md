# Nunure

Le guide français de Voyagers of Nera qui a tout avalé : crafts, ressources, cuisine, bestiaire, carte interactive où cocher ce qu'on a déjà vu, comparaisons d'objets, astuces et glitchs rejoués en 3D.

Site de fans, indépendant de Treehouse Games et de Fireshine Games.

## Lancer le site

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```
npm install
npm run dev
```

Puis ouvre l'adresse affichée, en général http://localhost:5173. La page se met à jour toute seule à chaque fichier enregistré. Ouvrir `index.html` d'un double-clic ne marche pas.

| Commande           | Ce qu'elle fait                                            |
| ------------------ | ---------------------------------------------------------- |
| `npm run dev`      | Lance le site pour travailler dessus                       |
| `npm run verifier` | Vérifie tout : mise en forme, erreurs, tests, construction |
| `npm run format`   | Remet les fichiers en forme                                |
| `npm run test:e2e` | Teste le site dans Chrome                                  |
| `npm run build`    | Construit la version à mettre en ligne, dans `dist/`       |
| `npm run preview`  | Affiche cette version sur ton ordinateur                   |

### Sans Node.js, avec Docker

Il faut [Docker Desktop](https://www.docker.com/products/docker-desktop/), ouvert.

```
docker compose up --build
```

Puis ouvre http://localhost:8080. C'est la version construite, celle qui irait en ligne, visible seulement depuis ton ordinateur. `Ctrl+C` l'arrête. Après un changement, relance la même commande. Pour travailler sur le site, garde `npm run dev`, qui se met à jour tout seul.

## Où trouver quoi

| Dossier           | Contenu                                                              |
| ----------------- | -------------------------------------------------------------------- |
| `src/data/`       | **Le contenu** : recettes, ressources, plats, créatures, patch notes |
| `src/pages/`      | Une page du guide par fichier, avec ses textes                       |
| `src/components/` | Les morceaux partagés entre les pages                                |
| `src/fenetres/`   | La recherche, « Ma liste », le menu, les photos en grand             |
| `src/layout/`     | Ce qui entoure les pages : barre, menu, pied de page                 |
| `src/navigation/` | Les adresses et la page que chacune ouvre                            |
| `src/lib/`        | Les calculs et la mémoire du site, sans affichage                    |
| `src/scenes/`     | La 3D : carte de l'accueil, glitchs, modèles à faire tourner         |
| `src/styles/`     | Le style                                                             |
| `public/img/`     | Les images                                                           |
| `tests/`          | Les tests                                                            |
| `docker/`         | Les réglages du serveur web utilisé avec Docker                      |
| `logo/`           | Le logo en SVG et en PNG, pour s'en servir ailleurs que sur le site  |

## Participer

- [CONTRIBUTING.md](CONTRIBUTING.md) : proposer un changement, pas à pas, même sans être développeur
- [docs/contenu.md](docs/contenu.md) : corriger ou ajouter une recette, une créature, une photo...
- [docs/architecture.md](docs/architecture.md) : comment le site est construit, et pourquoi
- [CLAUDE.md](CLAUDE.md) : les règles que Claude suit dans ce projet

## Avant la mise en ligne

Le site n'est pas encore en ligne. Il reste à :

- le montrer à Treehouse Games ;
- remplir l'adresse de contact dans `src/data/contact.ts` ;
- vérifier la fluidité de la 3D sur plusieurs PC.

## Licence

Tous droits réservés. Tu peux lire le code et faire un fork pour proposer une PR, mais pas reprendre le projet, en entier ou en partie, pour en faire le tien ni le mettre en ligne ailleurs. Le texte complet est dans [LICENSE](LICENSE).

## Crédits

Les icônes, modèles 3D, textures et données viennent de Voyagers of Nera, © Treehouse Games, et sont utilisés avec leur accord. Ils restent leur propriété : demande-leur avant de les réutiliser ailleurs. Le logo est dessiné d'après le nunure (Bullwog) du jeu.

Les autres sources sont citées en bas du site.
