# 03 - Handover Stories

Update Story issue references on GitHub and output the ordered implementation plan, with the venue, the wave and the recommended model of each Story.

## Input

The confirmed triage table and any synchronized `.dc.html` paths.

## Process

1. Update the references section of each affected Story on GitHub via `gh issue edit` so it lists the exact `mockupsDir` path and version date.
   - No `.dc.html` file was modified for a Story: leave its GitHub body unchanged.
2. Verify each updated Story with `gh issue view`, fix any missing reference, and repeat until all affected Stories list their `.dc.html` paths.
3. Before a Story asks to change a test, check which sheets that test reads: when the config names `testSheetsDir`, reference tests read those sheets, which a rebalance of the product sheets never touches.
4. Decide the venue and the wave of each Story with [execution-venue.md](../references/execution-venue.md), from its GitHub body, its triage classification and the files it touches.
5. Commit the preparation files, and only those, on a `chore/preparation-epic-<N>` branch created from `origin/main` in a worktree, push it, and open a pull request.
6. Fill [handover-report.md](../assets/handover-report.md) and present it to the user with:
   - The pull request to merge before the first Story starts.
   - The `localVerdict` command to run on that pull request before its merge, when the config has one and the pull request touches more than documentation.
   - The list of synchronized `.dc.html` files.
   - The venue of each Story, with its reason in a few words.
   - The waves in order, each with its Stories and their execution commands.
   - The recommended model for each phase of a `local` Story (`opus` for planning and deterministic core rules, `sonnet` for implementation, `haiku` for basic verified tasks).
7. Read [launch-cloud-stories](04-launch-cloud-stories.md) when the first wave holds a `cloud` or `cloud + goldens` Story and the config names `cloudLaunchSkill`.

## Output

Updated GitHub Story references and the completed handover report ready for Story implementation.

## Rules

- Never close or delete a GitHub issue during handover.
