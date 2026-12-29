# Delivery and runtime

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

These views cover how code reaches production and what it does once there. Pipeline and branching diagrams are drawn; traces, flame graphs and dashboards should come from real measurements.

## Pipeline

**Answers:** what must pass before code ships, and what happens when it doesn't?

**Draw it when:** setting up CI, or when people ask why a deploy is stuck.

```mermaid
flowchart TB
    push(["Push to PR"]) --> lint["Lint and types"]
    push --> unit["Unit tests"]
    lint --> build["Build image"]
    unit --> build
    build --> e2e["End-to-end tests<br/>on preview"]
    e2e --> gate{"Review<br/>approved?"}
    gate -->|"yes"| stage["Deploy staging"]
    gate -->|"changes asked"| push
    stage --> smoke{"Smoke test<br/>passes?"}
    smoke -->|"yes"| prod(["Deploy production"])
    smoke -->|"no"| back["Roll back,<br/>alert author"]
```

- Show parallel steps side by side, so the slow path is visible.
- Mark human approvals as decisions, and always draw the rollback.

## Branching

**Answers:** where do I branch from, and where does my work merge?

**Draw it when:** writing a contributing guide, or explaining hotfixes.

```mermaid
gitGraph
    commit id: "v1.4.0" tag: "v1.4.0"
    branch dev
    commit id: "setup"
    branch feature/holds
    commit id: "add holds"
    commit id: "expire holds"
    checkout dev
    merge feature/holds
    checkout main
    branch hotfix/tax
    commit id: "fix tax"
    checkout main
    merge hotfix/tax tag: "v1.4.1"
    checkout dev
    merge main
    checkout main
    merge dev tag: "v1.5.0"
```

- Show the policy with one feature and one hotfix, not real history.
- Include the step people forget: merging the hotfix back into `dev`.

## Trace waterfall

**Answers:** where did the time go in this one request?

**Use it when:** something is slow and several services or queries are involved. The browser's Network panel is the same picture for page loads.

```mermaid
gantt
    title POST /bookings, 480 ms
    dateFormat x
    axisFormat %L ms
    section API
    POST /bookings          :0, 480
    validateDates           :0, 5
    quoteStay               :5, 65
    section Database
    SELECT rates            :10, 60
    INSERT hold             :65, 90
    section Payment
    POST /charges           :95, 465
```

- Get it from tracing tools. [OpenTelemetry](https://opentelemetry.io/docs/concepts/signals/traces/) is the common standard: each bar is a span, linked to the span that started it.
- Look for one long bar, a staircase of calls that could run in parallel, and many tiny identical bars (an N+1 query).

## Flame graph

**Answers:** which functions use the CPU, across many samples?

**Use it when:** one process is busy and a trace shows no slow outside call.

```text
Made-up profile. Each box sits on the function that called it.
Width = share of samples. Left to right is not time.

+--------------------------+
| new DateTimeFormat   42% |  <- widest top edge: fix this first
+--------------------------+-+------------+
| formatDates            45% | photos 20% |
+----------------------------+------------+-+------------+
| renderPage                            70% | load   20% |
+-------------------------------------------+------------+----+
| handleRequest                                          100% |
+-------------------------------------------------------------+
```

- Look for wide boxes with nothing on top of them: that is where the CPU was working. [Brendan Gregg's page](https://www.brendangregg.com/flamegraphs.html) explains how to read them in depth.
- Some tools, including browser profilers, hang the picture upside down or put time on the horizontal axis. Check before reading.
- Compare before and after a fix with the same workload.

## Dashboard charts

**Answers:** is it healthy now, and what changed?

| Question                                  | Chart                                                           |
| ----------------------------------------- | --------------------------------------------------------------- |
| How busy, how slow, how broken over time? | Lines for requests, latency and error rate, with deploys marked |
| How slow for the unlucky users?           | p50, p95 and p99 lines, never the average alone                 |
| How are response times spread?            | Histogram, or a heatmap over time                               |
| Where do people drop out?                 | Funnel                                                          |
| Which pages or queries cost most?         | Sorted horizontal bars                                          |
| How full is it?                           | Line against its limit                                          |

- Start each axis at zero for bars. Label units and the time zone.
- Put the three or four charts that decide "page someone or not" at the top.
