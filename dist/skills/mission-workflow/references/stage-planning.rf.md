# Mission Planning Stage

Create reviewable plans before implementation:

```bash
sumr mission plan <issue-key> --from plan.md
sumr mission plan show <issue-key> --json
sumr mission approve <issue-key> --revision <revision> --fingerprint <sha256>
```

Plans are drafts until accepted. Acceptance rejects placeholder or incomplete content. Run the
separate bound approval command only after the user or trusted automation has explicitly approved
the exact presented revision and fingerprint. Never ask for approval from a status summary or plan
path alone.

Before asking the user to approve, run `plan show --json` and render all of these fields in the
conversation or native approval surface:

1. Mission issue key and title.
2. Full plan Markdown, without summarizing away task detail.
3. Every structured task.
4. Every decision requiring input and contradiction.
5. Every risk.
6. Revision and immutable plan fingerprint.
7. Approval status and blockers.
8. The returned approval controls.

Do not present an approval control when `approval.eligible` is false. Unresolved product decisions
and contradictions block approval; resolve them and register a revised plan first. Clients must use
the command and argument array returned in `approvalPrompt.controls`, rather than reconstructing an
unbound approval command. Discover all draft plans in the current repository with
`sumr mission approvals pending --json`; render each complete presentation and approve selections
individually because multi-Mission writes are not group-atomic.

An implementation plan must contain one or more top-level headings outside code fences and block
quotes in this exact form:

```markdown
### Task 1: First deliverable

### Task 2: Second deliverable
```

Numbers start at 1 and stay unique, contiguous, and ordered. Approval hashes the accepted plan and
creates `task-1` through `task-N`; replacing the plan clears the earlier ledger and task evidence.

Plans record unresolved review material as list items under explicit headings:

```markdown
## Decisions Requiring Input

- Which compatibility behavior should be retained?

## Contradictions

- The acceptance criterion conflicts with a later comment.

## Risks

- Existing automation may require migration.
```

Use `None.` when a section has no entries. Checked decision items are treated as resolved.

Planning-only flows stop after plan creation and do not claim work, create worktrees, edit code, or open PRs.
