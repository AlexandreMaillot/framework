---
name: sync-rules
description: >-
  Récupère les règles partagées (.claude/rules) depuis le dépôt de règles
  (par défaut AlexandreMaillot/rules) et les dépose dans le projet courant.
  Utiliser quand l'utilisateur veut « récupérer / importer / synchroniser les
  rules », « ajouter mes règles AIDD au projet », ou mettre à jour les rules
  locales depuis le remote.
---

# Sync Rules

## But

Copier le dossier `.claude/rules/` (règles généralisées, format `.md`) depuis le dépôt de règles
(branche `main`) vers le **projet courant**.

## Paramètres (optionnels)

- Repo : celui que l'utilisateur donne (`owner/repo`), sinon `rules.repo` de `.claude/creappi.json`, sinon `AlexandreMaillot/rules`.
- Branche : celle que l'utilisateur donne, sinon `rules.branch` de la config, sinon `main`.
- Le dossier source dans le repo est toujours `.claude/rules`.

## Procédure

1. Confirme que tu es bien à la racine du projet courant (présence d'un `.git`, `pubspec.yaml`,
   `package.json`, etc.). Si non, demande le chemin cible.
2. Récupère uniquement `.claude/rules` du repo via un clone superficiel + sparse-checkout,
   puis copie dans le projet. Lance ce script (adapter REPO/BRANCH selon les paramètres) :

   ```bash
   set -e
   REPO="AlexandreMaillot/rules"
   BRANCH="main"
   DEST=".claude/rules"
   TMP="$(mktemp -d)"
   git clone --depth 1 --filter=blob:none --sparse --branch "$BRANCH" \
     "https://github.com/$REPO.git" "$TMP"
   git -C "$TMP" sparse-checkout set .claude/rules
   if [ ! -d "$TMP/.claude/rules" ]; then
     echo "ERREUR: $REPO@$BRANCH ne contient pas .claude/rules"; rm -rf "$TMP"; exit 1
   fi
   mkdir -p "$DEST"
   cp -R "$TMP/.claude/rules/." "$DEST/"
   echo "Règles copiées dans $DEST :"
   find "$DEST" -name '*.md' | wc -l | xargs echo "  fichiers .md :"
   rm -rf "$TMP"
   ```

   - Le clone échoue dans une session cloud (dépôt privé hors de ses accès GitHub) : dis-le, et propose
     de lancer la synchro sur le Mac ou d'ajouter le dépôt de règles aux accès de la session.
3. La copie **écrase** les fichiers de même nom et **ajoute** les nouveaux ; elle ne supprime
   pas les fichiers locaux absents du remote. Si l'utilisateur veut un **miroir exact**
   (supprimer en local ce qui n'existe plus côté remote), supprime d'abord les `.md` sous
   `.claude/rules` (hors `commands/` et scripts) avant la copie, et préviens-le.
4. Rappelle ces points si pertinent :
   - Claude Code ne charge pas automatiquement `.claude/rules/` — ces règles servent de
     référence/contexte ou sont lues par les commandes `aidd-dev` (qui attendent du `.md`).
   - Vérifie si `.claude/rules` est gitignoré dans le projet (fréquent) : si l'utilisateur veut
     les versionner, ajuster `.gitignore`.

## Rapport final

Indique le nombre de fichiers copiés, le repo/branche utilisés, et tout fichier local conservé
(non présent dans le remote).
