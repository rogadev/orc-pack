// Loads a folder of findings with ReviewBench's own loader, which is what the judge does first.
// score.mjs runs this inside the ReviewBench clone, with its TypeScript loader:
//
//   node --import tsx check-findings.mjs <findings folder>

import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const load = (path) => import(pathToFileURL(resolve(path)).href);
const {
  buildEvalInputSummary,
  candidateIdentityProblem,
  loadCandidateFindings,
  strictInputProblems,
} = await load("scripts/eval/input-validation.ts");

const golden = new Set(
  readdirSync("golden").map((file) => file.replace(/\.json$/, "")),
);
const loaded = loadCandidateFindings(process.argv[2]);
const summary = buildEvalInputSummary(loaded, golden, Infinity);
const problems = strictInputProblems(summary, loaded.stats, {
  strict: true,
  allowEmpty: summary.candidate_prs > 0,
});
for (const [key, { pr }] of loaded.byPR) {
  if (!golden.has(key)) continue;
  const { default: answer } = await import(
    pathToFileURL(resolve("golden", `${key}.json`)).href,
    {
      with: { type: "json" },
    }
  );
  const problem = candidateIdentityProblem(pr, answer.pr);
  if (problem) problems.push(`${key}: ${problem}`);
}

for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exit(1);
console.log(
  `${summary.candidate_prs} pull requests, ${summary.candidate_findings} findings: ReviewBench accepts them`,
);
