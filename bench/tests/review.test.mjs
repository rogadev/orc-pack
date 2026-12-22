import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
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

const REVIEW = fileURLToPath(
  new URL("../container/review.mjs", import.meta.url),
);

function git(cwd, ...args) {
  return execFileSync(
    "git",
    ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args],
    {
      cwd,
      encoding: "utf8",
    },
  ).trim();
}

// Runs the container's entry script on this machine, with a stand-in for Claude that prints
// `messages` as its output stream.
function review(messages, { exit = 0, report = null } = {}) {
  const root = mkdtempSync(join(tmpdir(), "bench-review-"));
  for (const name of [
    "src",
    "pack/skills/orc-review",
    "pack/agents",
    "pr",
    "out",
    "scratch",
  ]) {
    mkdirSync(join(root, name), { recursive: true });
  }
  const src = join(root, "src");
  git(src, "init", "-q");
  mkdirSync(join(src, ".claude", "skills", "deep-review"), { recursive: true });
  writeFileSync(
    join(src, ".claude", "skills", "deep-review", "SKILL.md"),
    "their own reviewer\n",
  );
  writeFileSync(join(src, ".claude", "settings.json"), "{}\n");
  writeFileSync(join(src, "a.txt"), "one\n");
  git(src, "add", ".");
  git(src, "commit", "-qm", "base");
  const base = git(src, "rev-parse", "HEAD");
  writeFileSync(join(src, "a.txt"), "two\n");
  git(src, "commit", "-qam", "change");
  const head = git(src, "rev-parse", "HEAD");
  git(src, "remote", "add", "origin", "https://github.com/review-bench/x");

  writeFileSync(join(root, "pack/skills/orc-review/SKILL.md"), "pack skill\n");
  writeFileSync(join(root, "pack/agents/verifier.md"), "pack agent\n");
  writeFileSync(join(root, "pr/intent.md"), "The title\n");
  const reportPath = join(root, "scratch", "report.md");
  if (report) writeFileSync(reportPath, report);
  const fake = join(root, "fake.mjs");
  const stream = messages.map((m) =>
    JSON.stringify(m).replaceAll(
      "REPORT",
      JSON.stringify(reportPath).slice(1, -1),
    ),
  );
  writeFileSync(
    fake,
    `import { writeFileSync } from "node:fs";
writeFileSync(${JSON.stringify(join(root, "argv.json"))}, JSON.stringify(process.argv.slice(2)));
process.stdout.write(${JSON.stringify(stream.join("\n") + "\n")});
process.exitCode = ${exit};
`,
  );
  const { status, stderr } = spawnSync(process.execPath, [REVIEW], {
    encoding: "utf8",
    env: {
      ...process.env,
      BENCH_BASE: base,
      BENCH_HEAD: head,
      BENCH_SRC: src,
      BENCH_PACK: join(root, "pack"),
      BENCH_PR: join(root, "pr"),
      BENCH_OUT: join(root, "out"),
      BENCH_REPO: join(root, "repo"),
      BENCH_CLAUDE: JSON.stringify([process.execPath, fake]),
    },
  });
  const file = join(root, "out", "review.json");
  return {
    status,
    stderr,
    root,
    repo: join(root, "repo"),
    range: `${base}..${head}`,
    result: existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null,
  };
}

const BLOCK = `Done.
[AUTO-MODE REVIEW - orchestrator input, NOT a stopping point]
Verdict: READY TO MERGE
Blockers: 0  Warnings: 0  Nits: 1
Report: REPORT
`;
const finished = (result, extra = {}) => ({
  type: "result",
  is_error: false,
  result,
  total_cost_usd: 2,
  modelUsage: {
    "claude-opus-5-5": {
      inputTokens: 1,
      outputTokens: 2,
      cacheReadInputTokens: 3,
      cacheCreationInputTokens: 4,
    },
  },
  ...extra,
});

test("saves a finished review, even when a later turn adds nothing", () => {
  const run = review([finished(BLOCK), finished("All agents have stopped.")], {
    report: "# Review\n",
  });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.result.status, "ok");
  assert.equal(run.result.verdict, "READY TO MERGE");
  assert.deepEqual(run.result.counts, { blockers: 0, warnings: 0, nits: 1 });
  assert.equal(
    readFileSync(join(run.root, "out", "report.md"), "utf8"),
    "# Review\n",
  );
});

test("installs the pack without touching the change, and hides where the repo came from", () => {
  const run = review([finished(BLOCK)], { report: "# Review\n" });
  assert.equal(
    readFileSync(join(run.repo, ".claude/skills/orc-review/SKILL.md"), "utf8"),
    "pack skill\n",
  );
  assert.equal(existsSync(join(run.repo, ".claude/skills/deep-review")), false);
  assert.equal(existsSync(join(run.repo, ".claude/settings.json")), false);
  assert.equal(git(run.repo, "diff", "--name-only", run.range), "a.txt");
  assert.equal(git(run.repo, "remote"), "");
  const argv = JSON.parse(readFileSync(join(run.root, "argv.json"), "utf8"));
  assert.ok(argv.includes(`/orc-review ${run.range} auto`));
  assert.ok(!argv.includes("--bare"));
});

test("fails when Claude exits with an error, or gives no verdict or report", () => {
  for (const run of [
    review([], { exit: 1 }),
    review([finished("I couldn't start.")]),
    review([finished(BLOCK)]),
    review([finished("Not logged in", { is_error: true })], { exit: 1 }),
  ]) {
    assert.equal(run.status, 1);
    assert.equal(run.result.status, "failed");
    assert.ok(run.result.reason);
  }
});

test("reports a plan limit as a limit", () => {
  const run = review(
    [
      finished("You've hit your weekly limit · resets Thu 12am", {
        is_error: true,
      }),
    ],
    { exit: 1 },
  );
  assert.equal(run.status, 3);
  assert.equal(run.result.status, "limit");
});

test("a review that finished while a reviewer was refused by a limit is run again", () => {
  const run = review(
    [
      {
        type: "rate_limit_event",
        rate_limit_info: {
          status: "rejected",
          rateLimitType: "five_hour",
          utilization: 1,
        },
      },
      finished(BLOCK.replace("READY TO MERGE", "INCOMPLETE")),
    ],
    { report: "# Review\n" },
  );
  assert.equal(run.status, 3);
  assert.equal(run.result.status, "limit");
});
