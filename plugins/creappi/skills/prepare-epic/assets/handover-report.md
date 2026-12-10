# Rapport de préparation — Epic #{{epic_number}} ({{epic_title}})

## 1. État des maquettes `.dc.html`

- Statut visuel : {{mockup_status}}
- Fichiers `.dc.html` synchronisés : {{updated_html_files}}
- Journal des écarts : {{deviation_log_status}}

## 2. Plan d'exécution des Stories

| Vague | Story | Type | Maquette `.dc.html` | Où | Pourquoi | Commande à lancer |
| --- | --- | --- | --- | --- | --- | --- |
| {{wave}} | #{{story_number}} — {{story_title}} | {{story_type}} | `{{html_path}}` | {{venue}} | {{venue_reason}} | `{{command_to_run}}` |

- Les Stories d'une même vague tournent en même temps : une session cloud par Story `cloud`, un worktree par Story `local`.
- Une vague ne se lance qu'après la fusion des pull requests de la précédente.
- Colonnes du tableau : {{board_status}}
- `cloud + goldens` : la session joue elle-même `{{goldens_command}}` dans le cloud, régénère et commite une image nouvelle ou changée, et poste le résultat en commentaire de sa pull request. Rien n'est rejoué sur le Mac ; les images changées se vérifient à l'œil dans la pull request avant la fusion.
- Chaque Story n'écrit rien dans `CLAUDE.md` et se termine par `aidd-context:10-learn` dans le fichier de mémoire de son sujet (`aidd_docs/memory/` ou `internal/<sujet>.md`), commité dans sa PR.
- `blocked` : la Story attend la réponse à sa question, puis reprend la table des lieux.

## 3. Prochaine commande à copier-coller

```text
{{next_command}}
```

> Fill every `{{...}}` slot and remove this note before presenting the report.
