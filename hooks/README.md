# Hooks

A suite of automated code-quality and governance gates for Claude Code. Each
hook reads the Claude Code hook payload from stdin and runs at a defined point in
the tool lifecycle. The `.mjs` hooks run under Node.js; the `.ps1` hook runs
under PowerShell.

Most hooks are advisory: they inject a reminder via `additionalContext` /
`systemMessage` and let the action proceed. A few enforce hard blocks by exiting
with code `2`, which stops the tool call and shows the message to the model. The
table notes which is which.

These hooks are wired in `.claude/settings.json` under the matching `hooks`
section (`PreToolUse`, `PostToolUse`, `SessionStart`, `PreCompact`). You can
review or disable any of them from the `/hooks` menu.

## Hook reference

| Hook | Trigger | What it enforces |
| --- | --- | --- |
| `protected-paths-guard.mjs` | PreToolUse (Bash) | Blocks (`exit 2`) destructive shell commands (`rm`, `del`, `git rm`, `Move-Item`, `mv`) that target a protected file (the attribution ledger or governance docs). Deletion must be done by hand. |
| `doc-integrity-guard.mjs` | PreToolUse (Write/Edit) | Blocks (`exit 2`) edits that shrink an append-only log file or overwrite it with fewer bytes, and dismissive surface-judgment language aimed at a protected log. Cuts require an explicit human override. |
| `commit-quality-guard.mjs` | PreToolUse (Write/Edit, Bash) | Blocks (`exit 2`) gate bypasses (`--no-verify`, `--no-gpg-sign`, `--force`) and irreversible destruction (`DROP`, `TRUNCATE`, force-push). Reminds on reversible-but-risky ops (`rm -rf`, `git reset --hard`) and on incomplete or stubbed work (`TODO`, `stub`, "not implemented") in code or commit messages. |
| `code-quality-gate.mjs` | PostToolUse (Write/Edit) | Flags code-quality smells after a code file is written: oversized files (over 800 lines), long files (over 400 lines), `print()` in Python modules, possible blocking I/O inside `async def`, and `SELECT *` across a boundary. Advisory only (the tool has already run). |
| `verification-reminder.mjs` | PreToolUse (Write/Edit, Bash) | Reminds, before a state-mutating or outward-reaching command or before hedged language ships, to verify each claim against an independent second signal rather than the exit code or self-confidence. Advisory only. |
| `claim-verification-guard.mjs` | PreToolUse (Write/Edit, Bash `git commit`) | Reminds when editing unverifiable visual surfaces (shaders, WebGL, Playwright/e2e) that only the human can confirm rendered pixels. Blocks (`exit 2`) false-confidence language in a commit message, and never-legitimate over-confidence phrases in any non-meta file. |
| `visual-verification-gate.mjs` | PreToolUse (Bash `git commit`) | Blocks (`exit 2`) a commit that stages visual/frontend files without a fresh screenshot newer than the staged files. Once a fresh screenshot exists, passes with a reminder that the human-in-the-loop is the final check. |
| `memory-store-health-check.mjs` | SessionStart | Checks the memory-store backend on session start: warns if the CLI is below a known-good version floor, and auto-removes inert `.drift-*` directories left by the vector index's async flush (graceful degradation, documented, not hidden). Never blocks. |
| `session-restore.mjs` | SessionStart | Restores working context across context-compaction: on a post-compaction start, surfaces any context-owed marker left by `session-preserve.mjs`; on a normal start, surfaces the latest attribution-ledger entries. Never blocks. |
| `session-preserve.mjs` | PreCompact | Before context is compacted, writes a context-owed marker file so the next session start can restore the working context that would otherwise be lost. Never blocks compaction. |
| `post-commit-memory-capture.ps1` | PostToolUse (Bash) | After a `git commit`, captures the project directory into the memory store under a project namespace, so the work is searchable in later sessions. Silent on no match. |
