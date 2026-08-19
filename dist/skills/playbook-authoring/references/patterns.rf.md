# Good/Bad Patterns and Non-Negotiables

Contrastive examples and absolute rules are the highest-signal way to steer an AI channel's output. A paired good/bad example teaches the *principle*; a non-negotiable draws a hard line the agent must not cross. A doc that only describes rules in prose produces vaguer code than a doc that shows the right shape beside the wrong one.

## Paired Good/Bad Examples

Show the correct shape next to the wrong one, each with a one-line reason. The *why* is what generalizes — without it the agent copies the shape but misses the rule.

### Contrast Gate for Fenced Blocks

Whenever adding or editing a fenced block that demonstrates a convention:

1. Identify the decision boundary the block is teaching.
2. Ask whether an author or agent could plausibly produce the wrong shape while believing it is
   acceptable.
3. If yes, suggest or author the missing counterpart and explain why each side is accepted or
   rejected.
4. Put the complete pair under one descriptive heading inside
   `<!-- extract:examples -->` markers.
5. If contrast would add no meaningful boundary, keep the core snippet inline and do not invent
   a bad example merely to satisfy a template.

Contrast is valuable to AI agents because the ✅ example supplies the target pattern, the ❌
example supplies the negative constraint, and the reasons connect both shapes to a reusable
principle. This reduces surface-level copying and makes the rule more reliable on code that does
not exactly match the original sample.

Rules:

- Label each block with a bold header: `**✅ Good** — <why>` then `**❌ Bad** — <why>`.
- Put the ✅ Good block first.
- Keep both blocks minimal — only the lines that carry the contrast.
- Always wrap the pair with `<!-- extract:examples -->` so it becomes a standalone example file (see **Extraction**).
- If only one explicit ✅ or ❌ example exists, add its counterpart or remove the contrast label
  and explain why a pair would not improve the instruction.

Rendered, a pair looks like this:

**✅ Good** — colocate the test beside the unit so they move and rename together

```text
user/
├── user.service.ts
└── user.service.test.ts
```

**❌ Bad** — a parallel mirror tree drifts out of sync the moment a file moves

```text
tests/unit/user/user.service.test.ts
```

In the source doc, wrap the pair so it extracts as a self-contained example file:

````markdown
<!-- extract:examples -->
## Test Colocation

**✅ Good** — colocate the test beside the unit

```text
user/
├── user.service.ts
└── user.service.test.ts
```

**❌ Bad** — a distant mirror tree drifts out of sync

```text
tests/unit/user/user.service.test.ts
```
<!-- /extract:examples -->
````

When the example is real code rather than a tree, the labels can also live as `// ✅ DO` / `// ❌ DON'T` comments inside the block so they survive copy-paste.

## Non-Negotiables

Hard rules go in a dedicated `## Non-Negotiables` section near the top of the doc, as a short list. Keep it to the few rules that are truly inviolable — if everything is non-negotiable, nothing is.

- State each rule on one line, imperative, with a signal word.
- Pair a prohibition with its correct alternative where one exists.

```markdown
## Non-Negotiables

- **MUST** validate external input against a schema at the boundary before use.
- **NEVER** edit generated channel folders (`.claude/`, `.agents/`) — edit the source doc.
- **ALWAYS** colocate a test with the unit it covers.
```

For the single hardest rule, a callout adds weight without inflating the list:

> [!CAUTION]
> Never commit secrets or `.env` files. A leaked credential cannot be un-leaked.

## Signal-Word Calibration

Match the keyword to how absolute the rule is. Don't spend hard words on soft preferences — the contrast is what gives MUST and NEVER their weight.

| Strength | Keywords | Use for |
|----------|----------|---------|
| Hard | MUST, MUST NEVER, ALWAYS, NEVER | Non-negotiables, security, data-loss risk |
| Soft | SHOULD, PREFER, AVOID | Defaults the agent may override with a stated reason |

## Where Emoji and Signal Words Belong

- ✅ / ❌ / ⚠ are allowed as **inline pattern labels** and **inside callout bodies**.
- Keep emoji and signal words out of **headings** — headings stay structural (see **Markdown**).
- One ✅/❌ pair per concept. Stacking many pairs or callouts flattens the signal.
