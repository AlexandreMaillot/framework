---
name: deployer
description: Builds a Flutter app's release flavor on the user's Mac and delivers it to testers (Firebase App Distribution, TestFlight), then moves the delivered tickets on the project board, when the user asks to deploy or ship.
---

# Deployer

```mermaid
flowchart LR
  deliver["actions/01-deliver.md"]
  entry([request]) --> deliver
  deliver -->|"both delivered"| delivered((delivered))
  deliver -->|"a delivery failed"| failed((failed))
  deliver -->|"checkout, config or validation not ready"| stopped((stopped))
```

## Transversal rules

- Reply in the user's language while keeping skill files in English.
- Every project value comes from the `deploy` block of `.claude/creappi.json`, described in [project-config.md](references/project-config.md); never guess one.
- The board columns and their moves are in [board-columns.md](references/board-columns.md).
- The build runs on the user's Mac, which holds the signing secrets: from a cloud session, run it there through Remote Control.
