---
name: emulator
description: 'Démarre l''émulateur Android et ws-scrcpy si nécessaire, puis affiche l''écran de l''émulateur en direct dans un onglet de navigateur. Utiliser quand l''utilisateur demande d''ouvrir, lancer, afficher ou piloter l''émulateur. Sur le Mac ; un fil cloud relié au Mac le démarre par Remote Control et l''affiche dans son propre navigateur intégré.'
---

# Émulateur Android

L'émulateur s'affiche en direct grâce à `ws-scrcpy` et se pilote via le serveur MCP
`mobile` (`@mobilenext/mobile-mcp`).

## Où il tourne

Sur le Mac de l'utilisateur : il faut l'émulateur, `adb`, `ws-scrcpy` et le serveur MCP
`mobile` de la machine. Une session cloud reliée au Mac (fil de projet) passe par une
session Remote Control pour les étapes 1 à 3, puis ouvre le flux elle-même (étape 4). Une
session cloud sans Mac relié dit qu'il se lance sur le Mac et s'arrête.

## Réglages

Lire le bloc `emulator` de `.claude/creappi.json` à la racine du projet, sinon celui de
`~/.claude/creappi.json` (réglages de la machine), clé par clé. Sans valeur, le défaut :

| Clé | Rôle | Défaut |
| --- | --- | --- |
| `avd` | AVD lancé quand aucun émulateur ne tourne | le premier listé par `flutter emulators` |
| `wsScrcpyDir` | dossier `dist` de ws-scrcpy | `~/tools/ws-scrcpy/dist` |
| `port` | port de ws-scrcpy | `8000` |

Exemple :

```json
{ "emulator": { "avd": "Pixel_9_Captures", "wsScrcpyDir": "~/tools/ws-scrcpy/dist", "port": 8000 } }
```

Un AVD demandé par l'utilisateur passe avant la config.

## Ouvrir ou afficher l'émulateur

1. **Vérifier si l'émulateur tourne déjà** (`adb devices`).
   - S'il n'y a aucun `emulator-*` en état `device`, lancer l'AVD en arrière-plan :
     `flutter emulators --launch <avd>`, puis attendre qu'il apparaisse dans `adb devices`.
2. **Vérifier si `ws-scrcpy` écoute déjà sur le port**
   (`curl -s -o /dev/null -w "%{http_code}" http://localhost:<port>/`).
   - Si le port ne répond pas `200`, démarrer le serveur en arrière-plan dans
     `<wsScrcpyDir>` avec `npm start`.
3. **Construire l'adresse complète du flux** (`<udid>` : l'ID réel retourné par
   `adb devices`, par exemple `emulator-5554`), toujours celle-ci, paramètres compris :
   `http://localhost:<port>/#!action=stream&udid=<udid>&player=webcodecs&ws=ws%3A%2F%2Flocalhost%3A<port>%2F%3Faction%3Dproxy-adb%26remote%3Dtcp%253A8886%26udid%3D<udid>&fitToScreen=true&captureKeyboard=true`
   Jamais la page d'accueil de ws-scrcpy ni un lien de sa liste d'appareils : ils partent
   avec le lecteur `mse`, sans ajustement à l'écran ni clavier capturé.
4. **Qui ouvre le flux.** L'onglet s'ouvre dans la session à qui l'utilisateur parle, jamais
   dans une session Remote Control : son navigateur intégré n'est pas visible pour lui.
   - **Session Remote Control** (lancée depuis un fil de projet, ou `browser.show()` répond
     `false`) : ne rien ouvrir, même avec des outils `Claude_Browser`. Rendre l'adresse
     complète dans le compte rendu, après avoir vérifié que le port répond `200` et que
     l'udid est en état `device`. Le fil qui l'a lancée ouvre l'adresse.
   - **Fil de projet relié au Mac** : si l'émulateur tourne déjà (tester l'adresse dans le
     navigateur intégré : la page ws-scrcpy montre les boutons Power, Home…), l'ouvrir
     directement, sans Remote Control. Sinon lancer une session Remote Control pour les
     étapes 1 à 3 seulement, puis ouvrir l'adresse qu'elle rend.
   - **Session sur le Mac que l'utilisateur regarde** (Claude Desktop, Claude Code local) :
     ouvrir elle-même.
   Pour ouvrir :
   - Lire le skill `anthropic-skills:built-in-browser`, puis charger les outils
     `Claude_Browser` en un seul appel ToolSearch (préfixe complet). Ne pas utiliser Claude in
     Chrome sauf demande explicite.
   - Lister les onglets. Si l'un pointe déjà sur `localhost:<port>`, le passer au premier plan
     **et le faire naviguer vers l'adresse complète** (un onglet resté sur une autre adresse
     garde son lecteur) ; sinon ouvrir l'adresse complète dans un nouvel onglet.
   - Appeler `browser.show()`. S'il répond `false`, le dire et donner le geste : ouvrir ce fil
     (ou cette conversation) dans Claude Desktop sur le Mac, puis Cmd+Shift+B ou l'icône globe.
   - En dernier recours seulement (aucun navigateur intégré nulle part) : `open '<adresse>'`,
     puis donner le lien.
5. **Rendre compte en une ou deux phrases** : AVD, udid, port, ce qui a été démarré, et
   l'onglet ouvert (ou, en Remote Control, l'adresse complète à ouvrir). Ne pas affirmer que l'utilisateur voit le panneau.

## Clavier dans l'onglet

- `captureKeyboard=true` dans l'URL coche « Capture keyboard » dès l'ouverture : les frappes
  du clavier du Mac partent vers l'émulateur.
- `ws-scrcpy` peut être modifié localement (`src/app/googDevice/KeyInputHandler.ts` du dépôt
  ws-scrcpy, parent de `<wsScrcpyDir>`) pour envoyer le caractère tapé (AZERTY) et non la
  position physique de la touche. Les lettres accentuées ne passent pas (clavier virtuel
  US) : les saisir avec `adb shell input text` ou le MCP `mobile`.
- Après une mise à jour de `ws-scrcpy` (`git pull`), vérifier que cette modification est
  toujours là, puis `npm run dist`.

## Piloter l'émulateur (MCP `mobile`)

- Utiliser les outils du serveur MCP `mobile` (`mobile_list_available_devices`,
  `mobile_list_elements_on_screen`, `mobile_click_on_screen_at_coordinates`,
  `mobile_take_screenshot`, etc.).
- Ne jamais relancer un second émulateur ou un second serveur `ws-scrcpy` si l'existant
  répond déjà.
