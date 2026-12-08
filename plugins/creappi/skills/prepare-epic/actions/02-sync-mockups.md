# 02 - Sync Mockups

Update affected `.dc.html` mockups on the Doop canvas and synchronize the validated HTML back to the repository.

## Input

The confirmed triage table with at least one affected `.dc.html` file.

## Process

1. Load the Doop guide and connect to the `doop.canvas` canvas.
   - Canvas missing: create it and register the `doop.tokens` theme tokens.
2. Render a static view of each affected screen with [render-dc.cjs](../scripts/render-dc.cjs) (`--screen --size <doop.frameSize> --body-css '<doop.bodyCss>'`) and put it in a new Doop frame, per [doop-facts.md](../references/doop-facts.md) and the project facts of its `mockupMapping` file.
3. Write the Epic visual and interactive changes as a replacement list, apply it with [patch-dc.cjs](../scripts/patch-dc.cjs) to a working copy of each `.dc.html` file outside the repository, and render the Doop frames again from that copy while keeping every `data-doop-*` attribute intact.
4. Capture a screenshot of each updated frame with `get_frame_screenshot` and fix any layout, contrast, or clipping defect.
5. Present the updated Doop frames to the user and wait for approval or revision requests.
   - Revision requested or human feedback present: apply the requested adjustments and return to step 3.
6. Port the approved changes by applying the same replacement list with [patch-dc.cjs](../scripts/patch-dc.cjs) to `mockupsDir`, each `.dc.html` file at its exact path.
7. Record each design change in `deviationLog`.
8. Verify with `git status` that every updated `.dc.html` file and the journal are saved on disk and that [render-dc.cjs](../scripts/render-dc.cjs) renders every screen of each updated `.dc.html` file, fix any missing write or error, and repeat until clean.
9. Read [handover-stories](03-handover-stories.md).

## Output

Approved Doop frames and synchronized `.dc.html` files saved in `mockupsDir` with an updated `deviationLog`.

## Rules

- Start from the existing `.dc.html` file in `mockupsDir` rather than redrawing a screen from scratch.
- Never call `set_frame_approval` unless the user explicitly asks to mark a frame approved on Doop.
