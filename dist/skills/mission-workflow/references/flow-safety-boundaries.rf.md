# Mission Safety Boundaries

Mission may prepare state and previews automatically. It must not perform external writes without explicit approval.

External writes include:

- pushing branches
- creating, updating, approving, merging, or closing PRs/MRs
- commenting on issues
- moving tracker/project status
- assigning, labeling, or closing work items
- dispatching CI/deployments

Default to preview-only. Use `sumr mission pr <key> --preview` before `--create-draft` or `--create`.

PR mode `preview` forbids remote creation. Remote creation also requires a reviewed placeholder-free
preview accepted with `--accept-preview`, an unchanged preview hash, accepted required evidence, a
`Clean` quality gate when configured, and the recorded Mission branch.

Cleanup is preview-only by default. Delete closed cache only with both `--delete` and `--yes`; never
delete an open Mission.
