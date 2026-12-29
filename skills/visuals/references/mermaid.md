# Mermaid that renders the first time

You usually can't see the result before a person does, so stay close to the examples in these reference files. All of them render in Mermaid 13.

## Which types to use

GitHub, GitLab, and editors each ship their own Mermaid version, often an older one.

- **Safe on GitHub:** `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, `classDiagram`, `gantt`, `gitGraph`.
- **Newer, so check the host first:** `quadrantChart`, `xychart-beta`, `kanban`, `packet-beta`, `architecture-beta`. In an issue or a comment, use a table instead.
- **Avoid:** Mermaid's C4 syntax, which has no legend or layout control. Use `flowchart` with `subgraph`, as `architecture.md` does.

## Writing it

- Quote every label that holds anything but letters, digits, and spaces: `a["POST /x (retry)"]`, `a -->|"calls [HTTPS]"| b`.
- Break lines in a label with `<br/>`. Write a literal `<` or `>` in a label as `&lt;` or `&gt;`.
- Use short ids and put the words in the label. Never use `end`, `graph`, `class`, `style`, or `subgraph` as an id; lowercase `end` closes a block.
- In `sequenceDiagram`, keep `;` and `#` out of messages, and give a name with spaces an alias: `participant P as Payment provider`.
- In `erDiagram`, attribute types and names are single words: `timestamptz hold_expires_at`.
- Prefer `TB` over `LR` past four boxes in a row. A wide diagram shrinks until nobody can read it.
- Boxes are placed roughly in the order they are written, so reorder statements to uncross lines.
- Don't set a theme. When a colour carries meaning, set fill, border, and text colour together in `classDef`, so it reads in light and dark mode.
- Never use `click`, or HTML other than `<br/>`. GitHub strips them.

## Checking it

1. When the repo already has a Mermaid renderer or linter (`mmdc`, a docs build), use it. Never install one for this.
2. Otherwise, when you have a browser tool, run `view.mjs` (see `SKILL.md`), open the page, and look at each diagram. A broken one shows its parse error.
3. With neither, read the source once against the rules above, and say in your reply that you haven't seen it drawn.

## When it breaks

- **Parse error on a label:** quote it.
- **Too wide or tangled:** switch `LR` to `TB`, then split it.
- **Works locally, not on GitHub:** a `mermaid` block holding only the word `info` prints the host's version. Replace the newer type with a flowchart or a table.
