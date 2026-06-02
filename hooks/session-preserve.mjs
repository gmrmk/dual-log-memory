// hooks/session-preserve.mjs
//
// PreCompact guard. The context window is about to be compacted - working
// context will otherwise be lost across the boundary. Per the Claude Code hooks
// docs, PreCompact CANNOT inject context - it can only block compaction or run a
// command - so it cannot write the continuity note itself. Instead it leaves a
// marker: a context-owed file that the SessionStart 'session-restore' guard
// reads on the next start (source:"compact") and surfaces. Two hooks, one
// handoff. Never blocks compaction.

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try {
    j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim());
  } catch { /* keep going on empty/garbage stdin - cwd falls back below */ }

  const cwd = String(j.cwd || process.cwd());
  const flag = `${cwd}/.claude/SESSION-CONTEXT-OWED.flag`;
  const owed =
    `SESSION CONTEXT OWED - context is being compacted at ${new Date().toISOString()}.\n` +
    `Working context will not survive the boundary unless you record it. Before the\n` +
    `compaction completes, leave the thread: append your ATTRIBUTION-LEDGER.md entry\n` +
    `(Inherited / Bequeathed / Credit), note what is left to do, and credit the prior\n` +
    `work you built on - so the resumed session has the context this one had.\n`;

  try {
    mkdirSync(dirname(flag), { recursive: true });
    writeFileSync(flag, owed, "utf8");
  } catch { /* never block compaction over a marker write */ }
  process.exit(0);
});
