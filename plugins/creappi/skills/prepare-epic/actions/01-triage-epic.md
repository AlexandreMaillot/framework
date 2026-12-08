# 01 - Triage Epic

Inspect the requested GitHub Epic and its linked Stories to classify technical work versus mockup updates.

## Input

A GitHub Epic issue number or title provided by the user.

## Process

1. When the request names no Epic, propose the open Epics of the board whose `Status` is `Backlog` or `Ready` ([board-columns.md](../references/board-columns.md)), each with its number, title and column, `Ready` first, and let the user pick one through the question tool.
   - The board is out of reach (cloud session, no `github.project`): list the open issues labelled as Epics with `gh issue list`, say the columns could not be read, and let the user pick.
   - Nothing to propose: ask for the Epic number.
2. Fetch the Epic details and open issues via `gh issue view` and `gh issue list`.
   - Epic not found: report the missing issue and stop.
   - Epic found: rename the current conversation `Epic #<N> · <short title>` ([conversation-names.md](../references/conversation-names.md)), and move the Epic to `Ready` ([board-columns.md](../references/board-columns.md)).
3. Identify every Story belonging to the Epic by matching story references, parent links, or shared backlog documents.
4. Map each Story against the project's `mockupMapping` file to determine impacted `.dc.html` files and data sheets.
5. List each Story demand that a project rule file forbids, with the path of that rule.
   - A reduced-animation variant requested: list it and leave it out of the mockup changes.
6. Search the `codeDirs` folders for each rule or system the Stories build on, and list each one that exists only in the mockups.
7. Present the triage summary to the user and wait for confirmation:
   - List each Story in execution order with its classification (`technical-only` or `mockup-update`).
   - Name each `.dc.html` file under `mockupsDir` that requires updates.
   - Name each data sheet under `dataSheetsDir` that requires updates, when the project has one.
   - Name each demand a project rule forbids, with its rule file.
   - Name each rule or system a Story builds on that the code does not hold yet.
8. Read [sync-mockups](02-sync-mockups.md) when mockups affected, [handover-stories](03-handover-stories.md) when technical only.

## Output

A user-confirmed triage table listing each Story, its execution order, and all affected `.dc.html` mockups.

## Rules

- Modify no file and call no Doop write tool during triage.
- Classify a Story as `mockup-update` whenever it adds, removes, or changes any visible element, text, layout, or interactive gesture represented in `mockupsDir`.
