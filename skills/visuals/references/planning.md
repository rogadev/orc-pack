# Planning and roadmaps

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

Planning pictures answer four things: why this work, what comes first, what waits on what, and whether it's on track. Use one for each, and link them to the tracker instead of copying tasks into them.

| What you need to decide or show      | Use                    |
| ------------------------------------ | ---------------------- |
| Why are we building this?            | Goal tree              |
| What comes first?                    | Impact and effort grid |
| What is the smallest useful release? | Story map              |
| Where are we heading?                | Now, next, later       |
| What must land by a date?            | Dated roadmap          |
| When does this release finish?       | Release plan           |
| What would delay the finish?         | Dependency map         |
| Where is work stuck today?           | Board                  |
| Will we finish on time?              | Burn-up chart          |
| What could go wrong?                 | Risk grid              |

## Goal tree

**Answers:** how does each piece of work connect to a result we want?

**Draw it when:** ideas pile up, or a client asks for a feature without saying why.

```mermaid
flowchart LR
    goal["Goal<br/>30% more completed bookings"]
    p1["Problem<br/>people lose the site while paying"]
    p2["Problem<br/>phone checkout is slow"]
    i1["Idea<br/>10-minute holds"]
    i2["Idea<br/>show time left"]
    i3["Idea<br/>one-tap pay"]
    t1(["Test<br/>holds at one park, 2 weeks"])
    goal --> p1
    goal --> p2
    p1 --> i1
    p1 --> i2
    p2 --> i3
    i1 --> t1
```

- Read left to right: goal, problem, idea, test. Product teams call this an opportunity solution tree.
- Give the goal a number. An idea that connects to no problem goes in the backlog, or the bin.

## Impact and effort grid

**Answers:** what should we do first?

**Draw it when:** there are more good ideas than time.

```mermaid
quadrantChart
    title Next up: impact against effort
    x-axis Low effort --> High effort
    y-axis Low impact --> High impact
    quadrant-1 Plan carefully
    quadrant-2 Do first
    quadrant-3 Fill gaps
    quadrant-4 Avoid
    Show time left: [0.18, 0.66]
    Site holds: [0.42, 0.9]
    One-tap pay: [0.62, 0.78]
    Group bookings: [0.85, 0.6]
    New icons: [0.25, 0.15]
    Custom themes: [0.75, 0.2]
```

- Position is a judgement, not a measurement. Compare items with each other, not against a scale.
- Whoever builds it places effort. Whoever knows the users places impact.

## Story map

**Answers:** what is the thinnest version that works from start to finish?

**Draw it when:** scoping a first release or a client quote. Steps run across the top, and each row down is a release.

| Release                    | Find a site    | Choose dates       | Pay            | Arrive                 |
| -------------------------- | -------------- | ------------------ | -------------- | ---------------------- |
| **1: works end to end**    | List of sites  | Date picker        | Card payment   | Email with site number |
| **2: fewer lost bookings** | Filter by park | Nearest open dates | 10-minute hold | Reminder email         |
| **3: nicer**               | Map view       | Flexible dates     | One-tap pay    | QR check-in            |

- Row 1 must have something in every column. A gap means the user can't finish.
- Cut scope by moving cards down, not by deleting columns.

## Now, next, later

**Answers:** where is this heading, without promising dates?

**Draw it when:** sharing direction with clients or a team while plans may still change. This is the safest default roadmap.

| Now: being built                                | Next: decided, not started              | Later: direction only |
| ----------------------------------------------- | --------------------------------------- | --------------------- |
| Site holds, so nobody loses a site while paying | One-tap pay, for faster phone checkout  | Group bookings        |
| Move to new hosting, to end weekend outages     | Automatic refunds, to cut support email | Loyalty pricing       |

- Write the result, not just the feature name.
- Detail fades to the right on purpose. Keep "Now" to what the team can really do at once.
- Review it monthly and say what moved.

## Dated roadmap

**Answers:** what lands around when, and which dates can't move?

**Draw it when:** there are real outside dates, such as a season, a contract or a launch.

```mermaid
gantt
    title Campsite Booking: January to May 2027
    dateFormat YYYY-MM-DD
    axisFormat %b
    tickInterval 1month
    section Booking
    Site holds                  :active, h, 2027-01-04, 6w
    Group bookings              :g, after h, 8w
    section Payments
    One-tap pay                 :p, 2027-02-15, 6w
    Automatic refunds           :r, after p, 6w
    section Platform
    Move to new hosting         :m, 2027-01-18, 8w
    section Fixed dates
    Summer booking opens        :milestone, s, 2027-04-01, 0d
```

- One lane per theme or team, and about two bars in each.
- Put fixed dates in their own lane, so everyone sees which are real.
- Work in weeks or months. Day-level bars on a six-month view are false precision.

## Release plan

**Answers:** what can run in parallel, what waits on what, and when is it done?

**Draw it when:** one release has real dependencies. Otherwise a board is enough.

```mermaid
gantt
    title Booking holds: release plan
    dateFormat YYYY-MM-DD
    axisFormat %b %d
    section Data
    Add hold columns        :done, a, 2027-01-04, 2d
    Backfill                :b, after a, 3d
    section API
    Hold endpoint           :c, after a, 4d
    Expiry job              :d, after c, 2d
    section Web
    Countdown in checkout   :e, after c, 3d
    section Release
    Go live                 :milestone, m, after e, 0d
```

- Use `after` links instead of typed dates, so one slip moves everything behind it.
- Add `excludes weekends` under `dateFormat` to count working days only.
- Keep it to about ten bars. Detail belongs in the tracker.

## Dependency map

**Answers:** which tasks decide the finish date, and which have slack?

**Draw it when:** people or agents will work in parallel, or a date is tight.

```mermaid
flowchart LR
    a["Schema<br/>2 days"] --> b["Hold API<br/>4 days"]
    a --> c["Backfill<br/>3 days"]
    b --> d["Expiry job<br/>2 days"]
    b --> e["Checkout UI<br/>3 days"]
    c --> f(["Launch<br/>day 9"])
    d --> f
    e --> f
    classDef crit fill:#ffd9d6,stroke:#b3261e,color:#1a1a1a,stroke-width:2px
    class a,b,e,f crit
```

- The longest chain (red here) is the critical path: 2 + 4 + 3 = 9 days. A day lost there delays launch.
- Backfill has four days of slack and the expiry job has one.
- Tasks with no line between them can run at the same time. If they touch the same files, add a line.

## Board

**Answers:** what is in progress, and where is it piling up?

**Use it when:** work is under way. Keep the real one in GitHub Projects, Jira or similar.

```mermaid
kanban
    ready[Ready]
        t1[Expiry job]
        t2[Hold email copy]
    doing[Doing, limit 2]
        t3[Hold API]
        t4[Checkout countdown]
    review[In review, limit 2]
        t5[Hold columns]
    done[Done]
        t6[Hold rules agreed]
```

- Set a limit on the middle columns. When one is full, help finish something before starting more.
- Blocked work stays in its column with a mark, so the wait is visible.

## Burn-up chart

**Answers:** are we getting closer, or is the target moving?

**Use it when:** work runs for several weeks and someone asks for a finish date.

```mermaid
xychart-beta
    title "Site holds: done against total scope"
    x-axis "Week" [1, 2, 3, 4, 5, 6]
    y-axis "Tasks" 0 --> 30
    line [20, 20, 24, 24, 26, 26]
    line [2, 6, 10, 15, 19, 23]
```

- The upper line is total scope and the lower one is finished work. Here scope grew from 20 to 26 while about four tasks were finished each week.
- It beats a burn-down chart when scope changes, because added work shows as its own line.

## Risk grid

**Answers:** what could hurt this plan, and what are we doing about it?

**Draw it when:** starting anything with an outside dependency, a migration or a fixed date.

|              | Small harm                                         | Serious harm                                                   |
| ------------ | -------------------------------------------------- | -------------------------------------------------------------- |
| **Likely**   | Card errors confuse people: test the wording early | Scope grows before April: agree the cut list now               |
| **Unlikely** | Email provider is slow: retry from the queue       | Migration loses holds: rehearse on a copy, keep the old column |

- Give every item an action, and top-right items an owner too.
- Tackle the scariest unknown first, with a short experiment, before building the easy parts.

## Template: one-page plan

```text
# <Project>: plan

Goal: <result, with a number and a date>
Not doing: <what is out>

## Now / Next / Later
| Now | Next | Later |
| --- | ---- | ----- |

## Release 1
Done when: <what a user can do from start to finish>
<dependency map or release plan, if anything waits on anything>

## Fixed dates
- <date>: <what, and who set it>

## Risks
- <risk>: <what we're doing about it, who>

## Changed since last time
- <what moved, and why>
```
