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
3. Run the `cloudLaunchSkill` skill on each chosen Story, one launch after the other.
   - A launch stops: quote its reason and go on with the next Story.
4. Report the launches:
   - Per Story, its session link and its `claude --teleport` command, or the reason it did not start.
   - The `cloud + goldens` Stories whose goldens stay to play on the Mac.
   - The next wave, to launch once the pull requests of this one are merged.

## Output

One cloud session per chosen Story of the first wave, and their links given to the user.

## Rules

- Never launch a Story the user did not choose.
- Never launch a Story of a later wave.
