import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { finishReview } from "../lib/results.mjs";
import { LimitError, runPending } from "../lib/queue.mjs";
import { SETUPS, buildPack } from "../lib/setups.mjs";

const RUN = fileURLToPath(new URL("../run.mjs", import.meta.url));
const PR = {
  repo: "https://github.com/o/r",
  pr_number: 7,
  base: "a".repeat(40),
  head: "b".repeat(40),
};

function temp() {
  return mkdtempSync(join(tmpdir(), "bench-"));
}

for (const name of ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"]) {
  test(`run.mjs refuses to start when ${name} is set`, () => {
    const { status, stderr } = spawnSync(
      process.execPath,
      [RUN, "--setup", "A", "--pr", "0"],
      {
        env: {
          ...process.env,
          CLAUDE_CODE_OAUTH_TOKEN: "x",
          [name]: "sk-test",
        },
        encoding: "utf8",
      },
    );
    assert.equal(status, 1);
    assert.match(stderr, new RegExp(`${name} is set`));
  });
}

test("run.mjs refuses to start without a token", () => {
  const env = { ...process.env, ORC_BENCH_HOME: temp() };
  delete env.CLAUDE_CODE_OAUTH_TOKEN;
  delete env.ANTHROPIC_API_KEY;
  delete env.ANTHROPIC_AUTH_TOKEN;
  const { status, stderr } = spawnSync(
    process.execPath,
    [RUN, "--setup", "A", "--pr", "0"],
    { env, encoding: "utf8" },
  );
  assert.equal(status, 1);
  assert.match(stderr, /claude setup-token/);
});

test("a run stopped partway reviews only what has no result when it starts again", async () => {
  const finished = new Set();
  const reviewed = [];
  const jobs = ["p1", "p2", "p3", "p4"];
  const options = {
    jobs,
    concurrency: 1,
    hasResult: (job) => finished.has(job),
    log: () => {},
  };

  const first = await runPending({
    ...options,
    runJob: async (job) => {
      if (job === "p3") throw new LimitError("You've hit your weekly limit");
      reviewed.push(job);
      finished.add(job);
    },
  });
  assert.deepEqual(reviewed, ["p1", "p2"]);
  assert.equal(first.limit, "You've hit your weekly limit");

  const second = await runPending({
    ...options,
    runJob: async (job) => {
      reviewed.push(job);
      finished.add(job);
    },
  });
  assert.deepEqual(reviewed, ["p1", "p2", "p3", "p4"]);
  assert.deepEqual(second, { done: 2, skipped: 2, failed: [], limit: null });
});

test("one failed review doesn't stop the others, and is named", async () => {
  const result = await runPending({
    jobs: ["p1", "p2"],
    concurrency: 2,
    hasResult: () => false,
    log: () => {},
    runJob: async (job) => {
      if (job === "p1") throw new Error("timed out");
    },
  });
  assert.deepEqual(result, {
    done: 1,
    skipped: 0,
    failed: [{ job: "p1", reason: "timed out" }],
    limit: null,
  });
});

function reviewFolder(files) {
  const dir = temp();
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(
      join(dir, name),
      typeof content === "string" ? content : JSON.stringify(content),
    );
  }
  return dir;
}

test("a failed review writes no findings file", () => {
  const out = join(temp(), "findings", "k.json");
  for (const files of [
    {},
    { "review.json": { status: "failed", reason: "no verdict" } },
    {
      "review.json": {
        status: "ok",
        counts: { blockers: 1, warnings: 0, nits: 0 },
      },
      "report.md": "# Review\n",
    },
  ]) {
    assert.throws(() =>
      finishReview({ dir: reviewFolder(files), out, pr: PR, setup: "A" }),
    );
    assert.equal(existsSync(out), false);
  }
});

test("a review stopped by a plan limit is a limit, not a failure", () => {
  const dir = reviewFolder({
    "review.json": { status: "limit", reason: "You've hit your session limit" },
  });
  assert.throws(
    () => finishReview({ dir, out: join(dir, "f.json"), pr: PR, setup: "A" }),
    LimitError,
  );
});

test("a clean review writes an empty findings list", () => {
  const dir = reviewFolder({
    "review.json": {
      status: "ok",
      counts: { blockers: 0, warnings: 0, nits: 0 },
      duration_ms: 9,
      cost_usd: 1.5,
    },
    "report.md": "# Review\n\n**Verdict:** Ready to merge\n",
  });
  const out = join(dir, "findings", "k.json");
  finishReview({ dir, out, pr: PR, setup: "A" });
  assert.deepEqual(JSON.parse(readFileSync(out, "utf8")).findings, []);
});

test("each setup is 2.10.0 plus only its own change", () => {
  const root = temp();
  const pins = {};
  for (const name of ["A", "B", "C"]) {
    const dir = join(root, name);
    mkdirSync(dir);
    buildPack(SETUPS[name], dir);
    pins[name] = {
      change: existsSync(join(dir, "agents", "change-reviewer.md")),
      verifier: /^model: (.+)$/m.exec(
        readFileSync(join(dir, "agents", "verifier.md"), "utf8"),
      )[1],
      coverage: /^model: (.+)$/m.exec(
        readFileSync(join(dir, "agents", "test-coverage-reviewer.md"), "utf8"),
      )[1],
      wired: readFileSync(
        join(dir, "skills", "orc-review", "SKILL.md"),
        "utf8",
      ).includes("change-reviewer"),
    };
  }
  const base = {
    change: false,
    verifier: "claude-opus-5-5",
    coverage: "claude-sonnet-5-5",
    wired: false,
  };
  assert.deepEqual(pins, {
    A: base,
    B: { ...base, change: true, wired: true },
    C: { ...base, verifier: "claude-opus-5-6" },
  });
});
