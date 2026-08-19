# Mission Closeout Stage

Use blockers and handoffs instead of ambiguous partial state:

```bash
sumr mission block <issue-key> --reason "Waiting for API contract approval"
sumr mission report <issue-key> --type handoff --from handoff.md --accept
sumr mission verify record <issue-key> --from mission-receipt.json
sumr mission finish <issue-key> --from disposition.json
sumr mission close <issue-key>
sumr mission clean
sumr mission clean --older-than 30 --delete --yes
```

Close delivered work only after every accepted-plan task is done with current gates, substantive
validation is accepted, quality is accepted as `Clean`, exact-HEAD Mission verification passes, and
a terminal finish disposition is recorded. Abandonment is the explicit exception; handoff remains
nonterminal. `pr_created`, `merged`, and `branch_kept` are delivered terminal dispositions.
`abandoned` is terminal only with an actor and reason. Recording any disposition is local evidence;
it does not create a PR, merge, push, change branches, or remove a workspace. Close has no force
bypass.
Cleanup previews eligible closed missions by default and deletes only with `--delete --yes`.
