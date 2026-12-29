#!/usr/bin/env node
// Turns Mermaid diagrams into one local web page, for a person reading in a terminal.
//
//   node view.mjs <file.md | file.mmd> [more files] [--out <page.html>] [--open]
//
// Reads every ```mermaid block of a Markdown file, or a whole .mmd file, and writes one page
// that draws them in order, titled by the heading above each block. A block that doesn't parse
// shows its error and source. Without --out, the page goes to the system's temp folder.
// --open also opens it in the default browser. Prints the page's path.
//
// Needs nothing installed. The page loads one pinned, hash-checked copy of Mermaid from
// jsDelivr, so viewing it needs a connection; the diagrams themselves are sent nowhere.

import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const MERMAID =
  "https://cdn.jsdelivr.net/npm/mermaid@13.0.0/dist/mermaid.min.js";
const INTEGRITY =
  "sha384-TxQHtmX41zT7+Usuq2Lc2q3Scx8O5jnvSSzQp9Gc4i6ikEsihcZ8gi3eLehP3b5F";

function fail(message) {
  console.error(message);
  process.exit(1);
}

/** Lists a file's diagrams as `{ title, source }`, skipping blocks nested in longer fences. */
function diagramsIn(file) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const name = path.basename(file);
  if (!/\.(md|markdown)$/i.test(file))
    return [{ title: name, source: text.trim() }];

  const found = [];
  let title = name;
  let fence = null;
  for (const line of text.split("\n")) {
    if (fence) {
      const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
      if (
        close &&
        close[1][0] === fence.mark[0] &&
        close[1].length >= fence.mark.length
      ) {
        if (fence.mermaid)
          found.push({ title: fence.title, source: fence.lines.join("\n") });
        fence = null;
      } else {
        fence.lines.push(line);
      }
      continue;
    }
    const open = line.match(/^\s*(`{3,}|~{3,})\s*(\S*)/);
    if (open)
      fence = {
        mark: open[1],
        mermaid: open[2] === "mermaid",
        title,
        lines: [],
      };
    const heading = line.match(/^#{1,6}\s+(.+?)\s*$/);
    if (heading) title = heading[1];
  }
  return found;
}

const files = [];
let out = null;
let open = false;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--open") open = true;
  else if (args[i] === "--out") out = args[++i] ?? fail("--out needs a path");
  else if (args[i].startsWith("--")) fail(`Unknown option ${args[i]}`);
  else files.push(args[i]);
}
if (!files.length)
  fail(
    "Usage: node view.mjs <file.md | file.mmd> [--out <page.html>] [--open]",
  );

const diagrams = files.flatMap((file) => {
  try {
    return diagramsIn(file);
  } catch (error) {
    return fail(`Can't read ${file}: ${error.message}`);
  }
});
if (!diagrams.length) fail("No mermaid blocks found.");

// "<" is escaped so that no label can close the script element.
const data = JSON.stringify(diagrams).replace(/</g, "\\u003c");
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Diagrams</title>
<style>
:root { color-scheme: light dark; }
body { font: 16px/1.5 system-ui, sans-serif; max-width: 1100px; margin: 0 auto; padding: 24px;
  background: light-dark(#fff, #16181d); color: light-dark(#1a1a1a, #e8e8e8); }
section { margin: 0 0 48px; }
h2 { font-size: 20px; margin: 0 0 12px; }
.drawing { overflow-x: auto; }
.drawing svg { display: block; margin: 0 auto; max-width: 100%; height: auto; }
.error { color: light-dark(#a31515, #ff9b93); white-space: pre-wrap; }
pre { overflow-x: auto; padding: 12px; background: light-dark(#f3f3f3, #22252c); font-size: 13px; }
summary { cursor: pointer; font-size: 14px; }
</style>
</head>
<body>
<main></main>
<script src="${MERMAID}" integrity="${INTEGRITY}" crossorigin="anonymous"></script>
<script>
const diagrams = ${data};
const main = document.querySelector("main");
const make = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
};
(async () => {
  const ready = typeof mermaid !== "undefined";
  if (ready) {
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: dark ? "dark" : "default" });
  }
  for (const [index, { title, source }] of diagrams.entries()) {
    const section = make("section");
    const drawing = make("div", "", "drawing");
    const details = make("details");
    details.append(make("summary", "Source"), make("pre", source));
    section.append(make("h2", title), drawing, details);
    main.append(section);
    try {
      if (!ready) throw new Error("Mermaid didn't load. Check the connection, then reload the page.");
      drawing.innerHTML = (await mermaid.render("diagram-" + index, source)).svg;
    } catch (error) {
      document.getElementById("ddiagram-" + index)?.remove();
      drawing.append(make("p", String(error.message || error), "error"));
      details.open = true;
    }
  }
  document.body.dataset.done = "true";
})();
</script>
</body>
</html>
`;

const target = path.resolve(
  out ??
    path.join(mkdtempSync(path.join(tmpdir(), "visuals-")), "diagrams.html"),
);
writeFileSync(target, page);
console.log(target);

if (open) {
  const [command, options] =
    process.platform === "win32"
      ? ["explorer.exe", [target]]
      : process.platform === "darwin"
        ? ["open", [target]]
        : ["xdg-open", [target]];
  const child = spawn(command, options, { detached: true, stdio: "ignore" });
  child.on("error", () =>
    console.error("Couldn't open a browser. Open the path above by hand."),
  );
  child.unref();
}
