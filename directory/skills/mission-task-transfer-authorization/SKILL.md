---
user-invocable: false
disable-model-invocation: false
description: "Trusted identity, repository permission, and fail-closed authorization for task-owner handoffs."
metadata:
  canonical-name: "sumr-mission:task-transfer-authorization"
  content-source: core
  created-by: sumr-playbook
  module: mission
  provider: "@sumrco/cli"
  resource: mission
name: mission-task-transfer-authorization
---

# Mission Task Transfer Authorization

The authenticated GitHub identity must have `admin` or `maintain` permission on the repository the
Mission works in: the `owner/name` named by the checkout's `origin` remote on `github.com`. Mission
checks that permission using `gh` at preview and again during apply, against that host and
repository. A checkout without a `github.com` origin remote fails closed: there is no repository to
check permission on. Missing authentication, unavailable permission lookups or insufficient
permission also fail closed without changing ownership.
A task actor label is attribution, not authorization.

The preview shows the repository permission was checked on, and that repository is part of the
preview fingerprint, so an apply from a checkout whose origin changed since the preview is refused.

Authorization does not bypass the transfer's task-state, accepted-plan, repository/workspace,
branch/HEAD, evidence, or revision/fingerprint checks. Changed preview inputs require a fresh
preview and approval. Transfer preserves historical evidence; it grants no verification, review,
merge approval, or release permission.
