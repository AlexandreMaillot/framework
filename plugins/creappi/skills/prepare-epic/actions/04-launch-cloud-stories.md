# 04 - Launch cloud Stories

Launch the cloud Stories of the first wave, each in its own Claude cloud session, once the user agrees.

## Input

The handover report: the first wave, its `cloud` and `cloud + goldens` Stories, and the preparation pull request.

## Process

1. Read the state of the preparation pull request with `gh pr view --json state`.
   - Not merged: say that the launch waits for its merge, since a cloud session clones GitHub `main`, and stop.
   - No preparation pull request: go on.
2. Ask the user, through the question tool, which cloud Stories of the first wave to launch.
   - None chosen: stop.
3. Launch each chosen Story, one after the other, in a conversation named `Story #<N> · <short title>` ([conversation-names.md](../references/conversation-names.md)):
   - In a Claude project conversation (a tool that messages the project's coordinator is available): ask the coordinator to open one conversation per Story, with that name, a brief that runs `cloudCommand` for the Story, the Epic it belongs to, and the memory instruction below.
   - Otherwise: run the `cloudLaunchSkill` skill on the Story and pass it that name as the session title.
   - Every brief carries this memory instruction: `N'écris rien dans CLAUDE.md ; termine par le learn de l'AIDD dans le fichier de mémoire du sujet (aidd_docs/memory/ ou aidd_docs/memory/internal/<sujet>.md, indexé dans CLAUDE.md), commité dans la PR.`
   - A launch stops: quote its reason and go on with the next Story.
4. Move each launched Story, and the Epic on its first launched Story, to `In progress` ([board-columns.md](../references/board-columns.md)).
5. Report the launches:
   - Per Story, its conversation name and link (with its `claude --teleport` command when `cloudLaunchSkill` launched it), or the reason it did not start.
   - The `cloud + goldens` Stories, whose pull request will carry the goldens result and the changed images to check by eye.
   - The next wave, to launch once the pull requests of this one are merged.

## Output

One cloud session per chosen Story of the first wave, and their links given to the user.

## Rules

- Never launch a Story the user did not choose.
- Never launch a Story of a later wave.
