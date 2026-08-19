# Mission Flow Config

Mission flow is repo configuration in `sumr.yaml`; runtime state stays in `.sumr-cache/mission`.

```yaml
mission:
  tracker:
    provider: <work-provider>
  git:
    provider: <repository-provider>
    prMode: ask
  flow:
    preset: standard-delivery
    steps:
      - uses: plan.create
        advance: auto
      - uses: plan.approve
        advance: human
```

Use only known action IDs. Do not invent actions, shell commands, graph edges, or tracker mutations.

Transition policies:

- `auto`: continue when the action is already satisfied.
- `ask`: ask before continuing.
- `human`: stop until explicit human approval.
- `manual`: wait for a command, report, or user action to satisfy the step.

When a mission starts, the active flow is snapshotted into mission state. Later YAML edits should not silently rewrite older missions.
