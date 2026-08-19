# Cross-Referencing

## Never Use File Paths

Do not link to other docs by file path. Files are moved and renamed by generators — paths are not stable identifiers.

```markdown
# Bad — file paths break after generation
See [Frontmatter](frontmatter.rf.md) for the schema.
Follow [TypeScript](typescript.md) rules.

# Good — reference by name or label
See **Frontmatter** for the schema.
Follow the **typescript** conventions.
```

## How to Reference

**Referencing a main topic** — use its `name` field in bold:

```markdown
Follow the rules in **typescript**.
See **patterns** for the renderer pipeline.
```

**Referencing a reference file** — use its `label` field in bold (the label is the short column name visible in the generated reference table):

```markdown
See **Extraction** for the code-block classification table.
Follow the rules in **Descriptions** when writing description fields.
```

The difference: `name` is lowercase kebab (`typescript`, `patterns`). `label` is the display name used in the reference table (`Extraction`, `Descriptions`, `Command Router`).

## Action Words

| Word | When to use | Example |
|------|-------------|---------|
| **Follow** | The reader must obey the rules there | `Follow the rules in **Descriptions**.` |
| **See** | For more detail, informational reference | `See **Extraction** for marker syntax.` |
| **Use** | Use that topic when doing X | `Use **patterns** when adding a renderer.` |

## What Not to Add

- No `## References` section — the generator builds the reference table automatically from `category: reference` files in the same folder.
- No `## Related` sections.
- No summary lists: "For X see **ref**; for Y see **ref**." — inline contextual references are fine; summary lists are not.
