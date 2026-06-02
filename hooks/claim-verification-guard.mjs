// hooks/claim-verification-guard.mjs
//
// PreToolUse guard against two recurring drift classes. Wired on Write|Edit
// (scans file content) and Bash `git commit *` (scans the commit message: -m
// inline, -F <file>, and inline heredoc).
//
//   (1) Unverifiable VISUAL surfaces - GPU/shader/WebGL plus Playwright / e2e /
//       screenshot surfaces. The model cannot see rendered pixels; a Playwright
//       assertion or a screenshot it reads is a SECOND signal, never the LAST -
//       the human-in-the-loop confirms as the ultimate verification.
//       This case reminds and never blocks.
//   (2) Hedge / false-confidence language. BLOCKS the tool (exit 2) when the
//       surface is a COMMIT MESSAGE, or when a never-legitimate over-confidence
//       phrase appears in any non-meta file. Softer hedges in a file inject a
//       reminder and do not block.
//
// Commit-message coverage includes -F <file> and inline heredoc, not just -m.
// Review or disable via the /hooks menu.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// Never-legitimate over-confidence (false certainty) -> BLOCKS anywhere.
const HARD = [
  "definitely works", "guaranteed to work", "obviously works", "clearly works",
  "100% sure", "100% certain", "cannot fail", "can't fail", "never fails",
  "trust me", "foolproof", "bulletproof", "can't go wrong", "cannot go wrong",
  "it just works", "works perfectly", "no way this breaks",
];
// Hedged-uncertainty-as-fact plus unevidenced belief -> BLOCKS in a commit
// message, REMINDS in a file.
const SOFT = [
  "probably", "almost certainly", "most likely", "very likely", "this is likely",
  "likely works", "likely fine", "should work", "should be fine", "should be correct",
  "should be good", "should be enough", "should handle", "ought to work",
  "ought to be fine", "in theory", "in principle", "presumably", "seems to work",
  "appears to work", "seems fine", "looks right", "looks correct", "looks good",
  "fingers crossed", "todo verify", "as far as i can tell", "if i recall", "iirc",
  "afaik", "i'd expect", "i'd guess", "i think", "i believe", "i guess", "i assume",
  "i suspect", "i reckon", "i'm sure", "i'm pretty sure", "i'm fairly sure",
  "i'm confident", "pretty sure", "fairly confident", "for sure", "no doubt",
];

const normalize = (s) => s.replace(/[''`´]/g, "'").replace(/\s+/g, " ").toLowerCase();
const wordEdge = (c) => c === undefined || /[^a-z]/.test(c);
const hitsIn = (np, list) =>
  list.filter((h) => {
    let from = 0, i;
    while ((i = np.indexOf(h, from)) !== -1) {
      if (wordEdge(np[i - 1]) && wordEdge(np[i + h.length])) return true;
      from = i + 1;
    }
    return false;
  });

let raw = "";
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", () => {
  let j;
  try { j = JSON.parse((raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).trim()); }
  catch { process.exit(0); }

  const ti = (j && j.tool_input) || {};
  const cwd = String(j.cwd || process.cwd());
  const path = String(ti.file_path || "");
  const fileBody = String(ti.content != null ? ti.content : ti.new_string != null ? ti.new_string : "");
  const cmd = String(ti.command || "");
  const notes = [];
  let block = false;

  // -- (1) Unverifiable VISUAL surface - pixels the model cannot see (file edits) --
  const visualPath =
    /\.(?:glsl|frag|vert|wgsl)$/i.test(path) || /shader|arc-layer/i.test(path) ||
    /\.(?:spec|e2e)\.[tj]sx?$/i.test(path) || /playwright/i.test(path);
  const visualBody =
    /#version\s+\d+\s+es\b/.test(fileBody) ||
    /\bgl_Position\b|\bfragColor\b|\bprecision\s+(?:highp|mediump|lowp)\b|\bgl\.createShader\b|\bdrawArrays\b|\bgl\.uniform\d/.test(fileBody) ||
    /\bfrom\s+['"]@playwright\/test['"]|\bpage\.(?:screenshot|goto|locator)\b|\bexpect\(\s*page\b|\bchromium\.launch\b|\btoHaveScreenshot\b/.test(fileBody);
  if (visualPath || visualBody) {
    notes.push(
      "VISUAL surface - the model CANNOT see the rendered pixels. Capture a " +
      "screenshot (for example with Playwright) and read the PNG, but that " +
      "screenshot is a SECOND signal, NOT the last: the human-in-the-loop confirms " +
      "as the ultimate verification. Do not claim it works / looks right / renders " +
      "until the user has confirmed the actual pixels."
    );
  }

  // -- (2) Hedge / false-confidence language ---------------------------------
  // META: files whose job is to enumerate these phrases - never flag their content.
  const META = /claim-verification-guard|[\\/]hooks[\\/]|GOVERNANCE-CATCHES|RETIRED-GOVERNANCE|docs[\\/]fixes[\\/]|docs[\\/]insights[\\/]|lessons\.md|working-with-claude|CLAUDE\.md|ATTRIBUTION-LEDGER\.md/i;

  // Anchor to a REAL git-commit invocation (command boundary plus optional env
  // assignments and git globals), NOT a mere substring - a script/echo/test
  // that only CONTAINS "git commit" must not trip the guard. (The substring
  // form previously blocked its own unit-test harness.)
  const commitRe = /(?:^|[\n;&|]\s*)(?:[A-Za-z_]\w*=\S*\s+)*git(?:\s+-C\s+\S+|\s+-c\s+\S+|\s+--git-dir=\S+|\s+--work-tree=\S+)*\s+commit\b/;
  let prose = fileBody, surface = "file", isCommit = false;
  if (commitRe.test(cmd)) {
    isCommit = true; surface = "commit message";
    const mInline = cmd.match(/-m\s+(['"])([^]*?)\1/);
    const mFile = cmd.match(/(?:-F|--file)[=\s]+(\S+)/);
    if (mInline) prose = mInline[2];
    else if (mFile && mFile[1] !== "-") {
      // -F <file>: read the message file
      try { prose = readFileSync(resolve(cwd, mFile[1].replace(/^['"]|['"]$/g, "")), "utf8"); }
      catch { prose = cmd; }
    } else prose = cmd; // -F - / heredoc: the message rides inline in the command
  }

  if (isCommit || !META.test(path)) {
    const np = normalize(prose);
    const hard = hitsIn(np, HARD);
    const soft = hitsIn(np, SOFT);
    const hits = [...new Set([...hard, ...soft])];
    if (hits.length) {
      notes.push(
        `False-confidence phrase(s) [${hits.join(", ")}] going into a ${surface}. ` +
        `A confidence word is not evidence - state the second signal that proves the claim, or cut it.`
      );
      if (isCommit || hard.length) block = true; // block durable claims plus hard over-confidence
    }
  }

  if (notes.length === 0) process.exit(0);
  const msg =
    (block ? "CLAIM VERIFICATION GUARD [BLOCKED - fix and retry]: " : "CLAIM VERIFICATION GUARD: ") +
    notes.join("  ||  ");
  if (block) {
    process.stderr.write(msg + "\n");
    process.exit(2); // PreToolUse exit 2 blocks the tool; stderr is shown to the model
  }
  process.stdout.write(JSON.stringify({
    systemMessage: msg,
    hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: msg },
  }));
  process.exit(0);
});
