---
name: sync-rules
description: Récupère les règles partagées (.claude/rules) depuis le dépôt de règles (par défaut AlexandreMaillot/rules), écarte celles dont le projet prouve qu'il n'a pas besoin, demande en cas de doute et retient les réponses. Utiliser quand l'utilisateur veut « récupérer / importer / synchroniser les rules », « ajouter mes règles AIDD au projet », mettre à jour les rules locales depuis le remote, ou « revoir les règles écartées ».
---

# Sync Rules

## But

Amener dans le **projet courant** les règles partagées (`.claude/rules/**/*.md`) qui lui servent,
et seulement celles-là.

Claude Code charge toute règle sans champ `paths:` au lancement de chaque session, et les autres dès
qu'il lit un fichier qui correspond. Une règle qui ne concerne pas le projet coûte donc du contexte à
chaque session. Mais une règle écartée à tort fait perdre une information juste : **on n'écarte que
sur preuve, on demande pour tout le reste.**

## Paramètres (optionnels)

- Repo : celui que l'utilisateur donne (`owner/repo`), sinon `rules.repo` de `.claude/creappi.json`, sinon `AlexandreMaillot/rules`.
- Branche : celle que l'utilisateur donne, sinon `rules.branch` de la config, sinon `main`.
- Le dossier source dans le repo est toujours `.claude/rules`.
- « Toutes les règles, sans tri » : saute les étapes 3 à 7, laisse `rules.excluded` tel quel et lance
  `apply` avec `--all` ; préviens l'utilisateur que chaque règle sans `paths:` sera chargée à chaque
  session.
- « Revois tout » / « revoir les règles écartées » : rejuger toutes les règles (étape 3), y compris
  celles déjà écartées ou déjà présentes.

## Ce que le projet retient

Dans `.claude/creappi.json`, bloc `rules`, clé `excluded` : une entrée par règle écartée, par son
chemin sous `.claude/rules`.

```json
"excluded": {
  "03-frameworks-and-libraries/3-react.md": {
    "reason": "React : aucun package.json, aucun .jsx ni .tsx",
    "by": "proof",
    "check": "test -z \"$(git ls-files '*.jsx' '*.tsx' 'package.json' '**/package.json')\"",
    "date": "2026-12-09"
  },
  "00-architecture/0-rbac-seed-sync.md": {
    "reason": "pas de rôles dans ce projet (réponse de l'utilisateur)",
    "by": "user",
    "date": "2026-12-09"
  }
}
```

- `by: "proof"` : écartée par le skill, sur une preuve. `check` est la commande qui la reproduit,
  lancée à la racine du projet : elle réussit tant que la preuve tient.
- `by: "user"` : écartée par l'utilisateur après une question. On ne repose pas la question.
- Une règle **présente** dans le projet est une règle gardée : pas besoin de la noter, on ne
  repose pas la question.
- La clé `excluded` existe (même vide) dès la première revue : son absence veut dire « jamais revu ».

## Procédure

1. **Racine du projet** : confirme que tu y es (`.git`, `pubspec.yaml`, `package.json`…). Sinon,
   demande le chemin cible.

2. **Récupérer les règles partagées et établir le plan** (rien n'est écrit dans le projet) :

   ```bash
   set -e
   REPO="AlexandreMaillot/rules"
   BRANCH="main"
   TMP="$(mktemp -d)"
   git clone --depth 1 --filter=blob:none --sparse --branch "$BRANCH" \
     "https://github.com/$REPO.git" "$TMP"
   git -C "$TMP" sparse-checkout set .claude/rules
   [ -d "$TMP/.claude/rules" ] || { echo "ERREUR: $REPO@$BRANCH ne contient pas .claude/rules"; rm -rf "$TMP"; exit 1; }
   echo "TMP=$TMP"
   python3 "$SCRIPT" plan --remote "$TMP/.claude/rules"
   ```

   - `$SCRIPT` est le chemin de [sync_rules.py](scripts/sync_rules.py), dans le dossier de ce skill.

   - Le clone échoue dans une session cloud (dépôt privé hors de ses accès GitHub) : dis-le, et propose
     de lancer la synchro sur le Mac ou d'ajouter le dépôt de règles aux accès de la session.
   - Le plan donne : `a_juger` (règles partagées que ce projet n'a jamais vues ; toutes si
     `premiere_revue`), `a_mettre_a_jour`, `portee_du_projet`, `ecartees`,
     `ecartees_encore_presentes`, `ecartees_disparues_du_partage`, `locales_seulement`.

3. **Juger chaque règle de `a_juger`** (lis-la dans `$TMP`), dans cet ordre :

   1. **De quoi parle-t-elle ?** Une technologie (langage, framework, paquet, service), des dossiers
      ou des noms de fichiers (son `paths:`, son `globs:`, les chemins de son texte), ou une façon de
      travailler (méthode, git, revue, qualité) sans technologie.
   2. **Chercher la preuve dans le projet**, par des commandes, jamais de mémoire :
      - fichiers du langage (`git ls-files '*.php'`…), plateformes ciblées (web, iOS, Android) ;
      - dépendances déclarées (`pubspec.yaml`, `package.json`, `composer.json`, `requirements.txt`,
        `pyproject.toml`, `Podfile`, `build.gradle*`…), dans tous les paquets du dépôt ;
      - usage dans le code (`grep` de l'import, de l'API ou de la classe que la règle encadre) ;
      - dossiers et motifs visés (`git ls-files '<motif>'`) ;
      - mentions dans les documents du projet (`CLAUDE.md`, `AGENTS.md`, mémoire, cahier des charges,
        backlog) : une technologie **prévue** ou une règle **citée** compte comme présente.
   3. **Trancher** :
      - **Garder** : la technologie est utilisée ou prévue, ou la règle est une façon de travailler.
      - **Écarter sur preuve** (`by: "proof"`), seulement si **tout** ceci est vrai : la règle ne vaut
        que pour une technologie ou des dossiers précis ; aucun fichier, aucune dépendance, aucun
        usage ; aucune mention dans les documents du projet ; et tu peux écrire le `check` qui le
        montre.
      - **Demander** dans tous les autres cas. Exemples : la technologie du projet est la bonne mais
        la brique visée n'est pas encore utilisée (un widget, un paquet voisin) ; la règle vient du
        métier d'un autre projet ; la règle est citée quelque part mais semble sans objet ; ses
        dossiers n'existent pas mais pourraient exister sous un autre nom ; tu hésites.

      - **Proposer de retirer** quand la portée de la règle (`paths:`, sinon `globs:`) ne trouve
        aucun fichier du projet : la règle vaut ailleurs, mais ici elle serait chargée pour rien.
        Montre le motif et le résultat de `git ls-files '<motif>'`, et recommande « retirer du
        projet » ; si des fichiers du même rôle existent sous un autre nom ou un autre dossier,
        recommande plutôt d'adapter le `paths:` (étape 9). La règle reste dans le dépôt partagé.

   Ne juge jamais « peu utile » : ce n'est pas une preuve. Dans le doute, la règle reste.

4. **Revérifier les règles déjà écartées sur preuve** : lance le `check` de chaque entrée
   `by: "proof"`. S'il échoue (le projet a gagné la technologie ou le dossier), retire l'entrée : la
   règle revient à cette synchro, et tu le dis dans le rapport. Les entrées `by: "user"` ne bougent
   pas ; une entrée de `ecartees_disparues_du_partage` est retirée de la config.

5. **Poser les questions, en une fois** : regroupe les doutes par sujet (une question par
   technologie ou par famille de règles, pas une par fichier), chacune avec ce que tu as cherché et
   trouvé, et l'option que tu recommandes en premier. Chaque réponse « écarter » devient une entrée
   `by: "user"` avec la raison donnée. Sans réponse (session sans utilisateur) : la règle est gardée
   et listée « à trancher » dans le rapport ; à la synchro suivante elle sera présente, donc gardée.

6. **Montrer avant d'écrire, si des règles déjà présentes vont être supprimées**
   (`ecartees_encore_presentes` ou nouvelles écartées présentes dans le projet) : donne la liste avec
   la raison de chacune et attends l'accord. Une règle écartée qui n'est pas encore dans le projet
   n'est simplement pas copiée, sans accord à demander.

7. **Écrire la config** : mets à jour `rules.excluded` de `.claude/creappi.json` (crée la clé, même
   vide), sans toucher au reste du fichier.

8. **Appliquer**, puis nettoyer :

   ```bash
   python3 "$SCRIPT" apply --remote "$TMP/.claude/rules"
   rm -rf "$TMP"
   ```

   Le script :
   - copie les règles partagées non écartées (ajouts et mises à jour) ;
   - supprime du projet les règles écartées ;
   - ne touche pas aux règles du projet absentes du dépôt partagé (`locales_seulement`), ni à
     `commands/`, ni aux fichiers qui ne sont pas des `.md` ;
   - **garde la portée du projet** : quand une règle du projet a son propre `paths:`, différent de
     celui du dépôt partagé, son en-tête entier est gardé et seul le texte est mis à jour. La portée
     dépend des dossiers et des noms de fichiers de chaque projet. `--scope remote` reprend l'en-tête
     partagé à la place : seulement si l'utilisateur le demande.

9. **Portée des règles nouvelles** : pour chaque règle ajoutée qui a un `paths:`, vérifie qu'il
   trouve au moins un fichier (`git ls-files '<motif>'`). S'il ne trouve rien alors que la règle
   concerne le projet (noms de fichiers dans une autre langue, autre arborescence), propose le
   `paths:` adapté et applique-le après accord. Rappels utiles : `paths:` est le seul champ que
   Claude Code lit (`globs:` et `alwaysApply:` sont ignorés) ; un en-tête qui n'est pas du YAML
   valide fait charger la règle à chaque session.

10. Vérifie si `.claude/rules` est gitignoré dans le projet : si l'utilisateur veut versionner ses
    règles, ajuster `.gitignore`. Ne commite rien sans demande.

## Rapport final

Repo et branche utilisés, puis :

- **ajoutées** et **mises à jour** (nombre, et noms des ajoutées) ;
- **écartées à cette synchro**, chacune avec sa raison, en séparant « sur preuve » et « sur ta
  réponse » ;
- **revenues** (preuve qui ne tient plus) ;
- **à trancher** (questions restées sans réponse) ;
- **portée du projet gardée** (nombre) et **propres au projet** (`locales_seulement`, nombre) ;
- le nombre de règles chargées au lancement (sans `paths:`) et leur poids, avant et après.

Une règle écartée ici reste dans le dépôt partagé pour les autres projets : `push-rules` ne l'y
supprime pas. Rappelle qu'une règle écartée se retrouve en retirant son entrée de `rules.excluded`, ou en demandant
« revois les règles écartées ».
