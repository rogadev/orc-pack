// Reads an /orc-review report and turns its kept findings into ReviewBench's format.
//
// The report's shape is the one in "## 5. Report" of skills/orc-review/SKILL.md: a section per
// severity, a "### " heading for each Blocker and Warning, and a list item for each Nit.

const SEVERITIES = { "🔴": "blocker", "🟡": "warning", "🔵": "nit" };

const LANES = [
  "security",
  "quality",
  "architecture",
  "ui",
  "test-coverage",
  "comment",
  "change",
  "fallow",
  "verifier",
  "gate",
];

// `path:12`, `path:12-20`, `path:L12-L20`, or `path:12, 40`, which counts as its first line.
const PLACE =
  /`(?!https?:)([^`\s]+?):L?(\d+)(?:\s*[-–]\s*L?(\d+))?(?:,[^`]*)?`/;

/** Reads the block `auto` adds to the end of a review, or null when there is none. */
export function parseAutoBlock(text) {
  const start = text.lastIndexOf("[AUTO-MODE REVIEW");
  if (start === -1) return null;
  const block = text.slice(start);
  const verdict = /^Verdict: (.+)$/m.exec(block)?.[1].trim();
  const counts = /^Blockers: (\d+)\s+Warnings: (\d+)\s+Nits: (\d+)/m.exec(
    block,
  );
  const report = /^Report: (.+)$/m.exec(block)?.[1].trim();
  if (!verdict || !counts || !report) return null;
  const [blockers, warnings, nits] = counts.slice(1).map(Number);
  return { verdict, blockers, warnings, nits, report };
}

function splitEntries(markdown) {
  const entries = [];
  let severity = null;
  let current = null;
  for (const line of markdown.replaceAll("\r\n", "\n").split("\n")) {
    const section = /^## (.*)$/.exec(line);
    if (section) {
      severity = SEVERITIES[[...section[1].trim()][0]] ?? null;
      current = null;
      continue;
    }
    if (!severity) continue;
    const start = /^(?:###+\s+|[-*]\s+|\d+\.\s+)(?:🔴|🟡|🔵)\s*(.*)$/u.exec(
      line,
    );
    if (start) {
      const heading = line.startsWith("#");
      current = {
        severity,
        title: heading ? start[1].trim() : "",
        body: heading ? "" : start[1],
      };
      entries.push(current);
    } else if (current) {
      current.body += `\n${line}`;
    }
  }
  return entries;
}

function readLane(text) {
  const tag = /\(([^()]*)\)[.\s]*$/.exec(text)?.[1];
  const names = tag?.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g) ?? [];
  const lane = names
    .map((name) => name.replace(/-reviewer$/, ""))
    .find((name) => LANES.includes(name));
  return {
    lane: lane ?? null,
    text: lane ? text.slice(0, text.lastIndexOf("(")) : text,
  };
}

const oneLine = (text) => text.replace(/\s+/g, " ").trim();
const endSentence = (text) => (/[.!?`]$/.test(text) ? text : `${text}.`);

function toMessage(title, text) {
  const problem = text
    .replace(PLACE, "")
    .replace(/\*\*Fix:\*\*[\s\S]*$/, "")
    .replace(/^[\s:–—-]+/, "");
  return [title && endSentence(oneLine(title)), oneLine(problem)]
    .filter(Boolean)
    .join(" ");
}

/**
 * Returns the report's kept findings, and the titles of the gate failures set aside: a failed check
 * has no place in the code, so ReviewBench can't match it. Throws on any other finding with no
 * file and line, rather than dropping it.
 */
export function parseReport(markdown) {
  const entries = [];
  const setAside = [];
  for (const { severity, title, body } of splitEntries(markdown)) {
    const { lane, text } = readLane(body);
    const place = PLACE.exec(text) ?? PLACE.exec(title);
    const name = title || oneLine(text).slice(0, 80);
    if (!place) {
      if (lane !== "gate")
        throw new Error(
          `the report has a finding with no file and line: ${name}`,
        );
      setAside.push(name);
      continue;
    }
    const start = Number(place[2]);
    entries.push({
      severity,
      lane,
      file: place[1].replace(/^\/work\/repo\//, "").replace(/^\.\//, ""),
      start_line: start,
      end_line: Math.max(start, Number(place[3] ?? start)),
      message: toMessage(title, text),
    });
  }
  return { entries, setAside };
}

/** Builds one pull request's findings file, as ReviewBench's docs/JUDGING_INPUT.md describes. */
export function toFindingsFile({ pr, setup, entries, usage }) {
  const agent = `orc-review-${setup}`;
  return {
    pr,
    agent,
    findings: entries.map(({ file, start_line, end_line, message }) => ({
      producer: agent,
      file,
      start_line,
      end_line,
      message,
    })),
    usage,
  };
}
