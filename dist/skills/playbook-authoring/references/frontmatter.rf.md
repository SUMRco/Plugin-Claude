# Frontmatter Schema

## Required Fields (All Files)

These fields are mandatory on every canonical Playbook `.md` file:

| Field | Rule |
|-------|------|
| `name` | Unique kebab-case identifier across all docs |
| `title` | Human-readable display name |
| `description` | Third-person, what + when, specific key terms. Always in double quotes. |

```yaml
---
name: testing
title: Testing Guidelines
description: "Test isolation rules, temp dir pattern, and integration test approach for the SUMR CLI."
---
```

## Categories

| Value | Purpose | Required extra fields | AI output |
|-------|---------|----------------------|-----------|
| *(omitted)* | General how-to / main doc | — | Skill file |
| `reference` | Supporting detail for a main doc | `title`, `label`, `when`, `order` | Skill file (attached) |
| `team-member` | Tool-agnostic delegated role | — | Native agent/subagent profiles |
| `workflow` | User-invoked AI workflow | — | Claude slash command |
| `lifecycle` | Lifecycle automation script | `event` | Hook script + `hooks.json` |
| `hook` | Legacy alias for `lifecycle` | `event` | Hook script + `hooks.json` |

### Optional Fields for Any Category

| Field | Type | Purpose |
|-------|------|---------|
| `tags` | `string[]` | Freeform labels for human scanning only |
| `modelTier` | `reasoning \| coding \| fast` | Model class for team-member/agent topics. Resolved to a concrete model per channel. |
| `effort` | `low \| medium \| high` | Reasoning depth for team-member/agent topics. Channels that support effort emit their native knob. |
| `access` | `read-only \| write \| full` | Permission posture. Channels translate it into their sandbox, tool, or permission model. |
| `tools` | `string[]` | Agnostic capability tokens (`read`, `edit`, `shell`, `web`, `todo`, `task`). Channels translate them into native tool names or permission keys. |
| `nicknames` | `string[]` | Friendly display names for spawned team-member instances. Codex renders this as `nickname_candidates`; other channels ignore it until they expose an equivalent. |
| `channels` | object | Legacy-compatible per-channel overrides. Prefer top-level native channel blocks in new docs. |
| `target` | string | Output filename override (basename only, extension inferred) |

### Agent Model + Tools Axes

Declare intent once with the agnostic axes; each channel emits what it supports.

```yaml
modelTier: reasoning   # reasoning | coding | fast  → model class
effort: high           # low | medium | high        → Codex model_reasoning_effort
access: read-only      # read-only | write | full   → channel-native permission posture
tools: [read, web]     # read | edit | shell | web | todo | task  → channel-native tools/permissions
nicknames: [Atlas, Delta, Echo] # friendly spawned-instance labels when supported
```

`modelTier` → concrete model per channel:

| Tier | Claude |
|------|--------|
| `reasoning` | `opus` |
| `coding` | `sonnet` |
| `fast` | `haiku` |

Claude uses the short aliases (which never drift). Other channels ship no model
default — pin them with `SUMR_MODEL_<CHANNEL>_<TIER>` (e.g. `SUMR_MODEL_CODEX_REASONING=o3`)
or a native block. Codex still derives `model_reasoning_effort` from `effort` (or
`modelTier`) and `sandbox_mode` from `access`.

`tools` is transformed per channel, not copied as Claude names:

| Channel | Transform |
|---|---|
| Claude | `tools: "Read, Grep, Glob, ..."` |
| Gemini | `tools:` array with native names such as `read_file`, `grep_search`, `web_fetch` |
| GitHub Copilot | `tools:` array with aliases such as `read`, `search`, `edit`, `web` |
| OpenCode | `permission:` object with keys such as `read`, `grep`, `edit`, `bash`, `webfetch` |
| Codex | no tool allowlist; `access` maps to `sandbox_mode` |

Resolution precedence (highest first): a native channel block (e.g. `codex.model`)
→ the `SUMR_MODEL_*` env override → the adapter default.

## Native Channel Props

Use top-level channel blocks for tool-specific features instead of promoting every vendor option into the SUMR schema. Add a short comment above each block so humans can scan what tool the block configures.

Comments are authoring guidance only. Playbook does not parse or require them.

```yaml
---
category: team-member
name: codebase-reviewer
title: Codebase Reviewer
description: "Reviews code for correctness, security, behavior regressions, and missing tests."
modelTier: reasoning
nicknames: [Atlas, Delta, Echo]

# Codex CLI agent profile options
codex:
  sandbox_mode: read-only
  model_reasoning_effort: high

# Claude Code subagent options
claude:
  tools: Read, Grep, Glob
  mode: subagent
  skills: [typescript, security]

# Cursor project rule options
cursor:
  globs: [src/**/*.ts, tests/**/*.ts]

# GitHub Copilot custom agent options
copilot:
  tools: read

# Gemini CLI subagent options
gemini:
  kind: codebase_investigator
  max_turns: 20

# OpenCode agent options
opencode:
  mode: subagent
---
```

`channels:` remains supported as a legacy-compatible alias. If both shapes set the same channel property, the top-level channel block wins.

Claude `skills` entries are references to authored Playbook topic names. Use the
complete `name` value from each skill topic—never a shortened alias and never a
generated `sumr-` name. Playbook resolves those references to their local or
managed Claude names during rendering and rejects missing skill topics before
writing outputs.

## Team-Member Terminology Placeholder

Canonical source docs must use `Subagent` when prose means a generated delegated role. Do not hardcode `agent` or `subagent` in reusable source prose unless you are describing a specific vendor field such as `mode: subagent`.

Playbook replaces `Subagent` at render time because AI tools use different native names for the same SUMR concept:

| Channel | Rendered label |
| --- | --- |
| Claude Code | `Subagent` |
| Codex CLI | `Subagent` |
| Cursor | `Subagent` |
| Gemini CLI | `Subagent` |
| GitHub Copilot | `Agent` |
| OpenCode | `Agent` |

Use the placeholder in descriptions and body text:

```yaml
description: "Subagent that reviews source code. Use after implementation."
```

```markdown
Delegate directly to the **codebase-reviewer** Subagent.
```

### Team-Member Role Archetypes

Use these as naming and writing guidance, not as a required `roleType` field:

| Archetype | Use when |
|---|---|
| `orchestrator` | Coordinating mission state and handoffs |
| `product-owner` | Clarifying problem, scope, and acceptance criteria |
| `researcher` | Exploring code/docs and reporting evidence |
| `planner` | Turning validated intent into an implementation plan |
| `implementer` | Editing code according to an approved plan |
| `reviewer` | Checking correctness, risks, and test gaps |
| `validator` | Running verification and recording outcome |

## Reference File Fields

All six fields are mandatory for `category: reference` files:

| Field | Purpose | Example |
|-------|---------|---------|
| `name` | Unique identifier | `typescript-imports` |
| `description` | What it covers | `"Biome import ordering, type imports, #region rules."` |
| `title` | Display name | `Import Organization` |
| `label` | Short column label | `Imports` |
| `when` | Action phrases (present participle) that trigger loading this reference | `Organizing imports, adding new imports` |
| `order` | Sort position among siblings (integer) | `20` |

```yaml
---
category: reference
name: typescript-imports
title: Import Organization
description: "Biome distance-based import ordering, type imports, and #region rules."
label: Imports
when: Organizing imports, reviewing import order, adding new imports to a file
order: 20
---
```

### Writing Effective `when` Fields

Use action phrases (present-participle -ing verbs) describing what the reader is doing, not keywords:

| Bad (keywords) | Good (action phrases) |
|---|---|
| `imports, type imports, ordering` | `Organizing imports, reviewing import order, adding new imports` |
| `atomic write, temp file, rename` | `Writing files safely, preventing partial writes on interruption` |
| `knip, dead code, unused exports` | `Running dead-code checks, finding unused exports, cleaning before a PR` |

## Workflow File Fields

For `category: workflow` files, no extra frontmatter is required. Use `target` to control the output file name when needed.

Optional Claude command metadata can be stored under a top-level `claude:` block:

```yaml
---
category: workflow
name: ui-review
title: UI Review
description: "Runs browser UI review and reports pass/fail evidence."
target: ui-review.md

# Claude Code slash command options
claude:
  model: opus
  argument-hint: "[headed] [filename-filter]"
---
```

## Lifecycle File Fields

Create a lifecycle doc when the user asks for hooks, AI session automation, startup context, stop/closeout quality checks, pre-tool policy checks, post-tool formatters, or automated guardrails in Claude/Codex/Cursor/Copilot/Gemini/OpenCode.

Canonical source belongs in `docs/lifecycle/<name>.lc.md` for repo-wide behavior. Use tool-native hook files only as generated output.

For `category: lifecycle` files, one additional field is required:

| Field | Purpose | Example values |
|-------|---------|---------------|
| `event` | Lifecycle event that triggers this automation | `SessionStart`, `PreToolUse`, `PostToolUse`, `Stop` |

Optional fields for lifecycle automations:

| Field | Purpose |
|-------|---------|
| `matcher` | Regex or glob to filter which commands trigger the automation |
| `timeout` | Max seconds the automation may run |
| `statusMessage` | Message shown while the lifecycle command runs |

```yaml
---
category: lifecycle
name: code-quality-closeout
title: Code Quality Closeout
description: "Runs changed-scope quality checks when an AI coding session stops."
event: Stop
timeout: 300
statusMessage: "Running code quality closeout"
target: code_quality_closeout.py
---
```

The body must contain a code-fenced script block (Python, Bash, or JS). The fence language determines the interpreter. Existing `category: hook` and `.hk.md` files still work as legacy aliases.

After authoring a lifecycle doc, run `sumr playbook validate --source docs`, then `sumr playbook sync --source docs --dry-run --json`, then normal sync once the preview shows only expected generated hook outputs.

## Tags (Optional)

`tags` is freeform and used only for human scanning — not parsed by the playbook sync. Keep them lowercase and concise.

```yaml
tags: [typescript, biome, conventions]
```

## Validation Checklist for Reference Files

When reviewing a `category: reference` file, verify all of the following:

1. All six required fields present: `name`, `description`, `title`, `label`, `when`, `order`
2. No `## When to Use` section in the body — the `when` frontmatter field replaces it
3. No `references:` field in frontmatter
4. `when` field uses action phrases, not bare keywords
5. `order` is an integer (10, 20, 30… — leave gaps for future inserts)
