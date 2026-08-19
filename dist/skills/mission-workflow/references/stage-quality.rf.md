# Mission Quality Stage

Review and validation are evidence, not confidence. Import task evidence before whole-mission
validation:

```bash
sumr mission verify record <issue-key> --from task-receipt.json
sumr mission review <issue-key> task-1 --from spec-review.json
sumr mission review <issue-key> task-1 --from quality-review.json
sumr mission finding resolve <issue-key> task-1 <finding-id> --resolution fixed --reason "Fixed and ready for re-review" --actor <actor>
sumr mission task complete <issue-key> task-1 --actor <actor>
sumr mission report <issue-key> --type validation --from validation.md --accept
sumr mission report <issue-key> --type quality --from quality.md --accept
sumr mission verify record <issue-key> --from mission-receipt.json
```

Mission imports structured receipts; it does not execute their recorded commands or retain raw
command output. Task receipts may remain fresh when their implementation SHA is an ancestor of the
integrated current HEAD. Whole-mission receipts must match the current HEAD exactly.

A task needs current passing spec and quality reviews, a current passing task receipt, and no open
critical or important finding before completion. Resolving a blocking finding appends history but
does not pass the gate: import a later fresh passing review of the same kind to confirm it.

Validation should compare implementation against the issue, the approved plan, implementation evidence, and review findings.

Verify each acceptance criterion by its type. VALUE criteria are asserted on the value; DISPLAY and COPY criteria are asserted by confirming the required element (a line, label, field, state, region, or wording) is present on that exact surface. A presentation or consistency issue is resolved when the surface matches the expected layout, not when the underlying value is correct — a correct value with a missing element is a failing criterion. A surface passes only when all of its criteria pass.

Do not present work as PR-ready with failing or skipped high-risk checks unless the blocker and risk are explicit.
Accepted evidence is ordered: task submission before task review, all tasks before validation, and
validation before quality.
A quality report records one explicit decision: `Clean`, `Needs Attention`, or `Blocked`. The report
may be accepted as truthful evidence in any of those states, but only `Clean` passes the flow gate or
permits remote PR creation.
