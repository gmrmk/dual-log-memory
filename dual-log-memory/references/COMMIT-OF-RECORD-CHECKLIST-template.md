# Commit-of-record checklist template

Drop into `docs/decisions/COMMIT-OF-RECORD-CHECKLIST.md` at project
setup. This is the operational layer that makes the dual-log + sunset
architecture load-bearing.

## File content (verbatim â€” copy into project)

```markdown
# Commit-of-record checklist

Before any commit-of-record (work-block closure, milestone commit,
release tag), work through this checklist. Each item is a checkpoint.
Skipping an item is a process gap â€” record it in `GOVERNANCE-CATCHES.md`
against rule path *"CLAUDE.md > Commit-of-record checklist > item N"*.

## Pre-commit checklist

### 1. Hygiene check

Run the project's hygiene check (port + memory check, or equivalent
for non-code projects). Confirm the baseline. Kill stale listeners
BEFORE committing.

### 2. Index refresh + entry-delta (if using a vector memory store backend)

Verify the working directory is the project root, then run the memory
store's index command for the project namespace.

Surface the entry-delta in the commit body. `Entries filed: 0` means
investigate before committing.

### 3. Synthesis protocol â€” did anything work well this work-block?

After substantive work, ask:

> Did anything work well this work-block that should be recorded as an
> INSIGHT?

If yes, route it through the synthesis protocol:

1. State the conclusion: *"this worked because X."*
2. Ask the second-signal question: *"does the result transfer? Is it
   reusable beyond this local instance, or only useful here?"*
3. If transferable, write the insight BEFORE the commit.
4. If not, drop it.

This item is the architecture's weakest point. Without enforcement at
commit time, the insight log decays into filler by default.

### 4. Rule catches â€” what did rules catch this work-block?

Append entries to `docs/decisions/GOVERNANCE-CATCHES.md`:

```
YYYY-MM-DD | <rule path> | <one-line catch> | <fix-log ref or â€”> | <status>
```

Status: `open` | `mitigated` | `closed`.

### 5. Rule consultations â€” which rules were invoked?

Surface in the commit body which rules were *consulted* this
work-block (consulted = considered before acting):

> Rules consulted: Pre-write check (x3), Hygiene check (x1)

This is the denominator for the retirement audit. Self-reported.

### 6. Catch closure â€” any open catches resolved this work-block?

Scan `GOVERNANCE-CATCHES.md` for `open` entries that this work-block's
work has resolved. Update the status. Surface:

> Catches closed: YYYY-MM-DD <description> (open â†’ closed)

### 7. Orientation refresh (if you maintain an orientation file)

If this is a work-block closure (not a sub-task commit), update the
orientation file's current-state and next-moves sections BEFORE the
commit lands. Confirm in the body:

> Orientation refreshed: Y â€” current state reflects new commit

### 8. Review pass (substantial work-blocks)

For substantive work-block closures (above a set threshold): run an
external review (a review tool, peer review, etc.). Apply or explicitly
reject each finding before committing.

### 9. Open-catch escalation scan

Scan `GOVERNANCE-CATCHES.md` for entries with `open` status from 3+
work-blocks ago. Surface them as overdue. Either close them this
work-block or explicitly defer with written justification.

### 10. Final check

Before running `git commit`, briefly state:

> Pre-commit checklist complete. About to commit <X>. Entry-delta:
> <N>. Insights filed: <list or â€”>. Catches: <list or â€”>. Catches
> closed: <list or â€”>. Orientation: refreshed.

### 11. Attribution ledger entry append (work-block closures only)

If this work-block contributed substantive artifacts (fix log,
INSIGHT, rule change, shipped milestone/feature), append a new entry to
`docs/decisions/ATTRIBUTION-LEDGER.md` using the template at
`references/ATTRIBUTION-LEDGER-template.md`.

Three required parts per entry:

- **Inherited context** â€” what this session read from prior sessions'
  artifacts and applied operationally (bulleted list, each bullet cites
  the artifact path + the operational moment)
- **Work delivered** â€” what this session produced for later sessions
  (bulleted list of artifacts produced + optional free-form note to the
  next session)
- **Attribution** â€” specific prior-session work that was demonstrably
  load-bearing this session (short prose, evidenced â€” each note cites a
  specific artifact path AND a specific moment where it was load-
  bearing; generic acknowledgement is the failure mode this discipline
  blocks)

Skip item 11 IF: it is a sub-task commit (not a work-block closure),
an exploratory session with no substantive artifact, or the
attribution would be generic per the bar above. Better no entry than an
inaccurate one. See `SKILL.md` (attribution-ledger section) and
`references/ATTRIBUTION-LEDGER-template.md` for the full discipline.

## When to skip items

Items 7, 8, 9, 11 apply only to **work-block closures / milestone
commits**. For sub-task commits, items 1, 2, 4, 5, 6 are sufficient.
Item 3 applies whenever something worked well (not just at closures).
Item 10 applies always.

## Why this checklist exists

The dual-log + sunset architecture is good at turning incidents into
learning. The architecture review identified five structural gaps:

1. Synthesis protocol lacked enforcement â†’ solved by item 3
2. Orientation file drifted stale â†’ solved by item 7
3. Catch ledger lacked an invocation denominator â†’ solved by item 5
4. Caught failures lacked closure â†’ solved by items 4 + 6 + 9
5. Attribution capture lacked a write step â†’ solved by item 11

Skipping items = process drift = a recordable catch. Apply the
trust-but-verify check to the checklist itself.
```

## Customization notes

The checklist is **work-block agnostic** â€” "work-block" maps to a
milestone, sprint, research milestone, chapter (writing project), etc.
Replace `<project>` with your memory store namespace name or
equivalent.

Items 1 and 2 are backend-specific:

- **Filesystem-only backends:** skip item 2; item 1 is whatever
  hygiene the project needs (port check, dependency check, etc.)
- **Vector memory store backend:** item 2 is running the store's index
  command from the project root, with a working-directory check first
- **Notes app backend:** item 2 is "save the notes store + verify sync
  if it is cloud-synced"

Items 3â€“6 + 9 + 11 are backend-invariant â€” the dual-log + attribution
discipline is the same regardless of substrate. Item 11 (attribution
ledger entry append) writes a file at the path
`docs/decisions/ATTRIBUTION-LEDGER.md`; integration with retrieval layers (memory
store indexing, notes app queries) is optional and additive, not
required for the write step.

Item 7 (orientation refresh) is project-specific. Some projects
maintain a `FUTURE-ORIENTATION.md` or equivalent; others may not. If
the project has no such file, skip item 7 (and consider whether the
project would benefit from adding one).

Item 8 (review pass) depends on available tooling. For projects with a
built-in review tool, that tool fills this role; for other contexts,
substitute peer review, automated CI, etc.
