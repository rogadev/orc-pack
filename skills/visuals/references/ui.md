# UI and front end

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

These five views take a front end from the list of pages down to the state inside one component. Draw them in this order for a new product; for a new feature, start at the user flow.

## Sitemap

**Answers:** what pages exist, what are their URLs, and which need sign-in?

**Draw it when:** planning a site, scoping a quote, or moving to a new router.

```mermaid
flowchart TB
    home["Home<br/>/"] --> search["Search<br/>/sites"]
    home --> login["Sign in<br/>/login"]
    search --> site["Site detail<br/>/sites/:id"]
    site --> checkout["Checkout<br/>/checkout/:hold"]
    login --> trips["My trips<br/>/trips<br/>signed in only"]
    trips --> trip["Trip detail<br/>/trips/:id<br/>signed in only"]
```

- Put the route on every box, using the same pattern as the code.
- Show parent and child pages, not every link between them.
- Mark who can see it on each protected page.

## User flow

**Answers:** what does someone go through to finish one task, including when it goes wrong?

**Draw it when:** before designing screens, and again when people drop out partway.

```mermaid
flowchart TB
    s1["Site page"] --> d1{"Dates<br/>available?"}
    d1 -->|"no"| s2["Nearest open dates"]
    s2 --> s1
    d1 -->|"yes"| d2{"Signed in?"}
    d2 -->|"no"| s3["Sign in or<br/>continue as guest"]
    d2 -->|"yes"| s4["Payment"]
    s3 --> s4
    s4 --> d3{"Card accepted?"}
    d3 -->|"no"| s5["Error, form kept"]
    s5 --> s4
    d3 -->|"yes"| s6(["Confirmation"])
```

- One goal per flow. Boxes are screens the person sees, not API calls.
- Every "no" needs a way forward, not a dead end.

## Wireframe

**Answers:** what is on this screen, and what matters most?

**Draw it when:** before writing markup. Text wireframes are quick, sit in a pull request, and work well as instructions for a coding agent.

```text
Desktop, 1280 wide
+------------------------------------------------------------+
| Logo          Search [ Strathcona        ]        Sign in  |
+--------------------------------------+---------------------+
|                                      | $32 / night         |
|        Main photo (16:9)             | [ Check in ][ Out ] |
|                                      | Guests  [-] 2 [+]   |
+-----------+-----------+--------------+                     |
|  photo    |  photo    |  photo +12   | 3 nights      $96   |
+-----------+-----------+--------------+ Total         $96   |
| Site 14, Buttle Lake                 |                     |
| Max 6 people. Fire pit. Water.       | [   BOOK SITE   ]   |
+--------------------------------------+---------------------+

Phone, 390 wide
+----------------------------+
| =   Logo           Sign in |
|     Main photo (16:9)      |
| Site 14, Buttle Lake       |
| Max 6 people. Fire pit.    |
| [ Check in ] [ Check out ] |
+----------------------------+
| $96 total    [ BOOK SITE ] |  <- stays at the bottom
+----------------------------+
```

- Use real words and realistic lengths, never lorem ipsum.
- Show phone and desktop together, and say what sticks, stacks or disappears.
- Move to a design tool only once the layout is agreed.

## Component tree with state

**Answers:** which component owns each piece of state, and what runs on the server?

**Draw it when:** props are being passed down many levels, two components disagree, or you are choosing server and client parts.

```mermaid
flowchart TB
    page["SitePage<br/>server · loads site"] --> gallery["PhotoGallery<br/>server"]
    page --> booking["BookingPanel<br/>client · owns dates, guests"]
    booking -->|"dates, onChange"| cal["DatePicker<br/>client"]
    booking -->|"guests, onChange"| guests["GuestCount<br/>client"]
    booking -->|"dates, guests"| price["PriceSummary<br/>client · fetches quote"]
    classDef state fill:#d9e8fb,stroke:#1f5fa8,color:#1a1a1a
    class booking state
```

- Highlight every state owner (blue here). Each piece of state should have exactly one.
- Arrows go down with data. Name the callbacks that send changes back up.
- Leave out purely visual wrappers.

## Screen states

**Answers:** what does each part of the screen show in every situation?

**Draw it when:** handing off any screen that loads data. Missing states here are the most common gap in a design.

| Part           | Loading           | Empty                                     | Error                              | Partial               | Ready      |
| -------------- | ----------------- | ----------------------------------------- | ---------------------------------- | --------------------- | ---------- |
| Search results | 6 grey cards      | "No sites on these dates" + nearest dates | "Couldn't load sites" + Retry      | Cards without prices  | Cards      |
| Price summary  | Grey line         | "Pick dates to see a price"               | "Price unavailable", Book disabled | Subtotal, tax pending | Full total |
| Book button    | Spinner, disabled | Disabled                                  | Enabled, message above             | Disabled              | Enabled    |

- Build one Storybook story per cell, and the table becomes a visual test suite.
- For controls, use the same grid with default, hover, focus, pressed, disabled and invalid as columns.
