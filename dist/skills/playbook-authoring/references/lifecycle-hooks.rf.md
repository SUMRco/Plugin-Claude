Create lifecycle source docs before editing tool-native hook files.

```text
User asks for hook/automation
-> create docs/lifecycle/<name>.lc.md
-> validate
-> dry-run sync
-> sync generated Claude/Codex hook outputs
```

## Language

- Say **lifecycle automation** in canonical Playbook docs.
- Treat **hook** as the generated AI Channel mechanism.
- `category: hook` and `.hk.md` are legacy aliases; use `category: lifecycle`
  and `.lc.md` for new docs.

## Placement

- Use `docs/lifecycle/` for repo-wide AI session behavior.
- Place domain-specific lifecycle docs beside the domain they guard only when the
  automation is inseparable from that domain.
- Keep lifecycle docs separate from normal standards unless the automation is
  the whole point of the doc.

## Required frontmatter

```yaml
---
category: lifecycle
name: quality-stop-check
title: Quality Stop Check
description: "Runs a quality check before the AI session stops. Use when guarding handoff quality."
event: Stop
target: quality-stop-check.sh
---
```

Required:

- `category: lifecycle`
- `name`
- `title`
- `description`
- `event`
- `target`

Useful optional fields:

- `matcher` — event source or tool filter, such as `Bash|apply_patch`
- `timeout` — timeout in seconds
- `statusMessage` — short status shown while the hook runs

## Generated outputs

Claude and Codex both have generated hook outputs.

| Channel | Generated outputs |
|---|---|
| Claude | `.claude/hooks/sumr-*`, `.claude/settings.json` hook bindings |
| Codex | `.codex/hooks/sumr-*`, `.codex/hooks.json`, `.codex/config.toml` hooks feature flag |

Do not hand-edit generated hook outputs when a Playbook lifecycle source doc can
generate them. Edit the lifecycle source doc, validate, then sync.

## Script body

The lifecycle doc body must include one recognized code fence:

- `bash`
- `sh`
- `python`
- `js`
- `ts`

Example:

```markdown
\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail
bun run check
\`\`\`
```

The renderer writes the script into the channel-specific hooks folder and binds
it to the configured lifecycle event.

## Validation flow

After creating or changing a lifecycle doc:

```bash
sumr playbook validate --source docs
sumr playbook sync --source docs --dry-run --json
sumr playbook sync --source docs
```

Review the dry-run output before writing. Expected changes should be limited to
generated hook scripts, hook binding files, and channel config files.
