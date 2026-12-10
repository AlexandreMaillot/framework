---
name: passation-abonnement
description: Exporte tout ce qu'un projet Claude ne garde pas au changement d'abonnement (mémoire, instructions, fils, PR, tickets) dans un zip, avec une note pour tout reprendre ailleurs.
---

# Passation d'un projet Claude vers un autre abonnement

Quand on change d'abonnement Claude, le code (GitHub, GitLab) suit, mais pas la partie « projet » : instructions, mémoire du projet, fils, cartes de décision, fichiers du projet. Ce skill en fait un zip et une note « reprendre ». Il marche pour n'importe quel projet : il lit le dépôt, le tableau et la mémoire du projet courant, rien n'est écrit en dur.

## Quand le lancer

- Vers **80 à 85 % de la limite d'usage**, jamais à la dernière minute : l'export lui-même consomme (lecture de la mémoire et des fils), et il faut de la marge pour laisser les fils pousser leur code.
- À un **moment calme** : aucun fil au milieu d'un code pas poussé, idéalement juste après une fusion.
- On peut le relancer autant de fois qu'on veut (par exemple une fois tôt, une fois juste avant de changer) : c'est le dernier export qui compte, chaque export porte sa date.
- Le dire à l'utilisateur en une phrase au début si c'est son premier export.

## Étapes

Poster une liste d'étapes (checklist) au début et la tenir à jour. Écrire en français simple, sans jargon.

### 1. Préparer le dossier

- Dossier de travail hors des fichiers du projet, par exemple `/home/user/export/`, avec `memoire-projet-claude/`.
- Sortie : `/mnt/project-files/passation/passation-<projet>-<AAAA-MM-JJ>.zip` (nom du projet en minuscules, sans espaces).

### 2. Mémoire du projet Claude

- `memory_list` sans argument pour trouver le dossier de mémoire du projet (souvent `/channel_private/`), puis `memory_list` sur ce dossier avec `include_preview: true`.
- Copier **chaque** fichier, index compris, avec `memory_read` puis `Write` au même nom dans `memoire-projet-claude/`, **à l'identique**, sans la ligne d'en-tête `[updated: …] [version: …]` que l'outil ajoute.
- Mémoire volumineuse (plus de ~30 Ko au total) : confier la copie à deux ou trois sous-agents `general-purpose` en parallèle, chacun une liste de fichiers, consigne « copie fidèle caractère par caractère, ne modifie jamais la mémoire, réponds la taille `wc -c` de chaque fichier ».
- Vérifier : nombre de fichiers égal à la liste, tailles égales à celles de `memory_list` à un octet près (saut de ligne final).
- Ne jamais copier un dossier de mémoire personnel du compte (`/account/`) sans que l'utilisateur le demande.

### 3. Instructions du projet

- Recopier **mot pour mot** le bloc des instructions du projet (dans le contexte de session) dans `instructions-du-projet.md`, avec en tête : où le recoller dans le nouveau projet.

### 4. État des fils

- `list_threads` (limit 100). Garder : les fils en `working`, `blocked`, `review_ready`, et les fils `done` non résolus des 3 derniers jours.
- Pour chacun, `read_thread` limit 3 à 5 : dernière checklist, carte de décision ouverte (`ask_decision` sans `decide` après), ce qu'il attend de l'utilisateur, branche citée.
- Écrire `etat-des-lieux.md` : tableau « fil · où il en est · ce qu'il attend de toi · branche », puis fils terminés restés ouverts, cartes ouvertes, ce qui tourne sur l'ordinateur de l'utilisateur (sessions Remote Control, worktrees). Dater l'export à l'heure locale de l'utilisateur.

### 5. PR, branches, tickets

- Dépôt : `git remote -v` du dépôt attaché (ou les dépôts du projet). GitHub : `gh api` en REST seulement.
  - PR ouvertes : `gh api "repos/<owner>/<repo>/pulls?state=open&per_page=100"` (numéro, titre, branche, brouillon, date).
  - Branches actives : `git fetch` puis `git for-each-ref --sort=-committerdate refs/remotes/origin` (les 25 plus récentes) et, pour chacune hors PR, `git log --no-merges -3 origin/<b> ^origin/<principale>` pour dire ce qu'elle porte.
  - Tickets : `gh api "repos/<owner>/<repo>/issues?state=open&per_page=100&sort=updated"` en écartant les PR.
- GitLab : mêmes informations par les outils GitLab du projet.
- Écrire `pr-et-tickets.md` avec les liens.
- Le tableau (GitHub Project) n'est pas lisible depuis le cloud : donner son lien, lu dans la mémoire ou `.claude/*.json` du dépôt.

### 6. Note « reprendre »

Écrire `REPRENDRE.md` :
- ce qui suit tout seul (dépôt, mémoire versionnée du dépôt comme `aidd_docs/memory` ou `CLAUDE.md`, plugins d'un fork) et ce qui ne suit pas ;
- étapes dans l'ordre : relancer l'export avant de partir, connecter GitHub et les plugins sur le nouveau compte, créer le projet et coller les instructions, remettre la mémoire (joindre le zip et demander « recopie chaque fichier de `memoire-projet-claude/` dans la mémoire du projet, au même nom, sans rien changer »), remettre les fichiers du projet, relier l'ordinateur ;
- un modèle de message pour relancer un fil, et un tableau « travail · branche · fichier de mémoire à lire · prochaine étape » ;
- le contenu du zip.

La mémoire versionnée du dépôt n'est pas copiée : un fichier de renvoi (`memoire-du-depot.md`) avec ses liens suffit.

### 7. Fichiers du projet

- `du -sh /mnt/project-files/` : s'ils existent, les mettre dans un second zip `fichiers-du-projet.zip` (en excluant `passation/`), à côté du premier. Ils ne suivent pas non plus.

### 8. Aucun secret

- Avant de zipper : `grep -rniE 'ghp_|github_pat_|glpat-|sk-ant-|AIza|BEGIN (RSA|OPENSSH) PRIVATE KEY|password *[:=]'` sur le dossier et sur les fichiers du projet. Retirer toute ligne trouvée (remplacer par « [retiré] ») et le dire.
- Ne jamais copier `.env`, `key.properties`, keystore, jetons.

### 9. Zipper et livrer

- `zip -qr` du dossier de travail vers le chemin de sortie, vérifier la taille.
- Un message à l'utilisateur, zip joint (`attached_outputs`), qui dit : le contenu en une ligne par fichier, le nombre de fils et de PR relevés, les cartes encore ouvertes, et qu'il faut relancer l'export juste avant le changement si des fils travaillent encore.
- Laisser le fil ouvert : l'utilisateur relira.

## Pièges

- Les fils continuent de travailler pendant l'export : l'état des lieux est une photo, le dire.
- Une session sur l'ordinateur de l'utilisateur (Remote Control) s'arrête avec l'ancien abonnement : le noter dans l'état des lieux.
- Ne rien fusionner, pousser ni déplacer pendant l'export : c'est une lecture seule, sauf l'écriture du zip.
