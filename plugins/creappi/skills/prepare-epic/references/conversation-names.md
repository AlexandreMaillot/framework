# Conversation names

Every conversation tied to an issue carries its number first, so the user finds it in a list.

| Conversation | Name |
| --- | --- |
| The one running `prepare-epic` | `Epic #<N> · <short title>` |
| One opened for a Story | `Story #<N> · <short title>` |

- `<short title>`: the issue title without its leading `Epic`, `Story`, `Lot <n> ·` or `#<n>`, cut to five words at most, first letter upper case, no final dot. Example: issue #68 « Lot 9 · Le dieu et son totem » gives `Epic #68 · Le dieu et son totem`.
- The separator is ` · ` (space, middle dot, space).
- Rename with the tool the host offers: thread rename in a Claude project, session title for a cloud session. No such tool: give the name in the report so the user can set it.
- Never rename a conversation the skill did not open, apart from the one it runs in.
