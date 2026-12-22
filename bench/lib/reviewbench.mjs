import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { readJson } from "./results.mjs";

/** The ReviewBench commit every run uses, so its test set and answers never change between runs. */
export const REVIEWBENCH_COMMIT = "64281f31df0863f584544d481463d9efe14d8dfb";
export const CACHE = fileURLToPath(new URL("../.cache/", import.meta.url));
export const REVIEWBENCH = join(CACHE, "ReviewBench");

/** The folder outside the repo that holds the token and the judge's key. */
export const SECRETS =
  process.env.ORC_BENCH_HOME ?? join(homedir(), ".orc-bench");

export function readSecret(name) {
  const file = join(SECRETS, name);
  return existsSync(file) ? readFileSync(file, "utf8").trim() : "";
}

export function run(command, args, options = {}) {
  const { status, error } = spawnSync(command, args, {
    stdio: "inherit",
    ...options,
  });
  if (error) throw error;
  if (status !== 0) throw new Error(`${command} ${args[0]} exited ${status}`);
}

/** Clones ReviewBench at its pinned commit, the first time. */
export function getReviewBench() {
  if (!existsSync(join(REVIEWBENCH, "corpus"))) {
    run("git", ["init", "--quiet", REVIEWBENCH]);
    const git = (...args) => run("git", ["-C", REVIEWBENCH, ...args]);
    git(
      "fetch",
      "--quiet",
      "--depth",
      "1",
      "https://github.com/review-bench/ReviewBench",
      REVIEWBENCH_COMMIT,
    );
    git("checkout", "--quiet", "--detach", "FETCH_HEAD");
  }
  return REVIEWBENCH;
}

/** ReviewBench's name for a pull request, which its answer files and results also use. */
export const prKey = (entry) =>
  `${entry.nwo.replace("/", "_")}_${entry.pr_number}-${entry.head.slice(0, 8)}`;

export function testSet() {
  return readJson(join(getReviewBench(), "corpus", "test", "test.json")).map(
    (entry) => ({
      ...entry,
      pr_number: Number(entry.pr_number),
      key: prKey(entry),
    }),
  );
}

export const goldenFor = (key) =>
  readJson(join(REVIEWBENCH, "golden", `${key}.json`)).findings;
