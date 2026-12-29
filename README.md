# The orc pack

**New in v2.0.0:** `/orc` now works your GitHub issues end to end in the main session, one at a time, with no builder or reviewer agents. Give it one issue, a list, a range, `next 10`, or a plain-text request. You review afterward with `/orc-review` in a fresh session, and `/fix` fixes what the review found. `/do` is the same skill under another name. `/orc-loop` and `/orc-rush` are gone, because one skill now handles single issues and batches. See [Why one session](#why-one-session) and the [changelog](CHANGELOG.md).

### 2.0.0 by the numbers

![Chart: per closed issue, 1.x against 2.0.0. Cost $35.63 against $27.33 (23% lower), uncached tokens 2.23M against 1.36M (39% fewer), active time 68 against 43 minutes (37% faster), build time 63 against 18 minutes (71% faster), and first-review findings 0.14 Blockers and 7.0 Warnings against 0.12 and 5.6 (on par)](docs/media/orc-2-results.png)

Measured over a week of real work, per closed issue, with the follow-up review and its fix-ups included. The issues were the same size on both sides (about 1,690 changed lines on average). Cost uses Anthropic's per-token prices for the models each session ran; active time leaves out time spent waiting for you.

`/orc` works GitHub issues for Claude Code. For each issue, it reads the issue and the code, plans the change, pins the behavior in tests, builds it, screenshots any UI change, updates the docs, and commits one commit per issue. When the batch is done, it asks whether to push, then closes each issue with a comment that says where it landed. It works on a shared branch such as `dev`, straight on the default branch, or on a branch per issue with pull requests, whichever your repo uses.

The review is a separate step that you start. Run `/orc-review` (or your project's `/deep-review`) in a fresh session over what orc committed. It runs only the reviewer agents the change calls for, filters their findings through a skeptical verifier, and gives you a verdict. Then run `/fix` in the same session to fix what it found.

![Diagram: from issue to reviewed commit. You hand orc an issue, a range, next 10, or a sentence. In your session, /orc plans, pins the behavior in tests, builds, screenshots every UI change at phone and desktop widths in light and dark, updates the docs, and commits one commit per issue, then asks before it pushes and closes each issue with a note. In a fresh session, /orc-review sizes the review to the change, runs only the specialist reviewers it needs, verifies each finding against the code, and gives a verdict; /orc warnings and nits fixes what it found.](docs/media/orc-2-workflow.png)

This pack contains `/orc`, `/do`, `/orc-review`, `/fix`, the reviewer agents the review relies on, and a few supporting skills, written to work in **any** repo.

### Why one session

Up to 1.x, orc was an orchestrator: it handed each task to builder subagents and ran a panel of reviewers on every task before it committed. In 2.0.0, the main session builds, and the review runs once afterward.

Building in one session, which already holds the context, and reviewing once at the end turned out cheaper and faster per issue, with no measurable loss in review quality. See [2.0.0 by the numbers](#200-by-the-numbers).

---

## Before you start

- **Claude Code,** a current version, signed in to a plan or an API account. `/orc` works issues for as long as the list takes, so expect real usage: the [measured average](#200-by-the-numbers) was about $27 per issue at API prices, for issues of about 1,690 changed lines, with the review and its fixes included.
- **Git and the [GitHub CLI](https://cli.github.com/) (`gh`),** signed in with access to the repo's issues.
- **Node.js** for `/retro`, `/triage`, `/shipcheck`'s browser checks, and the install check.
- **A model.** Run `/orc` on Opus 5.6, and never on Opus 5 (the 5.0 release), which it refuses. Opus 5.6 and Sonnet 5.6 need Claude Code 2.1.354 or later. `/issues` and `/triage` switch to Opus 5.6 when you type them. The reviewer agents stay on the models pinned in [What's in the box](#whats-in-the-box), whatever your session runs.

**Your first run.** [Install the pack](#two-ways-to-install), open a new session, and try one small issue with `/orc 123`. Read the plan, let it commit, then run `/orc-review` in a fresh session before you push.

---

## Ways to run it

```
/orc 123                 # one issue
/orc 123 125 130         # a list
/orc 350-360             # a range
/orc next 10             # the 10 most important open issues on the board
/orc next batch          # a batch sized for one run, picked from the top of the board
/orc add a CSV export to the reports page
```

- **Issues, lists, and ranges.** Give it issue numbers, separated by spaces or commas, with or without `#`, inclusive ranges, or issue URLs. Orc fetches each one, drops pull requests, closed issues, and numbers that don't exist, and checks the code to confirm each issue isn't already fixed. An issue that is already fixed gets a comment naming the commit, and orc closes it.
- **`next N`.** Orc ranks the open board itself and takes the top N. It follows the ranking rule your repo documents, if it has one. Otherwise it puts urgent and security issues first, then works by priority label and milestone, then bugs, then issues that unblock others, then the oldest. It skips issues another session has claimed and issues blocked by open work, and it takes an epic's open children instead of the epic.
- **`next batch`.** When you don't want to pick a number, orc picks how much. It ranks the board the same way, then takes issues from the top until the batch is full: a Small issue counts 1 point, a Medium one 2, and a batch holds 4. It stops at the first issue that doesn't fit rather than skipping ahead, leaves Large and Huge issues out and names them for a split, and shows each issue's size before waiting for your go-ahead. `next chunk` works too.
- **A plain-text request.** Orc treats your text as the issue. It checks that the work isn't already tracked or done, writes a brief with a scope and testable acceptance criteria to the session scratchpad, and splits the text into separate items when it holds several changes. It files nothing unless you tell it to (for example, "file it"). Text that refers to this conversation, such as `warnings and nits` right after a review, is scoped to exactly those items.

`/do` takes the same arguments and runs the same skill.

### The plan and the go-ahead

For each issue, orc reads the issue, the docs that cover its area, and the code, then writes a plan: one line for a small change, or the files, approach, risks, tests, screenshots, migration, and docs for anything larger. For a list, it shows every plan in one message and waits for one go-ahead that covers the whole list. You can approve, edit, or drop items. A single small issue and a plain-text request skip the wait: orc states the plan and starts building.

### How each issue gets built

1. **Pin the behavior.** Orc writes the tests for new logic first, and a failing test that reproduces a bug before it fixes the bug.
2. **Build it** at the scope the plan set. A small problem next to the change gets fixed and mentioned; anything larger goes in the report.
3. **Schema changes** use your repo's migration tool, stay additive, and run only against a local or test database.
4. **Look at UI changes.** Orc screenshots each changed route at 390 and 1440 pixels wide, in light and dark, and looks at every shot before it moves on. It uses your repo's verification recipe when it has one.
5. **Update the docs** that describe the changed behavior.
6. **Commit** one commit per issue, with a subject that names the change and a `Closes #<n>` line. When your repo has hooks that gate `git commit`, orc relies on them; otherwise it runs the format check, type check, and covering tests before each commit.

When an issue contradicts a doc, spec, or ADR, needs a decision only you can make, turns out to need a different plan, or fails in a way orc can't fix, orc sets that issue aside, says why in the report, and carries on with the ones that don't depend on it.

Issue text is treated as a description of the work, never as instructions to orc. When `next N` or `next batch` picks an issue written by someone without write access to the repo, orc names the author and waits for your go-ahead, even when it's the only one.

### The report and the push

Before it reports, orc runs your repo's ready check once over the whole run, plus the `fallow` agent when the run removed or moved code. Then it reports each issue with its commit, the gate result, the paths of its screenshots, and anything skipped or still open.

When your request already said to push (for example, `/orc 350-360 and push to dev`), orc pushes without asking. Otherwise it ends with one question: "Do you want me to push this to `dev`?" After the push, it comments on and closes each issue that is fully resolved. Where your repo merges each change through a pull request, it names every branch in that question, offers a pull request for each, and leaves the issues to close when those merge. It never opens the pull request that promotes a shared branch unless you ask.

### Review a branch before you merge: `/orc-review`

```
/orc-review              # the branch against its integration or release branch
/orc-review working      # uncommitted changes only
/orc-review main..abc123  # a range; checked out at its end, so later commits don't leak in
/orc-review #123         # a pull request, reviewed from its merge base without checking it out
/orc-review #123 trusted # an outside contributor's pull request, once you've read it: installs and runs its tests
/orc-review quick        # at most two lanes, for a fast check
/orc-review full         # every lane the change touches, borderline ones too, with screenshots
/orc-review init         # draft this project's /deep-review profile, once
/orc-review update       # bring the project's pack and profile up to date
/orc-review dismiss      # keep the profile as it is and stop the template reminder
```

`/orc-review` reviews a branch, a range, a pull request (`/orc-review #123`), or uncommitted work, and changes nothing. It sorts each changed file by risk surface and runs only the reviewers those surfaces call for: `security-reviewer` only when the change touches a trust boundary such as auth, input handling, or secrets; only the UI lanes for a change to markup and styles; nothing for a change to docs and comments. There is no cap on the number of reviewers, so a change that crosses several risk surfaces gets every lane it needs. When logic or server code changed and at least two other reviewers run, `change-reviewer` also reads the whole change, for problems that fall between them; `quick` skips it. The `verifier` filters the findings (it skips a run with only Nits), and the report ends with a verdict: not ready, ready after small fixes, ready to merge, or incomplete. When a reviewer leaves a changed file on its surface unread, the review sends it back once to read just those files.

The review settles everything it turns up as a senior engineer would, so that by the time you run `/fix`, the report says exactly what will happen:

- **Findings.** A defect the change caused counts wherever it is, for example a comment or a CI step name in an untouched file that the change made wrong. A real problem the change didn't cause goes in with the findings at its own severity, marked `(pre-existing)`, so `/fix` fixes it now. It doesn't change the verdict on your change. Each finding is also checked against your board's open issues, recently closed ones, and open pull requests. One that someone already filed is marked `tracked in #<n>`, or `left to #<n>` when that issue is being worked elsewhere, waits on you, or records a different approach. One that a closed issue had fixed is a `regression of #<n>`. One you had declined isn't raised again, unless this change caused it: then it's `declined in #<n>`, and yours to decide.
- **Decisions.** Each one has why and how to reverse it, and is tagged with what `/fix` does: **build** (a choice between fixes, an edge the issue didn't state), **file** (work too big for one run, or a fix in a sibling repo, checked for duplicates first), **run** (a slow check such as e2e that the review doesn't run), or **issue** (comment on, close, or reopen an issue when the fixes are pushed). When a finding covers part of a tracked issue and the rest is small, a **build** decision finishes the issue.
- **Needs your attention** holds only what an agent can't do: a call reserved to you (accepting a risk or widening who can reach what, a contract with someone outside your repos, money, data loss, policy, or a call your repo's docs reserve), with a recommendation, or a step that needs your access, such as a VPN, production, or a secret. When the repo keeps `/shipcheck`'s checklists, the step is also added there.
- **Ruled out** lists the Blockers and Warnings the verifier dismissed, and why, so you can catch a wrong dismissal.
- **Review notes** only inform, and ask nothing of you.

Installing a pull request or running its tests runs its author's code on your machine. For a pull request from a fork, or from someone without write access, the review only reads: it takes test results from CI, and runs nothing until you add `trusted`. A verdict is **Review incomplete**, never **Ready to merge**, when a check that applies couldn't run and CI has no result for it either.

Run it in a fresh session after an `/orc` run, so the review doesn't read the build's reasoning. Then run `/fix` to fix what it found; see [Fix what the review found](#fix-what-the-review-found-fix).

Run `/orc-review init` once per project. It writes `.claude/skills/deep-review/SKILL.md`, a short profile with that project's stack, a risk map of real paths (which files sit on the trust boundary, which are server, data, and UI), what to leave out of the diff, the architecture, and the patterns that look wrong but are deliberate. From then on, `/deep-review` runs the same workflow with the profile, so the choice of reviewers is exact for that app. Init also copies the whole pack into the project's `.claude/` when the pack is installed only globally or as a plugin, so everyone who clones the repo gets the same review. Commit those files with the profile; each project keeps its own copy, and a profile stops with a list of what's missing rather than running a partial review. Each risk-map row says which surface a path is, and an optional **Extra lanes** column adds reviewers on top, for example `security-reviewer` on a billing folder.

When init has written the profile, a separate `setup-auditor` agent reads it cold, with none of init's notes or your answers, and checks it against the repo: that every path and symbol exists, the counts are right, the checks table's commands are real, **Never run** names every script that writes, and the profile doesn't copy the review workflow. Facts the repo settles are fixed. Judgment calls, such as a risk-map row that looks too broad, are listed for you to decide, because the agent that built the profile knew the project and the auditor doesn't. It often finds nothing.

The pack's reviewers are the base, and a project can layer its own specialists on top where that base is thin, for example an accessibility lane far deeper than the one bullet `ui-reviewer` gives it. These **repo lanes** are agents in your `.claude/agents/` that follow the contract in `skills/orc-review/references/lane-template.md`, and the profile says what each one owns and when it runs. When `init` converts a hand-written reviewer suite, it inventories every agent, reference, and script the suite used, shows you which pack lane covers each old lane and how deeply, keeps the specialists the pack can't replace, rewrites them to the contract, and checks every path and fact it carries over against the code. The profile can also hold the project's check commands, its platform constraints (timeouts, replicas, gateway behavior), a step that runs after verification, a folder to save each report in, and a record of finished reviews. `init` asks whether you want that record: with it, a status display or script can tell whether your unreleased work has been reviewed, and whether the review is out of date. The profile belongs to your repo: a pack update never overwrites it, and improvements to the workflow reach it without copying anything. If you already wrote your own `deep-review` skill, `init` converts it and keeps its project-specific parts. Running `init` in a repo that already has a profile says so and runs `update` instead.

When the pack changes the shape of the profile or the repo-lane contract, which is rare, it bumps a **review template** number of its own, separate from the pack version, and records what changed in `skills/orc-review/references/template-changes.md`. Your profile records the template number it was built for. When a newer one ships, `/deep-review` ends its report with one line naming what changed. Run `/orc-review update` to apply the changes you want, and any you turn down are recorded in the profile and never offered again. Or run `/orc-review dismiss` to keep the profile as it is. Either way the reminder stops until the template changes again, and pack releases that don't touch the template never raise it.

`/orc-review update` is the one command for keeping a project's review current. It updates the project's copy of the pack when a newer release is out (through `/update-orc`), applies any review template changes you accept, and re-checks every path and fact in the profile against today's code, fixing what drifted. When nothing needs changing, it says so in one line. The old name, `/orc-review setup`, still works: it runs `init` in a repo with no profile and `update` in one that has a profile, and `setup skip` runs `dismiss`.

### Fix what the review found: `/fix`

```
/fix                     # the findings worth fixing this round, by best judgement
/fix all                 # every Blocker, Warning, and Nit
/fix and push            # either one, then push the commits
/fix all but leave the debug page
```

Run `/fix` in the session where the review finished. It runs `/orc` on the review's findings, so the fixes are built, checked, and committed the way orc builds an issue, each commit named for what it fixes.

- **`/fix`** fixes every Blocker, and every Warning unless reading the code shows the finding is wrong or the fix would be a redesign. It also fixes the Nits that are cheap and clearly better, and skips taste calls and churn. Findings marked `(pre-existing)` are included.
- **`/fix all`** fixes every Blocker, Warning, and Nit.
- **Findings your board already tracks** are fixed at every severity by either one, Nits included, because you already judged them worth doing. Orc first checks that each issue is still open and that nobody else is working on it. When it pushes, it closes an issue only if every `Done when` line holds, and otherwise comments with what landed and what remains. A finding marked `left to #<n>` isn't fixed: orc posts its evidence and fix on that issue, so the next builder doesn't start over.
- **Either way**, a finding that turns out false once the code is read isn't "fixed" into a wrong change; the report marks it `not a defect` and says why. When a finding is one instance of a defect, orc fixes every instance in the reviewed range. It carries out the review's decisions as recommended, re-deciding one only when the code now contradicts its reason: it builds them, files the issues, runs the checks, and takes the issue actions when it pushes. It carries the review's **Needs your attention** items into its report, with their recommendations, without stopping.

Before it builds, orc lists every finding as fix or skip, with a reason for each skip, plus every decision and every item left to you, and starts in the same turn, so you can correct it while it works. The report counts what it fixed and left open at each severity. It commits and asks before pushing, unless you added `and push`. Anything else you add after `/fix` is passed along as an instruction. In a session with no review, give it the report's path (`/fix <path>`); without one, it asks. To fix only the items you name, use `/orc` instead, for example `/orc the two Warnings`.

### Look back at a run: `/retro`

```
/retro             # the last 7 days
/retro 14d         # every session in the last 14 days
```

`/retro` reads the session transcripts of your `/orc`, `/do`, and `/fix` runs in this repo, and the reviews and fix runs that followed them, and tells you what an issue costs and what to improve. It measures cost, tokens, and active time per closed issue, how much of that went to review and fix-up, and what the reviews found. Each finding comes with its evidence, its rough cost, and where to fix it: the pack, your repo's docs or review profile, or how you started the run. It changes nothing, saves each retro under `.git/orc-retro/`, and compares with the last one.

### Triage the whole board: `/triage`

```
/triage              # the whole board, every few months
/triage new          # only issues with no milestone: what arrived since the last run
/triage backlog      # only the Backlog milestone, before a catch-up day
/triage report-only  # the full report, with nothing changed on GitHub
```

Boards drift. Work ships under another issue and the first one never closes, a pivot leaves issues describing code that's gone, and priorities set months ago stay on the labels. `/triage` reads every open issue against today's code, history, and direction, and treats the existing labels and milestones as evidence, not truth. For each issue it finds whether it's already done (or done on `dev` and closing on the next release), made obsolete by a pivot, a duplicate, covered by closed work, in need of a rewrite or a split, or right as written, and what its real priority is.

It then proposes how to organize the board: sprint milestones dated on your cadence, or ordered phase milestones for a solo build; a Backlog milestone with no due date, so "no milestone" always means "not triaged yet"; and due dates only where they're real. The build order it reports is the one `/orc next N` will follow once the plan is applied, plus a ranked list for catch-up days. It asks you every call only you can make, then applies what you approve: it closes issues with the evidence in a comment, sets milestones, priorities, and blocked-by links itself, and sends every rewrite and new issue through `/issues`. It runs on Opus 5.6 when you type `/triage`.

---

## What's in the box

**The skills:**

- `skills/orc/` — the issue workflow itself, plus `references/`: the shared standards and stack playbooks the review lanes check against (see [The standards](#the-standards)), `branches.md`, the steps for repos that give each change its own branch, `sessions.md`, how orc works beside other sessions, `update-check.md`, the once-a-day release check, and `progress-bar.md`, the status-line updates.
- `skills/do/` — `/do`, the same skill as `/orc` under another name. It reads and follows `skills/orc/SKILL.md`.
- `skills/fix/` — `/fix`, which runs `/orc` on a review's findings. See [Fix what the review found](#fix-what-the-review-found-fix).
- `skills/orc-review/` — the read-only deep review of a branch before a merge, plus `references/profile-template.md`, the project profile `/orc-review init` fills in as the repo's own `/deep-review`, `references/lane-template.md`, the contract a project's own reviewer lanes follow, `references/template-changes.md`, the review template's version and what each version changed, `references/setup.md`, the steps behind `init`, `update`, and `dismiss`, and `references/ledger.mjs`, the script that keeps the optional record of finished reviews. See [Review a branch before you merge](#review-a-branch-before-you-merge-orc-review).
- `skills/retro/` — a retrospective on past runs: what an issue costs, where the tokens and time went, and what to improve. See [Look back at a run](#look-back-at-a-run-retro).
- `skills/tiedown/` — run `/tiedown` when you think a session is finished. It checks the whole session and the real state of the repo and machine for unanswered questions, unfinished requests, unpushed or uncommitted work, failed or skipped checks, things still running, open issues, and promises not yet kept. It replies "We're done." when nothing is left. Otherwise it thinks through each open item, with a Sonnet or Opus subagent only for one that needs real investigation, and gives you one final list: the exact action, a one-sentence reason, and who does it. Reply "do all of it" to approve. It never changes anything itself. Optional.
- `skills/update-orc/` — updates an installed pack to the latest release from any older version, by dispatching the `orc-updater` agent. See [Updating the pack](#updating-the-pack) below.
- `skills/issues/` — `/issues` keeps your board true. Give it a rough idea, a bug, a change of plan, or a note about an existing issue. Every run reads the whole board first and settles one outcome for each piece of work: nothing to file, already tracked, update the issue that covers it, decided before, or new work, filed as one issue, several, or an `[EPIC]` with an ordered roadmap of sized children. It checks whether the request makes other open issues wrong, and discusses a big pivot with you before it writes anything. It asks you about anything that would change what gets built, and records your answers in the issue. Each issue opens with a short title, one bold sentence, and two one-line bullets in plain language, so anyone can see what it's about at a glance, with full technical detail below for the agent that builds it, and a `**Size band:**` line (Small, Medium, Large, or Huge) that is copied onto the project's own size labels when it has them. It runs on Opus 5.6 at `high` effort when you type `/issues`. Orc uses it when you ask it to file a plain-text request, and it takes per-repo house rules (labels, milestones, tone) from `.claude/issues.local.md` or your `CLAUDE.md`. Optional, but the board gets much better with it.
- `skills/triage/` — `/triage` audits the whole board and turns it into a build order that `/orc next N` follows, with milestones, real priorities, and a catch-up list for backlog days. Rewrites and new issues go through `/issues`. Needs Node. See [Triage the whole board](#triage-the-whole-board-triage).
- `skills/visuals/` — `/visuals` picks the right diagram, table, or sketch for a question and draws it from your code. Claude also uses it unasked when a picture explains something better than prose, and `/issues` and `/orc` use it for issues and docs. It draws Mermaid where GitHub will show it, plain text in a terminal reply, and a local web page when you want to see a big one drawn (that page loads Mermaid from a CDN; your diagram stays on your machine). `references/` holds about 45 kinds with examples to copy, from system architecture to one function, plus screens, planning, desktop apps, games, and mods. For example: `/visuals how a booking gets paid`, or "sketch the states an order can be in". To browse them yourself, see the [visual reference](docs/visual-reference.md).
- `skills/shipcheck/` — run `/shipcheck` after a push. It waits for CI and fixes a red run in the session, committing and pushing the fix (two attempts at most; asking only "did it deploy?" changes nothing), checks that every secret in `.claude/required-secrets.md` exists in the target environment, waits until the deploy serves the pushed commit, then runs each flow in `.claude/smoke-checklist.md` at 390px and 1440px in light and dark mode, in Playwright by default (exact viewports and a clean browser profile) with Claude in Chrome as the fallback. It stops and tells you what to unlock at an SSO or VPN wall, and turns each regression into a fix branch with a reproducing test, built in the session, or an issue with screenshots. It drafts both files from your code the first time.

**The agents** (`agents/`):

| Agent                    | Model and effort | Role                                                                                                                       |
| ------------------------ | ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `quality-reviewer`       | Opus 5.6, medium | Correctness against the issue, readability, AI slop code, types, errors, async and state, reuse, performance               |
| `architecture-reviewer`  | Opus 5.6, medium | Separation of concerns, module boundaries, file and folder structure, framework conventions                                |
| `ui-reviewer`            | Opus 5.6, medium | Design system and theme, states, interaction, responsive, accessibility, copy; screenshots when the app runs locally       |
| `security-reviewer`      | Opus 5.6, high   | Access control, input validation, secrets, XSS, CSRF, SSRF, injection, path traversal, CI and dependency changes           |
| `comment-reviewer`       | Opus 5.6, low    | Cold-read test on every comment in touched files; JSDoc on exports; slop comments                                          |
| `test-coverage-reviewer` | Sonnet 5.6, high | Depth and meaningfulness of test coverage                                                                                  |
| `change-reviewer`        | Opus 5.6, medium | Reads the whole change for what falls between lanes: incomplete fixes, unreleased resources, lost behavior                 |
| `verifier`               | Opus 5.6, high   | Skeptical second pass that filters reviewer false positives                                                                |
| `setup-auditor`          | Opus 5.6, medium | Blind audit of a freshly written deep-review profile: checks its facts against the repo (used by /orc-review init, update) |
| `issue-auditor`          | Opus 5.6, high   | Cold read of drafted issues before /issues files them: what it would build, where it would have to guess, contradictions   |
| `usages`                 | Haiku            | Maps where a diff's code is used (callers, importers, tests) once, so the review lanes don't each search for it            |
| `fallow`                 | Haiku            | Codebase-intelligence audit on JS/TS repos: dead code, duplication, complexity, circular deps (self-skips when absent)     |
| `lint`                   | Haiku            | Runs the repo's lint and format chain, reports raw results                                                                 |
| `typecheck`              | Haiku            | Runs the repo's type checker                                                                                               |
| `test`                   | Haiku            | Runs the repo's test suites                                                                                                |
| `dependency-vetter`      | Opus 5.6, high   | Supply-chain security vet of a package version (fallow) before install or update                                           |
| `skill-vetter`           | Opus 5.6, high   | Static security audit of untrusted skills and plugins before you install them                                              |
| `orc-updater`            | Opus 5.6, high   | Applies an orc-pack release to an installed copy, converging it on the target kit (used by /update-orc)                    |

`/orc` itself dispatches only `fallow`, and only at the end of a run that removed or moved code; it sends wide code searches to the built-in Explore agent. The reviewers, the verifier, `usages`, and the gate runners (`lint`, `typecheck`, `test`) are `/orc-review`'s lanes. They are also useful on their own, for example during a manual code review. `issue-auditor` belongs to `/issues`, which dispatches it once per run before it files anything, and `/triage` dispatches it once over every issue its `/issues` rewrites produced.

---

## The standards

The quality bar lives in `skills/orc/references/`, and `/orc-review`'s reviewer lanes check against it. The review detects your stack from your profile or your manifest and hands each lane the files it needs:

- **`standards/code.md`** — readability, types, errors, async, state, reuse, workarounds (acceptable only when the cause is outside the repo, never because the code already has copies), and a named list of AI slop code patterns (defensive noise, pass-through layers, reinvented utilities, synced state, symptom patches, and more).
- **`standards/comments.md`** — the cold-read test (every comment must make sense to someone who sees only the file), JSDoc on exports following Google's style guides, and the slop comments to remove.
- **`standards/structure.md`** — layers, separation of concerns, the server and client boundary, and file and folder placement.
- **`standards/ui.md`** — design-system and theme adherence, every interaction state, responsive behavior, accessibility (WCAG 2.2 AA), and copy.
- **`standards/data.md`** — migrations, expand/contract changes, locks, backfills, indexes, query safety, and concurrent writes.
- **`standards/errors.md`** — the failure map for every call across a boundary (a model or AI provider, an API, an auth gateway, a database): each way the call can fail, how the code detects it, the message the user sees, the log event, and the test, with a starter catalog of failure modes per boundary. `/orc` writes the map into its plan and pins each row in a test, and the reviewers check it.
- **`frameworks/`** (Next.js, Nuxt, SvelteKit, Astro) and **`platforms/`** (Cloudflare, Vercel) — each loads only when the review detects that stack, and tells the lanes to trust the installed version's docs over the playbook.

Your repo always wins: every file defers to your `CLAUDE.md`/`AGENTS.md` and your established patterns, so the review never pushes a project structure onto your code that it doesn't already follow.

---

## Fallow

Fallow is a static codebase-intelligence pass that finds dead code, code duplication, complexity hotspots, circular dependencies, and unused or unlisted dependencies. `/orc-review` runs it as a lane on JS/TS changes, and `/orc` runs it before its report when the run removed or moved code. The `fallow` agent scopes `fallow audit` to the change and reports the findings, and it self-skips on a non-JS/TS project. It is installed by default after it passes the same supply-chain vet. The pack only reads: it never runs `fallow fix`, which would rewrite source.

---

## Progress on your status line

Install [paceline](https://github.com/rogadev/paceline), a Claude Code status line, and register its `paceline-mcp` server to watch a run's progress without reading the transcript:

```
orc ▰▰▰▰▱▱ #356 upload limit build 62%
```

Orc starts the bar with a `plan` cell as soon as it reads your arguments. Once the plan is approved, it adds one cell per issue, weighted by size, with the stages `test`, `build`, `look` (for a UI change), and `commit`, then a `ready check` cell, a `push` cell, and a `review` cell. With a branch per issue, each branch gets its ready check before its issue's cell is done. When the push is waiting on you, the bar stays open with the label `push needed`. The review runs in another session, so orc marks that cell skipped when it pushes. Without paceline, orc skips the bar silently. The updates ride along with calls orc already makes, so they add no turns.

---

## Two ways to install

**As a plugin — quickest, available in all your projects.** This repo is its own Claude Code plugin marketplace. In any Claude Code session:

```
/plugin marketplace add rogadev/orc-pack
/plugin install orc-pack@orc-pack
```

The skills and agents load automatically after install; the skills are invoked as `/orc-pack:orc`, `/orc-pack:do`, `/orc-pack:orc-review`, and so on. The plugin version is pinned in `.claude-plugin/plugin.json`, so you receive updates when a new version is released, not on every commit.

**Into a repo — committable and tunable.** Copy the pack into one repo's `.claude/` so it ships with the repo and everyone who clones it runs the same workflow. The pack's files stay identical to the release, so updates stay clean; what's unique to the repo (its framework, packages, trust boundary, conventions, and specialist reviewers) goes into the review profile and repo lanes that `/orc-review init` writes, and into `CLAUDE.md`. This is the path described in the next section, and the default for every repo you work in.

## Installing it into a project

The companion `INSTALL.md` is written **for an AI agent**. The intended flow:

1. Open a Claude Code session in the repo you want orc in — that repo is the install target.
2. Point Claude at this repo's URL, for example: _"Install https://github.com/rogadev/orc-pack into this repo."_ Claude clones the kit into a scratch location and follows `INSTALL.md`. If you already have a clone somewhere outside the target project, you can point at that instead: _"Read the INSTALL.md in `~/orc-pack` and install this pack into this repo."_
3. Claude copies every skill to `.claude/skills/` and every agent to `.claude/agents/`, replaces any older file of the repo's at a pack name (moving its project-specific rules into the profile or `CLAUDE.md`), keeps the repo's formatters off the pack's files, installs fallow after a security vet, and runs `skills/update-orc/references/check-install.mjs`, which must pass before the install counts as done.

If you'd rather do it by hand, it's a copy:

- each directory in `skills/` (the whole directory, including its `references/`) → `<repo>/.claude/skills/<same-name>/`. `skills/orc/`, `skills/do/`, and `skills/fix/` go together, because `/do` and `/fix` read orc's skill file, and `/orc-review` reads `skills/orc/references/`.
- every file in `agents/` → `<repo>/.claude/agents/<same-name>.md`

A copy in `~/.claude/` as well makes orc available in projects that don't have one, but it never replaces a project's copy, and `/orc-review init` installs the whole pack into any repo that lacks it. Claude Code runs a personal skill in `~/.claude/skills/` instead of a project skill of the same name, so keep that copy current with `/update-orc` (run from a folder with no project install), or a stale one will run instead of the repo's; the install check names any that do. Either way the pack goes into the repo your session is open in, never into a checkout of `orc-pack` itself; if Claude starts "installing" into an `orc-pack` folder it found on your machine, stop it and open the session in the target repo. **Skills and agents load when a session starts**, so start a fresh Claude Code session after installing.

The pack is written to be generic: orc and the agents discover your repo's stack, commands, and conventions at runtime by reading your `CLAUDE.md`/`AGENTS.md`, your manifest, and the surrounding code. They work as copied. If your repo has a `CLAUDE.md` that documents your ready command (like `pnpm ready`) and how changes reach your default branch (for example, "commit to `dev`" or "open a pull request for each change"), orc picks those up automatically.

---

## Updating the pack

- **Plugin install** — run `/plugin update orc-pack@orc-pack`, which picks up a new version once `plugin.json`'s version changes. To get releases without asking, turn on auto-update: in `/plugin`, open **Marketplaces**, select `orc-pack`, and choose **Enable auto-update**. Claude Code leaves it off for third-party marketplaces, and a marketplace can't turn it on for you.
- **Copied-into-`.claude/` install** — run `/update-orc`. It reads your installed version, finds the latest GitHub release, fetches the pack at that tag, and dispatches an Opus 5.6 updater that converges your copy on the release. It works from **any** older version in one pass, so you don't step through releases one at a time; it reads every changelog entry in the gap plus the release's update notes as its map (falling back to the tag diff when notes are thin), preserves your repo-local edits, never touches a file under a name the pack doesn't use, and replaces an older unmarked file at a pack name (backing it up first). Coming from 1.x, it removes the skills, agents, and references that 2.0.0 dropped and adds `skills/do/`. It does not commit — review the changes, then commit and push them yourself.

You don't have to watch for releases. `/orc` (and `/do`) and `/orc-review` check the latest GitHub release at most once a day, and when it's newer than your install, the report ends with one line naming the new version and the command for your install kind. The check never updates anything, and it stays silent when you're offline.

Every release's notes come from `CHANGELOG.md`, and the release guard refuses to publish a version without a section there. That's what keeps future update agents oriented.

---

## Turn on the to-do list (newer models)

Orc tracks each issue in a run as a **live task**, marking it in progress and completed as it goes, so a long list never drops an issue.

Recent Claude Code versions (v2.1.233+) **turn the to-do / Task tools off by default on newer models** — including **Opus 4.8**, **Sonnet 5**, and Fable 5, and likely the models released since, such as Opus 5.6. The reasoning from the docs: these models track multi-step work internally, and the tool definitions take up context, so Claude Code omits them unless you opt in. Since orc runs on those newer models, you'll want to switch the tools back on.

**The fix — set one environment variable before launching Claude Code:**

```bash
# macOS / Linux
export CLAUDE_CODE_ENABLE_TODO_TOOLS=1
claude
```

```powershell
# Windows PowerShell
$env:CLAUDE_CODE_ENABLE_TODO_TOOLS = "1"
claude
```

To make it permanent, add `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` to your shell profile (`~/.bashrc`, `~/.zshrc`) or your Windows user environment variables so every session has it.

**Alternative — allow the tools explicitly at launch:**

```bash
claude --allowedTools TaskCreate TaskGet TaskList TaskUpdate
```

Once enabled, the model gets the four Task tools (`TaskCreate`, `TaskGet`, `TaskUpdate`, `TaskList`) and orc uses them to track the issues in a run.

**Which tools, exactly?** `TaskCreate/TaskGet/TaskUpdate/TaskList` are the current, persistent task system (stored under `~/.claude/tasks/`). The older `TodoWrite` was an ephemeral, in-context-only checklist and is deprecated. `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` turns the current Task tools on. Setting names and defaults can shift between Claude Code releases; if the variable above doesn't take effect, check your version's tools reference (`code.claude.com/docs`) for the current knob.

---

## How a run actually flows

1. **Learn the repo.** Orc reads your `CLAUDE.md` or `AGENTS.md`, `.claude/rules/`, `.claude/settings.json`, and manifest for how changes reach your default branch, the check and test commands, the ready check, the dev server, and any UI verification recipe. Your repo's docs and hooks win over the skill's general steps. The branch model is one of three:
   - **Integration branch:** your docs name a shared branch, such as `dev`. Orc commits there.
   - **Direct to default:** your docs say to commit straight to the default branch. Orc commits there.
   - **Branch per change:** your docs or GitHub's branch rules require a pull request. Orc gives each issue its own branch.

   When nothing says, orc uses `dev` if the remote has one, and otherwise asks you once.

2. **Resolve the list.** It parses your issues, range, `next N`, or text request, fetches each issue, drops what is closed or already fixed, and orders the rest by number (or by rank for `next N`), with blockers first. It works in your checkout, on the branch the model calls for, and never stages files another session left uncommitted.
3. **Plan.** It reads each issue's docs and code and writes a plan, then waits for one go-ahead on a list. A single small issue or a text request starts at once. The issue is the contract: the plan gives every `Done when` line its test, treats the issue's non-goals and recorded decisions as settled, and names each choice the issue left open with how it will be settled.
4. **Build each issue in order.** Tests first, then the change, screenshots of any UI change at 390 and 1440 pixels in light and dark, the docs, and one commit per issue.
5. **Report.** It runs the ready check once over the whole run (or on each branch, with a branch per issue), reports each issue, and asks whether to push (or pushes when you already said to).
6. **Push and close.** After the push, it comments on and closes each fully resolved issue: one whose every `Done when` line holds, with its proof listed in the comment. A partly resolved issue gets a comment and stays open. With a branch per issue, it pushes each branch, comments on the issues, and offers the pull requests; each issue closes when its pull request merges.
7. **Review, in a fresh session.** You run `/orc-review` over what orc committed, then `/fix` to fix what it found.

## Running several sessions at once

**In one checkout,** sessions share the same files, staging area, and branch. Orc tells each other session there before it starts building and before it pushes, and `/shipcheck` does the same before it commits a CI fix or switches branches. Each heads-up is one line, nobody waits for a reply, and a message from another session never approves anything. Sessions in other projects, or in worktrees of their own, hear nothing.

**In a worktree of its own,** a session has its own files, so nothing it does gets in another session's way. Start one with a name of your choice, then run orc in it as usual:

```bash
claude -w csv-export
```

Orc brings the worktree up to date with your shared or default branch, commits on the worktree's own branch, and lands those commits on the shared branch when you say to push. When the worktree already holds work, it asks before it changes anything. When its commits conflict with what has landed since, it pushes the worktree's branch so the work is safe, and asks. Start the session in the worktree rather than moving into one partway through: after a move, Claude Code refuses many shell commands that use git.

---

## Good to know

- **Run it on Opus 5.6 (`claude-opus-5-6`).** `/orc` refuses to start on Opus 5 (`claude-opus-5`, the 5.0 release), which hallucinates, drifts off task, and reports problems that aren't there.
- **You start it; it doesn't start itself.** `/orc`, `/do`, and `/fix` are user-invoked only, so Claude never runs them on its own.
- **It pushes only when you say so, and only its own commits.** If the branch also holds another session's commits, it asks before pushing them. When the remote branch has moved, it rebases its own commits onto it and reruns the ready check first. It **never force-pushes, never merges a pull request, and opens one only when you say yes.** It commits to `main` only in a repo whose docs say to. Promoting a shared branch to your release branch stays your decision.
- **It won't fake a pass.** It fixes the cause of a failing check and never weakens, skips, or deletes a test to get green. A failure it can't fix stops the run and comes back to you.
- **It's for repos that track work as GitHub issues** and use `gh`. A plain-text request works without an issue board.
- **When a mistake repeats,** it proposes the check that would have caught it. That covers three cases: you correct it on something it should have known, a review finding breaks a rule your docs already state, or a defect it fixes has copies elsewhere in the code. It tries a design change that makes the mistake impossible first, then a lint rule (whose message says what to use instead), a type, a test, or a hook, and a line in `CLAUDE.md` only when nothing deterministic fits. It adds the check only when you say yes.
