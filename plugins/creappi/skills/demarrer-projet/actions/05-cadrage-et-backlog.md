# 05 — Cadrage et backlog

Chaque skill cité mène son propre dialogue ; ce parcours ne fait que les enchaîner et cocher.
Sauter un skill absent de la session en le disant.

1. **Cadrer** : `etude-de-cadrage` (verdict Go / Pas comme ça / Non). Si le verdict n'est
   pas favorable, arrêter le parcours ici et le noter.
2. **Spécifier** selon le type du projet :
   - jeu : `conception-jeu` (cahier des charges de jeu), puis `ai-game-designer` ;
   - app : `cahier-des-charges` (user stories, estimation, devis, contrat), avec
     `boucle-engagement` si la rétention compte, puis `ai-designer`.
3. **Maquettes** : dans Doop, sur le Mac (jamais par un prompt pour un outil de design à
   faire coller à l'utilisateur), puis versées dans le dépôt ; ce parcours rappelle seulement
   de les verser et de noter leur dossier (bloc `epic` de `creappi.json`, rempli par
   `prepare-epic`). Aucune frame n'est marquée approuvée sans la demande de l'utilisateur.
4. **Tickets** : Epics et Stories dans le tableau (`user-stories-jeu-sous-issues` pour un
   jeu, sinon `aidd-pm:07-epic` puis `aidd-pm:02-user-stories`).
5. **Premier Epic** : `creappi:prepare-epic`, puis les Stories dans le cloud.

## Sortie

Section 6 du suivi cochée, puis le rapport final du skill.
