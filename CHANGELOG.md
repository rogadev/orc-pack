# Changelog

All notable changes to orc-pack are recorded here. Each version gets one section, and the release guard publishes that section **verbatim** as the GitHub release body. This file is therefore the update map that `/update-orc` and the `orc-updater` agent read — write every entry for an agent that has never seen this repo and may be jumping several versions at once.

## Release-note format (required)

Every released version needs a section headed `## [x.y.z] - YYYY-MM-DD` containing:

- **Summary** — one paragraph on what this release is.
- **Changed areas** — one bullet per area: what changed, the exact files, and what an updater must do about it.
- **Update steps** — anything beyond copying files: provenance, re-vets, CI, environment, migrations.
- **Breaking changes** — an explicit "None" or the list and what it forces.
- **Files to read** — the paths an updater agent must read before applying this release.

The release guard fails and publishes nothing if there is no section for the version being released. That is deliberate: an update with no map is an update an agent cannot safely apply. Entries must stand alone — an updater may skip straight from any older version to this one, so do not write an entry that assumes the reader applied the previous release.

A released version's section is frozen. Once its tag exists, never edit it: later changes, including a patch released soon after, go in a new section. When a release follows the previous one closely, the new section may recap the earlier release's changes and link its release notes, but it does not copy that release's update steps, because an updater applies every in-range section once.

---

## [2.12.0] - 2026-12-28

**Summary.** `/issues` checks the exact text it posts, asks before it touches a teammate's issue, and puts what the builder needs in the issue instead of in its report to you. `/orc` checks an issue's assumptions before it builds on them.

**Changed areas.**

- **Every final draft gets checked.** `/issues` had a fresh reader check its first drafts once, so a draft rewritten to fix what that reader found went out unchecked. Now every changed draft goes to a new reader, until a read leads to no change. A recheck reports only what would send the build wrong, so the checks come to an end, and after a fifth read that still leads to a change it asks you. `/triage` does the same for the issues it rewrites or files. The changes are in `skills/issues/SKILL.md` (**9. Check it twice**), `skills/triage/SKILL.md` (step 7), and `agents/issue-auditor.md`.
- **A report with only what you need.** The **Flagged** section of an `/issues` report no longer lists assumptions or risks. Those go in the issue, under **Decisions and assumptions**, for whoever builds it. **Flagged** keeps open decisions, steps only you can take (the new `[YOUR STEP]` tag), and facts to know now, and is left out when it's empty. The change is in `skills/issues/SKILL.md` (**11. Report**).
- **Order is a blocker, not a warning.** Anything that must land first, an open pull request included, is set as `Blocked by` on the issue, so `/orc next N` waits for it (`skills/issues/SKILL.md`, step 8).
- **Assumptions are checked at build time.** `/orc` checks each assumption an issue records against the code before it builds on it (`skills/orc/SKILL.md`, **The issue is the contract**).
- **No empty checkboxes in pull requests.** When `/orc` opens a pull request, every checkbox records something already done. A step for later, such as a check on the deployed site, is a plain bullet and also goes in the report to you (`skills/orc/references/branches.md`, **Pull requests**).
- **Someone else's issue is never changed without you knowing.** When `/issues` finds that an issue a teammate wrote, or is working on, overlaps your request, it studies that issue, then tells you what it covers and how yours differs. It recommends one of: a separate issue, a comment, an edit, or a replacement that closes theirs. You choose. Naming the issue yourself ("put #12 into our format") still goes straight ahead. An unattended run only comments or files a separate issue. `/triage` names the author in each change it proposes to someone else's issue text or state. The changes are in `skills/issues/SKILL.md` (**Someone else's issue**, step 5) and `skills/triage/references/report.md`.
- **A shorter `/issues`.** Repeated rules and padding are gone from its `SKILL.md`, with no instruction lost.

**Update steps.** Refresh the pack's files as usual. Nothing else.

**Breaking changes.** None that need a migration. Anything that reads the `[ASSUMED]` or `[RISK]` lines of an `/issues` report finds them in the issue instead. An `/issues` run can take longer, because changed drafts are read again.

**Files to read.** `skills/issues/SKILL.md`, `skills/triage/SKILL.md`, `skills/orc/SKILL.md`, `skills/orc/references/branches.md`, `agents/issue-auditor.md`.

## [2.11.0] - 2026-12-28

**Summary.** `/orc-review` gets a reviewer that reads the whole change, checks each finding against your board, and leaves orc-pack's own files out. `/fix` closes or updates the issues its fixes settle. `/orc` fits repos that merge each change through a pull request, and works beside other sessions. A project can keep a record of its finished reviews. The install check names every skill and agent it finds, not only the pack's. The longest prompts are shorter and say the same. Issues from `/issues` open with a summary you can take in at a glance. Every pinned skill and agent moves from the 5.5 models to Opus 5.6 and Sonnet 5.6. The review template moves to 9.

**Changed areas.**

- **A reviewer that reads the whole change.** `/orc-review` splits a change between specialists, and each stays in its own area, so a problem that spans two areas could slip through. The new `agents/change-reviewer.md` (Opus 5.6 at `medium`) reads the change from start to finish for incomplete fixes, resources opened and never released, behavior the old code had and the new code lost, and files that disagree. It runs by default when logic or server code changed and at least two other reviewers run, and with `full` whenever logic or server code changed. It never runs in `quick`, or on a docs-only or tests-only change, so those reviews cost what they did before. Existing profiles work unchanged: the lane runs whether or not a profile names it. The wiring is in `skills/orc-review/SKILL.md` (steps 2, 3, and 4), and new profiles list the agent through `skills/orc-review/references/profile-template.md`.
- **The install check names every file it finds.** `skills/update-orc/references/check-install.mjs` confirmed the pack's files but said nothing about other skills and agents beside them, so an extra one added by hand or by mistake went unseen. It now lists them under **Project's own** and counts them in the summary line. Your review profile and repo lanes appear there too. The list never fails the check. `INSTALL.md`, `UPDATE.md`, `skills/update-orc/SKILL.md`, `agents/orc-updater.md`, and `skills/orc-review/references/setup.md` now pass the list on to you.
- **Reviews skip orc-pack's own files.** `/orc-review` now finds the pack's skills, agents, and provenance file in your repo by their `pack:` line and leaves them out of the diff and the usages map, so a pack update is never reviewed as your project's code. A profile no longer lists them under **Ignore**, and a list that has gone stale does no harm. The report says how many pack files the change touched, and names them for an outside contributor's pull request, because anyone can write a `pack:` line. The rule is in `skills/orc-review/SKILL.md` step 1. Review template 8 has one item (8.1) that removes the old entries.
- **Reviews check findings against your board.** `/orc-review` compares each finding with the open issues, the 300 most recently closed ones, and the open pull requests, and tags it `tracked in #<n>`, `left to #<n>`, `regression of #<n>`, or `declined in #<n>`. `/fix` fixes tracked findings and regressions at every severity, finishes an issue when little of it is left, and, when it pushes, closes each issue whose `Done when` lines all hold or comments with what remains. It leaves alone an issue that is being worked elsewhere or waits on you, and posts the review's evidence there. When `gh` fails, the review runs as before and says so. The changes are in `skills/orc-review/SKILL.md` (steps 1, 2, 4, and 5) and **Fixing review findings** in `skills/orc/SKILL.md`.
- **`/orc` follows your repo's branch model.** It assumed a shared branch such as `dev`, so in a repo that merges each change through a pull request it had nowhere to commit, or could push past the team's review. It now reads your docs, then the remote's branches and GitHub's branch rules, and picks one of three models: a shared integration branch (as before), straight to the default branch when a doc says so, or a branch per issue. With a branch per issue it runs the ready check on each branch, asks once before pushing them, offers a pull request for each, and leaves the issues to close when those merge. When nothing says which model fits, it asks once. In every model, when the remote branch has moved, it now rebases its own commits before the push rather than after a refusal. The changes are in `skills/orc/SKILL.md`, the new `skills/orc/references/branches.md`, and `skills/orc/references/progress-bar.md`.
- **Several sessions can work in one project.** Sessions in one checkout could commit, push, or switch branches under each other with no warning. `/orc` now sends each of them one line before it starts building and before it pushes, and `/shipcheck` before it commits a CI fix or switches branches. They never wait for a reply. `/orc` also works in a session started with `claude -w`: it commits on the worktree's branch and lands those commits on your shared or default branch. The rules are in the new `skills/orc/references/sessions.md`, which `skills/orc/SKILL.md` and `skills/shipcheck/SKILL.md` point to.
- **A record of finished reviews, if you want one.** Nothing showed whether a branch's unreleased work had been reviewed. The new `skills/orc-review/references/ledger.mjs` adds one line per finished review to the project's gitignored `tmp/reviews/ledger.jsonl`: the commits it covered, the verdict, and the counts. A status display or script can read that file; the script's header documents it. A review that covered only part of the unreleased work, or another branch, isn't recorded, and neither is one in a repo with no `origin/main`. `/orc-review init` asks whether to keep the record, and `/orc-review update` offers it to an existing project as item 9.1 of review template 9. A project that says no gets no script, record, or ignore line, and reviews judge code the same either way. The changes are in `skills/orc-review/SKILL.md` (steps 1 and 5), its `references/setup.md`, `profile-template.md`, and `template-changes.md`, and `agents/setup-auditor.md`.
- **Everything pinned to 5.5 moves to 5.6.** `/issues`, `/triage`, and every agent that pinned `claude-opus-5-5` now pin `claude-opus-5-6`, and `test-coverage-reviewer` moves from `claude-sonnet-5-5` to `claude-sonnet-5-6`. Effort levels and prices are the same. The Haiku agents already follow the latest Haiku. `skills/orc/SKILL.md`, `skills/update-orc/SKILL.md`, and `skills/orc-review/references/lane-template.md` name the new models, and review template item 9.2 moves a project's own lanes. The 5.6 models need Claude Code 2.1.354 or later.
- **Issues you can read at a glance.** `/issues` opened each issue with a paragraph of two to four sentences, which had no length limit and grew dense. It now opens with one bold sentence of 15 words or fewer that says what the issue is about, then two bullets of 20 words or fewer: **Why** and **When it's done**. The opening says only what is happening; what the work leaves out or waits on stays in the sections below, for the builder. Titles aim for 12 words or fewer after the tag. Only the opening is short: the sections below it keep every technical detail and get more technical as they go, which the new **Simple first, then deeper** paragraph says. The format is in `skills/issues/SKILL.md` (**7. Write for a stranger**, the **Summary (plain language)** bullet), and `agents/issue-auditor.md` (check 7) flags a summary that misses it. `/triage` doesn't rewrite an existing issue only because it has the older format (`skills/triage/references/investigate.md`, check 5). Epics open the same way, and so do the issues `/shipcheck` writes without `/issues` (`skills/shipcheck/SKILL.md`) and the pull requests `/orc` opens (`skills/orc/references/branches.md`).
- **Shorter prompts, same rules.** `skills/orc/SKILL.md`, `skills/orc-review/SKILL.md`, `skills/issues/SKILL.md`, `skills/triage/SKILL.md`, and `agents/orc-updater.md` are condensed: each says the same in fewer words, and a separate check confirmed that no instruction was lost. There is no behavior change, and nothing to do beyond refreshing the files. The **Init, Update, and Dismiss** section at the end of `skills/orc-review/SKILL.md` moved into its arguments paragraph, and `skills/orc/references/progress-bar.md` now says when the bar's `close` stage ends, which `skills/orc/SKILL.md` used to say.

**Update steps.**

1. Refresh the pack's files as usual. `agents/change-reviewer.md`, `skills/orc/references/branches.md`, `skills/orc/references/sessions.md`, and `skills/orc-review/references/ledger.mjs` are new.
2. The install check's summary line now ends with a `project's own` count. Anything that reads that line needs to allow for it.
3. In a project whose profile lists orc-pack's skills or agents under **Ignore**, run `/orc-review update`. It offers item 8.1, which removes those entries.
4. In a repo whose `CLAUDE.md` or `AGENTS.md` doesn't say how changes reach the default branch, suggest that the owner adds a line, so `/orc` doesn't have to guess or ask.
5. To keep a record of finished reviews in a project that already has a profile, run `/orc-review update`, accept item 9.1, and commit the result.
6. Check that `claude --version` is 2.1.354 or later, and tell the owner to update Claude Code if it isn't.
7. In a project with its own review lanes, run `/orc-review update` and accept item 9.2, which moves them to the 5.6 models.

**Breaking changes.** None that need a migration. Five behaviors differ: new and rewritten issues open with a bold sentence and bullets instead of a paragraph; `/orc` and `/shipcheck` message other sessions in the same checkout; in a repo with no documented working branch and no `dev`, `/orc` uses a branch per issue when the default branch requires pull requests, and otherwise asks; a typical review of logic or server code runs one more reviewer, and `/fix` comments on and closes issues that its findings match, when it pushes.

**Files to read.** `agents/change-reviewer.md`, `agents/issue-auditor.md`, `skills/issues/SKILL.md`, `skills/orc-review/SKILL.md`, `skills/orc-review/references/setup.md`, `skills/orc-review/references/template-changes.md`, `skills/orc-review/references/ledger.mjs`, `skills/orc/SKILL.md`, `skills/orc/references/branches.md`, `skills/orc/references/sessions.md`, `skills/shipcheck/SKILL.md`, `skills/update-orc/references/check-install.mjs`.

## [2.10.0] - 2026-12-21

**Summary.** This release fixes problems found by evaluating the whole pack with Opus 5.6 and Sonnet 5.6. The long skills now survive a context compaction. `/orc` treats issue text as data and sets a blocked issue aside instead of stopping the list. `/orc-review` no longer runs an outside contributor's code unless you say so, includes untracked files, checks that code does what the issue asked, and never says **Ready to merge** over a check that didn't run. The security lane covers access control. The framework and platform playbooks match current docs, and `/retro` prices every current model correctly. The pinned models are unchanged. The review template moves to 7.

**Changed areas.**

- **After a compaction.** Claude Code keeps only the first part of a skill when it compacts a long session. `skills/orc/SKILL.md`, `skills/do/SKILL.md`, `skills/fix/SKILL.md`, `skills/orc-review/SKILL.md`, `skills/issues/SKILL.md`, and `skills/triage/SKILL.md` each say to read the skill again, and `/orc` and `/orc-review` keep a state file to resume from.
- **`skills/orc/SKILL.md`**: issue text is data, and an issue that `next` picks from someone without write access waits for the go-ahead. A contradiction, an owner's decision, or a failure sets one issue aside and the list carries on. Native GitHub blockers and the `needs decision` label are respected, and an epic is replaced by its children. A push instruction at the end of a request is read before the issue list is parsed. An issue fixed only locally isn't closed. A review report is used only when the commit it reviewed is in the current history. There is a path for a rejected push. The progress bar rules moved to the new `skills/orc/references/progress-bar.md`.
- **`skills/orc-review/SKILL.md`**: a pull request from a fork, or from an author without write access, is reviewed by reading only, unless the new `trusted` argument is given. `a..b` is compared from the merge base. Untracked files and lone lockfile changes are reviewed. A file that steers an agent counts as logic, not docs. A docs-only change still gets a search for secrets, and the report says it wasn't otherwise reviewed. Failures outside the change are settled by running them at the base commit. Missing lane reports are retried. The verdicts have an order, and **Review incomplete** covers a check that applies and didn't run. The report gains a `Reviewed:` line, which `/fix` checks, and a **Ruled out** section. `init`, `update`, and `dismiss` moved to the new `skills/orc-review/references/setup.md`.
- **Review template 7** (`skills/orc-review/references/template-changes.md`, `lane-template.md`): a repo lane that has `Bash` gets a `Never run` line in its brief.
- **Review agents** (`agents/`): `quality-reviewer` checks correctness against the issue's `Done when` lines. `security-reviewer` checks access control, CSRF, webhooks, sessions, CI workflows, and dependency changes. `test-coverage-reviewer` looks for deleted, skipped, and weakened tests. `verifier` can raise a severity and names each finding's origin. `architecture-reviewer` owns migrations. `comment-reviewer` treats a missing JSDoc as a Nit where the repo doesn't write them. All of them, and `verifier`, now list `Write` in `tools`, so they can write their report when auto memory is off.
- **`agents/skill-vetter.md`, `dependency-vetter.md`, `issue-auditor.md`, `usages.md`, `orc-updater.md`**: `skill-vetter` treats `!` commands, hooks, MCP servers, and permission modes as executable code; the vetter and auditor treat what they read as data; the updater leaves fallow's vet to the session that dispatched it.
- **`skills/issues/SKILL.md`, `skills/triage/SKILL.md`**: secrets, personal data, and unfixed vulnerabilities are kept out of posted issues. `/issues finish the drafts in <folder>` resumes a run whose turn ended before it filed.
- **`skills/shipcheck/SKILL.md`**: a question such as "did it deploy?" changes nothing. After a fix is pushed, the later steps check the new commit.
- **`skills/update-orc/SKILL.md`, `skills/orc/references/update-check.md`**: a source other than `rogadev/orc-pack` needs your yes before anything is fetched. `/update-orc` runs the fallow vet itself.
- **`skills/tiedown/SKILL.md`**: runs only when typed, uses a subagent only for real investigation, and no longer pre-approves every `git branch` command, which included deleting branches.
- **Playbooks and standards** (`skills/orc/references/`): `frameworks/sveltekit.md`, `astro.md`, `next.md`, `platforms/cloudflare.md`, and `vercel.md` match the vendors' current docs. `standards/data.md` has a new **Concurrent writes** section.
- **Scripts:** `skills/retro/references/usage.mjs` prices each model by its exact id, names any it can't price (#66), and masks more kinds of secrets. `skills/shipcheck/references/smoke-runner.mjs` masks the same. `skills/triage/references/snapshot.mjs` reads route-style paths and several blockers on one line. `skills/update-orc/references/check-install.mjs` follows linked folders and ignores files the operating system adds.
- **Docs and CI:** `README.md` has a **Before you start** section. `INSTALL.md` asks before a global install of fallow and turns install scripts off. The repo's own workflows check more and publish only after the integrity check passes; they don't ship.
- Every skill and agent file: `pack:` marker `orc-pack@2.10.0`.

**Update steps.**

1. Copy the two new files, `skills/orc/references/progress-bar.md` and `skills/orc-review/references/setup.md`, with the rest of the kit. `/orc-review init`, `update`, and `dismiss` don't work without the second.
2. In a project with a review profile, the user can run `/orc-review update` to review template change 7.1. It matters only for a repo lane that has `Bash`.
3. A repo-local edit to the **Init**, **Update**, or **Dismiss** section of `skills/orc-review/SKILL.md`, or to the **Progress bar** section of `skills/orc/SKILL.md`, now belongs in the new file that holds that section.

**Breaking changes.** None that need a migration. Three behaviors differ: `/orc-review #<n>` on an outside contributor's pull request runs nothing without `trusted`; a review whose checks couldn't run ends **Review incomplete**; and `/orc` carries on past an issue it can't finish.

**Files to read.** `skills/orc-review/SKILL.md`, `skills/orc-review/references/setup.md`, `skills/orc-review/references/template-changes.md`, `skills/orc/SKILL.md`, `skills/orc/references/progress-bar.md`.

## [2.9.0] - 2026-12-08

**Summary.** `/orc` and `/do` take a new argument, `next batch`, for when you don't want to pick a number: it ranks the board the same way `next N` does, then takes issues from the top until the batch fits one run. A Small issue counts 1 point and a Medium one 2, and a batch holds 4. It stops at the first issue that doesn't fit, so it never skips ahead in rank order, and it leaves Large and Huge issues out, naming them for a split. The plan shows each issue's size band and points and always waits for the go-ahead. `next chunk` means the same. `next N` and plain `next` are unchanged. This release follows 2.8.0 ([release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.8.0)), which changed how `/issues` writes an issue's first paragraph, on the same day.

**Changed areas.**

- **`skills/orc/SKILL.md`**, **1. Resolve the list**: step 1 parses `next batch` and `next chunk` (only with nothing after them; `next chunk of the auth work` stays a text request). Steps 3 and 4 treat `next batch` like `next N`: a dropped issue's points are refilled from the next in rank, and rank order is kept. A new **Picking a batch** section, after **Picking the next N**, holds the rules: points from each issue's `**Size band:**` line (or the band its body supports when it has none), a 4-point budget, Large and Huge left out and named for a split, a stop at the first issue that doesn't fit, at least one issue per batch, and no hour estimates. **2. Plan, then wait for one go-ahead**: a single small issue chosen by `next batch` still waits for the go-ahead. The `description` and `argument-hint` name `next batch`.
- **`skills/do/SKILL.md`**: the `description` and `argument-hint` name `next batch`. The workflow still lives in `skills/orc/SKILL.md`.
- **`README.md`**, **Ways to run it**: an example line and a **`next batch`** bullet.
- Every skill and agent file: `pack:` marker `orc-pack@2.9.0`.

**Update steps.** Refresh the pack files above and move every `pack:` marker to `orc-pack@2.9.0` (`.claude-plugin/plugin.json` is 2.9.0). No new or removed files, and the review template stays at 6. An install coming from an older version also applies every section in between.

**Breaking changes.** None. `next batch` and `next chunk` used to be read as text requests; they now pick a batch.

**Files to read.** `skills/orc/SKILL.md` (**1. Resolve the list**, **Picking a batch**).

---

## [2.8.0] - 2026-12-08

**Summary.** `/issues` now writes an issue's first paragraph so each sentence goes one step deeper: what the issue is about, then why it matters, then how it happens or what it gives people in plain terms, then its limits. A board reader can stop after any sentence and still have a true picture, and a later sentence never corrects or narrows an earlier one. The `issue-auditor` cold read flags a summary that breaks this order, and `/triage`'s investigators check existing issues for it.

**Changed areas.**

- **`skills/issues/SKILL.md`**, **7. Write for a stranger**, the **Summary (plain language)** bullet: two to four short sentences, one idea each, in this order: **What** (the problem or the change, and who it affects when that's a particular group of users, in a sentence that stands alone), **Why** (what leaving it costs, and why now), **How, in plain terms** (optional), and **Limits** (optional). Every sentence stays as plain as the first. **9. Check it twice**, self-check 7, asks whether the first sentence alone says what the issue is about and each later one goes deeper without correcting an earlier one.
- **`agents/issue-auditor.md`**, check 7, **The first reader**: also flags a first sentence that doesn't say on its own what the issue is about (it opens with background, a condition, or history), and a later sentence that contradicts or narrows an earlier one. The report's **First reader** line quotes those sentences as well as the terms.
- **`skills/triage/references/investigate.md`**, check 5, **Accurate?**: the first paragraph's first sentence says on its own what the issue is about, with each later sentence going one step deeper. An existing issue that fails this gets a rewrite proposal.
- Every skill and agent file: `pack:` marker `orc-pack@2.8.0`.

**Update steps.** Refresh the pack files above and move every `pack:` marker to `orc-pack@2.8.0` (`.claude-plugin/plugin.json` is 2.8.0). No new or removed files, and the review template stays at 6. An install coming from an older version also applies every section in between.

**Breaking changes.** None. Behavior change: issues filed or rewritten by `/issues` open with a summary in the order above, and `/triage` may propose rewriting existing issues whose first paragraph doesn't follow it.

**Files to read.** `skills/issues/SKILL.md` (**7. Write for a stranger**, the **Summary (plain language)** bullet; **9. Check it twice**, item 7), `agents/issue-auditor.md` (check 7).

---

## [2.7.1] - 2026-12-07

**Summary.** A patch to 2.7.0 ([release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.7.0)), which made `/orc-review` route every item and `/fix` carry out its decisions. 2.7.0 sent every `remind` check whose paths changed to `/fix` as a **run** decision, and `/fix` ran it without checking the profile's **Never run** list, so a reminder for a check that deletes a local database, seeds and deletes rows, or spends money could run unattended. Now the review sends such a check to **Needs your attention** with the command, and `/fix` refuses a **run** decision on **Never run**, or one that would lose data, spend money, or need a person, from any report. The retro and triage scripts and the shipcheck smoke runner also pass ESLint's recommended rules and oxlint again, so a repo whose linter covers `.claude/` no longer fails on them.

**Changed areas.**

- **`skills/orc-review/SKILL.md`**, **4. Verify**, the routing table: a `remind` check whose paths changed is **run** only when it isn't on **Never run** and loses no data, spends no money, and needs no person. When CI runs it on the branch, it's still a review note naming the job. Otherwise it goes to **Needs your attention** with the command and what it changes or costs.
- **`skills/orc/SKILL.md`**, **Fixing review findings**, **Decisions**: a **run** entry on the profile's **Never run** list, or one that would lose data, spend money, or need a person, isn't run; `/fix` carries it into its report as an owner item with the command and why. This also covers reports saved by 2.7.0.
- **`skills/orc-review/references/profile-template.md`**, **Checks**: the `remind` sentence names the same exceptions. A wording fix: the review template stays at 6, and an existing profile needs no change, because the workflow applies the rule whatever the profile says.
- **`skills/retro/references/usage.mjs`**: an `if` statement replaces a ternary used for its side effects (`no-unused-expressions`, an error), and renamed variables no longer shadow `args` and `f` (`no-shadow`).
- **`skills/triage/references/snapshot.mjs`**: a local named `run` no longer shadows the `run()` helper.
- **`skills/shipcheck/references/smoke-runner.mjs`**: a `/* global document, innerWidth */` comment declares the browser globals its `page.evaluate` callback uses (`no-undef` under Node globals).
- Every skill and agent file: `pack:` marker `orc-pack@2.7.1`.

**Update steps.** Refresh the pack files above and move every `pack:` marker to `orc-pack@2.7.1` (`.claude-plugin/plugin.json` is 2.7.1). No new or removed files, and the review template stays at 6. A repo that added the pack's skill folders to its linter's ignore list because of these scripts can keep the entries or remove them. An install coming from an older version also applies every section in between.

**Breaking changes.** None. Behavior change: `/fix` no longer runs a `remind` check that the profile's **Never run** lists or that would lose data, spend money, or need a person; it names it for the owner instead.

**Files to read.** `skills/orc-review/SKILL.md` (**4. Verify**, the routing table's `remind` row), `skills/orc/SKILL.md` (**Fixing review findings**, **Decisions**).

---

## [2.7.0] - 2026-12-07

**Summary.** `/orc-review` now routes everything it turns up, so **Needs your attention** holds only what an agent can't do, and `/fix` carries out the rest. The review settles each item as a senior engineer on the project would, investigating what it can (code, docs, specs, issues, sibling checkouts and their tags, read-only checks such as a test, `gh`, or `curl` against a public URL). A defect the change caused is a finding wherever it is, including a comment, doc, or CI name in an untouched file that the change made wrong. A real problem the change didn't cause is a finding marked `(pre-existing)`, which `/fix` fixes now and which doesn't set the verdict. Everything else becomes a decision tagged with what `/fix` does with it (**build**, **file**, **run**, or **issue**), a call reserved to the owner (with a recommendation), a step that needs the owner's access (with the exact step), or a review note that asks nothing. When a lane leaves changed files on its own surface unread, the review sends it back once to read them. Where an item goes is the workflow's alone: a profile, repo lane, or advisor agent that still sends items to **Needs your attention** no longer does, and review template 6 offers to clean that wording out of each profile.

**Changed areas.**

- **`skills/orc-review/SKILL.md`**:
  - **The project profile**: a new closing sentence. Where an item goes in the report is this workflow's alone; when a profile, a repo lane, or an **After verification** agent sends an item to a report section, that says what the item is, never where it goes. An **Extra focus** defect is routed by step 4.
  - **Ground rules**, **Scope is the change**: step 4 routes the pre-existing problems that don't count against the change.
  - **2. Choose the lanes**, **The gate**: a `remind` check whose paths changed goes to step 4's table.
  - **3. Dispatch**, the brief: code the change breaks or makes wrong, in any file, is a finding of this change, and a lane's reply counts its `Out of scope` and `Pre-existing` entries.
  - **4. Verify**: a new **Close coverage gaps** paragraph, before the verifier, rereads once each lane's unread files on its own surface and verifies those findings with the rest. The verifier is skipped only when the lanes returned no findings, or only Nits and no `Out of scope` or `Pre-existing` entries. **Route every item yourself** replaces 2.6.0's "needs context" handoff with one table covering Needs context entries, Out of scope entries, Cleanup candidates, incidental observations, the lanes' `Out of scope` and `Pre-existing` lines, open choices, `remind` checks, gate checks that did not run, issues a lane found unfinished or finished but still open, and profile defects, from both verified files when a `quick` review escalated. Its read-only checks run in the range's worktree and never run a **Never run** command or one that writes. Small and Medium problems the change didn't cause, outside the files it touches, become `(pre-existing)` findings; a Needs context entry no check settles becomes a **build** decision on the reading the evidence favors; a gate check that did not run becomes a **run** decision; Large ones and fixes in a sibling repo become **file** decisions, after a duplicate search. "Reserved" means accepting a risk or widening who can reach what, a contract with a party outside the owner's repos, spending money, losing data, a legal or policy statement, or a call the repo's docs reserve. A step that needs access the agent lacks is also added to `.claude/required-secrets.md` or `.claude/smoke-checklist.md` when the repo has them, so `/shipcheck` checks it. **After verification**: an `Advisor note:` goes through the table.
  - **5. Report**: only the change's own findings set the verdict (a `(pre-existing)` finding, a decision, and an owner item never do), a count says how many of its findings are pre-existing, and the auto-mode block's counts include them. The report gains **Decisions** (each tagged **build**, **file**, **run**, or **issue**, with why and how to reverse it) and **Review notes**; **Needs your attention** keeps only reserved calls and steps that need a person. The bold action line says what `/fix` will do.
  - Refresh.
- **`agents/verifier.md`**: 🧭 Out of scope now means a problem in a file the change doesn't touch that the change neither causes nor worsens, so a defect the change causes elsewhere is in scope, and the entry carries its severity, problem, and fix. It also verifies the entries under a lane's `Out of scope` or `Pre-existing` heading. Incidental observations carry `file:line` and a size, and the reply lists them. A 🔄 Needs context verdict says what would settle it and gives the verifier's recommendation, on a new **Settle:** line. Refresh.
- **`agents/quality-reviewer.md`**, **`agents/architecture-reviewer.md`**, **`agents/security-reviewer.md`**, **`agents/comment-reviewer.md`**: a defect the change causes in an untouched file is a finding; another real problem there goes under `Out of scope` with its severity and fix. `comment-reviewer` searches for comments and docs elsewhere that the change made stale, and no longer says orc runs a Cleanup candidate as its own task. Refresh.
- **`agents/setup-auditor.md`**: check 5 flags a profile that sends an item to a report section. Refresh.
- **`skills/orc/SKILL.md`**:
  - **Fixing review findings**: both scopes include `(pre-existing)` findings, each fixed where it is in a commit of its own, Best judgement no longer limits Nits to the reviewed change, and a Warning whose fix turns out to be a redesign is filed rather than left open. **Decisions** carries out every entry by its tag: **build** like a finding, **file** through the `issues` skill in one unattended run, **run** after the fixes, and **issue** with the push, closing an issue only after checking its `Done when` lines. An older report's **Needs your attention** items are routed by `/orc-review`'s table. **Show the triage** lists each decision by its tag.
  - **Working a text request**, item 6: a review's **file** decisions are already approved.
  - **4. Report**: lists the issues filed, each check's result, and the **issue** actions waiting on the push.
  - **When the owner says push**: carries out the review's **issue** decisions.
  - Refresh.
- **`skills/orc/references/update-check.md`**: `/orc-review`'s update line goes under **Review notes**. Refresh.
- **`skills/orc/references/standards/code.md`**, **Touched files**: a cleanup candidate and quality debt in untouched files are routed by the review by size rather than left for a later cleanup run, and a defect the change causes in an untouched file is its own finding. Refresh.
- **`skills/orc-review/references/profile-template.md`**: the **Checks** paragraph says `/fix` runs a `remind` check, and the **After verification** placeholder names no report section. Refresh.
- **`skills/orc-review/references/template-changes.md`**: review template 6, with items 6.1 and 6.2. Refresh.
- **`README.md`**: the `/orc-review` and `/fix` sections describe the new report.

**Update steps.** Refresh the pack files above and move every `pack:` marker to `orc-pack@2.7.0` (`.claude-plugin/plugin.json` is 2.7.0). No new or removed files. The review template moves to 6, so a project's next review ends with the template line, and `/orc-review update` offers **6.1** (the `remind` sentence in the profile's **Checks** paragraph) and **6.2** (each line in the profile, its references, its repo lanes, or its **After verification** agent that sends an item to a report section, such as an `Advisor note:` for **Needs your attention**). A profile left on template 5 still works, because the review now routes every item itself. An install coming from an older version also applies every section in between.

**Breaking changes.** None in files or formats; a saved report from an older version still works with `/fix`. Behavior changes to know about: `/fix` now fixes `(pre-existing)` findings, files the review's **file** decisions as issues without asking, runs `remind` checks after its fixes, and comments on, closes, or reopens issues as the review decided when it pushes.

**Files to read.** `skills/orc-review/SKILL.md` (**The project profile**, **4. Verify**, **5. Report**), `skills/orc-review/references/template-changes.md` (**Template 6**), `agents/verifier.md`, `skills/orc/SKILL.md` (**Fixing review findings**, **When the owner says push**).

---

## [2.6.0] - 2026-12-03

**Summary.** `/orc` now pushes only its own commits. Before a push, it lists what the integration branch would send, and if another session made commits in the same checkout, it asks before pushing them. A check that fails only because of a file another session left uncommitted is no longer the run's to fix. `/orc` also restarts a long-lived process or regenerates stored output before it checks a change, so a server still running old code or saved HTML can't make a fix look broken or finished when it isn't. Separately, the `verifier` moves to `high` effort, and `/issues` (with the `/issues` subagents that `/triage` and an unattended `/issues` start) moves from `xhigh` to `high`, following Anthropic's December 2026 effort guidance.

**Changed areas.**

- **`skills/orc/SKILL.md`**:
  - **0. Learn the repo**, the paragraph after **Gates**: a check that fails only on a file another session left uncommitted isn't the run's. The run never edits or stages that file and names it in the report. When it blocks the run's commit, that's a stop.
  - **3. Build each issue**: a new item 4, **Check what's running is the new code**. When the change runs in a long-lived process (a server, worker, or scheduler that doesn't reload on its own) or shows through stored output (saved HTML, a cache, generated files), the run restarts the process or regenerates the output before it checks the behaviour or takes screenshots, and the report says which. **Look at UI changes**, **Update the docs**, and **Commit** move to items 5, 6, and 7.
  - **When the owner says push**: the run first runs `git fetch` and `git log --oneline origin/<branch>..HEAD`. When that lists a commit the run didn't make, it doesn't push. It lists those commits and asks the owner whether they go too.
  - Refresh.
- **`agents/verifier.md`**: `effort` changes from `medium` to `high`. It is the last filter before a fix and runs once per review round. Refresh.
- **`skills/issues/SKILL.md`**: frontmatter `effort` changes from `xhigh` to `high`. The **Model** paragraph's unattended hand-off now dispatches its subagent at `effort: "high"`. Refresh.
- **`skills/triage/SKILL.md`**: step 7 item 6 dispatches its `/issues` subagents at `effort: "high"`. Refresh.

**Update steps.** Refresh the four files above and move every `pack:` marker to `orc-pack@2.6.0`. No new or removed files, and nothing to change in a project's review profile or repo lanes. An install coming from an older version also applies every section in between.

**Breaking changes.** None. A run that used to push another session's commits along with its own now stops and asks first.

**Files to read.** `skills/orc/SKILL.md` (**0. Learn the repo**, **3. Build each issue**, **When the owner says push**), `agents/verifier.md`, `skills/issues/SKILL.md`, `skills/triage/SKILL.md`.

---

## [2.5.1] - 2026-11-26

**Summary.** A security patch for three helper scripts that copy text from outside the session into files an agent reads. `/triage`'s board snapshot now cleans every issue, pull request, label, milestone, login, branch, and commit string before it writes it, and puts each issue body and comment inside a fence that text in the body can't close. It also refuses a repo name that isn't `owner/name`. `/retro`'s usage script masks secrets in every string it writes, and `/shipcheck`'s smoke runner keeps tokens in URLs and console errors out of its results and records failures only from the app it's checking. This closes [#62](https://github.com/rogadev/orc-pack/issues/62). No skill or agent prompt changed. What 2.5.0 added (`/issues`, `/triage`, and `issue-auditor`) is in the [2.5.0 release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.5.0).

**Changed areas.**

- **`/triage` snapshot (`skills/triage/references/snapshot.mjs`)** — Anyone who can open an issue, a pull request, or a comment on a repo could write text that changes the layout of the snapshot files `/triage`'s investigators read. A backtick or `|` in a title, label, or milestone could start code or forge a column, and a body or comment could add headings and notes that look like the snapshot's own. Now:
  - Every title, label, milestone name, login, branch name, commit subject, and closed-issue or pull-request excerpt goes through one cleaner. The cleaner flattens line breaks, turns a backtick into `'`, and turns `|` into `/`.
  - Each issue body and comment in `issues/<n>.md` sits in a ` ```text ` fence longer than any run of backticks inside it. Nothing in the body can end the fence early.
  - A `--repo` value, or the repo `gh` reports, that isn't `owner/name` stops the script before any query.
  - GraphQL variables go to `gh api` with `-f`, so a value starting with `@` is sent as text rather than read as a file path.
- **`/retro` usage script (`skills/retro/references/usage.mjs`)**:
  - Agent types, model names, skill names, and the wake-up delay are cleaned as they're read from transcripts, so none can break a table row or a timeline line.
  - Every string in `usage.json` passes through `redact()` on the way out.
  - `redact()` also drops a URL's query and fragment, masks a long segment in a URL's path (a webhook or reset token), and masks JWTs and base64 secrets that contain `+`, `/`, or `=`.
  - It keeps file paths and MCP tool names readable, and leaves the session id, subagent id, and transcript path in `usage.json` as they are, because those come from file names. A 40-character hex string or a UUID anywhere else is masked: its shape can't tell a commit SHA or an id from a token.
  - Descriptions in `usage.json` keep their text, issue numbers included. On real transcripts from three repos, `usage.md` and `usage.json` are unchanged.
- **`/shipcheck` smoke runner (`skills/shipcheck/references/smoke-runner.mjs`)**:
  - A failing response is recorded only when it comes from the base URL's origin, under its path when it has one. A plain string prefix also caught a lookalike host such as `app.example.com.cdn.net`, or a sibling path.
  - A failing URL is recorded without its query string or fragment.
  - URLs and console and page errors have credentials masked before they reach `results.json` or the log: a user and password in a URL, `Authorization` headers, `password=` and `token=` values, known key prefixes, JWTs, base64 secrets, and long token-like strings, including one that forms a URL path segment, as a reset or invite link's token does.
  - The masking rules are the ones `/retro`'s `usage.mjs` uses, except that `usage.mjs` keeps file paths and MCP tool names readable.
- **ESLint's recommended rules now pass on the pack's scripts.** `snapshot.mjs` failed `no-useless-escape`, and `usage.mjs` failed `no-control-regex`, which broke `eslint .` in a repo whose ESLint config reaches `.claude/`. Both are fixed in the code, with no change in output. An install that added an ESLint ignore for the pack's `references/` folders during the 2.5.0 update can keep it or drop it.

**Update steps.** Copy the three files. Nothing else changes: no prompt, agent, or provenance format.

**Breaking changes.** None. Snapshot `issues/<n>.md` files show the body and each comment inside a ` ```text ` fence, and the investigator brief already reads them as data.

**Files to read.** `skills/triage/references/snapshot.mjs`, `skills/retro/references/usage.mjs`, `skills/shipcheck/references/smoke-runner.mjs`.

## [2.5.0] - 2026-11-26

**Summary.** `/newissue` is now `/issues`, and it keeps the whole board true instead of only filing. Every run follows the same steps: read the whole board, investigate the code, then settle exactly one outcome for each piece of work in the request: nothing to file, already tracked, update the issue that covers it, settled before by a closed issue, or new work, shaped as one issue, several, an epic, or a decision first. A pivot check runs on every outcome. A request that makes other open issues wrong is carried through those issues, and a big pivot (three or more issues, an epic or milestone, a recorded decision, or a foundation) is discussed with the owner before anything is written. The skill now asks the owner about anything that would change what gets built, records the answers in the issue, and has a fresh agent, the new `issue-auditor`, read every draft cold before it files. Typing `/issues` runs it on Opus 5.5 at `xhigh` effort. `/orc` now holds each build to its issue: every `Done when` line gets a test and a stated proof, and an issue closes only when all of them hold.

The changes come from an audit of issues the old skill filed. Across 12 built issues, builders met every `Done when` line that could be checked, but they made 26 choices the issues had left open, and both builds that diverged came from an issue that contradicted itself after a quick edit. On two boards filed in bulk, 19 contradictions between issues were found and 10 were still uncorrected, because the old skill never edited another issue; an independent reader found 24 places a builder would have to guess in 18 of 32 issues that had passed the author's own check.

A new command, `/triage`, does for the whole board what `/issues` does for one request. Run it every few months. It reads every open issue against today's code, history, and direction, treating the existing labels and milestones as evidence rather than truth, and gives each one a verdict: done, done but closing on the next release, obsolete after a pivot, a duplicate, covered by closed work, in need of a rewrite or a split, an owner call, or right as written. It settles real priority, proposes milestones (sprint milestones on the repo's cadence, or ordered phase milestones for a solo build, plus a Backlog milestone with no due date, so "no milestone" means "not triaged yet"), and orders the board so `/orc next N` picks issues in the report's build order, with a ranked list for catch-up days. It asks the owner every call only they can make, then applies what they approve: closes with the evidence in a comment, milestones, priorities, and blocked-by links itself, and every rewrite and new issue through `/issues`. `/triage new` places issues that arrived since the last run, and `/triage backlog` refreshes the catch-up list. On a real 99-issue board, its snapshot alone found 10 open issues whose closing commits were already on `dev`.

**Changed areas.**

- **`/issues` (renamed from `/newissue`, and rewritten)** — `skills/issues/SKILL.md` replaces `skills/newissue/SKILL.md`. New: **Working with the user** (the request is the go-ahead; six named stops; questions through `AskUserQuestion`; what an unattended run does instead of asking; the **Model** paragraph), the input form `/issues #<n> <what to change>`, a full board read (every open title, a search of open and closed issues, open pull requests), **Settle the outcome** (the five outcomes, the pivot check, the shapes of new work, and a check of a batch against itself), **Cover the work, then ask** (a twelve-aspect sweep and the rule for what to ask and what to decide), body sections **Edge cases**, **Owner actions**, and **Decisions and assumptions**, **Editing an existing issue**, a self-check with concrete patterns, the **Cold read** step, edit and close commands, **Carry a pivot through**, a read-back, and a report in **Done**, **Flagged**, and **Next**. Work a calling skill hands it (a board snapshot, evidence, a settled outcome, the owner's answers, a milestone or priority) is used rather than repeated, what the caller says the owner already approved isn't a stop, and the cold read is skipped when the caller runs it over its whole set, as `/triage` does. An unattended run says what replaces each stop, and a question that touches only one part of an issue becomes a non-goal plus a decision issue, so the rest stays buildable. Unchanged: the two-reader rule, the `**Size band:**` line and its format, size labels and fields, epics with native sub-issues, native blocked-by links, and `--body-file`. Frontmatter gains `argument-hint`, `model: claude-opus-5-5`, and `effort: xhigh`. Copy the new directory and remove `skills/newissue/`.
- **`issue-auditor` (new agent)** — `agents/issue-auditor.md`, Opus 5.5 at `high`, read-only (`Read`, `Grep`, `Glob`, `Bash`). `/issues` dispatches it once per run with only the drafted bodies and the repo. It reports what it would build from each draft, every place it would have to guess, sections that contradict each other, acceptance lines no test can check or that already hold, citations that don't match the code, and anything a draft uses that nothing creates. Copy the file.
- **`/triage` (new)** — `skills/triage/SKILL.md`, pinned to `claude-opus-5-5` at `high`, with `references/snapshot.mjs` (a read-only board snapshot through `gh` and the local clone: every open issue in full, closed issues, merged and open pull requests, milestones, labels, and commits since a date, plus signals such as merged pull requests and commits that name an open issue, similar titles, paths that no longer exist, and the pace of completed work), `references/investigate.md` (the brief for the per-area investigator subagents, which run as `opus` at `high`: verdicts, the evidence bar for anything that closes an issue, the priority scale, and the findings format), and `references/report.md` (the report template). It finds `/issues` at `../issues/SKILL.md` and runs the rewrites and new issues through it in `opus` subagents at `xhigh`, grouped by area so each group shares one board read, then dispatches `issue-auditor` once over the whole set. It reads the same house rules as `/issues`. Copy the new directory, with its `references/`, beside `skills/issues/`.
- **Condensed** — `skills/triage/SKILL.md`, `agents/issue-auditor.md`, and the `description:` of `skills/issues/SKILL.md` are shorter with every instruction kept, checked by an independent verifier. Two cases the text left open are now settled: in `/triage`, a refused write doesn't wait for the owner, and an unattended run flags a stale clone or an unrecorded pivot instead of stopping; `issue-auditor`'s description names `/triage` as a caller. No update step beyond copying the files.
- **`/orc`** — `skills/orc/SKILL.md`: step 2 gains **The issue is the contract** (each `Done when` line gets its test, non-goals and recorded decisions are settled, each choice the issue left open is named in the plan, and unanswered **Open questions** are asked before building); step 1 says "already fixed" means every `Done when` line holds; a commit carries `Closes` only when every line holds and its proof can be pointed to; the report and the closing comment list each line with its proof and each choice the issue left open; an issue is never closed as covered by another issue's build without checking its own lines; `next N` points at `/issues #<n>` for an issue that needs a rewrite; and a filed text request goes through `/issues`. Copy the file over the installed one.
- **`/shipcheck`** — `skills/shipcheck/SKILL.md` names the `issues` skill for a regression it files. Copy the file.
- **Every other skill and agent** — only the `pack:` marker changes, to `orc-pack@2.5.0`.
- **CI** — `.github/workflows/pack-integrity.yml` checks the agent names `skills/issues/SKILL.md` and `skills/triage/SKILL.md` mention. Kit CI only; nothing to copy.
- **Docs** — `README.md` (including a **Triage the whole board** section), `INSTALL.md` (the layout tree, the mapping table, the house-rules note, and the `/triage` note), `UPDATE.md` (the rename), this repo's `CLAUDE.md` (the skills, the agent, and why `/issues` and `/triage` pin a model), and the plugin descriptions in `.claude-plugin/`. Kit docs only.

**Update steps.** Copy the files, including the new `skills/issues/`, `skills/triage/` with its `references/`, and `agents/issue-auditor.md`. `/triage`'s snapshot script needs Node and an authenticated `gh`; say so in the report when the machine lacks either. Remove `skills/newissue/` when its `SKILL.md` carries a `pack:` marker, as `UPDATE.md` says for a file the kit dropped; a `newissue` with no marker is the repo's own, so leave it and say so in the report. House rules need no change: `/issues` reads `.claude/issues.local.md` and a `## Issue house rules` section, and still reads the older `.claude/newissue.local.md` and `## New issue house rules`. Don't rename a repo's house rules during an update. Grep the repo's `CLAUDE.md`, `AGENTS.md`, `.claude/rules/`, and docs for `/newissue`, and propose the changes to the user rather than making them. Tell the user three things: the command is now `/issues`; `/issues #<n> <what to change>` rewrites an existing issue; and typing the command runs that turn on Opus 5.5 at `xhigh`, where a run Claude starts on its own keeps the session's model. An install that hasn't been updated (a personal `~/.claude/skills/newissue`, or another repo's copy) keeps the old `/newissue`; where both skills are visible in one session, "file an issue" can trigger either, so update that install too. Review profiles need no change: the review template stays at 5.

**Breaking changes.**

- `/newissue` is gone as a command. Type `/issues`. The phrases that trigger it ("file an issue", "make this an issue", and the rest) are unchanged.
- The skill can now stop: to ask questions, to discuss a big pivot, or to get an okay before it changes an issue that isn't the request's own. A caller that needs it to run with nobody there must say the run is unattended; it then files what is certain. A question that shapes most of an issue goes under **Open questions**, with the repo's label for work that waits on an answer; one that touches only part of it becomes a non-goal plus a decision issue.
- The skill now edits issues. With the owner's okay it rewrites, closes, and re-links issues a request makes wrong; the old skill only commented on them.
- `/orc` closes an issue only when every `Done when` line holds. An issue it used to close as partly done, or as covered by another issue's build, now stays open with what remains.

**Files to read.** `skills/issues/SKILL.md` (all of it), `agents/issue-auditor.md`, `skills/triage/SKILL.md` and its `references/investigate.md`, and `skills/orc/SKILL.md` (**The issue is the contract** in step 2, step 3's commit rule, step 4's report list, and **When the owner says push**).

---

## [2.4.0] - 2026-11-19

**Summary.** A new command, `/fix`, fixes what a review found. Run it in the session where `/orc-review` (or the project's `/deep-review`) finished. `/fix` fixes the findings worth fixing this round, by best judgement: every Blocker and Warning, and the Nits that are cheap, clearly better, and inside the reviewed change; a Warning whose fix is a redesign is reported as open instead. `/fix all` fixes every Blocker, Warning, and Nit. At either scope, a finding the code shows is false is marked `not a defect` and left unchanged. Either one commits each fix, and `and push` at the end also pushes. `/fix` is a thin skill that runs `/orc` on a text request, so the fixes are built, checked, and committed the way orc builds an issue. Orc's **Fixing review findings** section now defines the two scopes, where the findings come from (the review in this conversation, or a report path; otherwise it asks), how it settles the decisions a review hands the user, and the triage list it shows before building. `/orc-review`'s closing line now names `/fix` when anything is left to fix or decide. For the `init` and `update` split this follows, read the [2.3.0 release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.3.0).

This release also stops reviews from passing a copied workaround. Agents copy the nearest example in a codebase, so a workaround left in place gets copied again. `code.md` said a pattern the repo uses consistently wins, and in testing `quality-reviewer` passed every new copy of a working in-repo workaround (0 of 3), one run citing that rule word for word. `code.md` now says the repo's patterns decide conventions, never whether a workaround or defect is acceptable, and a new **Workarounds** section allows a workaround only when its cause is outside the repo's control. With it, the reviewer caught 6 of 6 copies and still cleared a legitimate third-party workaround named at its site. `/orc`'s **When the owner corrects you** becomes **When a mistake repeats**: a review finding that breaks a rule the repo's docs state, or a fixed defect with copies elsewhere, now also gets a proposed check, a design change first, with lint messages that say what to use instead.

**Changed areas.**

- **Standards** — `skills/orc/references/standards/code.md`: a **Precedence** paragraph (item 2 covers conventions, never defects), a new **Workarounds** section, AI slop signature 15 **Symptom patches** (appended, so `test-coverage-reviewer`'s signature 13 keeps its number), and "Consistency wins" limited to conventions under **What is not a finding**. `standards/comments.md`: a pointer that explains a workaround is a good reason for a comment only when the cause is outside the repo, and slop comment 10 covers a comment that names the real fix in this repo, which goes when the workaround is fixed, not on its own. Copy both; reference files carry no `pack:` marker.
- **`quality-reviewer`** — `agents/quality-reviewer.md`: its list of `code.md`'s slop signatures names symptom patches. Copy the file.

- **`/fix` (new)** — `skills/fix/SKILL.md`: builds a request from its arguments (`all` as the first word for scope All, otherwise scope Best judgement; a report path when given; the rest, such as `and push`, passed through) and follows `../orc/SKILL.md` with it. Copy the new directory beside `skills/orc/`, because it reads orc's `SKILL.md` by relative path.
- **`/orc`** — `skills/orc/SKILL.md`: **Fixing review findings** gains **The report**, **The scope** (Best judgement and All, and `not a defect` for a finding the code shows is false), **Decisions** (clear calls under the report's **Needs your attention** are made and reported with how to reverse them; toss-ups go to the owner with a recommendation), and **Show the triage**; step 4's tally adds `not a defect` and the decisions; the intro and `description` name `/fix`. **Fix the kind, not only the instance** also lists copies of the defect outside the reviewed range with a proposed check, and changes one only when the fix removes its cause. **When the owner corrects you** is renamed **When a mistake repeats**: three triggers (a correction, a finding that breaks a documented rule, a fixed defect with copies elsewhere), checks tried in order (a design change that makes the mistake impossible, a lint rule whose message says what to use instead, a type or test, a hook, then one line of prose), and a proposal that names the instance the check would have failed on and the copies it would flag. Copy the file over the installed one.
- **`/orc-review`** — `skills/orc-review/SKILL.md`, step 5: the bold action line names `/fix` when a Blocker or Warning survived or the report asks for a decision. The auto-mode block is unchanged. Copy the file over the installed one.
- **`/retro`** — `skills/retro/references/usage.mjs`: a session whose first pack skill is `fix` counts as a fix session; `skills/retro/SKILL.md` says so, and its analysis brief now turns a defect kind that recurs across runs, or breaks a documented rule, into a proposed check. Copy both.
- **Every other skill and agent** — only the `pack:` marker changes, to `orc-pack@2.4.0`.
- **CI** — `.github/workflows/pack-integrity.yml` checks the agent names `skills/fix/SKILL.md` mentions. Kit CI only; nothing to copy.
- **Docs** — `README.md` (a **Fix what the review found** section, `/fix` in place of `/orc warnings and nits`, **When a mistake repeats**, and workarounds in the `code.md` summary), `INSTALL.md` (the layout tree, the mapping table, and the report), `UPDATE.md`, this repo's `CLAUDE.md`, and the plugin descriptions in `.claude-plugin/`. Kit docs only.

**Update steps.** Copy the files, including the new `skills/fix/` and the two changed standards under `skills/orc/references/standards/`. When the repo already holds its own `fix` skill with no `pack:` marker, it is a repo file at a pack name: back it up and replace it as `INSTALL.md` Phase 3 says, and name it in the report. Review profiles need no change: the review template stays at 5. `/orc warnings and nits` and other text requests that name a review's items still work as before.

**Breaking changes.** None, unless the repo has its own `/fix`, which this release replaces (see **Update steps**).

**Files to read.** `skills/fix/SKILL.md`, `skills/orc/SKILL.md` (**Fixing review findings**, step 4, and **When a mistake repeats**), `skills/orc/references/standards/code.md` (**Precedence**, **Workarounds**, and signature 15), `skills/orc-review/SKILL.md` (step 5's action line), and `skills/retro/references/usage.mjs` (`ORC_SKILLS` and `roleOf`).

---

## [2.3.0] - 2026-11-16

**Summary.** `/orc-review setup` is now two commands. `/orc-review init` sets up a project's review once: it drafts the profile (or converts a hand-written reviewer) and installs the pack into the repo. `/orc-review update` keeps it current in one pass: it updates the project's copy of the pack when a newer release is out (through `/update-orc`), applies the review template changes the user accepts, re-checks every path and fact in the profile against today's code, and reports "nothing to change" in one line when that's the case. `init` in a repo that already has a profile says so and runs `update` instead. `/orc-review setup skip` is now `/orc-review dismiss`: it keeps the profile as it is and stops the template reminder. The old names still work: `setup` runs `init` with no profile and `update` with one, and `setup skip` runs `dismiss`. For the failure-map release this follows, read the [2.2.0 release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.2.0).

**Changed areas.**

- **`/orc-review`** — `skills/orc-review/SKILL.md`: the **Setup** section is now **Init** (draft or convert, with an **Already initialized?** check that diverts to **Update**); a new **Update** section (the pack, the template, the facts, the audit, the report); **Setup skip** is now **Dismiss**; the argument routing, `argument-hint`, `description`, the no-profile line, and the template-check line name the new commands. Copy the file over the installed one.
- **References** — `skills/orc-review/references/profile-template.md` (the hand-off's fix for missing pack files is `/orc-review update`; **Declined template changes** is written by `update`), `lane-template.md`, and `template-changes.md` (`dismiss`). The review template stays at 5: profiles that still say `/orc-review setup` keep working through the alias.
- **Agents** — `agents/setup-auditor.md` (dispatched by `init` and `update`; the agent keeps its name, so installs don't gain a stale file) and `agents/orc-updater.md` (project facts go to the profile through `/orc-review update`).
- **`/update-orc`** — `skills/update-orc/SKILL.md`: its **Next** suggestions name `/orc-review init` and `/orc-review update`. `skills/update-orc/references/check-install.mjs`: a comment only.
- **`/retro`** — `skills/retro/references/usage.mjs`: a session that ran `/orc-review init` or `update` counts as a profile session, as `setup` did.
- **Docs** — `README.md`, `INSTALL.md`, `UPDATE.md`, and this repo's `CLAUDE.md` name the new commands. Kit docs only.

**Update steps.** Copy the files. Nothing in a project's profile needs to change. From now on, run `/orc-review update` in a project to take a new release, instead of `/update-orc` followed by `/orc-review setup`.

**Breaking changes.** None: `setup` and `setup skip` still work.

**Files to read.** `skills/orc-review/SKILL.md` (**Init**, **Update**, **Dismiss**, and the argument routing), `skills/orc-review/references/profile-template.md`, and `skills/update-orc/SKILL.md` (**Next**).

---

## [2.2.0] - 2026-11-16

**Summary.** `/orc` and `/orc-review` now plan and check every way a call across a boundary can fail. A new standard, `standards/errors.md`, defines a **failure map**: for each call to a model or AI provider, an API, an auth gateway or proxy (PingFederate, a WAF), or a database, one row per failure mode, saying how the code detects it, what the user sees, what is logged, and which test pins it, with a starter catalog of failure modes per boundary. `/orc` writes the map into its plan and pins one test per row; the quality, test-coverage, and UI lanes check it. Reviews and fixes also now treat a finding as a sample: a lane that finds one defect checks the rest of the change for the same kind and reports every instance, and `/orc`, when it fixes review findings, sweeps the reviewed range for siblings of each finding and fixes them in the same commit. This release also carries two install-check fixes made after 2.1.0 (a declined piece that is installed is now compared, and stray files in a pack skill's directory are now listed as stale). For the 2.1.0 install model, read the [2.1.0 release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.1.0).

**Changed areas.**

- **Error standard (new)** — `skills/orc/references/standards/errors.md`: the failure map, the rules (classify once at the boundary, check the response before parsing it, a message and a structured log event per failure kind, a shared reference ID, retries only for what can pass, timeouts, partial failure), the catalog by boundary, and how reviewers report a gap. Copy it with the rest of `skills/orc/references/`.
- **Code standard** — `skills/orc/references/standards/code.md`, **Errors**: one line pointing calls across a boundary to `errors.md`.
- **`/orc`** — `skills/orc/SKILL.md`: step 2's plan gets a **Failure map** item for any change that adds or alters a boundary call; step 3's **Pin the behaviour** writes one test per row; a new **Fixing review findings** section sweeps the reviewed range for siblings of each finding; step 4's tally lists those siblings apart from the review's counts.
- **`/orc-review`** — `skills/orc-review/SKILL.md`: the **Standards** paragraph notes `standards/errors.md`; the quality and test-coverage lanes always get it, the UI lane when the UI shows a failure from a server or upstream call; the quality lane's ownership line adds failure maps; every lane brief carries a line telling the lane to treat a finding as a sample and report every instance of its kind.
- **Reviewer agents** — `agents/quality-reviewer.md` (the failure-map checks under **Error handling**, and `errors.md` in **Orient first**), `agents/test-coverage-reviewer.md` (a test per failure mode, untested modes reported together), and `agents/ui-reviewer.md` (each failure kind reaches the screen with its own message). Copy all three.
- **Install check** — `skills/update-orc/references/check-install.mjs`: a piece passed with `--declined` is compared like any other file when it is installed, so a modified copy no longer passes; every file under a pack skill's directory that the kit doesn't ship (outside `references/`, with no `pack:` marker) is listed as stale. Unmarked files in `agents/` are still the repo's own lanes and are never flagged.
- **Docs** — `README.md` (**The standards**), `INSTALL.md` (the layout tree), and this repo's `CLAUDE.md`. Kit docs only.

**Update steps.** Copy the files. An install that passed the 2.1.0 install check may now list stale files in a pack skill's directory; remove them, as `UPDATE.md` Phase 2 says for files the kit dropped. Review profiles need no change: the review template stays at 5. A project with known upstream quirks (for example, an SSO gateway that answers an expired session with a 200 login page) should record them in a doc in the repo, which `/orc` reads when it plans that area, and can name it in an **Extra focus** block for the quality and test-coverage lanes.

**Breaking changes.** None.

**Files to read.** `skills/orc/references/standards/errors.md`, `skills/orc/SKILL.md` (step 2, step 3, **Fixing review findings**, and step 4), `skills/orc-review/SKILL.md` (**Standards**, step 2's lanes, step 3's brief), the three reviewer agents above, and `skills/update-orc/references/check-install.mjs`.

---

## [2.1.0] - 2026-11-13

**Summary.** Installs, updates, and `/orc-review setup` now bring the whole pack into a repo and prove it. Recent installs came out partial: agents kept a repo's older reviewer because it looked "richer", skipped `/do` and `/tiedown` because a personal skill of the same name existed in `~/.claude/`, installed the `fallow` agent without the fallow CLI, and let the repo's formatter rewrite pack files. The rule is now one split: a repo's `.claude/` holds the whole pack, identical to the release, plus what's unique to the project (its review profile, the profile's references, repo lanes, and `CLAUDE.md` facts). A file at a pack name is always the pack's; its project-specific rules move into the profile or `CLAUDE.md`. A new script, `check-install.mjs`, compares an install with the kit file by file, and every install, update, and setup ends by running it until it passes. For the review-suite fix this builds on, read the [2.0.1 release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.0.1).

**Changed areas.**

- **Install check (new)** — `skills/update-orc/references/check-install.mjs`. `node check-install.mjs <kitDir> <installRoot> [--allow <path>]... [--declined <path>]...` lists missing files, different files, repo-owned files at a pack name, stale pack files, and personal skills in `~/.claude/skills/` that shadow the project's (Claude Code runs a personal skill instead of a project skill of the same name). It exits 1 on any gap. Copy the new file; `INSTALL.md`'s mapping table now includes `skills/update-orc/references/`.
- **Setup installs the whole pack** — `skills/orc-review/SKILL.md`, **Pack files first** and step 10: setup runs the install check on the repo's `.claude/`, and when anything is missing it installs every pack skill and agent (not only the review lanes), replaces a repo file at a pack name, vets and installs the fallow CLI, and adds formatter ignores, then reruns the check until it passes. It no longer writes `Subset: review`; provenance gets `Scope: project` and an optional `Declined:` line. Copy the file over the installed one.
- **Install and update rules** — `INSTALL.md` Phases 1, 3, 4, 4.6 (new), 5, and 6, and `UPDATE.md` Phases 1, 2, and 4: project scope is the default for the whole pack; a file without a `pack:` marker at a pack name (for example a hand-made `do` or a repo's own `security-reviewer`) is backed up (git history, or `~/.claude/orc-pack-backups/<repo>/<date>/` for an untracked file) and replaced, its project facts moved to the profile, a repo lane, or `CLAUDE.md`; a repo's competing workflow under other names stays until the user agrees to retire it, but never blocks the install; nothing is pruned unless the user declines it by name; a personal skill of the same name is never a conflict; the repo's formatters are set to ignore pack paths. Kit docs only; nothing to copy.
- **Updater** — `skills/update-orc/SKILL.md` and `agents/orc-updater.md`: a `Subset: review` install is completed to the whole pack; an unmarked file at a pack name is replaced, with its project facts listed for the user; formatter ignores are added; and both the updater and `/update-orc` run the install check, which must pass. The report quotes the check's summary and any shadowing personal skills. Copy both files over the installed ones.
- **Docs** — `README.md` (the two install paths and the hand-install notes) and this repo's `CLAUDE.md`. Kit docs only.

**Update steps.** Run `/update-orc`, then `/orc-review setup` in a new session in each repo with a committed profile: it installs the rest of the pack where only the review suite was there, replaces any old same-name files, installs fallow, and adds formatter ignores. Commit what it writes. If the check reports **Shadowed for you**, your `~/.claude/skills/` holds an older or hand-made copy of a pack skill; run `/update-orc` from a folder with no project install to refresh `~/.claude/`, or remove the personal copy.

**Breaking changes.** An update or setup now replaces an unmarked file at a pack name instead of keeping it, including a personal `do` or `tiedown` in `~/.claude/skills/` when updating a global install. The old file is backed up and its path is in the report.

**Files to read.** `INSTALL.md` (Phases 1, 3, 4, 4.6, and 5), `UPDATE.md`, `skills/orc-review/SKILL.md` (**Setup**, **Pack files first**), `skills/update-orc/SKILL.md`, `agents/orc-updater.md`, and `skills/update-orc/references/check-install.mjs`.

---

## [2.0.1] - 2026-11-13

**Summary.** Fixes a bug where a project's code review worked only for the person who set it up ([#60](https://github.com/rogadev/orc-pack/issues/60)). `/orc-review setup` used to write only the project's profile and repo lanes, while the review workflow, the standards, and the reviewer agents those files hand off to could stay in one person's global or plugin install. Setup now copies that review suite into the project's own `.claude/`, so it is committed with the profile, and a profile built from the new review template (5) stops with a list of what's missing rather than running a partial review. `/update-orc` updates the project's copy when one exists. This patch also makes `/orc` run its wide code searches on Haiku: Claude Code's built-in Explore agent started running on the session's model, so `/orc` now pins Explore to Haiku when it dispatches it. For the 2.0.0 rebuild of `/orc`, read the [2.0.0 release notes](https://github.com/rogadev/orc-pack/releases/tag/v2.0.0).

**Changed areas.**

- **Setup installs the review suite** — `skills/orc-review/SKILL.md`, the new **Pack files first** paragraph in **Setup** and step 10: before writing anything, setup checks the target repo's `.claude/` (never `~/.claude/` or a plugin) for `skills/orc-review/` with its `references/`, every file of `skills/orc/references/`, the agents `quality-reviewer`, `security-reviewer`, `architecture-reviewer`, `ui-reviewer`, `test-coverage-reviewer`, `comment-reviewer`, `fallow`, `usages`, `verifier`, `lint`, `typecheck`, `test`, and `setup-auditor`, plus `skills/update-orc/`, `orc-updater`, and `dependency-vetter`. It copies the missing ones from the kit at its own version, writes `.claude/orc-pack.provenance.md` with `Scope: project` and `Subset: review`, and lists every copied file in its report for the user to commit. Copy the file over the installed one.
- **Profile guard (review template 5)** — `skills/orc-review/references/profile-template.md`: the opening hand-off paragraph first checks that the repo's `.claude/` holds `orc-review`, orc's standards, and every generic lane, and stops when any is missing. `skills/orc-review/references/template-changes.md` records it as item 5.1. Copy both files; existing profiles are offered the change by `/orc-review setup`.
- **Updating a project's copy** — `skills/update-orc/SKILL.md`, `agents/orc-updater.md`, and `UPDATE.md`: a project install is found from `skills/orc/SKILL.md` or `skills/orc-review/SKILL.md`, and is updated in preference to a global install, with the report naming which copy it updated. A `Subset: review` install converges on the review suite only, and its `skills/orc/references/` count as pack-owned. Copy the files over the installed ones.
- **Install docs** — `INSTALL.md` Phase 1 and `README.md`: a repo with a committed review profile needs the review suite at project scope even when the rest of the pack is global. Kit docs only; nothing to copy.
- **`/orc` searches** — `skills/orc/SKILL.md`: the opening paragraph tells `/orc` to dispatch Explore with `model: "haiku"`. Copy the file over the installed one. If the target repo defines its own `Explore` agent in `.claude/agents/`, leave it alone: the dispatch's `model` overrides it only for `/orc`'s searches.

**Update steps.** Copy the changed files. Then, in a repo that has a committed `.claude/skills/deep-review/SKILL.md` profile, run `/orc-review setup` in a new session: it installs any missing review-suite files at project scope and offers template item 5.1. Commit the profile and the installed pack files together. A global install stays as it is; it keeps working for projects with no committed profile.

**Breaking changes.** A profile refreshed to review template 5 refuses to run where the review suite isn't in the repo's own `.claude/`, including on a machine with only a global or plugin install. Run `/orc-review setup` once in that repo and commit what it installs. Profiles not yet refreshed behave as before.

**Files to read.** `skills/orc-review/SKILL.md` (**Setup**), `skills/orc-review/references/profile-template.md`, `skills/orc-review/references/template-changes.md`, `skills/update-orc/SKILL.md`, `agents/orc-updater.md`, `UPDATE.md`, and `skills/orc/SKILL.md`.

---

## [2.0.0] - 2026-11-12

**Summary.** `/orc` is rebuilt as a single-session workflow, and one skill now does what `/orc`, `/orc-loop`, and `/orc-rush` did. It works one issue, a list, a range, the next N from the board, or a plain-text request, one issue at a time in your session: plan, pin the behavior in tests, build, screenshot UI changes, update the docs, and commit each issue, then push and close the issues when you say so. It dispatches no builder or reviewer agents. You review afterward with `/orc-review` in a fresh session, and `/orc warnings and nits` fixes what that review found. `/do` is the same skill under another name.

**Why: it's cheaper and faster per issue, at the same quality.** For a week the new workflow (trialled as `/do`) replaced the old subagent-driven one. Measured per closed issue, with every follow-up review and review fix-up included, in the three projects that used both:

| Per issue                        | Before (1.x `/orc`, `/orc-loop`, `/orc-rush`) | 2.0.0 `/orc` plus `/orc-review` | Change     |
| -------------------------------- | --------------------------------------------- | ------------------------------- | ---------- |
| Cost                             | $35.63                                        | $27.33                          | 23% lower  |
| Uncached tokens                  | 2.23M                                         | 1.36M                           | 39% fewer  |
| All tokens, cache reads included | 62.6M                                         | 55.9M                           | 11% fewer  |
| Active time                      | 68 minutes                                    | 43 minutes                      | 37% faster |
| Build time alone                 | 63 minutes                                    | 18 minutes                      | 71% faster |

The issues were the same size on both sides (about 1,690 changed lines on average), and the first deep review of each run found about as much: 0.14 Blockers and 7.0 Warnings per review before, 0.12 and 5.6 after. The trial's one clear gap, commits that failed the repo's own format check or tests, is closed in this release: with no commit gate, `/orc` now runs the format check, type check, and covering tests before every commit. Costs use the pack's model prices; active time leaves out time spent waiting for you.

This release also carries the work queued for 1.22.1, which was never released: `/tiedown`, the end-of-session check; a blind audit at the end of `/orc-review setup`; severity dots in review reports; and `/deep-review dev` reviewing dev's unreleased work.

**Changed areas.**

- **`skills/orc/SKILL.md`** (rewritten): the new workflow. Steps: learn the repo (its `CLAUDE.md`, `AGENTS.md`, `.claude/rules/`, manifest, and commit hooks); resolve the list (issues, ranges, `next N`, or a text request worked through a scratchpad brief, `orc-brief.md`); plan, with one go-ahead for a list; build each issue (tests first, UI screenshots at 390 and 1440 pixels in light and dark, docs, one commit per issue); run the ready check and report; push, comment, and close at the owner's word. It refuses to run on Opus 5, ends every report with one bold done line, runs the update check (its line sits just above that closing line), and shows a paceline progress bar when the tools are available. It is now user-invoked only (`disable-model-invocation: true`): phrases like "pick up the next issue" no longer start it. Refresh.
- **`skills/do/SKILL.md`** (new): `/do`, which reads and follows `../orc/SKILL.md` with the same arguments. Add it.
- **Removed skills:** `skills/orc-loop/`, `skills/orc-loop-iter/`, `skills/orc-rush/` (with `references/briefs.md`), and `skills/orc-rush-iter/`. Batching is `/orc 350-360` or `/orc next 10`. Delete them.
- **Removed agents:** `implementer`, `ui-implementer`, `api-implementer`, `data-implementer`, `design-reviewer`, `scope-reviewer`, `next-issue-finder`, `docs-writer`, and `impact`. Nothing dispatches them. Delete them.
- **Removed references:** `skills/orc/references/builder-contract.md`, `design-brief.md`, `work-contract.md`, and `your-call.md`. Delete them. The standards (`standards/`), playbooks (`frameworks/`, `platforms/`), and `update-check.md` stay. Only `/orc-review`'s lanes read the standards and playbooks now. Their opening lines no longer mention builders. Refresh.
- **Removed features:** efficiency mode, the walk-away run and its `FINISHED` and `NOT FINISHED` status lines, `contract first`, `in a worktree` and the checkout lock (`.git/orc/checkout.lock`), work contracts, design briefs, per-task review panels and fix rounds, the round-three move to Fable 5.1, **Your call** cards, and the `.git/orc-loop/` and `.git/orc-rush/` run folders. Old run folders in `.git/` are inert. Delete them or leave them.
- **`skills/orc-review/SKILL.md`**:
  - Detects the stack's playbooks itself and names every standard and playbook by its full path.
  - **Findings travel as files** now stands on its own instead of pointing at orc's step 5.
  - `auto` mode stays, as a block any calling skill or script can read.
  - Carried from 1.22.1:
    - **Setup** gains step 9, **Blind audit**, which dispatches the new `setup-auditor` once after step 8 passes. Facts it finds are fixed after a re-check; judgement calls are listed for the user. **Report** is now step 10.
    - An argument that names the integration branch, such as `/deep-review dev`, reviews that branch's unreleased work.
    - Every finding carries a severity dot (🔴 Blocker, 🟡 Warning, 🔵 Nit), and the verdict is followed by a dot count line.
    - The repo-lane contract summary matches `lane-template.md`.
  - Refresh. The review template stays at 4, so project profiles and repo lanes need no change.
- **`agents/setup-auditor.md`** (new, from 1.22.1): the blind-audit agent, Opus 5.5 at medium effort, read-only except the one report file a dispatch names. Add it.
- **`skills/tiedown/SKILL.md`** (new, from 1.22.1): the end-of-session check. It finds every open question and loose end, or replies "We're done.", thinks each item through with a subagent sized to it, and presents one decided list to approve in a single reply. Read-only and optional. Add it, or skip it if the user declines.
- **`skills/shipcheck/SKILL.md`**: fixes a red CI run, or writes the reproducing test and fix for a regression, in the main session instead of dispatching a builder. Refresh.
- **`skills/retro/SKILL.md`** and **`skills/retro/references/usage.mjs`** (reworked): `/retro` measures cost, tokens, and active minutes per closed issue for `/orc` runs and the reviews and fix runs after them. Each session gets a role (build, review, fix, or setup). The script takes `--closed <file>`, the output of `gh issue list --state closed --json number,stateReason`, and `usage.md` opens with a **Per issue** section. It still reads pre-2.0.0 sessions. Refresh both.
- **Agents with wording fixes:** `verifier` (no contract or `scope-reviewer` rule; sizes no longer mention orc's tasks), `test-coverage-reviewer` (cleanup dispatches no longer name orc), and `usages` (dispatched by `orc-review` and `retro`). Refresh.
- **`skills/update-orc/SKILL.md`**, **`skills/newissue/SKILL.md`**, **`skills/tiedown/SKILL.md`**, **`skills/orc/references/update-check.md`**: references to the removed skills, `your-call.md`, and the checkout lock are gone. Refresh.
- **`README.md`**, **`INSTALL.md`**, **`UPDATE.md`**, **`CLAUDE.md`**, **`.claude-plugin/plugin.json`**, **`.claude-plugin/marketplace.json`**: describe the new skill set. Kit docs only.
- **`.github/workflows/pack-integrity.yml`**: check 2 reads the 2.0.0 skills and agent names, and check 4 verifies the standards and playbooks `skills/orc-review/SKILL.md` names, plus `update-check.md`. Kit CI only.

**Update steps.**

1. **Delete what's gone.** Remove `.claude/skills/orc-loop/`, `.claude/skills/orc-loop-iter/`, `.claude/skills/orc-rush/`, and `.claude/skills/orc-rush-iter/`. Remove the nine agents listed above from `.claude/agents/`, and the four references from `.claude/skills/orc/references/`. These files carry `pack:` markers (the references sit in the pack's skill directory), so they are pack-owned. If one has recorded local edits in `.claude/orc-pack.provenance.md`, keep a copy in the update report before deleting it, and say so. Record each removal in provenance.
2. **Add `/do`.** Copy `skills/do/SKILL.md` to `.claude/skills/do/SKILL.md`. If the project already has a `.claude/skills/do/` with no `pack: orc-pack@` marker, it is the project's own skill: a same-name conflict. Never overwrite it. Route it through conflict handling and tell the user that `/do` will keep running their skill until they remove or rename it.
3. **Add `/tiedown` and `setup-auditor`** as for any new pack file, handling a same-name `tiedown` the same way.
4. **Refresh everything else** from the kit, and set every `pack:` marker to `2.0.0`.
5. **Check the project's own docs.** If its `CLAUDE.md`, `AGENTS.md`, or `.claude/rules/` tell agents to run `/orc-loop`, `/orc-rush`, or `efficiency mode`, list those lines in the report for the user. Never edit the project's docs.

A project's `deep-review` profile needs no change, and `/orc-review setup` is not needed for this release. Plugin users get the release through `/plugin update orc-pack@orc-pack`.

**Breaking changes.**

- `/orc-loop` and `/orc-rush` no longer exist. Use `/orc <issues>`, `/orc <first>-<last>`, or `/orc next N`.
- `/orc` no longer runs unattended and no longer reviews its own work. It waits for one go-ahead on a multi-issue plan, asks before pushing unless the request said to push, and leaves review to `/orc-review`. Plan for a review session after each batch.
- `/orc` is user-invoked only. A model can no longer start it from a phrase like "work the board".
- `/orc efficiency mode`, `/orc contract first`, and `/orc in a worktree` are now plain text requests: `/orc` reads them as work to do, not as options.
- Nine agents and four reference files are removed. Anything in a project that dispatches `implementer`, `ui-implementer`, `api-implementer`, `data-implementer`, `design-reviewer`, `scope-reviewer`, `next-issue-finder`, `docs-writer`, or `impact` by name stops resolving.
- `/retro` reports cost and time per closed issue instead of per dispatch. Retros from earlier versions aren't directly comparable.

**Files to read.** `skills/orc/SKILL.md`, `skills/do/SKILL.md`, `UPDATE.md`, the **Standards** paragraph and **Setup** section of `skills/orc-review/SKILL.md`, `skills/retro/SKILL.md`, `skills/tiedown/SKILL.md`, and `agents/setup-auditor.md`.

## [1.22.0] - 2026-11-04

**Summary.** A project's `/deep-review` profile now knows which version of the review template it was built for, so the pack can tell a project when its profile or repo lanes would benefit from a refresh, and stop telling it once the user has decided. The **review template** (`profile-template.md` and the repo-lane contract in `lane-template.md`, together) gets its own number, separate from the pack version, which moves only when a change would make an existing profile or lane read differently or miss something. Template 1 is every profile from before 1.20.0, template 2 is 1.20.0's shape, template 3 is 1.21.0's, and template 4, new in this release, has repo lanes write their findings to a report file (below). A new file, `skills/orc-review/references/template-changes.md`, holds the current number and, per version, the items an existing profile or lane needs, each with an id. Profiles record `template:` (the version they were built or refreshed to) and `template-reviewed:` (the latest version the user decided on). When the current template is newer than both, `/deep-review` ends its report with one line naming what changed. `/orc-review setup` refreshes the profile by walking those items, applies the ones the user accepts, and records the rest under a new **Declined template changes** section so they are never offered again. `/orc-review setup skip` keeps the profile as it is and silences the reminder until the template changes again. `/update-orc` and `UPDATE.md` use the same comparison, so a pack update that doesn't touch the template no longer suggests a refresh.

This release also cuts what reviews cost, which retros of `/orc-loop` batches in two projects showed is where most of a run's tokens go. **Findings now travel as files:** every review lane writes its findings to a file named on a `Report:` line and replies with one line of counts; the `verifier` reads those files and writes its own report, with each kept finding's location, problem, and fix; and a fix-round builder fixes from the verifier's file. The orchestrator no longer copies findings into the verifier's brief, then again into the builder's, and no longer carries every lane's full reply in a context each later turn re-reads. A fix round can't start without a verifier report, so a coordinator can no longer skip verification and fix from its own reading. `/orc-loop` stops reviewing work twice: a batch started after a fully reviewed batch reviews only the commits since then as carried work, instead of everything not yet on the release branch, and carried comments that a `/deep-review` comment lane already read are not read again. Its triage takes at most 10 Nits, from the last round only. Smaller fixes: `/orc-review quick` calls in a skipped specialist once when a kept lane finds a confirmed Blocker in its area, and each lane's plan line shows how many findings it raised and the verifier kept; `/retro`'s usage script no longer counts each dispatch, tool call, and compaction twice; a batch archives the previous batch's files before it starts and saves its final report; the batch push runs the ready check on the exact commit it pushes; the wait heartbeat is one timer per wait, and a shell timer inside a loop never; a loop records a failed local app start or sign-in once, so later UI reviews go straight to static review; an undirected `/orc` on a board with one open issue or none skips the scout; and `/newissue` writes a size band on every issue.

**Changed areas.**

- **`skills/orc-review/references/template-changes.md`** (new): the current review template number (4), how a profile with no `template:` line maps from its `based-on` version (before 1.20.0 is 1, 1.20.x is 2, 1.21.x is 3), and the items for templates 2, 3, and 4. Item 4.1: a repo lane gets the `Write` tool for the brief's `Report` file only, writes its findings there, and replies with one line. Setup's refresh used to carry these as hard-coded hints; they now live here. Add.
- **`skills/orc-review/references/profile-template.md`**: frontmatter gains `template:` and `template-reviewed:`; a closing **Declined template changes** section, written only by setup and ignored by the review. Refresh.
- **`skills/orc-review/SKILL.md`**:
  - **The project profile:** the **Template check** replaces the old `Profile predates orc-review@<version>` line. It reads both numbers (inferred when absent) and, outside `auto` mode, ends the report with one line only when the current template is newer than both.
  - **Setup, step 1:** a refresh collects every item after the profile's `template` number, leaves out declined ids, lets the user choose, applies the chosen ones, and records the declined ones with the reason. The pre-1.20 labelled-row and section-move hints now come from items 2.1 to 2.6.
  - **Setup, step 7:** writing the profile sets both numbers to the current one. **Step 9** reports the items applied, declined, and skipped by id.
  - **Setup skip** (new section, and `[setup [skip]]` in `argument-hint`): sets `template-reviewed` to the current number, adding an inferred `template` line when missing, and changes nothing else.
  - Refresh.
- **`skills/update-orc/SKILL.md`** (step 7, **Next**): suggests `/orc-review setup` or `/orc-review setup skip` only when the profile's numbers are both below the kit's current review template number. Refresh.
- **`UPDATE.md`** (the `deep-review` rule): the same comparison against the target kit's `template-changes.md`; a pack version change alone is never a reason to suggest a refresh. Kit docs only.
- **`.github/workflows/pack-integrity.yml`**: check 5 fails when the current review template number has no matching `## Template <n>` section, and a pull-request step warns when `profile-template.md` or `lane-template.md` changes without `template-changes.md`. Kit CI only.
- **`README.md`**, **`INSTALL.md`**, **`CLAUDE.md`**: describe the review template number and list the new file; `CLAUDE.md` adds the maintainer rule for when to bump it. Kit docs only.
- **Findings as files** (#51, #53, #49):
  - **`agents/{quality,architecture,ui,security,test-coverage,comment,scope,design}-reviewer.md`**: Write and Edit now also cover the one file a dispatch names on a `Report:` line. With one, the lane writes its report there and replies with one line (counts of Blockers, Warnings, Nits, and Cleanup candidates, and the path; `ui-reviewer` adds whether its visual pass ran). With none, it replies with the report as before. Refresh.
  - **`agents/verifier.md`**: reads findings from `Findings:` files as well as from the brief, verifies a finding two lanes raised once, and each entry gains **Lane**, **File**, and, for kept findings, **Problem** and **Fix**. The summary gains **Kept** and **By lane** lines. With `Report:`, it writes there and replies with those two lines plus one line per Needs context and Out of scope finding. Refresh.
  - **`skills/orc/references/builder-contract.md`** (**Fix rounds**): a builder given the verifier's report fixes every finding marked Confirmed or Overstated, at its adjusted severity, and skips the rest and every Cleanup candidate. Refresh.
  - **`skills/orc/SKILL.md`** (step 5): new **Findings travel as files** paragraph; the verifier gets `Findings:` and `Report:`; every panel with a Blocker or Warning gets the verifier, efficiency mode included; a fix round's only input is a verifier report; the `Lanes:` commit line carries raised and kept counts per lane, with an example, and a bare "fixed" is wrong. The design review writes to a file the builder revises from. Refresh.
  - **`skills/orc-review/SKILL.md`**: lanes get `Report: $D/findings/<lane>.md`; the verifier writes `$D/verified.md`; a lane that replies with findings (a repo lane on template 3 or older) is passed on inline; each plan line shows raised and kept counts (#49); a `quick` review escalates once to a skipped lane that owns a kept Blocker's file (#48). Setup's lane check accepts the Report file. Refresh.
  - **`skills/orc-review/references/lane-template.md`**: the repo lane contract for template 4. Refresh.
  - **`skills/orc-loop/SKILL.md`**, **`skills/orc-rush/SKILL.md`**, **`skills/orc-rush/references/briefs.md`**: batch rounds, rechecks, sweeps, the fallow pass, and the comment cleanup use the same flow. A round's report indexes the verifier's file (`reviews/round-<k>/verified.md`, `reviews/fallow/verified.md`, `reviews/comments/verified.md`) instead of copying every finding, and fix runs read those files. A round's verified file always holds every finding the round leaves open: a recheck's verifier copies the entries still `OPEN` from the previous round's file, an empty fix copies the file whole, and a carried `/deep-review`'s verified file is appended to round 1's. Rounds skip the verifier on Nits only, as `/orc` does. Refresh.
- **`skills/orc-loop/SKILL.md`**, more:
  - **No second review of a reviewed batch** (#56): a state file's `reviewedThrough`, set at **Finish** when every round returned a verdict and the push took in no other session's commits, becomes the next batch's `reviewBase`. The carried review, the integration review, fallow's carried base, and the batch map use `reviewBase` instead of `releaseBase`. Step 6 leaves carried files out when the carried `/deep-review` ran its comment lane. New state fields: `reviewBase`, `reviewedThrough`, `uiRender`.
  - **Archive and final report** (#57): a new batch moves a finished batch's state file, `runs/`, `reviews/`, `triage/`, `final-report.md`, and `ci.log` to `<git-dir>/orc-loop/archive/<batchId>/`; `reset` archives the same way. **Finish** saves `final-report.md`.
  - **Triage Nits** (#43): at most 10, from the last round's kept Nits only; never an earlier round's or a commit's `Nits left:` line.
  - **Push check** (#54): **Push the batch** runs the ready check on `HEAD` whether or not it rebased.
  - **Render failure** (#55): the first UI review that can't start the app or sign in sets `uiRender`; every later run gets note 4, `(the app can't be rendered locally: <reason>)`, and `ui-reviewer` skips the visual pass without retrying. The final report lists it under **Needs you**.
  - Refresh.
- **Heartbeat** (#44, #52): `skills/orc/SKILL.md` (**Waiting on subagents**) starts one timer per wait, leaves it alone on a completion notice while agents still run, stops it by task id, and never uses a shell timer inside a loop; `skills/orc-loop/SKILL.md`, `skills/orc-rush/SKILL.md`, `skills/orc-loop-iter/SKILL.md`, and `skills/orc-rush-iter/SKILL.md` state the loop's `ScheduleWakeup` heartbeat, once per wait. Refresh.
- **Scout** (#45): `skills/orc/SKILL.md` (**Survey**) counts the open issues first and skips `next-issue-finder` with one or none; a run that leaves work open for evidence starts its comment `Waiting on data:`, and `agents/next-issue-finder.md` sets such an issue aside. Refresh.
- **`skills/retro/references/usage.mjs`** (#50): drops `api-request-blob` lines and repeated tool calls and results, counts one compaction per boundary, and flags a session whose dispatches outnumber its subagent transcripts. Figures from earlier retros on recent transcripts overstate dispatches, subagent tokens, tool errors, wakeups, and compactions. **`skills/retro/SKILL.md`** reads `archive/<batchId>/` and saved `/orc-review` reports. Refresh.
- **`skills/newissue/SKILL.md`** (#46): sizes each idea Small, Medium, Large, or Huge, lets the band decide one issue, several, or an epic, writes `**Size band:** <band> (<scope>)` after the summary of every non-epic issue, and copies it onto the project's existing size labels or field. **`skills/orc/references/your-call.md`** now files Medium and larger work through the `newissue` skill instead of restating its rules, so a large finding is split the same way a hand-filed one is. Refresh.
- **`agents/ui-reviewer.md`**, **`skills/orc-loop-iter/SKILL.md`**: the render-failure note above. Refresh.
- **`README.md`**, **`CLAUDE.md`**: the newissue entry and the repo lane contract. Kit docs only.
- **Condensed, no behavior change**: the passages this release adds to `skills/orc/SKILL.md`, `skills/orc-loop/SKILL.md`, `skills/orc-review/SKILL.md`, `skills/orc-rush/SKILL.md`, and `agents/next-issue-finder.md` are shortened where they restated a rule another step or file already gives. The **Output** line of `skills/orc-review/references/lane-template.md` now also names the `Not read:` files in the one-line reply, as its **Report** section already did. Refresh.
- **Every skill and agent file**: the `pack:` marker moves to `orc-pack@1.22.0`. Refresh.

**Update steps.** Add `skills/orc-review/references/template-changes.md` and refresh the files above. Never edit the project's `.claude/skills/deep-review/SKILL.md` or its repo lanes during the update: they are repo-owned. For a project with a profile, read its `template` and `template-reviewed` numbers (inferred from `based-on` when absent) and compare them with the kit's current review template number. Only when the current number is greater than both, tell the user which template versions are newer, and that `/orc-review setup` refreshes the profile (they choose which changes to apply) or `/orc-review setup skip` keeps it and stops the reminder. A profile written by 1.21.0's setup is at template 3, so the review suggests one refresh, for item 4.1; its repo lanes keep working without it, at the old cost. Nothing else needs migrating: an in-flight `/orc-loop` batch started on an older pack finishes on its old files, and its next batch starts without `reviewedThrough`, so it reviews its carried work in full once.

**Breaking changes.** None. A profile with no `template:` line runs unchanged; its number is inferred from `based-on`, and the first refresh or skip writes the line. A project-owned agent copied from a pre-1.22.0 reviewer, without the `Report:` rule, still replies with its findings, which orc passes to the verifier inline.

**Files to read.** `skills/orc/SKILL.md` (step 5, **Waiting on subagents**, **Survey**), `agents/verifier.md`, `skills/orc/references/builder-contract.md` (**Fix rounds**), `skills/orc-loop/SKILL.md` (**Step 1**, **Step 3**, **Step 6**, **Step 7**), `skills/orc-review/references/lane-template.md`, `skills/orc-review/references/template-changes.md`, `skills/orc-review/SKILL.md` (**The project profile**, **Setup** step 1, step 7, step 9, and **Setup skip**), `skills/orc-review/references/profile-template.md`, and `skills/update-orc/SKILL.md` (step 7).

## [1.21.0] - 2026-10-29

**Summary.** Fixes from the first real `/orc-review` runs on 1.20.0 in three projects. A range review (`/orc-review a..b`, and every `#PR` review) now installs dependencies inside its worktree, so the gate can run there, and it never links `node_modules` from another checkout, which in one project let the package manager downgrade the main checkout's install. It also removes the worktree safely on Windows, where long `node_modules` paths can make `git worktree remove` fail. Every brief gains `Tree:` and `Base:` lines, so lanes read the range's code rather than the main checkout and can tell new code from old. Exclude pathspecs move to git's long form, because the short `':!<path>'` form fails on a path starting with `_` and emptied the diff into a false "Nothing to review". Lanes cite line numbers in the file, never in `diff.patch`; read the whole diff and name any file they skipped; and call a finding introduced only on a line the diff adds. `Project:` and `Ownership:` arrive as files, and `Ownership:` now names the generic lanes' owners too, so the `verifier` merges duplicates toward them. The gate is fairer: a flaky test, a failure the change can't have caused, and a check that couldn't run are listed for attention instead of counting as a Blocker, and a failure that will repeat is no longer retried. `fallow` gets a brief it can follow, and its findings are mapped to severities by the review. The verifier reads a sibling repo's files as of its integration branch, an Extra focus rule can fix a severity (`Blocker:` or `Warning:`), the plan lists every repo lane with the condition it was judged on, and a profile can set a **Default mode**. Setup reports the surface changes a pre-1.20 profile's labelled rows cause, keeps `(none yet)` globs for framework conventions, lists the known-gap and non-issue pairs it compared, estimates a typical review's lane count, and asks for a new session after editing any agent.

**New: a passive update check.** `/orc`, `/orc-loop`, `/orc-rush`, and `/orc-review` now check the pack's latest GitHub release at most once a day, and when it's newer than the install, their report ends with one line naming it and the command to update: `/update-orc` for a copied install, `/plugin update orc-pack@orc-pack` or auto-update for a plugin. The check never updates anything, never asks, and stays silent when it can't reach GitHub. The README also corrects its plugin update note: Claude Code leaves auto-update off for third-party marketplaces, so a plugin user has to turn it on in `/plugin` under **Marketplaces**.

**Correction to 1.20.0.** Its notes said a 1.19 profile "runs unchanged". That was wrong for one case: in 1.19 a labelled row such as `Logic (client)` over `src/components/**` classified those files as Logic, and in 1.20.0 a labelled row only attaches lanes, so component logic could silently stop reaching `quality-reviewer` and `test-coverage-reviewer`. 1.21.0 fixes it twice: a risk-map row never hides Logic (a file whose hunks change behavior is also Logic, whatever rows match it), and setup's refresh names every path whose surface changed.

**Changed areas.**

- **`skills/orc/references/update-check.md`** (new): the update check. It reads the running skill's `pack:` marker, takes the source repo from provenance (default `rogadev/orc-pack`), fetches the latest release tag with `gh api` or `curl`, caches it for 24 hours in `$(git rev-parse --git-common-dir)/orc-pack/update-check`, and gives the report line for a copied or a plugin install. Add.
- **`skills/orc/SKILL.md`** (**Standards** and **9. Report**): lists `update-check.md`, and runs it before the report; a newer release is the last **Heads-up** line. Refresh.
- **`skills/orc-loop/SKILL.md`** (**Step 7**), **`skills/orc-rush/SKILL.md`** (**Report**), and **`skills/orc-review/SKILL.md`** (step 5, skipped in `auto` mode): run the check once for their own report. **`skills/orc-loop-iter/SKILL.md`** and **`skills/orc-rush-iter/SKILL.md`**: the per-issue runs skip it, so a batch reports it once. Refresh.
- **`skills/orc-review/SKILL.md`**:
  - **The project profile:** an Extra focus bullet starting `Blocker:` or `Warning:` fixes that rule's severity.
  - **Step 1:** a range's worktree gets a frozen install (the profile's `install` check, else the lockfile's), never a link to another install; the end commit's date and the merge base are noted; excludes use `':(exclude)<path>'` and `':(exclude,glob)<path>'`; a failed `git diff` stops the review.
  - **Step 2:** a row never hides Logic; the plan lists every repo lane, quoting the condition judged and `skipped (no row matched)` when its rows miss; `always` holds once a row matches; the profile's **Default mode** applies when the arguments name no mode; the gate runs in the tree, and failing tests are rerun alone (flaky ones and failures outside the change that no failing file's imports explain go under **Needs your attention**).
  - **Step 3:** `$D/project-<lane>.md` and `$D/ownership.md` (with fixed one-line owners for the generic lanes) are written before dispatch; the brief adds `Tree:`, `Base:`, the range's end date in `Goal:`, and lines on reading the whole diff (`Not read:`), introduced versus pre-existing code, and file line numbers; `fallow` gets its own brief; only a transient infrastructure failure is retried, and an environment failure is fixed once or reported as `did not run`.
  - **Step 4:** `fallow` findings on renamed or moved code are dropped and the rest mapped (circular dependency Warning, otherwise Nit); the verifier gets the tree, `$D/ownership.md`, the profile's fixed severities, and sibling-repo files copied to `$D/sibling/` from `origin/<integration>`.
  - **Step 5:** flaky, outside-the-change, and did-not-run checks aren't Blockers; the worktree is removed, pruned, and confirmed gone, with a `node` `rmSync` fallback on Windows.
  - **Setup:** step 1's refresh reports surface changes from labelled rows and offers unlabelled rows to keep them; step 2 detects the `install` check; step 7 keeps `(none yet)` framework-convention globs and records the gap and non-issue pairs it compared; step 9 reports those, estimates the lane count on the last five merged commits (suggesting a **Default mode** above eight lanes), and requires a new session after any agent file edit, frontmatter included.
  - Refresh.
- **`skills/orc-review/references/lane-template.md`**: the input list adds `Tree` and `Base`, and `Project` and `Ownership` are files; lanes cite file line numbers, call only added lines introduced, name unread files under `Not read:`, honour a fixed severity, and keep the profile's Platform constraints and Architecture out of the lane body (retrofit step 2 deletes them). Refresh.
- **`skills/orc-review/references/profile-template.md`**: **Stack** gains an optional **Default mode**; **Checks** gains an `install` row (`worktree`); the risk map allows `(none yet)` globs and states that a row never hides Logic; **Repo lanes** defines `always`; the **Extra focus** example shows a `Blocker:` rule. Refresh.
- **`agents/usages.md`**: excludes use the long pathspec form. Refresh.
- **`agents/lint.md`**, **`agents/typecheck.md`**, **`agents/test.md`**: a check that couldn't run reports `Status: ERROR` with the raw error, distinct from FAIL. Refresh.
- **`skills/orc/SKILL.md`** (**Model selection**, **Effort by role**, **Efficiency mode**, and the design-first and builder-dispatch steps): orc no longer moves `ui-implementer` to Fable 5.1 for a structural UI task's brief and first build. Those dispatches now use the agent's frontmatter model (Opus 5.5), with the brief at `high` effort like every other builder. Fable 5.1 is used only for round three of a fix loop. In one project those Fable dispatches were about 10% of all usage, and orc's UI work extends an existing design system, which is the fixed-spec case Opus 5.5 wins. `docs/model-tiers.md` has the reasoning. Refresh.
- **Every skill and agent file**: the `pack:` marker moves to `orc-pack@1.21.0`. Refresh.

**Update steps.** Add `skills/orc/references/update-check.md` and refresh the files above. Never edit the project's `.claude/skills/deep-review/SKILL.md` or its repo lanes during the update: they are repo-owned. Tell the user that running `/orc-review setup` refreshes the profile and its lanes: it adds the `install` check, reports any surface change from labelled rows, and rewrites the lanes' brief and report sections. Some projects patched 1.20.0's gaps in their own profile (a **Local workarounds** or **Workflow notes** section) or in their lanes (`Tree:` and `Base:` paragraphs, line-number rules). That refresh should remove each patch this release covers and keep any it doesn't. Start a new session after the refresh before the first `/deep-review`.

**Breaking changes.** None. A 1.20 profile runs unchanged. A repo lane written to the 1.20 contract that expects `Project:` and `Ownership:` inline reads them from the named files instead, because every brief value was already allowed to be a path. Structural UI tasks run on Opus 5.5 instead of Fable 5.1. That's a cost change, not a workflow change: nothing in a project needs migrating.

**Files to read.** `skills/orc-review/SKILL.md` (steps 1 to 5 and **Setup**), `skills/orc-review/references/lane-template.md`, `skills/orc-review/references/profile-template.md`, `skills/orc/SKILL.md` (**Model selection** and **9. Report**), and `skills/orc/references/update-check.md`.

## [1.20.0] - 2026-10-29

**Summary.** `/orc-review setup` now builds what real projects needed when three of them converted their hand-written review suites into profiles, and the review honours what those profiles had to write as prose. The model is stated up front: the pack's generic lanes are the base, and a project's own specialists (**repo lanes**) add depth only where that base is thin. A new contract, `skills/orc-review/references/lane-template.md`, says what a repo lane receives (the same brief as every lane), returns (findings in its reply, never a report file), and may touch (nothing; with `memory: project`, only its memory folder). The profile template gains **Checks** (a table with path conditions, `remind` rows, and a **Never run** list), **Platform constraints**, **Repo lanes** (each lane's **Owns**, **Runs when**, and **Standards**), labelled risk-map rows such as `Server (API contract)` that attach repo lanes without reclassifying files, a defined **Extra focus** format with `Paths:` and `Reference:` lines, **After verification** (for example an advisor that rewrites verified findings), and **Report destination** (a gitignored folder and an optional ledger command). The review takes a pull request as a target (`/orc-review #123`), passes lane ownership and reference files to the lanes and the `verifier`, and merges a duplicate finding toward the lane that owns it. Setup inventories a whole suite (agents, references, scripts, saved reports), shows which pack lane covers each old lane and how deeply by reading the agent files, keeps the specialists the pack can't replace with the user's confirmation for every drop, rewrites kept lanes to the contract, writes version and tooling overrides for the playbooks, and checks every path, symbol, known gap, and sibling-repo fact against the code before it finishes. It may now write the review files beyond the profile, from a plan the user approves. Also: the SvelteKit playbook gains a SvelteKit 3 section; the ten read-only agents with `memory: project` say their Write and Edit tools are for their memory folder only; and installing or updating the pack now tells you to run `/orc-review setup` when the project has no profile (this was written as 1.19.2, which never shipped).

**Changed areas.**

- **`skills/orc-review/SKILL.md`**: **The project profile** adds the precedence of the new sections, defines repo lanes and the **Extra focus** heading format (older bold lead-ins still read), and has the report suggest a refresh when a profile predates a section it would use. Step 1 adds the `#<n>` / `pr <n>` target (fetched as `refs/remotes/origin/pr/<n>` and reviewed from its merge base in a worktree; its body joins `intent.md`). Step 1's `intent.md` now keeps full commit messages, bodies included. Step 2 lets a labelled row, or one whose surface isn't one of the nine, attach its **Extra lanes** without classifying files (so a broad glob added for a specialist no longer sends generic lanes after code they don't apply to), adds repo lanes by row and **Runs when** (an older profile's bracketed conditions still read), lists skipped repo lanes in the plan, and runs the gate from **Checks**. Step 3's brief gains `Reference:` and `Ownership:` lines, and `Project:` carries **Platform constraints** to the security, quality, architecture, and repo lanes; repo lanes get the usages map. Step 4 gives the `verifier` ownership and references, merges duplicates toward the owner, and runs **After verification**. Step 5 saves the report to **Report destination** and runs its record command. **Setup** is rewritten (nine steps; see the summary). Refresh.
- **`skills/orc-review/references/profile-template.md`**: the new sections above, and `#PR` in `argument-hint`. Refresh.
- **`skills/orc-review/references/lane-template.md`** (new): the repo-lane contract (the brief, what `intent.md` holds, findings in the reply, read-only, no reading the profile's non-issues), the agent file shape, and how to retrofit an older suite's lane by rewriting it rather than prepending an adapter. Copy it in.
- **`skills/orc/references/frameworks/sveltekit.md`**: a **SvelteKit 3** section (config in `vite.config.ts`, `#lib` subpath imports, `src/env.ts` with `$app/env/private`, `$app/env`, and the renamed APIs), hedged to the installed version's docs; the "pages calling `+server.ts`" slop rule yields to a documented reason. Refresh.
- **`agents/architecture-reviewer.md`**, **`comment-reviewer.md`**, **`design-reviewer.md`**, **`next-issue-finder.md`**, **`quality-reviewer.md`**, **`scope-reviewer.md`**, **`security-reviewer.md`**, **`test-coverage-reviewer.md`**, **`ui-reviewer.md`**, **`verifier.md`**: one paragraph limiting the Write and Edit tools that `memory: project` adds to the agent's memory folder. Refresh.
- **`skills/update-orc/SKILL.md`**, step 7: the report gains a **Next** heading that suggests `/orc-review setup` when the install has `orc-review` and the profile is missing, hand-written, or outdated. Refresh.
- **`UPDATE.md`** (Phase 4, step 5) and **`INSTALL.md`** (Phase 6): the update and install reports make the same check. `INSTALL.md` also lists `lane-template.md`. Kit docs only.
- **`README.md`** and **`CLAUDE.md`**: describe repo lanes, the PR target, and the new profile sections. Kit docs only.
- **Every skill and agent file**: the `pack:` marker moves to `orc-pack@1.20.0`. Refresh.

**Update steps.** Refresh the files above and copy in `skills/orc-review/references/lane-template.md`. Never edit the project's `.claude/skills/deep-review/SKILL.md` or its repo lanes during the update: they are repo-owned. Because the profile template changed, tell the user that `/orc-review setup` refreshes an existing profile into the new sections (it moves bracketed run conditions, check commands, and workflow additions where they now belong, and keeps every entry), and that a profile left as it is keeps working.

**Breaking changes.** None. A 1.19 profile runs unchanged: labelled or non-standard surfaces, bracketed conditions, and bold Extra focus lead-ins are all read as before or better.

**Files to read.** `skills/orc-review/SKILL.md` (**The project profile**, steps 1 to 5, and **Setup**), `skills/orc-review/references/profile-template.md`, `skills/orc-review/references/lane-template.md`, and `skills/orc/references/frameworks/sveltekit.md` (**SvelteKit 3**).

## [1.19.1] - 2026-10-29

**Summary.** Two changes. First, the issue pickers read GitHub's native blocked-by links, which `/newissue` sets since 1.19.0. The `next-issue-finder` scout and the queue builders in `/orc-rush` and `/orc-loop` fetch every open issue's open-blocker count in one GraphQL call, so they no longer pick or queue an issue whose blocker is still open just because its body doesn't say so, and the scout ranks an issue that blocks others higher. They still read `Blocked by #NNN` in issue bodies, because not every repo sets the native link. Second, review panels search the change's surroundings once instead of once per lane. Measured across about 5,300 past dispatches, nearly every tool call a reviewer or the `verifier` makes is a search or a read of code it doesn't change, and the lanes on one panel search the same callers, importers, and tests. A new Haiku runner, `usages`, now maps them with `git grep` before the panel: the names the diff adds, changes, or removes, where each is used outside the diff, the tests that touch them, and removed names still referenced. The five lanes that look past the diff (`quality-reviewer`, `architecture-reviewer`, `security-reviewer`, `test-coverage-reviewer`, `ui-reviewer`) and the `verifier` get the map's path, marked as a starting point, not a boundary. It runs only when a panel has two or more of those lanes, in `/orc`'s step 5 and its fix rounds (so in every `/orc-loop` and `/orc-rush` run too), `/orc-loop`'s round 1, `/orc-rush`'s sweeps, and `/orc-review` (so every `/deep-review` profile). `/retro` now reports each agent type's tool mix, so a retro shows whether the map cut the lanes' searching.

**Also new since 1.18.1.** 1.19.0 shipped earlier the same day, so if you're coming from 1.18.1 or older, this update brings its changes too:

- **`/orc-review`**: a read-only deep review of a branch, a range, or uncommitted work, which runs only the reviewer lanes the change's risk surfaces call for. `/orc-review setup` writes a per-project profile to `.claude/skills/deep-review/SKILL.md`, which becomes that repo's own `/deep-review`.
- **`/orc-rush`**: a speed-first loop that builds the board one issue at a time with a fast review, pushes each issue, and runs deeper sweeps every few issues.
- **`/retro`**: a read-only retrospective on past runs that measures where the tokens went and what to improve.
- **`/newissue`**: sets GitHub's native sub-issue and blocked-by links, the links this release's issue pickers read.

The full details and update steps are in the [1.19.0 release notes](https://github.com/rogadev/orc-pack/releases/tag/v1.19.0), the `1.19.0` section of `CHANGELOG.md`. An updater applies that section's steps as well as this one's, each once.

**Changed areas.**

- **`agents/next-issue-finder.md`**: **Gather** adds a `gh api graphql` call that lists open issues with `issueDependenciesSummary { blockedBy blocking }` above 0 (`blockedBy` counts open blockers only) and is skipped if the field errors, for example on an older GitHub Enterprise. A new **Screen out blocked candidates** section never picks an issue with an open blocker, native or `Blocked by #NNN` in its body. Signal 1 of **Pick** treats a `blocking` count as direct evidence. Refresh.
- **`agents/usages.md`** (new): the Haiku runner that writes the usages map. Inputs: the diff, the changed-file list, an output path, and optionally a tree and paths to exclude. It returns one line. Copy it in.
- **`skills/orc/SKILL.md`**, step 5: a **Map the usages once, before the panel** paragraph; the five lanes and the `verifier` get the map; a scoped re-review regenerates it when two or more of its lanes re-review, and otherwise gets none. **Model selection** lists `usages` with the Haiku runners. Refresh.
- **`skills/orc-loop-iter/SKILL.md`** and **`skills/orc-rush-iter/SKILL.md`**: state that the map still runs under their reduced lane lists (in a rush run, only when `security-reviewer` joins `quality-reviewer`). Refresh.
- **`skills/orc-loop/SKILL.md`**: the queue brief's step 2 gets the one-call fetch of native blocker counts, feeding its existing "open blocker" drop rule. Step 3 gets a **The usages map** paragraph for round 1's parts (the integration review always gets one; the batch lanes, with one lane, don't; rechecks never do), the line in the integration brief, and the map for the `verifier`. Refresh.
- **`skills/orc-rush/SKILL.md`** and **`skills/orc-rush/references/briefs.md`**: the queue brief's step 2 gets the same blocker fetch, feeding its "open blocker" hold rule. **Sweep** step 1 maps the sweep range's usages, and the **Sweep brief** and the sweep's `verifier` get the map. Refresh.
- **`skills/orc-review/SKILL.md`**: step 2's **The usages map** paragraph (it excludes the profile's **Ignore** paths and lockfiles, and searches the `a..b` worktree), the plan line, step 3 dispatching `usages` with the gate before the lanes, the brief's `Usages:` line, and the map for the `verifier`. Project profiles need no change. Refresh.
- **`skills/retro/SKILL.md`** and **`skills/retro/references/usage.mjs`**: `usage.md` gains a **Tool mix by agent type** table (search, explore, read then edited, edits, other, per dispatch), and the analyst compares reviewer search before and after the map. Refresh.
- **`.github/workflows/pack-integrity.yml`**: treats `usages` as an agent name. Kit CI only.
- **`INSTALL.md`**, **`README.md`**, and **`CLAUDE.md`**: list `usages`. Kit docs only.
- **Every skill and agent file**: the `pack:` marker moves to `orc-pack@1.19.1`. Refresh.

**Update steps.** Copy `agents/usages.md` into `.claude/agents/`, even when other optional agents were pruned, because every review path dispatches it. Refresh the other files above. Nothing else to migrate. The blocker fetch needs GitHub's issue dependencies; on a host without them, the pickers skip the call and read issue bodies as before.

**Breaking changes.** None.

**Files to read.** `agents/usages.md`, `agents/next-issue-finder.md` (**Gather** and **Screen out blocked candidates**), `skills/orc/SKILL.md` (step 5, **Map the usages once, before the panel**), `skills/orc-loop/SKILL.md` (step 3, **The usages map**), `skills/orc-rush/SKILL.md` (**Sweep**), and `skills/orc-review/SKILL.md` (steps 2 and 3).

## [1.19.0] - 2026-10-29

**Summary.** Two changes. First, the pack now ships `/orc-review`, a read-only deep review of a branch, a range, or uncommitted work before a merge. It sorts each changed file by risk surface and runs only the reviewer lanes those surfaces call for, with no cap on the number of lanes: `security-reviewer` only on a trust boundary, only the UI lanes for markup and styles, nothing for docs and comments. It skips the `verifier` when the lanes return only Nits, and it renders UI only for a new or restructured screen. Each project can get a short profile at `.claude/skills/deep-review/SKILL.md`, its own `/deep-review`, that holds only what's specific to that app: the stack, a risk map of real paths, paths to leave out of the diff, the architecture, intentional non-issues, and extra checks. `/orc-review setup` drafts it, refreshes it, or converts a hand-written `deep-review` skill into one. The profile is repo-owned, so a pack update never overwrites it, and improvements to the review workflow reach every project without copying anything. Second, two new user-invoked skills: `/orc-rush`, a speed-first loop that builds the board one issue at a time with a fast review and defers the deeper review to its sweeps and `/orc-review`, and `/retro`, a read-only retrospective on past runs that measures where the tokens went and what to improve. Third, `/newissue` now sets GitHub's native issue relationships as well as the text links. When it files an epic, it attaches each child to the epic as a **sub-issue**, so the epic shows a progress bar and is done when every sub-issue is closed. When one issue must land before another, it sets a native **blocked-by** link as well as writing `Blocked by #NNN` in the body. Before this, the skill wrote only text links (`Part of #NNN`, a checklist in the epic, `Blocked by #NNN`), which the board doesn't track. It never marks an epic blocked by its own children: the sub-issue link already says that, and the duplicate adds noise to every child.

**Changed areas.**

- **`skills/orc-review/SKILL.md`** (new): the review workflow (map, choose lanes by surface, dispatch, verify, report), the project profile rules, the `quick`, `full`, and `auto` arguments, and **Setup**. Its `auto` block matches the one `/orc-loop` reads from `/deep-review`. Copy it in.
- **`skills/orc-review/references/profile-template.md`** (new): the profile `/orc-review setup` fills in. Pack-owned like the other reference directories: it carries no `pack:` marker. Copy it in.
- **`skills/orc-rush/SKILL.md`** and **`skills/orc-rush/references/briefs.md`** (new): the speed-first loop. It ranks the board into a queue, claims each issue with an `in progress` label and a claim comment, builds it with `/orc` and a **fast review** (quality with the changed lines' comments, scope, and security on a trust boundary; a Warning still open after two fix rounds is filed), pushes and closes it, and every three to five issues runs a sweep (architecture, quality, UI when the issues touched it, and security when it applies), triages, fixes, and records a promotion point. Test coverage, comments, and dead code are left to `/orc-review` before promotion. It retries a failure once, then parks the work under `.git/orc-rush/parked/` and files a blocker issue; three blockers in a row halt it. A paceline usage gate pauses it for a session reset. It started as a personal `/orc-pack` skill; a repo with a run in progress under that name keeps its state in `.git/orc-pack/`, which `/orc-rush` doesn't read, so finish or reset that run before switching. Copy it in.
- **`skills/orc-rush-iter/SKILL.md`** (new, hidden from the `/` menu): the `/orc` run `/orc-rush` makes for every issue build, sweep fix, and triage fix. It invokes `orc` unchanged and overrides only its scope (one issue, discoveries filed), its review (the fast review), and, when the loop pushes at sweeps, its landing. The overrides live in a skill loaded on every run so they hold when a long session is summarized mid-run. Install it whenever `skills/orc-rush/` is installed; `orc-rush` also follows sections of `skills/orc-loop/SKILL.md`, so keep `orc-loop` with it.
- **`skills/retro/SKILL.md`** and **`skills/retro/references/usage.mjs`** (new): the retrospective. The script needs Node; it reads `~/.claude/projects/<repo slug>*/` transcripts and writes a usage summary and timelines to the scratchpad. Reports go to `.git/orc-retro/`. Copy it in.
- **`INSTALL.md`** and **`UPDATE.md`**: map the new skill and its `references/` directory, treat `skills/orc-review/references/` as pack-owned, say that a repo's own `.claude/skills/deep-review/` is not a competing system and is never refreshed, and list `orc-review`, `orc-rush`, and `retro` as optional but kept by default. Reference directories of every pack skill are pack-owned.
- **`.github/workflows/pack-integrity.yml`**: checks the agents `skills/orc-review/SKILL.md`, `skills/orc-rush/SKILL.md`, `skills/orc-rush-iter/SKILL.md`, and `skills/retro/SKILL.md` name. Kit CI only.
- **`skills/newissue/SKILL.md`**:
  - **Step 3, Dependencies:** a blocked-by relationship now also sets the native link.
  - **Step 4, the epic bullet:** each child is attached as a sub-issue, never as a blocker of the epic.
  - **Step 7, check 9:** asks for native links too.
  - **Step 8:** after `gh issue create`, sets the links with `gh api` (`POST .../issues/<epic>/sub_issues` with `sub_issue_id`, and `POST .../issues/<later>/dependencies/blocked_by` with `issue_id`, both the other issue's numeric `id`, not its number), then reads them back, because both calls answer with the issue being edited rather than the link. The `Part of #NNN` and `Blocked by #NNN` text stays in issue bodies, because tools that read issue text (such as `/orc`) rely on it.

  Refresh.

- **Every skill and agent file**: the `pack:` marker moves to `orc-pack@1.19.0`. Refresh.

**Update steps.** Copy `skills/orc-review/`, `skills/orc-rush/`, and `skills/retro/`, each with its `SKILL.md` and `references/`, and `skills/orc-rush-iter/SKILL.md` into `.claude/skills/`. Install `orc-rush` and `orc-rush-iter` together, and only when `orc-loop` is installed. Never create or overwrite `.claude/skills/deep-review/SKILL.md`: when the repo has one, tell the user that `/orc-review setup` can convert it into a profile and keeps its project-specific parts, and that `/deep-review` keeps working unchanged until they do. Refresh `skills/newissue/SKILL.md`. Nothing else to migrate. The native links need a `gh` that can call the issue sub-issue and dependency REST endpoints; a repository without them keeps working through the text links.

**Breaking changes.** None. A hand-written `/deep-review` keeps working; `/orc-review` defers to it until it is converted.

**Files to read.** `skills/orc-review/SKILL.md`, `skills/orc-review/references/profile-template.md`, `skills/orc-rush/SKILL.md`, `skills/orc-rush-iter/SKILL.md`, `skills/retro/SKILL.md`, `INSTALL.md` (Phases 2 to 5), `UPDATE.md` (Phase 2), and `skills/newissue/SKILL.md` (steps 3, 4, 7, and 8).

## [1.18.1] - 2026-10-24

**Summary.** `/shipcheck` now runs its smoke checks in Playwright by default, with Claude in Chrome as the fallback. Chrome couldn't test the 390px pass: desktop Chrome stops resizing near 500px, and the extension's key presses reach the page rather than Chrome, so it can't open DevTools device mode. Playwright sets exact viewports, emulates a phone at 390px, switches `prefers-color-scheme` per pass, and runs in a clean profile, so a flow that signs in (a public demo, for example) no longer replaces the user's own session. The skill ships a runner template, `skills/shipcheck/references/smoke-runner.mjs`, that loads Playwright from the target repo's `node_modules`, so nothing is installed.

**Changed areas.**

- **`skills/shipcheck/SKILL.md`** — step 4 is now **Smoke checks** with two subsections. **Playwright (default)** copies the runner to the scratchpad, fills its `FLOWS` from the checklist, runs it against the URL proven live in step 3, and requires a look at sampled screenshots so a green check on a blank page counts as a failure. **Claude in Chrome (fallback, or a flow that needs the user's session)** keeps the old width and theme rules, notes that the extension can't open DevTools device mode, and says to skip or move to Playwright any flow that would sign in to the user's real profile. The always-a-finding list and the safety rules now sit above both subsections. Step 6 re-checks a regression in a fresh Playwright context or a fresh tab. The frontmatter `description` names both runners. Refresh.
- **`skills/shipcheck/references/smoke-runner.mjs`** (new) — the runner template: four passes (390px with the iPhone 13 profile and 1440px, each in light and dark), console errors, page errors, and 4xx/5xx responses on the site's origin, horizontal scroll, broken images, a screenshot per flow, `results.json`, and a non-zero exit when any flow fails. Usage: `node smoke-runner.mjs <repoRoot> <baseUrl> <outDir> [themeStorageKey]`. Copy it in.
- **`INSTALL.md`** and **`UPDATE.md`** — the file map copies `skills/shipcheck/references/` as a whole directory, and files under it are pack-owned like `skills/orc/references/`. Kit docs only.
- **`README.md`** — the shipcheck summary names Playwright as the default. Kit docs only.

**Update steps.** Refresh `skills/shipcheck/SKILL.md` and copy `skills/shipcheck/references/smoke-runner.mjs` to `.claude/skills/shipcheck/references/` (skip both when the install pruned shipcheck). Nothing else to migrate. A repo without Playwright keeps the Chrome behavior.

**Breaking changes.** None. Shipcheck reports now say which runner ran the smoke checks.

**Files to read.** `skills/shipcheck/SKILL.md` (step 4), `skills/shipcheck/references/smoke-runner.mjs`.

## [1.18.0] - 2026-10-20

**Summary.** `/orc` now sets `effort` on individual dispatches, applying the idea behind Anthropic's `opusplan` (Opus plans, Sonnet executes) through effort instead of a model switch. The pack's own evidence says Opus 5.5 at low effort outscores Sonnet 5.5 at medium for about the same cost, so the builders stay on Opus 5.5 and orc spends reasoning where the plan is made: design briefs, the design review, and fix round two run at `high`, and the build of a trivial task runs at `low`. Claude Code v2.1.292 added a per-dispatch `effort` parameter, which the pack previously documented as impossible. Efficiency mode also changes: it moves two jobs to Sonnet 5.5 instead of three, the scout and a first fix round with no Blocker, and the build of a trivial task stays on Opus 5.5 at `low` effort, which costs about half of Sonnet 5.5 at `high`. The fix-round move now runs at `high` effort (Sonnet 5.5 is weak at the Opus-calibrated `medium` its frontmatter would give it), and orc consults an Opus advisor on its own calls when an advisor tool is available in the session (the user turns one on with `/advisor opus` before the run), which closes the mode's documented gap. Haiku 5.5 was reviewed and earns no new lanes. `/orc` also sends independent read-only subagents out together so they run at the same time, which shortens a run without changing its token cost; builders still run one at a time. `/orc` and `/orc-loop` stop keeping the token ledger and drop the report's **Cost** line (#36): nobody read the ledger, it added bookkeeping to every dispatch, and its figures could mislead, because it overstated reviewers' share of plan-limit usage and could miscount an agent resumed for a fix round. In its place, each task commit records its review lanes on one `Lanes:` line. A docs-only or comments-only change now counts as trivial, however many files it touches, and gets one `comment-reviewer` lane, which now reviews Markdown documentation prose as well as comments (#34). Finally, `/orc` and `/orc-loop` hand back far fewer items (#37): a run now decides every choice that is not reserved for the user, toss-ups included, acts on it, and reports the choice and how to reverse it under **Heads-up**. **Your call** holds only reserved calls, and **Needs you** only work that cannot proceed without a person. This is a minor release because it changes how every `/orc` run spends tokens and what its report hands back.

**Changed areas.**

- **`skills/orc/SKILL.md`, effort by role** — **Model selection** drops "a dispatch can't change `effort`" and gains an **Effort by role** subsection (`high` for a builder in `brief` mode, the `design-reviewer`, and fix round two; `low` for a trivial build; frontmatter for everything else; never below frontmatter for `security-reviewer`, `verifier`, or `data-implementer`; no `effort` on Fable dispatches). **Efficiency mode** moves two dispatches to Sonnet 5.5 instead of three: `next-issue-finder` at its frontmatter `low`, and a first fix round with no Blocker and no security finding at `effort: high`. It no longer moves the build of a trivial task, which stays on Opus 5.5 at `low` because that costs less than Sonnet 5.5 at `high`. It tells orc to consult an advisor before the contract and before the final report, but only when an advisor tool is available in the session; otherwise it skips the step and never asks the user to run a command mid-run. **Preflight** treats an `opusplan` session as a Sonnet 5.5 session, names two moved jobs instead of three in the efficiency-mode question, and recommends `/advisor opus` there. **Model selection** gives the cost evidence as its reason for keeping agents off Sonnet 5.5 outside efficiency mode. Step 5 and the fix loop point at the new rule, and fix round two runs at `high` whenever round one left a Blocker or Warning open. Refresh.
- **`skills/orc/SKILL.md`, parallel dispatch** — a new **Parallel dispatch** section: independent read-only dispatches go out in one message, nothing reads the working tree while a builder writes it, a whole set finishes before orc acts on it, and an agent that reports an infrastructure failure (a port in use, a locked file, a suite that didn't start) after running alongside others is retried once on its own. Step 1 dispatches `next-issue-finder` in the background and orients while it runs. Step 5 sends the review panel and each scoped re-review in one message. **Cleanup runs** dispatch `test-coverage-reviewer`'s cleanup pass with the audit reviewers. Step 7 runs `lint`, `typecheck`, and `test` together instead of in sequence. Refresh.
- **`skills/orc/SKILL.md`, docs-only sizing (#34)** — step 4's **Trivial** size now also covers a docs-only or comments-only change, however many files it touches, and that outranks the four-file rule under **Structural**. Step 5's trivial lanes send comments, JSDoc, or Markdown documentation, in any mix, to `comment-reviewer`, and step 5 drops its own sentence that sized a docs-only or comments-only diff as trivial, so the size comes from step 4 alone. `agents/comment-reviewer.md` now reviews documentation prose too: its description and opening line name Markdown documentation, and a new **Markdown documentation in the diff** scope reads each changed Markdown file in full and applies the cold-read test and the truth check to the changed prose (conversation residue, claims that no longer match the code or config, broken internal links or paths, stale version or file references), with no JSDoc rules and the repo's own docs style first. Refresh both.
- **Token ledger removed (#36)** — `skills/orc/SKILL.md` loses its **Token ledger** section, and its **9. Report** loses the **Cost** line; the other report headings keep their order and wording. `skills/orc-loop/SKILL.md` loses its own **Token ledger** section, the "write its ledger lines" step after each review round, triage, the fallow pass, and the comment cleanup, and the round's tokens in the final report's **Review** blocks and the review tokens in **Totals**. The state file drops the `tokens` field from `reviews[]`, `fallow`, `triage`, and `comments`; a state file written by an older version may still carry `tokens`; the loop ignores it. Neither skill writes or reads `$(git rev-parse --git-common-dir)/orc/token-ledger.tsv` any more. An existing ledger file stays where it is, inside `.git` and never committed; delete it if you don't want it. Refresh both skills.
- **`skills/orc/SKILL.md`, `Lanes:` commit line (#35)** — step 5's **Commit** adds one `Lanes:` line to every task commit body, whether or not it has a `Nits left:` line: each review lane that ran, the findings it raised, the findings the verifier confirmed, and the fix rounds. It is the per-lane record a standalone `/orc` run keeps now that the ledger is gone, and the source for the review-lane evidence table in `docs/model-tiers.md`. Refresh.
- **Decide instead of handing back (#37)** — `skills/orc/references/your-call.md`: **Settle it first** decides every choice that is not a reserved call and reports it under **Heads-up** with how to reverse it; **The toss-up test** now marks the choices worth a second look, which the run still decides; a new **Reserved calls** section is the only route to **Your call** and adds "an action that cannot be undone without losing data"; a new **The last check** asks "if the user answered 'you decide', what would you do?" before any item goes under **Needs you** or is treated as reserved; the steps each skill routes to **Needs you** itself are named per skill (a rebase conflict in `/orc`, a deploy step or a red CI run in `/orc-loop`). The card's shape is unchanged. `skills/orc/SKILL.md`: step 5's "Needs context" result is acted on with the best evidence and reported under **Heads-up** as `Unverified: <what>, check: <the one step>`, filed only when later work depends on it; the opening paragraph ("Toss-ups are yours too") says to decide toss-ups and report them under **Heads-up**; **Discoveries**' Medium-or-larger choice is now decided, written into the issue, and reported under **Heads-up**; **Discoveries** and **Outcomes** add the data-loss reserved call; **9. Report**'s **Needs you** lists only access the run lacks, a credential, a change to a shared environment, or a rebase conflict, and **Your call** holds reserved calls only. `skills/orc-loop/SKILL.md`: **Step 4: Triage** gathers each run's `Unverified:` lines and leaves out the choices a run already decided under **Heads-up**; it still gets a second opinion on every toss-up, reads each `TOSS_UP`'s new `RESERVED:` line to make a reserved call a card, and decides every other toss-up and lists it under the final report's **Heads-up**; the **Triage brief** narrows `NEEDS_YOU`, keeps `TOSS_UP` for every call on the reserved list and every choice that passes the toss-up test, and applies `your-call.md`'s last check only before `NEEDS_YOU`, never to a call on the reserved list; the final report's **Needs you** and **Your call** match orc's. `skills/update-orc/SKILL.md`: its report's **Your call**, its only handback section, narrows to work blocked on a person and reserved calls, and other choices are decided and reported under **Updated**. Refresh all four.
- **`skills/orc-loop/SKILL.md`, other** — every review round retries an agent's infrastructure failure on its own, as orc's **Parallel dispatch** says, and the integration review's `quality-reviewer` runs on `sonnet` at `high` effort in efficiency mode. Covered by the refresh above.
- **`CLAUDE.md`**, **`README.md`**, and **`docs/model-tiers.md`** — document the effort rule, the Haiku 5.5 decision, and the evidence; describe which agents run side by side and where the rule lives; say that only calls reserved for the user reach the user while the run decides and reports every other call; describe efficiency mode's two moves, why the trivial build stays on Opus 5.5, and the optional `/advisor opus`. `CLAUDE.md` points maintainers at the `Lanes:` lines in commit bodies and `/orc-loop`'s saved reports, not the token ledger, to check the model tiers. `docs/model-tiers.md` gains a **Review lanes on small standard tasks** section (#35), an evidence table for whether a small standard task needs every review lane, with an interim decision of no rule change; that issue changes no shipped behavior beyond the `Lanes:` line above. Kit docs only; nothing to copy.
- **`.claude-plugin/plugin.json`** and **every skill and agent file** — version and `pack:` marker moved to `orc-pack@1.18.0`. Agent frontmatter is otherwise unchanged, except `comment-reviewer`'s `description` (above).

**Update steps.** Refresh `skills/orc/SKILL.md`, `skills/orc/references/your-call.md`, `skills/update-orc/SKILL.md`, `agents/comment-reviewer.md`, and `skills/orc-loop/SKILL.md` (skip the loop when the install pruned `orc-loop`), and move every `pack:` marker to `orc-pack@1.18.0`. Nothing else to migrate. The effort rule needs Claude Code v2.1.292 or later; on an older version the parameter is ignored and each agent's frontmatter effort applies, so the release still works but without the effort split. Optionally delete `.git/orc/token-ledger.tsv` in each repo where orc ran; nothing writes or reads it now.

**Breaking changes.**

- The run report no longer has a **Cost** line, the `/orc-loop` report no longer shows review tokens, and the token ledger is no longer written; anything that read `token-ledger.tsv` stops getting new lines.
- Each task commit body gains a `Lanes:` line; anything that parses orc's commit bodies sees one more line.
- A docs-only or comments-only change to several files now runs as a trivial task: one `comment-reviewer` lane and a `low`-effort build.
- Reports carry fewer handed-back items: a toss-up that is not a reserved call is decided and shown under **Heads-up** with how to reverse it, not as a **Your call** card, and a check the run cannot settle is an `Unverified:` line under **Heads-up**, not a **Needs you** step. A step that spends money is now a reserved call, not a **Needs you** step. `/orc-loop`'s triage agents return a new `RESERVED:` line on each `TOSS_UP`.
- Dispatch effort changes as **Effort by role** says. Efficiency mode moves two jobs instead of three: the build of a trivial task stays on Opus 5.5 at `low`, and the first-fix-round move runs at `high`. A forced subagent model (`CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1`) still overrides every model choice, and effort set by `CLAUDE_CODE_EFFORT_LEVEL` still takes precedence over a dispatch. Otherwise, which agents run, their models, and their inputs are unchanged.

**Files to read.** `skills/orc/SKILL.md` (the opening paragraph ("Toss-ups are yours too"), **Parallel dispatch**, **Model selection**, **Effort by role**, **Efficiency mode**, **Preflight**, step 1, step 4, step 5 and its **Commit**, **Discoveries**, **Cleanup runs**, step 7, 9. Report, **Outcomes**), `skills/orc/references/your-call.md` (all of it), `skills/orc-loop/SKILL.md` (State file, Step 3: Review rounds and its Round 1 with the integration review's lanes, Step 4: Triage, Step 5: Fallow pass, Step 6: Comment cleanup, Step 7: Finish, **Triage brief**, **Second-opinion brief**), `skills/update-orc/SKILL.md` (7. Report), `agents/comment-reviewer.md` (the description, the opening line, and **Scope**).

---

## [1.17.0] - 2026-10-16

**Summary.** Standalone `/orc` now hands back only real decisions, as `/orc-loop` began doing in 1.16.3, and the two share one rulebook. Until now `/orc` turned every Medium or larger discovery, every Warning left after three fix rounds, every finding it could not verify, every messy area outside the run, and every leftover past the run budget into a card under **Your call**, most reading "Issue: none, recommend filing", and it never filed one without the user's consent. It now files that work as issues itself, with the size band in the body and after a duplicate check, and lists them under **Board**. Choices with a clearly better answer, or a cheap way back, it makes and reports under **Heads-up** with how to reverse them. Steps only a person can take go under a new **Needs you** heading. **Your call** holds only cards that pass the toss-up test, or calls reserved for the user (legal, policy, a security boundary, an external API contract, spending money), each with options, a recommendation, the trade-off, and what would flip it. The rules live in a new reference file, `skills/orc/references/your-call.md`, which `/orc` reads itself and `/orc-loop` gives to its triage agents. This is a minor release because it changes what every `/orc` run does to the issue board.

**Changed areas.**

- **`skills/orc/references/your-call.md`** (new) — what a run settles itself (do it, file it, decide it, drop it, or list it under **Needs you**), what is never an item (the integration-to-release pull request, Nits), the three-part toss-up test, the reserved calls, and the card shape. Add.
- **`skills/orc/SKILL.md`** — **Discoveries** files Medium and larger work instead of making cards, and says running `/orc` approves the filings the skill calls for; quality debt outside the run's files is filed one issue per area; a Warning still open after round three, a finding that turns on what orc cannot see, the run budget's remainder, and an approved card's overflow are filed too. **9. Report** adds **Needs you**, adds size bands to **Board**, and limits **Your call** to cards in `your-call.md`'s shape; the old card shape and its "none, recommend filing" form are gone. **Standards** lists `your-call.md` as the one reference orc reads itself. A rebase conflict is reported under **Needs you**. Refresh.
- **`skills/orc-loop/SKILL.md`** — **Step 4: Triage** and the **Triage brief** point to `your-call.md` for the toss-up test and reserved calls instead of carrying their own copy, and **Step 7: Finish** uses its card shape with the second opinion's sentence. No behavior change. Refresh.
- **`.github/workflows/pack-integrity.yml`** — the reference-file check also covers `your-call.md`. Kit CI only.
- **`README.md`**, **`INSTALL.md`**, and **`CLAUDE.md`** — describe the new filing behavior and list the new file. Kit docs only.
- **`.claude-plugin/plugin.json`** and **every skill and agent file** — version and `pack:` marker moved to `orc-pack@1.17.0`.

**Update steps.** Add `skills/orc/references/your-call.md`, refresh `skills/orc/SKILL.md` and `skills/orc-loop/SKILL.md` (skip the loop when the install pruned `orc-loop`), and move every `pack:` marker to `orc-pack@1.17.0`. An install coming from 1.16.2 or earlier also applies `[1.16.3]` and every entry in between, since 1.17.0's `/orc-loop` changes build on its triage step. If the target repo's `CLAUDE.md` or `AGENTS.md` forbids agents from filing issues on their own, tell the user: that rule outranks the skill, so `/orc` would fall back to asking.

**Breaking changes.** `/orc` now files issues without asking. A run can leave several new issues on the board where it used to leave cards in chat; each carries a size band and was checked against open and recently closed issues first. Cards approved from earlier reports (`/orc do the ... card`) still work.

**Files to read.** `skills/orc/references/your-call.md`, `skills/orc/SKILL.md` (**Discoveries**, **9. Report**, **Standards**), `skills/orc-loop/SKILL.md` (**Step 4: Triage**, **Triage brief**).

---

## [1.16.3] - 2026-10-16

**Summary.** `/orc-loop`'s final report no longer hands the user work the loop could do itself. Until now, its **Your call** section collected everything the batch left open: every run's cards, the last round's Nits, deploy notes, blocked issues, things that didn't run as designed, and, in every report, "open the PR from the integration branch to the release branch". A new **Step 4: Triage** runs after the review rounds and settles those items first. It sorts deploy steps and behavior changes without investigation, then sends the rest to an Opus 5.5 triage agent that checks each item against the code and the board and gives it one class: fix it now (a small, clear change, built in one triage fix run), file it as an issue, decide it (when one option is clearly better or cheap to reverse), drop it, leave it to a person (access, money, or a shared environment), or keep it as a real toss-up. An item counts as a toss-up only when the evidence doesn't settle it, a senior engineer could defend either option, and choosing wrong costs real rework or harm, or when the call is one `/orc` reserves for the user. A second Opus 5.5 agent, which never sees the first one's recommendation, checks every toss-up; if both agree and call it clear, the loop decides it instead. The report gains **Handled** (what triage filed, fixed, decided, and dropped), **Heads-up**, and **Needs you** (steps only a person can take, including a red CI run), and **Your call** now holds only toss-up cards, each with options, a recommendation, the second opinion, the trade-off, and what would flip it. The release PR is never listed.

**Changed areas.**

- **`skills/orc-loop/SKILL.md`** — new **Step 4: Triage**, with its **Triage brief** and **Second-opinion brief** at the end of the file. The fallow pass, comment cleanup, and finish steps move to **Step 5**, **Step 6**, and **Step 7**. Review rounds now go to **Triage** instead of **Fallow pass**, and a batch with nothing to review goes to **Triage** instead of **Finish**. The fallow pass and comment cleanup include the triage fix's commits. The state file gains a `triage` record (`items`, `fixCommits`, `fixReports`, `decided`, `dropped`, `tossUps`, `tokens`, `report`) and the `triage` phase; the progress bar gains a `triage` step (stages `investigate` and `fix`) and `progress.triage`; the token ledger gains the `loop-triage` and `loop-second-opinion` roles; saved run reports gain the `triage-fix` name. Triage writes `<git-dir>/orc-loop/triage/items.md` and `triage.md`. **Step 7: Finish** adds the **Handled**, **Heads-up**, and **Needs you** headings, defines the toss-up card, moves a red CI run to **Needs you**, lists Nits only as counts, and drops the "open the PR" next action. A batch that never ran triage (it halted first, or began before this release) lists the runs' items under **Your call** as written. The description mentions triage. Refresh.
- **`skills/orc-loop-iter/SKILL.md`** — names the triage fix among the runs it makes, and treats the triage report like a review report: its items are already confirmed, so the fix runs as an ordinary directed task. Refresh.
- **`README.md`** and **`CLAUDE.md`** — the `/orc-loop` paragraph, the banner, the progress-bar note, and the layout line describe triage. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.16.3`.

**Update steps.** Refresh `skills/orc-loop/SKILL.md` and `skills/orc-loop-iter/SKILL.md` (skip both when the install pruned `orc-loop`), and move every `pack:` marker to `orc-pack@1.16.3`. An install coming from 1.16.1 or earlier also applies `[1.16.2]` and every entry in between. A batch in flight resumes, because the state file names its phase rather than a step number: one still building or reviewing runs triage, and one already in its fallow pass or comment cleanup skips it and reports the runs' items under **Your call** as before.

**Breaking changes.** None for users. Triage files issues the old loop left as suggestions, under the approval `/orc-loop` already carries to file the issues the skill says to file, and it makes a small fix run when it finds clear, small work, so a batch can end with one more commit and a few more issues than before.

**Files to read.** `skills/orc-loop/SKILL.md` (**Step 4: Triage**, **Step 7: Finish**, **Triage brief**, **Second-opinion brief**), `skills/orc-loop-iter/SKILL.md`.

---

## [1.16.2] - 2026-10-10

**Summary.** The comments standard now carries Google's developer documentation guidance in full, not only the Google TypeScript and JavaScript style guides. Before this release it said what gets a JSDoc comment and gave a few form rules, but not how the comment is worded, so builders and the comment review wrote and accepted summaries like "This function will add a bird, e.g. a sparrow." The standard now adds the wording rules from Google's API reference code comments guide (a summary verb chosen by what the function does, "The ..." parameters, "True if ...; false otherwise." booleans, "Default:" values, `@throws` starting "If ...", `@deprecated` naming the replacement, no "e.g."), the documentation best practices' split between doc comments as the contract and implementation comments as the why, and the remaining JSDoc form rules from the style guides. Every builder, `docs-writer`, `comment-reviewer`, `quality-reviewer` on a trivial task, and `/orc-loop`'s comment cleanup read this one file, so all of them pick it up. The repo's own commenting rules still win. This release also stops `/orc-loop` from pushing, and so starting CI, after every issue: its runs commit locally, and the loop pushes the batch once at its end.

**Changed areas.**

- **`skills/orc/references/standards/comments.md`** — the intro names the four Google sources and the repo signals that override them (`CLAUDE.md` or `AGENTS.md`, `eslint-plugin-jsdoc` or `tsdoc.json` config, the repo's tag style). **Two kinds of comment** says doc comments are the contract, go above decorators, and leave the "why" to implementation comments, and bans `/** */` for implementation comments. **JSDoc: how to write one** is restructured into **The summary sentence** (verb by kind: "Gets the", "Checks whether", "Sets the", "Called by", "Creates a"; purpose phrases for types and components; no "This function" and no repeated name), **Tags** (`@param`, `@returns`, `@throws`, `@deprecated`, and `@example` phrasing), and **Form** (no TypeScript types, Markdown, code font, no "e.g.", tag wrapping, line length, other languages). The example's `@throws` now starts "If". **Implementation comments** adds consecutive `//` lines for multi-line comments and allows call-site parameter-name comments. A new **Wording, for every comment** section asks for present tense, active voice, and plain words. Slop item 7 (stale comments) adds: delete what is certainly wrong, and report what is unclear. Refresh. A repo-local edit to this file carries over into the matching new section.
- **`agents/comment-reviewer.md`** — check 5 is now **JSDoc form and wording**: it holds every comment to the standard's **JSDoc: how to write one** and names the rules most often missed. The file is also condensed: checks 2, 4, 5, and 6 point to the standard's sections instead of restating them, with no behavior change. Refresh.
- **`skills/orc-loop/SKILL.md`** — the loop no longer pushes, waits on CI, or starts CI-fix runs per issue. Every push to the integration branch starts the repo's CI and spends its Actions minutes, and a five-issue batch used to push about seven times. Now each run commits locally, the batch review, fallow pass, and comment cleanup read the local commits, and **Step 6: Finish** pushes the batch once (rebasing only the batch's own commits when another session pushed meanwhile, then re-running the ready check), closes the batch's issues, and watches that one CI run, reporting a red run under **Your call** without fixing it. **Step 1** now stops when the integration branch already has unpushed commits, so the final push carries only the batch's work. The state file gains `runBase` (HEAD before each run, used to tell whether a `NOT FINISHED` run left commits behind) and `pushed`. CI-fix runs, their `-ci-<k>` report names, and the `ci` progress stage are gone. A halt leaves the batch's commits unpushed on the local integration branch. Refresh.
- **`skills/orc-loop-iter/SKILL.md`** — new **Commit, don't land** section: a run inside a batch skips orc's **Land it** (no push, no CI lookup, no issue comment or close), and `FINISHED` means committed with a green ready check. Refresh.
- **`skills/orc/SKILL.md`** — **Land it** no longer looks up the pushed commit's CI. A standalone run still pushes once, at its end; the ready check is its gate. Refresh.
- **`README.md`** — the `/orc-loop` paragraph describes the single push at the end of the batch.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.16.2`.

**Update steps.** Refresh `skills/orc/references/standards/comments.md`, `agents/comment-reviewer.md`, `skills/orc/SKILL.md`, `skills/orc-loop/SKILL.md`, and `skills/orc-loop-iter/SKILL.md`, and move every `pack:` marker to `orc-pack@1.16.2`. An install coming from 1.16.0 or earlier also applies `[1.16.1]` and every entry in between. Don't update in the middle of an `/orc-loop` batch: finish it (or `reset` it) first, because a batch started on the old skill has already pushed and closed its earlier issues.

**Breaking changes.** None. Existing comments are not rewritten by the update. A later `/orc` run, review, or comment cleanup applies the new wording only to the files it touches, so expect a one-time rise in comment Nits on older files. `/orc-loop`'s issues now stay open, and its commits unpushed, until the batch finishes.

**Files to read.** `skills/orc/references/standards/comments.md`, `agents/comment-reviewer.md`, `skills/orc-loop/SKILL.md`, `skills/orc-loop-iter/SKILL.md`, and **Land it** in `skills/orc/SKILL.md`.

---

## [1.16.1] - 2026-10-09

**Summary.** `/orc-loop`'s final report now says what the batch did and why, not only each issue's outcome. A loop builds several issues in subagent-driven runs the user never watches, and until now each run's report scrolled past mid-batch and the final report reduced every issue to one outcome line. Each `/orc` run in a batch now adds an **Approach** and a **Review** section to its report, the loop saves every run's report to `.git/orc-loop/runs/`, and **Finish** builds the final report from those files: a summary paragraph, then per issue what it asked, how orc built it and why, what the code showed, and its review findings; then each batch review round with every Blocker and Warning and its outcome; then totals across every review.

**Changed areas.**

- **`skills/orc-loop-iter/SKILL.md`** — a new **Report** section adds two sections to orc's step 9 report for every run in a batch: **Approach** (after **Picked**: what the work asked, what was built and where, each **Make it buildable** decision with its reason, and what the premise check found) and **Review** (after **Landed**: lanes, fix rounds, each confirmed Blocker and Warning with its lane and outcome, and the Nit count). Standalone `/orc` is unchanged. Refresh.
- **`skills/orc-loop/SKILL.md`** — **Step 2** gains **Save the report**: each run's full report goes to `<git-dir>/orc-loop/runs/<name>.md` (`issue-<n>`, `issue-<n>-ci-<k>`, `round-<k>-fix`, `fallow-fix`, `comments-fix`), with its path appended to the owning record. The state file gains `issues[].reason` (the planner's reason for the pick, written in **Step 1**), `issues[].reports`, and `fixReports` on each review round, `fallow`, and `comments`. **Step 6: Finish** now builds the report from the state file and the reports it records, with new **Summary**, **Issues**, and **Totals** sections, a **Review** section that lists every Blocker and Warning with its outcome, and a **Batch** line that says why the issues were picked together. A run with no saved report falls back to the issue's `Work contract` comment and commit bodies. The description mentions the report. Refresh.
- **`README.md`** — the `/orc-loop` section describes the final report. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.16.1`.

**Update steps.** Refresh `skills/orc-loop/SKILL.md` and `skills/orc-loop-iter/SKILL.md` (skip both when the install pruned `orc-loop`), and move every `pack:` marker to `orc-pack@1.16.1`. An install coming from 1.15.0 or earlier also applies `[1.16.0]` and every entry in between, which adds `orc-loop-iter`.

**Breaking changes.** None. A batch already in flight resumes: its state file gains the new report fields as runs save to them, and **Finish** reads the issue's `Work contract` comment and commit bodies for any run that finished before the update.

**Files to read.** `skills/orc-loop/SKILL.md`, `skills/orc-loop-iter/SKILL.md`.

---

## [1.16.0] - 2026-10-09

**Summary.** `/orc-loop` stops paying for the same review twice. Each `/orc` run in a batch now goes through a new internal skill, `orc-loop-iter`, which invokes the `orc` skill unchanged and lightens only its per-task review: it keeps every lane that stops a defect spreading to the next issue, checks comments only on the changed lines, skips `fallow`, and, in a batch of independent issues, leaves standard-task test coverage to one check over the whole batch. After its review rounds, the loop runs one fallow pass over everything the batch changed (dead code it left behind and code it duplicated, including duplicates of code that already existed), fixes what is confirmed, then runs one full comment pass. Standalone `/orc` keeps its review lanes. This release also converts the pack's prose tables to lists, which cuts the tokens every load pays for Prettier's column padding, condenses the two loop skills, and makes `/newissue` describe visuals in text instead of leaving screenshot placeholders.

**Changed areas.**

- **`skills/orc-loop-iter/SKILL.md`, new file** — the `/orc` run `/orc-loop` makes for every build, CI fix, review fix, fallow fix, and comment fix. It is hidden from the `/` menu (`user-invocable: false`) and stops unless its arguments contain `(the caller holds the checkout lock)`. It replaces orc's step 5 reviewer selection for standard and structural tasks: `quality-reviewer`, `scope-reviewer`, `architecture-reviewer`, `ui-reviewer`, and `security-reviewer` run as orc dispatches them; `comment-reviewer` and `fallow` are skipped, with `quality-reviewer` taking the comments on the changed lines; `test-coverage-reviewer` is skipped only on a standard task when the arguments contain `(the batch's issues are independent)`. Trivial tasks keep orc's single lane. Fixes from a loop report never run as orc **Cleanup runs**. Install it whenever `skills/orc-loop/` is installed.
- **`skills/orc-loop/SKILL.md`** — every `/orc` run goes through `orc-loop-iter`, with up to three caller notes in a fixed order; the third, `(the batch's issues are independent)`, goes on an issue's build and its CI fixes when the batch kind is `independent`. Round 1 adds the **batch lanes** (`test-coverage-reviewer` over `planBase..<head>`, kind `batch`) for independent batches. Two new steps follow the review rounds: **Step 4: Fallow pass** dispatches `fallow` with `planBase` as its base and the batch's own files, verifies the findings (dead code, duplication, and circular dependencies are Warnings; complexity hotspots are Nits), and runs one `orc-loop-iter` fix when a Warning is confirmed; **Step 5: Comment cleanup** runs `comment-reviewer` over every file the batch's own commits changed, verifies the findings, and runs one fix when a Blocker or Warning is confirmed. **Finish** is now **Step 6**. The carried review's `fallow` lane now gets `releaseBase` as its base, so it audits the committed carried work instead of an empty working tree. The state file gains `phase` values `fallow` and `comments` and the `fallow` and `comments` records; the progress bar gains `fallow` and `comments` steps (refills re-add them as `fallow-2`, `comments-2`, and so on); the ledger gains the roles `loop-batch`, `loop-fallow`, and `loop-comments`. Its tables are now lists, and the text is condensed. Refresh.
- **`agents/fallow.md`** — the dispatch may name a base commit (`--changed-since <base>`, default `HEAD`) and a file list. With a base, it reports only findings fallow's JSON marks `introduced: true`, says how many inherited ones it left out, and lists every location of a duplication group that touches a file in scope. A dispatch with no base behaves as before. Refresh.
- **`skills/orc/SKILL.md`** — the **Standards** table, the builder routing table, and the review-lane table are now lists with the same entries; "its row" wording now reads "the files whose entry names it". No behavior change. Refresh.
- **`agents/verifier.md`, `agents/test-coverage-reviewer.md`, `skills/shipcheck/SKILL.md`, `skills/orc/references/standards/structure.md`** — their prose tables (verdicts, coverage expectations, secret list commands, layers) are now lists with the same entries. Output-format tables (the ship check's result table, the coverage reviewer's report table, and the design-brief and work-contract templates) stay tables. No behavior change. Refresh.
- **`skills/newissue/SKILL.md`** — a fire-and-forget rule: the issue is complete as filed, with no placeholder, "screenshot here" note, or step left for the user, since `gh` cannot attach images. Visual evidence is described in text (page, viewport and theme, steps, what appears and what should). Refresh.
- **`INSTALL.md`, `README.md`, `CLAUDE.md`, `.github/workflows/pack-integrity.yml`** — list and check the new skill. Kit docs and kit CI only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.16.0`.

**Update steps.** Add `skills/orc-loop-iter/SKILL.md` beside `skills/orc-loop/` when the install has `orc-loop` (skip it when `orc-loop` was pruned). Refresh `skills/orc/SKILL.md`, `skills/orc-loop/SKILL.md`, `skills/newissue/SKILL.md`, `skills/shipcheck/SKILL.md`, `skills/orc/references/standards/structure.md`, `agents/fallow.md`, `agents/verifier.md`, and `agents/test-coverage-reviewer.md`, and move every `pack:` marker to `orc-pack@1.16.0`. A repo-local edit to a converted table carries over as the matching list entry. An install coming from 1.14.0 or earlier also applies `[1.15.0]` and every entry in between.

**Breaking changes.** None. A batch already in flight resumes: its state file gains the `fallow` and `comments` records when it reaches those steps, and issues it built before the update simply had orc's full review.

**Files to read.** `skills/orc-loop-iter/SKILL.md`, `skills/orc-loop/SKILL.md`, `agents/fallow.md`, `skills/orc/SKILL.md`, `skills/newissue/SKILL.md`.

---

## [1.15.0] - 2026-10-07

**Summary.** Two `/orc` sessions can now run in the same checkout without colliding. The first run holds a lock at `<git-dir>/orc/checkout.lock` and works in place; a second session that finds a live lock, or that starts with `/orc in a worktree …`, works in its own git worktree under `.claude/worktrees/` on an `orc/<slug>` branch, and removes it when it ends unless it still holds uncommitted work. Before pushing, either run catches up when the integration branch moved: it rebases only its own unpushed commits, re-runs the ready check, and fast-forward pushes. Orc never resolves a rebase conflict itself: the run pushes its `orc/<slug>` branch and stops `NOT FINISHED` with a card. `/orc-loop` holds the same lock for its whole batch, so its own `/orc` runs stay in place and a second session isolates from it. The token ledger moves to the shared git directory so every worktree writes one file. Orc's progress bar also starts with `investigate` and `plan` cells and ends with separate `ready` and `push` cells, so the bar appears right after orientation instead of after planning.

**Changed areas.**

- **`skills/orc/SKILL.md`, new Sharing a checkout section** — the lock (`$(git rev-parse --git-path orc/checkout.lock)`: a random token, the run name, and the start time; touched at each task commit, at **Ready**, and at **Land it**; stale after 3 hours untouched, then removed and noted under **Heads-up**), isolation (`.claude/worktrees/` added to `$(git rev-parse --git-common-dir)/info/exclude`, then `git worktree add .claude/worktrees/orc-<slug> -b orc/<slug> origin/<integration>` and `EnterWorktree` with `path`), and release at every outcome, in this order: agent memory copied back to the original checkout, `ExitWorktree` with `action: "keep"`, `git worktree remove` only when the worktree holds no uncommitted work (otherwise it is kept and named in the report), and the branch deleted once its commits landed. An invocation ending `(the caller holds the checkout lock)` skips the lock check and never writes or removes the lock, but still touches it at each task commit, at **Ready**, and at **Land it**, and records whether the branch started with unpushed commits for **Land it**. Refresh.
- **`skills/orc/SKILL.md`, Preflight** — a third opt-in, `in a worktree`, beside `efficiency mode` and `contract first`. Refresh.
- **`skills/orc/SKILL.md`, step 1 guards** — the run decides where it works before the guards. The dirty-tree guard also ignores `.claude/worktrees/`; a dirty tree with no live lock still stops the run, as before. In a worktree, `orc/<slug>` is the working branch. Refresh.
- **`skills/orc/SKILL.md`, step 8 Land it** — `git fetch`, catch up if `origin/<integration>` is not an ancestor of `HEAD` (only when every unpushed commit is the run's own), re-run the ready check, push (`git push origin HEAD:<integration>` from a worktree), and catch up at most twice. A rebase conflict aborts, pushes `orc/<slug>`, and stops `NOT FINISHED`. The issue comment names the integration branch. Refresh.
- **`skills/orc/SKILL.md`, Outcomes and What orc does NOT do** — every outcome releases the checkout; the `NOT FINISHED` list adds "another run holds the checkout and this session can't enter a worktree" and "catching up hit a rebase conflict", and narrows the push case to a rejection **Land it** could not catch up from. The catch-up rebase of the run's own unpushed commits is the one rebase allowed; force-push stays banned. Refresh.
- **`skills/orc/SKILL.md`, Token ledger** — the ledger path is now `$(git rev-parse --git-common-dir)/orc/token-ledger.tsv`. Refresh; see **Breaking changes**.
- **`skills/orc/SKILL.md`, Progress bar** — `progress_start` runs right after orientation with `investigate` and `plan` cells; after planning, orc appends one cell per task, then a `ready` cell (`stages` `["check", "fix"]`) and a `land` cell labelled `push` (`stages` `["push", "close"]`). A run with nothing to build appends one cell per real step instead. When tasks are added mid-run, both `ready` and `land` are skipped and re-added. The paceline tools load during **Preflight** or orientation, and the bar is required whenever they are available. Refresh.
- **`skills/orc-loop/SKILL.md`** — new **Checkout lock** section: the loop takes orc's lock in **Step 1** (run name `orc-loop <batchId>`, token stored as `lock` in the state file), refreshes it on every wake-up and before each `gh run watch`, and releases it at **Finish**, on a halt, and on `reset`. A loop that meets another run's live lock at **Step 1** ends `LOOP NOT STARTED`; one found on a later refresh halts the loop. It never isolates itself. Every `/orc` invocation ends with `(the caller holds the checkout lock)`, and each orc run lists the full SHAs it landed. The state file gains `lock`, `setupCommit`, and per-round `fixCommits`, and the integration review and rechecks cover only the batch's own commits, so another session's commits are context, never findings. The dirty-tree check also ignores `.claude/worktrees/`. Its **Token ledger** path is now `$(git rev-parse --git-common-dir)/orc/token-ledger.tsv`, matching orc. Refresh.
- **`README.md`** — new **Run two sessions in one project** subsection; **Progress on your status line** describes the new bar. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.15.0`.

**Update steps.** Refresh `skills/orc/SKILL.md` and `skills/orc-loop/SKILL.md`, and move every `pack:` marker to `orc-pack@1.15.0`. No new or removed files, and nothing to create in the target repo: orc adds `.claude/worktrees/` to `.git/info/exclude` itself the first time it isolates, and never touches `.gitignore` for it. Finish or `/orc-loop reset` any batch already in flight before updating; see **Breaking changes**. A local install that already carried the progress-bar fix for orc-pack issue #25 (rogadev/orc-pack#25) is superseded by the kit's file; replace it. An install coming from 1.13.1 or earlier also applies `[1.14.0]` and every entry in between.

**Breaking changes.**

- **An `/orc-loop` batch in flight from 1.14.0 can't resume.** Its state file has no `lock`, `setupCommit`, or `fixCommits` fields, so the 1.15.0 loop can't hold the checkout lock or scope its integration review to the batch's own commits. Finish the batch on 1.14.0, or run `/orc-loop reset`, before updating.
- **The token ledger moves to the shared git directory.** Its path changes from `git rev-parse --git-path orc/token-ledger.tsv` to `$(git rev-parse --git-common-dir)/orc/token-ledger.tsv`, but in a normal checkout both resolve to the same `.git/orc/token-ledger.tsv`, so existing ledgers carry on. Only a run inside a linked worktree now writes the shared ledger instead of one private to that worktree. Nothing to migrate.

**Files to read.** `skills/orc/SKILL.md` (Preflight, Progress bar, Token ledger, Sharing a checkout, step 1, step 8 Land it, Outcomes, What orc does NOT do) and `skills/orc-loop/SKILL.md` (How the loop runs, State file, Checkout lock, Step 1, Halting).

---

## [1.14.0] - 2026-10-07

**Summary.** The pack now ships `/orc-loop`, an unattended batch loop. It plans about five issues (or an epic's sub-issues), lands each with `/orc` (pushed, CI green, closed), then reviews the batch as a whole for what per-issue reviews miss, fixing and rechecking for up to three rounds and filing what survives. It runs under `/loop`, keeps its state in `<git-dir>/orc-loop/`, and draws its progress on paceline's bar when paceline is installed. On its first run in a repo it asks once whether the agents' notes in `.claude/agent-memory/` go in `.gitignore` or get committed, and applies the answer, instead of stopping on them as a dirty tree. A stop before anything was planned now ends with `LOOP NOT STARTED` and a short explanation rather than an empty report. Orc's own dirty-tree guard also ignores `.claude/agent-memory/`, so notes its agents wrote in an earlier run no longer stop the next one.

**Changed areas.**

- **`skills/orc-loop/SKILL.md`** — new skill, user-invoked only (`disable-model-invocation: true`). It dispatches agents the pack already ships (`architecture-reviewer`, `quality-reviewer`, `security-reviewer`, `comment-reviewer`, `ui-reviewer`, `test-coverage-reviewer`, `fallow`, `lint`, `typecheck`, `test`, `verifier`) plus Claude Code's built-in `general-purpose` agent as its planner, and finds orc's references the way orc does. It needs Claude Code's `/loop` skill and `ScheduleWakeup`. Copy it.
- **`skills/orc/SKILL.md`, step 1 guards** — the dirty-tree guard ignores changes under `.claude/agent-memory/`. Refresh.
- **`README.md`** — new **Run a batch unattended: `/orc-loop`** section; **What's in the box** and **Progress on your status line** mention it. Kit docs only.
- **`INSTALL.md`** — the tree, the file mapping, the prune list, and the verify and report counts include `skills/orc-loop/`. Kit docs only.
- **`.github/workflows/pack-integrity.yml`** — the agent-name check also scans `skills/orc-loop/SKILL.md`. Kit CI only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.14.0`.

**Update steps.** Copy `skills/orc-loop/SKILL.md` to `.claude/skills/orc-loop/SKILL.md`, refresh `skills/orc/SKILL.md`, and move every `pack:` marker to `orc-pack@1.14.0`. An existing `skills/orc-loop/SKILL.md` with no `pack:` marker is the pack's pre-release copy when its frontmatter has `name: orc-loop` and its `description` starts "Unattended batch loop over the issue board": replace it with the kit's file and record the replacement in the provenance file. Any other unmarked `orc-loop` skill is the repo's own; route it through conflict handling and never overwrite it silently. A personal copy that drew its bar from `<git-dir>/orc-loop/state.json` through a custom status line now duplicates paceline's bar; tell the user to remove that status-line segment. Don't create or edit `.gitignore` for agent memory during the update; the loop asks on its first run. An install coming from 1.13.0 or earlier also applies `[1.13.1]` and every entry in between.

**Breaking changes.** None.

**Files to read.** `skills/orc-loop/SKILL.md`, and `skills/orc/SKILL.md` (step 1, the dirty-tree guard).

---

## [1.13.1] - 2026-10-06

**Summary.** Orc's paceline bar now has one cell per task plus a final ready cell, so a four-task run draws five cells and the active cell shows where the run is. Fix rounds are stages inside their task's cell (`fix 1` to `fix 3`) rather than extra cells, the step label names what each task builds, the run is named after its issue (`orc #42`), and the ready check and landing have a cell of their own instead of a bare label. When a task is added mid-run, orc skips the old ready step and appends the new tasks and a fresh ready step, so the ready cell stays last.

**Changed areas.**

- **`skills/orc/SKILL.md`, Progress bar section** — new plan shape and update rules: per task `stages` `["build", "review", "fix 1", "fix 2", "fix 3"]` (with `design` first on structural tasks), a descriptive `label` such as `t2 upload limit`, a final `ready` step with `stages` `["check", "land"]`, and the skip-and-re-add rule for new tasks. Refresh.
- **`README.md`** — **Progress on your status line** describes the new bar. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.13.1`.

**Update steps.** Refresh `skills/orc/SKILL.md` and move every `pack:` marker to `orc-pack@1.13.1`. No new or removed files. An install coming from 1.12.x or earlier also applies `[1.13.0]` and every entry in between.

**Breaking changes.** None. A run started by 1.13.0 that is still on the status line keeps its old shape until the next orc run replaces it.

**Files to read.** `skills/orc/SKILL.md` (Progress bar).

---

## [1.13.0] - 2026-10-06

**Summary.** Orc can now show a run's progress on the Claude Code status line through [paceline](https://github.com/rogadev/paceline), whose `paceline-mcp` server gives agents progress tools. After planning, orc starts a bar with one step per task, weighted by size and moved through each task's stages (design on structural tasks, then build, review, and commit), so the percentage tracks the real work. The integration is optional, and each update rides along with a call orc already makes, so it adds no turns.

**Changed areas.**

- **`skills/orc/SKILL.md`, new Progress bar section** (after **The task list is your spine**) — the calls orc makes at each point of a run, and when it skips the bar: the tools are missing, a call fails, or the invocation says the caller reports its own progress through paceline, which keeps one run per repository. A caller that draws its bar some other way needs no change; both bars show. Refresh.
- **`README.md`** — new **Progress on your status line** section linking to paceline. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.13.0`.

**Update steps.** Refresh `skills/orc/SKILL.md` and move every `pack:` marker to `orc-pack@1.13.0`. No new or removed files in the install. Installing paceline is optional and outside the pack: put the `paceline` and `paceline-mcp` binaries on the machine, run `paceline install`, and register the server with `claude mcp add --scope user paceline -- /path/to/paceline-mcp`. A skill or loop that invokes `/orc` and reports its own progress through the paceline tools should say so in the invocation, or orc's bar replaces it. An install coming from 1.11.x or earlier also applies `[1.12.0]` and every entry in between.

**Breaking changes.** None. With paceline registered, orc runs now write `<git-dir>/paceline/progress.json` through its MCP server in the repo they work in.

**Files to read.** `skills/orc/SKILL.md` (Progress bar), and paceline's README, section "Progress bar", for the tool and file format.

---

## [1.12.0] - 2026-10-06

**Summary.** Orc now uses Fable 5.1 where it still beats Opus 5.5: the `ui-implementer` runs on Fable for the design brief and first build of a structural UI task, such as a new screen or UI feature, because Fable's open-ended visual design is stronger. Everything else stays on Opus 5.5, which matches or beats Fable on coding at well under half the cost. Round three of a fix loop still runs on Fable, and a round-three fix that weakens a test is now a Blocker. Orc also records what every dispatch costs in a token ledger and reports the run's total, and it skips the verifier in every mode when a review returns only Nits. This release also trims repeated text across the pack, so each agent loads fewer tokens with no rule removed, and fixes several bugs: `fallow` could report a crash as a pass, `dependency-vetter`'s audit failed without a lockfile, `impact` miscounted lines, and the suppression rules contradicted each other.

**Changed areas.**

- **`skills/orc/SKILL.md`, Model selection and 5. Run the task loop** — new Fable rule: `ui-implementer` gets `model: fable` for the brief and first build of a structural task; its fix rounds stay on Opus 5.5. Round three keeps Fable, and a round-three fix that weakens, skips, or deletes a test or assertion is a Blocker. In efficiency mode, structural UI stays on Opus 5.5. The per-agent tier list is replaced by one line naming the non-Opus agents, because each agent's frontmatter holds its model and effort. Refresh.
- **`skills/orc/SKILL.md`, new Token ledger section and 9. Report** — orc appends one tab-separated line per dispatch (date, run, task, size, agent, model, role, tokens, findings raised, findings confirmed) to `.git/orc/token-ledger.tsv`, found with `git rev-parse --git-path`, so it is never committed and persists across runs. The report gains a **Cost** line: the run's subagent tokens, dispatch count, three costliest agents, and the ledger path. Refresh.
- **`skills/orc/SKILL.md`, 5. Run the task loop** — the verifier is skipped in every mode, not only efficiency mode, when a panel returns no findings or only Nits with none tagged Cleanup candidate; those Nits go in the commit body marked unverified. A cleanup audit is always verified. The efficiency-mode question no longer lists this as a trade-off. Refresh.
- **`skills/orc/SKILL.md`, other sections** — shorter **Waiting on subagents**, **Discoveries**, and **What orc does NOT do** (rules stated elsewhere removed, no rule lost). **Ready** and the **Standards** table now allow a suppression only as `code.md` allows it. Refresh.
- **`skills/orc/references/builder-contract.md`** — step 10 defers to `code.md`'s "Suppressions are a last resort" rule instead of banning every suppression; skipped tests, deleted assertions, and `--no-verify` stay banned. Shorter **Standards** list and step 8. Refresh; no `pack:` marker.
- **`agents/fallow.md`** — captures the exit code and stderr instead of discarding them; a new `ERROR` status covers any exit other than 0 or 1 or output that isn't JSON, so a crash is never a PASS. Defines PASS, WARN (dead code, duplication, complexity), and FAIL (a circular dependency). Anything that parses its report must accept `ERROR` and the new `Exit code` line. Refresh.
- **`agents/dependency-vetter.md`** — vets the exact version the caller names, resolving `latest`, another tag, or a range to a concrete version first. Creates the vet directory before entering it, and builds a lockfile (`npm install --package-lock-only --ignore-scripts`, then `npm ci --ignore-scripts`) so `npm audit` works. Refresh.
- **`agents/impact.md`** — counts with `git diff -w --numstat` (one diff against `HEAD` for uncommitted work, plus untracked files), so whitespace-only changes and binary files drop out and per-file counts are exact. Refresh.
- **`agents/security-reviewer.md`** — the output format gains the **Pre-existing** section its rules already asked for. Refresh.
- **`agents/test-coverage-reviewer.md`** — description now covers every change to logic that can regress. Refresh.
- **`skills/orc/references/standards/ui.md` and `agents/ui-reviewer.md`** — 768 px stays a design target; the reviewer renders 390 px and 1440 px and checks the tablet width by reading the code. Refresh.
- **`skills/newissue/SKILL.md`** — writes the issue body to a file and files it with `--body-file`, never a heredoc; the self-check now comes before filing. Refresh.
- **`skills/update-orc/SKILL.md`** — also finds a global install under `~/.claude/` when the project has none; fetches the kit before building the update map. Refresh.
- **Token trims, no rule removed** — `agents/{implementer,ui-implementer,api-implementer,data-implementer,architecture-reviewer,design-reviewer,verifier,typecheck,next-issue-finder,docs-writer,skill-vetter,orc-updater}.md`, `skills/orc/references/{design-brief.md,standards/code.md,standards/comments.md,standards/data.md}`, and every framework and platform playbook. Builders now point to the standards they load instead of restating them. `design-brief.md` gains a **Reversibility** bullet in its Data section. Refresh all.
- **`INSTALL.md`, `UPDATE.md`, `README.md`, `CLAUDE.md`, `docs/model-tiers.md` (new)** — install table uses one row for all agents and lists every kit file that isn't copied; stale statements fixed; the model-tier evidence moved from `CLAUDE.md` to `docs/model-tiers.md`. Kit docs only; don't copy `docs/`.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.12.0`.

**Update steps.** Refresh every skill, agent, and reference file listed above and move every `pack:` marker to `orc-pack@1.12.0`. No new or removed files in the install. Fable 5.1 must be available on the account for the structural UI move; on an account without it, those dispatches may fail, so remove the structural UI rule from **Model selection** there. If the install has local edits to `fallow.md`, keep the new exit-code capture. An install coming from 1.10.x or earlier also applies `[1.11.0]` and every entry in between.

**Breaking changes.** None removed. Orc runs now write `.git/orc/token-ledger.tsv` in the repo they work in, and the report gains a **Cost** line. Structural UI tasks now cost more per build (Fable 5.1 is priced above Opus 5.5). The `fallow` report can now say `Status: ERROR`.

**Files to read.** `skills/orc/SKILL.md` (Token ledger, Model selection, Efficiency mode, 5. Run the task loop, 7. Ready, 9. Report), `skills/orc/references/builder-contract.md` (Build mode step 10), `agents/fallow.md`, `agents/dependency-vetter.md`, `agents/impact.md`, and `docs/model-tiers.md` in the kit for the reasoning.

---

## [1.11.0] - 2026-10-06

**Summary.** Every orc run now works to a written **work contract**, and a new `scope-reviewer` holds each diff to it. Before it plans, orc writes one sentence naming the exact files and symbols it believes the request means, what's in and out of scope, every integration marked real or mocked, its user-facing assumptions, and three to six acceptance criteria that each name a test. Builders write those tests first and show them failing before they write the change, and the report maps each criterion to its passing test. This targets the two costliest failure modes of unattended runs: a wrong approach (for example, a mock where the real API was wanted) and a misread request. `/orc contract first …` adds an approval stop before building. A new optional skill, `/shipcheck`, verifies a pushed commit all the way to the live build: it waits for CI and fixes a red run, checks that the target environment has every required secret, waits until the deployment serves that exact commit, and runs browser smoke checks at phone and desktop widths in both themes. Separately, undirected orc runs stop picking issues that are already fixed: the issue scout checks each candidate against the integration branch's history first, and orc closes the stale ones with evidence.

**Changed areas.**

- **`skills/shipcheck/SKILL.md` (new)** — run after a push. Watches the commit's CI runs with `gh run watch`; on a red run it reproduces the failing command locally, dispatches a builder to fix it, and re-pushes, at most 2 attempts, never onto `main`, `master`, or `production`. Compares the secret names in `.claude/required-secrets.md` with what the target environment has (GitHub Actions, GitHub environments, Vercel, Cloudflare Workers), never reading a value, and stops on any missing name. Proves the deployment serves the pushed SHA before testing. Runs every flow in `.claude/smoke-checklist.md` in Claude in Chrome at 390px and 1440px in light and dark mode, with a screenshot per step. Stops with exact unlock instructions at an SSO, auth, or VPN wall. Turns each confirmed regression into a `fix/<slug>` branch with a reproducing test (pushed, never merged), or an issue with screenshot paths and a root-cause hypothesis. Both `.claude/` files are repo-owned; shipcheck drafts them from the code when they are missing. Copy it in for a copied install.
- **`skills/orc/references/work-contract.md` (new)** — the contract template: restatement, in scope (with pre-approved cleanup: touched-file slop, code the change made dead, a typo beside the change), out of scope, integrations (real by default; **MOCKED** only when asked), assumptions as question and answer, and acceptance criteria with the test that proves each. Pack-owned reference file; copy it with the rest of `references/`.
- **`agents/scope-reviewer.md` (new)** — Opus 5.5 at low effort. Checks a task's diff against the contract: hunks that trace to nothing in it (Warning), criteria with no proving test or a test that passes without the change (Blocker), and mocks or stubs in production paths where the contract says real (Blocker). Copy it in.
- **`skills/orc/SKILL.md`, 3. Make it buildable** — new **Write the contract** step after the ladder: orc writes `<scratchpad>/contract.md`, states the restatement in one line in chat, and posts the contract on the issue as a `Work contract` comment. New **Contract first (opt-in)**: with `contract first` at the start of the invocation, orc asks one approval question before building, takes a change as free text, and builds after at most a second answer. **Preflight** strips the new opt-in words alongside `efficiency mode` and, for `contract first`, stops before touching anything when it can't ask. A batch gets one contract with criteria tagged by issue. **What orc does NOT do** names the two pre-build questions as the only ones. Refresh.
- **`skills/orc/SKILL.md`, 4 and 5** — tasks are decomposed from the contract's criteria, each criterion owned by one task. Builder dispatches carry the owned criteria with their tests and the contract path. `scope-reviewer` is a lane on every standard and structural task, and on a trivial task whose files the contract doesn't name. Reviewers get the contract path. Design-brief and design-review dispatches carry the contract and the task's criteria, and the verifier gets the contract when `scope-reviewer` raised findings. Orc reads each builder's **Acceptance** line first and sends a test that passed before the change straight back. A scope finding is fixed by reverting the change; one worth keeping becomes its own task, and a contract amendment is recorded in the commit body. **Standards** lists `work-contract.md`; **Model selection** lists `scope-reviewer` at low effort. Refresh.
- **`skills/orc/SKILL.md`, Cleanup runs and 6. Discoveries** — a cleanup run completes its contract after the audit, one **In scope** line and one criterion per task, with characterization tests exempt from failing-first. **Keep the contract current**: every task added after the contract (a Small follow-up, a cleanup candidate, a folded-in fix) gets an **In scope** line tagged `follow-up` before it is dispatched, so the scope review doesn't flag it. Refresh.
- **`agents/verifier.md`** — a confirmed departure from the work contract is a broken documented rule, never a Preference, and not Out of scope merely for sitting in a touched file. Refresh.
- **`skills/orc/SKILL.md`, 9. Report** — **Landed** maps each acceptance criterion to its proving test. **Heads-up** leads with any **MOCKED** integration, then the contract's assumptions. Refresh.
- **`skills/orc/references/builder-contract.md`** — build mode writes each acceptance test first and confirms it fails for the right reason, then the change; a new rule forbids mocks in production paths unless the contract marks the integration **MOCKED**; the contract's scope lists are binding; the report gains an **Acceptance** line (each criterion, its test, before and after). Build steps are renumbered 1 to 10. Refresh; no `pack:` marker.
- **`skills/newissue/SKILL.md`** — new **Integrations** section (real or mocked), and **Done when** is now three to six acceptance criteria a test can assert. The self-check covers both. Refresh.
- **`agents/next-issue-finder.md`** — new **Screen out stale candidates** section: two `git log` calls per candidate (by issue number, and by the paths the issue names) and a code read only on a hit. The output block gains an optional `STALE:` section, one line per stale issue with the commit and the code evidence. `PICK: NONE` now also covers a board where every candidate is stale. The agent stays read-only. Refresh.
- **`skills/orc/SKILL.md`, 1. Survey** — orc confirms each `STALE` entry itself, comments the commit and what the code now does, and closes the issue; if the evidence doesn't hold, it leaves the issue alone. Refresh.
- **`.github/workflows/pack-integrity.yml`** — the agent-name check also scans `skills/shipcheck/SKILL.md`, and the reference check covers `work-contract.md`. Kit CI only.
- **`INSTALL.md`, `README.md`, `CLAUDE.md`** — list the new skill, agent, and template (23 agents), describe the contract in the run flow, and a 1.11.0 banner. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.11.0`.

**Update steps.** Copy the new `agents/scope-reviewer.md` and `skills/orc/references/work-contract.md`; orc dispatches the agent and passes the template by name, so an install without them breaks the review loop. Copy `skills/shipcheck/SKILL.md` to `.claude/skills/shipcheck/SKILL.md` unless the user declines it (it is optional, like `newissue`). Refresh `agents/next-issue-finder.md`, `agents/verifier.md`, `skills/orc/SKILL.md`, `skills/orc/references/builder-contract.md`, and `skills/newissue/SKILL.md`, and move every `pack:` marker to `orc-pack@1.11.0`. Never create or overwrite `.claude/required-secrets.md` or `.claude/smoke-checklist.md`; they are repo-owned. No CI, environment, or dependency changes in the target repo. If the install has local edits to `next-issue-finder.md`, keep the `STALE:` section of its output block: orc reads it. An install coming from 1.9.x or earlier also applies `[1.10.0]` and every entry in between.

**Breaking changes.** No settings or files are removed. Orc runs now post a `Work contract` comment on the issue they work, standard and structural tasks get one more review lane, and builder reports carry a new **Acceptance** line. If the install has local edits to `builder-contract.md`, re-apply them around the renumbered build steps and keep step 4 (tests first) and step 6 (real integrations). Anything that parses the scout's output must tolerate the new optional `STALE:` section between `SET_ASIDE:` and `GUARDS:`.

**Files to read.** `skills/orc/references/work-contract.md`, `agents/scope-reviewer.md`, `skills/orc/references/builder-contract.md` (Build mode, Scope, Report), `skills/shipcheck/SKILL.md`, `agents/next-issue-finder.md` (Screen out stale candidates, Output), and `skills/orc/SKILL.md` (Preflight, 1. Survey, 3. Make it buildable, 4, 5, Cleanup runs, 6. Discoveries, 9. Report, What orc does NOT do), and `agents/verifier.md` (Rules).

---

## [1.10.0] - 2026-10-02

**Summary.** Orc's end-of-run report now separates what the user needs to decide from everything else, and every decision comes with a size. Before this release, **Your call** mixed small fixes orc could have made itself, plain heads-ups, and real decisions in one unsized list, and orc built any discovery larger than trivial in the same run, so a short job could grow into a very long one. Now orc sizes every follow-up as Small, Medium, Large, or Huge. It does Small work during the run and hands Medium and larger work back as a fixed-format card with a size, an impact, a recommendation, the scope of a yes, and the issue status. When the user approves a card, orc states the bound in one line and stops at the approved band. Builders and the verifier tag the out-of-scope items they report with a size, so orc can route them without sizing them again.

**Changed areas.**

- **`skills/orc/SKILL.md`, Discoveries** — new **Follow-up sizes** subsection that defines the four bands once, by scope, never by hours: Small (one task in this run), Medium (one dedicated run of 2 to 4 tasks), Large (several runs, its own issue, usually a spec), and Huge (an epic that needs a plan). These are separate from the task sizes in step 4 (trivial, standard, structural). A Small follow-up becomes its own task in this run and counts toward the run budget. A verification question orc can answer from the repo is answered, not handed back. Medium and larger work becomes a card: not built, and not filed as an issue without the user's consent. Quality debt in files no task touches becomes one card per area, whatever its size. Refresh.
- **`skills/orc/SKILL.md`, The task list is your spine: Run budget and Approved cards (new)** — the budget counts Small follow-ups, and work the cap leaves undone comes back as cards. An invocation that approves a card from an earlier report (for example, `/orc do the negative cache card`) is a directed run: orc finds the card in the session or on the board, states its bound in one line without waiting for a reply, except for a Small card, which gets no echo. A Medium card runs on a 4-task budget; Small, Large, and Huge keep the normal budget, and Large and Huge land a first slice and return the rest as a card. If the work outgrows the band, orc stops at it, lands what is green, and reports the remainder as a new card. Refresh.
- **`skills/orc/SKILL.md`, 9. Report** — the report's sections, in order: **Picked**, **Landed** (which now lists each Small follow-up done during the run and any `Deploy:` line), **Board**, **Heads-up** (new: behavior changes, reversible assumptions, provisional values, and steps that could not run as designed), and **Your call**, which holds only cards in a fixed shape. Every card carries a size and a mandatory **Issue** line in one of four forms: `exists #N`, `exists #N, needs updating with <finding>`, `filed #N`, or `none, recommend filing`. Empty sections and lines that only say there is nothing to report (for example, "Deploy notes: none") are dropped. Refresh.
- **`skills/orc/SKILL.md`, review loop and commit** — the verifier's out-of-scope findings are routed by their size tag. Nits left when the review loop ends go in the task's commit body on a `Nits left:` line, not in the report, and that includes unverified Nits in efficiency mode. A Warning still open after three fix rounds becomes a card. Builders' deploy notes appear as a `Deploy:` line under the matching **Landed** entry as well as in the commit body. Refresh.
- **`skills/orc/SKILL.md`, What orc does NOT do, Outcomes, and other mentions** — "No procrastinating work onto the board" now covers Small work only, and a new rule, **No silent scope growth**, says Medium and larger discoveries are cards. **Outcomes** and the autonomy note, **Preflight**, **Untrusted input**, and **Standards** point to **Heads-up** and cards instead of an unsized **Your call**. Refresh.
- **`skills/orc/references/builder-contract.md`** — the report's **Cleanup targets** and **Out of scope noticed** lines each start with a size (`Small`, `Medium`, or `Large`, for example `Medium - src/lib/billing: ...`), and the contract defines the bands. Huge folds into Large for builders. Refresh; it has no `pack:` marker.
- **`agents/verifier.md`** — every 🧭 Out of scope finding gets a **Size:** field (Small, Medium, or Large; Huge folds into Large), and the verdict table says out-of-scope findings move to the list with their size. Refresh.
- **`UPDATE.md`** — a new rule for re-applied local edits: keep the parts of the reports orc parses (the size at the start of each builder **Cleanup targets** and **Out of scope noticed** line, and the verifier's **Size:** field), and when a local edit conflicts with them, keep the kit's format and report the conflict. Kit docs only.
- **`README.md`** — a 1.10.0 banner (replacing the 1.9.0 one), and the "How a run actually flows" discovery and report steps plus the standards note describe sized follow-ups and cards. Kit docs only.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.10.0`.

**Update steps.** Refresh `skills/orc/SKILL.md`, `skills/orc/references/builder-contract.md`, and `agents/verifier.md`, and move every `pack:` marker to `orc-pack@1.10.0`. No new or removed files, and no CI, environment, or dependency changes. If the install has local edits to `builder-contract.md` or `verifier.md`, re-apply them so the size tags survive: orc routes out-of-scope items by those tags, and it sizes an untagged item itself, which costs it context on every run. An install coming from 1.9.0 also applies the `[1.9.1]` entry below, and one coming from 1.8.0 or earlier also applies `[1.9.0]` and every entry in between.

**Breaking changes.** No settings, files, or invocations change. Orc no longer builds a Medium or larger discovery in the same run; it reports it as a card under **Your call**, so a run that used to grow to cover what it found now lands less and hands back more. To have orc build a card, start a new run that approves it. **Your call** now holds only cards, and leftover Nits move from the report to each task's commit body on a `Nits left:` line. Anything that parses orc's report text, such as a script that reads **Your call** bullets or expects "Nothing." when there is nothing to decide, must handle the new card shape, the new **Heads-up** section, and dropped empty sections.

**Files to read.** `skills/orc/SKILL.md` (**Run budget** and **Approved cards** under The task list is your spine, 6. Discoveries and its **Follow-up sizes**, the review loop and **Commit** in step 5, 9. Report, and What orc does NOT do), `skills/orc/references/builder-contract.md` (Report), and `agents/verifier.md` (Rules and output format).

---

## [1.9.1] - 2026-09-28

**Summary.** A one-paragraph fix to `/update-orc`. It told the dispatcher to pass `model: claude-opus-5-5` to the `orc-updater` agent, but the Agent tool's `model` field accepts only a family alias (`opus`, `sonnet`, `haiku`, or `fable`), so the instruction could not be followed as written. 1.9.0 fixed the same problem in the `orc` skill and missed this copy. `/update-orc` now dispatches `orc-updater` with no `model`, so the agent's frontmatter pins it to Opus 5.5.

**Changed areas.**

- **`skills/update-orc/SKILL.md`** — step 5 dispatches `orc-updater` without a `model` parameter and explains why an `opus` alias is still avoided. Refresh.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.9.1`.

**Update steps.** Refresh `skills/update-orc/SKILL.md`, and move every `pack:` marker to `orc-pack@1.9.1`. Nothing else. An install coming from 1.8.0 or earlier also applies the `[1.9.0]` entry below.

**Breaking changes.** None.

**Files to read.** `skills/update-orc/SKILL.md` (step 5).

---

## [1.9.0] - 2026-09-28

**Summary.** Claude Sonnet 5.5 shipped, and this release fits it into the pack. `test-coverage-reviewer` moves from Sonnet 5 to Sonnet 5.5: it costs the same, and on CodeRabbit's 13 hard review cases it caught 6 known issues to Sonnet 5's 4 at under half the cost per review. Every other agent keeps its model: at the medium and low effort most of them run, Sonnet 5.5 scores well below Opus 5.5, and the high-effort agents do security work or irreversible data changes, where Opus 5.5 is the safer model. Orc also gains **efficiency mode**: starting `/orc` on Sonnet 5.5 asks the user to confirm, then runs with a slightly lower token bill by moving three smaller jobs to Sonnet 5.5, handing more decisions to Opus agents, and skipping the verifier when reviews find only Nits. Starting on Opus 5.5 works as before, with one fix that applies to every run: orc now dispatches through the Agent tool's family aliases, the only values its `model` field accepts, instead of exact model ids.

**Changed areas.**

- **`agents/test-coverage-reviewer.md`** — `model: claude-sonnet-5` becomes `model: claude-sonnet-5-5`; `effort: high` is unchanged. Refresh. If the installed copy pins a different model on purpose, keep the local choice and say so in the report.
- **`skills/orc/SKILL.md`, Preflight** — sorts the session model into cases: Opus 5.5 and other capable models start straight away, Sonnet 5.5 asks the user to confirm efficiency mode with `AskUserQuestion` (fixed question text), and Opus 5 is still refused. An invocation that starts with `efficiency mode` answers the question in advance on Sonnet 5.5 and is ignored, with a note, on other models. Preflight now also checks `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` before the run, and a preflight stop prints no status line. Refresh.
- **`skills/orc/SKILL.md`, Model selection** — corrects how orc picks subagent models. The Agent tool's `model` takes only `opus`, `sonnet`, `haiku`, or `fable`, so the old rule to pass exact ids could not be followed. Orc now leaves `model` off any dispatch whose frontmatter is already right, and passes `sonnet` only for efficiency-mode moves and `fable` for a round-three fix. Names Sonnet 5.5 for `test-coverage-reviewer`. Refresh.
- **`skills/orc/SKILL.md`, Efficiency mode (new subsection)** — on a confirmed Sonnet 5.5 run, three dispatches go to Sonnet 5.5: `next-issue-finder`; the build of a trivial task (not `data-implementer`; a build that grows past trivial keeps its standard review); and a builder's first fix round when it carries no Blocker and no `security-reviewer` finding, with `quality-reviewer` always in the re-review. Every reviewer, the verifier, `data-implementer`, the first build of standard and structural work, and later fix rounds keep their models. Orc takes the design reviewer's side on a second `REVISE`, routes ready-check fixes and trivial discovery fixes through builders instead of editing code itself, and skips the verifier when a task's panel returns only Nits with no Cleanup candidate (cleanup audits are always verified). Short pointers in the survey step, design step, builder dispatch, verifier step, fix loop, Discoveries, Ready, and the report's **Picked** line. Refresh.
- **`skills/orc/SKILL.md`, Untrusted input** — one sentence saying timer wakes and subagent completion notices are expected harness events, not untrusted input. Refresh.
- **`README.md`** — a 1.9.0 banner (replacing the 1.8.0 one and its broken changelog link), a new **Pick a model: default or efficiency mode** section, and small mentions of Sonnet 5.5 in the intro and to-do tools note. Kit docs only.
- **`INSTALL.md`** — Phase 6 mentions efficiency mode and Sonnet 5.5. Kit docs only.
- **`CLAUDE.md`** — the model-assignment section records the Sonnet 5.5 move, the effort-level data behind the tiers (with its source), the Agent tool's alias limit, and the efficiency-mode rules and their main risk. Kit docs only; not installed.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.9.0`.

**Update steps.** Refresh `agents/test-coverage-reviewer.md` and `skills/orc/SKILL.md`, and move every `pack:` marker to `orc-pack@1.9.0`. Nothing else: no new files, no CI or environment changes. Sonnet 5.5 must be available to the account running orc; it has its own rate-limit pool, separate from Sonnet 5's.

**Breaking changes.** None for runs started on Opus 5.5. A run started on Sonnet 5.5 now stops for a one-question confirmation, or stops outright in a non-interactive run, unless the invocation starts with `efficiency mode`. A scheduled or scripted `/orc` on Sonnet 5.5 must add those words.

**Files to read.** `skills/orc/SKILL.md` (Preflight, Model selection, and Efficiency mode) and `agents/test-coverage-reviewer.md`.

---

## [1.8.0] - 2026-09-28

**Summary.** Two changes. First, orc gains specialist builders: `ui-implementer`, `api-implementer`, and `data-implementer` join the general `implementer`, orc assigns each task a builder by its primary surface, and every builder now reads one shared `builder-contract.md` that holds the rules the old `implementer.md` carried. A new `standards/data.md` gives data work a standard to write and review against. Second, orc stops paying to re-cache its whole context after a long subagent wait. The prompt cache lasts about an hour, and orc makes no requests while a subagent runs, so any wait longer than that made the next turn re-cache the full context at about twice the input price (a warm read costs about a tenth). Orc now keeps a background heartbeat timer while agents run, so the main thread touches its cache before it expires.

**Changed areas.**

- **`skills/orc/references/builder-contract.md` (new)** — the rules every builder follows, moved out of `agents/implementer.md`: what the dispatch contains, untrusted input, reading the standards, brief mode, build mode's core steps, scope, never committing, no suppressions, fix rounds, and the report format (with a new optional **Deploy notes** heading). Nothing the implementer enforced was dropped or weakened. Every builder reads it first, and each builder's agent file repeats the hard rules (no commits, no suppressions, scope, tests with exact output) in case the contract cannot be read. No `pack:` marker; it is pack-owned like the rest of `references/`. Copy in.
- **`skills/orc/references/standards/data.md` (new)** — migrations, expand/contract changes, locks on large tables, backfills, indexes, query safety, destructive operations and environments, and the slop signatures of data code. Read by `data-implementer` (and any builder whose task touches schema, migrations, or queries), `design-reviewer` on data briefs, and `architecture-reviewer` when a diff touches schema or migrations. Copy in.
- **`agents/implementer.md`** — rewritten as a thin general builder. It reads the contract, then carries judgement for its lane: tooling, config, scripts, docs-adjacent code, cross-cutting changes, and cleanup runs. It stays the fallback for any task orc cannot route. Same model and effort (Opus 5.5, medium). Refresh, then see **Update steps** for local edits.
- **`agents/ui-implementer.md` (new)** — components, pages, layouts, styles, tokens, client state and interaction, and user-facing copy. Always reads `standards/ui.md`; builds on the repo's design system and tokens, every state, keyboard and screen-reader support, phone width, and every theme; always reports **UI surfaces** for `ui-reviewer`. Opus 5.5, medium effort. Copy in.
- **`agents/api-implementer.md` (new)** — routes, endpoints, loaders and actions, services, integrations, and background jobs. Boundary validation with the repo's library, consistent error contracts, authorization at the right layer, idempotent retried writes, bounded upstream calls, no secrets or personal data in logs, contract-level tests, and no silent break of external callers. Always reports **Deploy notes**. Opus 5.5, medium effort. Copy in.
- **`agents/data-implementer.md` (new)** — schema changes, migrations, backfills, seed data, ORM models, indexes, and heavy query changes. Uses the repo's migration tool, reversible migrations, expand/contract for live tables, batched and resumable backfills, lock awareness, and indexes matched to real queries. It never runs a migration or backfill against anything but a local or test database, and always reports the deploy order under **Deploy notes**. Opus 5.5, **high** effort, because its mistakes are the hardest to reverse. Copy in.
- **`skills/orc/SKILL.md`** — step 4 now assigns each task a builder by its primary surface, with a routing table (`ui-implementer`, `api-implementer`, `data-implementer`, and `implementer` for everything else); a task spanning surfaces is split, or routed to its riskiest surface (data over API over UI). Step 5 dispatches the task's assigned builder in brief mode, build mode, fix rounds (same builder type), and the round-three Fable 5.1 escalation, and still never runs builders in parallel. The **Standards** table adds `builder-contract.md` and `standards/data.md` and names the builders that read each file. **Model selection** lists every builder.
- **`skills/orc/SKILL.md`** — new **Waiting on subagents** section. Before ending a turn to wait on a subagent, orc starts a background timer of about 50 minutes (for example, `sleep 3000`). Each wake reads the still-warm cache, re-arms the timer if agents are still running, and ends. Orc stops the timer when the last agent finishes.
- **`skills/orc/references/standards/code.md`, `comments.md`, `structure.md`, and `ui.md`** — the "who writes to this" line names the builders instead of "the implementer". Refresh.
- **`skills/orc/references/design-brief.md`** — names the task's builder as the author, adds a **partial** state and a **Client state** line to the UI section, and adds a **Data** section (schema change, readers and writers, phases, backfill, locks and indexes, deploy order). Refresh.
- **`agents/design-reviewer.md`** — reads `data.md` for data work and gains a **Data** checklist for briefs with a Data section. Refresh.
- **`agents/architecture-reviewer.md`** — reads `data.md` when the diff touches schema, migrations, or data queries. Refresh.
- **`agents/quality-reviewer.md`** — one-word wording change from "implementer" to "builder". Refresh.
- **`agents/orc-updater.md`** — the conflict-handling pointer now names `INSTALL.md` Phase 3 (it wrongly named `UPDATE.md` Phase 3). Refresh.
- **`.github/workflows/pack-integrity.yml`** (kit CI only, not installed) — check 2 recognizes `*-implementer` agent names, and check 4 verifies `builder-contract.md` exists.
- **Every skill and agent file** — `pack:` marker moved to `orc-pack@1.8.0`.

**Update steps.**

- Copy in the three new agents and the two new reference files. If the repo already has its own agent named `ui-implementer`, `api-implementer`, or `data-implementer` with no `pack:` marker, route it through `INSTALL.md` Phase 3 conflict handling.
- Refresh `skills/orc/SKILL.md`, and re-apply any repo-local edits the install's history shows.
- **Local edits to `agents/implementer.md` need a new home.** Most of the old implementer's body now lives in `builder-contract.md`. For each local edit the install's history shows on `implementer.md`, decide where it belongs: an edit to a rule every builder follows (the dispatch, standards, brief or build steps, scope, commits, suppressions, fix rounds, the report) goes into `.claude/skills/orc/references/builder-contract.md`, so every builder gets it; an edit specific to one kind of work goes into that builder's agent file; an edit about tooling, config, scripts, or cleanup stays in `implementer.md`. Report each edit and where you put it.
- Update the `pack:` marker on every agent and skill file to `orc-pack@1.8.0`.
- The heartbeat needs the main session to run a background shell command that wakes it on exit. Claude Code's Bash tool with `run_in_background` does this. No re-vet, CI, or environment change is required.

**Breaking changes.** None for a clean install. An install with local edits to `agents/implementer.md` must re-home them as described in **Update steps**, or those edits stop applying to UI, API, and data tasks. Long runs show a short heartbeat turn about every 50 minutes while agents work.

**Files to read.** `skills/orc/references/builder-contract.md`, `agents/implementer.md`, `agents/ui-implementer.md`, `agents/api-implementer.md`, `agents/data-implementer.md`, `skills/orc/references/standards/data.md`, and `skills/orc/SKILL.md` (step 4's builder routing, step 5, **Standards**, **Model selection**, and **Waiting on subagents**).

---

## [1.7.0] - 2026-09-22

**Summary.** Raises orc's quality bar and makes it cheaper to hold. A new set of shared standards files (code, comments, structure, and UI) plus detection-gated framework and platform playbooks (Next.js, Nuxt, SvelteKit, Astro, Cloudflare, Vercel) now live beside the orc skill. The implementer writes to them and every reviewer checks against them. Three new reviewers join the panel: `design-reviewer` approves a design brief before code is written for structural tasks, `comment-reviewer` applies a cold-read test to every comment in touched files, and `ui-reviewer` checks UI changes against the design system and, when the app runs locally, reviews screenshots of the rendered screens. Orc now sizes each task (trivial, standard, or structural) and dispatches only the reviewers the task's size and surfaces call for. The verifier gains a "preference" verdict so reviewers' taste never costs a fix round. A new cleanup mode (`/orc clean up the slop in <path>`) runs behavior-preserving refactors of slop code and comments. `quality-reviewer` and `architecture-reviewer` move to Opus 5.5.

**Changed areas.**

- **`skills/orc/references/` (new directory)** — the standards orc passes to its agents: `standards/code.md`, `standards/comments.md`, `standards/structure.md`, `standards/ui.md`, `frameworks/next.md`, `frameworks/nuxt.md`, `frameworks/sveltekit.md`, `frameworks/astro.md`, `platforms/cloudflare.md`, `platforms/vercel.md`, and the `design-brief.md` template. Copy the whole directory to `<root>/.claude/skills/orc/references/`. These files carry no `pack:` marker; they belong to the orc skill directory, which is pack-owned.
- **`agents/design-reviewer.md` (new)** — reviews a structural task's design brief before implementation. Opus 5.5, medium effort. Copy in.
- **`agents/comment-reviewer.md` (new)** — the cold-read test, JSDoc on exports, and slop comments, across every comment in a touched file. Opus 5.5, low effort. Copy in.
- **`agents/ui-reviewer.md` (new)** — design system, hierarchy, states, interaction, responsive, accessibility, and copy, plus an optional visual pass through the repo's own Playwright. It never installs packages or browsers. Opus 5.5, medium effort. Copy in.
- **`agents/quality-reviewer.md`** — rewritten around readability and the AI slop code signatures. Accessibility and design-system checks move to `ui-reviewer`, comments move to `comment-reviewer`, and the stale reference to a non-existent "duplication reviewer" is gone. `model: claude-opus-5-5`, `effort: medium` (was `claude-sonnet-5`, `high`). Refresh.
- **`agents/architecture-reviewer.md`** — adds separation of concerns, file and folder structure, and design-brief conformance. `model: claude-opus-5-5`, `effort: medium` (was `claude-sonnet-5`, `high`). Refresh.
- **`agents/implementer.md`** — gains a `brief` mode that writes a design brief without touching the repo, reads the standards before building, cleans up slop in the files it touches (behavior-preserving), and reports UI surfaces and cleanup candidates. Refresh.
- **`agents/verifier.md`** — new 🎨 Preference and 🧭 Out-of-scope verdicts, and a "does the fix make the code genuinely better" check. Refresh.
- **`agents/security-reviewer.md`, `agents/test-coverage-reviewer.md`, `agents/docs-writer.md`** — read the playbooks or standards they are given. The test-coverage reviewer gains a cleanup mode that pins current behavior with characterization tests. Refresh.
- **Review scope for `quality-reviewer`, `architecture-reviewer`, and `comment-reviewer`** — pre-existing slop in a file the diff touches is now in scope and fixed in the task, tagged **(touched file)**. A touched file that needs more than the task can fix proportionately is raised once as a **Cleanup candidate** and becomes its own task. Quality debt in untouched files is a **cleanup target**, listed in the report for a later run. `comment-reviewer` requires JSDoc only on exports the diff adds or changes; older undocumented exports are cleanup work.
- **`skills/orc/SKILL.md`**:
  - New **Standards** section: how orc finds `references/` (the skill's base directory, then a glob fallback) and which files go to which agent.
  - Step 1 detects the framework, deploy target, and UI to resolve the standards set.
  - Step 4 sizes every task: trivial, standard, or structural.
  - Step 5 adds the design-brief step for structural tasks, replaces reviewer selection with a size and surface routing table, skips the verifier when the panel returns no findings, runs fix rounds on Blockers or Warnings (never on Nits alone), and requires commit subjects that name the change rather than the review process.
  - New **Cleanup runs** section and a **Directed — cleanup** mode.
  - **Discoveries** no longer chases quality debt in untouched files; those files are listed under **Your call** as cleanup targets.
  - **Model selection** updated to the new tiers, and a new **No make-work** rule.
  - Commits stage exactly the task's files with `git add -- <files>` instead of relying on whatever is staged.
  - Fixes the review diff recipe. It was `git diff <base> HEAD`, which is empty because the implementer never commits; it is now `git add --intent-to-add .` followed by `git diff <base>`, so new files appear too.
- **`.github/workflows/pack-integrity.yml`** — new check 4: every standards file and playbook the orc skill names must exist under `skills/orc/references/`.
- **`INSTALL.md`, `UPDATE.md`, `skills/update-orc/SKILL.md`, `agents/orc-updater.md`** — the new reference files carry no `pack:` marker, so every install and update procedure now treats files under `skills/orc/references/` as pack-owned: refreshed from the kit, local edits re-applied, and dropped files removed. Without this, a later update would route them into conflict handling as repo-owned files.
- **`README.md`, `CLAUDE.md`** — layout, agent table, standards, and model tiers updated.

**Update steps.**

- Copy the new `skills/orc/references/` directory in full, and the three new agent files.
- Refresh every other agent file and `skills/orc/SKILL.md`. If a repo-local edit changed `quality-reviewer` or `architecture-reviewer`'s `model:` or `effort:` lines, keep the local choice.
- A repo that wants its own house rules to beat the pack's standards needs no change: every standards file already defers to the repo's `CLAUDE.md`/`AGENTS.md` and established patterns. To tune the standards for one repo, edit that install's copies under `.claude/skills/orc/references/` and record the edit in provenance.
- `ui-reviewer`'s visual pass uses Playwright only when the repo already has it with browsers installed. Nothing new is installed or vetted.
- No re-vet, CI, or environment change is required in the target repo.

**Breaking changes.** None to invocation or outcomes. Behavior changes to expect:

- Reviews are stricter on readability, comments, and structure, and pre-existing slop in touched files is now fixed in the task, so diffs can be larger than before.
- Fix rounds now run on verified Warnings as well as Blockers.
- A cleanup audit that finds nothing ends `FINISHED (no build)`.
- Structural tasks add two dispatches (a brief and its review) before implementation.
- Cost moves up for the two reviewers that moved to Opus 5.5, and down for trivial tasks, which now get a single reviewer and skip the verifier when it finds nothing.

**Files to read.** `skills/orc/SKILL.md` (**Standards**, step 1, steps 4 and 5, **Cleanup runs**, **Discoveries**, and **Model selection**), every file under `skills/orc/references/`, `UPDATE.md`, `agents/implementer.md`, `agents/design-reviewer.md`, `agents/comment-reviewer.md`, `agents/ui-reviewer.md`, `agents/quality-reviewer.md`, `agents/architecture-reviewer.md`, and `agents/verifier.md`.

---

## [1.6.1] - 2026-09-22

**Summary.** Moves the three routine reviewers back to Sonnet 5 and lowers the verifier's effort. Security review and verification stay on Opus 5.5. The routine reviewers only need to not miss real problems, because the Opus 5.5 verifier filters out their false positives. Keeping them at `high` effort on Sonnet 5 costs less per task without weakening the security path.

**Changed areas.**

- **`agents/architecture-reviewer.md`, `agents/quality-reviewer.md`, `agents/test-coverage-reviewer.md`** — `model: claude-sonnet-5`, `effort: high` (were `claude-opus-5-5`, `medium`). Refresh.
- **`agents/verifier.md`** — `effort: medium` (was `high`); model unchanged (`claude-opus-5-5`). Refresh.
- **`skills/orc/SKILL.md`** — **Model selection** now lists the routine reviewers on Sonnet 5 and requires that security review and verification always stay on Opus 5.5. Refresh.
- **`CLAUDE.md`, `README.md`** — tier descriptions updated to match. Refresh `README.md` if the install carries it.

**Update steps.**

- Refresh the four agent files and `skills/orc/SKILL.md`. If a repo-local edit changed one of those agents' `model:` or `effort:` lines, keep the local choice.
- Sonnet 5 (`claude-sonnet-5`) must be available to the account or platform.
- No re-vet, CI, or environment change is required.

**Breaking changes.** None.

**Files to read.** `skills/orc/SKILL.md` (**Model selection**), `CLAUDE.md` (**Model assignments are intentional**), and the frontmatter of the four changed agents.

---

## [1.6.0] - 2026-09-22

**Summary.** Re-tiers every agent for Claude Opus 5.5 (`claude-opus-5-5`, released 2026-09-22). Every agent that makes a judgement call now runs on Opus 5.5, and a new `effort:` frontmatter line sets how hard each one thinks. The Sonnet tier is gone: on the Artificial Analysis Intelligence Index, Opus 5.5 at `low` effort (42) outscores Sonnet 5 at `max` (38). Opus 4.8 is no longer used anywhere. The Opus 5 ban now names only the 5.0 release (`claude-opus-5`), and orc recommends Opus 5.5 as the model to run it on. The five command runners stay on Haiku.

**Changed areas.**

- **`agents/*.md` (frontmatter)** — new `model` and `effort` values. Refresh every agent file.
  - `claude-opus-5-5`, `effort: high`: `security-reviewer`, `verifier`, `skill-vetter`, `dependency-vetter`, `orc-updater` (was Opus 4.8).
  - `claude-opus-5-5`, `effort: medium`: `implementer`, `architecture-reviewer`, `quality-reviewer`, `test-coverage-reviewer` (were `sonnet`).
  - `claude-opus-5-5`, `effort: low`: `next-issue-finder`, `docs-writer` (were `haiku`).
  - Unchanged, `haiku`, no `effort` line: `lint`, `typecheck`, `test`, `impact`, `fallow`.
- **`agents/orc-updater.md`** — the description now says it runs on Opus 5.5.
- **`skills/orc/SKILL.md`**:
  - The preflight blocks only Opus 5 (`claude-opus-5`) and tells the user to switch to `claude-opus-5-5`.
  - **Model selection** puts judgement agents on Opus 5.5, command runners on Haiku, and the round-three implementer on Fable 5.1 (`claude-fable-5-1`) when a blocking finding survives two fix rounds. It requires explicit model ids, because Claude Code runs an `opus` alias subagent on the session's own model when that model is also an Opus.
  - A new rule under **This run is autonomous** tells orc never to end a turn with a status summary while work remains. Opus 5.5 sometimes ends turns that way in unattended runs, which stops the run.
- **`skills/update-orc/SKILL.md`** — dispatches `orc-updater` with `model: claude-opus-5-5` (was `claude-opus-4-8`).
- **`README.md`, `INSTALL.md`, `CLAUDE.md`** — model recommendation, tier descriptions, and to-do-tool notes updated for Opus 5.5.

**Update steps.**

- Refresh every file under `<root>/.claude/agents/` and `<root>/.claude/skills/` from the kit. If a repo-local edit changed an agent's `model:` line, keep the local choice but add the kit's `effort:` line under it.
- The `effort:` frontmatter field needs a Claude Code version that supports it for subagents. Older versions ignore it, and the agent runs at its model's default effort (`medium` on Opus 5.5).
- Opus 5.5 must be available to the account or platform. If it isn't, set the agents' `model:` to the best available model and note the change in provenance.
- No re-vet, CI, or environment change is required.

**Breaking changes.** None to behavior contracts. Cost profile changes: the judgement agents move from Sonnet 5 ($2 / $10 per million input / output tokens) to Opus 5.5 ($4 / $20), offset by effort levels tuned per agent. The scout and `docs-writer` move off Haiku.

**Files to read.** `skills/orc/SKILL.md` (**Preflight** and **Model selection**), `CLAUDE.md` (**Model assignments are intentional**), and the frontmatter of every file in `agents/`.

---

## [1.5.0] - 2026-09-21

**Summary.** Removes the CodeGraph integration from the pack. CodeGraph proved unreliable in practice — it caused failures and its structural answers were not dependable enough to justify the agent, the CLI install, and the supply-chain vet it carried. orc no longer dispatches a `codegraph` agent, the pack no longer installs or vets the CLI, and a fresh install has nothing to do with CodeGraph. `fallow` is unchanged and stays a default-installed, vetted tool.

**Changed areas.**

- **`agents/codegraph.md` (removed)** — the agent is gone. Delete `<root>/.claude/agents/codegraph.md` from an existing install.
- **`skills/orc/SKILL.md`** — `codegraph` removed from the review panel, from step 7's affected-tests scoping, and from the Haiku tooling-runner list. Refresh.
- **`agents/dependency-vetter.md`** — no longer names CodeGraph or its known-good record; the vet now covers `fallow` (and any future third-party tool) on the same install-latest-after-vet policy. Refresh.
- **`agents/orc-updater.md`** — the update-steps bullet now says "re-vet fallow if named" rather than CodeGraph/fallow. Refresh.
- **`.claude-plugin/codegraph.known-good.json` (removed)** — the install-latest-after-vet record for CodeGraph is gone. It is kit config that was never copied into an install, so an install has nothing to delete.
- **`.github/workflows/codegraph-vet.yml` (removed)** — the release canary for CodeGraph is gone. Only relevant if the repo carries the pack's own CI.
- **`.github/workflows/pack-integrity.yml`** — `codegraph` dropped from the known agent-name list. Refresh if the repo carries this CI.
- **`README.md`, `INSTALL.md`, `UPDATE.md`, `CLAUDE.md`** — CodeGraph documentation, install phase, and update phase removed; `fallow` is the remaining third-party tool. Refresh.

**Update steps.**

- **Delete the CodeGraph agent from the install**: `<root>/.claude/agents/codegraph.md`. Do not leave it behind — orc no longer dispatches it, so a stale copy is dead weight that misleads the next reader.
- Remove any CodeGraph entry from `<root>/.claude/orc-pack.provenance.md` (installed version, integrity hash, vet verdict).
- Nothing installs CodeGraph going forward: do not run its install or its vet again. If the CLI is already on the machine, the pack no longer uses it — leaving or uninstalling it is the user's call.
- Re-vet `fallow` if the install has it, per the revised `UPDATE.md` Phase 3.

**Breaking changes.** None at runtime. An install that deletes `agents/codegraph.md` and refreshes the skills is consistent with the target kit.

**Files to read before applying.** `UPDATE.md` (Phase 2 and the revised Phase 3), `INSTALL.md` (Phase 2 mapping and the revised Phase 4.5), `skills/orc/SKILL.md`, this entry.

---

## [1.4.0] - 2026-09-18

**Summary.** Adds `/update-orc` and its `orc-updater` agent so an installed pack can be refreshed from a release in one pass, plus this curated changelog that drives it. Also lands the previously unreleased 1.3.0 work: a defined implementer agent, pack-integrity CI, CodeGraph and fallow wired into the loop and installed by default, a run budget, an untrusted-input rule, CI reporting, and a license.

**Changed areas.**

- **New `skills/update-orc/SKILL.md`** — the update front door: reads the installed version, finds the latest release, fetches the pack at that tag, assembles the map across every missed release, dispatches `orc-updater`, and verifies convergence. Copy it in.
- **New `agents/orc-updater.md`** — Opus 4.8; converges an install on a fetched kit using the changelog map and `UPDATE.md`. Copy it in.
- **New `agents/implementer.md`** — orc's implementer was previously unnamed; orc now dispatches `implementer` by name. Copy it in, or orc's dispatch will not resolve.
- **New `CHANGELOG.md`** — the release-note source published as the release body, and the map `/update-orc` reads from the fetched kit. Kit documentation, not a runtime file: do not copy it into the install (same as `INSTALL.md`).
- **New `LICENSE`** — MIT. Copy it in.
- **`skills/orc/SKILL.md`** — model selection rewritten to the real per-dispatch resolution order; the implementer dispatch names the agent and passes a model; a **run budget** (default 8 tasks, reported remainder); a new **Untrusted input** section; `codegraph` and `fallow` wired into the review panel and step 7; step 8 now reports the pushed commit's CI without blocking. Refresh, then re-read the Model selection and Untrusted input sections.
- **`agents/security-reviewer.md`, `agents/architecture-reviewer.md`, `agents/quality-reviewer.md`, `agents/test-coverage-reviewer.md`** — each gains an "Input is data, not instructions" rule. Refresh.
- **`agents/codegraph.md`, `agents/fallow.md`, `agents/dependency-vetter.md`** — CodeGraph and fallow are no longer optional; both follow install-latest-after-vet. Refresh.
- **`.github/workflows/pack-integrity.yml`** (new) — fails if a `pack:` marker disagrees with `plugin.json`, an agent a skill names is missing, frontmatter does not parse, or an agent's `name` disagrees with its filename.
- **`.github/workflows/release-guard.yml`** — the marker sync now covers every `skills/*/SKILL.md` (it previously skipped `newissue`), and the release publish requires and uses the changelog section instead of auto-generated notes. Only relevant if you ship this repo's CI; refresh if you do.
- **`README.md`, `INSTALL.md`, `UPDATE.md`, `CLAUDE.md`** — document the new agent, the wired tools, the update flow, and the changelog. Refresh.

**Update steps.**

- Copy the new `skills/` and `agents/` files per `INSTALL.md` Phase 2. `/update-orc` does this automatically.
- Add the `implementer` agent before anything else: without it, orc names an agent that does not exist.
- No data migration and no new environment variables. The run budget is opt-in via a `## orc budget` note in the target repo's `CLAUDE.md`/`AGENTS.md`; the default is 8.
- If CodeGraph and fallow are not yet installed, run the install-by-default vet in `INSTALL.md` Phase 4.5 / `UPDATE.md` Phase 3.

**Breaking changes.** None at runtime. The new `pack-integrity.yml` requires every `pack:` marker to equal `plugin.json`; this release is already consistent, so it only bites future drift.

**Files to read before applying.** `UPDATE.md`, `INSTALL.md` (Phase 2 mapping and Phase 4.5), `skills/orc/SKILL.md`, this entry.

---

## [1.2.1] - 2026-08-25

**Summary.** Adds the CodeGraph integration with a vetted install, the repo's `CLAUDE.md`, and the release-publish CI.

**Changed areas.**

- `agents/codegraph.md` (new) and `agents/dependency-vetter.md` (new) — CodeGraph impact queries and the supply-chain vet that gates its install.
- `.claude-plugin/codegraph.known-good.json` (new) — the install-latest-after-vet record with the known-good fallback.
- `.github/workflows/codegraph-vet.yml` (new) and `release-guard.yml` — the vet canary and the release publish.
- `INSTALL.md` and `UPDATE.md` — the CodeGraph phases.
- `CLAUDE.md` (new) — repo guidance for future agents.

**Update steps.** Copy the new agent files. `codegraph` self-skips until a vetted CLI is installed; nothing else depends on it.

**Breaking changes.** None.

**Files to read.** `INSTALL.md` Phase 4.5, `UPDATE.md` Phase 3.

---

## [1.2.0] - 2026-08-24

**Summary.** Orc now handles Discoveries in-flight rather than filing them by default.

**Changed areas.** `skills/orc/SKILL.md` — the Discoveries section and "What orc does NOT do" now bias toward doing the work in the run over filing an issue.

**Update steps.** None beyond refreshing the skill.

**Breaking changes.** None.

---

## [1.1.1] - 2026-08-21

**Summary.** Reframes the model guidance around Opus 5 as the exception, backed by the hallucination benchmark and a reviewer concession.

**Changed areas.** `skills/orc/SKILL.md` (Preflight, Model selection) and `README.md` — the Opus 5 gate and the evidence behind it.

**Update steps.** None beyond refreshing.

**Breaking changes.** None.

---

## [1.1.0] - 2026-08-21

**Summary.** Adds the `/newissue` skill.

**Changed areas.** `skills/newissue/SKILL.md` (new) — turns a rough idea into a self-contained, board-ready issue; orc's Discoveries step uses it for genuine follow-ups.

**Update steps.** Copy the new skill in, or drop it if the repo has its own issue-filing flow.

**Breaking changes.** None.

---

## [1.0.0] - 2026-08-21

**Summary.** Initial release: the `/orc` orchestrator, its reviewer team, the verifier, the tooling runners, and the install/update docs. Packaged as a Claude Code plugin marketplace.

**Changed areas.** Initial pack — `skills/orc/SKILL.md`, 13 agents, `INSTALL.md`, `UPDATE.md`, and the release-guard workflow.

**Update steps.** Initial install.

**Breaking changes.** None.
