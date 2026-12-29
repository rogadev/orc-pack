# Visual reference

The kinds of picture worth drawing when you build software, from system architecture to one function, plus screens, planning, desktop apps, games, and mods. Each link opens a drawn example you can copy, with when to use it and what to watch for.

These are the same pages the [`/visuals`](../skills/visuals/SKILL.md) skill works from, so what you see here is what your agent draws from.

## The zoom ladder

Start at the highest level where the reader is lost, and stop zooming once they aren't. At each level, choose whether to show what is there or what happens.

| Level               | Structure: what is there                                                                                                                                                                                                                          | Behavior: what happens                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Whole system**    | [System context](../skills/visuals/references/architecture.md#system-context), [Sitemap](../skills/visuals/references/ui.md#sitemap)                                                                                                              | [User flow](../skills/visuals/references/ui.md#user-flow), [Swimlane](../skills/visuals/references/flows.md#swimlane)                                                                                                 |
| **Running parts**   | [Containers](../skills/visuals/references/architecture.md#containers), [Deployment](../skills/visuals/references/architecture.md#deployment), [Trust boundaries](../skills/visuals/references/architecture.md#data-flow-with-trust-boundaries)    | [Sequence](../skills/visuals/references/flows.md#sequence), [Event flow](../skills/visuals/references/flows.md#event-flow), [Trace waterfall](../skills/visuals/references/runtime.md#trace-waterfall)                |
| **Inside one part** | [Components](../skills/visuals/references/architecture.md#components), [Module dependencies](../skills/visuals/references/architecture.md#module-dependencies), [Entity relationships](../skills/visuals/references/data.md#entity-relationships) | [State machine](../skills/visuals/references/flows.md#state-machine), [Game loop](../skills/visuals/references/desktop-and-games.md#game-loop)                                                                        |
| **One screen**      | [Wireframe](../skills/visuals/references/ui.md#wireframe), [Component tree](../skills/visuals/references/ui.md#component-tree-with-state)                                                                                                         | [Screen states](../skills/visuals/references/ui.md#screen-states)                                                                                                                                                     |
| **Type or module**  | [Class diagram](../skills/visuals/references/code.md#class-diagram)                                                                                                                                                                               | [Call graph](../skills/visuals/references/code.md#call-graph), [Flame graph](../skills/visuals/references/runtime.md#flame-graph)                                                                                     |
| **One function**    | [Memory sketch](../skills/visuals/references/code.md#before-and-after-memory-sketch), [Binary layout](../skills/visuals/references/desktop-and-games.md#binary-layout)                                                                            | [Function flowchart](../skills/visuals/references/code.md#function-flowchart), [Decision table](../skills/visuals/references/code.md#decision-table), [Value trace](../skills/visuals/references/code.md#value-trace) |

## Pick by question

| You need to answer                         | Draw                                                                                                                                                       |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What is this, and what does it connect to? | [System context](../skills/visuals/references/architecture.md#system-context)                                                                              |
| What runs, and how do the parts talk?      | [Containers](../skills/visuals/references/architecture.md#containers)                                                                                      |
| Where does it run, and what if it dies?    | [Deployment](../skills/visuals/references/architecture.md#deployment)                                                                                      |
| What may import what?                      | [Module dependencies](../skills/visuals/references/architecture.md#module-dependencies)                                                                    |
| Where could an attacker get in?            | [Data flow with trust boundaries](../skills/visuals/references/architecture.md#data-flow-with-trust-boundaries)                                            |
| What happens when someone clicks this?     | [Sequence](../skills/visuals/references/flows.md#sequence)                                                                                                 |
| What statuses can this have?               | [State machine](../skills/visuals/references/flows.md#state-machine)                                                                                       |
| Who does what, and who is waiting?         | [Swimlane](../skills/visuals/references/flows.md#swimlane)                                                                                                 |
| What reacts to this event?                 | [Event flow](../skills/visuals/references/flows.md#event-flow)                                                                                             |
| How are the tables linked?                 | [Entity relationships](../skills/visuals/references/data.md#entity-relationships)                                                                          |
| Why don't these two numbers match?         | [Data copies and freshness](../skills/visuals/references/data.md#data-copies-and-freshness)                                                                |
| What breaks if I change this function?     | [Call graph](../skills/visuals/references/code.md#call-graph)                                                                                              |
| What paths does this function take?        | [Function flowchart](../skills/visuals/references/code.md#function-flowchart)                                                                              |
| Have we covered every rule?                | [Decision table](../skills/visuals/references/code.md#decision-table)                                                                                      |
| What does the user go through?             | [User flow](../skills/visuals/references/ui.md#user-flow), then [wireframe](../skills/visuals/references/ui.md#wireframe)                                  |
| Who owns this state?                       | [Component tree](../skills/visuals/references/ui.md#component-tree-with-state)                                                                             |
| Why is this request slow?                  | [Trace waterfall](../skills/visuals/references/runtime.md#trace-waterfall)                                                                                 |
| Why is the CPU busy?                       | [Flame graph](../skills/visuals/references/runtime.md#flame-graph)                                                                                         |
| Why does the window freeze?                | [Threads and long work](../skills/visuals/references/desktop-and-games.md#threads-and-long-work)                                                           |
| Whose mod runs first?                      | [Mod loading and hooks](../skills/visuals/references/desktop-and-games.md#mod-loading-and-hooks)                                                           |
| What should we build first?                | [Impact and effort grid](../skills/visuals/references/planning.md#impact-and-effort-grid), [story map](../skills/visuals/references/planning.md#story-map) |
| Where is the product heading?              | [Now, next, later](../skills/visuals/references/planning.md#now-next-later) or [dated roadmap](../skills/visuals/references/planning.md#dated-roadmap)     |
| What would delay the launch?               | [Dependency map](../skills/visuals/references/planning.md#dependency-map)                                                                                  |

## What to draw for each kind of project

| Project            | Keep up to date                             | Draw when needed                                   |
| ------------------ | ------------------------------------------- | -------------------------------------------------- |
| Small website      | Sitemap                                     | User flow, wireframes                              |
| Web app            | Containers, entity relationships            | Sequence, state machine, screen states, deployment |
| Several services   | Context, containers, deployment, event flow | Trust boundaries, sequence, traces                 |
| Desktop app        | Process model                               | Threads, state machine, file layout                |
| Game               | Scene or entity tree                        | Game loop, behaviour tree, state machine           |
| Game mod or addon  | Table of hooks used                         | Load order, value through the hook chain           |
| Library or package | Module dependencies                         | Class diagram, sequence of a typical call          |
| Script or CLI      | Usually nothing                             | Data flow in and out                               |

Everything in the middle column costs upkeep, so keep it short. The rest can be thrown away once the decision is made.

## Rules for every diagram

1. **One question.** Write it above the diagram. If you need "and", draw two.
2. **One level of zoom.** A database table does not belong beside a whole system.
3. **Label every arrow with a verb.** "Reads bookings from" says something; "uses" doesn't. This and the next rule come from C4's [notation advice](https://c4model.com/diagrams/notation).
4. **Explain your notation.** Add a title, and a key for any colour, shape or line style that isn't obvious.
5. **About a dozen boxes at most.** Past that, split it or zoom out.
6. **Show the failure.** The normal path is usually clear from the code. The unhappy one isn't.
7. **Never rely on colour alone.** Pair it with a label or shape.
8. **Text over pixels.** Source in the repo can be searched, compared and edited by people and agents alike.
9. **Generate facts, draw intent.** Schemas, imports and traces come from tools. Plans and explanations come from you.
10. **Delete stale diagrams.** A wrong picture is worse than none.

## Everything, by area

- **[Architecture](../skills/visuals/references/architecture.md):** [System context](../skills/visuals/references/architecture.md#system-context), [Containers](../skills/visuals/references/architecture.md#containers), [Components](../skills/visuals/references/architecture.md#components), [Deployment](../skills/visuals/references/architecture.md#deployment), [Module dependencies](../skills/visuals/references/architecture.md#module-dependencies), [Data flow with trust boundaries](../skills/visuals/references/architecture.md#data-flow-with-trust-boundaries)
- **[Flows and state](../skills/visuals/references/flows.md):** [Sequence](../skills/visuals/references/flows.md#sequence), [State machine](../skills/visuals/references/flows.md#state-machine), [Swimlane](../skills/visuals/references/flows.md#swimlane), [Event flow](../skills/visuals/references/flows.md#event-flow)
- **[Data](../skills/visuals/references/data.md):** [Entity relationships](../skills/visuals/references/data.md#entity-relationships), [Data copies and freshness](../skills/visuals/references/data.md#data-copies-and-freshness), [Safe schema change](../skills/visuals/references/data.md#safe-schema-change)
- **[Code and functions](../skills/visuals/references/code.md):** [Class diagram](../skills/visuals/references/code.md#class-diagram), [Call graph](../skills/visuals/references/code.md#call-graph), [Function flowchart](../skills/visuals/references/code.md#function-flowchart), [Decision table](../skills/visuals/references/code.md#decision-table), [Value trace](../skills/visuals/references/code.md#value-trace), [Before-and-after memory sketch](../skills/visuals/references/code.md#before-and-after-memory-sketch)
- **[UI and front end](../skills/visuals/references/ui.md):** [Sitemap](../skills/visuals/references/ui.md#sitemap), [User flow](../skills/visuals/references/ui.md#user-flow), [Wireframe](../skills/visuals/references/ui.md#wireframe), [Component tree with state](../skills/visuals/references/ui.md#component-tree-with-state), [Screen states](../skills/visuals/references/ui.md#screen-states)
- **[Delivery and runtime](../skills/visuals/references/runtime.md):** [Pipeline](../skills/visuals/references/runtime.md#pipeline), [Branching](../skills/visuals/references/runtime.md#branching), [Trace waterfall](../skills/visuals/references/runtime.md#trace-waterfall), [Flame graph](../skills/visuals/references/runtime.md#flame-graph), [Dashboard charts](../skills/visuals/references/runtime.md#dashboard-charts)
- **[Desktop, games, and mods](../skills/visuals/references/desktop-and-games.md):** [Process model](../skills/visuals/references/desktop-and-games.md#process-model), [Threads and long work](../skills/visuals/references/desktop-and-games.md#threads-and-long-work), [Game loop](../skills/visuals/references/desktop-and-games.md#game-loop), [Mod loading and hooks](../skills/visuals/references/desktop-and-games.md#mod-loading-and-hooks), [Scene or entity tree](../skills/visuals/references/desktop-and-games.md#scene-or-entity-tree), [Behaviour tree](../skills/visuals/references/desktop-and-games.md#behaviour-tree), [Binary layout](../skills/visuals/references/desktop-and-games.md#binary-layout)
- **[Planning and roadmaps](../skills/visuals/references/planning.md):** [Goal tree](../skills/visuals/references/planning.md#goal-tree), [Impact and effort grid](../skills/visuals/references/planning.md#impact-and-effort-grid), [Story map](../skills/visuals/references/planning.md#story-map), [Now, next, later](../skills/visuals/references/planning.md#now-next-later), [Dated roadmap](../skills/visuals/references/planning.md#dated-roadmap), [Release plan](../skills/visuals/references/planning.md#release-plan), [Dependency map](../skills/visuals/references/planning.md#dependency-map), [Board](../skills/visuals/references/planning.md#board), [Burn-up chart](../skills/visuals/references/planning.md#burn-up-chart), [Risk grid](../skills/visuals/references/planning.md#risk-grid)

Also here: [text sketches for a terminal or a code comment](../skills/visuals/references/terminal.md), [Mermaid tips and fixes](../skills/visuals/references/mermaid.md), [templates for architecture pages, feature designs, and decision records](../skills/visuals/references/pages.md), and [one-page plans](../skills/visuals/references/planning.md#template-one-page-plan).

## Review checklist

- The title or first line says what question it answers
- Everything is at one level of zoom
- Every arrow has a direction and a verb
- Every shape, colour and line style is explained or obvious
- The failure path is shown, or the text says where it is
- Names match the code
- It still reads in black and white, and in dark mode
- Someone who didn't draw it can explain it back

## Sources and further examples

Opened on 29 December 2026:

- [C4 model: diagrams](https://c4model.com/diagrams) and [notation](https://c4model.com/diagrams/notation)
- [arc42 template overview](https://arc42.org/overview)
- [Structurizr DSL](https://docs.structurizr.com/dsl)
- [Mermaid C4 syntax and its limits](https://mermaid.js.org/syntax/c4.html)
- [GitHub: creating diagrams](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)
- [Stately: state machines and statecharts](https://stately.ai/docs/state-machines-and-statecharts)
- [OWASP threat modelling cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [OpenTelemetry: traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [Brendan Gregg: flame graphs](https://www.brendangregg.com/flamegraphs.html)
- [Electron process model](https://www.electronjs.org/docs/latest/tutorial/process-model)
- [Game Programming Patterns: game loop](https://gameprogrammingpatterns.com/game-loop.html)

Advice without a link, including the size limits, is general working practice and not a published standard.
