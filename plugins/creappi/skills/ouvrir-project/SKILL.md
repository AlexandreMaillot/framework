---
name: ouvrir-project
description: 'Affiche le tableau GitHub Project du projet courant (ou ses tickets, ses PR, un ticket précis) dans le navigateur, avec l''adresse lue dans .claude/creappi.json. Utiliser quand l''utilisateur dit « ouvre le Project », « montre le tableau », « affiche mes tickets », « ouvre les PR ».'
---

# Ouvrir le Project GitHub

Affiche en direct le tableau GitHub du projet, sans rien générer ni recopier : la page
GitHub est la source, toujours à jour. Répondre en français, tutoiement.

## Réglages

Lire le bloc `github` de `.claude/creappi.json` à la racine du projet, sinon celui de
`~/.claude/creappi.json`, clé par clé :

| Clé | Rôle | Défaut |
| --- | --- | --- |
| `project` | adresse du tableau GitHub Project | aucun : demander l'adresse une fois, puis proposer de l'écrire dans `.claude/creappi.json` |
| `repo` | dépôt `owner/nom` pour les tickets et les PR | lu dans `git remote get-url origin` |

Exemple :

```json
{ "github": { "project": "https://github.com/users/AlexandreMaillot/projects/32" } }
```

## Quelle page

| Demande | Adresse |
| --- | --- |
| le Project, le tableau (défaut) | `<project>` |
| les tickets | `https://github.com/<repo>/issues` |
| les PR | `https://github.com/<repo>/pulls` |
| le ticket ou la PR n | `https://github.com/<repo>/issues/<n>` (GitHub redirige une PR) |
| une vue précise du tableau | `<project>/views/<n>` |

Une adresse donnée par l'utilisateur passe avant la config.

## Étapes

1. **Choisir le navigateur**, dans cet ordre :
   - le navigateur intégré de Claude Desktop (outils `Claude_Browser`, chargés en un seul
     appel ToolSearch) ;
   - Claude in Chrome (`mcp__claude-in-chrome__*`), si l'utilisateur le préfère ou si le
     navigateur intégré manque ;
   - sur le Mac sans ces outils : `open '<adresse>'` ;
   - sinon (session cloud sans navigateur) : donner le lien cliquable et s'arrêter.
2. **Réutiliser l'onglet.** Si un onglet montre déjà cette adresse (ou une page du même
   Project), le passer au premier plan et le recharger, au lieu d'en ouvrir un autre.
3. **Afficher le panneau** du navigateur intégré (`browser.show()`). S'il reste masqué, le
   dire et donner le geste : Cmd+Shift+B (Ctrl+Shift+B sous Windows) ou l'icône globe.
4. **Connexion GitHub.** Un Project privé demande d'être connecté. Si GitHub affiche sa
   page de connexion, essayer l'autre navigateur ; sinon demander à l'utilisateur de se
   connecter lui-même dans le panneau. Ne jamais saisir d'identifiant ni de mot de passe.
5. **Rendre compte en une phrase** : la page ouverte, et l'action attendue s'il y en a une.
   Ne pas affirmer que l'utilisateur voit le panneau.

## Ce que le skill ne fait pas

- Il ne lit ni ne résume les tickets : il montre la page. Pour une question sur un ticket,
  passer par `gh`.
- Il ne change aucune colonne du tableau.
