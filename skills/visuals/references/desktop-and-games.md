# Desktop, games and mods

Examples use one made-up product, a web app that books campsites. Copy an example's source, then replace every name with one from the real code.

Desktop apps, games and mods still use the context, sequence, state and class views from the other reference files. The seven views here cover what web apps rarely have: several processes on one machine, a frame loop, and code you don't own calling yours.

## Process model

**Answers:** which processes run, what may each one touch, and how do they talk?

**Draw it when:** building with Electron, Tauri, a browser extension, or an app with a background service.

```mermaid
flowchart TB
    subgraph rend["Renderer · one per window · no Node access"]
        ui["UI<br/>HTML, CSS, JS"]
        pre["Preload script<br/>exposes window.notes"]
    end
    subgraph main["Main process · Node.js"]
        ipc["IPC handlers<br/>validate every argument"]
        menu["Menus, tray, windows"]
    end
    subgraph util["Utility process · Node.js"]
        idx["Search indexer<br/>CPU-heavy"]
    end
    disk[("Notes folder")]
    ui -->|"window.notes.save()"| pre
    pre -->|"invoke note:save"| ipc
    ipc -->|"writes"| disk
    ipc -->|"starts, sends changed paths"| idx
    idx -->|"reads"| disk
```

- This example follows [Electron's process model](https://www.electronjs.org/docs/latest/tutorial/process-model). For a browser extension, the boxes are popup, content script and service worker.
- Label every arrow with its message name. That list is your internal API.
- Treat each process edge as a trust boundary, because the window may be showing untrusted content.

## Threads and long work

**Answers:** what runs off the UI thread, and how do progress and cancel get back?

**Draw it when:** the window freezes, or you add imports, exports or anything longer than a frame.

```mermaid
sequenceDiagram
    actor U as User
    participant M as UI thread
    participant W as Worker thread
    participant D as Disk
    U->>M: Open large file
    M-)W: load(path, token)
    Note over M: Stays responsive
    W->>D: read in chunks
    loop every 5%
        W-)M: progress(n)
    end
    opt user cancels
        U->>M: Cancel
        M-)W: token.cancel()
        W-)M: cancelled
    end
    W-)M: done(document)
    Note over M: Only this thread touches widgets
```

- One column per thread, and say who owns shared data.
- Always draw cancel and window-closed-while-working.

## Game loop

**Answers:** what happens each frame, in what order, and what runs at a fixed rate?

**Draw it when:** starting an engine, or chasing stutter and physics that change with frame rate.

```mermaid
flowchart TB
    start(["Frame starts"]) --> time["lag += time since last frame"]
    time --> input["Read input"]
    input --> check{"lag ≥ fixed step?"}
    check -->|"yes"| update["update()<br/>physics, AI, rules"]
    update --> sub["lag −= fixed step"]
    sub --> check
    check -->|"no"| render["render(lag ÷ step)<br/>blend between updates"]
    render --> start
```

- This is the fixed-update, variable-render loop described in [Game Programming Patterns](https://gameprogrammingpatterns.com/game-loop.html). Cap the inner loop so a slow machine can still catch up.
- In Unity, Unreal or Godot, draw the engine's callback order instead and mark where your code runs.

## Mod loading and hooks

**Answers:** in what order do mods load, and whose code runs first when a hook fires?

**Draw it when:** your mod conflicts with another, or you publish an API for other mods.

```mermaid
sequenceDiagram
    participant G as Game
    participant L as Mod loader
    participant A as Mod A
    participant B as Mod B (needs A)
    G->>L: start
    L->>L: read manifests, sort by dependency
    L->>A: init()
    A->>L: hook onDamage, priority 10
    L->>B: init()
    B->>L: hook onDamage, priority 20
    Note over G,B: Later, in play
    G->>L: onDamage(target, 50)
    L->>A: 50
    A-->>L: 40 (armour)
    L->>B: 40
    B-->>L: 20 (difficulty)
    L-->>G: apply 20
```

- Follow a real value through the chain. Here 50 damage becomes 40, then 20, which shows why order matters.
- For event-driven addons, such as World of Warcraft's, replace "hook" with the game events you register, and add saved data loading as the first step.
- Pair it with a table of every hook you use:

| Hook or event | What we do        | Changes game data? | If the game renames it         |
| ------------- | ----------------- | ------------------ | ------------------------------ |
| onDamage      | Apply armour      | yes                | Armour stops working, no crash |
| onSave        | Write mod version | yes                | Old saves need a default       |

## Scene or entity tree

**Answers:** what objects exist, what is attached to what, and who signals whom?

**Draw it when:** planning a level or prefab, or untangling objects that reach across the tree.

```mermaid
flowchart TB
    level["Level"] --> player["Player<br/>CharacterBody"]
    level --> enemies["Enemies<br/>Group"]
    level --> hud["HUD<br/>CanvasLayer"]
    player --> sprite["Sprite"]
    player --> hit["Hurtbox"]
    player --> cam["Camera"]
    enemies --> e1["Slime × n"]
    hit -. "signal: damaged(amount)" .-> hud
```

- Solid lines are parent to child. Dashed lines are signals or events.
- For entity-component systems, use a grid instead: entities as rows, components as columns, and a second grid for which system reads or writes each.

| Entity | Position | Velocity | Health | PlayerInput |
| ------ | -------- | -------- | ------ | ----------- |
| Player | ✓        | ✓        | ✓      | ✓           |
| Slime  | ✓        | ✓        | ✓      |             |
| Arrow  | ✓        | ✓        |        |             |
| Crate  | ✓        |          | ✓      |             |

## Behaviour tree

**Answers:** how does this character decide what to do next?

**Draw it when:** AI has priorities. For three or four simple modes, a state machine is easier.

```mermaid
flowchart TB
    root{{"? Selector"}} --> flee["→ Sequence: flee"]
    root --> attack["→ Sequence: attack"]
    root --> patrol["Action: patrol"]
    flee --> f1(["Health under 20%?"])
    flee --> f2["Action: run to cover"]
    attack --> a1(["Player in sight?"])
    attack --> a2["Action: move into range"]
    attack --> a3["Action: strike"]
```

- Children are tried left to right. A selector (?) stops at the first success; a sequence (→) stops at the first failure.
- Put the most urgent behaviour on the left, and a fallback that always works on the right.

## Binary layout

**Answers:** which bytes mean what in this file or message?

**Draw it when:** reading a save file, writing a network protocol, or patching memory.

```mermaid
packet-beta
0-31: "Magic number 'SAVE'"
32-47: "Version"
48-63: "Flags"
64-95: "Payload length"
96-127: "CRC-32 of payload"
```

- The numbers are bit positions, 32 to a row. State the byte order beside it.
- Put a version field near the start, so old files can still be recognised.
