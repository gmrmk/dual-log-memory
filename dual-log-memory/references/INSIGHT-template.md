# Insight template

Drop into `docs/insights/<category>/INSIGHT-YYYY-MM-DD-<slug>.md`.

## Filename

```
INSIGHT-YYYY-MM-DD-<slug>.md
```

Categories: `aesthetic` / `architectural` / `domain` / `process` /
`postulate` (customize for the project).

## Frontmatter

```yaml
---
tags: [<category>, <topic-1>, <topic-2>, <topic-3>]
referenced-from:
  - commit: <sha-or-"unstaged">
  - fix: docs/fixes/FIX-YYYY-MM-DD-<slug>.md  # optional, when insight responds to a fix
  - decision: docs/decisions/<file>.md  # optional, when insight informs an arch decision
milestone-of-origin: <work-block label — milestone number, sprint, etc.>
---
```

## Body structure (suggested, not enforced)

```markdown
# <Short noun phrase title>

## The pattern

What was the situation. Concrete. Specific. Include the user's actual
words if relevant.

## What worked

The reusable, generative quality the work captured. State it plainly.
This section is more reflective than the execution-grade sections.

## The transferable principle

The reason this insight earns its space in the log. Apply the
synthesis protocol's verify question here:

> Does the result transfer? Is the approach reusable beyond this local
> instance, or is it only useful here?

If the answer is yes, name the principle. List 2-3 concrete extensions
where the principle would apply.

## What this insight is NOT

(Optional but useful) Pre-empt over-application. Bound the claim.

## Home in the guidelines

(Optional) If the insight earned a rule in CLAUDE.md, name it. If it
earned a catch ledger entry, link it.

## Open questions

(Optional) Forward-looking notes. What you don't yet know about this
insight. What a future maintainer should revisit.
```

## Body register

The open-questions section allows you to:

- Note an observation plainly without fully resolving it
- Cross-reference related work
- Write longer than execution-grade prose where it adds value

It is never permission to:

- Skip the verify step ("does the result transfer?") — this step is
  required and routes through `SKILL.md` (trust-but-verify section)
- Write filler entries
- Capture a local trick as if it were transferable

**Synthesis protocol stopping rule (no exceptions):** *if you cannot
articulate why the result transfers, the insight is not ready. Hold
it. Write it only when it is clear.* Filing an unverified insight
degrades the insight log the same way filing an unverified fix degrades
the fix log — both undermine the reusable-knowledge integrity the skill
exists to protect.
