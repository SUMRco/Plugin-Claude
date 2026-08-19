# Content Extraction

## Fenced Code Block Gate

Classify **every fenced code block when it is added or edited**. Do not wait for a section to
be named `Examples`; naming, folder, and workflow comparisons are examples even when their
heading uses another label.

1. Identify whether the block is required to understand or execute the surrounding rule.
2. Keep it inline when removing it would make the generated `SKILL.md` incomplete.
3. Extract it when it is supplementary, reusable, long, template-like, or a ✅ Good / ❌ Bad
   comparison.
4. When the block demonstrates a non-obvious convention, check whether a plausible bad or good
   counterpart would make the acceptance boundary clearer; suggest the pair when it would.
5. Put a descriptive Markdown heading inside the markers so the generated support filename is
   stable.
6. Re-read the remaining main content without the block; it must still state the complete rule.

> [!IMPORTANT]
> A fenced block does not become extractable merely because it contains code. Its purpose and
> role in the instruction flow determine whether it stays inline or moves to support content.
> Likewise, do not manufacture a bad example when it teaches no additional boundary.

## Marker Syntax

Wrap dedicated examples sections with extraction markers:

```markdown
<!-- extract:examples -->
## Examples

\`\`\`text
docs/standards/testing/
├── overview.md
└── playwright/
    ├── overview.md
    ├── locators.md
    └── fixtures.md
\`\`\`
<!-- /extract:examples -->
```

Skill-folder channels remove the extracted block from `SKILL.md`, write it to a heading-based support file under `examples/`, and add an `## Additional resources` link. Main-topic extracts render as `examples/<heading-slug>.md` (for example `examples/examples.md`). Reference doc extracts render as `examples/<reference-stem>-<heading-slug>.md`. Flat-file channels keep extracted content inline because they cannot attach supporting files.

Each `<!-- extract:examples -->` block must start with a Markdown heading because the heading becomes the generated file name. Blocks that produce the same file name are merged with a separator. Each block must be self-contained — include any intro or title inside the marker, not outside it.

> [!CAUTION]
> Do not leave an intro sentence outside the marker with nothing below it:
> ```markdown
> Use the following pattern:       ← orphaned intro — BAD
> <!-- extract:examples -->
> ## Role Map Example
>
> \`\`\`ts
> const roleByStatus = { draft: 'writer', ready: 'reviewer' } as const;
> \`\`\`
> <!-- /extract:examples -->
> ```
> Put the intro inside the block so the generated file is self-contained.

## Mandatory Default

In any file, if you create a dedicated `## Examples` section or equivalent sample/template section, wrap the whole section with `<!-- extract:examples -->` unless the snippet is truly inline and central to the instruction flow.

Do not leave standalone examples sections unwrapped. Do not wrap marker examples shown inside fenced code blocks; the renderer treats those as literal documentation and does not extract them.

`sumr playbook validate` reports `UNEXTRACTED_EXAMPLE_SECTION` when it finds the
high-confidence case of a dedicated `Examples`, `Sample`, or `Template` heading with a fenced
block outside extraction markers. The authoring checklist still owns semantic cases whose
headings do not advertise that they contain examples.

## Code Block Classification

Before wrapping any `` ``` `` block, classify it:

| Purpose | Description | Action |
|---------|-------------|--------|
| **Example** | Demonstrates a usage pattern or flow | `extract:examples` |
| **Sample** | Minimal runnable snippet | `extract:examples` |
| **Template** | Boilerplate to copy | `extract:examples` |
| **Config** | Short config snippet | Keep inline |
| **Config** | Long config block | `extract:examples` |
| **File structure / schema** | Directory tree, schema outline | Keep in main doc |
| **ASCII diagram** | Decision tree, flow diagram | Keep in main doc |
| **Inline snippet** | Core instruction, short 2-5 line example | Keep in main doc |
| **Contrastive pair** | ✅ Good / ❌ Bad naming, folder, code, or configuration comparison | `extract:examples` |

**Default:** Short inline snippets, file structure trees, and core-instruction diagrams stay in the main doc without markers. Use `extract:examples` only when the block is supplementary and long enough to warrant a separate reference.

Before wrapping any block, ask whether the generated `SKILL.md` should still be complete without the block. If yes, extract it. If no, keep it inline.

## Size Guidelines

| Threshold | Action |
|-----------|--------|
| ~60-120 lines | Ideal main doc size |
| ~180 lines | Soft cap — consider splitting to references |
| 500 lines | Hard cap — must split |

When a main doc exceeds the soft cap, move detailed sections (deep examples, exhaustive rule tables, long walkthroughs) into `category: reference` files in the same folder.
