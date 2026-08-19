# Mission Flow Actions

Known action IDs:

```text
issue.sync
context.research
plan.create
plan.approve
branch.check
work.claim
tasks.execute
tasks.review
validation.report
quality.gate
pr.prepare
pr.create
mission.close
```

`issue.sync` is not only identifier normalization. For tracker-backed work it
requires reading the work item title, description/body, acceptance criteria,
todos/checklists, linked docs, comments/discussion, and attachments or embedded
images/screenshots. Comments are part of the source of truth because they often
contain decisions, updated errors, blockers, and scope changes.

Before `issue.sync`, run `sumr mission providers --json` and inspect the configured work provider.
When it reports `issueContext: true`, use its validated remote context. Otherwise, record manually
gathered context with `mission sync <issue-key> --from <file>`; the action stays pending until that
explicit confirmation exists. Treat comments, attachments, workflow state, and project context as
independent capabilities and record any unavailable source as a context gap.

Plan and mission-level report files begin as drafts. Only substantive accepted evidence completes
`plan.approve`, validation, or quality actions. Record mission-level report evidence with
`--from <file> --accept`; do not accept generated placeholder templates.

`plan.approve` initializes ordered task records from exact, contiguous `### Task N: Title`
headings. `tasks.execute` completes only after every task has a submitted implementation.
`tasks.review` completes only after every task passes spec review, quality review, verification,
and blocking-finding gates and is marked done. Use `task`, `verify`, `review`, and `finding`
commands for these facts.

Only a `Clean` accepted quality decision completes `quality.gate`. `Needs Attention` and `Blocked`
remain truthful evidence but do not permit progression to remote PR creation.

`branch.check` must confirm the implementation branch before claim or PR work. Use any stored Mission branch or claim branch as the default branch. If the current checkout differs, switch to the stored branch or ask before intentionally reclaiming the Mission. Check local and remote branches and open PRs for the issue key when those tools are available.

Do not skip directly to implementation when `plan.approve` is pending. A remote PR requires every
accepted evidence item enabled by the flow; preview remains local and safe.

For every non-abandoned close, `mission.close` requires accepted `Clean` quality regardless of flow
configuration, plus whole-mission validation. It also requires exact-HEAD Mission verification
and a terminal `finish` disposition. Disabling or omitting `quality.gate` does not weaken this
invariant. There is no force bypass.

Use `sumr mission next` as the source of truth for the next action.
