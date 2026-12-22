import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = fileURLToPath(new URL("../..", import.meta.url));
const PATCHES = fileURLToPath(new URL("../setups/", import.meta.url));

const OPUS_5_6 = { model: "claude-opus-5-6" };

/**
 * The setups under test. Each starts from a released pack (`ref`), then applies an optional patch
 * from setups/, then the `model` and `effort` that `agents` gives by agent name.
 */
export const SETUPS = {
  A: { name: "Baseline (2.10.0)", ref: "v2.10.0" },
  B: {
    name: "Whole-change lane",
    ref: "v2.10.0",
    patch: "whole-change-lane.patch",
  },
  C: {
    name: "Opus 5.6",
    ref: "v2.10.0",
    agents: {
      "architecture-reviewer": OPUS_5_6,
      "comment-reviewer": OPUS_5_6,
      "quality-reviewer": OPUS_5_6,
      "security-reviewer": OPUS_5_6,
      "ui-reviewer": OPUS_5_6,
      verifier: OPUS_5_6,
    },
  },
};

/** Writes a setup's pack files to the empty folder `dir`, without touching this checkout. */
export function buildPack({ ref, patch, agents = {} }, dir) {
  const temp = mkdtempSync(join(tmpdir(), "orc-bench-index-"));
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: REPO,
      env: { ...process.env, GIT_INDEX_FILE: join(temp, "index") },
    });
  try {
    git("read-tree", ref);
    if (patch) git("apply", "--cached", join(PATCHES, patch));
    git("checkout-index", "--all", `--prefix=${dir.replaceAll("\\", "/")}/`);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }

  for (const [agent, settings] of Object.entries(agents)) {
    const file = join(dir, "agents", `${agent}.md`);
    let text = readFileSync(file, "utf8");
    for (const [key, value] of Object.entries(settings)) {
      const line = new RegExp(`^${key}: .+$`, "m");
      if (!line.test(text))
        throw new Error(`${agent} at ${ref} has no ${key} line to change`);
      text = text.replace(line, `${key}: ${value}`);
    }
    writeFileSync(file, text);
  }
}
