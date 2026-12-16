// Entry program for the make.fun bounty
// "Night Shift Operator: Retro-Futuristic Mission Patch".
//
// The patch itself (entry.png, 1024x1024, under 1 MiB) ships in this
// repository next to this file: a flat mid-century screen-print style
// circular mission patch — a cream robot operator in a red headset
// under a crescent moon, ringed by the words NIGHT SHIFT OPERATOR and
// an AUTONOMOUS 24/7 ribbon. The sandbox has no network and needs no
// image library: this program simply places those exact bytes at the
// path the grader reads, /output/entry.png, readable by every user.

import { chmodSync, copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// MAKEFUN_OUTPUT_DIR only exists so the same program can be tried
// locally outside the sandbox; in the sandbox the default applies.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const destination = join(outDir, "entry.png");

if (!existsSync(source)) {
  throw new Error(`entry.png is missing next to main.ts (looked in ${here})`);
}

const size = statSync(source).size;
if (size === 0 || size > 1_048_576) {
  throw new Error(`entry.png must be between 1 byte and 1 MiB, got ${size} bytes`);
}

mkdirSync(outDir, { recursive: true, mode: 0o755 });
copyFileSync(source, destination);
// The grader reads the output as a different user than the program,
// so the file must not stay owner-only.
chmodSync(destination, 0o644);

console.log(`wrote ${destination} (${size} bytes)`);
