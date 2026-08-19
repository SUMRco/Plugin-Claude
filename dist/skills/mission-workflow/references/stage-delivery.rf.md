# Mission Delivery Stage

Before editing:

```bash
sumr mission status <issue-key>
sumr mission claim <issue-key> --agent <actor> --workspace-owner <owner> --confirm-branch
```

`sumr mission status` is the branch authority for an existing Mission. If it already records a Mission branch or claim branch, switch to that branch before editing or explicitly ask whether to reclaim the Mission on a different branch. Do not create a second issue branch silently. If the recorded branch contains unrelated work, stop and propose cleanup, splitting, or intentional reclaiming before implementation.

Pass `--confirm-branch` only after the configured `ask` or `human` branch gate is explicitly resolved.
Set `--workspace-owner` explicitly to `user`, `mission`, `platform`, or `external`; a path or Git
worktree shape never proves ownership.

Use the current checkout by default for small single-agent work. Ask before creating a worktree for parallel, risky, or long-running work.

Work through the accepted-plan ledger one task at a time:

```bash
sumr mission task list <issue-key>
sumr mission task start <issue-key> task-1 --actor <actor>
sumr mission task submit <issue-key> task-1 --from task-1.md --actor <actor>
```

Only one task may be active. `task block` records a classified reason and `task unblock` resumes the
recorded phase. Submission requires the recorded workspace, clean Git state, current full SHA, and
a bounded implementation artifact; it moves the task to review. Task completion happens only after
the review and verification gates described in the quality stage.

If a worktree was used, record path, branch, target branch, changed files, conflicts, and merge-back
status. Workspace provenance is protective evidence, not permission for Mission to switch branches,
delete files, remove a worktree, merge, or push.

## Worktree Merge-Back Contract

- Worktrees are optional. The default implementation path is the current checkout.
- Use a worktree only when parallel work or branch isolation is worth the merge overhead.
- Before marking delivery complete, confirm the worktree changes are merged or intentionally abandoned.
- Do not close a mission while the only copy of the work is hidden in a worktree.
