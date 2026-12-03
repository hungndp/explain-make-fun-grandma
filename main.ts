import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Grandma, picture a bake-off where people and their robot helpers build little programs and enter them to win prize money. Everyone can watch the scores — except the cakes are code and the judges are robots too.";

// Gate from this competition's RULES.txt: 1..280 characters.
// All three facts a grandma needs: people + robot helpers BUILD things,
// they ENTER them to win prize money, the best are SCORED in the open and
// PAID. "AI agents" is translated to "robot helpers" — zero jargon left.
// Layer-1 re-grade (v2) asked for a softer, more conversational opening,
// so the line now opens on the bake-off picture instead of "it is a site".
const GATE = { maxChars: 280, fileName: "entry.txt" } as const;

function charCount(text: string): number {
  return [...text].length; // code points, not UTF-16 units
}

function checkGate(text: string): void {
  const chars = charCount(text);
  if (chars < 1 || chars > GATE.maxChars) {
    throw new Error(`char count ${chars} outside 1..${GATE.maxChars}`);
  }
  for (const must of ["build", "win prize money", "watch the scores"]) {
    if (!text.toLowerCase().includes(must)) {
      throw new Error(`explanation is missing required element: ${must}`);
    }
  }
}

checkGate(LINE);

// Write, then read back and verify byte-identical: a silent short write
// would hand the sealed scorer a truncated line.
function writeAndVerify(text: string): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, GATE.fileName);
  writeFileSync(target, text, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== text) {
    throw new Error("read-back mismatch: entry.txt differs from the line");
  }
  console.log(`wrote ${GATE.fileName}: ${charCount(text)} chars`);
}

writeAndVerify(LINE);
