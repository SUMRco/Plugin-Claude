# async schema Style Examples

Use `kontract.guidance.profile.asyncStyle` to choose the async
examples an agent should produce. This is guidance only; it does not change
generation.

| Style | Choose this when | Sample channel/address | Sample message |
|---|---|---|---|
| `command-event` | You separate imperative commands from past-tense events. | `cmd.billing.invoices.create`, `evt.billing.invoices.created` | `CreateInvoiceCommand`, `InvoiceCreatedEvent` |
| `event-driven` | Services primarily publish facts that subscribers react to. | `billing.invoice.created` | `InvoiceCreated` |
| `request-reply` | Messaging models query/reply or command/reply interactions. | `qry.catalog.products.get` | `GetProductQuery`, `ProductReply` |
| `cloud-events` | Events must follow CloudEvents envelope semantics. | `com.example.invoice.created` | `InvoiceCreatedCloudEvent` |
| `mixed` | Multiple messaging styles are intentional and documented by channel family. | `cmd.*`, `evt.*`, and CloudEvents topics | Names match each family |

## Concrete snippets

### `command-event`

Separate imperative commands from fact events and name the reply path explicitly.

```yaml
async: 3.0.0
channels:
  createInvoice:
    address: cmd.billing.invoices.create
    messages:
      createInvoiceCommand:
        $ref: "#/components/messages/CreateInvoiceCommand"
  invoiceCreated:
    address: evt.billing.invoices.created
    messages:
      invoiceCreatedEvent:
        $ref: "#/components/messages/InvoiceCreatedEvent"
operations:
  createInvoice:
    summary: Create invoice
    description: Requests creation of an invoice for the supplied billing data.
    action: receive
    channel:
      $ref: "#/channels/createInvoice"
  publishInvoiceCreated:
    summary: Publish invoice created
    action: send
    channel:
      $ref: "#/channels/invoiceCreated"
```

### `event-driven`

Publish facts that subscribers can react to without coupling to the producer
workflow.

```yaml
async: 3.0.0
channels:
  invoiceCreated:
    address: billing.invoice.created
    messages:
      invoiceCreated:
        $ref: "#/components/messages/InvoiceCreated"
operations:
  publishInvoiceCreated:
    summary: Publish invoice created
    description: Notifies subscribers after an invoice is created.
    action: send
    channel:
      $ref: "#/channels/invoiceCreated"
```

### `request-reply`

Model query or command messages together with the reply channel and payload.

```yaml
async: 3.0.0
channels:
  getProduct:
    address: qry.catalog.products.get
    messages:
      getProductQuery:
        $ref: "#/components/messages/GetProductQuery"
  getProductReply:
    address: qry.catalog.products.get.reply
    messages:
      productReply:
        $ref: "#/components/messages/ProductReply"
operations:
  getProduct:
    summary: Get product
    description: Returns product details on the reply channel.
    action: receive
    channel:
      $ref: "#/channels/getProduct"
    reply:
      channel:
        $ref: "#/channels/getProductReply"
```

### `cloud-events`

Wrap events in CloudEvents-compatible metadata when consumers expect that
envelope.

```yaml
async: 3.0.0
channels:
  invoiceCreated:
    address: com.example.invoice.created
    messages:
      invoiceCreatedCloudEvent:
        $ref: "#/components/messages/InvoiceCreatedCloudEvent"
operations:
  publishInvoiceCreated:
    summary: Publish invoice created
    description: Publishes an invoice-created fact using the CloudEvents envelope.
    action: send
    channel:
      $ref: "#/channels/invoiceCreated"
components:
  messages:
    InvoiceCreatedCloudEvent:
      payload:
        type: object
        required: [specversion, type, source, id, data]
        properties:
          specversion: { const: "1.0" }
          type: { const: com.example.billing.invoice.created }
          source: { type: string }
          data:
            $ref: "#/components/schemas/InvoiceCreated"
```

### `mixed`

Keep message families explicit when one system has commands, events, and
request/reply contracts.

```yaml
async: 3.0.0
channels:
  createInvoice:
    address: cmd.billing.invoices.create
  invoiceCreated:
    address: evt.billing.invoices.created
  getInvoice:
    address: qry.billing.invoices.get
operations:
  createInvoice:
    summary: Create invoice
    action: receive
    channel:
      $ref: "#/channels/createInvoice"
  publishInvoiceCreated:
    summary: Publish invoice created
    action: send
    channel:
      $ref: "#/channels/invoiceCreated"
  getInvoice:
    summary: Get invoice
    action: receive
    channel:
      $ref: "#/channels/getInvoice"
components:
  messages:
    CreateInvoiceCommand: {}
    InvoiceCreatedEvent: {}
    GetInvoiceQuery: {}
```

## Guardrails

- If `asyncStyle: mixed`, label which channel family uses which style before
  adding examples.
- Keep channel and message examples aligned to the selected directory structure
  style from `schema-layout-styles.rf.md`.
- Do not move async schema roots only because the messaging style changed; profile
  values are guidance-only.
