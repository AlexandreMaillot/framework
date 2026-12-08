# 01 — Machine et compte (une fois par poste)

À vérifier à chaque lancement, sans rien refaire de ce qui est déjà en place. Cocher dans le
suivi ce qui passe ; pour ce qui manque, donner la commande et s'arrêter tant que
l'utilisateur ne l'a pas lancée.

## Vérifications

| Point | Vérifier | Si absent |
| --- | --- | --- |
| Outils de base | `git --version`, `gh --version` | installer (Homebrew sur le Mac) |
| GitHub connecté | `gh api user --jq .login` | `gh auth login` (par l'utilisateur, jamais de jeton dans la conversation) |
| GitLab, si la forge l'est | `glab auth status` | `brew install glab` puis `glab auth login` |
| Marketplace des plugins | `claude plugin marketplace list` : la marketplace des plugins AIDD pointe sur le fork de l'utilisateur (`creappi.json` de la machine, clé `marketplace.source`, sinon demander l'adresse) | `claude plugin marketplace add <source>` après `remove` de l'ancienne |
| Plugins installés | `claude plugin list` : les plugins `aidd-*` et `creappi` présents et activés | `claude plugin install <plugin>@<marketplace>` |
| Serveur MCP Doop (canvas des maquettes, utilisé par `prepare-epic`) | sur le Mac : `claude mcp get doop` répond, portée utilisateur, et `/mcp` le montre connecté (authentifié) | `claude mcp add --scope user --transport http doop "http://localhost:4300/mcp"`, puis dans une session Claude Code : `/mcp` > doop > Authenticate. Doop doit tourner (localhost:4300) |
| Plugins du compte claude.ai | ce qui sert aux sessions cloud : l'utilisateur le confirme (le skill ne voit pas le compte) | rappeler d'envoyer le zip du plugin à jour sur claude.ai |

## Où tourner

- Dans une session cloud, `claude plugin …` et `claude mcp …` décrivent le conteneur, pas le
  Mac : vérifier seulement `gh`, laisser Doop au Mac, et demander à l'utilisateur de confirmer les plugins du Mac et du compte.
- Ces réglages valent pour la machine : les noter dans `~/.claude/creappi.json` (bloc
  `marketplace`), jamais dans le dépôt du projet.

## Sortie

Les points de la section 1 du suivi cochés, ou la liste de ce qui manque avec la commande à
lancer, puis arrêt.
