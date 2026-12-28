// Runs one review inside a container that has no way out but Claude's API. It copies the repo,
// installs the setup's pack in it, runs /orc-review, and saves what came back to /out:
//
//   review.json    status ("ok", "failed", or "limit"), verdict, counts, usage, and time
//   report.md      the full report
//   scratch/       the reviewers' own reports, for finding out where a problem was lost
//   stream.jsonl   everything Claude Code printed
//
// Exits 0 when the review reached a verdict, 1 when it failed, and 3 when a plan limit stopped it.

import { execFileSync, spawn } from "node:child_process";
import {
  appendFileSync,
  copyFileSync,
  cpSync,
  createWriteStream,
  existsSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { createInterface } from "node:readline";

import { parseAutoBlock } from "../lib/findings.mjs";

const {
  BENCH_BASE: base,
  BENCH_HEAD: head,
  BENCH_SRC: src = "/src",
  BENCH_PACK: pack = "/pack",
  BENCH_PR: pr = "/pr",
  BENCH_OUT: out = "/out",
  BENCH_REPO: repo = "/work/repo",
  BENCH_MODEL: model = "claude-opus-5-6",
  BENCH_EFFORT: effort = "medium",
  BENCH_CLAUDE = '["claude"]',
} = process.env;

const EXIT = { ok: 0, failed: 1, limit: 3 };
const LIMIT_MESSAGE = /You've hit your [^\n]*(?:limit|budget)[^\n]*/;

function prepareRepo() {
  cpSync(src, repo, { recursive: true, verbatimSymlinks: true });
  const git = (...args) =>
    execFileSync("git", args, { cwd: repo, encoding: "utf8" });
  git("checkout", "--quiet", "--force", "--detach", head);
  // The remote's name would tell the reviewers that this is a benchmark.
  for (const remote of git("remote").split("\n").filter(Boolean))
    git("remote", "remove", remote);
  rmSync(join(repo, ".git", "FETCH_HEAD"), { force: true });

  // A repo's own settings could change the model or run commands, and its own /deep-review would stop
  // /orc-review before it starts.
  for (const file of ["settings.json", "settings.local.json"]) {
    rmSync(join(repo, ".claude", file), { force: true });
  }
  rmSync(join(repo, ".claude", "skills", "deep-review"), {
    recursive: true,
    force: true,
  });
  for (const folder of ["skills", "agents"]) {
    cpSync(join(pack, folder), join(repo, ".claude", folder), {
      recursive: true,
    });
  }
  appendFileSync(join(repo, ".git", "info", "exclude"), "\n.claude/\n");
}

function runClaude() {
  const [command, ...before] = JSON.parse(BENCH_CLAUDE);
  const args = [
    "-p",
    `/orc-review ${base}..${head} auto`,
    "--append-system-prompt",
    `The range under review is one pull request. Its title and description are in ${join(pr, "intent.md")}: put that text at the top of the review's intent file, as you would for a pull request target. GitHub and package registries can't be reached from here, so don't retry a command that needs them. Nobody can answer questions in this session.`,
    ...["--model", model, "--effort", effort],
    ...["--permission-mode", "bypassPermissions"],
    // The repo under review is a stranger's: none of its hooks or MCP servers may start.
    ...[
      "--setting-sources",
      "project,local",
      "--settings",
      '{"disableAllHooks":true}',
      "--strict-mcp-config",
    ],
    // Web search runs on Anthropic's side, so the closed network can't stop a lookup of the answers.
    ...["--disallowedTools", "WebSearch,WebFetch"],
    ...["--output-format", "stream-json", "--verbose"],
  ];
  const child = spawn(command, [...before, ...args], {
    cwd: repo,
    stdio: ["ignore", "pipe", "inherit"],
  });

  const seen = { results: [], limits: [], version: null };
  const log = createWriteStream(join(out, "stream.jsonl"));
  const lines = createInterface({ input: child.stdout });
  lines.on("line", (line) => {
    log.write(`${line}\n`);
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      return;
    }
    if (message.type === "result") seen.results.push(message);
    if (message.type === "rate_limit_event")
      seen.limits.push(message.rate_limit_info);
    if (message.type === "system" && message.subtype === "init")
      seen.version ??= message.claude_code_version;
  });
  return new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (code) => log.end(() => resolve({ ...seen, code })));
  });
}

function judge({ code, results, limits }) {
  const texts = results.map((result) => result.result ?? "");
  const limitMessage = texts
    .map((text) => LIMIT_MESSAGE.exec(text)?.[0])
    .find(Boolean);
  const refused = limits.some((limit) => limit?.status === "rejected");
  // A reviewer refused partway leaves a verdict with a hole in it, so that review runs again too.
  const block = texts.map(parseAutoBlock).findLast(Boolean);
  if (
    (!block && limitMessage) ||
    (refused && (!block || block.verdict === "INCOMPLETE"))
  ) {
    return {
      status: "limit",
      reason: limitMessage ?? "The plan's limit was reached during the review",
    };
  }
  if (!block) {
    const last = texts.at(-1)?.slice(-300) || "nothing";
    return {
      status: "failed",
      reason: `no verdict (Claude Code exited ${code}); it last said: ${last}`,
    };
  }
  if (!existsSync(block.report))
    return {
      status: "failed",
      reason: `the report ${block.report} doesn't exist`,
    };

  copyFileSync(block.report, join(out, "report.md"));
  const { verdict, blockers, warnings, nits, report } = block;
  // The review's scratch folder can also hold whole checkouts, which nobody reads later.
  cpSync(dirname(report), join(out, "scratch"), {
    recursive: true,
    filter: (path) =>
      path === dirname(report) ||
      !["tree", "base", "node_modules"].includes(basename(path)),
  });
  return { status: "ok", verdict, counts: { blockers, warnings, nits } };
}

const started = Date.now();
let review;
try {
  prepareRepo();
  const run = await runClaude();
  const last = run.results.at(-1);
  review = {
    ...judge(run),
    duration_ms: Date.now() - started,
    cost_usd: last?.total_cost_usd,
    models: last?.modelUsage,
    limits: run.limits,
    claude_code: run.version,
    model,
    effort,
  };
} catch (error) {
  review = {
    status: "failed",
    reason: error.message,
    duration_ms: Date.now() - started,
  };
}
writeFileSync(join(out, "review.json"), JSON.stringify(review, null, 2));
if (review.status !== "ok") console.error(review.reason);
process.exitCode = EXIT[review.status];
