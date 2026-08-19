# Kontract Configuration

Kontract reads repo-local configuration from `sumr.yaml`. A guidance profile
controls docs and AI examples only. A source points at a schema directory; each
target chooses an output directory and generator.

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
        - name: backend
          output: backend/src/shared/models
          generator:
            type: typescript-nestjs
            zod: true
            dto: both
            sdk: true
        - name: frontend
          output: frontend/src/shared/api
          generator:
            type: typescript-fetch
            zod: true
            schemaMode: normalize
            modelPropertyNaming: original
            paramNaming: original
            stringEnums: true
        - name: frontend-query
          output: frontend/src/shared/query-api
          generator:
            type: react-query-hooks
            zod: true
            suspense: true
        - name: realtime-contracts
          output: frontend/src/shared/realtime
          generator:
            type: asyncapi-models
```

## Guidance profile

| Field | Meaning |
|---|---|
| `guidance.profile.apiStyle` | API style used in examples: `pragmatic-rest`, `resource-oriented`, `json-api`, `odata`, `rpc-action`, `graphql-http`, `hypermedia-rest`, `webhook-callback`, or `mixed`. |
| `guidance.profile.asyncStyle` | async style used in examples: `command-event`, `event-driven`, `request-reply`, `cloud-events`, or `mixed`. |
| `guidance.profile.schemaLayoutStyle` | Schema layout style used in examples: `by-product-capability`, `by-api-surface`, `by-service-owner`, `by-resource-area`, `by-workflow`, `by-message-family`, or `mixed`. |

`rpc-action` is an HTTP example style for action-oriented endpoints and real
RPC surfaces when they exist. Do not infer that the application implements a
generic RPC framework only because a path contains verbs such as `confirm`,
`process`, or `check-conflicts`.

For schema layout examples, use the canonical layout trees in
`design-profile/schema-layout-styles.rf.md`. In particular, do not confuse
resource-area fragments inside a product-capability folder with a repo-wide
`by-resource-area` layout. Moving schema root files changes generated output
namespaces/import paths; ask whether the user wants a guidance-only profile
change or an actual schema migration.
Choose the protocol scenario before writing examples: API-only,
async-only, or API + async with shared components such as
enums and scalar value objects.

Use `sumr kontract init` to set the profile during activation. Use
`sumr kontract config` to show or update the current profile. For the current
flag list and supported interactive choices, run `sumr kontract init --help` or
`sumr kontract config --help`. Existing profile values stay unchanged unless a
flag or interactive choice updates them.

Activation also keeps local VS Code Material Icon associations in sync for
`*.api.yml`, `*.api.yaml`, `*.async.yml`, and `*.async.yaml`.

## Sources

| Field | Meaning |
|---|---|
| `name` | Stable source name used by `--source`. |
| `input` | Directory scanned recursively for `*.api.yml`, `*.api.yaml`, `*.async.yml`, and `*.async.yaml`. |
| `targets` | One or more generated outputs. |

Use `--source <name>` to scope validation or generation to one source.

## Targets

| Field | Meaning |
|---|---|
| `name` | Stable target name used by `--target`. |
| `output` | Root directory for generated output. Treat this folder as generated/read-only. |
| `generator.type` | Generator family. |

Use `--target <name>` to scope generation to one target.

## Generator types

| Category | Type | Outputs |
|---|---|---|
| Server/framework | `typescript-nestjs` | Zod DTOs, class-validator DTOs, models, Swagger metadata, generated `ApiDoc` decorators. |
| Messaging contracts | `asyncapi-models` | Transport-neutral message types/Zod schemas, event/message registries, send/receive maps, parsers, and fixture validators. |
| Messaging | `asyncapi-nats` | NATS subjects, message schemas, server interfaces, and clients. |
| Client/SDK | `typescript-fetch` | TypeScript fetch SDK. |
| Client/SDK | `typescript-axios` | TypeScript axios SDK. |
| Client/SDK | `typescript-angular` | Angular SDK. |
| Model | `typescript-models` | Framework-model-only output. |
| Framework adapter/SDK | `react-query-hooks` | Validated Fetch SDK, deterministic TanStack Query keys/options, and optional direct hooks. |

Kontract is structured for more generator targets over time: runtime evidence,
docs-ready API schema artifacts, packaged API contracts, SDKs, mocks, contract
tests, and breaking-change reports.

## `asyncapi-models`

Use `asyncapi-models` when browser, mobile, worker, Socket.IO, WebSocket, or
another adapter needs AsyncAPI payload contracts without a generated transport:

```yaml
generator:
  type: asyncapi-models
```

Each service emits `async/messages.ts`, `async/registry.ts`,
`async/fixtures.ts`, `async/enums/`, and a curated `async/index.ts`. Channel
addresses become runtime event names. Channel message IDs become message
registry names. AsyncAPI operation actions remain application-relative
`send`/`receive`; Kontract does not guess which side is a browser or server.

The generated consumer package requires Zod with the `zod/v4` entry point. It
does not require Socket.IO, NATS, NestJS, RxJS, React, or TanStack Query.
`parseMessage(eventName, unknown)` validates inbound values and throws the
generated unknown-event or message-contract-validation error. Runtime string
event names are accepted and validated. On duplex event addresses,
`parseSendMessage()` and `parseReceiveMessage()` enforce the operation-specific
message subsets. Channel-based replies are supported; dynamic reply addresses
fail explicitly because they cannot become a stable event-registry key.
Fixture helpers reuse the same registries.

Use `asyncapi-nats` when the consumer also needs the NATS subject,
request/reply, client, and server adapter artifacts. `prefix` is NATS-specific
and is rejected on `asyncapi-models`.

## `typescript-nestjs` options

| Option | Output |
|---|---|
| `zod: true` | Emits framework-neutral Zod schemas and inferred types under `http/zod/*.contract.ts`. On NestJS targets, use `dto: zod` or `dto: both` when `createZodDto()` constructors are also required. |
| `dto: none` / `zod` / `class-validator` / `both` | Selects the NestJS DTO technology explicitly. `zod` emits Zod schemas plus `createZodDto()` constructors, `class-validator` emits `http/dto/*.dto.ts`, `both` emits both DTO flavors, and `none` emits no DTO constructors. |
| `swagger: true` | Emits per-service `http/swagger.ts` operation metadata and one shared `shared/http/decorators/api-doc.ts` helper for NestJS controllers. |
| `operationContract: true` | Emits one exact, machine-readable `http/operations.ts` descriptor and typed `Operation` decorator per API operation. For JSON routes the one decorator installs native nestjs-zod response metadata and preserves the exact handler-return constraint; non-JSON transports remain serializer-free. An explicit non-`none` `dto` mode supplies the authoritative response DTOs required by the runtime binding. |
| `foundation: true` | Emits one target-wide `shared/http/foundation.ts` with the DI-preserving global pipe, canonical filter, interceptors, guard, and `configureApp()`. Per-service `http/foundation.ts` retains source-specific Swagger configuration/cleanup. Generated test applications use the shared boundary. Requires `operationContract: true`. |
| `controllers: true` | Emits regeneration-safe `http/controllers.ts`, `http/ports.ts`, and `http/feature.module.ts` adapters. Controllers contain transport wiring only and delegate to the application-owned `HttpPort`. When callbacks exist, it also emits `http/callbacks.ts`; endpoint selection is explicit and signing/retry policy remains application-owned. Requires `foundation: true`. |
| `errors: true` | Emits typed `http/errors.ts` exceptions for documented non-success JSON responses. Requires `foundation: true`. |
| `mappers: true` | Emits explicit 1:1 `http/mappers.ts` projections. Generated mappers do not infer semantic transformations. Requires `operationContract: true`. |
| `tests: true` | Emits `http/testing.ts`, an operation manifest, example validation, OpenAPI parity helpers, and production-parity TestingModule creation. Requires `controllers: true` and `foundation: true`. |
| `bruno: true` | Emits `bruno/` requests and a coverage manifest keyed by the exact operation identity. Requires `operationContract: true`. |
| `framework: express` / `fastify` | Selects the generated NestJS HTTP adapter profile. Express is the default. Both profiles support bounded single-file, multi-file, named-file, and mixed-field multipart operations; Fastify uses a buffered `@fastify/multipart` interceptor rather than Nest's Multer interceptors. |
| `versioning` / `defaultVersion` | Enables explicit Nest versioning (`uri`, `header`, or `media-type`) and optionally supplies a default version. The effective operation version is emitted into the operation descriptor and lint metadata, so URI route checks understand a target-wide default without requiring redundant `@Version()` decorators and still validate explicit operation overrides. Kontract never derives an API version from `info.version`. |
| `envelope` | Declares a schema-owned success-envelope projection shared by the NestJS response codec and, when `sdk: true`, its validated nested SDK. `dataKey` is required; `metaKey`, literal `staticFields`, and request-derived `contextFields.path` / `contextFields.timestamp` are optional. Server context fields require `foundation: true`. |
| `errorEnvelope` | Declares how the canonical filter renders documented error schemas. It supports flat or nested bodies, literal outer fields, status/message/type/code/details keys, path/timestamp fields, redacted internal values, and validation values. `detailsMode` is `issues-object` (default) or `raw`. Requires `errors: true`. |
| `envelopeDataKey` | Deprecated compatibility spelling for `envelope.dataKey`. It cannot be combined with `envelope`. |
| `sdk: true` | Emits a fetch-based `http/sdk/` client that reuses the target's `http/models/` and `http/enums/` types. With `envelope`, the nested SDK also requires Zod schemas so it validates the wire response before decoding the bare payload. |
| `runtime: true` | Emits one shared `shared/contract-runtime.ts` helper (`toContract`) that feeds contract-shaped values into generated Zod schemas. It preserves `null`, omits only `undefined`, and never guesses date, time, or timezone conversion. |

`dto` with an explicit technology mode is the canonical spelling. Deprecated
Boolean `dtos` and Boolean `dto` inputs remain accepted for existing projects
and are normalized before generation:

| Legacy input | With `zod: true` | With `zod: false` or omitted |
|---|---|---|
| `dtos: true` or `dto: true` | `dto: both` | `dto: class-validator` |
| `dtos: false` or `dto: false` | `dto: zod` | `dto: none` |

Do not combine a string `dto` mode with `dtos`. Conflicting legacy values fail
with a migration diagnostic. New and rewritten configuration must use the
explicit `dto` modes.

Framework-interfaces under `http/models/` and enums under `http/enums/`
are emitted for API schema object schemas regardless of the Zod/DTO flavor.

Use `sdk: true` on a NestJS target when a backend service should call another
generated HTTP API. Use a standalone `typescript-fetch`, `typescript-axios`, or
`typescript-angular` target when a frontend/admin app should own its SDK output
separately.

Use `runtime: true` when services hand entities or domain objects to generated
schemas. It emits one generic `toContract` helper in `shared/contract-runtime.ts`,
not per-schema code, and is independent of the Zod/DTO flavors. The flag is set on
the NestJS target; NATS consumers on the same output root import the same helper
from `shared/`.

The adoption ring is opt-in. A complete HTTP/NestJS boundary can be enabled with:

```yaml
generator:
  type: typescript-nestjs
  zod: true
  dto: both
  operationContract: true
  foundation: true
  controllers: true
  errors: true
  mappers: true
  tests: true
  bruno: true
  framework: fastify # or express
  envelope:
    dataKey: data
    metaKey: meta
    staticFields:
      success: true
    contextFields:
      timestamp: timestamp
      path: path
  errorEnvelope:
    bodyKey: error
    statusCodeKey: statusCode
    messageKey: message
    typeKey: error
    codeKey: code
    detailsKey: errors
    detailsMode: raw
    timestampKey: timestamp
    pathKey: path
    staticFields:
      success: false
```

The default generated error policy is flat. A documented nested or otherwise
custom error response must configure the complete `errorEnvelope` projection;
for the example above, `bodyKey: error` selects the nested core and
`staticFields.success: false` supplies the required outer literal. Kontract
does not infer that policy from one application's schema.

Kontract rejects incompatible combinations before generation. In particular,
advanced artifacts require `operationContract`, controller and test generation
require the shared foundation, and the operation binding cannot be emitted with
Zod disabled. `sumr kontract validate` also runs the configured NestJS
generator's write-free compatibility preflight, so an error-envelope/schema
mismatch fails validation. `sumr kontract generate --clean` repeats that
preflight before deleting any selected output or cache.

When the generated foundation is enabled, every operation that accepts request
input must document a 400 (or default) error response, every fail-closed
operation must document 403, every operation with declared request media types
must document 415, and every JSON operation must document 500. Kontract will
not invent an undocumented validation, security, media-type, or output-failure
contract. The preflight prevents the canonical filter from replacing a
generated boundary status with a misleading 500 merely because its wire schema
was absent.

For generated controllers, primitive path/header parameters use OpenAPI
`simple` semantics, primitive/array query parameters support `form`, and query
arrays also support `pipeDelimited` and `spaceDelimited`. Cookie parameters
must be scalar `form` values. Object parameters, cookie arrays, and any other
style need an application-owned decoder, so controller generation rejects them
instead of depending on Express/Fastify parser differences. This restriction
does not prevent framework-neutral operation/SDK generation.

The success and error settings are projections, not replacement schemas. Every
generated field must exist in the selected documented response component with a
compatible type. A configured `metaKey` is emitted only for response schemas
that declare it; pagination ports return `{ data, meta }`, while ordinary ports
return their bare payload. Literal and request-derived fields are filled by the
generated boundary, so applications do not manually wrap responses.

`errorEnvelope.bodyKey` makes the error core nested; omit it for a flat error
body. `detailsMode: issues-object` renders validation details as
`{ issues: ... }`; `detailsMode: raw` assigns the generated validation detail
array/value directly. Unexpected failures use `internalCode` and
`internalMessage` when configured and never expose the rejected output or
exception payload.

`OPERATION_ERROR_OBSERVER` receives a redacted diagnostic only: operation
identity/method/path and source JSON Pointer, category and error class name,
status, plus response/error schema references when available. It never receives
the raw exception or its message. Use `DOMAIN_ERROR_MAPPER`—not the
observer—when application policy needs the original domain failure to select a
declared transport error.

There is no separate multipart generator flag. A component-backed
`multipart/form-data` request schema activates the adapter selected by
`framework`. File parts use `type: string`, `format: binary`, and a positive
`maxLength` byte limit. File arrays and repeated non-file arrays must also
declare a positive `maxItems` bound:

```yaml
requestBody:
  required: true
  content:
    multipart/form-data:
      schema:
        $ref: '#/components/schemas/CreateAssetUpload'
      encoding:
        document:
          contentType: application/pdf
        metadata:
          contentType: application/json

components:
  schemas:
    CreateAssetUpload:
      type: object
      required: [document, attachments, metadata]
      properties:
        document:
          type: string
          format: binary
          maxLength: 10485760
        attachments:
          type: array
          minItems: 1
          maxItems: 4
          items:
            type: string
            format: binary
            maxLength: 5242880
        metadata:
          type: object
          required: [title]
          properties:
            title:
              type: string
        tags:
          type: array
          maxItems: 8
          items:
            type: string
```

Fastify controller consumers must install `@nestjs/platform-fastify`,
`fastify`, and `@fastify/multipart`. Express multipart consumers must install
`@nestjs/platform-express`. Dependency checks report the exact missing runtime
packages for the configured controller profile. `dto: class-validator` and
`dto: both` require `class-transformer` and `class-validator` in the
consuming package.
`tests: true` requires `@nestjs/testing` and `supertest`; those testing
dependencies still belong to the consumer or isolated consumer matrix, never
to Kontract's root package.

For a downloadable frontend response, declare the success media type and a
component `type: string`, `format: binary` schema. Keep JSON problem responses
as their own status/content contracts:

```yaml
responses:
  '200':
    description: PDF document
    content:
      application/pdf:
        schema:
          $ref: '#/components/schemas/DocumentPdf'
  '404':
    description: Document not found
    content:
      application/problem+json:
        schema:
          $ref: '#/components/schemas/ErrorResponse'

components:
  schemas:
    DocumentPdf:
      type: string
      format: binary
```

Fetch, Axios, Angular, and React Query clients expose the success as `Blob` and
still validate the declared JSON error body. Do not describe one response
status with both binary and non-binary media representations; Kontract rejects
that ambiguous runtime result.

## Common TypeScript generator options

These options apply where the target emits the corresponding artifact:

| Option | Meaning |
|---|---|
| `audiences` | Acts on the `x-kontract-audiences` declared by operations. See below. |
| `zod` | Emits framework-neutral runtime schemas; defaults to `false`. |
| `envelope` | On `typescript-fetch`, `typescript-axios`, `typescript-angular`, and `react-query-hooks`, validates a documented success envelope and returns its declared payload. Requires `zod: true`. It is not supported by `typescript-models`. |
| `schemaMode: normalize` / `strict` | Hoists inline operation schemas in memory (default for standalone SDK/model targets) or requires reusable component refs. |
| `useSingleRequestParameter` | Uses one operation request object instead of positional parameters. Fetch and React Query default to one object; Axios and Angular retain their established positional default. |
| `paramNaming` | Local TypeScript parameter naming: `camelCase`, `PascalCase`, `snake_case`, or `original`. Wire names never change. |
| `modelPropertyNaming` | Model property naming using the same values. Wire serialization remains contract-owned. |
| `enumPropertyNaming` | Runtime enum member naming: `PascalCase`, `camelCase`, `snake_case`, `UPPERCASE`, or `original`. |
| `stringEnums` | Emits string literal enum types while preserving runtime values. |
| `enumUnknownDefaultCase` | Adds/catches the explicit `unknown_default_open_api` fallback consistently in TypeScript and Zod output. |
| `sortParamsByRequiredFlag` | Groups required operation inputs before optional inputs. |
| `sortModelPropertiesByRequiredFlag` | Groups required model fields before optional fields. |

Naming options change TypeScript identifiers only. They never rewrite HTTP
parameter names, JSON property keys, enum wire values, media types, or paths.

### Operation audiences

Some operations should not reach every artifact — development-only endpoints,
internal tooling routes, unreleased features. Declare that on the operation, so
every target reads the same fact:

```yaml
paths:
  /preview/sessions:
    post:
      operationId: createPreviewSession
      x-kontract-audiences: [nonprod]
```

An operation that declares no audiences belongs to every audience. Each target
then chooses what to do:

```yaml
- name: frontend
  generator:
    type: react-query-hooks
    audiences:
      exclude: [nonprod]          # never generated for this target

- name: backend
  generator:
    type: typescript-nestjs
    audiences:
      marker: true                   # SUMR-standard generated annotations
```

`exclude` omits the operation and the component schemas only excluded operations
reach. This projection is available to every TypeScript OpenAPI generator and
also removes operation-only runtime schemas, models, query keys, options, hooks,
and barrel exports.

The exclusion list belongs to the complete source/target, not to each generated
service folder. Kontract validates every excluded token once against the
audiences declared anywhere in that selected OpenAPI source. A sibling service
with no matching operation generates its normal complete surface; a token that
matches nowhere in the complete source fails validation and `generate --clean`
preflight before existing output is removed.

`marker: true` is available to `typescript-nestjs`. It keeps the operation and
writes SUMR Kontract's fixed
`// sumr-kontract:audience:nonprod` annotation as the first line of exclusively
owned model, DTO, Zod, and enum modules. Generated
`// sumr-kontract:audience:nonprod:start` / `:end` blocks protect their barrel
exports and the matching Swagger imports, operation constants, and registry
entries for build pipelines that strip annotated code. The namespace and syntax
are owned by SUMR and are not consumer-configurable.

Each marked operation must declare exactly one audience; generation fails rather
than choosing one when several are declared. `exclude` continues to accept
several audience tokens.

A schema shared with an unscoped operation is never removed or annotated — only
schemas reached exclusively by one audience are scoped.

Because markers are generated from the spec, they survive regeneration and are
part of the exact output hash. Do not post-process generated files to add them:
the edit invalidates the generation manifest and is invisible to every other
target, which is how a client ends up shipping calls for endpoints the server
dropped.

## TypeScript Zod capability

`zod: true` is optional and defaults to `false` on every TypeScript OpenAPI
generator:

- `typescript-nestjs`
- `typescript-fetch`
- `typescript-axios`
- `typescript-angular`
- `typescript-models`
- `react-query-hooks`

`asyncapi-models` and `asyncapi-nats` are also TypeScript generators, but their
message contracts are intrinsically Zod-based rather than controlled by this
OpenAPI option. The transport-neutral target imports `zod/v4`.

It emits framework-neutral component schemas. Each named schema owns
`${Name}InputSchema`, `${Name}OutputSchema`, `${Name}Input`,
`${Name}Output`, and the output-compatible `${Name}Schema` / `${Name}` aliases.
Request input excludes `readOnly`; response output excludes `writeOnly`.
Required/optional and nullable/non-null are independent.

Fetch, Axios, Angular, and React Query SDKs with Zod also emit
`operations.ts` and `fixtures.ts`. The registry validates request locations and
selects response schemas by operation, status/default, and content type.
Generated clients serialize the parsed request value rather than the original
caller object, return only parsed response values, and distinguish HTTP,
transport, abort, and contract-validation failures. This means fields stripped
or normalized by the authoritative input schema cannot leak into the request
after validation.

Fetch, Axios, and Angular client configs expose an operation-aware
`authHeaders(operationId, security)` provider. Kontract calls it only when the
operation's effective OpenAPI security requirement is non-empty. Operations
with explicit `security: []` skip generated auth injection; operations without
an override inherit root security. The generated operation registry exposes the
effective requirements and `securityIsExplicit` so higher-level adapters can
make the same deterministic decision. When one service groups multiple
`.api.yml` roots, Kontract preserves each source file's root security while
resolving the aggregate/local-reference graph; it never replaces an inherited
requirement with an empty aggregate default.

Zod output uses Zod v4-compatible APIs; the consumer must provide a compatible
Zod version. Kontract does not add Zod, Axios, Angular, or TanStack to its own
runtime dependency graph. Dependency preflight reports missing packages in the
target consumer package.

Kontract does not coerce or transform wire values, apply schema defaults,
unwrap undocumented envelopes, or convert date/date-time strings, money, or
timezones. Recursive component cycles currently fail with an actionable lazy
schema limitation rather than emitting a broken eager import graph.

### Documented success-envelope decoding

Validated client generators can explicitly decode an envelope already
described by the selected OpenAPI success response:

```yaml
generator:
  type: typescript-fetch # also axios, angular, or react-query-hooks
  zod: true
  envelope:
    dataKey: data
    metaKey: meta
    staticFields:
      success: true
    contextFields:
      timestamp: timestamp
      path: path
```

This policy does not replace or repair the OpenAPI schema. The documented
response component must declare `data`, every configured static/context field,
and `meta` on paginated responses. Kontract validates the full wire body by
operation, status, and content type, then returns `data`; when that response
declares the configured `metaKey`, it returns `{ data, meta }`. Declared error
responses are validated but never projected, so typed `HttpError.body` retains
the documented error envelope.

Generated response fixtures remain wire fixtures. They validate and retain the
full envelope so MSW or another mock transport can return the same bytes as the
server. Client methods and React Query factories use the separate validated
projection path.

For a standalone client, `contextFields` only names fields expected in the
documented response. The application/server transport remains responsible for
producing them. On `typescript-nestjs`, the generated foundation derives those
request values and the generated codec writes them. Kontract never unwraps an
envelope unless this explicit policy is present.

An operation that intentionally exposes its documented response without the
target-wide success envelope can opt out explicitly:

```yaml
paths:
  /auth/health:
    get:
      operationId: authHealth
      x-response-mode: passthrough
      responses:
        '200':
          description: Raw authentication health response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthHealth'
```

`passthrough` is the only supported `x-response-mode` value. For generated
clients it disables success-envelope projection while retaining validation of
the raw documented success/error bodies. For NestJS it is an explicit
application-owned transport exemption: `Operation` emits operation and
Swagger metadata but does not install `ZodResponse`, and the generated response
interceptor, canonical error filter, and target-wide `errorEnvelope` preflight
do not process that operation. The controller owns status, headers, cookies,
body, serialization, and every documented error, so library-mode `@Res()` is
allowed only for this explicit response mode.

Normal operations in the same source remain fully managed and continue to use
the target's configured envelope, strict handler return constraint, response
validation, and canonical error policy. Security, request media metadata, and
client-side binary handling remain operation-owned. Unknown values fail
generation rather than silently selecting a response mode.

## `react-query-hooks` options

```yaml
generator:
  type: react-query-hooks
  zod: true
  hooks: true       # default
  options: true     # default
  suspense: true    # default false
  operations:
    listProducts:
      infinite:
        parameter: cursor
        initialPageParam: ''
    createProduct:
      hooks: false
      options: true
```

| Option | Meaning |
|---|---|
| `hooks` | Emits direct `useQuery` / `useMutation` wrappers globally. Defaults to `true`. |
| `options` | Exports query/mutation option factories globally. Defaults to `true`; factories remain private implementation details when disabled but hooks need them. |
| `suspense` | Emits suspense query hooks/options. Defaults to `false`. |
| `operations.<operationId>` | Per-operation overrides for `hooks`, `options`, `suspense`, and `infinite`. Unknown operation IDs fail generation. |
| `infinite.parameter` | Exact query parameter that receives TanStack's `pageParam`. The operation must be GET/HEAD. |
| `infinite.initialPageParam` | Explicit initial string, number, or null page value. Kontract never guesses pagination policy. |

The generator emits the validated fetch client plus `query-keys.ts` and
`react-query.ts`. Keys are hierarchical and deterministic at service,
operation, and request granularity; tag/surface predicates support technical
cache selection. TanStack forwards its query `AbortSignal` into the generated
client.

Hooks and options factories are separately configurable. Option factories are
the reusable primitive for direct hooks, `QueryClient` prefetching, SSR,
router loaders, tests, and imperative cache use. Consumer `select` functions
receive already validated values. Retry, invalidation, optimistic updates, and
feature business policy remain application-owned.

The generated consumer must provide `@tanstack/react-query`. Kontract core does
not depend on TanStack.

## Operation extensions

`x-response-mode: passthrough` is the operation-owned override for a
target-wide success `envelope` and the explicit NestJS application-owned
response transport exemption; see
[Documented success-envelope decoding](#documented-success-envelope-decoding).
It does not rewrite the documented response/error schemas. Generated clients
continue to validate those raw schemas, while the NestJS application must
produce them without the generated serializer/filter.

### `x-kontract-*` policy extensions

Policy extensions are metadata only. Applications own the guard, cache, and
rate-limit implementation:

```yaml
x-kontract-audiences: [nonprod]
x-kontract-handler-status: 202
x-kontract-version: '2'
x-kontract-webhook-path: /webhooks/order-created
x-kontract-wildcard-parameter: path
x-kontract-rate-limit:
  limit: 60
  windowMs: 60000
x-kontract-cache:
  ttlMs: 5000
  key: book-by-id
```

- `x-kontract-audiences` lists the build/delivery audiences the operation belongs
  to, as a non-empty array of lowercase tokens. TypeScript OpenAPI targets can
  act on it through `audiences.exclude`; `typescript-nestjs` can instead retain
  and annotate output through `audiences.marker: true`. Unlike the other entries
  here, this one changes generated output. An operation that declares none
  belongs to every audience.
- `x-kontract-handler-status` selects one declared 2xx response as the handler
  status when an operation has multiple successes.
- `x-kontract-version` assigns the NestJS operation version explicitly. URI
  versioning may also use an explicit `/vN` path; Kontract never reads
  `info.version` as a route version.
- `x-kontract-webhook-path` assigns the receiver route for a named OpenAPI 3.1
  top-level webhook. A webhook key that already begins with `/` can be used
  directly.
- `x-kontract-rate-limit` requires positive integer `limit` and `windowMs`.
- `x-kontract-cache` requires positive integer `ttlMs`; `key` is optional.
- `x-kontract-wildcard-parameter` explicitly marks one path placeholder as an
  Express 5/path-to-regexp v8 named wildcard. Its path parameter schema must be
  an array of strings; Kontract emits `*name`, never an unnamed wildcard.

Invalid or undeclared statuses and malformed policy values fail generation.
Kontract emits policy metadata but does not generate authorization, caching, or
rate-limiting business decisions.

## API schema schema mode

Standalone SDK and model targets default to `schemaMode: normalize`. In this
mode, Kontract accepts real-world API schema specs with inline operation request or
response schemas, hoists those schemas into generated component names in memory,
and emits named TypeScript models.

Use `schemaMode: strict` when the source spec is product-owned and should fail
fast unless operation request/response schemas use reusable `$ref` components.

```yaml
generator:
  type: typescript-fetch
  schemaMode: normalize # default for SDK/model targets
```

```yaml
generator:
  type: typescript-fetch
  schemaMode: strict
```

Kontract still recommends reusable component schemas for owned APIs because they
produce stable names and cleaner docs. Normalization exists so customers can
generate SDKs from external or imperfect API schema specs without rewriting the API
description first.

Use generic API schema metadata for docs/runtime surfaces:

```yaml
x-kontract-surface: public
security: []
```

`x-kontract-surface` values are consumer-defined strings. SUMR uses `public`,
`app`, `admin`, and `internal`; another product might use `partner`, `mobile`,
or `marketplace`.

## Common debugging cases

### `http/dto/`, `http/swagger.ts`, or `shared/http/decorators/api-doc.ts` is missing

Check both:

1. The target config has `generator.type: typescript-nestjs` and either
   `dto: class-validator` or `dto: both`. Deprecated Boolean `dtos: true` and
   `dto: true` remain accepted for existing projects, but new config should use
   an explicit `dto` mode. If you use Zod without class-validator DTOs, set
   `swagger: true` explicitly.
2. The installed `SUMR Kontract module` version includes Swagger/ApiDoc support.

If two configs generate identical output and both miss `dto/` + `swagger.ts`,
the likely issue is the generator version being executed, not the consumer
repo's config.

### `http/zod/` is missing

Check that the NestJS target has `zod: true`, `dto: zod`, or `dto: both`.
Standalone TypeScript targets emit their framework-neutral contracts under
`<service>/schemas/` when `zod: true`; they do not use the NestJS `http/zod/`
layout.

### `http/sdk/` is missing

Check that the NestJS target has `sdk: true`. Standalone SDK generator targets
emit service folders with `models.ts`, `runtime.ts`, and `api.ts`; the NestJS
composed SDK emits under `http/sdk/` and imports types from existing
`http/models/` and `http/enums/`.

### `shared/contract-runtime.ts` is missing

Check that a `typescript-nestjs` target on this output root has `runtime: true`.
The helper is emitted once per output root, so any single NestJS target that
enables `runtime` provides `toContract` for every service under that root.

### Generated files are stale

Run a scoped clean generation:

```bash
sumr kontract generate --source api --target backend --clean
```

Prefer scoping `--clean` in large repos so only the intended generated output
and selected Kontract cache are removed before regeneration.

### Warm generation is still slow

Kontract stores incremental manifests under `.sumr-cache/kontract`. An unchanged
warm run should skip unchanged services before parse/emit and should not run a
formatter subprocess.

If warm runs regenerate everything, check for:

1. generated files being manually edited or deleted;
2. changing generator config in `sumr.yaml`;
3. a changed installed `SUMR Kontract module` version;
4. ambiguous or remote `$ref` usage that forces the safe path;
5. `--clean`, which intentionally clears selected output and cache state.
