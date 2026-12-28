// Turns the judge's decisions into bench/results/report.md. The counting follows ReviewBench's
// scripts/eval/scorer.ts: a real problem is caught when any finding covers it, and a finding is
// right when it matches a real problem or the judge calls it a new one.

const SEVERITIES = ["high", "medium", "low"];
const RIGHT = new Set(["matched_tp", "novel_tp"]);

const LANE_BY_CATEGORY = {
  accessibility: "ui",
  "api-architecture": "architecture",
  documentation: "comment",
  security: "security",
  testing: "test-coverage",
};

/** The lane whose job covers a ReviewBench category. Quality takes every category not listed. */
export const laneFor = (category) => LANE_BY_CATEGORY[category] ?? "quality";

function tally(problems) {
  return {
    hit: problems.filter(({ caught }) => caught).length,
    of: problems.length,
  };
}

function groupBy(items, keyOf) {
  const groups = {};
  for (const item of items) (groups[keyOf(item)] ??= []).push(item);
  return groups;
}

const mapValues = (object, change) =>
  Object.fromEntries(
    Object.entries(object).map(([key, value]) => [key, change(value)]),
  );

function problemsIn({ key, entry, golden, details }) {
  const covered = new Set(
    details.flatMap((finding) => finding.covered_golden_indices),
  );
  return golden
    .map((problem, index) => ({
      ...problem,
      id: `${key}#${index}`,
      entry,
      caught: covered.has(index),
    }))
    .filter((problem) => problem.tp_fp === "tp");
}

/** How much of the plan's weekly limit the review saw used while it ran, or null when it can't tell. */
function weeklyUse({ limits = [] }) {
  const seen = limits
    .map((limit) => limit?.unifiedWindows?.seven_day?.utilization)
    .filter((use) => use !== undefined);
  return seen.length > 1 ? seen.at(-1) - seen[0] : null;
}

export function summarize({ prs }) {
  const problems = prs.flatMap(problemsIn);
  const findings = prs.flatMap(({ details, entries }) =>
    details.map(({ status }, index) => ({
      status,
      lane: entries[index]?.lane ?? "not named",
    })),
  );
  const count = (...statuses) =>
    findings.filter(({ status }) => statuses.includes(status)).length;
  const reviews = prs.map(({ review }) => review);
  const total = (values) =>
    values.reduce((sum, value) => sum + (value ?? 0), 0);
  const average = (values) =>
    values.length > 0 ? total(values) / values.length : 0;
  return {
    problems,
    recall: tally(problems),
    groundedPrecision: {
      hit: count("matched_tp"),
      of: count("matched_tp", "matched_fp"),
    },
    precision: { hit: count(...RIGHT), of: findings.length },
    bySeverity: mapValues(
      groupBy(problems, ({ severity }) => severity),
      tally,
    ),
    byCategory: mapValues(
      groupBy(problems, ({ category }) => category),
      tally,
    ),
    lanes: mapValues(
      groupBy(findings, ({ lane }) => lane),
      (raised) => ({
        kept: raised.length,
        wrong: raised.filter(({ status }) => !RIGHT.has(status)).length,
      }),
    ),
    cost: average(reviews.map(({ cost_usd }) => cost_usd)),
    minutes: average(reviews.map(({ duration_ms }) => duration_ms)) / 60000,
    weekly: total(reviews.map(weeklyUse)),
    incomplete: reviews.filter(({ verdict }) => verdict === "INCOMPLETE")
      .length,
  };
}

function table(header, rows) {
  const line = (cells) => `| ${cells.join(" | ")} |`;
  return [line(header), line(header.map(() => "---")), ...rows.map(line)].join(
    "\n",
  );
}

function share({ hit, of } = { hit: 0, of: 0 }) {
  return of === 0
    ? "none"
    : `${hit} of ${of} (${Math.round((hit / of) * 100)}%)`;
}

const cell = (text) => text.replace(/\s+/g, " ").replaceAll("|", "\\|");
const clip = (text) => (text.length > 220 ? `${text.slice(0, 219)}…` : text);

function weakestAreas(summaries) {
  const missed = Object.values(summaries).flatMap(({ problems }) =>
    problems.filter(({ caught }) => !caught),
  );
  const weight = { high: 9, medium: 3, low: 1 };
  return Object.entries(groupBy(missed, ({ category }) => category))
    .map(([category, items]) => ({
      category,
      score: items.reduce((sum, { severity }) => sum + weight[severity], 0),
      missed: SEVERITIES.map(
        (severity) =>
          `${items.filter((item) => item.severity === severity).length} ${severity}`,
      ),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

/** Renders the comparison of every setup given, on the pull requests that all of them finished. */
export function renderReport(setups, { conclusions }) {
  const ids = Object.keys(setups);
  const shared = setups[ids[0]].prs
    .map(({ key }) => key)
    .filter((key) =>
      ids.every((id) => setups[id].prs.some((pr) => pr.key === key)),
    );
  const summaries = mapValues(setups, ({ prs }) =>
    summarize({ prs: prs.filter(({ key }) => shared.includes(key)) }),
  );
  const each = (render) => ids.map((id) => render(summaries[id]));
  const keysOf = (field) =>
    [...new Set(each((summary) => Object.keys(summary[field])).flat())].sort();
  const caught = (id, problem) =>
    summaries[id].problems.find((other) => other.id === problem.id)?.caught;

  const missedHigh = summaries[ids[0]].problems.filter(
    (problem) =>
      problem.severity === "high" && ids.some((id) => !caught(id, problem)),
  );
  const failed = ids.flatMap((id) =>
    setups[id].failed.map(({ key, reason }) => [id, key, cell(clip(reason))]),
  );
  const header = ["", ...ids.map((id) => `${id}. ${setups[id].name}`)];
  const plural = shared.length === 1 ? "" : "s";

  return `# What /orc-review catches and misses

Judge: ${[...new Set(ids.map((id) => setups[id].judge))].join(", ")}. Compared on the ${shared.length} pull request${plural} that every setup finished. With a sample this small, a gap of a few findings doesn't separate two setups.

## Scores

${table(header, [
  ["Problems caught", ...each(({ recall }) => share(recall))],
  ...SEVERITIES.map((severity) => [
    `- ${severity} severity`,
    ...each(({ bySeverity }) => share(bySeverity[severity])),
  ]),
  ["Findings that were right", ...each(({ precision }) => share(precision))],
  [
    "- counting only problems the experts listed",
    ...each(({ groundedPrecision }) => share(groundedPrecision)),
  ],
  ["Verdicts of Review incomplete", ...each(({ incomplete }) => incomplete)],
  [
    "Cost per review, at list price",
    ...each(({ cost }) => `$${cost.toFixed(2)}`),
  ],
  ["Minutes per review", ...each(({ minutes }) => minutes.toFixed(0))],
  [
    "Weekly limit used, as far as Claude Code said",
    ...each(({ weekly }) => `${(weekly * 100).toFixed(0)}%`),
  ],
])}

## Problems caught, by kind

${table(
  [...header, "Lane that covers it"],
  keysOf("byCategory").map((key) => [
    key,
    ...each(({ byCategory }) => share(byCategory[key])),
    laneFor(key),
  ]),
)}

## High-severity problems that a setup missed

${
  missedHigh.length === 0
    ? "None."
    : table(
        ["Pull request", "Place", "Problem", "Lane", ...ids],
        missedHigh.map((problem) => [
          `https://github.com/${problem.entry.nwo}/pull/${problem.entry.pr_number}`,
          `\`${problem.file}:${problem.start_line}\``,
          cell(clip(problem.message)),
          laneFor(problem.category),
          ...ids.map((id) => (caught(id, problem) ? "caught" : "missed")),
        ]),
      )
}

## False alarms, by lane

Each cell is the findings that were wrong, out of those the lane got into the report.

${table(
  header,
  keysOf("lanes").map((lane) => [
    lane,
    ...each(({ lanes }) =>
      share(lanes[lane] && { hit: lanes[lane].wrong, of: lanes[lane].kept }),
    ),
  ]),
)}

## Pull requests with no score

${failed.length === 0 ? "None." : table(["Setup", "Pull request", "Why"], failed)}

## The three weakest areas

Ranked by what was missed across the setups, with a high counting 9, a medium 3, and a low 1.

${weakestAreas(summaries)
  .map(
    ({ category, missed }, index) =>
      `${index + 1}. **${category}** (${laneFor(category)}): missed ${missed.join(", ")}`,
  )
  .join("\n")}

## Conclusions

${conclusions.trim() || "Not written yet. Read the scores and the missed problems, then write `bench/results/conclusions.md` and run this again."}
`;
}
