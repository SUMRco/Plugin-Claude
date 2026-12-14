---
user-invocable: false
disable-model-invocation: false
description: "How to use the Kontract module in the SUMR CLI to review, validate, and generate API and microservice contracts from API and async schemas. Use when adding, changing, reviewing, validating, or generating API contracts, validation schemas, DTOs, SDK models, message subjects, or microservice message contracts."
metadata:
  canonical-name: "sumr-kontract:usage"
  content-source: core
  created-by: sumr-playbook
  module: kontract
  provider: "@sumrco/cli"
  resource: kontract
name: kontract-usage
---

# Kontract Usage

Kontract generates the artifacts that keep APIs honest: validation schemas,
SDKs, docs inputs, runtime evidence, and message contracts from API and async
schemas.

## When to Use

- Adding or editing an API schema (`*.api.yml`) or async schema (`*.async.yml`).
- Adding product-capability/API-surface schema modules with local `shared/`
  folders only when concepts are reused.
- Reviewing newly written or updated `*.api.yml` or `*.async.yml` files against
  Kontract best practices before validation or generation.
- Refactoring duplicated schema fields into shared `$ref` components or
  `kontract.sets` map fragments.
- Regenerating contracts after a spec change.
- Validating specs before committing or in CI.
- Wiring generated contracts into a service or client.
- Wiring the public Kontract ESLint plugin into a NestJS consumer.

## Commands

```bash
sumr kontract init        # activate Kontract AI guidance for this repo
sumr kontract config      # show or update guidance profile settings
sumr kontract validate    # validate configured schema sources
sumr kontract generate    # generate configured contract artifacts
```

Activation also keeps local VS Code Material Icon associations in sync for
Kontract API and async YAML source files.

For the full current option list, run the CLI help instead of duplicating flags
across resources:

```bash
sumr kontract help
sumr kontract <command> --help
```

Common workflows:

```bash
# Review guidance profile settings.
sumr kontract config

# Generate one selected service/schema.
sumr kontract generate --source api --target backend --specific recipes

# Clean and regenerate selected outputs.
sumr kontract generate --source api --target backend --clean
```

## The Model

Choose the protocol scenario first:

- API-only: HTTP roots and API schema components.
- async-only: messaging roots, channels, messages, and payload schemas.
- API + async: separate roots and protocol layers, with shared neutral
  components only when meanings match, especially enums and scalar value objects.
- Keep schemas local to the owning surface first. Promote to capability
  `shared/` only after multiple surfaces reuse the same concept; promote to
  `schema/shared/` only after multiple capabilities need it.

```text
schema/
  recipes.api.yml        →  contracts/recipes/http/
  recipes.async.yml       →  contracts/recipes/async/ (asyncapi-models)
                           →  contracts/recipes/nats/  (asyncapi-nats)
  orders/
    main.api.yml          →  contracts/orders/http/
    public.api.yml        →  contracts/orders/http/
    lifecycle.api.yml     →  contracts/orders/http/
    shared/
      enums.yml              →  reused by multiple orders surfaces
      components.yml         →  reused by multiple orders surfaces
  shared/
    errors.yml               →  reused by multiple capabilities
```

One schema source → many generated, always-consistent artifacts. Generated files
are outputs: never hand-edit them — change the spec and regenerate.

## Configuration

Kontract is configured from the repo's `sumr.yaml` under `kontract.sources`.
Optional guidance under `kontract.guidance.profile` selects documentation and AI
examples only; it does not change validation or generation. Each source points
at an input directory and one or more targets:

```yaml
kontract:
  guidance:
    profile:
      apiStyle: pragmatic-rest
      asyncStyle: command-event
      schemaLayoutStyle: by-product-capability
  sources:
    - name: api
      input: schema
      targets:
        - name: service-contracts
          output: backend/src/shared/models
          generator:
            type: typescript-nestjs
            zod: true
            dto: both
            swagger: true
            operationContract: true
            foundation: true
            controllers: true
            errors: true
            mappers: true
            tests: true
            bruno: true
            framework: fastify
        - name: frontend
          output: frontend/src/shared/api
          generator:
            type: typescript-fetch
            zod: true
        - name: frontend-query
          output: frontend/src/shared/query-api
          generator:
            type: react-query-hooks
            zod: true
        - name: realtime-contracts
          output: frontend/src/shared/realtime
          generator:
            type: asyncapi-models
```

For server-contract targets:

- `zod: true` emits framework-neutral runtime validation schemas and inferred
  types under `http/zod/`.
- `dto: zod`, `dto: class-validator`, or `dto: both` selects the NestJS DTO
  constructors emitted for the target. `dto: none` disables DTO constructors.
- `swagger: true` emits per-service `http/swagger.ts` operation metadata and one
  shared `shared/http/decorators/api-doc.ts` helper.
- `sdk: true` emits a fetch-based `http/sdk/` client that reuses the same
  `http/models/` and `http/enums/` generated for the target.
- `operationContract: true` emits an exact operation-owned descriptor including
  method/path, statuses, request/handler/wire schemas, parameters, errors,
  transport, security, content types, and provenance.
- `foundation: true` emits the DI-preserving request/response/error/security
  boundary and shared `configureApp()` used by production and tests.
- `controllers: true` emits thin transport adapters and an application-owned
  port seam. Generated adapters never contain business logic.
- `framework: express` (the default) or `framework: fastify` selects the
  generated HTTP adapter. Multipart operations are activated by the OpenAPI
  `multipart/form-data` request itself; no separate multipart flag exists.
- `errors`, `mappers`, `tests`, and `bruno` opt into the corresponding error,
  structural-projection, contract-test, and request-coverage artifacts.
- Deprecated Boolean `dtos` and Boolean `dto` values remain accepted for
  existing projects and normalize to the equivalent explicit `dto` mode.
  Prefer `dto: none`, `zod`, `class-validator`, or `both` in new config.
- Framework-neutral model interfaces are emitted under `http/models/`.

For TypeScript client/model targets:

- `zod: true` is opt-in for Fetch, Axios, Angular, models-only, NestJS, and
  React Query output.
- Runtime-validated SDKs emit directional component schemas, a
  framework-neutral operation registry, fixture validators, and typed
  HTTP/transport/abort/contract failures.
- `react-query-hooks` emits the validated Fetch client plus deterministic
  query keys, options factories, and configurable direct hooks. TanStack is a
  dependency of the generated consumer, not Kontract core.
- Direct client methods remain usable without React Query.

For asynchronous targets:

- `asyncapi-models` emits transport-neutral Zod v4 schemas, TypeScript message
  types, channel-address event constants, channel-message constants,
  application-relative `send`/`receive` payload maps, a discriminated event
  union, runtime parsers/failures, and fixture validators.
- Socket.IO/WebSocket/custom adapters consume that registry; Kontract does not
  generate or depend on those transports for this target.
- `asyncapi-nats` adds NATS-specific subjects and client/server adapters.

If a consuming repo is missing API metadata output, first confirm the target has
`swagger: true`, and that the installed `SUMR Kontract module` version contains
the metadata helper.

## Generator Catalog

| Category | Generator | Outputs |
|---|---|---|
| Server contracts | `typescript-nestjs` | Runtime validation contracts, DTOs, models, API metadata, optional SDK. |
| Messaging contracts | `asyncapi-models` | Transport-neutral message schemas/types, event registry, direction maps, parsers, and fixtures. |
| Messaging | `asyncapi-nats` | Message subjects, message schemas, client/server interfaces. |
| Client/SDK | `typescript-fetch` / `typescript-axios` / `typescript-angular` | Standalone TypeScript clients with bundled models. |
| Model | `typescript-models` | Framework-model-only output. |
| Framework adapter/SDK | `react-query-hooks` | Validated Fetch SDK plus TanStack keys/options and optional hooks. |

Roadmap and future generator ideas live in `docs/internal/generator-roadmap.md`; exported AI resources describe current supported behavior only.

## Core Rules

- Validate before you generate: `sumr kontract validate` then `sumr kontract generate`.
- Kontract's async validate/bundle path uses its pinned parser and bundler
  libraries in-process. Do not install or invoke a separate AsyncAPI CLI.
- Export portable AsyncAPI with `sumr kontract bundle --input <file> --output <file>`.
  No generator configuration is required. The command expands `$sets`, normalizes
  `async:`, bundles local references, and omits generation-cache origins. Remote
  references and source/dependency overwrites are rejected. An invalid export
  leaves an existing output unchanged; `--quiet` suppresses success output.
- Repeated message IDs must describe equivalent payloads. Parser-generated
  anonymous identities alone do not create a conflict; authored schema metadata
  and payload differences still do. Ambiguous or circular comparisons fail with
  an error instead of silently selecting a payload.
- Treat everything under the generated `contracts/` output as read-only.
- Keep specs the single source of truth; do not hand-write Zod/DTOs that Kontract owns.
- After writing or updating any `*.api.yml`, `*.api.yaml`, `*.async.yml`, or
  `*.async.yaml` file, review the schema for duplicated concepts before
  generation.
- Follow the Contract Copy reference for API and async schema text. Every
  operation must have a concise `summary`; keep `description` only when it adds
  information, and route public or developer-facing copy through the
  repository's copywriter role before generation. When that role is
  unavailable, apply Contract Copy and the repository's general microcopy
  guidance directly.
- Design specs for reuse: shared parameters, scalar constraints, error responses,
  response envelope fragments, pagination metadata, repeated nested value
  objects, and common config objects belong in shared components referenced
  with `$ref`.
- Read `kontract.guidance.profile` before writing examples. Align path,
  channel, component, and folder samples to the selected API, async, and schema
  layout styles.
- Inspect the actual source protocols before writing examples. For an
  API-only repo, do not invent async schema roots, channel examples, or
  `messages/` folders.
- For an async-only repo, do not invent API schema roots, `paths/` folders, or
  HTTP component examples.
- When API schema and async schema both exist, keep protocol-specific layers separate
  and share only schemas with identical meaning, especially enums,
  scalar value objects, IDs, and slugs.
- Keep simple API schema specs simple: use a focused root file with local
  `components.schemas` first, and split into `paths/` fragments only when size,
  ownership, or reuse pressure justifies it.
- Start from the contract authoring overview before proposing schema files,
  folder moves, or profile-specific examples.
- Use compact YAML readability rules for editor navigation: section comments are
  visual landmarks only, naming follows product meaning, and large files should
  split by product capability or API surface before comments become a table of
  contents.
- See the authoring design-profile overview and axis references before choosing
  or explaining HTTP, async schema, and schema layout examples.
- See the authoring spec layout and generated output references for the exact
  source and output file shapes.
- See the authoring scope and splitting reference when a spec or Kontract source
  file crosses the review thresholds, mixes product areas, or needs
  capability/surface structure.
- See the authoring schema reuse reference before adding repeated fields or
  reviewing a generated diff with many near-identical DTO/model files.
- See the API schema generation standards reference before changing query params,
  inline schemas, SDK serialization, or strict TypeScript compatibility rules.
- See the API schema SDK generator research reference before changing SDK runtime
  shape, target defaults, or model imports.
- See the NestJS operation contract ESLint reference before enabling
  `operationContract` controller enforcement.
- Use scoped flags (`--source`, `--target`, `--specific`) before `--clean` in a
  large consumer repo.
- Warm generation is manifest-driven. Kontract stores per-service manifests in
  `.sumr-cache/kontract`, skips only when source/config/generator/output hashes
  match, and regenerates if generated files were manually changed or deleted.
- For large repos, use normal generation first; use `--clean` only when you need
  to intentionally clear selected generated outputs and Kontract cache state.

## References

| Topic | When |
|-------|------|
| **Generated Output** | Importing generated contracts, reviewing a generation diff, or wiring NATS/HTTP clients into a service |
| **NestJS ESLint** | Enabling the Kontract ESLint plugin in a NestJS app, configuring the operation contract rule, or debugging controller drift reports |
| **Performance** | Debugging slow `sumr kontract generate`, deciding whether to use `--clean`, or estimating large schema runs |
| **API Generation Standards** | Reviewing Kontract schema modules or generator changes for API output quality, SDK behavior, query parameters, inline schemas, or strict TypeScript compatibility |
| **API schema SDK Generator Research** | Designing or reviewing Kontract SDK output, runtime helpers, config options, or model imports |
