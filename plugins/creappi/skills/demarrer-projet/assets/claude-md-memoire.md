# Sections mémoire du CLAUDE.md (modèle)

Coller les deux sections entre les lignes `---` dans le `CLAUDE.md` du projet, juste après
son paragraphe d'introduction. Remplacer `<prénom>` ; le tableau reste vide jusqu'au premier
sujet.

---
## Où écrire ce qu'on apprend

Ce fichier ne grossit pas avec les Stories.

- Une Story n'écrit rien dans `CLAUDE.md`. Il ne garde que l'architecture, les
  principes, la CI, les commandes et les conventions ; il ne change que sur une demande
  de <prénom>.
- Ce qu'une Story apprend passe par `aidd-context:10-learn`, qui l'écrit dans le fichier de
  mémoire de son sujet : `aidd_docs/memory/*.md` pour une leçon qui vaut partout (chargé à
  chaque session), `aidd_docs/memory/internal/<sujet>.md` pour le détail d'un écran ou d'un
  système (lu à la demande, d'après l'index ci-dessous). Un choix devient une décision, un
  comportement une règle, comme le prévoit le learn.
- Un sujet nouveau sans fichier : créer `internal/<sujet>.md` avec son en-tête (`name`,
  `description` : quand le lire) et l'ajouter à l'index.

## Mémoire détaillée (à lire à la demande)

Avant de toucher à un de ces sujets, lire son fichier :

| Fichier | À lire pour |
|---|---|
---
