# Storage backends for the dual-log architecture

The dual-log architecture is backend-invariant. The synthesis
protocol, sunset rules, and category schema are the same regardless of
where entries live. This file describes pluggable memory backends â€”
the filesystem, a notes app, or a vector memory store â€” plus a hybrid
pattern that combines a filesystem source of truth with a search
index.

> **Pre-use verification â€” no exceptions.** This file documents
> storage backends as of 2026-05-26. Tool syntax and plugin behaviors
> evolve. Before following any instruction below, route the claim
> through the trust-but-verify process (see the trust-but-verify
> section in `SKILL.md`):
>
> 1. State the claim ("this command exists with these options").
> 2. Name the second signal (`<tool> --help`, vendor docs, current
>    plugin changelog).
> 3. Run the check. Capture the output.
> 4. Act only if verified. If the check contradicts the docs below,
>    stop and update this file before proceeding.
>
> This file was corrected once after initial drafting (fabricated
> commands were caught by user-enforced verification). The pattern of
> catch-then-correct is the skill's own first-class behavior. **The
> synthesis protocol applies to this file's claims as much as to your
> project's design choices. No exemptions for instructions written
> in-house.**

## Backend choice â€” when to pick which

| Backend | Best for | Tradeoffs |
|---|---|---|
| Filesystem (git) | Code projects, multi-contributor work, audit trails | Tied to the repo; no cross-project search |
| Vector memory store | Solo/duo work, cross-project semantic search | Personal index; doesn't ship with the repo |
| Notes app | Writers, researchers, note-centric workflow | Local to the notes store; needs a query plugin for the sunset audit |
| Hybrid | Want a git audit trail + semantic search | Two surfaces to keep in sync; a post-commit hook helps |

## Filesystem (default)

The default substrate, and the one used in the example project.

| Element | Location |
|---|---|
| Fix log | `docs/fixes/FIX-YYYY-MM-DD-<slug>.md` |
| Insight log | `docs/insights/{aesthetic,architectural,domain,process,postulate}/INSIGHT-YYYY-MM-DD-<slug>.md` |
| Catch ledger | `docs/decisions/GOVERNANCE-CATCHES.md` |
| Retired archive | `docs/decisions/RETIRED-GOVERNANCE.md` |
| Sunset audit query | Manual review of `GOVERNANCE-CATCHES.md` at the audit cadence |

**Setup:** Create the directories, drop in the templates from
`references/`, and paste the filesystem variant from
`CLAUDE-MD-snippets.md`.

**Discovery:**

```powershell
Get-ChildItem docs\insights\ -Recurse -Filter "INSIGHT-*.md" | Select-String "<topic>"
```

Or the equivalent `grep -r "<topic>" docs/insights/` on macOS/Linux.

## Vector memory store

For users with a vector memory store (an embedding-backed semantic
search layer). **A vector memory store is fundamentally a
semantic-search layer over filesystem content** â€” it does not replace
filesystem storage, it indexes existing markdown into a searchable
structure. The store's categories are typically detected from the
folder structure when the store is initialized; new entries are added
to the index by periodic indexing runs.

Operationally this means the "vector memory store backend" is the
filesystem PLUS periodic indexing. Many such stores have no direct way
to add a single entry with a custom title â€” entries are produced from
files.

| Element | Vector memory store mapping |
|---|---|
| Fix log | Files at `docs/fixes/FIX-YYYY-MM-DD-<slug>.md`, indexed into the project namespace under a `fixes` category |
| Insight log | Files at `docs/insights/<category>/INSIGHT-YYYY-MM-DD-<slug>.md`, indexed into categories auto-detected from the folders at init time |
| Catch ledger | File at `docs/decisions/GOVERNANCE-CATCHES.md`, indexed into the project namespace under a `decisions` category |
| Retired archive | File at `docs/decisions/RETIRED-GOVERNANCE.md`, indexed into the same category |
| Sunset audit query | Read `GOVERNANCE-CATCHES.md` directly (the source of truth) OR run a semantic search scoped to the project namespace and `decisions` category |

**Typical command surface.** Most vector memory stores expose roughly
this set of operations; confirm exact syntax against the store's own
`--help` before relying on any of it:

- A one-time setup/init command that detects categories from your
  folder structure.
- A periodic index command that adds new or changed entries. The
  project namespace usually defaults to the directory name and can be
  overridden.
- A status command that shows what has been indexed across namespaces
  and categories.
- A search command, typically with namespace, category, and
  result-count options.
- A session-start context load that returns a short orientation
  summary for a namespace.

Many stores **do not support date-bounded queries** as a search
option. For date-bounded queries, include date keywords in the query
string OR read the filesystem ledger directly for date-window
filtering.

**Many stores have no direct command to add a single entry.** Entries
are created by indexing. To capture a catch:

1. Append the entry to its file (e.g.,
   `docs/decisions/GOVERNANCE-CATCHES.md`).
2. Run the store's index command from the project root to refresh the
   index.
3. Or rely on a post-commit hook that indexes automatically (see the
   Hybrid section).

**Sunset audit via the store:** read the source-of-truth ledger
directly, OR run a semantic search scoped to the project namespace and
`decisions` category. Date-window filtering happens at the caller level
â€” by reading the filesystem ledger directly, or by including date
keywords in the search query string.

**Discovery for new work:** run a semantic search scoped to the project
namespace and the relevant category. The category name corresponds to
whatever the init step detected from your folder structure (e.g.,
`aesthetic` or `insights`, depending on the auto-detection for your
project layout).

**Caveat â€” namespace hygiene:** all index commands MUST run from the
project root. Verify the working directory before each run.
Contaminating a namespace by indexing from the wrong working directory
is the top failure mode for this backend, per the example project's
catch ledger entry of 2026-05-26.

**Reality check â€” store backend â‰ˆ hybrid:** because a vector memory
store is fundamentally an indexing layer (not a primary store), the
"store backend" is operationally identical to the "Hybrid" backend
below. The distinction is framing â€” whether the store is the PRIMARY
discovery surface (this section) or a SECONDARY mirror (Hybrid
section). Both rely on the filesystem as the source of truth.

### Validation â€” the empirical case for embedding-backed retrieval

Filesystem-only is the default backend. Adding a vector memory store
adds semantic search on top â€” a retrieval layer that makes the
failure-class shape of fix-log entries searchable across command
domains AND across symptom vocabularies that share zero keywords.

The first cross-domain demonstration landed 2026-05-28 in the example
project: a semantic search with new-failure keywords
(`"OOM memory build process verify check"`) returned, as its top
semantic match at cosine 0.481, a catch-ledger entry written for a
completely different failure (a comment-placement build break, written
2 days prior). Zero keyword overlap. The retrieved entry's documented
fix shape was exactly the recovery pattern needed for the new failure.

The retrieval mechanism â€” **embedding cosine similarity over
failure-class descriptions** â€” is the load-bearing piece that makes
the architecture's transferability claim operational. Without the
embedding layer, the fix logs are files; with it, they are records
retrievable by failure-class shape.

This is why the `What went well` and `Next time` halves in
`references/FIX-template.md` are required: those halves carry the
failure-class shape information that the embedding indexes for
cross-domain retrieval. See that file for the operational mechanics.

### Substrate halves â€” storage and retrieval can fail independently

Even with a vector memory store, the architecture has two layers:

| Layer | Substrate | Failure mode | Recovery |
|-------|-----------|--------------|----------|
| Storage | `docs/fixes/` + `docs/insights/` + `GOVERNANCE-CATCHES.md` files on disk | Disk corruption, git loss, deletion | Filesystem restore, git history |
| Retrieval | The store's vector index + embedding model | Index corruption, embedding-runtime failure, out-of-memory | Re-index from the storage layer, repair tooling |

The storage half is the source-of-truth record. The retrieval half is
an index built FROM it. When the retrieval half fails â€” as it did in
the example project on 2026-05-28 with an embedding-runtime memory
allocation issue â€” the storage half remains durable and the system
continues to function. New entries land in their filesystem paths; a
future session reads them via filesystem glob/grep; the retrieval layer
rebuilds in a dedicated repair session.

**Practical implication:** never let retrieval-half unavailability
block the storage-half write. The session's INSIGHT belongs on disk
regardless of whether the store can index it that night. Filesystem
first, retrieval next, semantic search when both are healthy.

This is the recovery pattern documented in the example project's fix
log for the embedding-runtime memory-allocation failure (under
`docs/fixes/`).

## Notes app

For users with a notes app that supports folders, frontmatter tags,
and a query plugin. Map the architecture onto folders + frontmatter
tags + queries.

| Element | Notes app mapping |
|---|---|
| Fix log | `<store>/Projects/<project>/Fixes/FIX-YYYY-MM-DD-<slug>.md` |
| Insight log | `<store>/Projects/<project>/Insights/{aesthetic,architectural,domain,process,postulate}/INSIGHT-YYYY-MM-DD-<slug>.md` |
| Catch ledger | `<store>/Projects/<project>/Governance/CATCHES.md` (query-plugin inline fields) |
| Retired archive | `<store>/Projects/<project>/Governance/RETIRED.md` |
| Sunset audit query | A query-plugin query (see below) |

**Frontmatter convention** (insights):

```yaml
---
tags: [insight, <category>, <project>, <topic-tags>]
type: insight
category: aesthetic
milestone-of-origin: <milestone label>
referenced-from:
  - "[[<git-commit-or-fix-link>]]"
  - "[[FIX-YYYY-MM-DD-<slug>]]"
date: YYYY-MM-DD
---
```

**Catch ledger as query-plugin inline fields** â€” each catch is a list
item:

```markdown
- **2026-05-26** :: rule:: `UNCERTAINTY PROTOCOL > Five gates > Pre-write gate` :: description:: `namespace contamination from wrong working directory` :: fix:: [[FIX-2026-05-26-namespace-contamination]]
```

**Sunset audit via the query plugin** â€” find catches in the last N
work-blocks:

````markdown
```query
TABLE rule, description, fix, date
FROM "Projects/<project>/Governance"
WHERE date >= date(today) - dur(N * <work-block-days> days)
SORT date DESC
```
````

Or find rules with zero catches:

````markdown
```query
LIST
FROM "Projects/<project>/Governance"
WHERE !contains(file.inlinks, this.file.link) AND contains(tags, "governance-rule")
```
````

**Discovery:** the notes app's built-in search plus quick switcher,
augmented by a query plugin or a semantic-search plugin.

**Setup:**

1. Create the folder structure under `Projects/<project>/`.
2. Drop the templates (`INSIGHT-template.md`, `FIX-template.md`) into a
   `Templates/` folder for use with a templating plugin.
3. Configure the query plugin (enable inline scripting if you use
   complex queries).
4. Optional: a semantic-search plugin for insight discovery; a diagram
   plugin for visual insights.

## Hybrid (filesystem + a memory store mirror)

The combined option â€” the filesystem stays git-tracked (the audit
trail ships with the code), and a memory store gets periodic syncs for
cross-project semantic search.

**Setup:**

1. The filesystem is primary (per the Filesystem section above).
2. Configure a post-commit hook to index new fixes/insights into the
   project namespace automatically.
3. The sunset audit runs against the filesystem ledger (the source of
   truth).
4. Cross-project insight search uses the memory store.

**Sync command** (runs from the project root â€” verify the working
directory first). Many index commands take a SINGLE directory
argument, so index `.` (the project root) to pick up everything, or
run the command once per subtree:

- Index the whole project (simplest): verify the working directory is
  the project root, then index `.` for the project namespace.
- OR target specific subtrees in separate passes: index
  `docs/insights` and `docs/fixes` for the project namespace.

**Hook configuration** (project-local `.git/hooks/post-commit` or via
`.claude/hooks/`):

```bash
#!/usr/bin/env bash
cd "$(git rev-parse --show-toplevel)"  # ensure the working directory is the project root
# Run the memory store's index command for the whole project here,
# scoped to the project namespace.
```

## Choosing per-element granularity

The architecture is layered. You don't have to choose one backend for
everything â€” different elements can live in different substrates:

- Fix log in the filesystem (git audit trail), insight log in a notes
  app (richer linking + plugin ecosystem)
- Catch ledger in a vector memory store (semantic search across past
  catches), retired archive in the filesystem (stable historical
  reference)
- Insights in the filesystem during active work, replicated to a notes
  app at project milestones for store integration

Match each element to where it benefits most. The synthesis protocol
applies regardless of substrate.

## Migration between backends

If you start with one backend and want to switch:

- **Filesystem â†’ vector memory store:** index `docs/` for the project
  namespace from the project root. This becomes a hybrid setup; remove
  the filesystem files only after verifying the store's search returns
  equivalent results.
- **Filesystem â†’ notes app:** copy `docs/insights/` and `docs/fixes/`
  into the notes store's `Projects/<project>/` subtree. Add the notes
  app frontmatter to each file (a templating plugin can batch this).
- **Vector memory store â†’ filesystem:** if the store has no export
  command (verify against its `--help`), migration requires either (a)
  querying the underlying index store directly to extract entry
  content, or (b) treating the store as a search-only index and keeping
  the filesystem files as the source of truth (the Hybrid pattern).
  Most users who start store-only later realize the filesystem is the
  right source of truth anyway â€” migrate by re-authoring fixes/insights
  as files, then indexing them.
- **Notes app â†’ filesystem:** copy notes out of the store, strip the
  notes-app-specific frontmatter, and retain the frontmatter common to
  the insight template format.

In all cases, verify each migration step against an independent signal
(count entries before and after, sample-search both substrates). The
UNCERTAINTY PROTOCOL's pre-write check applies to migrations
especially â€” they are the highest-blast-radius operations in this
domain.
