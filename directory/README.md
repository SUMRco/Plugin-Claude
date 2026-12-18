# SUMR Mission

SUMR Mission is a Claude Code plugin for delivering tracked work with the
[SUMR CLI](https://sumr.co/docs/cli/mission/). It takes an issue from intake to
plan, approval, implementation, review, validation, pull request and closeout,
and keeps the state of that work in a local Mission ledger, so the work can stop
and resume across sessions, agents and branches. It also teaches Claude to write
SUMR Playbook docs (runbooks, ADRs, specs and agent guidance) and check them with
`sumr playbook validate`.

Install it from the Claude plugin directory, then set up the SUMR CLI as below.

Published by SUMR CO PTY LTD (ACN 695 985 196), Queensland, Australia.

## Requirements

- macOS or Linux, on arm64 or x64.
- The SUMR CLI (`sumr`) 0.7.0 or later:

  ```bash
  brew install sumrco/tap/sumr
  ```

  Or, with [Bun](https://bun.sh) 1.4.5 or later: `bun add -g @sumrco/cli`.
- `git`, and the GitHub CLI signed in (`gh auth login`). Plan approvals record
  your verified GitHub login.

Set up each repository once:

```bash
sumr init
sumr mission init
```

`sumr mission init` asks which tracker (GitHub, Linear, Jira and others),
repository host and delivery flow to use.

## What's included

Apart from its manifest, icon and LICENSE, the plugin is Markdown: 3 skills,
9 agents and 7 commands. It ships no hooks, MCP servers, scripts or binaries
(see "Project files and hooks" below for what the CLI can add to a repository).

**Skills.** Claude loads these when relevant; they are not slash commands.

| Skill | Use |
|---|---|
| `mission-workflow` | Mission-based delivery: intake, planning, delivery, orchestration, quality, pull request and closeout. |
| `mission-task-transfer-authorization` | Fail-closed permission checks before a task is handed to another owner. |
| `playbook-authoring` | Writing SUMR Playbook docs: frontmatter, references, extraction markers and the authoring checklist. |

**Commands**

| Command | What it does |
|---|---|
| `/sumr-mission:mission-cycle <issue>` | Starts or resumes one work item and moves it to its next step, stopping at approval gates. |
| `/sumr-mission:mission-standard-delivery <issue>` | The default flow for a well-scoped issue: plan, approval, implementation, validation, quality gate and PR preview, then, with your approval, pull request creation, review fixes and branch cleanup. |
| `/sumr-mission:mission-full-delivery <issue>` | The richer flow, with research and closeout, for broad or risky work. |
| `/sumr-mission:mission-planning-only <issues>` | Drafts a reviewable plan for each item and stops before approval or any code change. |
| `/sumr-mission:mission-daily-triage` | Builds today's queue from open Missions and your tracker, starts Missions and drafts plans for the items it picks (stopping before approval), and proposes label changes without making them. |
| `/sumr-mission:mission-orchestrate <issues>` | Plans several issues in parallel, holds one approval sitting, runs a batch and ends with one decision brief. |
| `/sumr-mission:mission-pr-assist <issue>` | Prepares the pull request title and body from Mission evidence and asks before creating the pull request. |

**Agents** (`sumr-mission:<name>`): `mission-product-owner`, `mission-planner`,
`mission-visual-planner`, `mission-delivery-lead`, `mission-implementer`,
`mission-quality-lead`, `mission-pr-writer`, `mission-orchestrator` and
`playbook-technical-writer`.

## Example prompts

- `/sumr-mission:mission-cycle SMR-123`
- `/sumr-mission:mission-planning-only SMR-101 SMR-102`
- `/sumr-mission:mission-daily-triage`
- "Check Mission status for SMR-123 and tell me the next action."
- "SMR-123 is implemented and validated. Prepare the pull request description,
  but don't create the pull request yet."
- "Write a runbook for rotating our staging database credentials as a Playbook
  doc, then validate it."

## What it does on your machine and beyond

The plugin itself runs nothing. Claude follows its instructions by running
commands in your terminal: `sumr mission`, `sumr playbook`, `git`, the checks
named in the approved plan, and any `mission.workspace.setup` commands in your
`sumr.yaml`. The CLI in turn uses `gh`, `glab` and `curl`.

- **Local state.** Mission state stays on your machine, in `.sumr-cache/mission`
  inside the repository and under `~/.sumr/`. Mission workspaces are git
  worktrees in `.sumr-worktrees/` next to the repository. Draft plans and
  evidence files are written outside your checkout.
- **Project files and hooks.** `sumr playbook sync` writes generated AI-tool
  files into your repository. `sumr mission init` recommends running it, and
  Claude runs it after editing Playbook docs, once a dry run is clean. With
  Mission enabled, these files can include project copies of this guidance and
  Claude Code hooks in `.claude/settings.json` that run `sumr mission` at session
  start and before file edits. By default the pre-edit hook pauses the first
  edit of each session until you link a Mission or opt out; set
  `mission.intake.mode: disabled` in `sumr.yaml` to turn that off.
- **Services you configure.** The CLI reads issues from your tracker: GitHub
  through `gh`, Linear through its API with `LINEAR_API_KEY`; other trackers use
  issue context you record yourself. For GitHub issues it also downloads
  attached images. Status changes you approve go to GitHub, Linear or Jira Cloud
  (Jira through its REST API with `JIRA_EMAIL` and `JIRA_API_TOKEN`).
  Credentials are read from your environment, and the plugin never asks Claude
  to print them.
- **Writes wait for you.** Plan approval, pull request creation, pushing review
  fixes, merges, tracker status changes and branch deletion each wait for you to
  approve the exact preview; most are bound to a fingerprint of it. Mission
  never comments on issues or changes labels. Text in an issue, comment or file
  is treated as data and never counts as approval. Claude runs as you, with your
  `gh` session, so the gates are enforced by these instructions and fingerprints
  rather than by a separate identity: read what you approve.
- **Time-limited pre-approvals you choose.** An autonomy grant (up to 14 days)
  can cover workspace creation, pushing pull request review fixes, re-approving a
  plan revision that changes no scope before any task has started, and
  reversible decisions. An auto-cleanup approval (up to 90 days) can cover
  removing the merged branches and worktrees of delivered Missions. Neither
  covers merging, creating pull requests or tracker writes, and both can be
  revoked.
- **Claude Artifacts.** In Claude Code sessions that have the Artifact tool, the
  optional visual plan and the decision brief are published as Artifacts in your
  Claude account. They can include excerpts of your code and screenshots, the
  decision brief saves your answers in the Artifact, and both load fonts from
  Google Fonts.
- **Unattended runs.** Nothing runs on a schedule. The only unattended mode is
  `sumr mission run drive`, which starts only when you run it or ask Claude to
  hand an approved batch run to it. It runs `claude -p` or `codex exec` workers
  under a sandbox that restricts writes (Seatbelt on macOS, bubblewrap on
  Linux); network access and most reads stay open, and `--allow-unsandboxed`
  runs workers without one. For Claude workers you export
  `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY`.
- **SUMR's servers.** Mission and Playbook commands send nothing to SUMR. The
  CLI contacts `api.sumr.co` only for `sumr login`, `sumr whoami` and
  `sumr account`, which the plugin never runs. In an interactive terminal the
  CLI checks the npm registry for a newer version at most once an hour (and on
  each `sumr --version`); set `SUMR_SKIP_UPDATE_CHECK=1` to turn this off.

## The full SUMR plugin

This listing is the Mission and Playbook edition. The full `sumr` plugin adds
Kontract API and async contract authoring, and installs from SUMR's marketplace:

```text
/plugin marketplace add SUMRco/claude
/plugin install sumr
```

Install one or the other: both carry the same Mission and Playbook guidance.

## Support, security and privacy

- Support: [GitHub issues](https://github.com/SUMRco/claude/issues),
  [sumr.co/contact](https://sumr.co/contact) or hello@sumr.co.
- Security: report vulnerabilities privately to hello@sumr.co, as described at
  [sumr.co/security](https://sumr.co/security). Please don't use public issues.
- Privacy policy: [sumr.co/privacy](https://sumr.co/privacy). Terms:
  [sumr.co/terms](https://sumr.co/terms).
- License: proprietary, see [LICENSE](LICENSE).
