# Fix log template

Drop into `docs/fixes/FIX-YYYY-MM-DD-<slug>.md`. No frontmatter —
flat markdown.

## Format

```markdown
# FIX: <one-line symptom>

## Symptom

What failed. Where. How it surfaced. Concrete signals (error
messages, output samples, observable state).

## Root cause

The actual fault. Verified, not guessed. If there's a deeper cause
beneath the immediate cause, document both (the immediate one + the
structural one).

## Fix

The change that resolved it. If the fix is partial or deferred, say
so explicitly.

## What went well

- Signals that fired correctly
- Protocol checks that caught related issues
- Recovery steps that worked
- Anything useful that came out of the failure (e.g., the failure
  prompted a guideline update or insight)

## Next time

- Earlier signal that would have caught it
- Check to add or tighten
- Knowledge to propagate (skill update, guideline update, doc update)
- If the catch was user-reported rather than caught by an automated
  check, note what check-strengthening would let an automated check
  catch it next time
```

## When to write a fix log — required triggers

Write a fix log when any of these fire:

- Test failure that took non-trivial effort to diagnose
- Build failure rooted in a misunderstanding (not pure environment
  noise)
- Behavior that diverged from expected in a way you didn't predict
- An issue caught by the user that an automated check should have
  caught
- Anything where a future maintainer would benefit from the record

## When NOT to write a fix log

Do not write a fix log for:

- Pure environmental noise (package-manager timing, environment
  quirks, out-of-memory) — note it in chat, move on
- Trivial typo fixes that don't reflect a reasoning error
- Bugs that happened, were diagnosed in one step, and have no
  transferable lesson

## Structural requirements — no exceptions

The "what went well / next time" halves are required. Missing either
half means the entry is incomplete — rewrite before the session ends.
An incomplete fix log degrades the fix log the same way an unverified
insight degrades the insight log — see `SKILL.md` (trust-but-verify
section) for the symmetric discipline.

## Why the structure matters

The "what went well" half forces an honest assessment of what the
process actually did. The "next time" half forces the guidelines to
evolve. Without both, the fix log becomes either a blame record or a
vague apology — neither useful to a future maintainer. Skipping either
half erodes the catch-ledger evidence over time, which corrupts the
sunset audit, which compounds rule bloat. The structural rigor is
load-bearing.

## The shape-carrier role — what the retrieval layer indexes

The `What went well` and `Next time` halves are also the
**failure-class shape carriers** — they are what makes a fix log
*retrievable* across command domains and symptom vocabularies when
the fix log sits on top of an embedding-search backend (a vector
memory store or semantic-search plugin). This is not bureaucratic
documentation overhead.

A fix log that documents only the symptom (`## Symptom`) and the
patch (`## Fix`) is **keyword-retrievable only** — it can't transfer
across surfaces. The same fix log with rigorous `What went well` +
`Next time` halves articulates the *class* beneath the surface symptom
(what was concurrent; what allocator failed; what check didn't fire;
what assumption was violated; what shape of recovery worked). That
class information is what the embedding indexes for cross-domain
retrieval.

### Concrete demonstration

In an example project, a session's semantic search with new-failure
keywords (`"OOM memory build process verify check"`) returned, as its
top semantic match at cosine 0.481, a 2-days-prior catch entry for a
completely different failure (a comment-placement build break — written
for a different command, a different language runtime, a different
allocator). Zero keyword overlap. The retrieved entry's documented fix
shape was the exact recovery pattern needed.

The match happened because the older entry's `What went well` and
`Next time` halves articulated the failure-class shape
(*"the verify check is fragile to interactions it doesn't directly
exercise"*), not just the surface symptom (*"comment placement in a
return statement"*). The embedding picked up the class signature
across the two entries.

### Operational implication

When writing the `What went well` and `Next time` halves, **write to
the class, not just to the symptom**. Articulate:

- What checks fired correctly and which one didn't (class:
  check-coverage)
- What concurrent resources were under contention (class:
  resource-coordination)
- What assumption was violated and what should have verified it
  (class: trust-but-verify gap)
- What earlier signal would have prevented it (class:
  detection-lead-time)
- What process change would generalize to the failure class (class:
  guideline-evolution-target)

The pattern: each bullet says something true about the class, not just
true about this incident. A future session searching for a *different*
incident in the same class will find this entry. That is the
load-bearing piece. See the example insight on the fix log as a
semantic substrate (under `docs/insights/process/`) for a worked
demonstration.
