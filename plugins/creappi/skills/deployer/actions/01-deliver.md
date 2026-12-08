# 01 - Deliver

Build the release flavor on the user's Mac from the validated default branch and send it to testers.

## Input

The platform the user named: `android`, `ios`, or none for both.

## Process

1. Read the `deploy` block of `.claude/creappi.json` at the repository root.
   - File or block missing, or a key the chosen platforms need missing: name the missing keys with [project-config.md](../references/project-config.md) and stop.
2. Run `git fetch origin <branch>`.
3. Check the checkout holds the code of the remote `<branch>`, and stop with the failing check otherwise:
   - `git branch --show-current` prints `<branch>`;
   - `git diff --quiet HEAD origin/<branch> -- <watchedPaths>` exits 0;
   - `git status --porcelain -- <watchedPaths>` prints nothing.
4. Run the `validation` command when the config has one.
   - Exit code other than 0: show its output lines and stop without building.
5. List the tickets the delivery will carry, when the config has a `deploy.board` block: the items of the board whose `Status` is `board.from`, read now with [board-columns.md](../references/board-columns.md).
   - A ticket merged after this point is not in the build: it stays where it is.
6. Export `BUILD_NUMBER="$(git rev-list --count origin/<branch>)"`, shared by both platforms.
7. Deliver Android in the background, unless the user named `ios`: run `android.command` with `FIREBASE_ANDROID_APP_ID=<android.firebaseAppId>` and `RELEASE_NOTES="$(git log -1 --format='%s (%h)' origin/<branch>)"` in its environment.
8. Deliver iOS in the background once Android has ended, whatever its result, unless the user named `android`: run `ios.command` with `ASC_KEY_ID=<ios.ascKeyId>` and `ASC_ISSUER_ID=<ios.ascIssuerId>` in its environment.
9. Move each ticket listed at step 5 from `board.from` to `board.to`, when every platform asked for was delivered.
   - A platform failed: move nothing and say the tickets stay in `board.from`.
   - No `deploy.board` block, or no ticket listed: move nothing.
10. Report to the user:
   - the result of each platform;
   - the tickets moved to `board.to`, or why none moved;
   - the version and build number delivered;
   - on failure, the shortest decisive error line of the script output.

## Output

The build delivered to App Distribution and TestFlight, its tickets moved on the board, with its report, or the check or missing key that stopped the delivery.

## Rules

- Build on the Mac with the project's scripts: never launch a GitHub workflow that builds on macOS, whose minutes are billed ten times.
- Never read, print or copy a signing secret (keystore, `key.properties`, App Store Connect `.p8` key): the scripts read them on the Mac.
- Never commit, stash or discard the user's changes to pass a check.
- Never rebuild a platform that failed without the user asking.
- Never move a ticket to another column than `board.to`, and never one that was not in `board.from` before the build.
