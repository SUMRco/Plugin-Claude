# Mission Pull Request Stage

Prepare PR content safely:

```bash
sumr mission pr <issue-key> --preview
# Edit the generated preview, then:
sumr mission pr <issue-key> --accept-preview
```

PR body structure:

```md
## Summary
- Product/user-facing change.
- Main implementation/system change.
- Why this resolves the issue.
- Scope note for any changes that are required but not obviously part of the issue.

## Verification
- Commands run and result.
- Manual/UI checks when relevant.
- Skipped checks with reason.

## Mission Evidence
- Plan recorded/approved status.
- Implementation, review, validation, and quality evidence recorded status.
- Issue or tracker reference.

## Risk
- Known gaps.
- Rollback notes.
```

Do not paste machine-local paths, screenshots under `/private/tmp`, `.sumr-cache` artifact paths,
home-directory paths, raw commit logs, or raw diff stats into the public PR body. Mission can keep
those details internally; the PR should summarize portable evidence and reviewer-relevant outcomes.

If dependency, audit, payment, tooling, or cleanup changes appear while solving a specific issue,
separate them as required support work, follow-up work, or a different PR. Do not make unrelated
changes look like part of the issue fix.

Only create draft or ready PRs after the placeholder-free preview is accepted, all configured
evidence gates pass, and the external write receives explicit approval.
