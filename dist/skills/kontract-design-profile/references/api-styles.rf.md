# HTTP Style Examples

Use `kontract.guidance.profile.apiStyle` to choose the API examples an
agent should produce. This is guidance only; it does not change generation.

The `rpc-action` value means **action-oriented HTTP contract examples**. It does
not mean the service implements a generic RPC framework. Use it for endpoints
such as `/v1/bookings/{bookingId}/confirm`,
`/v1/payments/refunds/{refundId}/process`, or a real JSON-RPC surface when one
exists.

| Style | Choose this when | Sample path | Sample component |
|---|---|---|---|
| `pragmatic-rest` | You want predictable REST without strict methodology overhead. | `/v1/orders/{orderId}/items` | `Order`, `CreateOrderBody` |
| `resource-oriented` | You follow resource hierarchy and standard methods closely. | `/v1/publishers/{publisherId}/books/{bookId}` | `Book`, `ListBooksResponse` |
| `json-api` | Clients expect JSON:API document, relationship, and sparse-field conventions. | `/articles/1/relationships/comments` | `ArticleResource`, `ArticleRelationship` |
| `odata` | Consumers need OData-style query, filtering, and metadata conventions. | `/Products?$filter=price gt 10` | `ProductEntity`, `ProductCollection` |
| `rpc-action` | The HTTP contract is action-first, command-like, or includes a real RPC endpoint; this does not require an RPC framework. | `/v1/bookings/{bookingId}/confirm` | `ConfirmBookingRequest`, `BookingConfirmationResult` |
| `graphql-http` | HTTP mainly carries GraphQL operations. | `/graphql` with operation `GetOrder` | `GraphqlError`, `GetOrderVariables` |
| `hypermedia-rest` | Clients navigate links and state transitions from representations. | `/v1/orders/{orderId}` with `links.cancel` | `OrderLinks`, `OrderRepresentation` |
| `webhook-callback` | The contract documents callbacks or externally delivered HTTP events. | `/webhooks/order-created` | `OrderCreatedWebhook`, `WebhookAck` |
| `mixed` | Multiple HTTP styles are intentional and documented by surface. | `/v1/orders` and `/graphql` | Style-specific names per surface |

## Concrete snippets

### `pragmatic-rest`

Use resource paths and conventional operations without forcing one strict REST
school.

```yaml
api: 3.1.0
paths:
  /v1/orders/{orderId}:
    get:
      operationId: getOrder
      summary: Get order
      responses:
        "200":
          description: Order returned.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Order"
components:
  schemas:
    Order:
      type: object
      required: [id, status]
```

### `resource-oriented`

Use nested resources, stable identifiers, and standard list/get/create/update/delete
operations.

```yaml
api: 3.1.0
paths:
  /v1/publishers/{publisherId}/books/{bookId}:
    get:
      operationId: getPublisherBook
      summary: Get publisher book
      parameters:
        - name: publisherId
          in: path
          required: true
          schema: { type: string }
        - name: bookId
          in: path
          required: true
          schema: { type: string }
```

### `json-api`

Use JSON:API document envelopes, resource objects, attributes, and relationships.

```yaml
api: 3.1.0
paths:
  /articles/{articleId}/relationships/comments:
    get:
      operationId: listArticleCommentRelationships
      summary: List article comment relationships
components:
  schemas:
    ArticleResource:
      type: object
      required: [type, id, attributes]
      properties:
        type: { const: articles }
        id: { type: string }
        relationships:
          $ref: "#/components/schemas/ArticleRelationships"
```

### `odata`

Use OData-style collection names and query parameters for filtering, expansion,
and selection.

```yaml
api: 3.1.0
paths:
  /Products:
    get:
      operationId: listProducts
      summary: List products
      parameters:
        - name: $filter
          in: query
          schema: { type: string }
        - name: $select
          in: query
          schema: { type: string }
        - name: $expand
          in: query
          schema: { type: string }
```

### `rpc-action`

Use action names when the operation is a business command, not natural resource
CRUD.

```yaml
api: 3.1.0
paths:
  /v1/reports:generate:
    post:
      operationId: generateReport
      summary: Generate report
      requestBody:
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/GenerateReportRequest"
      responses:
        "202":
          description: Report generation accepted
```

### `graphql-http`

Use one HTTP endpoint where request bodies carry GraphQL operations and variables.

```yaml
api: 3.1.0
paths:
  /graphql:
    post:
      operationId: executeGraphqlOperation
      summary: Execute GraphQL operation
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [query]
              properties:
                query: { type: string }
                variables: { type: object }
```

### `hypermedia-rest`

Use representations that include links or allowed state transitions clients can
follow.

```yaml
api: 3.1.0
components:
  schemas:
    OrderRepresentation:
      type: object
      required: [id, status, links]
      properties:
        id: { type: string }
        status: { type: string }
        links:
          type: object
          properties:
            cancel:
              $ref: "#/components/schemas/LinkAction"
```

### `webhook-callback`

Use inbound HTTP event contracts with explicit event names, payloads, and
acknowledgement responses.

```yaml
api: 3.1.0
paths:
  /webhooks/order-created:
    post:
      operationId: receiveOrderCreatedWebhook
      summary: Receive order-created webhook
      requestBody:
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/OrderCreatedWebhook"
      responses:
        "202":
          description: Webhook accepted
```

### `mixed`

Use separate surfaces when a product intentionally exposes more than one HTTP
style.

```yaml
api: 3.1.0
paths:
  /v1/orders:
    get:
      tags: [pragmatic-rest]
      operationId: listOrders
      summary: List orders
  /graphql:
    post:
      tags: [graphql-http]
      operationId: executeGraphqlOperation
      summary: Execute GraphQL operation
  /v1/reports:generate:
    post:
      tags: [rpc-action]
      operationId: generateReport
      summary: Generate report
```

## Guardrails

- Do not use `rpc-action` as proof that an application has implemented an RPC
  framework.
- If `apiStyle: mixed`, label which HTTP surface uses which style before adding
  examples.
- Keep path and component examples aligned to the selected directory structure
  style from `schema-layout-styles.rf.md`.
