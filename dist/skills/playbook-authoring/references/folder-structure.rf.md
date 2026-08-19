# Folder Structure

## Recommended Top-Level Folders

Start with these root folders under `docs/` and add more as the codebase grows.

| Folder | Purpose |
|--------|---------|
| `architecture/` | System design, diagrams, ADRs, infrastructure topology |
| `standards/` | Domain-specific technical rules (backend, frontend, security…) |
| `team-members/` | Orchestrators and cross-domain AI agents |
| `workflows/` | User-invoked AI workflows (`.wf.md` files), such as issue triage or UI review |
| `lifecycle/` | Lifecycle automation scripts (`.lc.md` files) that guard or enrich AI sessions |
| `processes/` | Workflows, release checklists, incident runbooks, repeatable procedures |

Keep `team-members/`, `workflows/`, and `lifecycle/` separate from `standards/` when they are repo-wide — they generate different output types and have different audiences.

When a user asks for hooks or automatic AI-tool behavior, create a lifecycle source doc rather than editing generated hook files. Use `docs/lifecycle/` for repo-wide session behavior and sync it into Claude/Codex hook outputs.

## Full Structure Example

```
docs/
├── architecture/          ← system design, diagrams, ADRs
│   ├── system/
│   │   └── overview.md
│   └── auth/
│       ├── overview.md
│       └── session-model.md   (category: reference, order: 10)
├── standards/             ← domain-specific rules
│   ├── backend/
│   │   ├── overview.md
│   │   ├── testing.md         (category: reference, order: 20)
│   │   └── backend-worker.tm.md
│   ├── frontend/
│   │   ├── overview.md
│   │   └── frontend-worker.tm.md
│   └── security/
│       └── overview.md
├── team-members/          ← orchestrators and cross-domain agents
│   ├── orchestrator.tm.md
│   └── code-audit-runner.tm.md
├── workflows/             ← user-invoked AI workflows
│   └── ui-review.wf.md
└── lifecycle/             ← optional lifecycle automations
    └── session-start.lc.md
```

## Topic Folder Decision

Every split starts by choosing the context owner.

Use a same-folder reference when the new file only supports the current topic:

```text
docs/standards/testing/
├── overview.md
└── playwright.md        (category: reference, order: 30)
```

Use a child topic folder when the split content is a standalone topic with its own rules and references:

```text
docs/standards/testing/
├── overview.md
└── playwright/
    ├── overview.md
    ├── locators.md      (category: reference, order: 10)
    └── fixtures.md      (category: reference, order: 20)
```

Decision rules:

- If the parent folder is broad, avoid piling up many peer main docs. Create child topic folders.
- If a file is really supporting detail for the current `overview.md`, keep it as a same-folder `category: reference`.
- If a file belongs to a different domain, move it to that domain instead of keeping it near the source file.
- If a folder is missing `overview.md`, create the entry point before adding references.

Split flow:

1. Analyze context.
2. Choose same-folder reference or child topic folder.
3. Split content into concise `overview.md` plus references.
4. Check naming and frontmatter.
5. Run `sumr playbook validate --source docs`.
6. Run `sumr playbook sync --source docs --dry-run --json`.

## Team-Member Placement

Team-members can live in two places. Use the pattern that best fits the agent's scope.

### Root folder — orchestrators and generalist agents

Place agents that coordinate multiple domains or have no natural domain home in `docs/team-members/`:

```
docs/
├── team-members/
│   ├── orchestrator.tm.md       ← drives multi-domain tasks
│   ├── code-audit-runner.tm.md  ← repo-wide quality agent
│   └── quality-lead.tm.md       ← gate-keeper, not domain-specific
└── standards/
    └── backend/
        └── overview.md
```

### Domain-embedded — domain-specific workers

Place agents that are tightly coupled to one domain's standards beside the docs they follow:

```
docs/
├── standards/
│   ├── backend/
│   │   ├── overview.md
│   │   ├── testing.md
│   │   └── backend-worker.tm.md   ← lives beside the standards it follows
│   └── frontend/
│       ├── overview.md
│       └── frontend-worker.tm.md  ← updated when frontend docs change
└── team-members/
    └── orchestrator.tm.md         ← cross-domain, stays at root
```

**Rule of thumb:** If removing an agent breaks only one domain, embed it there. If removing it would affect the whole repo, put it in `team-members/`.

## Standards Folder Naming

The folder that holds technical rules can use any of these names. Pick one that fits your team's vocabulary and stick with it.

| Name | Best when… |
|------|-----------|
| `standards/` | Rules are hard constraints the team must follow |
| `guidelines/` | Recommendations where judgment calls are allowed |
| `playbook/` | Mixing process, culture, and technical conventions in one place |
| `handbook/` | Including onboarding, culture, and practices alongside tech rules |
| `conventions/` | The primary focus is naming and structural consistency |
| `practices/` | Framing rules as lived engineering habits rather than mandates |

> All names work equally well with SUMR — the folder name is just a path segment. Only the frontmatter `name` field determines the generated skill identity.
