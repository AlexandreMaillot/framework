# Project config: `epic` block

`.claude/creappi.json` at the repository root. Paths are relative to the repository root.

| Key | Meaning | Required |
| --- | --- | --- |
| `mockupsDir` | Folder of the `.dc.html` boards | yes |
| `deviationLog` | Mockup deviation log | yes |
| `mockupMapping` | Markdown file: lot or screen → boards, plus the project's own board facts | yes |
| `codeDirs` | Folders searched for existing rules and systems | yes |
| `dataSheetsDir` | Product data sheets | no |
| `testSheetsDir` | Test copies of the sheets, which a rebalance never touches | no |
| `doop.canvas` | Doop canvas name | for mockup sync |
| `doop.frameSize` | Reference frame, `WIDTHxHEIGHT` | for mockup sync |
| `doop.bodyCss` | CSS for `body` of a rendered screen | no |
| `doop.tokens` | Theme tokens registered on a new canvas | for mockup sync |
| `macOnlyCommands` | Commands that need macOS (asset imports, brand) | no |
| `goldensCommand` | Golden tests, played on the Mac | no |
| `localVerdict` | Full local check before a merge | no |
| `localCommand` | Command that delivers a Story on the Mac, `<n>` for its number | yes |
| `cloudCommand` | Command that delivers a Story in the cloud, `<n>` for its number | yes |
| `cloudLaunchSkill` | Skill that launches cloud sessions outside a Claude project; in a Claude project the coordinator opens the conversations instead. Absent outside a project: the report lists the commands and launches nothing | no |
