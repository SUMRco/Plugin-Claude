# Schema Layout Style Examples

Use `kontract.guidance.profile.schemaLayoutStyle` to choose the schema layout
examples an agent should produce. Use the same wording in user-facing guidance.

This is guidance only; it does not move files or change generation by itself.

## Style summary

| Style | Choose this when | Sample layout |
|---|---|---|
| `by-product-capability` | A product capability owns one or more focused contract surfaces; it may be API-only. | `schema/recipes/recipes.api.yml`, `schema/recipes/catalog.api.yml` |
| `by-api-surface` | Public, partner, admin, or internal surfaces are released separately. | `schema/public.api.yml`, `schema/admin.api.yml` |
| `by-service-owner` | Teams generate contracts by deployable service ownership. | `schema/catalog-service/catalog.api.yml` |
| `by-resource-area` | Specs are easiest to review by stable resource area. | `schema/recipes/recipes.api.yml`, `schema/ingredients/ingredients.api.yml` |
| `by-workflow` | A workflow spans several resources and needs one contract owner. | `schema/checkout/checkout.api.yml` |
| `by-message-family` | Messaging files are owned by command, event, or query family. | `schema/events/recipe-events.async.yml` |
| `mixed` | A repo has intentional legacy or multi-team layout differences. | Document the style per folder before adding examples. |

## Canonical folder trees

Use these trees as the source of truth when an agent proposes schema files,
folder moves, or examples. Do not combine two schema layout styles unless
`schemaLayoutStyle: mixed`.

## Protocol-aware rule

First inspect the configured source directory and targets. If the repo currently
contains only API schema roots, show API-only folder trees and examples. Do not
add async schema roots, channels, message folders, or NATS naming samples unless the
user asks for messaging contracts or the repo already has async schema files.

Use one of these three protocol scenarios before choosing a layout tree:

1. **API-only** — HTTP roots, path fragments, parameters, responses, and
   `components.schemas` only.
2. **async-only** — messaging roots, channels, operations, messages, and
   message payload schemas only.
3. **API + async** — keep API schema and async schema roots and protocol
   layers separate. Share only components with identical meaning across
   both protocols, especially enums, scalar value objects, IDs, slugs, and other
   reusable payload shapes.

Do not share API schema paths, parameters, responses, async schema channels,
operations, or messages across protocols. Those are protocol-specific layers.

### `by-product-capability`

The first folder is a product capability. Start with focused API schema roots when
the capability only exposes HTTP contracts. Add messaging roots only when the
capability actually owns async schema contracts.

API-only example:

```text
schema/
  recipes/
    recipes.api.yml         # API schema root; generates under recipes/http
    shared/                     # only if promoted reusable recipe components exist
      enums.yml
  kitchen/
    stations.api.yml        # API schema root; generates under kitchen/http
```

API-only with multiple sub-areas in one generated capability package:

```text
schema/
  recipes/
    main.api.yml             # api: 3.0.3; groups under recipes/http
    catalog.api.yml          # api: 3.0.3; groups under recipes/http
    ingredients.api.yml      # api: 3.0.3; groups under recipes/http
    shared/                     # capability-local promoted components only
      enums.yml
      components.yml
```

Use this grouped API schema pattern when the capability folder owns the generated
package and the filenames describe focused surfaces. Keep one-off schemas in the
surface file's `components.schemas`; move only repeated capability concepts into
the capability's `shared/` folder. Promote again to `schema/shared/` only when
another capability shares the same semantics.

async-only example:

```text
schema/
  recipes/
    recipes.async.yml        # async schema root; generates under recipes/nats
    messages/
      recipe-commands.yml       # channels, operations, messages
      recipe-events.yml
    models/
      recipe.yml                # message payload schemas
      enums.yml                 # message enums
```

API schema plus async schema example only when both protocols exist:

```text
schema/
  recipes/
    recipes.api.yml         # HTTP root
    recipes.async.yml        # messaging root
    paths/
      recipes.yml               # API schema path fragments
    messages/
      recipes.yml               # async schema channels/messages
    models/
      recipe.yml                # protocol-payload shapes
      enums.yml                 # shared enums when meanings match
```

Combined preview when teaching all product-capability scenarios together:

```text
schema/
  recipes/
    # API-only
    recipes.api.yml

  recipes-messaging/
    # async-only capability
    recipes.async.yml
    messages/
      recipe-events.yml

  bookstore/
    # Both protocols, separate layers
    bookstore.api.yml
    bookstore.async.yml
    paths/
      books.yml
    messages/
      books.yml
    models/
      enums.yml
```

Do **not** describe this as `by-resource-area` only because fragments or routes
inside `recipes/` are named `recipes.yml`, `ingredients.yml`, or `orders.yml`.
Those are resource-area fragments inside a product-capability root.

Do **not** add `paths/` fragments to a simple API-only capability unless the
root file is too large, mixes independently owned surfaces, or needs reusable
path-item fragments.

### `by-api-surface`

The root entrypoints are released API surfaces. Use this when public, partner,
admin, and internal contracts need independent review and generation boundaries.

```text
schema/
  public.api.yml            # public HTTP surface
  partner.api.yml           # partner HTTP surface
  admin.api.yml             # admin HTTP surface
  internal.api.yml          # internal HTTP surface, when HTTP
  internal-events.async.yml  # internal messaging surface, when messaging
  shared/
    enums.yml                   # shared only when semantics match
```

If the internal surface is messaging, use a separate async schema root such as
`internal-events.async.yml`; do not imply it exists for API-only repos.
When both protocols exist, share components through `schema/shared/` or
surface-local `models/enums.yml`; keep `public.api.yml` and
`internal-events.async.yml` independent entrypoints.

### `by-service-owner`

The first folder is the deployable service or owning team boundary.

```text
schema/
  catalog-service/
    catalog.api.yml         # API-only service surface
  fulfillment-service/
    fulfillment.api.yml
  notification-service/
    notifications.async.yml  # async-only service surface
  order-service/
    orders.api.yml          # both protocols for one service owner
    orders.async.yml
    models/
      enums.yml
```

Add service-owned async schema roots only when the service owns messaging contracts:

```text
schema/
  catalog-service/
    catalog.async.yml
  fulfillment-service/
    fulfillment.async.yml
```

When a service owns both protocols, put both roots under the same service owner
folder and share only `models/enums.yml` or scalar/value-object
fragments.

### `by-resource-area`

Top-level roots are stable resource areas. There is no product-capability parent
folder above them. Each resource area can become an independent generated
namespace.

```text
schema/
  books/
    books.api.yml
  authors/
    authors.api.yml
  book-events/
    books.async.yml
```

A true `by-resource-area` recommendation should not say "keep resource-area
files inside product-capability roots." That is a `by-product-capability` layout
with resource-area fragments.

### `by-workflow`

The first folder is an end-to-end workflow that spans multiple resources.

```text
schema/
  checkout/
    checkout.api.yml        # API-only workflow
  fulfillment/
    fulfillment.async.yml    # async-only workflow
  returns/
    returns.api.yml         # both protocols, shared enums only
    returns.async.yml
    models/
      enums.yml
```

If a workflow includes both HTTP and messaging contracts, keep both roots under
the workflow folder and name each root by the contract surface.
If the workflow is API-only, do not add an async schema file. If it is
async-only, do not add HTTP path folders.

### `by-message-family`

async schema roots are grouped by message family. Use this only when messaging
families are the real ownership/review boundary. This style is normally
async-only; if the repo also has API schema, keep HTTP specs in a separate
layout island or use `mixed`.

```text
schema/
  commands/
    recipe-commands.async.yml
    order-commands.async.yml
  events/
    recipe-events.async.yml
    order-events.async.yml
  queries/
    recipe-queries.async.yml
  shared/
    message-enums.yml
```

### `mixed`

Use `mixed` only when a repo intentionally has more than one directory structure
style. Document the style at each top-level folder before adding examples.

```text
schema/
  public.api.yml              # by-api-surface, API-only
  recipes/                        # by-product-capability, both protocols
    recipes.api.yml
    recipes.async.yml
    models/
      enums.yml                    # shared enums
  events/                         # by-message-family, async-only
    recipe-events.async.yml
  README.md                       # explains why styles differ
```

## Do / don't examples

### When `schemaLayoutStyle: by-product-capability`

Do:

```text
schema/
  recipes/
    recipes.api.yml
    shared/
      enums.yml                 # only if promoted reusable recipe components exist
```

Or, when one product capability intentionally groups several API schema sub-areas
into one generated package:

```text
schema/
  recipes/
    main.api.yml
    catalog.api.yml
    ingredients.api.yml
    shared/
      enums.yml                 # only if more than one surface uses it
      components.yml
```

Do not call this repo-wide `by-resource-area` only because the files or optional
fragments inside `recipes/` are named by resources.

Do not move every schema into `shared/` just to keep root files short. Split by
surface first, then promote only repeated concepts with the same product
meaning.

When both protocols exist in the same capability, keep `recipes.api.yml`,
`recipes.async.yml`, `paths/`, and `messages/` separate. Share only
`models/enums.yml` or other schemas when the meaning is identical.

### When `schemaLayoutStyle: by-resource-area`

Do:

```text
schema/
  recipes/
    recipes.api.yml
  ingredients/
    ingredients.api.yml
```

Don't nest resource areas under a product-capability parent unless
`schemaLayoutStyle: mixed` and the folder documents that exception.

## Generated output warning

Schema paths affect generated output namespaces and import paths. Moving schema
roots is a generated contract layout migration, not docs cleanup.

Before recommending a folder move, state whether the user wants:

1. a guidance-only profile change, or
2. an actual schema and generated-output namespace migration.
