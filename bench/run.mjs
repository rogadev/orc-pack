// Reviews ReviewBench's test pull requests with /orc-review, one container each. See README.md.
//
// Usage: node bench/run.mjs [--setup <A|B|C>]... [--pr <index or key>]... [--concurrency <n>]
//          [--timeout <minutes>] [--list]
//
// Exits 0 when every review asked for has a result, 1 when one failed, and 3 when the Claude plan's
// limit stopped the run. Running the same command again does only what's left.

import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

import {
  fetchRepo,
  runReview,
  startContainers,
  stopContainers,
} from "./lib/podman.mjs";
import { runPending } from "./lib/queue.mjs";
import { finishReview, isReviewed, paths, readJson } from "./lib/results.mjs";
import { CACHE, SECRETS, readSecret, testSet } from "./lib/reviewbench.mjs";
import { SETUPS, buildPack } from "./lib/setups.mjs";

function stop(message) {
  console.error(message);
  process.exit(1);
}

function readToken() {
  for (const name of ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"]) {
    if (process.env[name])
      stop(
        `${name} is set, and Claude Code would bill it instead of your plan. Unset it first.`,
      );
  }
  const token =
    process.env.CLAUDE_CODE_OAUTH_TOKEN || readSecret("claude-token");
  if (!token)
    stop(
      `No token. Run "claude setup-token" and save what it prints in ${join(SECRETS, "claude-token")}.`,
    );
  return token;
}

function emptyFolder(dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  return dir;
}

function pick(all, names, byName) {
  return names?.map((name) => byName(name) ?? stop(`Unknown: ${name}`)) ?? all;
}

async function review({ setup, entry, packs, token, timeoutMinutes }) {
  const { review: dir, findings: out } = paths(setup, entry.key);
  const { repo, pr_number, base, head } = entry;
  if (!isReviewed(dir)) {
    const volume = fetchRepo(entry, entry.key);
    const pr = join(CACHE, "pr", entry.key);
    mkdirSync(pr, { recursive: true });
    writeFileSync(
      join(pr, "intent.md"),
      `# ${entry.title}\n\n${entry.body ?? ""}\n`,
    );
    emptyFolder(dir);
    const name = `orc-bench-${setup}-${entry.key}`;
    const code = await runReview({
      name,
      volume,
      pack: packs[setup],
      pr,
      out: dir,
      entry,
      token,
      timeoutMinutes,
    });
    if (!existsSync(join(dir, "review.json"))) {
      const reason = `the container exited ${code} with no result; the time limit is ${timeoutMinutes} minutes`;
      writeFileSync(
        join(dir, "review.json"),
        JSON.stringify({ status: "failed", reason }),
      );
    }
  }
  const { entries } = finishReview({
    dir,
    out,
    pr: { repo, pr_number, base, head },
    setup,
  });
  const { verdict, duration_ms, cost_usd } = readJson(join(dir, "review.json"));
  const minutes = Math.round(duration_ms / 60000);
  console.log(
    `${setup} ${entry.key}: ${verdict}, ${entries.length} findings, ${minutes} min, $${cost_usd?.toFixed(2)} at list price`,
  );
}

const { values } = parseArgs({
  options: {
    setup: { type: "string", multiple: true },
    pr: { type: "string", multiple: true },
    concurrency: { type: "string", default: "1" },
    timeout: { type: "string", default: "90" },
    list: { type: "boolean" },
  },
});

const token = values.list ? "" : readToken();
const setups = pick(Object.keys(SETUPS), values.setup, (name) =>
  SETUPS[name] ? name : undefined,
);
const everyPr = testSet();
const entries = pick(
  everyPr,
  values.pr,
  (name) => everyPr[name] ?? everyPr.find(({ key }) => key === name),
);
const hasResult = ({ setup, entry }) =>
  existsSync(paths(setup, entry.key).findings);

// One pull request at a time across the setups, so a run that stops early can still be compared.
const jobs = entries.flatMap((entry) =>
  setups.map((setup) => ({ name: `${setup} ${entry.key}`, setup, entry })),
);

if (values.list) {
  for (const job of jobs)
    console.log(
      `${hasResult(job) ? "done   " : "waiting"} ${everyPr.indexOf(job.entry)} ${job.name}`,
    );
  process.exit(0);
}

const packs = {};
for (const setup of setups) {
  packs[setup] = emptyFolder(join(CACHE, "packs", setup));
  buildPack(SETUPS[setup], packs[setup]);
}

process.on("SIGINT", () => {
  stopContainers();
  process.exit(130);
});

let outcome;
try {
  if (jobs.some((job) => !hasResult(job))) startContainers();
  outcome = await runPending({
    jobs,
    hasResult,
    concurrency: Number(values.concurrency),
    runJob: (job) =>
      review({ ...job, packs, token, timeoutMinutes: Number(values.timeout) }),
  });
} finally {
  stopContainers();
}

console.log(
  `${outcome.done} reviewed, ${outcome.skipped} already done, ${outcome.failed.length} failed`,
);
if (outcome.limit)
  console.log(
    `Stopped: ${outcome.limit}. Run the same command after the reset to carry on.`,
  );
process.exitCode = outcome.limit ? 3 : outcome.failed.length > 0 ? 1 : 0;
