---
name: push-rules
description: >-
  Publie les règles GÉNÉRIQUES locales (.claude/rules, .md) du projet courant
  vers le dépôt de règles (par défaut AlexandreMaillot/rules, l'inverse de
  sync-rules), en excluant toute règle spécifique au projet et sans créer de
  doublon. Utiliser quand l'utilisateur veut « pousser / publier / remonter /
  mettre à jour les rules sur le repo », « partager mes nouvelles règles génériques ».
---

# Push Rules

## But

Propager vers le dépôt de règles (branche `main`) uniquement les
**règles génériques réutilisables** (`.claude/rules/**/*.md`) du **projet courant**. Inverse de
`sync-rules`.

Trois invariants stricts :

1. **Génériques seulement** — aucune règle spécifique au projet (pas de préfixe d'ADR comme `PROG-xxx`/`DEC-xxx`, pas
   de nom d'app/projet, pas de chemin ou token propre au projet).
2. **`.md` uniquement** — jamais de scripts, `commands/`, ni fichiers non-`.md`.
3. **Pas de doublon** — ne pas republier un fichier déjà identique sur le remote, ni créer deux
   règles équivalentes (même sujet sous deux noms).

Par défaut : **Pull Request** (réversible), pas de push direct sur `main`.

## Paramètres (optionnels)

- Repo cible : celui que l'utilisateur donne (`owner/repo`), sinon `rules.repo` de `.claude/creappi.json`, sinon `AlexandreMaillot/rules`.
- Branche de base : celle que l'utilisateur donne, sinon `rules.branch` de la config, sinon `main`.
- Marqueurs du projet : `rules.projectMarkers` de la config (expression régulière étendue : nom d'app, préfixes d'ADR, tokens du design system). Absents : déduis-les du projet (nom du dépôt et des paquets, préfixes d'ADR, classes du thème) et montre-les à l'utilisateur avant l'étape 3.
- Mode : défaut **PR** ; **push direct** seulement si explicitement demandé.
- Liste explicite : si l'utilisateur donne des fichiers/règles précis, ne traiter que ceux-là
  (toujours après les filtres génériques + dédup).

## Procédure

1. **Vérifier la source & prérequis** : présence de `.claude/rules/` dans le projet courant
   (sinon `/sync-rules` d'abord). `gh auth status` OK + droits d'écriture sur la cible.
   - Session cloud : ce skill se lance en local, sur le Mac, où `gh` peut écrire sur le dépôt de règles.
     Dis-le à l'utilisateur et arrête-toi sans rien publier.

2. **Cloner le remote + lister les candidats locaux** (hors repo courant ; ne rien committer
   dans le projet courant) :

   ```bash
   set -e
   REPO="AlexandreMaillot/rules"
   BRANCH="main"
   SRC=".claude/rules"
   [ -d "$SRC" ] || { echo "ERREUR: pas de $SRC dans le projet courant"; exit 1; }
   TMP="$(mktemp -d)"
   git clone --depth 1 --branch "$BRANCH" "https://github.com/$REPO.git" "$TMP"
   REMOTE="$TMP/.claude/rules"
   mkdir -p "$REMOTE"
   echo "TMP=$TMP"

   # Candidats = .md locaux, hors commands/
   echo "=== Candidats (.md, hors commands/) ==="
   find "$SRC" -type f -name '*.md' -not -path '*/commands/*' | sort
   ```

3. **Pré-filtre mécanique « spécificité projet »** — sortir les suspects à exclure/généraliser,
   avec les marqueurs du projet (paramètre ci-dessus) :

   ```bash
   MARQUEURS='PROG-[0-9]|DEC-[0-9]'   # + "|<rules.projectMarkers>"
   echo "=== SUSPECTS projet (à exclure ou généraliser) ==="
   grep -rlEi "$MARQUEURS" "$SRC" --include='*.md' | grep -v '/commands/' | sort || echo "(aucun)"
   ```

4. **Passe sémantique (jugement)** : pour chaque candidat **non** suspect ET chaque suspect,
   lire le contenu et trancher :
   - Règle **générique** (idiome Flutter/Dart/TS/Python, convention transverse, sans exemple lié
     au projet) → **publier**.
   - Règle **spécifique projet** (exemples d'ADR, chemins/classes/maquettes du projet,
     décisions internes) → **exclure** par défaut. Proposer éventuellement une **version
     généralisée** (retirer les exemples projet) si l'utilisateur le souhaite, mais ne jamais
     publier la version brute spécifique.
   - En cas de doute, **demander** à l'utilisateur plutôt que publier.

5. **Dédup vs remote (et interne)** — ne copier que les fichiers réellement nouveaux/différents,
   et repérer les équivalents sous un autre nom :

   ```bash
   # Pour chaque candidat RETENU à l'étape 4 (lister leurs chemins dans $RETENUS) :
   #   - identique (même contenu, où que ce soit sur le remote) → SKIP (doublon)
   #   - même nom de fichier mais contenu différent → mise à jour (OK)
   #   - sujet équivalent sous un autre nom → NE PAS dupliquer, signaler à l'utilisateur
   declare -A REMOTE_HASH
   while IFS= read -r f; do REMOTE_HASH["$(md5 -q "$f" 2>/dev/null || md5sum "$f" | cut -d' ' -f1)"]="$f"; done \
     < <(find "$REMOTE" -type f -name '*.md' -not -path '*/commands/*')
   for c in $RETENUS; do
     h="$(md5 -q "$c" 2>/dev/null || md5sum "$c" | cut -d' ' -f1)"
     if [ -n "${REMOTE_HASH[$h]}" ]; then
       echo "SKIP (doublon identique sur remote : ${REMOTE_HASH[$h]}) : $c"
     else
       rel="${c#"$SRC"/}"
       mkdir -p "$REMOTE/$(dirname "$rel")"
       cp "$c" "$REMOTE/$rel"
       echo "PUBLIE : $rel"
     fi
   done
   git -C "$TMP" add .claude/rules
   echo "=== Diff à publier ==="; git -C "$TMP" status --short
   ```

   > Dédup par **nom de base** aussi : si deux règles couvrent le même sujet sous des noms
   > différents (`3-flutter-x.md` vs `flutter-x.md`), ne pas créer le second — préférer mettre à
   > jour l'existant ou demander.
   >
   > `declare -A` exige bash 4 : sur macOS, lancer le script avec le bash de Homebrew, pas `/bin/bash` 3.2.

6. **Aucun changement** (`git status` vide) → « rien à publier » + nettoyer `$TMP` + stop.

7. **Confirmer** (action sortante) : récap des fichiers publiés / exclus (projet) / sautés
   (doublons). Demander PR (défaut) ou push direct. Ne jamais pousser sans accord.

8. **Publier** (terminer chaque message de commit et le corps de la PR par les lignes d'attribution de la session, s'il y en a) :

   - **PR (défaut)** :
     ```bash
     cd "$TMP"; STAMP="$(date +%Y%m%d-%H%M%S)"
     git checkout -b "rules-update-$STAMP"
     git commit -m "chore(rules): ajout règles génériques"
     git push -u origin "rules-update-$STAMP"
     gh pr create --repo "$REPO" --base "$BRANCH" --head "rules-update-$STAMP" \
       --title "chore(rules): mise à jour règles partagées" \
       --body "Règles génériques remontées via le skill \`push-rules\` (spécificités projet exclues, doublons écartés)."
     ```

   - **Push direct sur `main`** (si demandé) :
     ```bash
     cd "$TMP"
     git commit -m "chore(rules): ajout règles génériques"
     git push origin "HEAD:$BRANCH"
     ```

9. **Nettoyer** : `rm -rf "$TMP"`.

## Rapport final

Lister : repo/branche cible, mode (PR + URL, ou push direct + SHA), et trois groupes —
**publiées** (génériques nouvelles/maj), **exclues** (spécifiques projet, avec la raison),
**sautées** (doublons identiques sur remote).

## Notes

- Ne JAMAIS committer/pusher dans le repo du projet courant : tout se passe dans le clone `$TMP`.
- `commands/` et les non-`.md` ne sont jamais publiés (symétrique avec `sync-rules`).
- `md5` (macOS) vs `md5sum` (Linux) : le script gère les deux.
- Si `gh` n'est pas authentifié : demander `! gh auth login` puis réessayer.
