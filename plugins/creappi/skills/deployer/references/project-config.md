# Project config: `deploy` block

`.claude/creappi.json` at the repository root holds identifiers only, never a secret.

| Key | Meaning | Example |
| --- | --- | --- |
| `branch` | Branch delivered | `main` |
| `watchedPaths` | Paths that must match the remote branch, space separated in commands | `["apps", "packages"]` |
| `validation` | Command that exits 0 when the branch is validated; optional | `scripts/verdict-ci.sh main` |
| `android.command` | Script that builds and sends the Android release | `apps/my_app/deploy.sh production` |
| `android.firebaseAppId` | Firebase App Distribution app id | `1:123:android:abc` |
| `ios.command` | Script that archives and sends the iOS release | `apps/my_app/deploy-ios.sh production` |
| `ios.ascKeyId` | App Store Connect API key id (the `.p8` stays on the Mac) | `ABC123` |
| `ios.ascIssuerId` | App Store Connect issuer id | `uuid` |

A project that ships one platform only omits the other block.
