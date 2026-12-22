// Writes bench/results/report.md from the scores in bench/results/. See README.md.
//
// Usage: node bench/report.mjs

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { RESULTS, paths, readJson } from "./lib/results.mjs";
import { goldenFor, testSet } from "./lib/reviewbench.mjs";
import { SETUPS } from "./lib/setups.mjs";
import { renderReport } from "./lib/summary.mjs";

function load(setup, entries) {
  const { scores, details } = paths(setup, "");
  if (!existsSync(scores)) return null;
  const judged = new Map(
    readJson(details).map((pr) => [pr.pr_key, pr.candidate_findings]),
  );
  const prs = [];
  const failed = [];
  for (const entry of entries) {
    const { key } = entry;
    const { review: dir, findings } = paths(setup, key);
    if (judged.has(key)) {
      const { entries: raised } = readJson(join(dir, "entries.json"));
      const review = readJson(join(dir, "review.json"));
      prs.push({
        key,
        entry,
        golden: goldenFor(key),
        details: judged.get(key),
        entries: raised,
        review,
      });
    } else {
      const file = join(dir, "review.json");
      const reason = existsSync(findings)
        ? "not scored"
        : existsSync(file)
          ? readJson(file).reason
          : "not reviewed";
      failed.push({
        key,
        reason:
          reason ??
          "the report couldn't be read; run the review again to see why",
      });
    }
  }
  return {
    name: SETUPS[setup].name,
    prs,
    failed,
    judge: readJson(scores).eval_config.classifier_model,
  };
}

const entries = testSet();
const loaded = Object.keys(SETUPS)
  .map((setup) => [setup, load(setup, entries)])
  .filter(([, setup]) => setup);
if (loaded.length === 0) {
  console.error("No scores yet. Run node bench/score.mjs first.");
  process.exit(1);
}

const conclusions = join(RESULTS, "conclusions.md");
const page = renderReport(Object.fromEntries(loaded), {
  conclusions: existsSync(conclusions) ? readFileSync(conclusions, "utf8") : "",
});
writeFileSync(join(RESULTS, "report.md"), page);
console.log(`Wrote ${join(RESULTS, "report.md")}`);
