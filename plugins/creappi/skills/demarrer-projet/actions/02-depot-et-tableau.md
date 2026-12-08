# 02 — Dépôt et tableau

Commandes par forge : [../references/forges.md](../references/forges.md).

## 1. Infos du projet

Demander, une question à la fois, ce qui manque encore :

| Info | Exemple | Sert à |
| --- | --- | --- |
| Nom du projet et du client | « Kaz Mobil », client X | titre du tableau, du projet Claude |
| Identifiant court (`slug`) | `kaz-mobil` | nom du dépôt, dossier du Mac |
| Forge | GitHub (recommandé) ou GitLab | toutes les commandes |
| Propriétaire | compte personnel ou organisation / groupe du client | adresse du dépôt |
| Type | app Flutter, jeu, API, site | choix du cadrage à l'étape 05 |

Rappeler les conséquences de GitLab : une session cloud Claude ne travaille qu'un dépôt
GitHub, donc le travail d'un projet GitLab se fait depuis le Mac, et les outils GitHub du
plugin (prepare-epic, tickets par `gh`) passent par `glab`.

## 2. Dépôt

1. Vérifier qu'il n'existe pas déjà (commande « voir le dépôt » de la forge). S'il existe,
   cocher et passer.
2. Annoncer la commande de création (dépôt **privé**), attendre le « oui », créer.
3. Initialiser par `aidd-vcs:00-repo-init` (branche `main`, commit de départ,
   `CONTRIBUTING.md`, remote), sur le clone du Mac.
4. Cloner sur le Mac dans le dossier de travail habituel de l'utilisateur
   (`workspaceDir` de `~/.claude/creappi.json`, sinon le demander), sous le nom `slug`.

## 3. Tableau

1. Créer le tableau et le relier au dépôt (forge).
2. Colonnes du champ d'état, dans cet ordre : `Backlog`, `Ready`, `In progress`,
   `To Deploy`, `In review`, `Done`. Sur GitHub, les options d'un champ se règlent dans
   l'interface : donner le lien des réglages du tableau et attendre le « fait ».
3. Labels du dépôt : ceux que les règles et l'orchestration AIDD attendent (`epic`,
   `story`, `bug`, et ceux de `aidd-orchestrator` si l'exécution asynchrone sera branchée
   plus tard). Créer seulement ceux qui manquent.

## 4. `.claude/creappi.json`

Écrire le fichier avec ce qui est connu à ce stade (voir
[../references/project-config.md](../references/project-config.md)) : `forge`, bloc
`github` ou `gitlab` (dépôt, tableau), bloc `rules`. Les autres blocs (`deploy`, `epic`,
`emulator`) viennent plus tard, avec les skills qui les lisent. Commiter avec le suivi.

## Sortie

Section 2 du suivi cochée, adresses du dépôt et du tableau.
