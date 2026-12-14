---
user-invocable: false
disable-model-invocation: false
description: "How Kontract spec authors configure guidance, organize specs, reuse schemas, and change API or async schema files safely. Use when creating, moving, reviewing, or refactoring Kontract source specs."
metadata:
  canonical-name: "sumr-kontract:authoring"
  content-source: core
  created-by: sumr-playbook
  module: kontract
  provider: "@sumrco/cli"
  resource: kontract
name: kontract-authoring
---

# Spec Authoring

Use this folder when an agent is asked to create, move, review, or refactor
Kontract source specs. Authoring guidance is about the source of truth under the
configured `kontract.sources[].input` directory, not generated TypeScript output.
Source roots use `*.api.yml` / `*.api.yaml` for API schemas and
`*.async.yml` / `*.async.yaml` for async schemas.

Start here before proposing schema files or folder moves:

1. Read the repo's `sumr.yaml` and identify `kontract.sources[]`, targets, and
   `kontract.guidance.profile`.
2. Inspect the actual source specs under each configured input directory. If the
   repo only has API schema roots, produce API-only examples; do not introduce
   async schema files, channels, messages, or `messages/` folders unless the user
   asks for messaging contracts.
3. Use the contract design profile to align API paths, async schema channels, and
   schema folder examples with the selected styles.
4. Use the spec layout rules before creating or moving API/async roots.
5. Use contract copy guidance for public or developer-facing titles,
   summaries, descriptions, parameters, responses, schemas, and messages.
6. Use schema reuse guidance before adding new payloads, envelopes, errors,
   pagination, scalar constraints, schedules, or config objects.
7. Use scope and splitting guidance before expanding a large spec or proposing a
   folder migration.
8. Run the spec-change workflow when a spec change must be validated,
   generated, and reviewed.

## Non-negotiables

- The selected profile is guidance-only; it does not move files or change
  generation by itself.
- Moving root spec files changes generated output namespaces/import paths because
  output mirrors paths under the configured source input directory.
- Do not mix schema layout styles unless `schemaLayoutStyle: mixed` and
  each top-level folder documents the exception.
- Do not call resource-area fragments inside a product-capability folder a
  repo-wide `by-resource-area` layout.
- Do not split a simple API schema root into `paths/` fragments by default. Use a
  single focused root with local `components.schemas` first; split into fragments
  only when size, ownership, or reuse pressure justifies it.
- Keep schemas local to the owning API surface first. Promote to a
  capability-local `shared/` folder only when multiple surfaces in that
  capability reuse the same product concept; promote to `schema/shared/` only
  when multiple capabilities share the same meaning.
- Follow the Contract Copy reference: every API schema and async schema
  operation must include a concise `summary`, while `description` is used only
  when it adds information.
- Separate the three protocol scenarios: API-only, async-only, and
  API + async. When both protocols exist, keep protocol-specific layers
  separate and share only components with identical meaning, especially
  enums and scalar value objects.
- Generated files are outputs. Change specs first, validate, generate, then
  review the generated diff.

## Additional resources

- For Contract Copy: Summary and description examples, see [contract-copy.rf-summary-and-description-examples.md](examples/contract-copy.rf-summary-and-description-examples.md)

## References

| Topic | When |
|-------|------|
| **Spec Layout** | Creating or moving API spec files, adding a shared base spec, or debugging why a spec is not picked up |
| **Schema Reuse** | Adding repeated fields, response envelopes, pagination, errors, schedules, config objects, or reviewing generated diffs with duplicated DTO/model shapes |
| **Contract Copy** | Writing or reviewing operation, parameter, response, schema, channel, message, or API-info copy |
| **Configuration** | Adding a Kontract target, debugging missing generated files, or comparing generated output across repos |
| **Scope and Splitting** | Reviewing large specs or code files, deciding whether to split a product capability/API surface spec, or optimizing oversized Kontract modules |
