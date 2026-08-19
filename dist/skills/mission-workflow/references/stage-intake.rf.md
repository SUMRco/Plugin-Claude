# Mission Intake Stage

Normalize user language into a Mission key before planning:

- Configured work provider: `configured work provider` (`<work-provider>`).
- `issue 4501` uses the configured work provider when one exists.
- `<issue-key>` shows the configured issue-key format.
- When no work provider is configured, ask which system owns the work rather than guessing.

Create or resume state with `sumr mission start`, then check `sumr mission status`.

## Tracker Context Contract

For tracker-backed work, `issue.sync` means reading the complete work item before
planning or delivery:

- Title, description, workflow status, and available project/cycle/team context.
- Full description/body, acceptance criteria, checklists, todos, and linked docs.
- All available comments or discussion threads, especially recent decisions,
  reported errors, blockers, reproduction notes, and scope changes.
- Attachments and embedded media, including screenshots, diagrams, and images in
  the description or comments.

Run `sumr mission providers --json` before choosing the synchronization path. When the configured
work provider reports `issueContext: true`, use its validated context. When that capability is
false, gather the complete work item and record it with
`sumr mission sync <issue-key> --from <file>`. Check the `comments`, `attachments`,
`workflowState`, and `projectContext` capability flags separately and record unavailable evidence
as a context gap rather than implying that synchronization was complete.

When images or screenshots may affect implementation, inspect the actual image,
not just the filename or alt text. Extract — do not summarize — the visual
evidence, and keep the source URL, attachment name, or comment reference.

If permissions, tooling, or network access prevent reading comments or images,
record that as a context gap in the plan or handoff instead of silently assuming
the issue body is complete.

## Decompose Criteria, Do Not Summarize

Summarizing loses the requirement. For every work item — and especially for
visual, journey, or "presentation/consistency" issues — turn what you read into
a discrete, verifiable acceptance matrix, one row per surface or attachment. A
surface is any place a user perceives output: a screen, page, dialog, or step;
a CLI output; an API response; a document, export, or notification.

| Surface / attachment | Current (verbatim) | Expected (verbatim) | Type | Source | Check |

Rules:

- Quote the issue's "Current" and "Expected" verbatim. Never collapse a
  multi-part expected block into a single value: if the expected outcome lists
  several elements — for example multiple rows in a table, several fields in a
  response, or a set of labels and their values — that is several criteria, not
  one.
- Classify every criterion as **VALUE** (a number, amount, or computed result is
  correct), **DISPLAY** (a specific element — a line, label, field, column, row,
  state, icon, or region — is present on that surface), or **COPY** (specific
  wording or status is shown). A correct value does not satisfy a DISPLAY
  criterion.
- Trace to source: cite the exact attachment, comment, or line that justifies
  each criterion. Never invent a criterion; if something is unspecified, record
  it as an open question, not an assumption.

## Reading UI Screenshots and Mockups

Treat each UI screenshot as a spec, not an illustration. For every relevant
image, extract structurally:

- the surface it shows (which screen, dialog, or step);
- every visible `label -> value` line, read literally, without paraphrasing;
- the specific delta the issue is calling out on that surface;
- the target state — a referenced prototype or mockup image is the expected
  spec; decompose it into an element checklist and diff it against the current
  screenshot rather than describing it in prose.

Capture these as checkable elements, because the quality stage will verify each
one is present on the live surface. Two screenshots of different steps or
states are different surfaces with their own criteria; do not treat one as
evidence for another.
