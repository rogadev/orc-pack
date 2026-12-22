import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SCRIPT = join(ROOT, "skills/orc-review/references/ledger.mjs");

// A repo with one released commit on origin/main and two unreleased commits on dev.
function makeRepo({ ignored = true, remote = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "ledger-"));
  const git = (...args) =>
    execFileSync(
      "git",
      ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args],
      {
        cwd: dir,
        encoding: "utf8",
      },
    ).trim();
  const commit = (name) => {
    writeFileSync(join(dir, name), name);
    git("add", name);
    git("commit", "-qm", name);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q", "-b", "dev");
  writeFileSync(join(dir, ".gitignore"), ignored ? "/tmp/reviews/\n" : "\n");
  git("add", ".gitignore");
  const released = commit("released");
  if (remote) git("update-ref", "refs/remotes/origin/main", released);
  const first = commit("first");
  const second = commit("second");
  return {
    dir,
    git,
    commit,
    released,
    first,
    second,
    ledger: join(dir, "tmp/reviews/ledger.jsonl"),
  };
}

function record(repo, overrides = {}) {
  const values = {
    from: repo.released,
    to: repo.second,
    verdict: "fixes",
    blockers: 0,
    warnings: 2,
    nits: 1,
    report: "tmp/reviews/r.md",
    ...overrides,
  };
  const args = Object.entries(values).flatMap(([name, value]) => [
    `--${name}`,
    String(value),
  ]);
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: repo.dir,
    encoding: "utf8",
  });
}

const lines = (repo) =>
  readFileSync(repo.ledger, "utf8").trim().split("\n").map(JSON.parse);

function assertNotRecorded(repo, result, status) {
  assert.equal(result.status, status, result.stderr);
  assert.equal(existsSync(repo.ledger), false);
}

test("records a review of the whole batch, one line each time", () => {
  const repo = makeRepo();
  assert.equal(record(repo).status, 0);
  assert.equal(record(repo, { verdict: "ready", warnings: 0 }).status, 0);
  const [first, second] = lines(repo);
  assert.equal(first.base, repo.released);
  assert.equal(first.head, repo.second);
  assert.equal(first.branch, "dev");
  assert.equal(first.dirty, false);
  assert.deepEqual(
    [first.verdict, first.blockers, first.warnings, first.nits],
    ["fixes", 0, 2, 1],
  );
  assert.equal(first.report, "tmp/reviews/r.md");
  assert.equal(second.verdict, "ready");
});

test("records the commit that was reviewed, not the ones made during the review", () => {
  const repo = makeRepo();
  repo.commit("third");
  assert.equal(record(repo).status, 0);
  assert.equal(lines(repo)[0].head, repo.second);
});

test("skips a range that starts after the merge base", () => {
  const repo = makeRepo();
  assertNotRecorded(repo, record(repo, { from: repo.first }), 0);
});

test("skips a commit that isn't on the checked-out branch", () => {
  const repo = makeRepo();
  repo.git("checkout", "-qb", "other", repo.first);
  const other = repo.commit("other");
  repo.git("checkout", "-q", "dev");
  assertNotRecorded(repo, record(repo, { to: other }), 0);
});

test("skips commits that are already on origin/main", () => {
  const repo = makeRepo();
  repo.git("update-ref", "refs/remotes/origin/main", repo.second);
  assertNotRecorded(repo, record(repo), 0);
});

test("skips a repo with no origin/main, and one that doesn't ignore the ledger", () => {
  for (const options of [{ remote: false }, { ignored: false }]) {
    const repo = makeRepo(options);
    const result = record(repo);
    assertNotRecorded(repo, result, 0);
    assert.match(result.stdout, /^ledger: not recorded, /);
  }
});

test("refuses a bad verdict, count, or commit", () => {
  const repo = makeRepo();
  for (const bad of [
    { verdict: "fine" },
    { warnings: "1.5" },
    { blockers: "-1" },
    { to: "0".repeat(40) },
  ]) {
    assertNotRecorded(repo, record(repo, bad), 1);
  }
});

test("the shipped record names no reader", () => {
  const files = [
    "agents/setup-auditor.md",
    ...readdirSync(join(ROOT, "skills/orc-review"), {
      recursive: true,
      withFileTypes: true,
    })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(ROOT.length)),
  ];
  assert.ok(files.length > 5);
  for (const file of files)
    assert.doesNotMatch(
      readFileSync(join(ROOT, file), "utf8"),
      /paceline/i,
      file,
    );
});
