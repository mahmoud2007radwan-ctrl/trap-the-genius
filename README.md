# Trap the Genius

A browser implementation of **Quoridor**: two pawns race to the opposite side of a
9×9 board, and each player gets ten walls to slow the other one down.

**[▶ Play it](https://mahmoud2007radwan-ctrl.github.io/trap-the-genius/)**

Built with React 19 and Vite. No game engine, no board-game library — the rules,
the pathfinding and the AI are all written from scratch.

---

## How to play

On your turn you do exactly one of two things:

1. **Move your pawn** one square up, down, left or right.
2. **Place a wall** between two squares, which blocks that crossing for both players.

Player 1 starts at the bottom and wins by reaching the **top** row.
Player 2 starts at the top and wins by reaching the **bottom** row.

### The rule that makes it a game

> A wall may never leave a player with **no route at all** to their goal.

You can make someone walk the long way around. You can never seal them in. Without
this rule the first player would simply build a box around the second one, and the
game would be over.

### Extra rules

- **Jumping.** If the two pawns end up face to face, you may leap straight over your
  opponent. If a wall sits directly behind them, you step diagonally past them instead.
- **Walls are two squares long** and may not cross or overlap an existing wall.
- Each player has **10 walls**. Spend them carefully; they do not come back.

### Controls

| Key | Action |
| --- | --- |
| `M` | Switch to move mode |
| `W` | Switch to wall mode |
| Click | Choose a highlighted square, or a wall slot |

---

## Two ways to play

**1 vs 1** — two people, one keyboard, one board.

**1 vs Computer** — play against *Genius AI* at one of three levels:

| Level | Behaviour |
| --- | --- |
| Easy | Heads for the goal, often takes a worse step |
| Medium | Mostly optimal, places a wall about a third of the time |
| Hard | Near-optimal routing, places a wall about 70% of the time |

---

## Running it locally

```bash
npm install
npm run dev
```

Then open the address Vite prints.

### With match history (optional)

A small Express server stores finished matches in `server/data/matches.json`:

```bash
npm start
```

That runs the API and the dev server together, and Vite proxies `/api` to the API on
port 3001. Finished matches then appear in the "recent matches" panel.

| Method | Route | Does |
| --- | --- | --- |
| `GET` | `/api/matches` | Returns the stored matches |
| `POST` | `/api/matches` | Stores one result |

**The game works perfectly well without it** — the published version on GitHub Pages
has no backend at all, so the panel simply stays empty.

---

## How it works

### Walls are edges, not squares

A wall is stored as a single anchor — a row, a column and a direction — and it blocks
**two crossings** between squares. Blocked crossings are kept in a `Set`, so asking
"can I step from here to there?" is a single lookup rather than a scan through every
wall on the board.

That set is cached in a `WeakMap` keyed on the walls array itself. It stays correct
only because the walls array is never mutated: placing a wall always creates a new
array, never calls `push`.

### Validating a wall is a graph problem

Every time a player reaches for a wall, the game runs a **breadth-first search** from
each pawn to its goal row. If either search comes back empty, the wall is rejected
before it is ever placed.

The search deliberately **ignores the pawns**. "Does a route exist?" and "can I walk
it right now?" are different questions, and only the first one decides whether a wall
is legal — otherwise a wall would look illegal just because someone happened to be
standing in the corridor.

### The AI

The computer scores every legal step by the **shortest remaining path** to its goal,
using the same BFS, and takes the best one. Difficulty is not a different algorithm —
it is how much random noise is added to that score before sorting.

For walls, it considers every legal position on the board and keeps only those that
lengthen the human's route **without** lengthening its own by more than one step. Then
it takes the most damaging of those, with a probability set by the difficulty.

---

## Project structure

```
trap-the-genius/
├── src/
│   ├── App.jsx       rules, pathfinding, AI and every screen
│   ├── main.jsx      React entry point
│   └── styles.css    the whole visual system
├── server/
│   └── server.js     optional Express match-history API
├── index.html
└── vite.config.js
```

Most of the interesting code is in `src/App.jsx`: the top ~120 lines are pure game
logic with no React in them at all — `wallEdges`, `blockedEdges`, `neighbors`,
`hasPath`, `shortestDistance`, `legalMoves` and `wallError`.
