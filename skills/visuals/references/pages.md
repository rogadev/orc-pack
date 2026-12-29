# Pages that hold visuals

Use these for a new page. When the repo already has a docs folder, a decision-record format, or a spec template, use the repo's.

## Where the files go

```text
docs/
  architecture.md        context + containers + deployment
  data.md                entity relationships, copies and freshness
  decisions/
    0001-use-postgres.md one page per decision
  flows/
    booking.md           sequence + state machine for one feature
src/
  booking/
    README.md            component view, only if it's hard to navigate
    quote.ts             small text sketch above a tricky function
```

- Keep a diagram as close as possible to the code that would make it wrong.
- Change the diagram in the same pull request as the code.
- Generated diagrams (schema, imports) are rebuilt in CI, never edited by hand.

## Choosing a tool

| Tool                                                | Best for                                                                                                                                                                                                        | Watch out for                                   |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Mermaid                                             | Nearly everything here; lives in Markdown and [GitHub draws it](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) in files, issues and pull requests | Little control over layout; big diagrams tangle |
| [Structurizr DSL](https://docs.structurizr.com/dsl) | Larger systems, where context, container and deployment views come from one model                                                                                                                               | Another language and build step                 |
| PlantUML                                            | Detailed UML, long sequence diagrams                                                                                                                                                                            | Needs its own renderer                          |
| D2                                                  | Better-looking architecture diagrams from text                                                                                                                                                                  | Not drawn by GitHub                             |
| Graphviz                                            | Generated graphs with hundreds of nodes                                                                                                                                                                         | Not pleasant to write by hand                   |
| Excalidraw, whiteboard                              | Thinking out loud, workshops                                                                                                                                                                                    | Goes stale; redraw the keepers as text          |
| draw.io                                             | Exact placement, cloud provider icons                                                                                                                                                                           | Changes are hard to review in a diff            |
| Plain text                                          | Code comments, wireframes, memory sketches                                                                                                                                                                      | Needs a fixed-width font                        |

The context and container examples use Mermaid's `flowchart`, not its C4 syntax. The C4 version [doesn't support legends or layout hints](https://mermaid.js.org/syntax/c4.html).

## Template: architecture page

````text
# <System> architecture

## Context
<One sentence: what it does and for whom.>
```mermaid
flowchart TB
    user(["<Role><br/><what they want>"])
    app["<System><br/>[Software system]<br/><what it does>"]
    ext["<Outside system><br/>[External system]"]
    user -->|"<verb phrase>"| app
    app -->|"<verb phrase> [<protocol>]"| ext
```

## Containers
<diagram>

## Key flows
- <Flow>: docs/flows/<name>.md

## Known weak spots
- <Single points of failure, shortcuts, limits>
````

For a full architecture document, [arc42](https://arc42.org/overview) is a free 12-section template. Its context, building block, runtime and deployment sections are natural homes for the diagrams here.

## Template: feature design

```text
# <Feature>

**Problem:** <who is stuck, and on what>
**Not doing:** <what is out of scope>

## What the user goes through
<user flow>

## What the system does
<sequence diagram: normal path + the failure that matters most>

## What changes in the data
<entity diagram of new or changed tables only>

## States
<state machine, if anything gains a status>

## Screen states
| Part | Loading | Empty | Error | Ready |

## Open questions
- <question, who decides>
```

Delete any section that doesn't apply. A small feature often needs only the sequence diagram.

## Template: decision record

```text
# <number>. <Decision, as a statement>

Status: proposed | accepted | replaced by <number>
Date: <date>

## Situation
<What forces a choice now?>

## Options
| Option | Good | Bad | Cost to undo |

## Decision
<We will ... because ...>

## What this changes
<Before and after: two small container diagrams, changed part highlighted>
```
