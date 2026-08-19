# Flow Documentation

Use flow notation when a doc needs to show order, responsibility, gates, or allowed state transitions.

## Simple Flow

Use one compact arrow flow when the process is mostly linear:

```text
🕐 intake -> [researcher] -> 📝 draft -> ⏸ HUMAN APPROVES -> ✅ ready -> [implementer] -> review -> done
```

Rules:

- Keep state names short and concrete.
- Use `[role-or-agent]` for the actor responsible for a transition.
- Label human decision gates explicitly, for example `⏸ HUMAN APPROVES`.
- Keep emojis optional and functional; use them for state scanning, not decoration.
- Put the flow near the top of workflow or lifecycle docs before detailed steps.

## Complex Flow

Use Mermaid when the process branches, loops, or has failure paths:

```mermaid
flowchart LR
  intake["intake"] --> research["researcher"]
  research --> draft["draft plan"]
  draft --> approval{"Human approves?"}
  approval -->|yes| ready["ready"]
  approval -->|changes requested| draft
  ready --> implement["implementer"]
  implement --> review["review"]
  review --> done["done"]
```

Add short transition rules below the diagram when an AI must know what is forbidden:

- Do not enter implementation until the approval gate is satisfied.
- If review finds missing context, return to draft instead of continuing.
- If a blocker appears, stop and record the blocker instead of guessing.

## When to Avoid Diagrams

Avoid diagrams when a numbered list is clearer. If there is no meaningful state change, gate, or actor handoff, write concise steps instead.
