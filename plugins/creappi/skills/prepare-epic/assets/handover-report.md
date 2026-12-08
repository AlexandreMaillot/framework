# Rapport de préparation — Epic #{{epic_number}} ({{epic_title}})

## 1. État des maquettes `.dc.html`

- Statut visuel : {{mockup_status}}
- Fichiers `.dc.html` synchronisés : {{updated_html_files}}
- Journal des écarts : {{deviation_log_status}}

## 2. Plan d'exécution des Stories

| Vague | Story | Type | Maquette `.dc.html` | Où | Pourquoi | Modèle recommandé | Commande à lancer |
| --- | --- | --- | --- | --- | --- | --- | --- |
| {{wave}} | #{{story_number}} — {{story_title}} | {{story_type}} | `{{html_path}}` | {{venue}} | {{venue_reason}} | {{recommended_model}} | `{{command_to_run}}` |

- Les Stories d'une même vague tournent en même temps : une session cloud par Story `cloud`, un worktree par Story `local`.
- Une vague ne se lance qu'après la fusion des pull requests de la précédente.
- `cloud + goldens` : sur le Mac, avant la fusion, jouer `{{goldens_command}}` sur la branche de la pull request ; une image nouvelle ou changée se régénère, se vérifie à l'œil et se commite sur la branche.
- `blocked` : la Story attend la réponse à sa question, puis reprend la table des lieux.

## 3. Prochaine commande à copier-coller

```text
{{next_command}}
```

> Fill every `{{...}}` slot and remove this note before presenting the report.
