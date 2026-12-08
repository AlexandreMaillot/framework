---
name: emulator
description: >-
  Démarre l'émulateur Android et ws-scrcpy si nécessaire, puis affiche l'écran de
  l'émulateur en direct dans un onglet de navigateur. Utiliser quand l'utilisateur
  demande d'ouvrir, lancer, afficher ou piloter l'émulateur. Sur le Mac seulement :
  une session cloud ne le lance pas, elle le dit et s'arrête.
---

# Émulateur Android

L'émulateur s'affiche en direct grâce à `ws-scrcpy` et se pilote via le serveur MCP
`mobile` (`@mobilenext/mobile-mcp`).

## Où il tourne

Sur le Mac de l'utilisateur, jamais dans une session cloud : il faut l'émulateur, `adb`,
`ws-scrcpy` et le serveur MCP `mobile` de la machine. Dans une session cloud (pas d'`adb`,
pas de `~/tools`), dire qu'il se lance sur le Mac et s'arrêter.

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
4. **Ouvrir le flux dans le navigateur intégré de Claude Desktop**, comme le skill qui ouvre
   Doop :
   - Lire le skill `anthropic-skills:built-in-browser`, puis charger les outils
     `Claude_Browser` en un seul appel ToolSearch (préfixe complet). Ne pas utiliser Claude in
     Chrome sauf demande explicite.
   - Lister les onglets. Si l'un pointe déjà sur `localhost:<port>`, le passer au premier plan
     **et le faire naviguer vers l'adresse complète** (un onglet resté sur une autre adresse
     garde son lecteur) ; sinon ouvrir l'adresse complète dans un nouvel onglet.
   - Appeler `browser.show()`. Si le panneau reste masqué, le dire et donner le geste :
     ouvrir la conversation dans Claude Desktop sur le Mac, puis Cmd+Shift+B ou l'icône globe.
   - Session lancée par une autre (Remote Control depuis un fil de projet) et sans outils
     `Claude_Browser` : ne rien ouvrir soi-même, rendre l'adresse complète à la session qui
     l'a lancée, qui l'ouvre dans son navigateur intégré en suivant ces mêmes points.
   - En dernier recours seulement (aucun navigateur intégré nulle part) : `open '<adresse>'`,
     puis donner le lien.
5. **Rendre compte en une ou deux phrases** : AVD, udid, port, ce qui a été démarré, et
   l'onglet ouvert. Ne pas affirmer que l'utilisateur voit le panneau.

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
