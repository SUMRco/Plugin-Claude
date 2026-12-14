---
user-invocable: false
disable-model-invocation: false
description: "How Kontract profile values guide HTTP, async schema, and schema directory examples without changing generation. Use when configuring or reviewing guidance profiles and schema layout examples."
metadata:
  canonical-name: "sumr-kontract:design-profile"
  content-source: core
  created-by: sumr-playbook
  module: kontract
  provider: "@sumrco/cli"
  resource: kontract
name: kontract-design-profile
---

# Contract Design Profile

`sumr kontract init` writes a guidance-only profile to `sumr.yaml`.
`sumr kontract config` shows or updates it later without hand-editing YAML:

```yaml
kontract:
  guidance:
    profile:
      apiStyle: pragmatic-rest
      asyncStyle: command-event
      schemaLayoutStyle: by-product-capability
```

The profile guides docs and AI examples. It does not change generator output,
API schema validation, async schema validation, or application architecture.

```bash
sumr kontract config
sumr kontract config --api-style rpc-action --async-style cloud-events
```

## Profile axes

| Config key | Reader-facing meaning | Axis reference |
|---|---|---|
| `apiStyle` | API path and component example style. | `api-styles.rf.md` |
| `asyncStyle` | async schema channel/address and message example style. | `async-styles.rf.md` |
| `schemaLayoutStyle` | Schema layout style for schema file and folder examples. | `schema-layout-styles.rf.md` |

Read the axis-specific references before writing examples. Do not infer file
moves from the profile alone: the profile is guidance-only.

## CLI and YAML names

Use `schemaLayoutStyle` in `sumr.yaml` and `--schema-layout-style` in the CLI.
Do not use organization wording for this axis.

## Safe interpretation

- HTTP examples must follow `apiStyle`.
- async schema examples must follow `asyncStyle`, but only when the repo has
  async schema sources/targets or the user asks for messaging contracts.
- Schema file/folder examples must follow `schemaLayoutStyle`, described as the
  schema layout style.
- If the repo is API-only, keep examples API-only; do not add
  `*.async.yml`, channels, messages, or `messages/` folders only because the
  profile has an `asyncStyle` default.
- If the repo is async-only, keep examples async-only; do not add
  `*.api.yml`, paths, parameters, or HTTP responses only because the profile
  has an `apiStyle` default.
- If the repo has both protocols, keep API schema and async schema roots and
  protocol-specific folders separate. Share only components with
  identical meaning, especially enums and scalar value objects.
- If an agent recommends moving root specs, it must call out that generated
  output namespaces/import paths can change because Kontract mirrors root spec
  paths under the configured source input directory.

## References

| Topic | When |
|-------|------|
| **HTTP Styles** | Choosing or explaining `kontract.guidance.profile.apiStyle`, HTTP paths, API schema components, or action-oriented endpoints |
| **async schema Styles** | Choosing or explaining `kontract.guidance.profile.asyncStyle`, messaging channels, async schema addresses, or message names |
| **Schema Layout Styles** | Choosing or explaining `kontract.guidance.profile.schemaLayoutStyle`, schema folder layout, root spec locations, or generated namespace impact |
