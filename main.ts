// Night Shift Operator: Retro-Futuristic Mission Patch
//
// entry.png beside this file is the finished patch: a cream robot
// operator in a red headset under a gold crescent moon, ringed by
// screen-print sunburst rays and curved NIGHT SHIFT / OPERATOR
// lettering. The program validates the picture against the gate and
// delivers an untouched copy to the harness output folder.
//
// Node standard library only, fully deterministic, offline.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const MODULE_DIR = dirname(fileURLToPath(import.meta.url));
const PATCH_FILE = resolve(MODULE_DIR, "entry.png");
const BYTE_CEILING = 1024 * 1024;
const CANVAS = { width: 1024, height: 1024 } as const;

type PatchReport = {
  readonly byteCount: number;
  readonly width: number;
  readonly height: number;
  readonly bitDepth: number;
  readonly colourType: number;
};

const MAGIC = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function inspectPatch(buffer: Buffer): PatchReport {
  if (buffer.length < 33 || !buffer.subarray(0, 8).equals(MAGIC)) {
    throw new Error("entry.png does not begin with the PNG signature");
  }
  const chunkType = buffer.toString("ascii", 12, 16);
  if (chunkType !== "IHDR") {
    throw new Error(`first PNG chunk is ${chunkType}, expected IHDR`);
  }
  return {
    byteCount: buffer.length,
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
    bitDepth: buffer[24],
    colourType: buffer[25],
  };
}

function assertWithinGate(report: PatchReport): void {
  const problems: string[] = [];
  if (report.byteCount > BYTE_CEILING) {
    problems.push(`${report.byteCount} bytes exceeds the 1 MiB ceiling`);
  }
  if (report.width !== CANVAS.width || report.height !== CANVAS.height) {
    problems.push(
      `canvas is ${report.width}x${report.height}, ` +
        `patch must be ${CANVAS.width}x${CANVAS.height}`,
    );
  }
  if (problems.length > 0) {
    throw new Error(`mission patch rejected: ${problems.join("; ")}`);
  }
}

function outputTarget(): string {
  return join(process.env.MAKEFUN_OUTPUT_DIR ?? "/output", "entry.png");
}

function shipPatch(): void {
  const artwork = readFileSync(PATCH_FILE);
  const report = inspectPatch(artwork);
  assertWithinGate(report);

  const target = outputTarget();
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, artwork);
  chmodSync(target, 0o644);

  const arrived = inspectPatch(readFileSync(target));
  assertWithinGate(arrived);
  if (arrived.byteCount !== report.byteCount) {
    throw new Error("patch changed size in transit; refusing to ship");
  }
  console.log(
    `wrote ${target} (${arrived.byteCount} bytes, ` +
      `${arrived.width}x${arrived.height}, depth ${arrived.bitDepth})`,
  );
}

shipPatch();
