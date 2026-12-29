# Flows and state

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

These four views show what happens over time. Choose by what varies: the order of messages, the status of one thing, who does each step, or who reacts to an event.

## Sequence

**Answers:** who calls whom, in what order, and what happens when a step fails?

**Draw it when:** a request crosses three or more parts, or involves login, payments, webhooks or retries.

```mermaid
sequenceDiagram
    autonumber
    actor C as Camper
    participant W as Web app
    participant A as API
    participant D as Database
    participant P as Payment provider

    C->>W: Click "Book"
    W->>A: POST /bookings (idempotency key)
    A->>D: Hold site for 10 min
    alt site already held
        D-->>A: conflict
        A-->>W: 409 Site taken
        W-->>C: Show other dates
    else hold created
        D-->>A: hold id
        A->>P: Create charge
        P-->>A: accepted, pending
        A-->>W: 202 Pending
        P-)A: Webhook: charge succeeded
        A->>D: Mark booking confirmed
        W->>A: GET /bookings/42
        A-->>W: confirmed
        W-->>C: Show confirmation
    end
```

- Solid arrow = call, dashed = reply, open arrowhead = sent without waiting.
- One scenario per diagram, plus its most important failure. Put rarer failures in a second diagram.
- Order the columns by first use, left to right, and stop at about six.
- Turn numbering on, so a review comment can say "step 8".

## State machine

**Answers:** what statuses can this thing have, and what moves it between them?

**Draw it when:** a table has a `status` column, or the code has two or more booleans like `isPaid` and `isCancelled`.

```mermaid
stateDiagram-v2
    [*] --> Held: hold created
    Held --> Paying: submit payment
    Held --> Expired: 10 min pass
    Paying --> Confirmed: charge succeeded
    Paying --> Held: charge failed [hold still valid]
    Paying --> Expired: charge failed [hold ran out]
    Confirmed --> Cancelled: camper cancels
    Confirmed --> CheckedIn: ranger checks in
    CheckedIn --> [*]
    Cancelled --> [*]
    Expired --> [*]
```

- States are conditions ("Held"). Arrows are events ("submit payment"), with any condition in square brackets.
- For every state, ask what happens on timeout, on cancel and on a duplicate event. Missing arrows are usually bugs.
- Each arrow is a test case. So is each pair that must be refused, such as paying for an expired hold.

## Swimlane

**Answers:** who does each step, and where does work change hands?

**Draw it when:** a process mixes people and software: refunds, approvals, onboarding, support.

```mermaid
flowchart TB
    subgraph camper["Camper"]
        direction LR
        a1(["Request refund"])
        a2(["Get refund email"])
    end
    subgraph sys["System"]
        direction LR
        b1{"48 h or more<br/>before arrival?"}
        b2["Refund the charge"]
    end
    subgraph staff["Support"]
        direction LR
        c1{"Approve an<br/>exception?"}
        c2["Send refusal<br/>with reason"]
    end
    a1 --> b1
    b1 -->|"yes"| b2
    b1 -->|"no"| c1
    c1 -->|"yes"| b2
    c1 -->|"no"| c2
    b2 --> a2
```

- One lane per role. Each arrow that crosses a lane is a hand-off, and that is where delays and lost requests happen.
- Label every exit from a decision, and make sure every path ends.
- Business teams may know this as BPMN. Its full symbol set is rarely worth it for a dev team.

## Event flow

**Answers:** when this event fires, what reacts, and what happens if a reaction fails?

**Draw it when:** you use queues, webhooks, pub/sub or background jobs, where no single file shows the whole path.

```mermaid
flowchart TB
    api["API"] -->|"publishes"| ev{{"BookingConfirmed v1"}}
    ev --> mail["Email consumer<br/>sends confirmation"]
    ev --> cal["Calendar consumer<br/>blocks the dates"]
    ev --> stats["Reporting consumer<br/>adds revenue row"]
    mail -->|"fails 5 times"| dlq[["Dead-letter queue"]]
    dlq -->|"alerts"| dev(["On-call developer"])
```

- Give events a different shape from services, name them in the past tense and show the version.
- Show the failure path: retry count, where dead messages go, and who hears about it.
- Note which consumers are safe to run twice. Most queues can deliver a message more than once.
