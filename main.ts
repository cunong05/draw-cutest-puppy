// Draw the Cutest Puppy — make.fun bounty entrypoint (Node 22, no deps).
// Runs the procedural puppy renderer (draw-puppy.mjs) and places the
// finished PNG where the grader expects it:
//   $MAKEFUN_OUTPUT_DIR/entry.png, or /output/entry.png by default.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// 1. Render the puppy into the repo's output/ directory.
const run = spawnSync(process.execPath, ["draw-puppy.mjs"], {
  cwd: root,
  stdio: "inherit",
});
if (run.status !== 0) {
  console.error("draw-puppy.mjs failed with exit code", run.status);
  process.exit(run.status ?? 1);
}

// 2. Copy the rendered PNG to the grader's output directory.
const src = join(root, "output", "entry.png");
if (!existsSync(src)) {
  console.error("expected rendered file missing:", src);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);
// The renderer is fully deterministic, so the copy must hash identically.
const hash = createHash("sha256").update(readFileSync(dest)).digest("hex");
console.log(`wrote ${dest} (${statSync(dest).size} bytes, sha256 ${hash})`);
