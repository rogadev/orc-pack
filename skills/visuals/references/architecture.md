# Architecture

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

These six views show what the system is made of and where it runs. The first three follow the [C4 model](https://c4model.com/diagrams), which zooms from the system, to its deployable parts, to the parts inside one of them. C4's own advice is that the first two are enough for most teams.

## System context

**Answers:** who uses this, and what outside systems does it depend on?

**Draw it when:** a project starts, a client asks what you are building, or a new integration appears.

```mermaid
flowchart TB
    camper(["Camper<br/>books and pays for sites"])
    ranger(["Park ranger<br/>manages sites and check-ins"])
    app["Campsite Booking<br/>[Software system]<br/>finds, holds and sells campsite nights"]
    pay["Payment provider<br/>[External system]<br/>charges cards"]
    mail["Email provider<br/>[External system]<br/>delivers confirmations"]

    camper -->|"searches and books sites using"| app
    ranger -->|"opens and closes sites using"| app
    app -->|"requests charges from [HTTPS]"| pay
    app -->|"sends confirmations through [HTTPS]"| mail
    pay -->|"reports payment results to [webhook]"| app

    classDef ours fill:#1f5fa8,stroke:#174a83,color:#ffffff
    classDef ext fill:#e4e4e4,stroke:#7a7a7a,color:#1a1a1a
    class app ours
    class pay,mail ext
```

- Your whole system is one box. Databases and services belong one level down.
- Name people by role, not job title or persona.
- Colour separates yours (blue) from external (grey), and nothing else.

## Containers

**Answers:** what separately running parts are there, what is each built with, and how do they talk?

**Draw it when:** there is more than one process or data store. This is the most useful single picture of a web app.

```mermaid
flowchart TB
    camper(["Camper"])
    subgraph system["Campsite Booking"]
        web["Web app<br/>[Next.js]<br/>pages and forms"]
        api["API<br/>[Node.js]<br/>booking rules"]
        worker["Worker<br/>[Node.js]<br/>emails, hold expiry"]
        db[("Database<br/>[PostgreSQL]<br/>sites, bookings")]
        queue[["Job queue<br/>[Redis]"]]
    end
    pay["Payment provider<br/>[External]"]
    mail["Email provider<br/>[External]"]

    camper -->|"visits [HTTPS]"| web
    web -->|"calls [JSON/HTTPS]"| api
    api -->|"reads and writes [SQL]"| db
    api -->|"adds jobs to"| queue
    worker -->|"takes jobs from"| queue
    worker -->|"expires holds in [SQL]"| db
    api -->|"creates charges with [HTTPS]"| pay
    worker -->|"sends email through [HTTPS]"| mail
```

- "Container" here means something that runs or stores data. It is not a Docker container.
- Every box carries a name, a technology and a job. Every arrow carries a verb and a protocol.
- Leave out load balancers and replicas; those go in the deployment view.

## Components

**Answers:** how is one container organised inside, and where does new code go?

**Draw it when:** one container is hard to navigate, or you are about to split or refactor it. Skip it for small services.

```mermaid
flowchart TB
    web["Web app<br/>[Container]"]
    subgraph api["API container"]
        routes["Booking routes<br/>validate input, map errors"]
        service["Booking service<br/>holds, pricing, confirmation"]
        repo["Booking repository<br/>queries and locks"]
        payc["Payment client<br/>retries, idempotency keys"]
    end
    db[("Database")]
    pay["Payment provider"]

    web -->|"POST /bookings"| routes
    routes -->|"calls"| service
    service -->|"loads and saves via"| repo
    service -->|"charges via"| payc
    repo -->|"SQL"| db
    payc -->|"HTTPS"| pay
```

- Open one container per diagram. Neighbours appear as single boxes at the edge.
- A component is a group of code with one job, not every file.
- This view goes stale fastest, so draw only the containers people struggle with.

## Deployment

**Answers:** where does each part run, what can reach it, and what happens when a machine dies?

**Draw it when:** going to production, changing hosting, or writing an incident runbook.

```mermaid
flowchart TB
    user(["Browser"])
    subgraph edge["Edge network · global"]
        cdn["CDN<br/>static files, cached pages"]
    end
    subgraph region["Cloud region · ca-central"]
        subgraph pub["Public subnet"]
            lb["Load balancer<br/>TLS ends here"]
        end
        subgraph priv["Private subnet"]
            api["API × 2–6<br/>autoscaled"]
            worker["Worker × 1"]
            db[("PostgreSQL primary")]
            replica[("PostgreSQL replica<br/>second zone")]
        end
    end
    user -->|"443"| cdn
    cdn -->|"443, cache miss"| lb
    lb -->|"8080"| api
    api -->|"5432"| db
    worker -->|"5432"| db
    db -.->|"streams changes to"| replica
```

- Nest boxes to show what sits inside what: region, network, machine, process.
- Show instance counts and ports. A single worker with no backup should be visible at a glance.
- Draw one diagram per environment only where environments really differ.

## Module dependencies

**Answers:** which package may import which, and where is that rule broken?

**Draw it when:** you have a monorepo, layered code, or circular imports.

```mermaid
flowchart TB
    subgraph apps["apps"]
        web["web"]
        admin["admin"]
        api["api"]
    end
    subgraph packages["packages"]
        ui["ui"]
        sdk["api-client"]
        domain["domain"]
        dbp["db"]
    end
    web --> ui
    web --> sdk
    admin --> ui
    admin --> sdk
    api --> domain
    api --> dbp
    dbp --> domain
    sdk --> domain
    ui -. "not allowed" .-> dbp
    linkStyle 8 stroke:#c62828,stroke-width:2px
```

- An arrow means "imports". All arrows should run one way; one pointing back up is a cycle.
- Generate the real graph from code (dependency-cruiser or Madge for JavaScript). Draw only the intended one by hand.
- Enforce the rule in CI, so the picture and the code cannot drift apart.

## Data flow with trust boundaries

**Answers:** where does untrusted data enter, and what crosses into a more trusted zone?

**Draw it when:** you add a login, payments, uploads, webhooks or a new public endpoint.

```mermaid
flowchart TB
    subgraph internet["Untrusted: internet"]
        browser["Browser"]
        payhook["Payment provider"]
    end
    subgraph dmz["Boundary 1: public endpoints"]
        api(("API"))
        hook(("Webhook<br/>handler"))
    end
    subgraph core["Boundary 2: private network"]
        db[("Bookings<br/>names, emails")]
        secrets[("Secret store")]
    end
    browser -->|"1 session cookie, booking form"| api
    payhook -->|"2 signed payment event"| hook
    api -->|"3 booking row"| db
    hook -->|"4 payment status"| db
    secrets -->|"5 signing key"| hook
```

- Squares are outside parties, circles are processes, cylinders are stores. Number each flow so notes can refer to it.
- Arrows name the data, not the call.
- At each boundary, walk the six STRIDE threats in the table. [OWASP's cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) covers the full method.

| Threat                 | Ask at each crossing                  | Example: flow 2, payment event         |
| ---------------------- | ------------------------------------- | -------------------------------------- |
| Spoofing               | Can someone pretend to be the sender? | Verify the provider's signature        |
| Tampering              | Can the data be changed on the way?   | Sign the whole body, use TLS           |
| Repudiation            | Could someone deny it happened?       | Store the raw event and its time       |
| Information disclosure | Does it leak something private?       | Log the event id, not card details     |
| Denial of service      | Can it be flooded?                    | Rate limit, queue the work             |
| Elevation of privilege | Can it do more than it should?        | Handler may only update payment status |
