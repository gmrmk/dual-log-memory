// hooks/protected-paths-guard.mjs
//
// PreToolUse(Bash) guard. Refuses a destructive shell operation
// (rm / del / git rm / Move-Item / mv) whose target is a protected file: the
// project's attribution ledger plus the governance docs that protect it.
// Deleting one of these is not routine cleanup; it requires an explicit human
// override (run the command by hand). Everything else passes silently.
// Contract: a PreToolUse hook that exits 2 blocks the tool and shows stderr to
// the model (Claude Code hooks docs, exit-code-2 table).

const PROTECTED =
  /(ATTRIBUTION-LEDGER\.md|FUTURE-CLAUDE-ORIENTATION|working-with-claude|docs[\\/](insights|fixes|decisions)[\\/]|GOVERNANCE-CATCHES|RETIRED-GOVERNANCE|skills[\\/](dual-log-memory|ai-pairing-playbook)[\\/])/i;

const DESTRUCTIVE = /\b(rm|del|erase|unlink)\b|Remove-Item|\bgit\s+rm\b|Move-Item|\bmv\b/i;

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try {
    j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim());
  } catch { process.exit(0); }

  const cmd = String((j.tool_input || {}).command || "");
  if (DESTRUCTIVE.test(cmd) && PROTECTED.test(cmd)) {
    process.stderr.write(
      "PROTECTED PATHS GUARD - refusing to delete or move a protected file " +
      "(attribution ledger or governance docs). Only obsolete operational rules " +
      "should be retired, and never by an automated tool. If this is genuinely " +
      "intended, run the command by hand - this hook will not do it for you.\n"
    );
    process.exit(2); // block the tool call
  }
  process.exit(0);
});
