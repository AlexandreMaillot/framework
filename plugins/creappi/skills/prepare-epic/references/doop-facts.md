# Doop and `.dc.html` facts

Facts true for every project. The project's own facts (lot table, shared drawings, separate scenes) live in its `mockupMapping` file.

| Subject | Fact |
| --- | --- |
| `.dc.html` format | An interactive template with its logic script, which depends on `support.js` |
| `support.js` | Usually absent from the repository, so a `.dc.html` file neither loads into a Doop frame nor opens locally as is |
| Checking a `.dc.html` edit | Render each of its screens with `scripts/render-dc.cjs` and read the values it prints with `--vals` |
| Checking ported gestures | Also play combined gestures (take one item in hand, then drag another) against the rules written in the deviation log: a port tested gesture by gesture can leave two items in hand |
| Story acceptance against the board | When preparing an Epic, replay every acceptance criterion of its Stories against the gesture logic of the ported board before asking for approval |
| Story against the deviation log | At triage, search the deviation log for decisions that contradict a Story demand and report them before drawing |
| Board against an open Epic | At triage, list what a still-open Epic will change on each touched board and report it |
| Board and Story disagree on a behaviour | The Story's acceptance criterion wins; the board rules the drawing. Log the deviation and report it, never settle it alone in favour of the board |
| Deviation log row citing another document | Write it after reading the cited passage, with its line number: a wrong section number is copied into the Story and its plan |
| Static view of a `.dc.html` screen | `scripts/render-dc.cjs` with `--state`, `--screen`, `--size` and `--body-css` writes it; the result goes into a Doop frame as is, no hand recomposition |
| Extracting the screen | Text colour and font often sit on the outer wrapper of the board: pass them as `doop.bodyCss`, else the frame shows black serif text |
| Demonstration data | Removing a state from a board can break its demo figures: reread the counters of each rendered screen after the removal |
| Doop tool result inside `execute` | Often JSON text followed by notes, not an object |
| Large HTML into Doop | `fetch` inside `execute` reaches `localhost`: serve the rendered files with a local HTTP server and read them from the Doop code instead of typing them into the call |
| Id of a created frame | Read it from that text before sending the next call |
| Doop parsing limit | An operation needing more than 2 s of parsing is refused: send a frame in chunks of 4 to 6 component instances |
| Rendered view into Doop | A whole rendered view (up to about 70 KB) goes in through `append_frame_html` in chunks of 4,000 characters, `start: true` on the first and `done: true` on the last; sending it again with `start: true` replaces the content of an existing frame |
| Creating a Doop frame | `create_frame` requires the `html` key (an empty document is enough) and no tool duplicates a frame: rebuild each view from the same chunks |
