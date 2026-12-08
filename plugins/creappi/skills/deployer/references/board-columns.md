# Board columns

The board is `github.project` of `.claude/creappi.json`; its single-select `Status` field holds the columns. This skill makes one move only: `deploy.board.from` → `deploy.board.to`, after a delivery.

Owner and number come from the URL: `https://github.com/users/<owner>/projects/<number>` or `https://github.com/orgs/<owner>/projects/<number>`.

## Commands

They go through GitHub's GraphQL API, reachable from the Mac where the delivery runs.

```bash
gh project item-list <number> --owner <owner> --format json --limit 500   # items with their Status: keep those in board.from
gh project list --owner <owner> --format json                             # board id from its number
gh project field-list <number> --owner <owner> --format json              # Status field id and option ids
gh project item-edit --project-id <board id> --id <item id> \
  --field-id <Status field id> --single-select-option-id <board.to option id>
gh project item-list <number> --owner <owner> --format json --limit 500   # check: none of them left in board.from
```

- Epics and Stories move alike; a closed ticket stays closed, only its column changes.
- A column named in the config and missing from the board: say so, create nothing, move nothing.
- A move that fails: report the ticket and go on with the others.
