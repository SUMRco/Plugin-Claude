---
user-invocable: false
disable-model-invocation: false
description: "How to write canonical SUMR Playbook docs: frontmatter schema, references, extraction markers, AI Channel blocks, and authoring checklist. Use when creating or editing Markdown docs, technical docs, AI docs, agent skills, specs, runbooks, or Playbook sources."
metadata:
  canonical-name: "sumr-playbook:authoring"
  content-source: core
  created-by: sumr-playbook
  module: playbook
  provider: "@sumrco/cli"
  resource: playbook
name: playbook-authoring
---

## When to Use

- Creating a new `.md` file anywhere under `docs/`.
- Editing or restructuring existing docs.
- Writing or reviewing technical docs, engineering docs, architecture docs, runbooks, specs, ADRs, standards, or process docs.
- Writing AI-facing docs, agent instructions, AI skills, agent skills, Codex/Claude resources, or Markdown files meant to guide an AI tool.
- Reviewing a doc for schema or structure compliance.
- Adding or editing a fenced code block and deciding whether it is core instruction or extractable example material.
- Checking whether a Markdown file should be treated as Playbook format before editing it.
- Deciding whether to split a long doc into main + references.
- Explaining workflow, lifecycle, approval, or handoff flows.

If the user asks for "AI docs", "AI format", "agent docs", "agent skills",
"technical docs", "Markdown docs", "MD files", "spec files", "runbooks",
"ADRs", "standards", or "docs structure", treat this skill as relevant even
when the user never says "Playbook".

When modifying any `.md` file that is not clearly a generated artifact, ask
whether it should follow Playbook format unless the repository already requires
Playbook frontmatter for that folder.

## Core Principle: Layered Docs

Keep main docs concise and high-signal. Push deep detail into `category: reference` files in the same folder.

| Size | Action |
|------|--------|
| ~60-120 lines | Ideal for a main doc |
| ~180 lines | Soft cap — consider splitting |
| 500+ lines | Hard cap — must split |

Reference files attach automatically by **folder proximity** — no linking field needed. The main doc and its references live in the same folder.

## Lifecycle-First Hook Guidance

When a user asks for hooks, post-edit checks, AI session automation, quality
gates, startup context loading, tool-use guards, or any process that should run
automatically inside an AI tool, create a `category: lifecycle` Playbook doc
first. Treat Claude/Codex hook files as generated AI Channel outputs, not the
source of truth.

See **Lifecycle Hooks** for event fields, generated Claude and Codex outputs,
placement rules, and validation flow.

## Generated Output Ownership

Treat every AI-channel folder as generated output, never as an authoring
surface. Durable guidance, trigger language, role behavior, orchestration, and
lifecycle automation must originate in canonical Playbook sources under
`docs/`.

- Edit topics/references for reusable guidance.
- Edit `team-member` docs for delegated role behavior.
- Edit `command` docs for user-invoked flows and `workflow` docs for multi-agent orchestration.
- Edit `lifecycle` docs for automatic tool/session behavior.
- If a renderer cannot express the source correctly, fix the customer-agnostic
  renderer and regenerate; never patch its output.

Renderer templates may provide only tool-native structure and generic generated
resource navigation. They must not infer a domain workflow from filenames,
agent names, or customer conventions.

## Splitting Existing Docs

Before splitting a file, decide the owning context folder. Do not just create another peer `.md` file in a broad folder when the split content is really its own topic.

Use this flow:

1. Analyze context: identify the domain, the current folder owner, and whether the file is a main topic or supporting detail.
2. Choose placement:
   - Same-folder `category: reference` when the extracted content only supports the current `overview.md`.
   - Child folder with `overview.md` when the extracted content is a substantial standalone subtopic.
   - Child folder with `overview.md` when the split creates two or more files for the same microconcept. The child overview is the invoker/entry point; its sibling files are references.
3. Split content: keep concise rules and navigation in `overview.md`; move deep examples, tables, and edge cases to references.
4. Check naming: kebab-case filenames, stable `name` fields, `label`/`when`/`order` for references, and no generated prefixes in source docs.
5. Run `sumr playbook validate --source docs`.
6. Run `sumr playbook sync --source docs --dry-run --json`; run normal sync only after the preview is clean.

Example: if `docs/standards/testing/playwright.md` is a full Playwright standard, split it into its own topic folder:

```text
docs/standards/testing/
├── overview.md
└── playwright/
    ├── overview.md
    ├── locators.md      (category: reference, order: 10)
    └── fixtures.md      (category: reference, order: 20)
```

If the Playwright content is only supporting detail for the general testing standard, keep it beside the testing overview:

```text
docs/standards/testing/
├── overview.md
└── playwright.md        (category: reference, order: 30)
```

If the split creates a Playwright CLI topic plus its own command catalog, promote the microconcept to a child folder:

```text
docs/standards/testing/
├── overview.md
└── playwright-cli/
    ├── overview.md            (main topic: Playwright CLI)
    └── command-catalog.md     (category: reference, order: 10)
```

Avoid this shape when both files belong to the same microconcept:

```text
docs/standards/testing/
├── overview.md
├── playwright-cli.md
└── playwright-cli-command-catalog.md
```

## Frontmatter (Renderable Topics)

A renderable Topic must include `category`, `name`, `title`, and `description`. Always quote `description` in double quotes.

Markdown without complete Topic identity remains a Document. A Document that
supplies `name`, `title`, and `description` but omits or declares an invalid
`category` fails closed before status reporting, validation completion, AI
Channel rendering, or pruning. Correct canonical source frontmatter directly;
Playbook does not infer or rewrite categories.

```yaml
---
category: how-to:concept
name: unique-kebab-identifier
title: Human Readable Title
description: "What this doc covers. Use when doing X."
---
```

See **Frontmatter** for the full schema, categories, and required fields per category.

Skill Topics are model-discoverable but opt out of direct user invocation by
default. Omit `user-invocable` for normal guidance; add `user-invocable: true`
only for a deliberate direct entry point. Add `model-invocable: false` to make
that entry point manual-only; model invocation otherwise defaults to true.
The controls are independent. Explicit manual controls warn where unsupported
or unverified and keep native access; omitted fields never warn. Unsupported
model restrictions block generation. Commands retain their separate
user-invoked behavior.

## Reference Files

To make a file a reference (supporting detail for a main doc):

1. Set `category: reference`
2. Add `title`, `label`, `when`, `order` to frontmatter
3. Remove the `## When to Use` section from the body (`when` field replaces it)
4. Keep the file in the **same folder** as the main doc

```yaml
---
category: reference
name: typescript-imports
title: Import Organization
description: "Biome distance-based import ordering, type imports, and #region rules."
label: Imports
when: Organizing imports, reviewing import order, adding new imports
order: 20
---
```

> [!CAUTION]
> Do not create a `references/` subfolder. Reference files live next to the main doc in the same directory. Do not add a `references:` frontmatter field — attachment is automatic.

## Folder Organization

Recommended top-level folders under `docs/`:

| Folder | Purpose |
|--------|---------|
| `architecture/` | System design and diagrams |
| `standards/` | Domain rules — also: `guidelines/`, `playbook/`, `handbook/`, `conventions/`, `practices/` |
| `team-members/` | Orchestrators and cross-domain AI agents |
| `workflows/` | Multi-agent orchestration workflows |
| `lifecycle/` | Lifecycle automation scripts |
| `processes/` | Workflows and runbooks |

**Team-member placement:** Put orchestrators and generalist agents in `team-members/`. Put domain-specific workers (e.g. `backend-worker.tm.md`) inside their domain folder, beside the standards they follow.

See **Folder Structure** for naming alternatives, placement rules, and a full structure example.

## Extraction Markers

Wrap dedicated examples sections with markers so they can be consumed separately:

Before finishing any fenced code block, classify it. Keep core instructions, short config,
directory trees, schemas, and diagrams inline. Wrap supplementary demonstrations, reusable
samples/templates, long boilerplate, and every ✅ Good / ❌ Bad comparison. If the generated
`SKILL.md` remains complete without the block, extraction is normally the right choice.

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

**When to extract:** Dedicated `## Examples` sections, sample templates, and long boilerplate blocks. Each extract block must start with a Markdown heading; skill-folder channels use that heading for the support filename, remove the block from `SKILL.md`, and add an `## Additional resources` link. Main-topic extracts render as `examples/<heading-slug>.md`; reference extracts render as `examples/<reference-stem>-<heading-slug>.md`.

**Keep in main doc:** Short inline snippets, file structure trees, ASCII diagrams, schema outlines that are core to the instructions.

See **Extraction** for the full code-block classification table.

## AI Channel Blocks

When an instruction only makes sense for some assistants, such as Artifacts for Claude Code or Sites
for Codex, scope it. Wrap the content in a channel block, or limit a whole Topic or reference with
the optional `availableIn` field.

```markdown
<!-- channel:claude -->
Ask the user whether to draw this plan as an Artifact.
<!-- /channel:claude -->
```

```yaml
availableIn: [claude]
```

The two are independent, and omitting both renders the Document for every enabled AI Channel. Put
block markers alone on their own lines, and never wrap a block around text that must stay for every
AI Channel. See **AI Channel Blocks** for inline markers, `AGENTS.md` labels, and the full rules.

## Good/Bad Patterns and Non-Negotiables

Teach AI channels with contrast, not prose. Whenever a fenced block demonstrates a non-obvious
code, configuration, naming, folder, or structure convention, actively check whether a plausible
wrong version would clarify the boundary. If it would, suggest or author a ✅ Good example beside
an ❌ Bad one, give each a one-line *why*, and wrap the complete pair with
`<!-- extract:examples -->`.

The pair teaches both the target shape and the rejection boundary. The one-line reasons help AI
agents generalize the rule to new code instead of copying surface syntax or repeating the bad
pattern in a slightly different form. Put absolute rules in a dedicated `## Non-Negotiables`
section using `MUST`/`NEVER`; keep softer defaults as `SHOULD`/`PREFER`.

See **Patterns** for the labelling convention, the signal-word calibration table, and where emoji belong.

## Flow Documentation

Use a compact arrow flow for simple workflows:

```text
🕐 intake -> [researcher] -> 📝 draft -> ⏸ HUMAN APPROVES -> ✅ ready -> [implementer] -> review -> done
```

Use Mermaid plus transition rules when the flow branches, loops, or has failure paths.

See **Flows** for arrow notation, Mermaid patterns, approval gates, and when to avoid diagrams.

## Descriptions

Write descriptions in **third person** with **what + when** and **specific key terms**. Avoid vague labels ("overview", "best practices") and meta phrasing ("this document describes...").

```yaml
# Bad
description: "TypeScript conventions."

# Good
description: "Naming, import ordering, type discipline, and Biome rules for the SUMR CLI. Use when writing or reviewing TypeScript."
```

See **Descriptions** for rules, examples, and YAML safety (when to quote).

## Placeholders

Use `docs` anywhere in a topic body to reference the configured Playbook source directory. At sync time the token is replaced with the first `playbook.sources` entry from `sumr.yaml` (e.g. `docs`).

```markdown
See `docs/standards/backend/overview.md` for the backend rules.
```

**When to use:** Any time a doc needs to reference another file in the docs tree without hard-coding the folder name. Frontmatter fields are not substituted — only the body.

## Checklist

Before committing a renderable Topic under `docs/`:

- [ ] Explicit allowed `category`, plus `name`, `title`, and `description`, present
- [ ] `description` is in double quotes, third person, specific
- [ ] Main how-to docs have `## When to Use` section
- [ ] Reference files have `title`, `label`, `when`, `order` — and no `## When to Use` in body
- [ ] Every added or edited fenced code block was classified as core inline instruction or extractable support content
- [ ] Dedicated examples, samples, and templates wrapped with `<!-- extract:examples -->`; no standalone examples section left unwrapped
- [ ] Every ✅ Good / ❌ Bad comparison is self-contained under a heading and wrapped with `<!-- extract:examples -->`
- [ ] Every non-obvious code, configuration, naming, folder, or structure block was checked for a useful ✅ Good / ❌ Bad pair with a one-line why
- [ ] Absolute rules sit in a `## Non-Negotiables` section using `MUST`/`NEVER`; soft defaults use `SHOULD`/`PREFER`
- [ ] Content for only some AI Channels sits in a channel block or behind `availableIn`; block markers are alone on their own lines, and emphasis stays inside inline pairs
- [ ] Workflow and lifecycle docs use a compact arrow flow or Mermaid diagram when state transitions matter
- [ ] No `references:` frontmatter field
- [ ] No `## References` or `## Related` sections added manually
- [ ] Doc is under the soft cap (~180 lines); if over, split to references
- [ ] `docs` used instead of hard-coded `docs/` or similar paths in body
- [ ] No generated `.codex`, `.claude`, `.cursor`, `.opencode`, `.agents`, or
      tool-entrypoint file was hand-edited
- [ ] Every generated behavioral instruction is traceable to canonical source
      prose or metadata, not renderer inference
- [ ] Ran `sumr playbook validate` and resolved every reported error

## Finish

Before committing any new or edited doc, run:

```bash
sumr playbook validate
```

It checks every doc for frontmatter, structure, and relationship errors without
writing files, reading the source folders from `sumr.yaml`. Resolve every error
before syncing or committing; warnings are advisory. Add `--verbose` to list
each source that was checked, or `--json` for a machine-readable envelope.

See **Markdown** for formatting rules (headings, callouts, code blocks, anti-patterns).

## Additional resources

- For Descriptions: Examples, see [descriptions.rf-examples.md](examples/descriptions.rf-examples.md)

## References

| Topic | When |
|-------|------|
| **Frontmatter** | Adding frontmatter to a new doc, checking which fields are required, converting a file to a reference, choosing a category value |
| **Job profiles** | Choosing a profile for a team-member, command, or workflow, migrating from modelTier and effort, overriding model routing for a Project |
| **Extraction** | Adding or editing any fenced code block, adding examples sections, deciding whether to extract content, checking size limits, or reviewing extraction markers |
| **AI Channel Blocks** | Writing instructions for one assistant only, such as Artifacts, Canvases, or Sites, limiting a reference to some AI Channels, or debugging AI_CHANNEL_BLOCK_INVALID |
| **Patterns** | Writing good/bad code examples, adding non-negotiable rules, calibrating MUST/NEVER vs SHOULD/PREFER, teaching naming and folder conventions |
| **Descriptions** | Writing or reviewing a description field, fixing vague or meta descriptions, checking YAML quoting |
| **Lifecycle Hooks** | Creating hooks, AI lifecycle automations, startup context loaders, stop checks, pre-tool guards, post-tool checks, Claude hooks, or Codex hooks |
| **Markdown** | Writing or reviewing markdown, choosing heading levels, adding callouts or warnings, structuring lists and tables, fixing formatting anti-patterns |
| **Structure** | Creating a new how-to doc, creating a new reference file, checking required body sections, deciding how to structure a new doc |
| **Flows** | Writing workflows, documenting lifecycle states, explaining approval gates, choosing between arrow flows and Mermaid diagrams |
| **Cross-Refs** | Referencing another topic from within content, choosing how to link to a related doc |
| **Folder Structure** | Planning a docs folder, naming a standards folder, deciding where to put a team-member doc, restructuring an existing docs tree |
