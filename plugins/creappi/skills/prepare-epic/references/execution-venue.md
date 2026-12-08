# Execution venue: Claude cloud session or local Mac

Decides, per Story, whether a Claude cloud session delivers it (Linux, clone of GitHub `main`, no human in the loop, up to a draft pull request) or the Mac does (`localCommand`). The cloud is the default: a Story goes to the Mac only when its work needs the Mac.

## Venue

Walk the table top to bottom. The first matching row wins, and the higher row wins a doubt between two.

| # | The Story… | Venue |
| --- | --- | --- |
| 1 | needs macOS or a device: iOS build, TestFlight, capture on device or emulator, or a command listed in `macOnlyCommands` | `local` |
| 2 | needs a secret or a service the cloud environment does not hold: a key absent from its network secrets and environment variables, a host outside its network access, a file kept off GitHub such as the keystore | `local` |
| 3 | still holds an open decision: unanswered question, choice left to the user, missing or vague acceptance criteria, mockup not synchronized, change to a frozen value | `blocked`: ask the user, then walk the table again |
| 4 | adds or changes a golden reference image, or touches the code of a screen that goldens cover, in a project whose config names `goldensCommand` | `cloud + goldens` |
| 5 | anything else: core rules, data sheets, API, logic, refactor, docs, tests | `cloud` |

Row 2 is read against the cloud environment as the user states it, and a Story whose need is unknown there is `local`, with the missing secret or host named in its reason.

`cloud + goldens`: the session plays `goldensCommand` itself, in the cloud, on its branch. It regenerates a new or changed image, commits it on the branch, and posts the result as a comment on its pull request, naming the screens and images touched. Nothing is replayed on the Mac; the user checks the changed images by eye in the pull request before the merge.

`blocked`: the Story joins no wave until the user answers; the question goes in the handover report.

## Wave

A wave is the set of Stories that run at the same time.

| Rule | Effect |
| --- | --- |
| A Story depends on another one | It goes in a later wave, launched once the pull request of the first is merged, since a cloud session starts from GitHub `main`. |
| Two Stories touch a same file or a same JSON sheet | They go in different waves, whatever their venue. |
| Two Stories touch distinct files and independent JSON sheets | They share a wave: each `cloud` Story in its own session, each `local` Story in its own worktree. |

## Command

| Venue | Command |
| --- | --- |
| `cloud`, `cloud + goldens` | `cloudCommand` with the Story number |
| `local` | `localCommand` with the Story number |

Models follow the routing the project sets (project instructions or `CLAUDE.md`); the handover recommends none.
