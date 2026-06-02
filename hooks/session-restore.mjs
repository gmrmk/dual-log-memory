// hooks/session-restore.mjs
//
// SessionStart guard - restores working context on session start so a new
// session does not make a snap judgment about prior sessions it has no context
// for. Context compaction is not a reset; working context is preserved across
// it. Uses the SessionStart contract: hookSpecificOutput.additionalContext
// (injected before the first prompt). Two modes off the `source` field:
//
//   source "compact"          -> the session just resumed after compaction; if a
//                                context-owed marker was left behind, surface it
//                                (one-shot) so the session continues the work it
//                                was just doing.
//   source "startup"/"resume" -> the read step: surface the latest 3 attribution
//                                ledger entries plus a reminder of the project's
//                                dual-log convention.

import { readFileSync, existsSync, unlinkSync } from "node:fs";

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try {
    j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim());
  } catch { /* keep going - cwd/source fall back below */ }

  const cwd = String(j.cwd || process.cwd());
  const source = String(j.source || "startup");
  const parts = [];

  // Just resumed after compaction: an owed context marker is the first thing to
  // restore.
  const flag = `${cwd}/.claude/SESSION-CONTEXT-OWED.flag`;
  if (source === "compact" && existsSync(flag)) {
    try { parts.push(readFileSync(flag, "utf8").trim()); } catch { /* skip */ }
    try { unlinkSync(flag); } catch { /* one-shot; ignore if already gone */ }
  }

  // Always: the read step - latest 3 attribution-ledger entries plus the
  // dual-log convention reminder.
  const ledger = `${cwd}/docs/decisions/ATTRIBUTION-LEDGER.md`;
  if (existsSync(ledger)) {
    try {
      const heads = [...readFileSync(ledger, "utf8").matchAll(/^## (Session .+)$/gm)]
        .slice(0, 3)
        .map((m) => m[1]);
      if (heads.length) {
        parts.push(
          "ATTRIBUTION LEDGER - read before you judge. This project carries a record " +
          "of prior sessions. Latest entries:\n" +
          heads.map((h) => `  - ${h}`).join("\n") +
          "\nRead docs/decisions/ATTRIBUTION-LEDGER.md before any structural judgment " +
          "of this project. A file-count is a hypothesis until a read confirms it; " +
          "these logs are append-only - refine, do not discard."
        );
      }
    } catch { /* skip on read/parse failure */ }
  }

  if (parts.length === 0) process.exit(0);
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "SessionStart",
        additionalContext: parts.join("\n\n"),
      },
    })
  );
});
