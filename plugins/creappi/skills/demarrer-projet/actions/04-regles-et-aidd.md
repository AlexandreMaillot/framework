# 04 — Règles et AIDD

## 1. Règles partagées

1. Lancer `creappi:sync-rules` dans le clone du projet. Le dépôt de règles est privé et hors
   des accès d'une session cloud : depuis le cloud, le lancer sur le Mac.
2. Ajouter au bloc `rules` de `.claude/creappi.json` la clé `projectMarkers` (mots propres
   au projet, séparés par `|`) : `push-rules` s'en sert pour ne jamais publier une règle
   propre au projet.
3. Commiter `.claude/rules/` s'il doit être versionné (vérifier le `.gitignore`).

## 2. AIDD

Lancer dans l'ordre, chacun jusqu'à son propre accord :

1. `aidd-context:00-onboard` : point de départ, il dit où en est le projet.
2. `aidd-context:01-bootstrap` : architecture et stack validées dans `INSTALL.md`.
   Le socle technique lui-même (création de l'app, CI, etc.) n'est pas fait ici.
3. `aidd-context:02-project-memory` : mémoire `aidd_docs/memory/` et `CLAUDE.md`.
   Ajouter ensuite au `CLAUDE.md` les sections « Où écrire ce qu'on apprend » et
   « Mémoire détaillée (à lire à la demande) » de
   [claude-md-memoire.md](../assets/claude-md-memoire.md), index vide : sans elles, chaque
   Story allonge `CLAUDE.md`, chargé à chaque session.

Rappeler la règle de fin de Story : chaque Story se termine par `aidd-context:10-learn`,
commité dans sa PR ou une petite PR de mémoire, et n'écrit jamais dans `CLAUDE.md`.

## 3. Socle technique

Hors de ce skill : rappeler de lancer le skill de socle technique de l'utilisateur, puis
cocher quand il dit l'avoir fait (ou noter « sauté » et pourquoi).

## Sortie

Sections 4 et 5 du suivi cochées.
