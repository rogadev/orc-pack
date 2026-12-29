# Data

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

These three views show how data is shaped, where copies of it live, and how its shape changes safely.

## Entity relationships

**Answers:** what do we store, how are the records linked, and how many of each?

**Draw it when:** designing tables, joining a project, or reviewing a migration.

```mermaid
erDiagram
    CAMPER ||--o{ BOOKING : makes
    SITE ||--o{ BOOKING : "is reserved by"
    BOOKING ||--|{ BOOKING_NIGHT : covers
    BOOKING ||--o{ PAYMENT : "is paid by"
    CAMPER {
        uuid id PK
        text email UK
    }
    SITE {
        uuid id PK
        text name
        int max_guests
    }
    BOOKING {
        uuid id PK
        uuid camper_id FK
        uuid site_id FK
        text status "held, paying, confirmed..."
        timestamptz hold_expires_at "null once paid"
    }
    BOOKING_NIGHT {
        uuid booking_id PK, FK
        date night PK
        int price_cents
    }
    PAYMENT {
        uuid id PK
        uuid booking_id FK
        text provider_ref UK
        int amount_cents
    }
```

Read the line ends as counts:

| Symbol         | Meaning      |
| -------------- | ------------ |
| `\|\|`         | exactly one  |
| `o\|` or `\|o` | zero or one  |
| `}\|` or `\|{` | one or more  |
| `}o` or `o{`   | zero or more |

- Show keys and the columns that carry rules. Leave out `created_at` and similar.
- Split by area once you pass about ten tables.
- Generate it from the live schema for accuracy (DBeaver, SchemaSpy, or your ORM's generator). Hand-draw it for designs.
- For NoSQL, draw documents as boxes and mark each link as embedded or referenced.

## Data copies and freshness

**Answers:** which copy is the real one, and how out of date can the others be?

**Draw it when:** you add a cache, search index, read replica or reporting database, or someone says "the numbers don't match".

```mermaid
flowchart LR
    db[("bookings table<br/>source of truth")]
    db -->|"on change"| cache[("Availability cache<br/>60 s TTL")]
    db -->|"nightly 02:00"| wh[("Warehouse<br/>fact_booking")]
    cache --> search["Search page<br/>up to 60 s stale"]
    db --> checkout["Checkout<br/>always live"]
    wh --> report["Revenue report<br/>up to 24 h stale"]
```

- Mark exactly one source of truth.
- Label each copy with its trigger, and each reader with its worst-case age.
- Money and availability decisions should read from the source.

## Safe schema change

**Answers:** in what order do schema and code ship, and how far can we roll back?

**Draw it when:** renaming, splitting or retyping a column that running code already uses.

```mermaid
flowchart LR
    s1["1 Expand<br/>add new column,<br/>nullable"] --> s2["2 Dual write<br/>code writes<br/>old and new"]
    s2 --> s3["3 Backfill<br/>copy old rows<br/>in batches"]
    s3 --> s4["4 Switch reads<br/>code reads new"]
    s4 --> s5["5 Contract<br/>drop old column"]
    s4 -.->|"roll back"| s2
```

- Each box is its own deploy.
- Everything before step 5 can be undone. Dropping the column is the point of no return, so wait until step 4 has proved stable.
