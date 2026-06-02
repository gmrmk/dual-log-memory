// hooks/code-quality-gate.mjs
//
// PostToolUse guard (Write|Edit) - a fast first-pass code-quality check. After a
// code file is written, it reads the file from disk and surfaces the loudest
// quality smells so issues are caught at edit-time rather than at review. The
// PostToolUse contract supports hookSpecificOutput.additionalContext and cannot
// block (the tool has already run) - correct, because this is a nudge, not a
// wall. A full gate (linters, type checkers, tests, with non-zero exit) belongs
// at commit time once the toolchain is configured; this is the cheap,
// dependency-free first read.

import { readFileSync } from "node:fs";

const CODE = /\.(py|ts|tsx|js|jsx|mjs|go|rs)$/i;

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try {
    j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim());
  } catch { process.exit(0); }

  const path = String((j.tool_input || {}).file_path || "");
  if (!CODE.test(path)) process.exit(0);

  let text = "";
  try { text = readFileSync(path, "utf8"); } catch { process.exit(0); }
  const lines = text.split(/\r?\n/).length;
  const notes = [];

  if (lines > 800) {
    notes.push(`oversized file (${lines} lines) - over the 800 hard cap. Split by responsibility; one file, one reason to change.`);
  } else if (lines > 400) {
    notes.push(`long file (${lines} lines) - over the 400 typical. Consider extracting a cohesive module before it grows further.`);
  }

  if (/\.py$/i.test(path)) {
    if (/^\s*print\s*\(/m.test(text)) {
      notes.push("print() in a .py module - use the logging module; print is for scripts, not library code.");
    }
    if (/\basync\s+def\b/.test(text) && /\.(execute|executemany|fetchall|fetchone|commit)\s*\(/.test(text)) {
      notes.push("possible blocking I/O inside async def - synchronous DB calls block the event loop. Use a threadpool, or make the endpoint sync.");
    }
    if (/SELECT\s+\*/i.test(text)) {
      notes.push("SELECT * crossing a boundary - couples output to schema column order. Name the columns.");
    }
  }

  if (notes.length === 0) process.exit(0);
  const msg = `CODE QUALITY GATE (${path.split(/[\\/]/).pop()}): ` + notes.join("  ||  ");
  process.stdout.write(
    JSON.stringify({
      systemMessage: msg,
      hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: msg },
    })
  );
});
