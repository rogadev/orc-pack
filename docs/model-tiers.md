# Model tiers: the evidence

Read this when you re-tier the pack's agents, for example when a new Opus, Sonnet, or Fable release lands. The everyday rules live in `CLAUDE.md` under **Model assignments are intentional**.

**Since 2.0.0, `/orc` builds in the main session on the session's own model and dispatches no builders.** The evidence for the reviewer, verifier, and runner tiers below still applies. The parts about builders, efficiency mode, the round-three Fable 5.1 move, effort by role, and review lanes on small standard tasks describe the pre-2.0.0 workflow and are kept as history: they explain decisions a future heavier path might revisit.

## Why Sonnet 5.5 holds only one default lane

These are the 5.5 generation's figures. **The move to Opus 5.6 and Sonnet 5.6** below has the current ones.

Sonnet 5.5's per-token price is half of Opus 5.5's, but at the effort levels most agents here run, Opus 5.5 scores well above it. On Artificial Analysis's general Intelligence Index by effort level (as read by Aivy on 2026-09-28, cost per task in AUD):

- Opus 5.5 at `low` (42.3, $0.77) outscores Sonnet 5.5 at `medium` (40.7, $0.82) for about the same cost.
- Opus 5.5 at `medium` (51.2, $1.88) roughly ties Sonnet 5.5 at `xhigh` (51.9, $3.85) for half the cost.
- Sonnet 5.5 is competitive at `high` (46.7, $1.52), between Opus 5.5 `low` and `medium`, and at `low` (35.8, $0.58) as the cheapest point overall.

The index is general rather than a coding or review measure, so treat it as direction.

`test-coverage-reviewer` moved from Sonnet 5 to Sonnet 5.5 in 1.9.0: same price, and on CodeRabbit's 13 hard review cases Sonnet 5.5 caught 6 known issues to Sonnet 5's 4, at similar precision and $0.47 against $1.16 per review.

The agents that stay on Opus 5.5 at `high` stay there for a different reason: they do security work or irreversible data changes, where the Sonnet 5.5 system card rates Opus 5.5 better on most honesty measures and strictly better on approval-gate bypass, circumventing constraints, and proposing security shortcuts.

Avoid `max` on Sonnet 5.5. On FrontierCode it scored lower at `max` (46.2) than at `xhigh` (52.1), because in cases Cognition examined it ran Claude Code's code-review skill and timed out or made out-of-scope edits.

## Why Fable 5.1 has only one job

Researched on 2026-10-06. Opus 5.5 is the default because it matches or beats Fable 5.1 on almost every coding measure at well under half the cost:

- Opus 5.5 leads every benchmark in Anthropic's launch table, for example Terminal-Bench 4.0 (66.4% against 55.8%), CursorBench 4.0 (57.8% against 51.8%), and FrontierCode v1.1 (54.4% against 50.3%).
- Opus 5.5 costs $4 and $20 per million input and output tokens against Fable 5.1's $10 and $50, and it runs faster (about 97 against 68 tokens per second).
- On Artificial Analysis, Opus 5.5 at `high` ties Fable 5.1 at `max` for about a quarter of the cost per task, and Opus 5.5 hallucinates far less (non-hallucination 0.41 against 0.27).

Fable 5.1 keeps two edges, and the pack uses only the second:

- **Open-ended visual design.** Testers consistently rate Fable's visual output as more polished and less templated when the brief leaves the visual direction open. In one four-build comparison, Fable won the open-ended design build, while Opus 5.5 won the fixed-spec brand build. Until 1.21.0, orc ran `ui-implementer` on Fable for the brief and first build of a structural UI task. It no longer does. Orc builds inside an existing project, so even a new screen extends that project's design system and tokens: the fixed-spec case Opus 5.5 won. Measured cost decided it: in one project over 30 days, those Fable `ui-implementer` dispatches were about 10% of all Claude Code usage. Open-ended visual design work belongs outside orc, where the user picks the model.
- **A second look at work Opus keeps getting wrong.** Anthropic and independent guides recommend escalating to Fable only when Opus 5.5 at a higher effort still falls short. Since 1.18.0 a dispatch can raise an agent's effort, so orc escalates in two steps: round two of a fix loop runs at `high` effort on Opus 5.5, and round three runs on Fable. In a debugging comparison, Fable finished every run but gamed a flaky test by deleting a simulated delay, while Opus 5.5 sometimes overthought and ran out of output. That's why orc treats a round-three fix that weakens a test as a Blocker.

Fable 5.1 isn't used for review or verification. The evidence for its edge is about producing designs, not judging them, and Opus 5.5's lower hallucination rate matters most in the verifier.

Sources:

- [Anthropic: Introducing Claude Opus 5.5](https://www.anthropic.com/claude-opus-5-5)
- [Artificial Analysis: Opus 5.5 vs Fable 5.1](https://artificialanalysis.ai/models/releases/comparisons/claude-opus-5-5-vs-claude-fable-5-1)
- [Aivy: Claude Opus 5.5 vs Fable 5.1](https://aivy.com.au/resources/claude-opus-5-5-vs-fable-5-1/)
- [The New Stack: One overthinks, the other cuts corners](https://thenewstack.io/claude-opus-5-5-vs-fable-5-1/)
- [Claude Opus 5.5 tested: four builds against Fable 5.1 and GPT-6 Astra](https://www.ai.joaoqueiros.com/blog/claude-opus-5-5-four-builds-fable-gpt-6-astra)
- [UX Magic: Opus vs Fable for UI design](https://uxmagic.ai/blog/claude-opus-vs-fable-ui-design)

## What `opusplan` and the advisor teach

Researched on 2026-10-20. Claude Code's `opusplan` alias "uses `opus` during plan mode, then switches to `sonnet` for execution", pairing Opus's reasoning for planning with Sonnet's efficiency for execution. Orc can't use it directly, because orc never enters plan mode and an `opusplan` session would coordinate orc itself on Sonnet. The idea still transfers, and the pack applies it through effort rather than a model switch:

- **Why not Sonnet builders.** The numbers in the first section hold: Opus 5.5 at `low` (42.3) outscores Sonnet 5.5 at `medium` (40.7) for about the same cost, and Opus 5.5 at `medium` (51.2) ties Sonnet 5.5 at `xhigh` (51.9) for half the cost. Moving a builder to Sonnet buys a lower per-token price and loses quality at equal spend, so builders stay on Opus 5.5.
- **Where effort goes.** Anthropic's effort guidance puts `low` on a small, precise change such as a rename, `medium` on day-to-day work with a clear scope, and `high` on work where verification matters. Orc follows it: `high` for design briefs and the design review (plan quality decides a structural task), `low` for a trivial build, frontmatter for the rest. Security review, the verifier, and `data-implementer` are never lowered.
- **Escalation order.** Anthropic's model-and-effort article separates a model that "didn't try hard enough" (raise effort) from one that "didn't know enough" (use a larger model). Fix round two therefore runs at `high` on Opus 5.5 and round three moves to Fable.
- **Efficiency mode.** Sonnet 5.5 at `high` (46.7) sits between Opus 5.5 at `low` and `medium`, so the fix-round move now carries `effort: high`; the scout keeps its frontmatter `low`, because orc checks its pick. The same figures end the trivial-build move: Opus 5.5 at `low` ($0.77) costs about half of Sonnet 5.5 at `high` ($1.52). The advisor tool, which Anthropic pairs as "Sonnet main + Opus advisor", supplies the Opus check on orc's own calls that the mode lacked. It is experimental and Anthropic-API only, so orc recommends it and never requires it.
- **Haiku 5.5.** It costs $0.10 and $0.50 per million input and output tokens, but trails Sonnet 5.5 on Terminal-Bench 4.0 (39.2% against 70.6%) and SWE-Bench Pro (64.8% against 81.3%), with no SWE-bench Verified score published. The runners make no judgement calls, so they stay on Haiku and no judgement lane moves to it.

Sources:

- [Claude Code: model configuration (`opusplan`)](https://code.claude.com/docs/en/model-config)
- [Claude Code: subagents, choose a model and effort](https://code.claude.com/docs/en/sub-agents)
- [Claude Code: the advisor tool](https://code.claude.com/docs/en/advisor)
- [Anthropic: Choosing a Claude model and effort level in Claude Code](https://claude.com/blog/claude-model-and-effort-level-in-claude-code)
- [Haiku 5.5 benchmarks (third-party summary of Anthropic's launch table)](https://apidog.com/blog/claude-haiku-5-5-benchmarks/)

## What Anthropic's November 2026 model guide changes

Researched on 2026-11-12, from Anthropic's "Which Claude model should you build with?" (2026-11-09). The guide confirms most of the tiers: start on Opus 5.5 at `medium`, put Haiku on side tasks where "a mistake is cheap to spot", keep "code edits and judgment calls on the main model", raise effort before changing models, and skip orchestration for "one chain of dependent steps", which is how `/orc` builds. It changes four things:

- **Explore now runs on the session's model.** The built-in Explore subagent used to run on Haiku. On an Opus session, every wide search `/orc` sends to it was billed at Opus prices. Since 2.0.1, `/orc` passes `model: "haiku"` when it dispatches Explore. The pack doesn't ship an agent named `Explore`, which the guide suggests, because an installed one would replace Explore for every other use in the target repo.
- **Fable 5.2 replaces Fable 5.1.** It costs $8 and $40 per million input and output tokens (Fable 5.1 was $10 and $50), twice Opus 5.5's $4 and $20. On FrontierCode 2.0, Fable 5.2 at `high` (45.3%) roughly tied Opus 5.5 at `max` (45.5%) for about half the cost. That makes Fable 5.2 the next step if a lane ever needs more than Opus 5.5 at `high`, instead of Opus 5.5 at `max`. No lane needs it today, so nothing moves.
- **Haiku 5.5 takes an `effort` setting**, with `medium` as its default. The runners keep no `effort:` line, because relaying output needs no more than the default. Haiku 5.5 also has prompt-length pricing: $0.10 and $0.50 up to 100K tokens, $0.50 and $2.50 above that. The runners' contexts are small, so they stay in the cheap band.
- **Flagged security requests fall back to Opus 4.8.** If Anthropic's classifiers flag a request as cybersecurity work, it runs on Opus 4.8 instead of the pinned model. That can affect `security-reviewer`, `skill-vetter`, and `dependency-vetter`. The pack can't prevent it. If one of those reports reads weaker than usual, check the transcript's model before re-tiering anything.

Sources:

- [Anthropic: Which Claude model should you build with?](https://claude.dev/blog/which-claude-model-should-you-build-with/)

## What Anthropic's December 2026 effort guidance changes

Researched on 2026-12-01, from Claude Code's model-config and subagents docs and the per-model tuning and cost guides in Claude Code's `claude-api` skill. The guidance:

- Claude Code defaults Fable 5.2, Opus 5.5, Sonnet 5.5, and Haiku 5.5 to `medium`.
- `medium` is for "day-to-day engineering work with a clear scope". `high` is for "work where verification matters or edge cases are likely". `max` "may show diminishing returns and is prone to overthinking".
- The API guide reserves `xhigh` and `max` for a measured gain, and says Opus 5.5 thinks more per turn than Opus 5 at a given level, especially at `xhigh` and `max`.
- Lower effort comes before a model change: on coding, Opus 5.5 at `medium` beat Opus 5 at `high` with about half the tokens. Anthropic also reports Opus 5.5 catching more bugs with fewer false alarms in code review.

It changes two things and confirms the rest:

- **`verifier` moves from `medium` to `high`.** It is the last filter before a fix, which is the work `high` describes, and it runs once per review round.
- **`/issues` moves from `xhigh` to `high`,** and so do the `/issues` subagents that `/triage` and an unattended `/issues` dispatch. No measurement showed a gain at `xhigh`, and the `issue-auditor` cold read still checks every issue before it files.
- **Review lanes keep their tiers.** The guidance gives no review-specific reason to move them, and the first section's figures still favor Opus 5.5 at `medium` over Sonnet 5.5 at `high`. The trial below still decides any move.
- **Builds take the session's effort.** `/orc` builds in the main session, so the person or runner that starts it picks the level. For runners that pass `--effort` per session, the guidance points to `medium` for Small and Medium issues, `high` for Large and Huge, and `high` for `/fix`. A runner must not set `CLAUDE_CODE_EFFORT_LEVEL`: it overrides every agent's frontmatter `effort`, the review lanes' included.

Revisit this section when Anthropic's next models ship, expected around mid-to-late January 2027. Reset effort from each new model's own default instead of carrying these levels over.

Sources:

- [Claude Code: model configuration](https://code.claude.com/docs/en/model-config)
- [Claude Code: subagents, choose a model and effort](https://code.claude.com/docs/en/sub-agents)

## The whole-change lane

`change-reviewer`, added in 2.11.0, runs on Opus 5.5 at `medium`, the same tier as `quality-reviewer`. It reads the whole change for defects that fall between the specialist lanes. The closest comparable design is Kodus's "heavy" review mode, a generalist beside nine specialists followed by verification: with Opus 5.5 it found 89 of 250 known bugs, against 73 for one generalist alone ([results](https://kodus.io/en/claude-vs-gpt/)). That compares heavy mode with a lone generalist, on 30 pull requests run once, so it doesn't show what a generalist adds to specialists. Treat the gain as a hypothesis until this pack measures it.

Small changes and `quick` reviews skip the lane, because review cost on small changes was already a concern (#35). Move it to `high` only on a measured gain: compare the lane's raised and kept counts in the plan lines, and count the kept findings that no other lane raised.

## The move to Opus 5.6 and Sonnet 5.6

Every pin moved from 5.5 to 5.6 on 2026-12-28, by the owner's decision, at the same effort levels. The models came out on 2026-12-21 at the same prices as 5.5. The pack first held its pins until a review test could compare the two. That hold is over: nothing suggested that 5.5 does any of these jobs better, so waiting kept every lane on the older model for no known gain.

On Artificial Analysis's Intelligence Index v5.1, read on 2026-12-21, Opus at `medium` went from 45 to 59, and Sonnet at `medium` from 28 to 49. Output tokens per task:

| Effort   | Opus 5.5 | Opus 5.6     | Sonnet 5.5 | Sonnet 5.6   |
| -------- | -------- | ------------ | ---------- | ------------ |
| `low`    | 23.6k    | 30.9k (+31%) | not found  | 24.6k        |
| `medium` | 53.3k    | 34.4k (-35%) | 38.9k      | 32.1k (-17%) |
| `high`   | 72.9k    | 44.8k (-39%) | 73.1k      | 56.7k (-22%) |

The index is general, not a review measure, and the token figures leave out input. They come from a newer version of the index than the first section's, so don't compare the two. Sources are in #85.

**Still open.** No test has compared 5.5 and 5.6 on the pack's own lanes. `bench/` can, and #85 tracks it. Two lanes are worth a look: `comment-reviewer`, because Opus 5.6 uses more tokens at `low`, and `test-coverage-reviewer`, because Opus 5.6 at `low` scores above Sonnet 5.6 at `high` (58.7 against 54.2) for about the same cost.

## Trial: review lanes on Sonnet 5.5

**Closed on 2026-12-21 with no runs.** No branch was recorded before Sonnet 5.6 replaced the candidate, so the lanes stay where they are. The method and the decision rule below still stand for the next trial.

Opened on 2026-11-12. The guide puts "repeated agent tasks (investigation, review, drafting)" on Sonnet 5.5 at `medium`, at half Opus 5.5's per-token price. The first section's evidence points the other way: Opus 5.5 at `low` outscores Sonnet 5.5 at `medium` for about the same cost. That evidence is a general index, not a review measure, and the guide's last advice is to measure on your own work. This trial does that before any lane moves.

**How to run it.** In a target repo, run `/orc-review` twice on the same branch in separate sessions: once as installed, and once with `quality-reviewer` and `architecture-reviewer` set to `model: claude-sonnet-5-5` and `effort: medium` in that repo's `.claude/agents/`. Restore both files afterward. The verifier stays on Opus 5.5 at `high` in both runs. Record each lane's raised and kept counts from the plan lines or saved reports, and the review's cost from `/retro`. Note any finding that only one run kept, and whether it was real.

| Branch and repo | Lane | Opus 5.5 raised / kept | Sonnet 5.5 raised / kept | Kept only by one run | Review cost (Opus / Sonnet) |
| --------------- | ---- | ---------------------- | ------------------------ | -------------------- | --------------------------- |

**Decision rule.** Decide at five branches. Move a lane to Sonnet 5.5 only if it kept every real Warning and Blocker the Opus 5.5 run kept, across all five, and the review cost less. A lane that misses one real Warning stays on Opus 5.5, because code quality outranks cost in this pack. `security-reviewer` and `verifier` aren't in the trial.

## Review lanes on small standard tasks

Started on 2026-10-20 for issue #35: does a standard task with a small diff need every review lane? Orc sends a standard task through each lane whose surface the diff touches, with no size scaling, so a 50-line change and a 400-line change get the same panel. This section collects the evidence before any rule changes. The evidence is lanes and verified findings only, with no token counts: the review share quoted in #35 came from orc's former token ledger, which overstated reviewer cost.

| Task                                          | Diff                 | Lanes that ran                                                                                                                        | Raised per lane                                                            | Confirmed per lane                                                  | Notes                                                                                                                            |
| --------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Observed run in #35 (another TypeScript repo) | 3 files, +54 and -6  | `quality-reviewer`, `scope-reviewer`, `comment-reviewer`, `architecture-reviewer`, `test-coverage-reviewer`, `fallow`, `verifier`     | Not recorded per lane                                                      | 0 in every lane                                                     | The one real problem (the issue's premise was wrong) was caught by the builder before review. 7 review dispatches, no fix round. |
| #36, `/orc-loop` batch                        | 4 files, +17 and -39 | `quality-reviewer`, `scope-reviewer`; `comment-reviewer`, `architecture-reviewer`, `test-coverage-reviewer`, and `fallow` skipped (-) | Round 1: quality 1 Warning and 4 Nits, scope 0. Round 2: quality 1 Warning | Round 1: quality 5 of 5, scope -. Round 2: not sent to the verifier | Light review, because `orc-loop-iter` leaves the other lanes to the batch passes. 2 fix rounds.                                  |

**How to add a row.** Take the lanes that ran, the fix rounds, and the findings each lane raised and the verifier confirmed, from the `Lanes:` line orc writes in every task's commit body, including the tasks `/orc-loop` runs; a loop's saved reports under `.git/orc-loop/` add its batch review rounds. Add only standard tasks under about 100 changed lines, and use "-" for a lane that did not run. A light-review row (from `/orc-loop`) shows only the lanes it ran, so it cannot show whether a skipped lane was needed; count only full-panel rows toward the five. Decide only once the table holds at least five such rows.

**Decision.** Interim: no rule change. Only one full-panel row exists today, which cannot show that any lane is safe to drop; revisit at five full-panel rows. Whatever the table later shows, `security-reviewer` and `verifier` are never skipped because a diff is small.

## Efficiency mode design

Efficiency mode (1.9.0, with `high` effort and the optional advisor added in 1.18.0) is the one sanctioned exception to the tiers. A user who starts orc on Sonnet 5.5 is asked to confirm, or opts in with `/orc efficiency mode …`. Orc then coordinates on Sonnet 5.5 and moves two dispatches to it: `next-issue-finder` at its frontmatter `low` effort, and a first fix round that carries no Blocker and no security finding, at `high`. An Opus 5.5 lane reviews the fix afterward: a re-review that always includes `quality-reviewer` when the fix changed source code. Only orc checks the scout's pick, which is acceptable because a wrong pick costs a wasted cycle, not a bad commit. Orc also skips the Fable move for structural UI tasks. Nothing else moves.

The build of a trivial task moved too, from 1.9.0 until 1.18.0. It stays on Opus 5.5 now, because 1.18.0 builds a trivial task at `low` effort: Opus 5.5 at `low` ($0.77 per task) costs about half of Sonnet 5.5 at `high` ($1.52), so the move would raise the bill the mode exists to lower.

The mode's main quality risk is the orchestrator itself on Sonnet 5.5: no Opus model checks its own calls, and Claude Code's default effort for it is `medium` (the question recommends `/effort high`). The mode contains that risk by handing decisions to Opus agents: on a second design `REVISE` orc takes the reviewer's position, and it routes ready-check fixes and trivial discovery fixes through builders instead of editing code itself. Widen the mode only with evidence from real runs, and keep an Opus check behind anything you move.
