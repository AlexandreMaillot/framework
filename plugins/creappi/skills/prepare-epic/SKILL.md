---
name: prepare-epic
description: Triages a GitHub Epic, syncs its .dc.html mockups, and plans its Stories by venue, Claude cloud or Mac, launching the parallel cloud ones on request.
---

# Prepare Epic

```mermaid
flowchart LR
  triage-epic["actions/01-triage-epic.md"]
  sync-mockups["actions/02-sync-mockups.md"]
  handover-stories["actions/03-handover-stories.md"]
  launch-cloud-stories["actions/04-launch-cloud-stories.md"]
  entry([request]) --> triage-epic
  triage-epic -->|"mockups affected"| sync-mockups
  triage-epic -->|"technical only"| handover-stories
  triage-epic -->|"epic missing"| stopped((stopped))
  sync-mockups -->|"revision requested"| sync-mockups
  sync-mockups --> handover-stories
  handover-stories -->|"cloud Story in the first wave and a launch path"| launch-cloud-stories
  handover-stories -->|"otherwise"| done((done))
  launch-cloud-stories --> launched((sessions launched))
  launch-cloud-stories -->|"preparation pull request not merged, or no Story chosen"| stopped
```

## Transversal rules

- Reply in the user's language while keeping skill files in English.
- Every project value (mockup folder, deviation log, code folders, canvas, checks, launch commands) comes from the `epic` block of `.claude/creappi.json`, described in [project-config.md](references/project-config.md). Read it first; a missing key the current step needs: name it and stop.
- Announce any local `.dc.html` file write or GitHub issue edit before executing it.
- Keep `mockupsDir` and `deviationLog` as the only files modified in the design documents.
- Name every conversation this skill opens or runs in after its issue, `Epic #<N> · <short title>` or `Story #<N> · <short title>`: the issue title without its prefixes (`Epic`, `Story`, `Lot N ·`), cut to five words at most. See [conversation-names.md](references/conversation-names.md).
- Move the Epic and its Stories across the project board as [board-columns.md](references/board-columns.md) says, in the step where the event happens.
- Make every Story brief say that the Story writes nothing to `CLAUDE.md` and records what it learns in the project memory file of its topic (`aidd_docs/memory/` or `aidd_docs/memory/internal/<topic>.md`).
- Recommend no model: sub-agents and sessions follow the model routing the project sets (project instructions or `CLAUDE.md`).
