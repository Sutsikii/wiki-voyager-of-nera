# Nunure

Le guide français de Voyagers of Nera qui a tout avalé : crafts, ressources, cuisine, bestiaire, carte interactive où cocher ce qu'on a déjà vu, comparaisons d'objets, astuces et glitchs rejoués en 3D.

Site de fans, indépendant de Treehouse Games et de Fireshine Games.

## Lancer le site

Il n'y a rien à installer ni à compiler. Ouvre `index.html` dans un navigateur, ou lance un petit serveur local :

```
python -m http.server 8000
```

puis va sur http://localhost:8000. Il faut une connexion : three.js et les polices sont chargés depuis Internet.

## Où trouver quoi

| Fichier | Contenu |
|---|---|
| `index.html` | La page, une seule pour tout le site |
| `style.css` | Tout le style |
| `site.js` | Les pages, la recherche, la liste de courses, les filtres |
| `donnees.js` | Recettes, ressources, plats, créatures, astuces, glitchs, comparaisons |
| `patchs.js` | Les patch notes |
| `carte.js` et `eau.js` | La mer et les îles de l'accueil |
| `tresor.js` | Les points de la carte interactive |
| `glitch3d.js` | Les scènes 3D des glitchs |
| `nunure3d.js` | Les modèles 3D légers de ces scènes |
| `planches.js` | Où se trouve chaque icône dans les planches de `img/t` |
| `img/` | Les images |
| `logo/` | Le logo en SVG et en PNG |

Pour corriger une recette ou une astuce, tout se passe dans `donnees.js`. `eau.js`, `nunure3d.js`, `planches.js` et `tresor.js` ont été fabriqués par des scripts : mieux vaut ne pas les modifier à la main.

## Crédits

Les icônes, modèles 3D, textures et données viennent de Voyagers of Nera, © Treehouse Games, et sont utilisés avec leur accord. Ils restent leur propriété : demande-leur avant de les réutiliser ailleurs. Le logo est dessiné d'après le nunure (Bullwog) du jeu.

Les autres sources sont citées en bas du site.
