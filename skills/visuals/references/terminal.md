# Visuals in a terminal reply

A terminal shows Mermaid as source code, so draw with characters instead. These patterns cover the shapes that come up in conversation.

**Rules for all of them:**

- Put it in a `text` code block, at most 78 columns wide, so it doesn't wrap.
- Use plain `+ - | > v` or box characters, never both in one drawing. Plain is safest in code comments and logs.
- No emoji, tabs, or wide characters inside the drawing; they break the alignment.
- Count columns: every line of a box is the same length, and every arrow starts and ends on something.
- About eight boxes at most. For more, use the viewer page described in `SKILL.md`.

## Parts and how they talk

```text
Browser
   |  POST /bookings
   v
+----------+   SQL    +------------+
|   API    |--------->| PostgreSQL |
+----------+          +------------+
   |  adds job              ^
   v                        | expires holds
+----------+   takes   +----------+
|  Queue   |<----------|  Worker  |
+----------+           +----------+
```

## A request, step by step

Number the steps. It reads better than columns of lifelines once there are more than three parts.

```text
1. Web      -> API       POST /bookings
2. API      -> Database  hold site, 10 min
3. API      -> Payments  create charge
4. Payments -> API       webhook: succeeded     <- can arrive twice
5. API      -> Database  mark confirmed

If step 2 finds the site held:  API -> Web  409, stop.
```

## Branches

```text
quoteStay(nights, promo)
|-- nights empty?          -> throw EmptyStayError
|-- no promo?              -> subtotal
|-- promo not valid?       -> subtotal
`-- otherwise              -> max(subtotal - discount, 0)
```

## States

Use a table of moves. It shows the missing ones, which a drawing hides.

```text
FROM        EVENT              TO
Held        submit payment     Paying
Held        10 min pass        Expired
Paying      charge succeeded   Confirmed
Paying      charge failed      Held, or Expired if the hold ran out
Confirmed   camper cancels     Cancelled
```

## A tree

For folders, components, routes, or a call graph. Put notes in one aligned column.

```text
SitePage               server, loads site
|-- PhotoGallery       server
`-- BookingPanel       client, owns dates and guests
    |-- DatePicker     gets dates, sends onChange
    `-- PriceSummary   gets dates, fetches quote
```

## Time

```text
ms        0        100       200       300       400    480
API       [===============================================]
rates      [====]
hold             [==]
charge              [===================================]   <- 370 of 480 ms
```

## Before and after

```text
BEFORE   Web -> API -> Payments            waits up to 8 s
AFTER    Web -> API -> Queue -> Payments   replies at once
                       ^^^^^ new
```

## Choices

A Markdown table, short cells, one row per option. Put the recommended option first and say so.
