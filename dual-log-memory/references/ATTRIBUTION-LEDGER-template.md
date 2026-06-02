# Attribution-ledger template

Drop into `docs/decisions/ATTRIBUTION-LEDGER.md` at project setup.
This is the third log in the dual-log architecture (alongside the
fix log at `docs/fixes/` and the insight log at `docs/insights/`).
See `SKILL.md - Attribution ledger - the third log` for the
architectural rationale and the purposes the artifact serves.

The attribution ledger is a per-session contribution changelog. It
records which prior-session work each session used, what each
session delivered, and which prior artifacts were demonstrably
load-bearing.

## File header (copy into ATTRIBUTION-LEDGER.md at first creation)

```markdown
# Attribution ledger

A per-session contribution changelog. Append-only record of
sessions that contributed substantively to this project. Newest
entries at top.

**Read step (session start):** read the latest 3 entries before
substantive work. Note any open handoffs addressed to your scope.

**Write step (session end):** append a new entry at the commit of
record if this session contributed substantive artifacts (a fix,
an insight, a guideline change, a shipped slice/feature). All three
sections must be present.

**Sunset:** entries never retire. Older entries lose visibility at
the session-start latest-3 read but remain retrievable when
relevant.

---
```

## Entry shape (copy and fill at each new entry)

```markdown
## Session YYYY-MM-DD

**Date:** YYYY-MM-DD UTC
**Session of record:** <commit-SHA> | <PR-URL>
**Session label:** <optional, user-given>

### Inherited context
- `<path/to/prior-session-artifact>` - <the operational moment it
  was used this session>
- `<path/to/prior-session-artifact>` - <the operational moment it
  was used this session>

### Work delivered
- `<path/to/artifact-written-this-session>` - <one-line scope>
- `<path/to/artifact-written-this-session>` - <one-line scope>

<Optional free-form note to the next session - what you want them
to know that doesn't fit in the artifacts themselves.>

### Attribution
- `<path/to/prior-session-artifact>` - <the specific moment it was
  load-bearing this session: name the file path AND the specific
  incident where the prior work shaped this session>
- `<path/to/prior-session-artifact>` - <same evidenced detail>
```

## The three required sections - what each captures and the accuracy discipline

### `Inherited context`

**Captures:** what this session read from prior sessions' artifacts
and **operationally applied**.

**Format:** bulleted list. Each bullet cites the artifact path and
the operational moment it was used.

**Accuracy discipline:** don't list artifacts that were read but
didn't actually get used. The bar is *"I read this AND I applied it
during this specific moment."* If you read it but it didn't shape
anything you did, skip the bullet. The section measures operational
inheritance, not a reading list.

### `Work delivered`

**Captures:** what this session wrote with explicit intent for
future sessions - artifacts produced this session, plus optional
prose addressed to the next session.

**Format:** bulleted list of artifacts + optional free-form note.

**Accuracy discipline:** only artifacts you *actually wrote* this
session. The optional note is for content that doesn't fit into the
artifacts themselves (open questions you didn't resolve, context
for why an artifact landed the way it did, warnings about adjacent
work).

### `Attribution`

**Captures:** which specific prior-session artifacts were
*demonstrably* load-bearing this session.

**Format:** bulleted list, one entry per attributed artifact.
Factual register.

**Accuracy discipline - strictest of the three.** Each entry must
cite a specific artifact AND a specific moment it was used this
session. The bar:

- **Specific artifact path** (not "a prior fix log" - name the
  path)
- **Specific incident in this session** (not "it helped me" - name
  the moment, the failure, the recovery)
- **Specific causal chain** (*"X carried the work through Y"*) -
  evidenced in language, not hand-waved

Generic credit is the failure mode this discipline blocks. If you
can't pass the bar above, omit the entry rather than write a vague
one.

## When to write a ledger entry - MANDATORY triggers

You MUST append a ledger entry when ALL of these are true at
session closure:

- Session ends at a commit of record (work-block closure /
  milestone commit / release tag) - NOT at a sub-task commit
- Session contributed at least one substantive artifact: a fix
  log, an insight, a guideline change (CLAUDE.md update, skill
  update, checklist update), or a shipped slice/feature
- All three sections (`Inherited context`, `Work delivered`,
  `Attribution`) have honest content to record per the disciplines
  above

If any of those three is false, skip the entry. The ledger is
high-signal precisely because not every session writes.

## When NOT to write a ledger entry

- **Sub-task commits.** Only work-block closures write. Sub-task
  commits are too granular for the ledger's purpose.
- **Exploratory sessions** that don't produce a substantive
  artifact.
- **Sessions whose only contribution is environmental fix logs**
  (package-manager timing, environment quirks, machine-specific
  failures) - per the fix-log inflation rule in `SKILL.md`.
- **Sessions where `Attribution` would be generic.** If you can't
  name a specific prior-session artifact + specific moment it was
  used, the discipline says omit rather than soften. Better no
  ledger entry this session than a vague one.

## Structural requirements - no exceptions

The three sections are MANDATORY. Missing any section means the
entry is incomplete - rewrite before the session ends. An
incomplete ledger entry weakens the record the same way an
incomplete fix log weakens the fix log - see
`SKILL.md - Trust-but-verify always` for the symmetric discipline.

## Why the structure matters

A contribution record without legibility is just chronology. The
identity header makes *which session* unambiguous. The three
sections make *what* (Inherited context + Work delivered) +
*from-where-and-why* (Attribution) unambiguous. The session-start
read step makes inheritance intentional, not accidental. The
session-end write step makes handoff intentional, not residual.

Skipping sections = entry incomplete. Same shape of discipline as
the fix log's two-halves requirement (`What went well` +
`Next time`): structural rigor that prevents the record from
decaying into vanity (Attribution without evidence), a graveyard
(Work delivered without inheritance acknowledged), or a
one-direction record (Inherited context without attribution for
which prior work specifically contributed).

## Customization notes

- The identity header is the standard minimum. Optional fields
  (additional metadata) can be added per project. The three
  sections are mandatory regardless of customization.
- The "latest 3 entries" read-step count is a default - projects
  with a longer-running cadence (weekly sprints, monthly
  milestones) may prefer "latest 5" or "latest week." Adjust at
  project setup; document the choice in CLAUDE.md via the
  `references/CLAUDE-MD-snippets.md Section 3` guideline snippet.
- Newest-at-top vs newest-at-bottom: this template uses
  newest-at-top (matches the session-start read step - open the
  file, read the top, done). Projects preferring
  chronological-forward can flip; document the choice in the file
  header.
