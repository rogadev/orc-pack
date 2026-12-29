---
name: visuals
pack: orc-pack@2.12.0
description: Picks the right visual for the question and draws it from the real code - diagrams (architecture, sequence, state, entity, flowchart, component tree), decision and state tables, wireframes, roadmaps, and terminal sketches - in a form that shows up where it will be read. Use when the user asks to see, draw, diagram, sketch, chart, map, or visualize something, or says "show me how this works" or "I can't picture it"; when you explain a flow, a design, or a bug that crosses three or more parts or states; and when an issue, pull request, design, ADR, or doc needs a picture to be clear. Not for building app UI or charts inside a product.
argument-hint: "<what to show> [as <type>] [in <issue | PR | doc | terminal | browser>]"
---

# Visuals

A visual earns its place when the reader has to hold several things in mind at once: parts that talk, steps that branch, states, or options judged several ways. Draw the smallest one that answers one question, from code you have read.

The repo wins: when it has its own diagram tool, folder, or style, follow that over this skill.

## 1. Decide whether to draw

- **The user asked for a visual:** draw it. When their question fits another kind better than the one they named, draw theirs and name the other in one line.
- **Nobody asked:** draw only when it replaces explaining, not when it repeats it. A straight run of steps is a numbered list. One fact, one file, or two parts is a sentence.

Finish the thought in one sentence before you draw: "This shows ___." When it needs an "and", make two visuals or choose one.

## 2. Pick the kind

Find the reader's question, then read that section of the one file it names. Don't load the others.

**What exists** (`references/architecture.md`)

- What is this, and what does it connect to? **System context**
- What runs, and how do the parts talk? **Containers**
- How is one service organized inside? **Components**
- Where does it run, and what if it dies? **Deployment**
- What may import what? **Module dependencies**
- Where does untrusted data get in? **Data flow with trust boundaries**

**What happens** (`references/flows.md`)

- Who calls whom, and what if a step fails? **Sequence**
- What statuses can this have? **State machine**
- Who does what, and who is waiting? **Swimlane**
- What reacts to this event? **Event flow**

**Data** (`references/data.md`)

- How are the tables linked? **Entity relationships**
- Which copy is right, and how stale are the rest? **Data copies and freshness**
- How do we change this column safely? **Safe schema change**

**Code** (`references/code.md`)

- What types exist, and what can be swapped? **Class diagram**
- What breaks if I change this? **Call graph**
- What paths does this function take? **Function flowchart**
- Is every combination of rules covered? **Decision table**
- What is in each variable at each step? **Value trace**
- What does this do to the structure in memory? **Before-and-after memory sketch**

**Screens** (`references/ui.md`)

- What pages exist? **Sitemap**
- What does the user go through? **User flow**
- What is on the screen? **Wireframe**
- Which component owns this state? **Component tree with state**
- What shows while loading, empty, or failed? **Screen states**

**Running and shipping** (`references/runtime.md`)

- What must pass before this ships? **Pipeline**
- Where do branches start and merge? **Branching**
- Why is this request slow? **Trace waterfall**
- Why is the CPU busy? **Flame graph**
- Which chart for this metric? **Dashboard charts**

**Desktop, games, and mods** (`references/desktop-and-games.md`)

- Which processes run, and what may each touch? **Process model**
- Why does the window freeze? **Threads and long work**
- What happens each frame? **Game loop**
- Whose mod or hook runs first? **Mod loading and hooks**
- What is attached to what? **Scene or entity tree**
- How does this character decide? **Behaviour tree**
- What do these bytes mean? **Binary layout**

**Planning** (`references/planning.md`)

- Why build this? **Goal tree**
- What comes first? **Impact and effort grid**
- What is the smallest useful release? **Story map**
- Where is this heading? **Now, next, later**, or **Dated roadmap** when outside dates are real
- When does this release finish? **Release plan**
- What would delay it? **Dependency map**
- Where is work stuck? **Board**
- Will it finish on time? **Burn-up chart**
- What could go wrong? **Risk grid**
- A whole plan on one page? **Template: one-page plan**

A question that isn't here: ask whether it is about parts (boxes and arrows), order (sequence), status (state machine), or comparison (table), and adapt the nearest.

## 3. Pick the form by where it will be read

- **GitHub issue, pull request, comment, or Markdown doc:** a `mermaid` block, which GitHub draws. Read `references/mermaid.md` before you write one.
- **Your reply in a terminal or an editor chat:** plain text or a table, because Mermaid shows there as source. Read `references/terminal.md`.
- **Your reply, when it's too big for text or the user wants to see it drawn:** write the Mermaid to a Markdown file in the scratchpad, one heading per diagram, then run `node "${CLAUDE_SKILL_DIR}/references/view.mjs" <file> --open` and give the user the path it prints. In a remote or headless session leave off `--open`. When the user only needs the idea, a small text version in the reply comes first.
- **A chat that draws visuals itself** (you have a tool for it): use that tool.
- **A code comment:** a small text sketch, only for something the code can't show, such as memory layout.

Tables, decision tables, and screen states are Markdown tables everywhere. For a new page, use the templates in `references/pages.md`.

## 4. Draw it

- **From the code, not from memory.** Open the files first. Every box, arrow, and name must point to something you read, spelled as the code spells it. Leave out what you couldn't confirm, and say so.
- **Mark what doesn't exist yet.** Planned parts get a dashed line and the word "planned".
- **One level of zoom.** A table never sits beside a whole system.
- **Every arrow has a direction and a verb.** "Reads bookings from", not "uses".
- **Show the failure** that matters most, or say in the text where it is.
- **About a dozen boxes at most,** eight in a terminal. Split it, or zoom out.
- **Never colour alone.** Pair it with a label or a shape, and explain any that isn't obvious.
- **No invented numbers.** Timings, counts, and dates come from a measurement or the user. A sketch of a shape says it is one.
- **Nothing private.** No secrets, customer data, or internal hostnames, and in a public repo no map of an unfixed security hole.

Put one sentence above it that says what it shows, and point out the one thing to notice. Don't walk through it box by box.

## 5. Check it

1. Does it answer the sentence from step 1 within a few seconds?
2. Trace each arrow back to a line of code. Is any wrong, reversed, or missing?
3. Does the text around it say the same thing, with the same names?
4. Will it draw? Follow **Checking it** in `references/mermaid.md`, or count the columns of a text sketch.

## By situation

- **Writing an issue** (`/issues` does this itself): at most one or two, under the plain-language summary, beside the text they explain. The text still states everything the build depends on, because a reader may see only the source. Best fits: a sequence for a bug that crosses services, a state machine for a new status, a table diagram for a schema change, screen states and a text wireframe for UI, a dependency map for an epic whose children don't run in a straight line.
- **Explaining something:** the visual comes first, then a few sentences. For "why is this broken", draw what happens now and mark the step that goes wrong. For a change, show before and after at the same scale.
- **Offering choices:** a table of the options, recommended one first. Add small before-and-after sketches only when the options differ in shape.
- **Pull request:** one diagram when the change moves how parts talk, a status, or the schema. Most need none.
- **Docs:** keep the picture beside the code it describes, and update it in the change that makes it wrong. Delete one nobody will maintain. Generated diagrams are regenerated, never edited.
