import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parseReport, toFindingsFile } from "./findings.mjs";
import { LimitError } from "./queue.mjs";

export const RESULTS = fileURLToPath(new URL("../results/", import.meta.url));

export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

export const paths = (setup, key) => ({
  review: join(RESULTS, setup, "reviews", key),
  findings: join(RESULTS, setup, "findings", `${key}.json`),
  scores: join(RESULTS, setup, "scoring", "results.json"),
  details: join(RESULTS, setup, "scoring", "results.details.json"),
});

export function isReviewed(dir) {
  const file = join(dir, "review.json");
  return existsSync(file) && readJson(file).status === "ok";
}

function tokens(models) {
  const sum = (key) =>
    Object.values(models ?? {}).reduce(
      (total, model) => total + (model[key] ?? 0),
      0,
    );
  const cached = sum("cacheReadInputTokens");
  const input = sum("inputTokens") + sum("cacheCreationInputTokens") + cached;
  const output = sum("outputTokens");
  return {
    prompt_tokens: input,
    completion_tokens: output,
    total_tokens: input + output,
    cached_tokens: cached,
  };
}

/**
 * Turns the review saved in `dir` into the findings file `out`, and saves what ReviewBench's format
 * has no room for (each finding's lane and severity) beside the review. Throws, writing nothing,
 * when the review failed or its report can't be read in full.
 */
export function finishReview({ dir, out, pr, setup }) {
  const file = join(dir, "review.json");
  if (!existsSync(file)) throw new Error("the review ended without a result");
  const review = readJson(file);
  if (review.status === "limit") throw new LimitError(review.reason);
  if (review.status !== "ok") throw new Error(review.reason);

  const { entries, setAside } = parseReport(
    readFileSync(join(dir, "report.md"), "utf8"),
  );
  const { blockers, warnings, nits } = review.counts;
  const expected = blockers + warnings + nits;
  const found = entries.length + setAside.length;
  if (found === 0 && expected > 0) {
    throw new Error(
      `the verdict counts ${expected} findings, but none could be read from the report`,
    );
  }

  writeFileSync(
    join(dir, "entries.json"),
    JSON.stringify({ entries, setAside, expected, found }, null, 2),
  );
  const usage = {
    ...tokens(review.models),
    time_in_ms: review.duration_ms,
    cost_usd: review.cost_usd,
  };
  mkdirSync(dirname(out), { recursive: true });
  // Written under another name first, so a stop halfway never leaves a partial result behind.
  writeFileSync(
    `${out}.tmp`,
    JSON.stringify(toFindingsFile({ pr, setup, entries, usage }), null, 2),
  );
  renameSync(`${out}.tmp`, out);
  return { entries, setAside, expected, found };
}
