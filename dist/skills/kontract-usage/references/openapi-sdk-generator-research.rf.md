# API schema SDK Generator Research

Kontract reviews public API schema generator behavior to keep TypeScript SDK output
familiar, small, and Bun-native without inheriting Java dependency chains or
template systems.

## Reviewed generator inputs

- API schema Generator `typescript-fetch`:
  <https://openapi-generator.tech/docs/generators/typescript-fetch/>
- API schema Generator `typescript-axios`:
  <https://openapi-generator.tech/docs/generators/typescript-axios/>
- API schema Generator `typescript-angular`:
  <https://openapi-generator.tech/docs/generators/typescript-angular/>
- API schema Generator `typescript-nestjs`:
  <https://openapi-generator.tech/docs/generators/typescript-nestjs/>
- API schema TypeScript `openapi-fetch`:
  <https://openapi-ts.dev/openapi-fetch/>
- Orval:
  <https://orval.dev/docs/guides/react-query/>
- Orval Zod and validated client composition:
  <https://orval.dev/docs/guides/zod/>
  <https://orval.dev/docs/guides/client-with-zod/>
- Orval v8 migration and MSW:
  <https://orval.dev/docs/versions/v8/>
  <https://orval.dev/docs/guides/msw/>
- Kubb:
  <https://docs.kubb.dev/plugins/plugin-react-query/>
  <https://docs.kubb.dev/plugins/plugin-zod/>
- Hey API OpenAPI TypeScript:
  <https://heyapi.dev/docs/openapi/typescript/plugins/tanstack-query>
  <https://heyapi.dev/docs/openapi/typescript/plugins/zod>

License verification uses the primary repositories:

- Orval: <https://github.com/orval-labs/orval>
- Kubb: <https://github.com/kubb-labs/kubb>
- Hey API OpenAPI TypeScript: <https://github.com/hey-api/openapi-ts>

## Ecosystem comparison

The compared Orval, Kubb, and Hey API local code generators are
free/open-source under the MIT license.
Hosted services or sponsorship offerings are separate from using the generator
locally.

| Tool | Framework-neutral output | Runtime validation | TanStack output |
|------|--------------------------|--------------------|-----------------|
| OpenAPI Generator | Fetch/Axios/Angular and many language SDK templates. | Varies by target; TypeScript types alone do not validate JSON. | Not the primary TypeScript architecture; consumers typically add their own integration. |
| `openapi-fetch` | Small path/method-aware fetch client inferred from generated paths. | No Zod validation by default; low runtime size is the product goal. | Used directly as a query function or through separate integrations. |
| Orval | Fetch/Axios clients, models, mocks, and configurable mutators. | Can emit Zod schemas; fetch can enable runtime response validation. | Query functions, query keys, `useQuery`, suspense/infinite query hooks, mutations, and cache helpers. |
| Kubb | Plugin-composed clients and TypeScript models. | Zod plugin emits schemas and can derive types. | Typed query keys and generated query, suspense, infinite-query, and mutation hooks over its client plugin. |
| Hey API | Plugin-composed SDK/client and TypeScript models. | Zod plugin emits validators; validation must be wired into the chosen client boundary. | Query-key, `queryOptions`, `infiniteQueryOptions`, and `mutationOptions` factories. |

The important design lesson is not to copy every framework surface into the
core SDK. Mature tools separate reusable schema/client artifacts from opt-in
framework adapters.

## SDK generation standards

- Keep SDK config options familiar where they are useful:
  `useSingleRequestParameter`, `paramNaming`, `modelPropertyNaming`,
  `enumPropertyNaming`, `stringEnums`, `enumUnknownDefaultCase`,
  `sortParamsByRequiredFlag`, and `sortModelPropertiesByRequiredFlag`.
- Prefer strict, readable output over broad template compatibility. Public
  generators support many options, but that breadth often creates heavy runtime
  helpers and harder-to-review generated code.
- Treat query serialization as contract behavior. Array query params should stay
  repeated keys unless the spec says otherwise.
- Keep reserved-word handling in the SDK path. Wire names such as `from`,
  `class`, and `default` must remain valid request keys while local variables
  stay valid TypeScript identifiers.
- Preserve API schema `additionalProperties` semantics in models and SDK types.
- Fail before partial output for unsupported polymorphism rather than generating
  missing or unsafe symbols.
- Keep the fetch runtime small. `openapi-fetch` is a useful benchmark for a
  low-runtime client; Kontract should avoid pulling in a heavy client runtime
  unless a target explicitly asks for it.
- Treat binary as operation transport metadata rather than a JSON-schema
  assertion. Current Orval, OpenAPI Generator, Kubb, and Hey API behavior
  converges on browser `Blob` typing, but several targets fail to decode bytes
  or preserve JSON errors. Kontract therefore selects `Response.blob()` /
  `responseType: 'blob'` from Contract IR and independently decodes declared
  JSON error bodies.

## Current product decisions

- `typescript-nestjs` remains a server-contract generator. Its `sdk: true`
  option adds a companion fetch client for NestJS consumers; it does not turn
  the target into a standalone frontend package.
- `typescript-fetch`, `typescript-axios`, and `typescript-angular` remain
  standalone SDK targets with their own generated models.
- `typescript-models` remains model-only, but may emit framework-neutral Zod
  schemas beside the TypeScript models.
- All five base TypeScript targets accept opt-in `zod: true`. Input and output
  schemas are directional so `readOnly` and `writeOnly` fields do not collapse
  into one unsafe shape.
- `operationContract` remains NestJS-only. The frontend operation registry is
  a separate artifact even though both consume the same normalized
  operation intermediate representation (IR).
- Kontract core remains independent of TanStack Query. An optional adapter may
  generate TanStack source for consumers that opt in.
- The public adapter identifier is `react-query-hooks`. Keys and options
  factories are the reusable implementation primitive; direct hooks are the
  default headline artifact but can be disabled independently.
- A schema-owned success `envelope` is shared Contract IR. Zod-enabled Fetch,
  Axios, Angular, React Query, and the NestJS-composed SDK validate the full
  wire response before returning its declared payload. Fixture validators keep
  the wire envelope, and declared error responses are not projected.
- Binary success responses are returned as browser `Blob` by Fetch, Axios,
  Angular, and React Query. Runtime validation checks the operation/status/media
  boundary and `Blob` representation rather than applying `z.string()` to
  bytes. JSON problem responses on the same operation retain generated error
  validation and `HttpError` typing.

### React Query design comparison

Orval demonstrates the breadth expected by React Query users: generated query
functions/keys/hooks, mutations, suspense/infinite modes, per-operation
overrides, mutators, signals, mock output, and cache helpers. Kubb reinforces a
plugin-composed architecture where Zod/client/React Query are complementary.
Hey API provides the clearest reusable factory pattern:
`queryOptions`, `infiniteQueryOptions`, and `mutationOptions` can feed hooks,
SSR, prefetching, router loaders, and imperative cache APIs.

Kontract combines those lessons without copying application policy:

- deterministic `[service, 'operation', operationId, request]` keys plus
  service/operation/tag/surface predicates;
- query, skippable query, suspense query, explicit infinite query, and mutation
  factories;
- direct `useQuery`, `useSuspenseQuery`, `useInfiniteQuery`,
  `useSuspenseInfiniteQuery`, and `useMutation` wrappers when enabled;
- `AbortSignal` forwarding from TanStack query functions into the generated
  client;
- operation-owned validated success/error types;
- per-operation `hooks`, `options`, `suspense`, and explicit pagination
  overrides;
- application-injected client/transport;
- consumer-owned `select`, SSR, retry, invalidation, and optimistic-update
  policy.

Infinite output requires a configured query parameter and initial page value.
Kontract does not infer cursor/offset semantics from a property name. Disabled
required inputs use a `skipToken` factory path; optional operations keep a
stable empty request object. Tag/surface helpers support technical cache
selection but do not decide which product event invalidates which feature.

`@tanstack/react-query` is required only by the generated
`react-query-hooks` consumer package. It is not a Kontract runtime dependency.
Generated entry points keep `models`, `schemas`, `operations`, `fixtures`,
`query-keys`, and `react-query` separately importable for tree shaking.

## Multi-file schema quality gate

Standalone SDK targets must be validated with sanitized, repository-owned
multi-file fixtures. Local-component-only examples are not sufficient because
they do not exercise external reference ownership or bundled reference graphs.

The release gate verifies that:

- operation methods and request parameter interfaces remain stable;
- method, URL, path, query, and body serialization stay contract-correct;
- reusable response `$sets` reached through reference-only roots expand before
  operation IR construction, including every declared success and error status;
- external response references resolve to the operation-owned collection or
  model instead of degrading to a scalar or sibling type;
- opt-in Zod emits directional input/output schemas and selects the correct
  status/content-type decoder;
- explicit envelope policy validates the selected wire component for every
  JSON-compatible successful status that references it, rejects incompatible
  media for that shared component, returns one declared success payload type,
  preserves wire fixtures, and leaves typed error bodies intact;
- required nullable properties remain required unions with `null`;
- OpenAPI 3.0 scalar/enum `$ref` wrappers using one `allOf` part preserve
  referenced identity and outer nullability across models, Zod, and operation
  metadata;
- Fetch, Axios, and Angular targets expose validated success and typed failure
  categories;
- binary success operations return `Blob` without text decoding, propagate that
  type through React Query, retain zero-byte payloads, and still validate
  declared JSON error bodies;
- operation security is present in the registry; explicit `security: []`
  bypasses generated auth providers while inherited or declared requirements
  invoke them with structured schemes/scopes across Fetch, Axios, and Angular;
- per-call cancellation, request options, authentication, and error hooks
  remain available; and
- generated sources compile with unused-local detection enabled; and
- unchanged reruns skip deterministically.

Fixture names, operations, and domain properties must remain neutral. Private
schemas and application-specific source artifacts do not belong in packaged AI
guidance or release fixtures.

## Delivery sequence and retained scope

1. **Correctness first:** normalize and resolve every request/response reference
   before any emitter runs. Add multi-file external-reference fixtures and
   operation-to-model assertions.
2. **Runtime schemas:** allow a frontend Zod capability for standalone targets.
   Generate schemas, input/output types, enum values, and operation response
   maps from one IR rather than post-processing TypeScript text.
3. **Validated core client:** decode by operation, status, and content type;
   return only parsed values; model HTTP, transport, and validation failures
   explicitly; support cancellation and per-call transport options.
4. **Contract fixtures:** generate or validate MSW/fixture inputs from the same
   runtime schemas so frontend mocks cannot silently drift.
5. **Optional framework adapter:** add a separate TanStack target or plugin that
   emits deterministic keys plus `queryOptions`, `infiniteQueryOptions`, and
   `mutationOptions`. Keep React hooks optional and keep TanStack out of the
   core generator runtime.

Do not generate application view models, form state, labels, optimistic-update
business rules, or domain transformations. Those remain consumer-owned and
must accept validated generated models as input.

Current explicit limitation: recursive component graphs fail before emission
with a cycle diagnostic. Kontract does not emit an eager Zod import graph that
would fail at runtime; lazy schema support remains planned. There is no implicit
coercion, default application, timezone conversion, money conversion, or
undocumented envelope unwrapping. Explicit `envelope` decoding applies only
after validating the schema-owned wire response. Dates/date-times remain
validated wire strings. Unsupported schema features fail rather than degrade
to an assertion.
