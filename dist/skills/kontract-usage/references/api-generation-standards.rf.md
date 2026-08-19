# API Generation Standards

Use these standards when authoring API schemas, changing API generation, or
reviewing generated API contracts and SDKs. The goal is predictable,
professional output that compiles under strict TypeScript and stays aligned with
the source contract.

## Required behavior

- **Preserve query parameter semantics.** Optional query params stay optional,
  array query params serialize according to the spec, and enum query params use
  generated enum symbols instead of raw literal imports.
- **Keep wire names and local identifiers separate.** Wire keys such as `from`,
  `class`, and `default` must remain unchanged in requests, while generated local
  variables use safe TypeScript identifiers.
- **Use named component schemas for operation payloads.** Request and response
  bodies should reference `components.schemas` so generated DTO/model/SDK symbols
  are stable and reviewable.
- **Generate map-shaped schemas deliberately.** `additionalProperties` schemas
  must distinguish omitted, explicitly closed, and explicitly open objects.
  Emit typed catch-all/index-signature behavior across Zod, DTO, model, and SDK
  output only for explicit open declarations.
- **Fail clearly for unsupported schema features.** Unsupported `oneOf`,
  `anyOf`, `not`, and discriminator shapes should stop generation before a
  consumer repo is left with partial or missing symbols.
- **Keep application ownership boundaries clean.** Kontract emits contracts,
  DTOs, framework-models, API metadata, and SDK clients. Application
  modules, handlers, providers, and wiring stay in the consuming app.
- **Compile generated output under strict TypeScript.** Generated files must not
  contain dangling imports, unsafe `any`, stale runtime globals, deprecated Nest
  HTTP client imports, or framework symbols that were never emitted.
- **Stay Bun-native.** Generation must not require Java, Docker images,
  downloaded generator binaries, or template folders at runtime.

## Spec authoring rules

- Put reusable request bodies, response bodies, parameters, enums, and object
  fragments under `components` and reference them with `$ref`.
- Encode validation constraints in API schema (`minLength`, `maxLength`, `minimum`,
  `maximum`, `pattern`, `format`) so DTO and Zod output can enforce the same
  contract.
- OpenAPI permits undeclared keys when `additionalProperties` is omitted.
  Kontract keeps named TypeScript models free of an implicit index signature and
  its Zod output accepts then strips those undeclared keys. Use
  `additionalProperties: false` when the application boundary must reject them,
  especially when Nest uses
  `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`. Use
  `additionalProperties: true` or a typed schema when undeclared keys are an
  intentional, preserved part of the wire contract.
- For repeated query values, use `type: array` with scalar `items` and an
  explicit API schema serialization shape when the default is not correct for the
  API.
- Keep operation IDs stable. They become generated operation metadata, SDK method
  names, and review anchors.
- Give every operation a concise `summary`. Add `description` when callers need
  context about outcome, scope, permissions, side effects, or constraints.

## Generator implementation rules

- Normalize SDK request parameter names without changing wire keys.
- Sort required model properties before optional ones unless the target explicitly
  preserves source order.
- Generate enum values once and import the generated enum symbol everywhere that
  target expects a reusable enum.
- Prune stale files when a schema, enum, or operation is removed from the source
  spec.
- Keep generated runtime helpers small and target-specific; do not add a heavy
  shared runtime unless a target explicitly requires it.

## Reviewer checklist

- Generated files include the auto-generated header and are not hand-edited.
- Query DTOs and SDK request types preserve optionality and array semantics from
  the spec.
- Operation payload schemas reference named components instead of anonymous
  inline request/response objects.
- Omitted `additionalProperties` preserves named property types through
  `Pick`, `Omit`, and `Partial`; explicit map-shaped schemas preserve named
  properties and catch-all value types.
- Class-validator DTOs remain structurally assignable to their generated models
  for top-level and nested explicitly open objects. Their index signatures are
  compile-time declarations; they do not make arbitrary keys pass a strict Nest
  whitelist.
- Generated files avoid unsafe symbols such as `any`, anonymous `InlineObject`
  models, missing enum aliases, stale `basePath` globals, deprecated client
  imports, and unsafe `apiKeys` access.
- Unsupported schema features fail before any consumer repo is left with partial
  broken output.
