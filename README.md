# dual-log-memory

The `dual-log-memory` Claude Code skill â€” a memory architecture
for sustained LLM-assisted work on technical projects. Pairs a
*fix log* (what broke) with an *insight log* (what worked).
Trust-but-verify discipline is applied symmetrically to both
directions. Sunset rules keep the guidelines lean. The
architecture is backend-invariant â€” it works over the
filesystem, a memory store, Obsidian, or hybrid setups.

## Why two logs?

Most guidelines for LLM-assisted work record only failures (fix
logs). That produces defensively-shaped behavior â€” competent at
not breaking things, but unable to surface useful positive
patterns because nothing was ever written down. Adding an
insight log for successful patterns balances the record.

The two logs mirror how an experienced practitioner works:
anomaly detection AND positive-pattern recognition, in parallel.

See `dual-log-memory/SKILL.md` for the full architecture and the
synthesis protocol that governs what makes it onto the insight
log.

## Install

> Note: the repository URL below is a placeholder. Replace
> `<org>` with the actual GitHub organization or user before
> publishing.

### macOS / Linux

```bash
git clone https://github.com/<org>/dual-log-memory.git
cp -r dual-log-memory/dual-log-memory ~/.claude/skills/
```

### Windows (PowerShell)

```powershell
git clone https://github.com/<org>/dual-log-memory.git
Copy-Item -Path .\dual-log-memory\dual-log-memory -Destination "$env:USERPROFILE\.claude\skills\" -Recurse
```

## Usage

Once installed, `dual-log-memory` appears in Claude Code's
`available-skills` list. Invoke from a Claude Code session via:

```
Skill dual-log-memory
```

`SKILL.md` documents:

- When the skill should be invoked
- How to apply the architecture in a new project
- The synthesis protocol that gates what gets recorded as an
  insight
- Storage-backend variants (filesystem, memory store, Obsidian,
  hybrid)

## Trust-but-verify always

Every uncertainty â€” a code claim, a process claim, a
recommendation â€” routes through a four-step funnel:

1. State the claim
2. Name the second signal (independent evidence)
3. Verify against the second signal
4. Act, with the verified claim recorded

The discipline applies symmetrically to negative claims
(uncertainty protocol) and positive claims (synthesis protocol).
No exemptions â€” including for guidelines the skill itself
authored. The skill's own `references/STORAGE-BACKENDS.md` was
corrected once after an initial draft contained incorrect CLI
commands; catching and correcting such errors is treated as
expected behavior, not as a failure.

## Customizing

The architecture is domain-agnostic. Examples in `references/`
are illustrative â€” replace them with terms from your own domain
(writing, research, design, code, music, anything that benefits
from anomaly detection plus positive-pattern recognition).

The five default insight categories
(`aesthetic / architectural / domain / process / postulate`) are
starting defaults â€” rename, add, or remove categories to fit the
project.

## Sibling skill

**ai-pairing-playbook** â€” A reciprocal prompting reference for
sustained LLM-assisted work. Five shifts the user can adopt to
make Claude more effective. Together with dual-log-memory they
form the memory plus communication layer for long-running work.

> Note: the repository URL below is a placeholder. Replace
> `<org>` with the actual GitHub organization or user before
> publishing.

â†’ https://github.com/<org>/ai-pairing-playbook

## License

MIT â€” see `LICENSE`.

## Contributing

Issues and PRs welcome. If you adopt the dual-log architecture in
your own project and find a pattern worth feeding back, open an
issue describing the catch or insight that prompted the change.
The skill improves through its own discipline.
