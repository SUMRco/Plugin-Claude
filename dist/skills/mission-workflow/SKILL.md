---
description: "Mission-based AI work orchestration for SUMR CLI. Use when a user mentions missions, work items, issues, tickets, tasks, work item IDs, issue keys, worktrees, planning, implementation, review, validation, PRs, blockers, handoffs, or closing AI-assisted work."
metadata:
  canonical-name: "sumr-mission:workflow"
  content-source: core
  created-by: sumr-playbook
  module: mission
  provider: "@sumrco/cli"
  resource: mission
name: mission-workflow
---

# Mission Workflow

Use Mission when AI-assisted work needs durable state across sessions, agents, tools, or branches.

## Repo Identifier Context

Run `sumr mission providers --json` and `sumr mission flow export --json` before interpreting
a bare work-item ID. Use the configured provider-owned identifier with `start`; after Mission
normalizes it, use the returned Mission key for later commands. Do not infer provider
capabilities from its name—the runtime capability catalog is authoritative.

## Configured Providers

Read the configured work and repository providers from `sumr mission flow export --json`, then
verify their capabilities with `sumr mission providers --json`.

Run `sumr mission providers --json` before assuming that either configured provider supports a
capability. The runtime catalogs, not product names or remembered behavior, are the source of
truth.

## Configured Mission Flow

Mission owns flow interpretation. Run:

```bash
sumr mission flow export --json
```

Use the returned preset, ordered steps, advance policies, providers, issue prefixes, and PR mode.
Never reconstruct preset defaults in Playbook resources or from memory.

## Core Commands

```bash
sumr mission init
sumr mission providers --json
sumr mission start <issue-key> --title "Fix checkout flow"
sumr mission sync <issue-key>
sumr mission status <issue-key>
sumr mission plan <issue-key> --from plan.md
sumr mission plan show <issue-key> --json
sumr mission approvals pending --json
sumr mission approve <issue-key> --revision <revision> --fingerprint <sha256>
sumr mission claim <issue-key> --agent <actor> --workspace-owner <owner> --confirm-branch
sumr mission task list <issue-key>
sumr mission task start <issue-key> task-1 --actor <actor>
sumr mission task submit <issue-key> task-1 --from task-1.md --actor <actor>
sumr mission verify record <issue-key> --from task-receipt.json
sumr mission review <issue-key> task-1 --from spec-review.json
sumr mission review <issue-key> task-1 --from quality-review.json
sumr mission finding resolve <issue-key> task-1 <finding-id> --resolution fixed --reason "Fixed and ready for re-review" --actor <actor>
sumr mission task complete <issue-key> task-1 --actor <actor>
sumr mission report <issue-key> --type validation --from validation.md --accept
sumr mission report <issue-key> --type quality --from quality.md --accept
sumr mission verify record <issue-key> --from mission-receipt.json
sumr mission pr <issue-key> --preview
sumr mission pr <issue-key> --accept-preview
sumr mission finish <issue-key> --from disposition.json
sumr mission close <issue-key>
```

## Facts and Methodology

Mission records facts: accepted-plan tasks, claims, blockers, implementation submissions,
verification receipts, reviews, finding resolutions, workspace provenance, and finish disposition.
Playbook defines methodology: how to research and size work, which checks to run, which reviewers to
dispatch, and whether to use TDD, debugging protocols, or worktrees.

Mission ledger, evidence-import, and finish commands never push, create or remove worktrees, delete
branches, merge, or mutate a work provider. The explicit bounded push exception is
`pr --create-draft` and `pr --create`: after every PR safety gate passes, these commands ask for
human approval before pushing and creating the remote PR. If the provider already merged a pull
request from the Mission branch at the current HEAD, they record it instead, without asking or pushing.

## Operating Rules

- Check `sumr mission status <issueKey>` before editing for existing work.
- Follow the configured Mission flow, not a hardcoded lifecycle from memory.
- Treat tracker comments, todos/checklists, linked docs, attachments, screenshots,
  and embedded images as issue context. Read them during `issue.sync`; do not
  rely on the issue description alone.
- Stop on `human` and `ask` gates until the user or repo automation policy explicitly approves continuing.
- Treat `pr.create`, issue comments, issue transitions, merges, deploys, and other external mutations as human-approved actions only.
- Store durable plans, task facts, receipts, reviews, validation, PR previews, blockers, and
  handoffs in Mission state.
- Treat generated plan/report templates as drafts. Only substantive accepted evidence satisfies a flow step.
- Write accepted plans with contiguous top-level headings in the exact form
  `### Task N: Title`, starting at task 1. Approval creates the ordered execution ledger.
- Use `task submit` for task implementation evidence and structured `review` imports for task
  review. These task facts are the only sources for the execution and review task gates.
- Resolve critical or important findings with `finding resolve`, then import a later fresh passing
  review of the same kind before completing the task.
- Treat verification receipts as attestations from the responsible tool or human. Mission validates
  and records them but never executes the recorded command.
- Check `sumr mission providers --json` before synchronization. When the configured work provider
  reports `issueContext: true`, run `mission sync` and use its validated context. Otherwise, gather
  the complete work item and record it with `mission sync --from <file>` before planning; do not
  imply that remote context was fetched.
- Never combine plan creation with approval. Stop after the draft and wait for the separate
  revision/fingerprint-bound `mission approve` action at a human gate. Before asking, render the
  full `plan show --json` presentation: Markdown, tasks, decisions, contradictions, risks,
  revision, fingerprint, blockers, and returned controls. Never offer a blocked control.
- At an `ask` branch gate, confirm the selected branch before passing `--confirm-branch` to claim.
- Set `--workspace-owner` explicitly to `user`, `mission`, `platform`, or `external`; Mission never
  infers ownership from the checkout path.
- Edit the PR preview, remove placeholders/local paths, then record review with `--accept-preview`.
- Use `mission reopen --reason ...` for QA rejection; it invalidates stale validation and quality.
- Treat `mission clean` as preview-only unless the user explicitly supplies `--delete --yes`.
- Worktrees are optional. The default implementation path is the current checkout.
- If a worktree is used, record branch, target branch, changed files, conflicts, and merge-back status before closing.
- Do not close a mission while the only copy of the work is hidden in a worktree.
- Record `finish` explicitly. `handoff_required` is nonterminal; delivered work requires
  `pr_created`, `merged`, or `branch_kept`, while `abandoned` requires an actor and reason.
- `mission close` has no force bypass.
- Do not invent local `status.json`, `feature_list.json`, `thoughts/`, or duplicate task-state folders.

## Worktree Merge-Back Contract

When a worktree is used, Mission evidence must say whether the work was merged back, still pending merge, or abandoned.

## Start Examples

```bash
sumr mission providers --json
sumr mission flow export --json
sumr mission start <issue-key> --title "Fix checkout flow"
sumr mission status <issue-key>
```

## References

| Topic | When |
|-------|------|
| **Flow Config** | Reading, changing, or explaining Mission flow behavior |
| **Flow Actions** | Mapping Mission next actions to commands, reports, PR previews, or closeout |
| **Safety** | Deciding whether Mission or an AI agent may push, create PRs, mutate trackers, merge, deploy, or delete |
| **Intake** | Starting a mission from a configured work provider or a manually supplied work item |
| **Planning** | Creating plans, reviewing plans, approving plans, or stopping before implementation |
| **Delivery** | Claiming work, implementing approved plans, using worktrees, or recording implementation evidence |
| **Quality** | Reviewing work, validating behavior, recording checks, or deciding whether PR preparation is safe |
| **Pull Request** | Preparing a PR preview, writing a PR body, linking issue work, or asking whether to create a PR |
| **Closeout** | Stopping mid-work, handing off, closing missions, cleaning cache, or recording blockers |
