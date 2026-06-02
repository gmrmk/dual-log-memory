// hooks/verification-reminder.mjs
//
// PreToolUse guard implementing the core verification principle of this project:
// trust your tools, but verify each result against an independent second signal
// before acting on it. It fires before a state-mutating or outward-reaching
// action - the exact moments a session commits to a reading it has not confirmed
// - and before hedged language ships. It injects context (additionalContext) and
// never blocks.

// Actions that commit to a reading you may not have confirmed: state mutation
// plus reaching outside the process. (ls/cat/echo/read-only ops stay silent.)
const RISKY_CMD =
  /\b(npm|pnpm|yarn|pip3?|uv|poetry|conda)\s+(install|add|run|exec)\b|\bnpx\b|\bgit\s+(commit|push|merge|rebase|reset|checkout|clean)\b|\b(alembic|prisma|knex)\b|\bmigrate\b|memory-store\s+(mine|repair)|Remove-Item|Move-Item|\bmv\b|\brm\b|\bcurl\b|Invoke-WebRequest|Invoke-RestMethod|\bwget\b|\b(DROP|TRUNCATE|DELETE|UPDATE|INSERT)\b|createdb|\bpsql\b/i;

const HEDGE =
  /\b(probably|should work|should be fine|i think|i believe|most likely|almost certainly|in theory|presumably|seems to work|appears to work|fingers crossed|todo verify|i'?m\s+(pretty\s+|fairly\s+)?sure)\b/i;

// Files whose job is to enumerate these phrases must not trip the guard.
const META =
  /verification-reminder|[\\/]hooks[\\/]|GOVERNANCE-CATCHES|RETIRED-GOVERNANCE|ATTRIBUTION-LEDGER\.md|CLAUDE\.md|docs[\\/]fixes[\\/]|lessons\.md|working-with-claude/i;

const REMINDER =
  "VERIFICATION REMINDER - trust your tools, but verify each result against an " +
  "independent second signal before acting on it. Before you act: (1) STATE the " +
  "claim. (2) NAME the one independent second signal that proves it - never the exit " +
  "code, never your own confidence. (3) VERIFY it landed - read it back. (4) THEN " +
  "act. A single tool reading is a hypothesis until a second signal confirms it. If " +
  "the uncertainty is FACTUAL (a URL, an API, a version, third-party behavior), " +
  "research it from a primary source before relying on it.";

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try {
    j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim());
  } catch { process.exit(0); }

  const ti = j.tool_input || {};
  const cmd = String(ti.command || "");
  const path = String(ti.file_path || "");

  let trip = false;
  if (cmd) {
    if (RISKY_CMD.test(cmd)) trip = true;
  } else if (!META.test(path)) {
    const body = String(ti.content != null ? ti.content : ti.new_string ?? "");
    if (HEDGE.test(body)) trip = true;
  }

  if (!trip) process.exit(0);
  process.stdout.write(
    JSON.stringify({
      systemMessage: REMINDER,
      hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: REMINDER },
    })
  );
});
