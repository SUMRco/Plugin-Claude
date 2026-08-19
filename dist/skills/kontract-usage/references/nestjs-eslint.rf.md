# NestJS Operation Contract ESLint

Kontract ships one reusable, operation-aware ESLint rule through the bundled
SUMR CLI. The rule is development tooling: it reads the metadata embedded in
generated `http/operations.ts` files and reports controller drift in editors and
CI. It does not generate or copy rule source into an application.

## Install and configure

The application needs the public CLI package as a development dependency so
ESLint can resolve its exported subpath. The application continues to own its
ESLint parser and ESLint version.

```bash
bun add -d @sumrco/cli eslint @typescript-eslint/parser
```

Enable `operationContract: true` on the NestJS generator target, regenerate,
and add a flat-config entry:

```js
import tsParser from '@typescript-eslint/parser';
import { kontractPlugin } from '@sumrco/cli/eslint';

export default [
  {
    files: ['backend/src/modules/**/*.controller.ts'],
    languageOptions: { parser: tsParser },
    plugins: { kontract: kontractPlugin },
    rules: {
      'kontract/nestjs-operation-contract': 'error',
    },
  },
];
```

Editors that run the workspace ESLint extension show the same diagnostics as
CI. Run the repository's normal ESLint command in CI; the plugin does not add a
second CLI command.

## What the rule proves

For standard NestJS JSON routes (`Get`, `Post`, `Put`, `Patch`, and `Delete`),
the rule requires exactly one generated `@Operation(OP)` and verifies:

- the imported operation identity and literal method/path;
- the generated request body import;
- the operation-owned `ZodValidationPipe` or generated multipart body pipe,
  including the exact mixed-field input type;
- named path/query/header/cookie parameter names and exact generated primitive,
  optional, and array types, while enum component references retain their
  generated enum identity instead of widening to a primitive;
- operation-owned aggregate parameter types paired with
  `OperationParameterBagPipe(Operation, location)`;
- the generated handler response type import;
- an explicit `@HttpCode()` does not conflict with the operation status; and
- no second serializer decorator competes with the operation-owned response
  DTO, status, or transport.

Generated JSON controllers deliberately use one contract decorator:

```typescript
@Operation(GetBook)
```

For managed JSON operations, `Operation` invokes native `nestjs-zod`
`ZodResponse` metadata at runtime while its generated overload preserves the
exact compile-time handler return constraint. The rule rejects redundant
`@ZodResponse`, legacy `@ZodSerializerDto`, conflicting explicit status, and
library-mode `@Res()` because each can bypass or compete with that operation
binding. `@Res({ passthrough: true })` keeps Nest response handling and is not
the unsafe library mode.

An operation authored with `x-response-mode: passthrough` is the narrow
exception. It owns its status, headers, cookies, body, serialization, and
documented errors, so the rule allows full `@Res()` and a `void` handler while
still checking the exact generated operation identity and route. It continues
to reject competing Zod serializer decorators. No-content and non-JSON
transports likewise do not acquire a JSON serializer.

Aliased named imports and namespace imports are supported. If generated files
are imported through a TypeScript path alias, map that alias to its filesystem
root:

```js
rules: {
  'kontract/nestjs-operation-contract': ['error', {
    aliases: [
      { prefix: '~contracts', path: 'backend/src/shared/models' },
    ],
  }],
}
```

The rule resolves generated `http/index.ts` directory barrels as well as direct
`http/operations` imports. Nest controller strings and canonical object
options are both supported:

```typescript
@Controller({ path: 'addons', version: '1' })
```

For URI versioning, method `@Version()` overrides the controller option;
`VERSION_NEUTRAL` remains neutral; otherwise the operation's generated target
default applies. The route check still reports real method, path, parameter,
or version drift.

Non-standard route decorators require an explicit exemption rather than an
implicit bypass:

```js
'kontract/nestjs-operation-contract': ['error', {
  exemptDecorators: ['Sse'],
}]
```

Use exemptions only after the controller's transport behavior is covered by
transport-specific tests.

## Limits and stale output

Kontract records operation-owned body DTOs, response schemas/types, named
path/query/header/cookie parameters, and the generated aggregate type for each
non-empty parameter group. The rule requires those generated identities; it
never accepts a local DTO mirror or infers a contract from a parameter name.

If the rule reports that generated operation metadata cannot be resolved, run:

```bash
sumr kontract validate
sumr kontract generate
```

Then confirm the controller imports the regenerated `operations.ts` output and
configure `aliases` when the import is not relative.

This rule complements, and does not replace:

- TypeScript compilation;
- `nestjs-zod` runtime serialization;
- API/controller integration tests; and
- end-to-end tests of status, headers, envelopes, errors, and transports.
