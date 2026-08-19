# Writing Descriptions

Descriptions are how AI tools discover and select the right doc. A good description states **what the doc contains** and **when to use it**, in **third person**, with **specific key terms**.

## Rules

1. **Third person only.** The description is injected into context; first or second person breaks discovery.
   - Good: `"Atomic write helpers, managed block markers, and pruning logic for SUMR renderers."`
   - Bad: `"This document describes..."` / `"I help you..."` / `"Use this to..."`

2. **What + when.** Include what the doc covers and when it is relevant.
   - Good: `"Test isolation rules, temp dir pattern, and integration test approach. Use when writing CLI tests."`
   - Bad: `"Testing guidelines."` — too vague, no trigger

3. **Specific key terms.** So the AI can match the user's query. Avoid restating the filename.
   - Good: `"Naming, import ordering, type discipline, and Biome rules for the SUMR CLI."`
   - Bad: `"TypeScript overview."` / `"TypeScript."`

4. **Avoid:** Meta phrasing (`"this document..."`, `"the following guide..."`), vague standalone labels (`"overview"`, `"best practices"`), first/second person, empty filler.

## YAML Safety

Descriptions containing `: `, `#`, `[`, `]`, or `{{` **must** be wrapped in double quotes:

```yaml
# Bad — unquoted colon causes YAML parse error
description: Config schema: migrations and deprecation codes.

# Good
description: "Config schema: migrations and deprecation codes. Use when changing config fields."
```

Always quote descriptions. It is the safest default and causes no harm.

## Length

Aim for under 80 characters. Clarity over strict length — two short sentences are fine when one trigger phrase isn't enough.
