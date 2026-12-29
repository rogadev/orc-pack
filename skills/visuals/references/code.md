# Code and functions

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

Most functions need no diagram: a clear name, types and a test do the job. Draw one when the branching, the rules or the changing values are too much to hold in your head.

| What makes the code hard                        | Use                                   |
| ----------------------------------------------- | ------------------------------------- |
| Many types that relate to each other            | Class diagram                         |
| Not knowing what calls this, or what it touches | Call graph                            |
| Branches, early exits, loops                    | Function flowchart                    |
| Several conditions that combine                 | Decision table                        |
| Values that change step by step                 | Value trace                           |
| Pointers, trees, buffers, indexes               | Before-and-after memory sketch        |
| Awaits, callbacks, races                        | Sequence diagram, one column per task |

## Class diagram

**Answers:** what types exist, who owns whom, and which parts can be swapped?

**Draw it when:** designing around an interface, or explaining an inheritance tree. It suits C#, Java, C++ and game code more than function-style web code.

```mermaid
classDiagram
    class BookingService {
        -BookingRepository repo
        -PaymentGateway payments
        +hold(siteId, dates) Booking
        +confirm(bookingId) Booking
    }
    class PaymentGateway {
        <<interface>>
        +charge(amount, key) ChargeResult
    }
    class CardGateway {
        +charge(amount, key) ChargeResult
    }
    class FakeGateway {
        +charge(amount, key) ChargeResult
    }
    class Booking {
        +id
        +status
        +total() Money
    }
    class Night {
        +date
        +price
    }
    BookingService --> PaymentGateway : charges via
    BookingService ..> Booking : creates
    PaymentGateway <|.. CardGateway
    PaymentGateway <|.. FakeGateway
    Booking "1" *-- "1..*" Night
```

| Line    | Meaning                            |
| ------- | ---------------------------------- |
| `<\|--` | is a kind of (inherits)            |
| `<\|..` | implements the interface           |
| `*--`   | owns; the part dies with the whole |
| `o--`   | groups; the part can live alone    |
| `-->`   | holds a reference to               |
| `..>`   | uses briefly                       |

- Show only the members that matter to the point. The IDE has the rest.
- For TypeScript, use the same diagram for types and interfaces.

## Call graph

**Answers:** what does this function set off, and what else reaches it?

**Draw it when:** entering unfamiliar code, or judging what a change could break.

```mermaid
flowchart TB
    route["POST /bookings"] --> create["createBooking()"]
    create --> validate["validateDates()"]
    create --> quote["quoteStay()"]
    create --> hold["holdSite()<br/>writes DB"]
    create --> charge["chargeCard()<br/>network"]
    quote --> rate["nightlyRate()"]
    quote --> promo["applyPromo()"]
    cron["Expiry job"] --> release["releaseHold()<br/>writes DB"]
    charge -->|"on failure"| release
    classDef io fill:#ffe3b3,stroke:#a66300,color:#1a1a1a
    class hold,charge,release io
```

- Colour the functions with side effects (orange here). The rest are safe to test and move.
- Start from one entry point and go two or three calls deep.
- Your editor's Call Hierarchy command gives the raw list. The diagram is the edited version.

## Function flowchart

**Answers:** which paths can this function take, and where does each one end?

**Draw it when:** there are about four or more branches, or nobody can say which cases are tested.

```typescript
function quoteStay(nights: Night[], promo?: Promo): number {
  if (nights.length === 0) throw new EmptyStayError();

  const subtotal = nights.reduce((sum, n) => sum + n.priceCents, 0);
  if (!promo) return subtotal;
  if (!promo.active || nights.length < promo.minNights) return subtotal;

  return Math.max(subtotal - promo.discountCents, 0);
}
```

```mermaid
flowchart TB
    start(["quoteStay(nights, promo)"]) --> empty{"nights is<br/>empty?"}
    empty -->|"yes"| err[/"throw EmptyStayError"/]
    empty -->|"no"| sum["subtotal = sum of nightly prices"]
    sum --> has{"promo given?"}
    has -->|"no"| ret(["return subtotal"])
    has -->|"yes"| valid{"promo active and<br/>stay long enough?"}
    valid -->|"no"| ret
    valid -->|"yes"| disc["total = subtotal − discount"]
    disc --> floor(["return max(total, 0)"])
```

- Round ends are entry and return, diamonds are decisions, slanted boxes are errors.
- Describe meaning ("stay long enough?"), not syntax (`nights.length < promo.minNights`).
- Count the ways out: each is at least one test. This function has four routes to three exits.
- If the chart will not fit on one screen, split the function, not the chart.

## Decision table

**Answers:** what happens for every combination of conditions?

**Draw it when:** rules combine: permissions, pricing, eligibility, feature flags. A table shows gaps that a flowchart hides.

| Hold valid? | Signed in? | Payment  | Result                               |
| ----------- | ---------- | -------- | ------------------------------------ |
| no          | any        | any      | Refuse: hold expired                 |
| yes         | no         | any      | Ask to sign in or use guest checkout |
| yes         | yes        | declined | Keep hold, show card error           |
| yes         | yes        | pending  | Show "processing", wait for webhook  |
| yes         | yes        | paid     | Confirm booking                      |

- Conditions on the left, result on the right, one row per rule.
- Check that every combination lands on exactly one row.
- Paste the rows into a table-driven test, such as `it.each`.

## Value trace

**Answers:** what is in each variable after each step?

**Draw it when:** debugging a loop or explaining an algorithm. This one merges overlapping date ranges, already sorted by start.

| Step | Next range | Last merged | Overlaps? | Merged list after |
| ---- | ---------- | ----------- | --------- | ----------------- |
| 1    | 1–4        | none        | –         | \[1–4\]           |
| 2    | 3–6        | 1–4         | yes       | \[1–6\]           |
| 3    | 8–10       | 1–6         | no        | \[1–6\], \[8–10\] |
| 4    | 9–12       | 8–10        | yes       | \[1–6\], \[8–12\] |

- One row per iteration, one column per variable that changes.
- Use the smallest input that covers each branch once.

## Before-and-after memory sketch

**Answers:** what does this operation do to the structure?

**Draw it when:** code moves pointers, rotates trees or wraps around a buffer. Plain text works well, because it can live in a comment above the function.

```text
Ring buffer, capacity 5. push(F) when full overwrites the oldest item.

before   [ A ][ B ][ C ][ D ][ E ]     size 5
           ^ head (oldest), next write

after    [ F ][ B ][ C ][ D ][ E ]     size 5
                ^ head (oldest), next write
```

- Always show both states and mark what moved.
- Include the awkward case (full, empty, one item), not the easy one.
