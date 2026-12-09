---
name: sync-rules
description: >-
  Récupère les règles partagées (.claude/rules) depuis le dépôt de règles
  (par défaut AlexandreMaillot/rules), dépose dans le projet courant celles
  qui lui servent et retire celles qui ne lui servent pas ; demande en cas de
  doute. Utiliser quand l'utilisateur veut « récupérer / importer /
  synchroniser les rules », « ajouter mes règles AIDD au projet », ou mettre à
  jour les rules locales depuis le remote.
---

# Sync Rules

## But

Mettre à jour `.claude/rules/` du **projet courant** depuis le dépôt de règles (branche `main`),
en ne gardant que les règles **utiles à ce projet** : une règle chargée pour rien coûte des
tokens à chaque requête.

Trois invariants :

1. **Rien d'inutile** : une règle qui vise une technologie, un paquet ou un dossier absent du
   projet n'est pas copiée, et elle est retirée si elle est déjà là.
2. **Le doute se demande** : une règle n'est retirée que sur une preuve d'absence. Sans preuve,
   demande à l'utilisateur.
3. **Les règles du projet restent** : un fichier local absent du dépôt de règles n'est jamais
   supprimé.

## Paramètres (optionnels)

- Repo : celui que l'utilisateur donne (`owner/repo`), sinon `rules.repo` de `.claude/creappi.json`, sinon `AlexandreMaillot/rules`.
- Branche : celle que l'utilisateur donne, sinon `rules.branch` de la config, sinon `main`.
- Le dossier source dans le repo est toujours `.claude/rules`.
- Règles écartées : `rules.excluded` de la config, liste de chemins relatifs à `.claude/rules`
  (`02-programming-languages/2-typescript.md`). Le skill la lit et la tient à jour.

## Procédure

1. Confirme que tu es bien à la racine du projet courant (présence d'un `.git`, `pubspec.yaml`,
   `package.json`, etc.). Si non, demande le chemin cible.
2. Récupère `.claude/rules` du repo dans un dossier temporaire, **sans rien copier encore**
   (adapter REPO/BRANCH selon les paramètres) :

   ```bash
   set -e
   REPO="AlexandreMaillot/rules"
   BRANCH="main"
   TMP="$(mktemp -d)"
   git clone --depth 1 --filter=blob:none --sparse --branch "$BRANCH" \
     "https://github.com/$REPO.git" "$TMP"
   git -C "$TMP" sparse-checkout set .claude/rules
   if [ ! -d "$TMP/.claude/rules" ]; then
     echo "ERREUR: $REPO@$BRANCH ne contient pas .claude/rules"; rm -rf "$TMP"; exit 1
   fi
   echo "TMP=$TMP"
   find "$TMP/.claude/rules" -type f -name '*.md' | sort
   ```

   - Le clone échoue dans une session cloud (dépôt privé hors de ses accès GitHub) : dis-le, et propose
     de lancer la synchro sur le Mac ou d'ajouter le dépôt de règles aux accès de la session.
3. **Relève ce que le projet contient** : langages (extensions des fichiers suivis par Git),
   dépendances (`pubspec.yaml`, `package.json`, `composer.json`, `requirements.txt`,
   `pyproject.toml`… de chaque paquet), services (Firebase, Firestore, hébergement web),
   plateformes (web, iOS, Android) et dossiers de code.
4. **Classe chaque règle du dépôt** en lisant son en-tête (`paths:`, `globs:`, `description:`)
   et son contenu :
   - **Écartée** : son chemin est dans `rules.excluded`. Elle n'est pas copiée. Si le relevé de
     l'étape 3 montre que sa technologie est arrivée dans le projet depuis, signale-le et
     demande s'il faut la reprendre.
   - **Utile** : sa technologie, son paquet ou son dossier est dans le projet, ou c'est une
     règle de méthode qui vaut partout (nommage, Git, tests, façon de travailler).
   - **Inutile** : une preuve d'absence existe. Le langage n'a aucun fichier dans le projet ; le
     paquet ou le framework n'est dans aucun manifeste ; le service n'est pas utilisé ; ses
     `paths:` ou `globs:` ne correspondent à aucun fichier **et** les dossiers visés n'existent
     pas ; la plateforme n'est pas ciblée.
   - **Doute** : tout le reste. Par exemple un paquet absent aujourd'hui mais plausible demain,
     une règle déjà modifiée en local, une règle « toujours appliquer » dont le sujet ne se
     rattache à rien de vérifiable, une règle que `CLAUDE.md` contredit.
5. **Demande pour chaque doute**, en une seule question qui liste les règles avec, pour chacune,
   une ligne de raison et ta recommandation : garder ou écarter. N'écarte rien tant que
   l'utilisateur n'a pas répondu ; sans réponse, la règle est gardée.
6. **Applique** :
   - copie les règles utiles et les doutes gardés dans `.claude/rules/`, même chemin que dans
     le dépôt (écrase le fichier de même nom, ajoute les nouveaux) ;
   - supprime de `.claude/rules/` les règles inutiles et les doutes écartés qui s'y trouvent,
     **seulement si le fichier existe aussi dans le dépôt de règles** ;
   - écris dans `rules.excluded` de `.claude/creappi.json` les chemins écartés, triés, sans
     doublon, et retires-en ceux que l'utilisateur a repris. Crée le fichier ou la clé s'ils
     manquent, sans toucher au reste de la config ;
   - supprime le dossier temporaire (`rm -rf "$TMP"`).
7. Si l'utilisateur veut **toutes** les règles, sans tri : copie tout (`cp -R "$TMP/.claude/rules/." .claude/rules/`),
   laisse `rules.excluded` tel quel et préviens-le du coût en tokens.
8. Rappelle ces points si pertinent :
   - Claude Code charge une règle sans `paths:` à chaque requête, et une règle avec `paths:`
     seulement quand un fichier correspondant est lu : une règle gardée gagne à avoir sa portée.
   - Une règle écartée ici reste dans le dépôt de règles : `push-rules` ne la supprime pas.
   - Vérifie si `.claude/rules` est gitignoré dans le projet (fréquent) : si l'utilisateur veut
     les versionner, ajuster `.gitignore`.

## Rapport final

Indique le repo et la branche utilisés, puis quatre groupes : règles **copiées** (nouvelles ou
mises à jour), règles **écartées** avec la preuve d'absence de chacune, règles **gardées après
question**, et fichiers locaux **conservés** parce qu'absents du dépôt de règles.
