# Catches ledger template

Drop into `docs/decisions/GOVERNANCE-CATCHES.md` at project setup.
Append to the "## Catches" section over time.

## File content (verbatim â€” copy into project)

```markdown
# Catches ledger

Lightweight evidence trail for the sunset-rules retirement audit (see
`CLAUDE.md` sunset-rules section). Append when a rule catches a real
issue â€” however the catch happened: by an automated check, by user
report, or surfaced retroactively in review. The point is evidence,
not blame.

## Format

```
YYYY-MM-DD | <rule path in CLAUDE.md> | <one-line catch description> | <fix-log ref or â€”> | <status>
```

Pipe-separated. No pipes inside any field. Keep descriptions to one
line; richer context belongs in the linked fix-log.

**Status** is one of:

- `open` â€” the underlying broken state is not yet repaired
- `mitigated` â€” workaround in place; root cause not fully resolved
- `closed` â€” root cause repaired; the catch is purely historical

**Escalation rule:** entries with `open` status for >= 3 work-block
closures auto-escalate. At each commit-of-record, scan for `open`
entries from 3+ work-blocks ago; surface them as overdue. Either close
this work-block or explicitly defer with new written justification
appended to the entry.

## Consultations log

Alongside catches, surface in each commit-of-record body which rules
were *consulted* this work-block (consulted = considered before
acting, not necessarily caught). This is the denominator for
retirement decisions â€” a rule with 0 catches but >= 1 consultation
stays. Format:

> Rules consulted: Pre-write check (x3), Hygiene check (x1)

Consultations are tracked in commit bodies, not in this ledger (too
noisy for the ledger; commit history is sufficient).

## Catches

(empty â€” first catch goes here)
```

## How entries work â€” strict format

Each catch entry has four fields, pipe-separated. The format is
load-bearing â€” sunset audits depend on it.

1. **Date of catch** (YYYY-MM-DD)
2. **Rule path in CLAUDE.md** (e.g., "UNCERTAINTY PROTOCOL > Five
   gates > Pre-write gate")
3. **One-line description** of what got caught
4. **Reference to the fix-log** if one was written (â€” if not)

Pipes inside fields will break parsing. If a description needs detail,
link the fix-log instead. Do not invent your own delimiter; do not
nest entries; do not omit fields. When in doubt about whether to
append an entry, append â€” over-recording is cheap, under-recording
corrupts the audit.

## Why the ledger matters

The sunset cadence (every Nth work-block, default 5) audits this
ledger. Rules with 0 catches in the last N entries are flagged for
retirement. The ledger gives the audit cheap evidence; without it,
retirement decisions are guesswork.

The format is intentionally minimal â€” heavy structure would make
appending burdensome, which would mean entries don't get written,
which would mean the audit has no evidence. A cheap-to-write ledger
beats a structured-but-empty one.

## Example seed entry

```
2026-05-26 | UNCERTAINTY PROTOCOL > Five gates > Pre-write gate | the memory-store index command ran from the wrong working directory (`.claude/` instead of project root) and contaminated the example project's namespace with thousands of global-config entries. The pre-write check would have caught it via one working-directory check. Caught by user report instead. | FIX-2026-05-26-index-namespace-contamination.md
```
