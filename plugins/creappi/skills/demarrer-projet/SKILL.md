---
name: demarrer-projet
description: 'Fait passer par toutes les étapes de démarrage d''un nouveau projet client Créapp-i (dépôt GitHub ou GitLab, tableau, projet Claude, règles, AIDD, cadrage, premier Epic), exécute ce qu''une commande règle et guide le reste. Utiliser quand l''utilisateur dit « je démarre un projet client », « démarrer un projet », « mettre en place un nouveau projet », ou veut reprendre un démarrage en cours.'
---

# Démarrer un projet

Parcours complet de mise en place d'un projet client, pour ne rien oublier. Répondre en
français, tutoiement, court.

```mermaid
flowchart LR
  machine["actions/01-machine.md"]
  depot["actions/02-depot-et-tableau.md"]
  claude["actions/03-projet-claude.md"]
  aidd["actions/04-regles-et-aidd.md"]
  cadrage["actions/05-cadrage-et-backlog.md"]
  entry([demande]) --> machine
  machine -->|"outils manquants"| stopped((arrêt : à installer))
  machine --> depot --> claude --> aidd --> cadrage --> done((projet prêt))
```

## Règles transversales

- **Ce que le skill fait, ce qu'il guide.** Il exécute tout ce qu'une commande (`gh`,
  `glab`, `git`, `flutter`, `firebase`) ou un fichier règle. Il guide ce qui se passe dans
  une interface (claude.ai, réglages de la forge) : il donne le lien, le texte
  prêt à coller, et attend le « fait » de l'utilisateur avant de cocher.
- **Suivi.** Chaque étape a une ligne dans le fichier de suivi
  ([assets/suivi-demarrage.md](assets/suivi-demarrage.md)) : `.claude/creappi/demarrage.md`
  dans le dépôt une fois cloné, en mémoire de conversation avant. Au lancement, s'il existe,
  le relire et reprendre à la première ligne non cochée. Une étape sautée est notée
  « sautée » avec sa raison, jamais effacée. Commiter le suivi à chaque étape.
- **Hors de ce skill : le socle technique** (création de l'app, flavors, CI, Firebase,
  signature, icône). Il a son propre skill ; ce parcours le rappelle à sa place, sans le faire.
- **Rien d'irréversible sans accord.** Créer un dépôt, un tableau, des labels, pousser : annoncer la commande exacte et attendre le « oui » la première
  fois dans la conversation. Jamais de secret (mot de passe, clé `.p8`, jeton) dans la
  conversation ni dans un fichier suivi.
- **Où ça tourne.** Session cloud : seulement le dépôt GitHub du projet est accessible ;
  tout ce qui touche un autre dépôt (règles, fork), un dépôt GitLab ou le disque du Mac
  passe par le Mac (Remote Control ou terminal de l'utilisateur). Le dire avant l'étape.
- **Forge.** GitHub ou GitLab, choisie à l'étape 2 et écrite dans `.claude/creappi.json`
  (`forge`). Les commandes de chaque forge sont dans [references/forges.md](references/forges.md).
- **Valeurs du projet.** Elles vont dans `.claude/creappi.json`, décrit dans
  [references/project-config.md](references/project-config.md). Le skill ne contient aucune
  valeur propre à un projet.
- **Questions qui changent ce qui est construit** (forge, propriétaire, type de projet, nom) : les
  poser une par une, option recommandée en premier, et attendre la réponse pour la partie
  concernée.
- Ne pas refaire une étape déjà faite : vérifier d'abord (dépôt existant, fichier présent,
  plugin installé) et cocher.

## Rapport final

Le fichier de suivi complet (fait, sauté et pourquoi, reste à faire), les adresses du dépôt
et du tableau, et la prochaine action : lancer `prepare-epic` sur le premier Epic.
