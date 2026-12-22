import assert from "node:assert/strict";
import { test } from "node:test";

import { laneFor, renderReport, summarize } from "../lib/summary.mjs";

const golden = [
  {
    file: "a.js",
    start_line: 1,
    message: "Leaks a connection",
    tp_fp: "tp",
    severity: "high",
    category: "reliability",
  },
  {
    file: "a.js",
    start_line: 9,
    message: "Lets anyone in",
    tp_fp: "tp",
    severity: "high",
    category: "security",
  },
  {
    file: "b.js",
    start_line: 2,
    message: "Unclear name",
    tp_fp: "tp",
    severity: "low",
    category: "maintainability",
  },
  {
    file: "b.js",
    start_line: 5,
    message: "Not a problem",
    tp_fp: "fp",
    severity: "low",
    category: "testing",
  },
];
const found = (status, covered = []) => ({
  status,
  covered_golden_indices: covered,
});
const pr = (details, lanes, review = {}) => ({
  key: "o_r_1-abc",
  entry: { nwo: "o/r", pr_number: 1 },
  golden,
  details,
  entries: lanes.map((lane) => ({ lane })),
  review: {
    cost_usd: 2,
    duration_ms: 600000,
    verdict: "NOT READY",
    limits: [],
    ...review,
  },
});

const A = {
  name: "Baseline",
  prs: [
    pr(
      [found("matched_tp", [0]), found("matched_fp", [3]), found("novel_fp")],
      ["quality", "test-coverage", "quality"],
    ),
  ],
  failed: [{ key: "o_r_2-def", reason: "timed out" }],
  judge: "anthropic/x",
};
const B = {
  name: "Whole change",
  prs: [
    pr([found("matched_tp", [0, 2]), found("novel_tp")], ["change", "change"]),
  ],
  failed: [],
  judge: "anthropic/x",
};

test("counts what each setup caught, as ReviewBench does", () => {
  const a = summarize(A);
  assert.deepEqual(a.recall, { hit: 1, of: 3 });
  assert.deepEqual(a.groundedPrecision, { hit: 1, of: 2 });
  assert.deepEqual(a.precision, { hit: 1, of: 3 });
  assert.deepEqual(a.bySeverity.high, { hit: 1, of: 2 });
  assert.deepEqual(a.byCategory.security, { hit: 0, of: 1 });
  assert.deepEqual(summarize(B).recall, { hit: 2, of: 3 });
  assert.deepEqual(summarize(B).precision, { hit: 2, of: 2 });
});

test("counts false alarms against the lane that raised them", () => {
  assert.deepEqual(summarize(A).lanes, {
    quality: { kept: 2, wrong: 1 },
    "test-coverage": { kept: 1, wrong: 1 },
  });
});

test("names the lane that should have caught each kind of problem", () => {
  assert.equal(laneFor("security"), "security");
  assert.equal(laneFor("documentation"), "comment");
  assert.equal(laneFor("reliability"), "quality");
});

test("compares setups only on pull requests that all of them finished", () => {
  const extra = { ...pr([found("novel_fp")], ["quality"]), key: "only-in-b" };
  const page = renderReport(
    { A, B: { ...B, prs: [...B.prs, extra] } },
    { conclusions: "" },
  );
  assert.match(page, /1 pull request that every setup finished/);
  assert.match(
    page,
    /\| Problems caught \| 1 of 3 \(33%\) \| 2 of 3 \(67%\) \|/,
  );
});

test("lists every missed high-severity problem with a link, and every failed review", () => {
  const page = renderReport({ A, B }, { conclusions: "Keep the lane." });
  assert.match(
    page,
    /https:\/\/github\.com\/o\/r\/pull\/1.*`a\.js:9`.*Lets anyone in.*\| security \| missed \| missed \|/,
  );
  assert.doesNotMatch(page, /Leaks a connection/);
  assert.match(page, /o_r_2-def.*timed out/);
  assert.ok(page.trimEnd().endsWith("Keep the lane."));
});

test("says so when nobody has written the conclusions yet", () => {
  assert.match(renderReport({ A }, { conclusions: "" }), /not written yet/i);
});
