# Hand Betting Game (Mahjong Tiles)

Web implementation of the technical assessment game using React + TypeScript + Vite.

## Setup

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Full pre-demo validation:

```bash
npm run demo-check
```

## What Is Implemented

- Landing page with player-name input, `New Game`, and top-5 leaderboard (persisted to `localStorage`)
- Full betting gameplay (`Bet Higher` / `Bet Lower`)
- Mahjong tile set:
  - Number tiles (1-9 across 3 suits)
  - Winds and Dragons
- Dynamic non-number tile values:
  - Start at 5
  - +1 if the tile appears in a winning hand
  - -1 if the tile appears in a losing hand
- Draw/discard pile counters
- Reshuffle behavior:
  - When draw pile is empty, fresh deck + discard pile are shuffled into draw pile
- Game over conditions:
  - Any honor tile value reaches 0 or 10
  - Draw pile is exhausted for the 3rd time
- History panel for previous hands
- End-of-game summary with final score

## Assumptions

- Hand size is fixed at 2 tiles.
- A successful bet means:
  - `higher`: next total is strictly greater than current total
  - `lower`: next total is strictly lower than current total
- Equal totals are treated as a losing outcome.
- Score increments by `+1` for each successful bet.

## Code Organization

- `src/gameEngine.ts`: game rules, deck creation, draw flow, betting resolution
- `src/types.ts`: shared domain types
- `src/storage.ts`: leaderboard persistence
- `src/App.tsx`: UI screens and interaction flow
- `src/index.css`: game styling and transitions

## Tests

```bash
npm run test
```

Unit tests cover core engine behaviors:

- initial state validity
- score progression on winning bets
- dynamic honor tile value updates
- game over by honor value bounds (`0` or `10`)
- game over on third deck exhaustion

## Video Walkthrough Aid

- A ready-to-use walkthrough script/checklist is included in `WALKTHROUGH_CHECKLIST.md`.
- A PR-style change summary is included in `CHANGELOG.md`.

## Handwritten vs AI Usage

- **Handwritten:** project architecture decisions, game rules interpretation, component/state structure, and implementation validation.
- **AI-assisted:** drafting and accelerating portions of UI and game logic implementation.
