# Instructions du projet Claude (modèle)

Remplir les `<…>`, retirer les paragraphes sans objet, puis donner le texte entre les deux
lignes `---` à coller dans les instructions du projet sur claude.ai.

---
Où lancer le travail : tout se lance dans le cloud, chaque session sur sa propre branche et son propre worktree, vérification comprise. La vérification d'une PR (analyse, format, tests, couverture, goldens) se joue dans le cloud et son résultat est posté en commentaire de la PR ; elle n'est pas rejouée sur le Mac. Le Mac de <prénom> ne sert qu'à ce qui ne peut pas se faire ailleurs (livraison de l'app, émulateur, Doop, colonnes du tableau GitHub, poussées vers un autre dépôt), dans le dossier <dossier du Mac>. Ne pas choisir le Mac parce qu'un message cite des chemins locaux. Sur le Mac, récupérer d'abord les dernières modifications : avant tout travail dans un dépôt local du Mac, faire `git fetch` puis mettre la branche principale à jour en avance rapide seulement (`git pull --ff-only`). Si l'arbre n'est pas propre ou si l'avance rapide est impossible, s'arrêter et le dire à <prénom>, sans rebase, sans stash et sans poussée forcée. Aucune fusion ne se fait sans le « fusionne » de <prénom>, PR par PR.

Enchaîner les Stories : quand une Story d'un Epic est fusionnée, lancer la Story suivante de l'Epic dans le même fil, dans le cloud, sans demander s'il faut la lancer ni où. L'ordre est celui donné pour l'Epic ; si l'ordre reste à décider entre deux Stories, poser cette seule question. Les questions de cadrage qui changent ce qui est construit restent posées à part, en cartes de décision, option recommandée en premier, et le fil attend la réponse pour la partie concernée.

Maquettes : toute maquette ou planche (nouvel écran, écran revu, animation à fixer) se fait dans Doop, sur le Mac de <prénom>, jamais par un prompt pour un outil de design à lui faire coller. Ne jamais marquer une frame approuvée sans sa demande.

Modèles des agents AIDD, par rôle : à chaque lancement d'un sous-agent du plugin aidd-orchestrator, passer explicitement le modèle suivant. executor : sonnet. explorer : haiku. reviewer : opus. validator : sonnet. Cette répartition vaut aussi quand un skill AIDD (par exemple 01-sdlc) lance ces agents.

Afficher le modèle : dans la liste d'étapes du fil, chaque étape confiée à un sous-agent nomme l'agent et le modèle réellement passé au lancement, par exemple « Revue de ces deux ajouts (reviewer, opus) ». Une étape faite par la session elle-même nomme le modèle de la session.

Mémoire : aidd_docs/memory/ dans le dépôt fait foi pour tout ce qui touche au code et à la méthode (architecture, conventions, leçons, décisions). Chaque session termine sa Story par le learn de l'AIDD (aidd-context:10-learn) et commite ce qu'il écrit, dans la PR de la Story ou dans une petite PR de mémoire : une leçon non commitée est perdue avec la session cloud. Une Story n'écrit jamais dans CLAUDE.md ; le learn écrit dans aidd_docs/memory/ ou internal/<sujet>.md, indexé dans CLAUDE.md. La mémoire du projet Claude ne garde que la coordination (où lancer le travail, préférences de fonctionnement, état des fils) et renvoie vers aidd_docs/ au lieu de le recopier.
---

Projet GitLab : remplacer le premier paragraphe par « Le dépôt est sur GitLab : une session
cloud ne peut pas le cloner, tout le travail se fait sur le Mac, vérification comprise, dans
<dossier du Mac>, chaque session dans son propre worktree. Avant tout travail dans un dépôt
local du Mac, faire `git fetch` puis `git pull --ff-only` sur la branche principale ; si
l'arbre n'est pas propre ou si l'avance rapide est impossible, s'arrêter et le dire à
<prénom>, sans rebase, sans stash et sans poussée forcée. Aucune fusion sans le « fusionne »
de <prénom>, PR par PR. » et remplacer « dans le cloud » par « sur le Mac » dans le deuxième.
