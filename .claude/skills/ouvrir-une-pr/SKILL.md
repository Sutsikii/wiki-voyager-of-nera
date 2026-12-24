---
name: ouvrir-une-pr
description: Envoie le travail en cours sur GitHub sous forme de PR. À utiliser quand la personne dit « ouvre la PR », « envoie », « c'est bon pour moi », ou demande de compléter une PR déjà ouverte.
---

# Ouvrir une PR

1. **Regarde ce qui part** : `git status` et `git diff`. Un seul sujet, aucun fichier personnel, aucun secret. Si plusieurs sujets sont mélangés, propose de les séparer.
2. **Vérifie la branche.** Si tu es sur `main`, crée une branche avant d'enregistrer quoi que ce soit : `git switch -c <genre>/<sujet>`, avec `contenu`, `correction` ou `ajout` comme genre.
3. **Mets-toi à jour** : enregistre ton travail, puis `git fetch origin && git merge origin/main`. En cas de conflit, garde les deux intentions. Si elles se contredisent, demande.
4. **Vérifie** : `npm run format`, puis `npm run verifier`. Si la navigation, les fenêtres, le style ou la 3D ont changé, lance aussi `npm run test:e2e`. Corrige avant de continuer.
5. **Enregistre** avec un message court en français, à l'infinitif, qui dit le résultat : « Corriger la recette du Planeur ». L'auteur du commit est la personne qui a demandé le changement, sinon GitHub compte Claude à sa place et elle n'apparaît pas dans les contributeurs. Ajoute donc à `git commit` :

   - pour Souleven-dev : `--author="Souleven-dev <360755014+Souleven-dev@users.noreply.github.com>"`
   - pour Sutsikii : `--author="Sutsikii <92156389+Sutsikii@users.noreply.github.com>"`

   Garde la ligne `Co-Authored-By` de Claude en bas du message. Si tu ne sais pas qui demande, pose la question. Avant d'envoyer, contrôle avec `git log origin/main.. --format='%an <%ae> %s'`.

6. **Envoie la branche** : `git push -u origin <branche>`. Jamais `main`, jamais `--force`.
7. **Ouvre la PR vers `main`** en suivant `.github/pull_request_template.md`. Avec `gh` : `gh pr create --base main --title "..." --body-file <fichier>`. Sans `gh`, donne le lien que `git push` a affiché et le texte à coller. Ne coche que ce qui a vraiment été fait.
8. **Attends les vérifications** : `gh pr checks --watch`. Si l'une échoue, corrige sur la même branche et renvoie.
9. **Donne le lien** à la personne, et dis que Sutsikii doit relire. Ne fusionne pas.

Pour compléter une PR déjà ouverte, reste sur sa branche et reprends à l'étape 3. N'en ouvre pas une deuxième.
