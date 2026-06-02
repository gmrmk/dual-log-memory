# Retired rules archive template

Drop into `docs/decisions/RETIRED-GOVERNANCE.md` at project setup.

## File content (verbatim â€” copy into project)

```markdown
# Retired rules archive

Rules retired via the sunset cadence (`CLAUDE.md` sunset-rules
section). Retained for historical reference and to detect symptom
recurrence. A retired rule can be reinstated if its failure mode
returns â€” see CLAUDE.md for the reinstatement procedure.

## Format

```
## YYYY-MM-DD â€” <rule name>

**Original location:** <section path in CLAUDE.md at retirement time>
**Retirement reason:** <0 catches in last N work-blocks | superseded by <new rule> | architectural change made obsolete | etc.>
**Original text:**

> <verbatim block>

**Reinstatement trigger:** <what symptom would bring this rule back>
```

## Retired

*None yet. First retirement audit triggers at <work-block N closure>.*
```

## When to retire â€” ALL conditions must hold

A rule retires at the audit cadence ONLY when ALL three of these are
true:

- Zero catches in the last N work-blocks (default N=5)
- No active reason exists why the symptom would still occur (e.g., the
  architectural risk it guards against is moot in the current
  architecture)
- A maintainer (or the assistant, with explicit user approval) agrees
  the rule has earned its retirement

Any single condition failing blocks retirement. Premature retirement
that loses a still-needed rule is the failure mode this gate prevents â€”
see `SKILL.md` (trust-but-verify section) for the discipline that
governs the retirement decision itself (verify each condition against
an independent signal before acting).

## When to reinstate

A retired rule reinstates when ANY of these fires:

- Its specific symptom recurs (the recurrence fix-log surfaces this)
- The architectural context shifts back to making the risk relevant
- A new failure mode resembles the original closely enough that the
  rule's discipline would have helped

Reinstatement copies the rule back into active rules verbatim from the
archive. The catch counter restarts fresh. Do not modify the rule on
reinstatement â€” the original text earned its place; if the new context
needs different discipline, write a new rule instead.

## Why retired-but-archived (not deleted)

A retired rule contains evidence about a past failure class. Future
maintainers reading the archive can recognize a recurring symptom
faster if the prior rule's text is preserved. Deletion would lose
institutional knowledge; archival keeps it accessible without burdening
the active rule set.
