# Review bench

A private test of `/orc-review`. It reviews 25 public pull requests from [ReviewBench](https://github.com/review-bench/ReviewBench), whose problems experts have already confirmed, and reports what the reviews caught, what they missed, and which reviewer to improve next. Run it when you change how reviews work.

This folder never ships with the pack, and nothing here is published. Results stay on your machine, in `bench/results/`, which git ignores.

## Before you start

You need Node 24 or later, git, and [Podman](https://podman.io).

1. **For the reviews,** run `claude setup-token` and save the token it prints, on one line, in `~/.orc-bench/claude-token`. Reviews draw on your Claude plan's limits. Nothing is billed.
2. **For the scores,** create an API key with a spending limit in the Claude Console, and save it in `~/.orc-bench/judge-key`. Only the judge uses it, and the API bills it.

Both files sit outside the repo. Never put either value in it.

## Run it

```bash
node bench/run.mjs --setup A --pr 0     # one pull request, one setup: start here
node bench/run.mjs                      # everything that has no result yet
node bench/score.mjs --check            # confirm the judge can read the findings; no key needed
node bench/score.mjs                    # score every setup that has results
node bench/report.mjs                   # write bench/results/report.md
```

**Measure one review before you run them all.** Note your weekly usage with `/usage`, run the first command, and check `/usage` again. The three setups need 75 reviews.

`run.mjs` also takes these options:

| Option                | What it does                                                            |
| --------------------- | ----------------------------------------------------------------------- |
| `--setup <A>`         | Runs only this setup. Repeat it for more.                               |
| `--pr <index or key>` | Runs only this pull request. Repeat it for more.                        |
| `--list`              | Shows what is done and what is waiting, without starting anything.      |
| `--concurrency <n>`   | Runs this many reviews at once. The default is 1. Each can use 8 GB.    |
| `--timeout <minutes>` | Stops a review that takes longer, and counts it as failed. Default: 90. |

**Stopping and carrying on.** Run the same command again, and it does only what has no result. When your plan's limit is reached, the run stops by itself with exit code 3, and never falls back to an API key. A failed review gives exit code 1, is named in the report, and runs again next time. To redo a finished review, delete its folder in `results/<setup>/reviews/` and its file in `results/<setup>/findings/`.

**Finish the report.** `report.mjs` ranks the three weakest areas from the scores. The judgment is yours: write what the results mean, and what to change, in `bench/results/conclusions.md`, and run `report.mjs` again to add it.

## The setups

| Setup | What it is                                                                     |
| ----- | ------------------------------------------------------------------------------ |
| A     | The pack as of 2.10.0                                                          |
| B     | A, plus only the whole-change reviewer that 2.11.0 added                       |
| C     | A, with every reviewer and the verifier that ran on Opus 5.5 moved to Opus 5.6 |

They are defined in `lib/setups.mjs`: a released version, an optional patch from `setups/`, and an optional `model` or `effort` for each agent. To test another change, add an entry there. In every setup, the session that runs the review is Opus 5.6 at `medium`, and `Containerfile` pins the Claude Code version. Change either one and the old results no longer compare.

## How it works

Each review runs in a new container. The code under review belongs to strangers, so the container has no route to the internet, and it never holds your token. All it can reach is a small proxy, which adds the token to each request and forwards only Claude's messages endpoint. Web search is off, so a reviewer can't look up the answers. The repo's own settings, hooks, MCP servers, and `/deep-review` are turned off.

Keep three limits in mind. Package installs fail, so the lint, type, and test checks don't run, and many verdicts are **Review incomplete**. The reviewers still read all the code. No repo has a project profile, so a project that has one may do better than these scores. And code that a reviewer runs could spend your plan's limits through the proxy, though it can't read your token.

What each run leaves in `results/<setup>/`:

- `findings/<key>.json`: the findings, in ReviewBench's format.
- `reviews/<key>/`: the full report, each reviewer's own report in `scratch/`, everything Claude Code printed in `stream.jsonl`, and the verdict, cost, and time in `review.json`.
- `scoring/`: the judge's scores, and its decision on each finding.

## Read the results with care

- **25 pull requests are a small sample.** A gap of a few findings doesn't show that one setup is better.
- **Don't tune a prompt to these 25 answers.** Fix the kind of problem a review missed, not the instance.
- **Use one judge for every setup.** The default is Claude Sonnet 5, which ReviewBench uses for its leaderboard. `score.mjs --model` changes it, and the report names it.

## Clean up

The fetched repos stay in Podman volumes, so a later run doesn't download them again. To remove them and the image:

```bash
podman volume rm $(podman volume ls --quiet --filter label=orc-bench=repo)
podman image rm orc-bench
```

## Tests

```bash
node --test "bench/tests/*.test.mjs"
```

They use a stand-in for Claude, and need neither Podman nor a token.
