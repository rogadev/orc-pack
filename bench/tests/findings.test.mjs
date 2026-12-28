import assert from "node:assert/strict";
import { test } from "node:test";

import {
  parseAutoBlock,
  parseReport,
  toFindingsFile,
} from "../lib/findings.mjs";

const REPORT = `# Review: aaa..bbb (4 files)

Reviewed: aaa..bbb on fix/feed

**Verdict:** Not ready
🔴 2 Blockers · 🟡 1 Warning (1 pre-existing) · 🔵 3 Nits

Plan (4 files):
- quality: ran (logic): 1 raised, 0 kept

## 🔴 Blockers
### 🔴 The unit tests fail
\`npm test\` exits 1: 2 failing. **Fix:** update the snapshot. (gate)

### 🔴 Each refresh uses up a connection
\`src/feed.js:27-31\` - \`reset()\` drops the old cursor without closing it, so the pool runs dry.

It takes ten refreshes. **Fix:** call \`previous.return()\` in \`src/routes.js:8\`. (change; also raised by security)

## 🟡 Warnings
### 🟡 Idle clients can block the feed
\`/work/repo/src/routes.js:4\` - each client holds a connection until it leaves. **Fix:** add a timeout. (security, pre-existing)

## 🔵 Nits
- 🔵 \`src/refresh.js:1, 9\` - the comment repeats the code (comment)
- 🔵 \`./src/feed.js:L3-L4\` - unused import (fallow, unverified)
- 🔵 \`src/feed.js:12\` - \`rows\` has no doc comment.

## Decisions
- **build:** hold a connection only while reading \`src/feed.js:3\`.
`;

const PR = {
  repo: "https://github.com/o/r",
  pr_number: 7,
  base: "a".repeat(40),
  head: "b".repeat(40),
};

test("reads each kept finding with its place, severity, and lane", () => {
  const { entries } = parseReport(REPORT);
  assert.deepEqual(
    entries.map(({ severity, lane, file, start_line, end_line }) => [
      severity,
      lane,
      file,
      start_line,
      end_line,
    ]),
    [
      ["blocker", "change", "src/feed.js", 27, 31],
      ["warning", "security", "src/routes.js", 4, 4],
      ["nit", "comment", "src/refresh.js", 1, 1],
      ["nit", "fallow", "src/feed.js", 3, 4],
      ["nit", null, "src/feed.js", 12, 12],
    ],
  );
});

test("a message says what is wrong and why, without the fix or the lane tag", () => {
  const [first] = parseReport(REPORT).entries;
  assert.equal(
    first.message,
    "Each refresh uses up a connection. `reset()` drops the old cursor without closing it, so the pool runs dry. It takes ten refreshes.",
  );
});

test("sets a gate failure aside, because it has no place in the code", () => {
  const { entries, setAside } = parseReport(REPORT);
  assert.equal(entries.length, 5);
  assert.deepEqual(setAside, ["The unit tests fail"]);
});

test("refuses a finding that names no line", () => {
  const report =
    "## 🟡 Warnings\n### 🟡 Something is off\nSomewhere in the service. **Fix:** look. (quality)\n";
  assert.throws(
    () => parseReport(report),
    /no file and line.*Something is off/,
  );
});

test("a report with no findings gives an empty list", () => {
  assert.deepEqual(
    parseReport("# Review\n\n**Verdict:** Ready to merge\n\n## Gate\npass\n")
      .entries,
    [],
  );
});

test("reads the auto-mode block", () => {
  const text = `Report text\n\`\`\`\n[AUTO-MODE REVIEW - orchestrator input, NOT a stopping point]
Verdict: READY AFTER SMALL FIXES
Blockers: 0  Warnings: 2  Nits: 11
Report: /tmp/tmp.x1/report.md
NOT READY or ...\n\`\`\``;
  assert.deepEqual(parseAutoBlock(text), {
    verdict: "READY AFTER SMALL FIXES",
    blockers: 0,
    warnings: 2,
    nits: 11,
    report: "/tmp/tmp.x1/report.md",
  });
  assert.equal(parseAutoBlock("no block here"), null);
});

test("writes ReviewBench's format", () => {
  const { entries } = parseReport(REPORT);
  const file = toFindingsFile({
    pr: PR,
    setup: "A",
    entries,
    usage: { time_in_ms: 5 },
  });
  assert.deepEqual(file.pr, PR);
  assert.equal(file.agent, "orc-review-A");
  assert.deepEqual(Object.keys(file.findings[0]), [
    "producer",
    "file",
    "start_line",
    "end_line",
    "message",
  ]);
  assert.deepEqual(file.usage, { time_in_ms: 5 });
});
