// Scores finished reviews with ReviewBench's own judge, which calls the Anthropic API and bills the
// key you give it. See README.md.
//
// Usage: node bench/score.mjs [--setup <A|B|C>]... [--model <id>] [--concurrency <n>] [--check]
//
// `--check` only confirms that the judge can read the findings. It needs no key and calls no model.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { paths } from "./lib/results.mjs";
import {
  CACHE,
  SECRETS,
  getReviewBench,
  readSecret,
  run,
} from "./lib/reviewbench.mjs";
import { SETUPS } from "./lib/setups.mjs";

const { values } = parseArgs({
  options: {
    setup: { type: "string", multiple: true },
    model: { type: "string", default: "claude-sonnet-5" },
    concurrency: { type: "string", default: "4" },
    check: { type: "boolean" },
  },
});

const findingsOf = (setup) => dirname(paths(setup, "x").findings);
const setups =
  values.setup ??
  Object.keys(SETUPS).filter((setup) => existsSync(findingsOf(setup)));
const missing = setups.find((setup) => !existsSync(findingsOf(setup)));
if (setups.length === 0 || missing) {
  console.error(
    `${missing ?? "No setup"} has no finished reviews. Run node bench/run.mjs first.`,
  );
  process.exit(1);
}

const key = process.env.ANTHROPIC_API_KEY || readSecret("judge-key");
if (!values.check && !key) {
  console.error(
    `No API key for the judge. Save one in ${join(SECRETS, "judge-key")}.`,
  );
  process.exit(1);
}

const bench = getReviewBench();
const node = (args, env = {}) =>
  run(process.execPath, args, { cwd: bench, env: { ...process.env, ...env } });
if (!existsSync(join(bench, "node_modules"))) {
  // The shell is what finds npm on Windows. The arguments are fixed, so nothing here needs quoting.
  run("npm ci --ignore-scripts --no-audit --no-fund", [], {
    cwd: bench,
    shell: true,
  });
}

// ReviewBench's model list is older than some judges. This adds the one asked for, in a folder of
// its own rather than in your pi settings.
const judge = join(CACHE, "judge");
mkdirSync(judge, { recursive: true });
const model = {
  id: values.model,
  reasoning: true,
  contextWindow: 1000000,
  maxTokens: 64000,
};
const providers = {
  anthropic: { apiKey: "ANTHROPIC_API_KEY", models: [model] },
};
writeFileSync(
  join(judge, "models.json"),
  JSON.stringify({ providers }, null, 2),
);

const checker = fileURLToPath(
  new URL("lib/check-findings.mjs", import.meta.url),
);
try {
  for (const setup of setups) {
    console.log(`== ${setup}. ${SETUPS[setup].name}`);
    const findings = findingsOf(setup);
    node(["--import", "tsx", checker, findings]);
    if (values.check) continue;
    node(
      [
        ...["--import", "tsx", "scripts/eval/eval.ts", "--candidate", findings],
        ...[
          "--provider",
          "anthropic",
          "--model",
          values.model,
          "--concurrency",
          values.concurrency,
        ],
        ...[
          "--output",
          paths(setup, "x").scores,
          "--repo-dir",
          join(CACHE, "judge-repos"),
        ],
      ],
      { ANTHROPIC_API_KEY: key, PI_CODING_AGENT_DIR: judge },
    );
  }
} catch {
  // The step that failed has already printed why.
  process.exitCode = 1;
}
