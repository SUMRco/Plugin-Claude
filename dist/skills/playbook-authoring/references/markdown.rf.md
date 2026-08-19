# Markdown Formatting

## Headings

Headings are for **document structure**, not for emphasis or urgency.

- ATX-style only (`#`, `##`, `###`)
- One `#` (H1) per file, matching the title
- Never skip levels (H2 → H4 is wrong; H2 → H3 is correct)
- Blank line before and after every heading
- Space after `#` characters
- No trailing punctuation on headings (no `:` or `.`)
- No duplicate heading text within a file

Move urgency into the body using callouts — never into heading text:

| Bad | Good |
|-----|------|
| `## CRITICAL: Do Not Edit Output` | `## Do Not Edit Generated Output` |
| `## IMPORTANT: Test Isolation` | `## Test Isolation` |
| `## ⚠️ Breaking Changes` | `## Breaking Changes` |

## Callouts

Use GitHub/GitLab alert syntax for urgency and importance:

```markdown
> [!NOTE]
> Supplementary information the reader should notice.

> [!IMPORTANT]
> Essential information required for success.

> [!WARNING]
> Potential issue that could cause a problem.

> [!CAUTION]
> Action that could cause data loss or an irreversible change.
```

Limit to **1-2 callouts per major section**. If everything is critical, nothing is. Integrate important information into prose instead of boxing it all.

## Emphasis

- `**bold**` for strong importance inline
- `*italic*` sparingly for secondary emphasis
- Pick asterisks consistently — never mix `*` and `_`

## Signal Words and Status Markers

Calibrate rule strength with keywords agents weight: `MUST`, `MUST NEVER`, `ALWAYS`, `NEVER` for hard rules; `SHOULD`, `PREFER`, `AVOID` for defaults. Reserve the hard words for the few truly absolute rules — see **Patterns** for the full calibration table and non-negotiable conventions.

Status markers (`✅`, `❌`, `⚠`) are allowed as inline labels and inside callout bodies — never in headings. Use them to mark paired good/bad examples, not as decoration.

## Validation Checklists

When a doc describes a process the agent must follow, end it with a task checklist it can walk literally:

```markdown
- [ ] Run `sumr playbook validate --source docs`
- [ ] Preview with `sumr playbook sync --source docs --dry-run`
- [ ] Resolve every warning before a real sync
```

A checklist is more reliable than the same steps buried in a paragraph.

## Lists

- Ordered (`1.`) when sequence matters (steps, priority order)
- Unordered (`-`) for collections where order is irrelevant
- Consistent marker throughout a file (`-` preferred)
- Blank lines surrounding each list
- 2-space indent for nested items

## Code Blocks

- Always fenced (triple backticks) — never indented
- Always specify the language identifier: ` ```ts `, ` ```bash `, ` ```yaml `
- Blank line before and after the block
- Inline code: single backticks, no internal spaces: `` `code` ``
- Do not prefix shell commands with `$` unless also showing output alongside

## Tables

- Use only for genuinely tabular data (row/column scanning adds value)
- If data is sparse or unbalanced, use a list instead
- Keep cells concise
- Every row must have the same number of columns
- Blank lines surrounding the table

## Whitespace

- End files with a single newline
- No trailing whitespace on lines
- No multiple consecutive blank lines
- Use spaces, not hard tabs

## Links

- Descriptive link text — never `"click here"` or `"here"`
- For cross-doc references inside `docs/`, reference by **name** (main topics) or **label** (reference files) in bold — never by file path. See **Cross-Refs**.

## Anti-Pattern Quick Reference

| Anti-pattern | Fix |
|---|---|
| Heading for emphasis (`## CRITICAL: ...`) | Structural heading + callout in body |
| ALL CAPS in headings | Sentence or title case |
| Skipped heading levels (H2 → H4) | Increment one level at a time |
| Generic link text (`"click here"`) | Descriptive link text |
| Indented code blocks | Fenced code blocks with language |
| Mixed emphasis markers (`*` and `_`) | Pick one, use consistently |
| Stacking many callouts | Limit 1-2 per section; integrate into prose |
| Trailing colon on heading (`## When to Use:`) | Remove trailing punctuation |
| Bare URLs | Wrap in `[text](url)` |
| Table for non-tabular data | Use a list instead |
| Hard signal word on a soft preference (`MUST` for a nicety) | Use `SHOULD`/`PREFER` for defaults |
| Prose "do X, not Y" with no example | Add a ✅/❌ paired block (see **Patterns**) |
