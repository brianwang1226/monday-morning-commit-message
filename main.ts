// The Monday Morning Commit Message — make.fun entry.
// One sentence in git commit voice explaining why production broke on
// Monday morning: the health check pings the homepage, and the homepage
// has started pinging it back. Deterministic, stdlib only, no network,
// no reads outside this file.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself. Beat 1 sets it up (health check pings the homepage
// every 30s — plausible Monday monitoring). Beat 2 is the reversal (the
// homepage has started pinging it back — new information, not a repeat).
// Premise check: "health check pings the homepage" is not in
// used-premises.md; the board's Friday-deploy premise ("Friday deploy
// meets Monday traffic") is avoided, as are rm -rf, "works on my
// machine" and "backups were in prod". Concrete objects: health check,
// homepage, 30s. Kicker is 7 words, explains nothing.
const ENTRY =
  "fix: prod is down because the health check pings the homepage every 30s and the homepage has started pinging it back.";

// Kit gate (competition.yaml): UTF-8 text, 1-200 characters, not only
// whitespace. Anything outside the gate fails here, loudly, before a
// single byte is written. No trailing newline is appended.
// 117 chars = 58.5% of the 200 gate (winner-study target: 50-65%).
const chars = [...ENTRY];
const blank = ENTRY.trim() === "";
if (chars.length < 1 || chars.length > 200 || blank) {
  console.error(
    `entry rejected by local gate: ${chars.length} chars ` +
      `(must be 1-200 chars, non-blank).`,
  );
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read back and compare byte for byte: a partial or empty write must fail
// loudly rather than hand the judge a truncated line.
const back = readFileSync(outPath, "utf8");
if (back !== ENTRY) {
  console.error(
    `entry mismatch after write: wrote ${JSON.stringify(ENTRY)} ` +
      `but read back ${JSON.stringify(back)}.`,
  );
  process.exit(1);
}

console.log(`wrote ${chars.length} characters to ${outPath} (verified)`);
