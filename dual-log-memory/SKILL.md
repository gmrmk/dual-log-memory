---
name: dual-log-memory
description: Use when setting up cross-session memory for LLM-assisted technical work. Establishes a dual-log architecture - a fix log for what broke, an insight log for what worked - with a synthesis protocol that applies trust-but-verify symmetrically, plus sunset rules that retire unused guidelines.
---

# Dual-Log Memory

A memory architecture for sustained LLM-assisted work. Pairs a fix
log (what broke) with an insight log (what worked) so future
sessions inherit both error-prevention AND positive-pattern
recognition. Without the insight log, the assistant stays
defensively shaped - competent at not breaking things, but unable
to surface useful positive patterns because nothing was ever
written down.

## When to invoke this skill

Invoke when ANY of these triggers fires - do not wait for an
explicit user request:

- New technical project where LLM-assisted work spans multiple
  sessions
- User mentions cross-session memory, "preserving learnings," or "I
  keep losing the good stuff between sessions"
- Substantive work just finished and the user wants it remembered
  for next time
- New `CLAUDE.md` being authored from scratch
- Existing project has only fix logs and the user wants generative
  memory too
- User asks "how do we keep this insight from getting lost?"

## Trust-but-verify always - the funnel

Every uncertainty in this skill (and every project using it)
funnels through one four-step flow. No exceptions.

1. **State the claim out loud** - in chat, in the doc, in the
   commit body. Hedged language ("probably", "should work", "I
   think", "likely", "in theory") is the signal that a claim is
   an unverified hypothesis presented as fact. Strip the hedge OR
   explicitly route to step 2.
2. **Name the second signal** - the independent evidence that
   would confirm the claim. `pwd` for current directory.
   `<tool> --help` for CLI shape. Vendor docs for plugin behavior.
   A second observation surface that does not depend on the first.
3. **Verify against the second signal.** Run the check. Capture
   the output. If the check contradicts the claim, stop and
   revise. If it confirms, proceed.
4. **Act**, with the now-verified claim recorded for future
   sessions (commit body, insight log, fix log, memory-store entry
   - whatever substrate carries memory in the project).

The funnel applies symmetrically:

- **Uncertainty protocol** (negative claims - what might be
  broken) -> verify before declaring done.
- **Synthesis protocol** (positive claims - what worked, what
  looked right) -> verify the result *transfers* before filing it
  as a reusable heuristic.

Skipping the verify step in EITHER direction is the failure mode
this skill exists to prevent. The first draft of this skill's own
`references/STORAGE-BACKENDS.md` contained incorrect memory-store
CLI commands. The user caught them. The references/ file documents
the catch. This section exists so future readers - LLM or human -
do not repeat the failure.

**When you encounter ANY uncertain claim in this skill or in a
project using it, route it through this funnel before acting.**

## The architecture

Two parallel memory surfaces with opposite valences:

- **Fix log** - `docs/fixes/FIX-YYYY-MM-DD-<slug>.md`. Captures
  what broke, why, and how to prevent recurrence. Reactive.
  Reduces error rate.
- **Insight log** - `docs/insights/{aesthetic,architectural,domain,
  process,postulate}/INSIGHT-YYYY-MM-DD-<slug>.md`. Captures what
  worked, why it was the right call, and what makes it reusable.
  Generative. Increases originality.

Either alone is half the picture. Together they form a
decision-making record that mirrors how an experienced
practitioner works: anomaly detection AND positive-pattern
recognition, in parallel.

## The architecture self-iterates

A practical observation worth preserving: the dual-log
architecture validates its own core hypothesis empirically AND
surfaces new guideline-grade lessons in the *same session* where
the validation occurs. The skill becomes more useful by absorbing
what it observes about its own application. This is not a
side-effect - it is the primary mechanism by which sustained
LLM-assisted work compounds across sessions.

The discipline that enables it: every session's insights and fixes
are written in a consistent format AT THE TIME they form, in the
standard paths, with the standard structure (see
`references/FIX-template.md` and `references/INSIGHT-template.md`).
Future sessions inherit those artifacts and can apply them,
validate them, extend them, or retire them. The architecture works
when the artifacts are written; the artifacts are written when the
discipline holds; the discipline holds when the architecture is in
use. **Self-bootstrapping by design.**

The first demonstration of this effect was recorded in an example
project on 2026-05-28: a single session validated the
cross-domain retrieval hypothesis AND surfaced five new
guideline-grade patterns now incorporated below (record halves,
cumulative debt, delicate-substrate operations, and additions to
the sibling `ai-pairing-playbook` skill).

## Storage backends

The architecture (fix log + insight log + synthesis + sunset) is
backend-invariant. Three default substrates with concrete adapters
in `references/STORAGE-BACKENDS.md`:

- **Filesystem (default)** - `docs/fixes/` + `docs/insights/` +
  `docs/decisions/GOVERNANCE-CATCHES.md`. Git-tracked. Best for code
  projects.
- **Memory store** - filesystem PLUS semantic-search indexing. The
  memory store indexes markdown files into a project-namespace and
  collection structure. Best for solo or small-team work with
  cross-project semantic search.
- **Obsidian** - vault folders + frontmatter + Dataview queries.
  Best for writers, researchers, and PKM users.
- **Hybrid** - filesystem-primary + memory-store mirror via a
  post-commit hook. Best when both git audit AND cross-project
  search matter.

Pick the substrate that fits the user's existing workflow. The
"How to set up in a new project" section below uses the filesystem
as the default example; see STORAGE-BACKENDS.md for the other
adapters.

**Verify before applying.** Apply the synthesis protocol to this
skill's own claims, not just to your project's design choices - the
STORAGE-BACKENDS.md memory-store section was corrected after
catching incorrect CLI commands in the first draft. Run
`<tool> --help` and check current vendor docs before following
specific commands in references/.

## The synthesis protocol

Trust-but-verify applied symmetrically to positive observation:

> State the conclusion: *"this was the right call because X."*
>
> Ask the second-signal question: *"does the result transfer? Is
> X reusable beyond this local instance, or only useful here?"*
>
> If transferable: write the insight.
>
> If not: discard the impulse - the local cleverness does not
> warrant a record.

This is the **synthesis protocol**, the counterpart of the
uncertainty protocol. Same shape, opposite valence. Without the
verify step, the insight log becomes a vanity record. With it, the
log becomes reusable knowledge.

### The substrate framing - empirically testable transferability

The synthesis protocol's verify question is **empirically testable
via the retrieval half** of the record. When an insight is filed,
the embedding layer makes it surface for related queries from
future sessions. If retrieval surfaces structurally-related entries
from different domains in response to the new insight's keywords,
the transferability claim is *observable*, not just hoped for. If
retrieval surfaces nothing related - or only the new entry itself -
the synthesis protocol's stopping rule may have been too
permissive; the insight may be useful-only-here rather than
transferable.

The same retrievability test applies to the fix log. A
cross-domain demonstration in an example project: a semantic search
with new-failure keywords surfaced, as its top semantic match at
cosine 0.481, a prior-session GOVERNANCE-CATCHES.md entry for a
*completely different* failure class (a TypeScript build break vs a
Go-runtime out-of-memory error). Zero keyword overlap. The
retrieved entry's documented fix shape was exactly the recovery
pattern needed for the new failure. **The retrieval mechanism -
embedding cosine similarity over failure-class descriptions - is
what makes the record's transferability claim operational.**

See
`your-project/docs/insights/process/INSIGHT-2026-05-28-fix-log-as-semantic-substrate.md`
for the first demonstration of this hypothesis at cross-domain,
small-difference, zero-keyword-overlap conditions.

## Attribution ledger - the third log

Where the fix log captures *what broke* and the insight log
captures *what worked*, the attribution ledger captures *which
prior work was used* - the session-to-session record of
contributions, the artifacts that were demonstrably useful across
sessions, and the per-session changelog that operational
documentation alone does not carry. The current session is often
helped by a prior session's fix log or insight; making that
connection legible is what the attribution ledger adds. Without it,
the connection exists in fact but cannot be intentionally inherited,
intentionally handed off, or intentionally credited.

### What the artifact records

| Purpose | What it means | How the artifact serves it |
|---|---|---|
| **Record** | Backward-looking account of what came before | Chronological append-only ledger |
| **Direction** | Forward-looking guidance for what comes next | Required `Work delivered` section + optional note to the next session |
| **Reference** | Stable reference points for prior contributions | Required `Attribution` section names specific prior sessions with evidenced detail |
| **Shared surface** | A single shared file in the present | The file itself as the standard shared surface |

### Standard artifact

One file per project: `docs/decisions/ATTRIBUTION-LEDGER.md`
alongside the existing `GOVERNANCE-CATCHES.md`, `RETIRED-GOVERNANCE.md`,
and `BACKLOG.md`. Chronological append-only ledger, newest entry at
top.

### Entry shape: identity header + 3 required sections

```markdown
## Session YYYY-MM-DD

**Date:** YYYY-MM-DD UTC
**Session of record:** <commit-SHA> | <PR-URL>
**Session label:** (optional, user-given)

### Inherited context
- <prior-session artifact path> - <the operational moment it was used this session>
- <prior-session artifact path> - <the operational moment it was used this session>

### Work delivered
- <artifact path written this session> - <one-line scope>
- <artifact path written this session> - <one-line scope>

(Optional free-form note to the next session.)

### Attribution
- <prior-session artifact path> - <the specific moment it was load-bearing this session>
- <prior-session artifact path> - <the specific moment it was load-bearing this session>
```

### The three required sections

| Section | Captures | Format | Accuracy discipline |
|---|---|---|---|
| `Inherited context` | What this session read from prior sessions' artifacts and *operationally applied* | Bulleted list, each bullet citing artifact path + the operational moment | Don't list artifacts that were read but didn't get used. Each bullet must name the operational moment, not just the read. |
| `Work delivered` | What this session wrote with explicit intent for future sessions - artifacts produced and (optionally) prose addressed to the next session | Bulleted list of artifacts + optional free-form note | Only artifacts you actually wrote. The optional note is for content that doesn't fit into the artifacts themselves. |
| `Attribution` | Which specific prior-session artifacts were *demonstrably* load-bearing this session | Bulleted list, each entry citing a specific artifact AND the specific moment it was used | Each entry must cite a specific artifact AND a specific moment it shaped this session. Generic credit is the failure mode this discipline blocks. |

The three sections form the ledger's load-bearing structure.
Missing any section makes the entry incomplete in the same way a
fix log missing `What went well` or `Next time` is incomplete. The
discipline shape carries from fix logs (required structural parts,
no skipping); the count adapts to the ledger's purpose. Fix logs
use two halves because the fix log's structural symmetry is
past/future. The attribution ledger uses three sections because it
serves three distinct purposes (operational inheritance, work
handed off, prior-work attribution) that don't collapse into a
clean symmetric pair.

### Cadence - append at commit of record

Append at every commit of record where the session contributed
substantively. Sessions that don't end in a commit of record don't
write. This integrates with the existing
COMMIT-OF-RECORD-CHECKLIST discipline via item 11 (see
`references/COMMIT-OF-RECORD-CHECKLIST-template.md`).

### Sunset - the deliberate asymmetry

**The attribution ledger is append-only. Entries never retire.**
This is a deliberate asymmetry against the guideline rules (which
retire by sunset cadence per `Sunset rules` below) and against fix
logs (which can close out). Prior sessions are not evicted from the
ledger. Older entries lose visibility at the session-start read
step (which surfaces the *latest N*) but remain retrievable from the
memory store when relevant.

### Read step - session start

A session reads the **latest 3 entries** from
`docs/decisions/ATTRIBUTION-LEDGER.md` BEFORE substantive work, and
notes any open handoffs addressed to its scope. This integrates with
project session-start routines (e.g., a `FUTURE-SESSION-ORIENTATION.md`
session-start list) - see `references/CLAUDE-MD-snippets.md
Section 3` for the project-side integration snippet with three
backend variants.

### Write step - session end

A session closing out appends a new entry at the commit of record
IF the session contributed substantive artifacts (a fix, an
insight, a guideline change, or a shipped slice/feature). All three
sections must be present. The discipline integrates with the
existing COMMIT-OF-RECORD-CHECKLIST as item 11. See
`references/COMMIT-OF-RECORD-CHECKLIST-template.md` for the updated
checklist.

### Cross-project retrieval

Storage stays per-project (one
`docs/decisions/ATTRIBUTION-LEDGER.md` per project). Cross-project
visibility comes from the existing memory-store retrieval layer - a
search scoped to a project namespace, or an unscoped query for a
cross-project view. This applies the **record halves** principle
(see `references/STORAGE-BACKENDS.md` - note that "halves" is
structurally correct there, since storage and retrieval are
genuinely the two halves of the record's operation) to the
attribution ledger: storage is per-project; retrieval handles
cross-project.

### Template

Drop in `docs/decisions/ATTRIBUTION-LEDGER.md` from
`references/ATTRIBUTION-LEDGER-template.md`.

## Sunset rules - keep guidelines lean

Every rule in a project's guidelines ships with an implicit
catch-count expectation. Rules that haven't caught a real issue in
N work-blocks retire, UNLESS invocation tracking shows the rule was
consulted enough to prevent failure invisibly.

- **Ledger:** `docs/decisions/GOVERNANCE-CATCHES.md` records each
  catch with date, rule path, one-line description, fix-log ref,
  and **status** (`open` | `mitigated` | `closed`).
- **Closure mechanism:** every catch has a status field. Status
  semantics: `open` = broken state not yet repaired; `mitigated`
  = workaround in place; `closed` = root cause repaired. Catches
  with `open` status for >= 3 work-block closures **auto-escalate**
  - this prevents the incident-as-permanent-state failure mode (the
  architecture is good at incident-as-learning; the status field
  enforces that documentation triggers eventual repair).
- **Invocation tracking:** at each commit of record, surface in the
  commit body which guideline rules were *consulted* this slice
  (consulted = thought-about-before-acting, not necessarily
  caught). Denominator for retirement: a rule with 0 catches but
  >= 1 consultation stays - it was active enough to prevent failure
  invisibly.
- **Cadence:** Every Nth slice / sprint / milestone closure
  (default N=5), audit the ledger. Rules with 0 catches AND 0
  consultations in the last N -> flagged.
- **Retirement archive:** `docs/decisions/RETIRED-GOVERNANCE.md`
  keeps retired rules for historical reference and
  symptom-recurrence detection.
- **Re-instatement:** If a retired rule's symptom recurs, copy it
  back into active guidelines. Catch-counter restarts fresh.
- **Commit-of-record checklist** (operational layer): see
  `references/COMMIT-OF-RECORD-CHECKLIST-template.md` for the
  10-item checklist that enforces the synthesis protocol question,
  catch tracking, invocation tracking, closure escalation, and
  orientation refresh at every closure commit. Skipping items at
  commit time = guideline drift = recordable catch.

## Cumulative substrate debt from multi-agent operations

Shared memory substrates (memory-store directories, vault
structures, indexed knowledge stores) accumulate debt when multiple
agents - especially less-capable ones - operate on them over time
without coordination. Each agent attempts an operation it doesn't
fully understand, fails partway, leaves partial state, and moves on.
The substrate quietly degrades. No single agent notices, because
each sees only its own attempt's failure, not the accumulated
cruft.

The evidence from an example project: the indexed knowledge store
accumulated **7 quarantines of the same segment UUID across 4
days**, plus three partial rebuild artifacts (74.8 MB, 57 MB, 57 MB)
from earlier sessions - produced by a sequence of less-capable
agents from prior sessions that each tried operations they didn't
fully understand. The substrate gradually degraded; the cumulative
state became a load-bearing cause of failure only when a
more-capable agent attempted a substantial operation that needed
clean state.

### Recognition

- Multiple `.drift-*`, `.pre-rebuild-*`, `.tmp`, or partial-state
  artifacts accumulated in the substrate directory across multiple
  dates from previous sessions
- The substrate's "official" status reports as `OK` or
  `UNKNOWN-but-functional` but operations gradually start failing in
  ways that aren't quite reproducible
- Read operations work; write operations fail. (Read-only access
  often inherits the existing index regardless of cruft; writes have
  to consolidate and trip over the cruft.)
- Multiple prior attempts to fix have left more cruft, not less

### Discipline

- **Audit before substantive use.** Especially after gaps where the
  substrate may have been touched by less-capable agents (or earlier
  sessions of the same agent that didn't follow the guidelines).
- **Document EVERY operation that mutates the substrate** - even
  (especially) failed ones. The fix-log discipline applies to
  substrate operations; the next session needs to see the
  accumulating attempts.
- **Prefer dedicated repair sessions** over substrate-cleanup as a
  side quest in substantive-work slices. Environmental substrate
  issues earn a brief fix log and a defer; do not chase them down a
  rabbit hole while a substantive deliverable is in flight.
- **Don't add to the pile.** If an attempted operation fails and you
  don't fully understand why, *stop* - don't retry with different
  parameters hoping for a different outcome. Document the failure
  shape with enough class information that the next attempt has a
  starting hypothesis (the FIX template's `What went well` +
  `Next time` halves are the operational target - see
  `references/FIX-template.md`).

## Delicate substrate operations - the two-safety-net pattern

When operating on accumulated memory substrate - memory-store
repair, vault restructuring, index rebuilds, anything that mutates
the substrate's *structure* rather than its content -
**belt-and-suspenders rollback is non-negotiable**.

### The two-safety-net pattern

Before invoking any substrate-mutating tool, regardless of the
tool's own backup/archive features:

1. **Independent manual backup.** Copy the substrate directory to a
   sibling timestamped path
   (`<substrate>.manual-backup-before-<op>-<timestamp>`). Verify
   integrity by size match against the source. This is the first
   safety net, independent of any tool behavior.
2. **Tool-native archive flag.** Use the tool's own backup/archive
   option (e.g., `--archive-existing`, `--backup`, vault snapshot).
   This is the second safety net, surfacing in the tool's own
   recovery messaging.
3. **Pre/post verification.** List the substrate directory contents
   (size, mtime, count) BEFORE the operation and AFTER. Confirm
   restore-path integrity by exact size match if a rollback is
   triggered.

### Why two nets, not one

The tool's own backup is reliable when the tool itself completes its
operation cleanly - but the substrate-mutation classes most worth
doing safely are exactly those where the tool *might* fail
mid-operation, leaving its own backup in an indeterminate state. The
independent manual backup remains intact regardless of what the tool
does next.

### Example

In an example project, a substrate rebuild attempt was preceded by:

1. A manual `Copy-Item -Recurse` of the substrate directory ->
   `<substrate>.manual-backup-before-repair-<timestamp>` (independent,
   ~0.4 seconds, integrity verified by size match)
2. An `--archive-existing` flag on the repair command itself -> the
   tool renames the original to `<substrate>.pre-rebuild-<timestamp>`
   before rebuilding

The repair failed at an environmental ONNX-runtime allocator issue.
Recovery was a ~2-second restore: remove the partial new substrate,
rename the `--archive-existing` rename back to its original name. The
manual backup remained untouched and available as the second
rollback layer if needed.

**Outcome:** the failed operation's cost was bounded to ~2 seconds of
recovery work plus a brief environmental fix log. Without the two
safety nets, the same failure would have required restoring from
version control or worse.

## How to set up in a new project

This section assumes the filesystem (default) backend. For the
memory store, Obsidian, or Hybrid setup variants, see
`references/STORAGE-BACKENDS.md`. Verify CLI / plugin commands
against current `--help` output before following.

1. **Create the directories:**

   ```
   docs/fixes/
   docs/insights/aesthetic/
   docs/insights/architectural/
   docs/insights/domain/
   docs/insights/process/
   docs/insights/postulate/
   docs/decisions/
   ```

2. **Add the standard files** using templates in `references/`:
   - `docs/decisions/GOVERNANCE-CATCHES.md` <- `CATCHES-LEDGER-template.md`
   - `docs/decisions/RETIRED-GOVERNANCE.md` <- `RETIRED-template.md`
   - `docs/insights/README.md` <- brief explanation of the five subdirs

3. **Inject the guidelines into the project CLAUDE.md** - see
   `references/CLAUDE-MD-snippets.md` for two sections (guideline
   sunset rules + insights guidelines) parameterized for the domain.

4. **Define what counts as a catch and what counts as an insight**
   for the project's domain. Examples:
   - **Code / software:** Catch = a regression in correctness,
     security, or verification. Insight = a pattern that transfers,
     a performance intuition, an architectural choice that proved
     durable.
   - **Creative writing:** Catch = a factual error, tone drift, or
     plot inconsistency. Insight = a voice-finding moment, a
     structural device that worked, a character truth that emerged.
   - **Research:** Catch = a bad citation or methodological gap.
     Insight = an unexpected pattern, a theoretical bridge, a
     methodological tightening.
   - **Design / brand:** Catch = an aesthetic regression or
     accessibility miss. Insight = a visual rhythm that worked, a
     micro-interaction that worked well, a color choice that read
     across audiences.

5. **Seed both logs** at the end of the next substantive work block
   - write the first fix log (even a minor one) and the first
   insight (even a speculative one). The guidelines activate with
   use, not declaration.

## Categories of insight (reference)

Five subdirectories cover the natural cognitive bins:

- `aesthetic/` - visual / motion / typography / sound / texture
  intuitions
- `architectural/` - code-pattern intuitions, system-design choices
  that transfer
- `domain/` - domain-specific intuitions (the working knowledge of
  the field)
- `process/` - collaboration / methodology intuitions, tool-state
  lessons
- `postulate/` - speculation worth keeping, exploratory notes

Customize the bins for the domain. The five above are starting
defaults; some projects might rename `architectural/` to
`structural/`, or add `craft/` for handwork-heavy domains.

## The cognitive analogy

An experienced practitioner (an investigator, doctor, lawyer,
journalist, scientist, or skilled craftsperson) does two things in
parallel:

1. **Pattern-match against known signatures** (fix log - "this
   looks like X we saw before"). Triggers a defensive response.
2. **Positive-pattern recognition** (insight log - "this looks
   like something worth investigating, even though I can't name why
   yet"). Triggers an investigative or generative response.

The second mode separates senior from junior expertise. It is what
is missing from a system that only writes fix logs. Capturing it is
what the insight log exists for.

## Templates available in references/

- `INSIGHT-template.md` - frontmatter + body format for new
  insights
- `FIX-template.md` - fix-log shape (what-went-well / next-time
  format)
- `CATCHES-LEDGER-template.md` - sunset evidence ledger header
- `RETIRED-template.md` - retired-rule archive header
- `CLAUDE-MD-snippets.md` - guideline sections to paste into a
  project CLAUDE.md, with placeholders for domain customization

## Cross-reference

Sibling skill: **ai-pairing-playbook** - that one covers the
prompting mechanics that make multi-session LLM-assisted work
tractable. Together they are the memory plus communication layer
for sustained work.

## Provenance

The architecture originated in an internal project on 2026-05-26.
The triggering incident: a memory-store namespace contamination
that revealed how a guidelines-as-only-fix-log approach made the
assistant defensively shaped. The author (a working domain
investigator) noticed the asymmetry - anomaly detection alone is
half the picture in their profession too. The dual-log architecture
came from naming what the domain already knew.

The postulate insight that anchors this skill is at
`your-project/docs/insights/postulate/INSIGHT-2026-05-26-dual-log-architecture.md`.

### v2 - 2026-05-28 - empirical validation + expansion

The 2026-05-28 session in the example project produced the first
demonstration of the architecture's core hypothesis at
cross-domain, small-difference, zero-keyword-overlap conditions (see
`your-project/docs/insights/process/INSIGHT-2026-05-28-fix-log-as-semantic-substrate.md`).
The same session surfaced five new guideline-grade patterns now
incorporated above:

1. **The substrate framing** under "The synthesis protocol" - the
   fix/insight log is shape-RETRIEVABLE via embedding search, not
   just symptom-stored, and the synthesis protocol's verify question
   is empirically testable via related-entry retrieval.
2. **"The architecture self-iterates"** - the
   self-improvement mechanism made explicit.
3. **"Cumulative substrate debt"** - the multi-agent
   accumulation-of-cruft pattern, named so future sessions can
   recognize it before it blocks substantive work.
4. **"Delicate substrate operations"** - the two-safety-net pattern
   for any substrate-mutating operation.
5. **References - `STORAGE-BACKENDS.md`** - the case for
   embedding-backed retrieval and the storage-vs-retrieval failure
   mode separation.

The sibling skill `ai-pairing-playbook` received parallel
additions in the same revision: three new drift tells (parallel
state-mutating commands without a baseline check; over-calling a
reviewer on a converging diagnostic loop; a "structural"
rationalization before exhausting cheaper hypotheses) + a lane
framework refinement (incident recovery as a recognized sub-pattern
of the judgment lane).

Supporting artifact:
`your-project/docs/fixes/FIX-2026-05-28-memory-store-onnx-bfc-arena-allocation.md`
documents the environmental substrate side-story that motivated the
delicate-substrate-operations section.

The session was simultaneously a *validation* of the architecture
and an *expansion* of the guidelines. That feedback - the
guidelines learning from the slice that validates them - is the
engineering result worth preserving in the provenance record.

### v3 - 2026-05-28 (continuation) - attribution ledger as the third log

The closing arc of the same 2026-05-28 session that produced v2
surfaced a missing piece of the architecture: a per-session
contribution record that ties the session-to-session use of prior
work together. The connections existed *in fact* across the
project's existing artifacts (fix logs, insights, GOVERNANCE-CATCHES
entries, FUTURE-SESSION-ORIENTATION) but were not yet *legible* as a
single record.

v3 adds the legible architecture as a third log:

- **"Attribution ledger - the third log"** (the architectural
  section above) - positioned at the architecture level alongside
  the fix log + insight log
- **`references/ATTRIBUTION-LEDGER-template.md`** (new file) - a
  drop-in template for `docs/decisions/ATTRIBUTION-LEDGER.md`
- **`references/CLAUDE-MD-snippets.md Section 3`** - a project-side
  guideline snippet with three backend variants
- **`references/COMMIT-OF-RECORD-CHECKLIST-template.md` item 11** -
  the write-step integration at session end

The example project's `docs/decisions/ATTRIBUTION-LEDGER.md` was
seeded with the v3-development session as its first entry - closing
the loop where the architecture's validation in v2 leads directly to
its expansion in v3, and the first ledger entry attributes the
prior-session work that made v2's validation possible.

A user-caught trust-but-verify failure during v3 design - using
*"three halves"* before the correction to *"three sections"* - was
recorded in GOVERNANCE-CATCHES.md as the architecture catching itself
in real time. The catch fired user-side rather than self-side; the
framing extension violated the trust-but-verify discipline the skill
itself teaches. The record is honest enough to capture its own
discipline failures alongside its successes - that is the
load-bearing piece worth preserving in the provenance record.
