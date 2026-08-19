# Content Structure

## Main How-To Doc

```yaml
---
name: my-topic
description: "What this covers. Use when doing X."
tags: [optional, tags]
---
```

```markdown
# Topic Title

Brief intro — one or two sentences. Optional.

## When to Use

- Bullet conditions describing when this doc is relevant
- Be specific about the action or context

## Core Rules / Overview

High-level rules or overview. Keep concise.
Push deep details to reference files in the same folder.

## Non-Negotiables

- **MUST** state hard rules with a signal word, one per line.
- **NEVER** bury an absolute rule inside prose — it belongs here.

## Key Section

Main content. Code snippets inline for short examples.

<!-- extract:examples -->
## State Map Example

**✅ Good** — model transitions as data so the AI extends one object

\`\`\`ts
const stateByTransition = {
  draft: ['review'],
  review: ['approved', 'changes-requested'],
} as const;
\`\`\`

**❌ Bad** — scattered if/else branches the AI cannot reason about as a whole

\`\`\`ts
if (state === 'draft') return ['review'];
if (state === 'review') return ['approved', 'changes-requested'];
\`\`\`
<!-- /extract:examples -->
```

Rules:
- `## When to Use` is required in every main doc.
- Use a `## Non-Negotiables` section for hard rules and a ✅/❌ paired example for non-obvious conventions — see **Patterns**.
- Keep the main doc under ~180 lines. If it goes over, move deep sections to `category: reference` files.
- Do not add a `## References` or `## Related` section manually — the playbook sync generates the reference table automatically.

## Reference File

```yaml
---
category: reference
name: my-topic-detail
title: Detail Section Title
description: "What this reference covers (specific, no meta phrasing)."
label: Detail
when: Doing X, reviewing Y, adding Z
order: 10
---
```

```markdown
# Detail Section Title

## Section A

Content...

## Section B

Content...

<!-- extract:examples -->
## Examples

\`\`\`ts
const requiredReferenceFields = ['label', 'when', 'order'] as const;
\`\`\`
<!-- /extract:examples -->
```

Rules:
- No `## When to Use` in the body — `when` frontmatter replaces it.
- No `references:` frontmatter field.
- Keep the file in the **same folder** as the main doc it supports.
- `order` uses integers with gaps (10, 20, 30…) to allow future inserts.

## Splitting an Existing File

Before moving text, decide whether the current folder is the right context owner.

Use this linear flow:

1. Analyze context: read the current folder, `overview.md`, sibling docs, and generated output expectations.
2. Choose placement:
   - Same-folder reference when the extracted content supports the current `overview.md`.
   - New child folder when the extracted content deserves its own main topic and references.
   - New child folder when the split produces multiple files for one microconcept. The child `overview.md` is the invoker/entry point; the other files become references.
3. Split: keep the entry point short; move deep examples, edge cases, long tables, and checklists into references.
4. Check rules: one `overview.md` per topic folder, no manual `references/` folder, no `references:` frontmatter, reference files have `label`, `when`, and `order`.
5. Validate: run `sumr playbook validate --source docs`.
6. Preview: run `sumr playbook sync --source docs --dry-run --json` and inspect warnings before normal sync.

Do not create several overview-like peers in a broad folder. For example, if `standards/testing/playwright.md` becomes a standalone topic, create `standards/testing/playwright/overview.md` and put Playwright references beside it.

Example: if `standards/testing/playwright-cli.md` is split into command usage plus a command catalog, do not leave both files in `standards/testing/`. Use the child topic folder:

```text
docs/standards/testing/
├── overview.md
└── playwright-cli/
    ├── overview.md            ← main topic and invoker
    └── command-catalog.md     ← category: reference
```

The parent testing overview should route to the child topic at a high level. The detailed Playwright CLI references belong beside the child `overview.md`, not beside the parent testing overview.

## Folder Structure Pattern

```
docs/
└── my-topic/
    ├── overview.md           ← main how-to doc (entry point)
    ├── detail-a.md           ← category: reference, order: 10
    ├── detail-b.md           ← category: reference, order: 20
    └── detail-c.md           ← category: reference, order: 30
```

Each folder has **one** `overview.md` as the entry point. All `category: reference` files live alongside it. Do not nest references further.

## When to Restructure

If a folder is missing an `overview.md` or has multiple unrelated how-to files:

1. Create `overview.md` as the main doc summarising the domain.
2. Convert the sub-topic files to `category: reference` with `title`, `label`, `when`, `order`.
3. If a file is actually about a different domain, move it to the appropriate folder instead.
