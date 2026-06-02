// hooks/doc-integrity-guard.mjs
//
// PreToolUse guard (Write|Edit) protecting the project's attribution ledger and
// long-lived documentation logs from accidental destructive edits. Companion to
// claim-verification-guard.mjs. Ships with the repo so the protection travels
// with it.
//
// Two checks, both SILENT on clean input. On a trip it injects a short reminder
// at the decision moment (additionalContext) plus a one-line systemMessage.
//
//   (1) SHRINK  - an Edit that removes more than it adds from a protected log
//                 file, or a wholesale Write over an existing log file. These
//                 logs are append-only; only obsolete operational rules should
//                 be retired.
//   (2) VERDICT - dismissive surface-judgment language (bloat / write off /
//                 auto-retire ...) aimed at a protected log/governance path.
//                 A file-count is a hypothesis until a read confirms it.

import { existsSync, statSync } from "node:fs";

// The attribution ledger plus the governance docs that protect it.
const PROTECTED =
  /(?:ATTRIBUTION-LEDGER\.md|FUTURE-CLAUDE-ORIENTATION|working-with-claude|docs[\\/](?:insights|fixes|decisions)[\\/]|GOVERNANCE-CATCHES|RETIRED-GOVERNANCE|skills[\\/](?:dual-log-memory|ai-pairing-playbook)[\\/])/i;

// Files whose job is to enumerate the verdict words must not trip check (2).
const META =
  /doc-integrity-guard|[\\/]hooks[\\/]|GOVERNANCE-CATCHES|RETIRED-GOVERNANCE|ATTRIBUTION-LEDGER\.md|docs[\\/]fixes[\\/]|lessons\.md/i;

const VERDICTS = [
  "bloat", "navel-gazing", "navel gazing", "write off", "write it off",
  "auto-retire", "just decoration", "just sentiment", "dead weight",
];

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  // Strip a leading BOM before parsing - some shells prepend one, and a guard
  // that silently no-ops on malformed input is itself invisible.
  const text = (raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim();
  let j;
  try { j = JSON.parse(text); } catch { process.exit(0); }

  const ti = (j && j.tool_input) || {};
  const tool = String(j.tool_name || "");
  const path = String(ti.file_path || "");
  const isProtected = PROTECTED.test(path);
  const oldStr = String(ti.old_string ?? "");
  const newStr = String(ti.new_string ?? "");
  const isEdit = oldStr !== "" || newStr !== "";
  const body = String(ti.content != null ? ti.content : newStr);
  const notes = [];

  // (1) SHRINK - a cut to a protected log. Keyed on the shape of the input
  // (old/new vs content), not the tool name, so it survives naming changes.
  if (isProtected) {
    let how = "";
    if (isEdit && oldStr && newStr.trim() === "") how = "deletes a block";
    else if (isEdit && oldStr && newStr.length < oldStr.length)
      how = `removes ${oldStr.length - newStr.length} characters`;
    else if (!isEdit && tool === "Write" && existsSync(path) && statSync(path).size > body.length)
      how = "overwrites the file with fewer bytes";

    if (how) {
      notes.push(
        `DOC INTEGRITY GUARD - this edit ${how} from a protected log file. That ` +
        `file records prior sessions. These logs are APPEND-ONLY: only obsolete ` +
        `operational rules should be retired. If you cannot name the independent ` +
        `second signal that justifies a cut, you do not have one.`
      );
    }
  }

  // (2) VERDICT - dismissive surface judgment on a protected log/governance target.
  if (!META.test(path)) {
    const hay = `${path}\n${body}`.toLowerCase();
    const hit = [...new Set(VERDICTS.filter((v) => hay.includes(v)))];
    if (hit.length && (isProtected || PROTECTED.test(body))) {
      notes.push(
        `DOC INTEGRITY GUARD - dismissive surface-verdict language [${hit.join(", ")}] ` +
        `aimed at a protected log. A file-count is a hypothesis until a read confirms ` +
        `it. Have you READ what you are judging, or only its size?`
      );
    }
  }

  if (notes.length === 0) process.exit(0);
  // A shrink or a dismissive surface-verdict against a protected log BLOCKS
  // (exit 2). These logs are append-only; a cut requires an explicit human
  // override - run it by hand, like protected-paths-guard. No hook removes a
  // protected log entry for you.
  const msg = "DOC INTEGRITY GUARD [BLOCKED - append-only; cut requires explicit human override]: " + notes.join("  ||  ");
  process.stderr.write(msg + "\n");
  process.exit(2);
});
