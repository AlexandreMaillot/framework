# Config du projet : blocs écrits par `demarrer-projet`

`.claude/creappi.json` à la racine du dépôt : identifiants et adresses seulement, jamais de
secret. Les autres blocs (`epic`, `deploy`, `emulator`) sont décrits par les skills qui les
lisent.

| Clé | Rôle | Exemple |
| --- | --- | --- |
| `forge` | `github` ou `gitlab` | `github` |
| `github.project` | adresse du tableau GitHub Project | `https://github.com/users/<owner>/projects/7` |
| `github.repo` | `owner/nom`, si différent du remote `origin` | `client/kaz-mobil` |
| `gitlab.repo` | `groupe/nom` du dépôt | `client/kaz-mobil` |
| `gitlab.board` | adresse du tableau GitLab | `https://gitlab.com/client/kaz-mobil/-/boards/12` |
| `rules.repo` | dépôt des règles partagées | `AlexandreMaillot/rules` |
| `rules.branch` | branche des règles | `main` |
| `rules.projectMarkers` | mots propres au projet, séparés par `\|` | `kaz|mobil` |
| `rules.excluded` | règles partagées écartées du projet, tenues par `sync-rules` (chemin → raison) | `{ "03-frameworks-and-libraries/3-react.md": { "reason": "…", "by": "proof" } }` |

Exemple :

```json
{
  "forge": "github",
  "github": { "project": "https://github.com/users/<owner>/projects/7" },
  "rules": { "repo": "AlexandreMaillot/rules", "branch": "main", "projectMarkers": "kaz|mobil" }
}
```

## Réglages de la machine : `~/.claude/creappi.json`

Valables pour tous les projets du poste, jamais dans un dépôt.

| Clé | Rôle | Exemple |
| --- | --- | --- |
| `marketplace.name` | nom de la marketplace des plugins | `aidd-framework` |
| `marketplace.source` | dépôt qui la sert (le fork) | `AlexandreMaillot/framework` |
| `workspaceDir` | dossier où cloner les projets | `~/StudioProjects` |
