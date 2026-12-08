# Commandes par forge

`<owner>` : compte ou organisation (GitHub), groupe (GitLab). `<slug>` : nom du dépôt.
Les commandes du tableau GitHub passent par GraphQL : refusées depuis une session cloud,
elles se lancent sur le Mac.

## GitHub (`gh`)

| Action | Commande |
| --- | --- |
| Voir le dépôt | `gh repo view <owner>/<slug>` |
| Créer le dépôt | `gh repo create <owner>/<slug> --private` |
| Cloner | `gh repo clone <owner>/<slug> <dossier>` |
| Créer le tableau | `gh project create --owner <owner> --title "<Nom>" --format json` (garder `number` et `url`) |
| Relier le tableau au dépôt | `gh project link <number> --owner <owner> --repo <owner>/<slug>` |
| Lire le champ `Status` | `gh project field-list <number> --owner <owner> --format json` |
| Colonnes | réglages du tableau (`<url>/settings/fields/Status`) : options renommées et ajoutées à la main |
| Lister les labels | `gh label list -R <owner>/<slug>` |
| Créer un label | `gh label create <nom> -R <owner>/<slug> --color <hex> --description "<texte>"` |

## GitLab (`glab`)

| Action | Commande |
| --- | --- |
| Voir le dépôt | `glab repo view <owner>/<slug>` |
| Créer le dépôt | `glab repo create <slug> --private --group <owner>` (sans `--group` : compte personnel) |
| Cloner | `glab repo clone <owner>/<slug> <dossier>` |
| Colonnes (labels de statut) | `glab label create --name "status::<colonne>" --color <hex>` pour `ready`, `in-progress`, `to-deploy`, `in-review`, `done` (`Backlog` = colonne « Open » du tableau) |
| Créer le tableau | `glab api --method POST "projects/<owner>%2F<slug>/boards" -f name="<Nom>"` |
| Ajouter une colonne | `glab api --method POST "projects/<owner>%2F<slug>/boards/<board_id>/lists" -f label_id=<id>` (id lu par `glab api "projects/<owner>%2F<slug>/labels"`) |
| Créer un label | `glab label create --name <nom> --color <hex> --description "<texte>"` |

Les labels `status::…` sont exclusifs (labels à portée) : un ticket n'est que dans une
colonne à la fois, comme le champ `Status` de GitHub.
