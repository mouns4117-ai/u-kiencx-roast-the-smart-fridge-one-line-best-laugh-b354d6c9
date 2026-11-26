// Roast the Smart Fridge: One Line, Best Laugh Wins
// Writes a single-line roast (1-160 chars) to /output/entry.txt.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "My smart fridge texts me when the milk runs low, then judges the 2 a.m. ice cream — I bought a cold box, not a snitch with a freezer.";

const OUT_DIR = "/output";
const OUT_FILE = "/output/entry.txt";

// Fail-fast validation block: reject anything the sealed gate would refuse
// before touching /output. Runs before the gate checks below.
{
  const bytes = Buffer.from(ENTRY, "utf8");
  if (bytes.length > 640) throw new Error(`entry byte length ${bytes.length} exceeds 640-byte sanity cap`);
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw new Error("entry must not start with a UTF-8 BOM");
  }
  for (let i = 0; i < ENTRY.length; i++) {
    const code = ENTRY.charCodeAt(i);
    if (code < 0x20 && code !== 0x09) throw new Error(`control character U+${code.toString(16)} at index ${i}`);
    if (code === 0x7f) throw new Error(`DEL character at index ${i}`);
  }
  if (Buffer.from(ENTRY, "utf8").toString("utf8") !== ENTRY) {
    throw new Error("entry is not valid UTF-8 round-trip text");
  }
}

// Gate: 1-160 characters, single line, not only whitespace.
if (ENTRY.length < 1 || ENTRY.length > 160) {
  throw new Error(`entry length ${ENTRY.length} outside gate 1-160`);
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  throw new Error("entry must be a single line");
}
if (ENTRY.trim().length === 0) {
  throw new Error("entry must not be only whitespace");
}

// Empty /output CONTENTS only; never remove the mounted /output dir itself.
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
for (const name of readdirSync(OUT_DIR)) {
  rmSync(`${OUT_DIR}/${name}`, { recursive: true, force: true });
}

writeFileSync(OUT_FILE, ENTRY, "utf8");

// Verify with a sha256 read-back.
const written = readFileSync(OUT_FILE, "utf8");
if (written !== ENTRY) throw new Error("read-back mismatch");
const hash = createHash("sha256").update(written, "utf8").digest("hex");
console.log(`wrote ${OUT_FILE} (${written.length} chars, sha256 ${hash})`);
console.log(written);
