# Board columns

The project board (`github.project` of `.claude/creappi.json`) has a single-select `Status` field: `Backlog`, `Ready`, `In progress`, `To Deploy`, `In review`, `Done`.

| Event in this skill | Move |
| --- | --- |
| No Epic named | read only: propose the Epics in `Backlog` or `Ready` |
| The Epic is found at triage | Epic → `Ready`, unless already further |
| A Story is launched (cloud conversation or local worktree) | that Story → `In progress` |
| The first Story of the Epic is launched | Epic → `In progress` |

`To Deploy`, `In review` and `Done` belong to merge, delivery and the user's own test: this skill never sets them.

## Commands

The board is read and written through GitHub's GraphQL API, which a Claude cloud session cannot reach: from the cloud, run them on the Mac (Remote Control) or list the moves in the report as left to do.

```bash
gh project list --owner <owner> --format json                       # board id from its number
gh project field-list <number> --owner <owner> --format json        # Status field id and option ids
gh issue view <n> --json projectItems                                # item of the issue in the board
gh project item-edit --project-id <board id> --id <item id> \
  --field-id <Status field id> --single-select-option-id <option id>
gh issue view <n> --json projectItems                                # check
gh project item-list <number> --owner <owner> --format json --limit 500  # items and their Status, to propose Epics
```

A column missing from the board: say so and create nothing.
