// hooks/visual-verification-gate.mjs
//
// PreToolUse(Bash, git commit) guard - makes the visual-verification step
// mandatory. If a commit stages visual/frontend changes, a fresh screenshot
// must exist: a Playwright screenshot under frontend/investigator/.eyes/ (newer
// than the staged visual files), and the human must confirm the pixels as the
// ultimate verification (DOM existence and green tests are not the same as
// "visible to the user").
//
// Visual files staged with NO fresh screenshot -> the commit is BLOCKED
// (exit 2). Once a fresh screenshot exists, the gate passes with a reminder that
// the human-in-the-loop is the final check.

import { execSync } from "node:child_process";
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j = {};
  try { j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim()); }
  catch { process.exit(0); }

  const cmd = String((j.tool_input || {}).command || "");
  if (!/\bgit\s+commit\b/.test(cmd)) process.exit(0);

  const cwd = String(j.cwd || process.cwd());
  let staged = "";
  try { staged = execSync("git diff --cached --name-only", { cwd, encoding: "utf8" }); }
  catch { process.exit(0); } // not a git repo / nothing staged - don't nag

  const visual = staged
    .split(/\r?\n/)
    .filter((f) => /frontend\/.*\.(tsx|jsx|css|ts)$/i.test(f));
  if (visual.length === 0) process.exit(0);

  // Freshness: newest staged visual file vs newest Playwright screenshot.
  let newestStaged = 0;
  for (const f of visual) {
    try { newestStaged = Math.max(newestStaged, statSync(join(cwd, f)).mtimeMs); } catch {}
  }
  let newestShot = 0;
  const eyesDir = join(cwd, "frontend/investigator/.eyes");
  try {
    if (existsSync(eyesDir)) {
      for (const f of readdirSync(eyesDir)) {
        if (/\.png$/i.test(f)) newestShot = Math.max(newestShot, statSync(join(eyesDir, f)).mtimeMs);
      }
    }
  } catch {}
  const fresh = newestShot > 0 && newestShot >= newestStaged;

  if (!fresh) {
    const blockMsg =
      `VISUAL VERIFICATION GATE [BLOCKED - capture a screenshot, then commit] - this ` +
      `commit stages ${visual.length} visual/frontend file(s) (e.g. ${visual[0]}) with ` +
      `NO fresh screenshot. Capture one (for example with Playwright), read the PNG, and ` +
      `get the USER to confirm the actual pixels - then commit. DOM existence and green ` +
      `tests are not "visible to the user". The screenshot is a second signal; the ` +
      `human-in-the-loop is the ultimate one.`;
    process.stderr.write(blockMsg + "\n");
    process.exit(2); // block
  }

  const msg =
    `VISUAL VERIFICATION GATE - fresh screenshot found for ${visual.length} staged ` +
    `visual file(s). That PNG is a SECOND signal, not the last: confirm with the USER ` +
    `that the pixels are right before claiming this works. The human-in-the-loop is the ` +
    `ultimate verification.`;
  process.stdout.write(
    JSON.stringify({
      systemMessage: msg,
      hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: msg },
    })
  );
  process.exit(0);
});
