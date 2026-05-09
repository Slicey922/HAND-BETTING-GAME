# Video Walkthrough Script + Checklist

Use this as a 4-6 minute guided recording flow.

## 1) Intro (20-30s)

- Briefly state the project goal: hand betting game with Mahjong tiles.
- Mention the key evaluation goals: state management, polish, and extensibility.

## 2) Landing + Leaderboard (30-45s)

- Show `New Game`.
- Show persisted top-5 leaderboard and explain that it uses `localStorage`.

## 3) Gameplay Loop (90-120s)

- Start a new game.
- Point out:
  - current hand total
  - tile visuals and per-tile values
  - `Bet Higher` and `Bet Lower`
  - draw/discard counters
  - reshuffle counter
- Place 2-3 bets and explain win/loss scoring behavior.
- Highlight history panel updates after each round.

## 4) Dynamic Honor Values (60-75s)

- Explain:
  - dragons/winds start at value `5`
  - participating in winning hands increments value
  - participating in losing hands decrements value
- Show the honor values list changing live.

## 5) End Conditions (45-60s)

- Explain and demonstrate/describe:
  - game over when any honor value reaches `0` or `10`
  - game over when draw pile is exhausted for the 3rd time
- Show game-over screen with final score and reason.

## 6) Architecture + Extensibility (45-60s)

- `src/gameEngine.ts`: pure game rules and state transitions.
- `src/types.ts`: shared domain model.
- `src/storage.ts`: persistence boundary.
- `src/App.tsx`: view composition and user interactions.
- Mention this separation makes onsite feature additions easier.

## 7) Testing + Quality (30-45s)

- Show `npm run test` and summarize covered rules:
  - initial state sanity
  - score increment on wins
  - honor value increment/decrement
  - bound-triggered game over
  - third-reshuffle game over
- Mention lint + build checks.

## Pre-Submit Checklist

- [ ] `npm run lint` passes
- [ ] `npm run test` passes
- [ ] `npm run build` passes
- [ ] README includes setup and AI-usage note
- [ ] repo is public and link is ready
- [ ] video includes both gameplay and technical architecture
