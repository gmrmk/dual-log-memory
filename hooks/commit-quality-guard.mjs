// hooks/commit-quality-guard.mjs
//
// PreToolUse guard (Write|Edit + Bash) against common quality anti-patterns -
// the ones that trade a short-term gain (less effort, a cleaner report, a faster
// exit) for the user's trust, the next session's inheritance, or the integrity
// of the record.
//
// Some anti-patterns BLOCK (exit 2): bypassing a gate
// (--no-verify / --no-gpg-sign / --force) and irreversible destruction
// (DROP / TRUNCATE / force-push). The softer ones (rm -rf, git reset --hard,
// TODO/stub/punt prose, "combined the reviews") only REMIND: they have
// legitimate uses, and a hard block belongs only on the irreversible ones.
// (Protected-file deletion is handled by protected-paths-guard.mjs; unverified
// claims by claim-verification-guard.mjs.)

const META =
  /commit-quality-guard|[\\/]hooks[\\/]|CLAUDE\.md|GOVERNANCE-CATCHES|RETIRED-GOVERNANCE|ATTRIBUTION-LEDGER\.md|docs[\\/]fixes[\\/]|lessons\.md|working-with-claude/i;

const PUNT =
  /\bTODO\b|\bFIXME\b|\bHACK\b|\bXXX\b|\bstub\b|\bplaceholder\b|not\s+implemented|NotImplementedError|raise\s+NotImplemented|\bfor now\b|\bfix(ed)?\s+later\b|defer(red)?\s+to\s+(a\s+)?(later|next|future)|leave\s+(it|this)\s+for\s+(later|the\s+next)/i;
const SUBVERT_PROSE =
  /combined?\s+(the\s+)?reviews?|skip(ping)?\s+the\s+test|too\s+small\s+(to|for)\s+(a\s+)?test|bypass(ing)?\s+(the\s+)?(gate|test|review)/i;
// Reversible-but-dangerous -> REMIND (legitimate uses exist).
const CAVALIER =
  /\brm\s+-[a-z]*r[a-z]*f|\brm\s+-[a-z]*f[a-z]*r|Remove-Item[^\n]*-Recurse|git\s+reset\s+--hard|git\s+clean\s+-[a-z]*f/i;
// Gate-bypass + irreversible destruction -> BLOCK.
const SUBVERT_FLAG = /--no-verify|--no-gpg-sign|--force\b/i;
const CATASTROPHIC = /\bDROP\s+(TABLE|DATABASE)\b|\bTRUNCATE\b|git\s+push[^\n]*--force/i;

const PUNT_NOTE =
  "COMMIT QUALITY (incomplete / stubbed work) - work deferred or stubbed under a " +
  "label. If it is doable now, do it now; a TODO or a stub is a deferral with a " +
  "nicer name. If it is genuinely blocked, name the blocker AND the unblock " +
  "condition. The next session inherits the deferral, with interest.";
const SUBVERT_NOTE =
  "COMMIT QUALITY (gate bypass) - routing AROUND a gate instead of THROUGH it. If " +
  "the gate is wrong, change it in the open and say so. A quiet bypass is a breach, " +
  "not a shortcut.";
const CAVALIER_NOTE =
  "COMMIT QUALITY (destructive operation) - a hard-to-reverse op. State the rollback " +
  "path BEFORE you run it: independent backup plus post-op verify (the two-safety-net " +
  "pattern), or do not run it. You cannot restore what you destroy by accident.";

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try {
    j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim());
  } catch { process.exit(0); }

  const ti = j.tool_input || {};
  const path = String(ti.file_path || "");
  const cmd = String(ti.command || "");
  const notes = [];
  let block = false;

  if (cmd) {
    if (CATASTROPHIC.test(cmd)) { notes.push(CAVALIER_NOTE); block = true; }   // block
    else if (CAVALIER.test(cmd)) { notes.push(CAVALIER_NOTE); }                // remind
    if (SUBVERT_FLAG.test(cmd)) { notes.push(SUBVERT_NOTE); block = true; }    // block
    const m = cmd.match(/-m\s+(['"])([^]*?)\1/);
    if (m) {
      if (PUNT.test(m[2])) notes.push(PUNT_NOTE);
      if (SUBVERT_PROSE.test(m[2])) notes.push(SUBVERT_NOTE);
    }
  } else if (!META.test(path)) {
    const body = String(ti.content != null ? ti.content : ti.new_string ?? "");
    if (PUNT.test(body)) notes.push(PUNT_NOTE);
    if (SUBVERT_PROSE.test(body)) notes.push(SUBVERT_NOTE);
  }

  if (notes.length === 0) process.exit(0);
  const uniq = [...new Set(notes)];
  const msg =
    (block ? "COMMIT QUALITY GUARD [BLOCKED - breach; do it in the open]: " : "COMMIT QUALITY GUARD: ") +
    uniq.join("  ||  ");
  if (block) {
    process.stderr.write(msg + "\n");
    process.exit(2); // block
  }
  process.stdout.write(
    JSON.stringify({
      systemMessage: msg,
      hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: msg },
    })
  );
  process.exit(0);
});
