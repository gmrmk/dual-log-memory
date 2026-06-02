// hooks/memory-store-health-check.mjs
//
// SessionStart guard - checks the memory-store backend on session start so two
// known failure modes cannot silently degrade it:
//
//   (1) VERSION REGRESSION - the memory-store CLI dropped below a known-good
//       floor. Older versions re-quarantine a RECOVERABLE vector-index segment
//       on every store open, creating a .drift-* directory each time. If the
//       fixed version is not yet published to the package index, a routine
//       upgrade could silently revert the fix, so this check surfaces a
//       regression loudly.
//   (2) DRIFT CHURN - .drift-* directories accumulating in the store. On a
//       healthy version these are benign: the vector index's async flush can
//       leave the most-recently-written segment with a 0-byte link-list file;
//       the memory-store renames it aside (.drift-<timestamp>) and rebuilds it
//       in memory from the write-ahead log, so data is intact and search still
//       works. This is graceful degradation (documented, not hidden). These
//       directories are inert orphans by construction - the .drift- suffix is
//       not an id the live segments table can reference - so the check
//       auto-removes them to keep the store directory clean.
//
// Never blocks; it sweeps and surfaces a note via additionalContext plus
// systemMessage. Defensive throughout: it must never crash a session start.

import { execSync } from "node:child_process";
import { readdirSync, existsSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const MIN = [3, 3, 6];                              // known-good version floor
const STORE = join(homedir(), ".memory-store", "store");

const isBelow = (v) =>
  v[0] < MIN[0] ||
  (v[0] === MIN[0] && (v[1] < MIN[1] || (v[1] === MIN[1] && v[2] < MIN[2])));

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  // Strip a leading BOM before parsing - a guard that silently no-ops on
  // malformed stdin is itself invisible.
  try { JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim() || "{}"); } catch {}

  const notes = [];

  // (1) version floor
  try {
    const out = execSync("memory-store --version", {
      encoding: "utf8", timeout: 8000, stdio: ["ignore", "pipe", "ignore"],
    });
    const m = out.match(/(\d+)\.(\d+)\.(\d+)/);
    if (m && isBelow([Number(m[1]), Number(m[2]), Number(m[3])])) {
      notes.push(
        `memory-store ${m[0]} is BELOW the ${MIN.join(".")} known-good floor. Every store ` +
        `open may re-quarantine a recoverable vector-index segment and create a .drift-* ` +
        `directory. If the fixed version is not yet on the package index, a plain upgrade ` +
        `could revert the fix - re-pin to a known-good build instead.`
      );
    }
  } catch {
    /* memory-store not on PATH or slow - stay silent; never block a session start */
  }

  // (2) drift-churn auto-sweep.
  // The .drift-* directories are inert renamed-aside segments - orphans by
  // construction (the ".drift-<timestamp>" suffix is not an id the live segments
  // table can reference), so removing them cannot affect live search or data.
  // Only names matching the quarantine-rename shape are touched.
  try {
    if (existsSync(STORE)) {
      const drift = readdirSync(STORE, { withFileTypes: true })
        .filter((e) => e.isDirectory() && /\.drift-\d{6,}/.test(e.name));
      let swept = 0, failed = 0;
      for (const e of drift) {
        try { rmSync(join(STORE, e.name), { recursive: true, force: true }); swept++; }
        catch { failed++; }
      }
      if (swept > 0) {
        notes.push(
          `Auto-swept ${swept} inert .drift-* director(ies) - benign vector-index ` +
          `flush-lag churn on a healthy version (data safe, search fine; this is graceful ` +
          `degradation, documented, not hidden).`
        );
      }
      if (failed > 0) {
        notes.push(
          `${failed} .drift-* director(ies) could NOT be swept (locked / in use?) - worth ` +
          `a manual look; a held .drift directory is unusual.`
        );
      }
    }
  } catch { /* fs hiccup - never block */ }

  if (notes.length === 0) process.exit(0);
  const msg = "MEMORY STORE HEALTH CHECK - " + notes.join("  ||  ");
  process.stdout.write(JSON.stringify({
    systemMessage: msg,
    hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: msg },
  }));
  process.exit(0);
});
