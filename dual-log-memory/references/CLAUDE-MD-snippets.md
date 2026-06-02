# CLAUDE.md snippets for dual-log-memory adoption

Sections to paste into a project's `CLAUDE.md` when adopting this
skill. Three backend variants per section - pick the one that
matches your storage substrate. See `STORAGE-BACKENDS.md` for the
full adapter specs.

## Common to all variants

Before pasting, replace these placeholders:

- `<N>` -> retirement-audit cadence (default 5 work-blocks)
- `<work-block N closure>` -> first audit trigger (e.g., "Slice 11
  closure", "Sprint 5 closure", "Chapter 5 review")
- `<activation-date>` -> today's date in YYYY-MM-DD
- `<project>` -> memory-store project namespace OR Obsidian vault
  subpath
- `<example * insight title>` -> one-liner per category appropriate
  to your domain (see example-project entries below)

Example-project entries for the 5 categories (a data-visualization
project):

- aesthetic: *"why the pulse animation reads as breathing"*
- architectural: *"per-phase layer-id defeats deck.gl memoization"*
- domain: *"a sample field combination IS the signature"*
- process: *"build-tool and OS process IDs are dual truths"*
- postulate: *"what if the customer saw their own reputation score?"*

---

# Section 1: Guideline sunset rules

Paste after the project's "drift watch" / "anti-behaviors" section,
before the memory section.

## Filesystem variant (default)

````markdown
## Guideline sunset rules

Every rule in these guidelines ships with an implicit catch-count
expectation. Rules that haven't caught a real issue in <N>
work-blocks retire, UNLESS invocation tracking shows the rule
was consulted enough to prevent failure invisibly.

### Catch-tracking ledger

When a rule catches an issue, append to
`docs/decisions/GOVERNANCE-CATCHES.md`:

```
YYYY-MM-DD | <rule path> | <one-line catch> | <fix-log ref or -> | <status>
```

Status: `open` | `mitigated` | `closed`.

### Closure mechanism for catches

Status semantics:

- `open` - broken state not yet repaired
- `mitigated` - workaround in place; root cause not resolved
- `closed` - root cause repaired; catch is purely historical

Catches with `open` status for >= 3 work-block closures
auto-escalate. At each commit of record, scan for `open` entries
from 3+ work-blocks ago; surface as overdue. Close them this
work-block or explicitly defer with new written justification
appended to the entry.

### Invocation tracking

At each commit of record, surface in the commit body which
guideline rules were *consulted* this work-block (consulted =
thought-about-before-acting, not necessarily caught):

> Guidelines consulted: Pre-write gate (x3), Hygiene routine (x1)

Denominator for retirement: a rule with 0 catches but >= 1
consultation stays.

### Retirement cadence

Every <N>th work-block closure (commit of record), audit the
ledger:

- Rules with >= 1 catch OR >= 1 consultation in last <N> -> keep
- Rules with 0 catches AND 0 consultations in last <N> ->
  flagged. Either reinstated with new justification OR moved
  to `docs/decisions/RETIRED-GOVERNANCE.md`.

### Re-instatement

If a retired rule's symptom recurs, the recurrence fix-log
surfaces it. Reinstate by copying back. Catch-counter restarts
fresh.

### Commit-of-record checklist (operational layer)

See `docs/decisions/COMMIT-OF-RECORD-CHECKLIST.md` (drop from
`references/COMMIT-OF-RECORD-CHECKLIST-template.md`). The
10-item checklist enforces synthesis protocol + catch tracking
+ invocation tracking + closure escalation + orientation
refresh at every commit of record. Skipping items = guideline
drift = recordable catch.

### First retirement audit

Triggered at **<work-block N closure>** - <N> work-block
closures forward from guideline activation at <activation-date>.
````

## Memory-store variant

Use when the memory store is the primary discovery surface on top
of filesystem-stored guideline content. (The memory store is
fundamentally filesystem-plus-indexing - see `STORAGE-BACKENDS.md`
for why.)

````markdown
## Guideline sunset rules

Every rule in these guidelines ships with an implicit catch-count
expectation. Rules that haven't caught a real issue in <N>
work-blocks retire, UNLESS invocation tracking shows the rule
was consulted enough to prevent failure invisibly.

### Catch-tracking ledger

Append catches to `docs/decisions/GOVERNANCE-CATCHES.md` (the
authoritative source of truth - same format as the filesystem
variant):

```
YYYY-MM-DD | <rule path> | <one-line catch> | <fix-log ref or -> | <status>
```

Status: `open` | `mitigated` | `closed`.

After appending, refresh the searchable index from the project
root:

```bash
pwd  # verify the current directory is the project root before indexing
<memory-store> index . --namespace <project>
```

Or rely on a post-commit hook to auto-index - see
`STORAGE-BACKENDS.md - Hybrid` for setup.

### Closure mechanism for catches

Status semantics:

- `open` - broken state not yet repaired
- `mitigated` - workaround in place; root cause not resolved
- `closed` - root cause repaired; catch is purely historical

Catches with `open` status for >= 3 work-block closures
auto-escalate. At each commit of record, scan for `open` entries
from 3+ work-blocks ago; surface as overdue.

### Invocation tracking

At each commit of record, surface in the commit body which
guideline rules were *consulted* this work-block (consulted =
thought-about-before-acting):

> Guidelines consulted: Pre-write gate (x3), Hygiene routine (x1)

Denominator for retirement: a rule with 0 catches but >= 1
consultation stays.

### Retirement cadence

Every <N>th work-block closure, audit the catches via the
authoritative ledger OR semantic search:

```bash
# Authoritative (filesystem):
cat docs/decisions/GOVERNANCE-CATCHES.md

# Semantic search (memory store) - if no --since flag exists,
# include date keywords in the query string or read the ledger
# directly for date-window filtering:
<memory-store> search "<rule path>" --namespace <project> --collection decisions
```

- Rules with >= 1 catch OR >= 1 consultation in last <N> -> keep
- Rules with 0 catches AND 0 consultations in last <N> ->
  flagged. Move to `docs/decisions/RETIRED-GOVERNANCE.md` with date
  and reason. Re-index after.

### Commit-of-record checklist (operational layer)

See `docs/decisions/COMMIT-OF-RECORD-CHECKLIST.md` (drop from
`references/COMMIT-OF-RECORD-CHECKLIST-template.md`). The 10-item
checklist enforces synthesis protocol + catch tracking +
invocation tracking + closure escalation + orientation refresh at
every commit of record. Skipping items = guideline drift =
recordable catch.

### Current-directory hygiene

ALL `<memory-store> index` commands run from the project root.
Verify `pwd` first.

### First retirement audit

Triggered at **<work-block N closure>**.
````

## Obsidian variant

````markdown
## Guideline sunset rules

Every rule in these guidelines ships with an implicit catch-count
expectation. Rules that haven't caught a real issue in <N>
work-blocks retire, UNLESS invocation tracking shows the rule
was consulted enough to prevent failure invisibly.

### Catch-tracking ledger (Obsidian)

Append to `<vault>/Projects/<project>/Governance/CATCHES.md` as a
Dataview inline-field list item:

```markdown
- **YYYY-MM-DD** :: rule:: `<rule path>` :: description:: `<one-line>` :: fix:: [[FIX-YYYY-MM-DD-<slug>]] :: status:: open
```

Status: `open` | `mitigated` | `closed`.

### Closure mechanism for catches

Status semantics:

- `open` - broken state not yet repaired
- `mitigated` - workaround in place; root cause not resolved
- `closed` - root cause repaired; catch is purely historical

Catches with `open` status for >= 3 work-block closures
auto-escalate. A Dataview query for overdue `open` entries at each
commit of record:

```dataview
TABLE rule, description, fix, date
FROM "Projects/<project>/Governance"
WHERE status = "open" AND date < date(today) - dur(<3 * work-block-days> days)
```

### Invocation tracking

At each commit of record, surface in the commit body which
guideline rules were *consulted* this work-block:

> Guidelines consulted: Pre-write gate (x3), Hygiene routine (x1)

Denominator for retirement: a rule with 0 catches but >= 1
consultation stays.

### Retirement cadence (Obsidian)

Every <N>th work-block closure, run a Dataview audit query:

```dataview
TABLE rule, description, fix, date, status
FROM "Projects/<project>/Governance"
WHERE date >= date(today) - dur(<N * work-block-days> days)
SORT date DESC
```

- Rules with >= 1 catch OR >= 1 consultation in last <N> -> keep
- Rules with 0 catches AND 0 consultations in last <N> ->
  flagged. Move to `<vault>/Projects/<project>/Governance/RETIRED.md`
  with date and reason.

### Re-instatement

If a retired rule's symptom recurs, the recurrence FIX note
surfaces it. Reinstate by copying back. Catch-counter restarts
fresh.

### Commit-of-record checklist (operational layer)

See `<vault>/Projects/<project>/Governance/COMMIT-OF-RECORD-CHECKLIST.md`
(drop from `references/COMMIT-OF-RECORD-CHECKLIST-template.md`).
The 10-item checklist enforces synthesis protocol + catch
tracking + invocation tracking + closure escalation + orientation
refresh at every commit of record. Skipping items = guideline
drift = recordable catch.

### First retirement audit

Triggered at **<work-block N closure>**.
````

---

# Section 2: Insights guidelines

Paste after the project's memory section, before skill discipline.

## Filesystem variant (default)

````markdown
## Insights guidelines

Counterpart to `docs/fixes/`. Where fixes record what broke,
insights record what worked - patterns that worked, intuitions
that were right, speculations worth keeping. Error logs make the
assistant safer. Insight logs make it more useful. Both are
required.

### Location and format

```
docs/insights/
  aesthetic/      <- "<example aesthetic insight title>"
  architectural/  <- "<example architectural insight title>"
  domain/         <- "<example domain insight title>"
  process/        <- "<example process insight title>"
  postulate/      <- "<example postulate insight title>"
```

Filename: `INSIGHT-YYYY-MM-DD-<slug>.md`. Frontmatter: `tags`,
`referenced-from`, `slice-of-origin`. Body: free-form, permitted
to speculate.

### When to write an insight

After substantive work, ask:

- Did anything **work well** in a way I'd want to remember?
- Is there a pattern that's reusable beyond this work-block?
- Did I note an extension worth capturing?

Yes to any -> write the insight. The diagnostic is articulation:
if the reason it worked can't be named, the insight isn't ready
yet.

### Pre-condition for novel design work

Before novel design work, search `docs/insights/` for adjacent
precedent. Most "new" tasks have prior reasoning worth
re-reading.

### Synthesis protocol (counterpart of the UNCERTAINTY PROTOCOL)

Trust-but-verify applies symmetrically to positive observation:

> State the conclusion: *"this was the right call because X."*
>
> Ask the second-signal question: *"does the result transfer?
> Is it reusable beyond this local instance, or only useful
> here?"*
>
> If transferable: write the insight. If not: discard the impulse.

Without the verify step, the insight log becomes a vanity record.
With it, the log becomes reusable knowledge.
````

## Memory-store variant

````markdown
## Insights guidelines

Counterpart to `docs/fixes/`. Where fixes record what broke,
insights record what worked - patterns that worked, intuitions
that were right, speculations worth keeping.

### Location and format

Insights live as markdown files (the filesystem is the source of
truth):

```
docs/insights/
  aesthetic/      <- "<example aesthetic title>"
  architectural/  <- "<example architectural title>"
  domain/         <- "<example domain title>"
  process/        <- "<example process title>"
  postulate/      <- "<example postulate title>"
```

Filename: `INSIGHT-YYYY-MM-DD-<slug>.md`. Frontmatter: `tags`,
`referenced-from`, `slice-of-origin`. Body: free-form, permitted
to speculate.

The memory store indexes these files into the project namespace
`<project>` (collection names auto-detected from the folder
structure during setup). Re-index after creating new insights:

```bash
pwd  # verify the current directory is the project root
<memory-store> index . --namespace <project>
```

### When to write an insight

(Same triggers as the filesystem variant - worked well, reusable,
speculation worth keeping.)

### Pre-condition for novel design work

Search for precedent before novel work:

```bash
<memory-store> search "<topic>" --namespace <project> --collection <collection-name>
```

Where `<collection-name>` is whatever setup detected from your
folder structure.

### Synthesis protocol

(Same as the filesystem variant - verify transferability before
writing the file.)

### Current-directory hygiene

ALL `<memory-store> index` commands run from the project root.
Verify `pwd` first.
````

## Obsidian variant

````markdown
## Insights guidelines

Counterpart to the `Fixes/` folder. Where fixes record what broke,
insights record what worked - patterns that worked, intuitions
that were right, speculations worth keeping.

### Location and format (Obsidian)

`<vault>/Projects/<project>/Insights/{aesthetic,architectural,domain,process,postulate}/INSIGHT-YYYY-MM-DD-<slug>.md`

Frontmatter:

```yaml
---
tags: [insight, <category>, <project>, <topic-tags>]
type: insight
category: aesthetic
slice-of-origin: <slice>
referenced-from:
  - "[[<git-commit-or-fix-link>]]"
date: YYYY-MM-DD
---
```

Body: free-form, permitted to speculate. Use Obsidian wiki-links
liberally for connection density.

### When to write an insight

(Same triggers as the filesystem variant.)

### Pre-condition for novel design work

Search by tag `#insight` filtered by category, or use Smart
Connections / Dataview for semantic precedent.

### Synthesis protocol

(Same as the filesystem variant.)
````

---

# Section 3: Attribution-ledger guidelines

Paste after Section 2 (insights guidelines), before any
operational checklists. This is the third log - *which prior work
was used* - alongside the fix log (Section 1) and the insight log
(Section 2).

## Filesystem variant (default)

````markdown
## Attribution-ledger guidelines

The third log alongside the fix log (`docs/fixes/`) and the
insight log (`docs/insights/`). Captures *which prior work was
used* - session-to-session contributions, the artifacts that were
demonstrably load-bearing across sessions, and the per-session
changelog of prior work that shaped this project. See
`dual-log-memory SKILL.md - Attribution ledger - the third log`
for the architectural rationale and the purposes the ledger
serves.

### Standard artifact

One file: `docs/decisions/ATTRIBUTION-LEDGER.md`. Chronological
append-only ledger, newest entry at top. Three required sections
per entry: `Inherited context`, `Work delivered`, `Attribution`.
Drop the file shape from
`references/ATTRIBUTION-LEDGER-template.md`.

### Read step - session start

Read the latest <N> entries (default <N>=3) from
`docs/decisions/ATTRIBUTION-LEDGER.md` before substantive work.
Note any open handoffs addressed to your scope. Read more entries
if continuity matters for the work ahead.

### Write step - session end

At every commit of record (work-block closure), if this session
contributed substantively (a fix, an insight, a guideline change,
a shipped slice/feature), append a new entry using the template at
`references/ATTRIBUTION-LEDGER-template.md`. All three sections
(Inherited context + Work delivered + Attribution) must be present
with honest content per the discipline in the template.

### Sunset - none

The attribution ledger is append-only. Entries never retire. Prior
sessions are not evicted from the record. Older entries lose
visibility at the latest-<N> session-start read but remain
retrievable (via filesystem search, or the memory store if used).
````

## Memory-store variant

Same as the filesystem variant - `docs/decisions/ATTRIBUTION-LEDGER.md`
lives at its standard path and gets indexed into the project
namespace's `decisions` collection (alongside GOVERNANCE-CATCHES,
RETIRED-GOVERNANCE, FUTURE-SESSION-ORIENTATION). Cross-project
visibility comes from the memory store's existing retrieval layer
without additional infrastructure.

Add to the filesystem variant above:

````markdown
### Cross-project retrieval (memory store)

Per-namespace query:

```bash
<memory-store> search "attribution <topic>" --namespace <project>
```

Cross-namespace (unscoped) query for a cross-project view:

```bash
<memory-store> search "attribution <topic>"
```

Current-directory hygiene applies - `<memory-store> index`
invocations follow the existing current-directory verification rule
per `STORAGE-BACKENDS.md`. This is the **record halves** principle
(storage per-project, retrieval handles cross-project) - see
`STORAGE-BACKENDS.md`.
````

## Obsidian variant

````markdown
## Attribution-ledger guidelines

The third log alongside the fix log (`Fixes/`) and the insight log
(`Insights/`). Captures *which prior work was used* - see
`dual-log-memory SKILL.md - Attribution ledger - the third log`
for the architectural rationale.

### Standard artifact (Obsidian)

`<vault>/Projects/<project>/Governance/ATTRIBUTION-LEDGER.md` -
chronological append-only, newest entry at top. Three required
sections per entry (`Inherited context` + `Work delivered` +
`Attribution`).

### Read step - session start

Open `ATTRIBUTION-LEDGER.md`, read the latest <N> entries (default
<N>=3). Dataview can surface the latest N via a query if preferred:

```dataview
TABLE file.mtime
FROM "Projects/<project>/Governance/ATTRIBUTION-LEDGER"
SORT file.mtime DESC
LIMIT 3
```

### Write step - session end

At every commit of record (or an Obsidian-equivalent milestone),
append a new entry. All three sections required, no exceptions.

### Sunset - none

Append-only. Entries never retire.

### Cross-project retrieval (Obsidian)

Use vault-wide search (`Cmd/Ctrl+Shift+F`) or Dataview
cross-folder queries to surface ledger entries from multiple
projects.
````

---

## Customization checklist - MUST complete before pasting lands

Before the guideline snippet you pasted counts as active, you
MUST:

1. **Replace** all `<placeholders>` with project-specific values.
   Unreplaced placeholders in a live CLAUDE.md are a leak and will
   be treated as such by any reader.
2. **Customize** the 5 example titles for your domain.
3. **Choose** your retirement cadence (default 5 work-blocks).
   Decide deliberately - too short retires rules before they earn
   their keep; too long lets dead rules bloat the guidelines.
4. **Verify** your storage backend is set up per
   `STORAGE-BACKENDS.md`. Run the verification commands from that
   file BEFORE relying on the snippet. The synthesis protocol
   applies to the backend setup itself (see
   `SKILL.md - Trust-but-verify always`).
5. **Seed** the first catch and first insight to activate the
   guidelines - they activate with use, not declaration. A
   CLAUDE.md section with no catches in the ledger is theoretical,
   not load-bearing.
