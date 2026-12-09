#!/usr/bin/env python3
"""Partie mécanique de sync-rules : compare, puis applique.

plan  : dit, en JSON, ce que la synchro ferait (rien n'est écrit).
apply : écrit les règles dans le projet selon `rules.excluded` de la config.

Aucune décision n'est prise ici : écarter une règle est le travail du skill,
qui l'écrit dans la config avant `apply`.
"""
import argparse
import json
import os
import sys

IGNORES = ("commands",)


def lister(racine):
    regles = {}
    for dossier, sous, fichiers in os.walk(racine):
        sous[:] = [s for s in sous if s not in IGNORES]
        for nom in fichiers:
            if nom.endswith(".md"):
                chemin = os.path.join(dossier, nom)
                regles[os.path.relpath(chemin, racine).replace(os.sep, "/")] = chemin
    return regles


def lire(chemin):
    with open(chemin, encoding="utf-8") as f:
        return f.read()


def decouper(texte):
    """Rend (lignes de l'en-tête ou None, corps)."""
    lignes = texte.split("\n")
    if not lignes or lignes[0].strip() != "---":
        return None, texte
    for i in range(1, len(lignes)):
        if lignes[i].strip() == "---":
            return lignes[1:i], "\n".join(lignes[i + 1:])
    return None, texte


def bloc_paths(entete):
    """Rend (début, fin) du bloc `paths:` dans l'en-tête, ou None."""
    if entete is None:
        return None
    for i, ligne in enumerate(entete):
        if ligne.startswith("paths:"):
            fin = i + 1
            while fin < len(entete) and (
                entete[fin].startswith((" ", "\t", "-")) or not entete[fin].strip()
            ):
                fin += 1
            while fin > i + 1 and not entete[fin - 1].strip():
                fin -= 1
            return i, fin
    return None


def paths_de(texte):
    entete, _ = decouper(texte)
    bloc = bloc_paths(entete)
    return None if bloc is None else entete[bloc[0]:bloc[1]]


def avec_portee_du_projet(distant, local):
    """Corps distant ; en-tête du projet quand il porte son propre `paths:`.

    L'en-tête entier est gardé, pas seulement `paths:` : greffé dans un en-tête
    distant qui n'est pas du YAML valide, il serait ignoré avec lui.
    """
    portee = paths_de(local)
    if portee is None or portee == paths_de(distant):
        return distant
    entete, _ = decouper(local)
    return "---\n" + "\n".join(entete) + "\n---\n" + decouper(distant)[1]


def ecartees(config):
    if not os.path.exists(config):
        return {}, False
    regles = json.loads(lire(config)).get("rules", {})
    exclues = regles.get("excluded", {})
    if isinstance(exclues, list):  # ancienne forme : simple liste de chemins
        exclues = {chemin: {} for chemin in exclues}
    return exclues, "excluded" in regles


def planifier(args):
    distantes, locales = lister(args.remote), lister(args.dest) if os.path.isdir(args.dest) else {}
    exclues, deja_revu = ecartees(args.config)
    plan = {
        "premiere_revue": not deja_revu,
        "a_juger": [],          # nouvelles côté partagé, jamais vues par ce projet
        "a_mettre_a_jour": [],  # présentes des deux côtés, texte différent
        "portee_du_projet": [], # le projet a son propre paths:
        "identiques": 0,
        "ecartees": sorted(r for r in distantes if r in exclues),
        "ecartees_encore_presentes": sorted(r for r in locales if r in exclues),
        "ecartees_disparues_du_partage": sorted(r for r in exclues if r not in distantes),
        "locales_seulement": sorted(r for r in locales if r not in distantes and r not in exclues),
    }
    for rel in sorted(distantes):
        if rel in exclues:
            continue
        distant = lire(distantes[rel])
        if rel not in locales:
            plan["a_juger"].append(rel)
            continue
        local = lire(locales[rel])
        if paths_de(local) is not None and paths_de(local) != paths_de(distant):
            plan["portee_du_projet"].append(rel)
        cible = distant if args.scope == "remote" else avec_portee_du_projet(distant, local)
        if cible == local:
            plan["identiques"] += 1
        else:
            plan["a_mettre_a_jour"].append(rel)
    if plan["premiere_revue"]:
        plan["a_juger"] = sorted(r for r in distantes if r not in exclues)
    json.dump(plan, sys.stdout, ensure_ascii=False, indent=2)
    print()


def appliquer(args):
    distantes = lister(args.remote)
    exclues = {} if args.all else ecartees(args.config)[0]
    locales = lister(args.dest) if os.path.isdir(args.dest) else {}
    bilan = {"ajoutees": [], "mises_a_jour": [], "supprimees": [], "portee_gardee": []}
    for rel in sorted(distantes):
        if rel in exclues:
            continue
        distant = lire(distantes[rel])
        cible_chemin = os.path.join(args.dest, rel)
        if rel in locales:
            local = lire(locales[rel])
            cible = distant if args.scope == "remote" else avec_portee_du_projet(distant, local)
            if cible != distant:
                bilan["portee_gardee"].append(rel)
            if cible == local:
                continue
            bilan["mises_a_jour"].append(rel)
        else:
            cible = distant
            bilan["ajoutees"].append(rel)
        os.makedirs(os.path.dirname(cible_chemin), exist_ok=True)
        with open(cible_chemin, "w", encoding="utf-8") as f:
            f.write(cible)
    for rel in sorted(locales):
        if rel in exclues:
            os.remove(locales[rel])
            bilan["supprimees"].append(rel)
    json.dump(bilan, sys.stdout, ensure_ascii=False, indent=2)
    print()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("mode", choices=("plan", "apply"))
    p.add_argument("--remote", required=True, help="dossier .claude/rules du dépôt partagé")
    p.add_argument("--dest", default=".claude/rules")
    p.add_argument("--config", default=".claude/creappi.json")
    p.add_argument("--scope", choices=("project", "remote"), default="project")
    p.add_argument("--all", action="store_true", help="copier toutes les règles, sans tri")
    args = p.parse_args()
    if not os.path.isdir(args.remote):
        sys.exit("ERREUR: %s introuvable" % args.remote)
    (planifier if args.mode == "plan" else appliquer)(args)


if __name__ == "__main__":
    main()
