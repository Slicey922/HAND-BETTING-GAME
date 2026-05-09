# Changelog

## PR-Style Summary

### Added

- Implemented full Mahjong Hand Betting Game flow:
  - landing page with `New Game`
  - top-5 leaderboard persisted in `localStorage`
  - gameplay actions (`Bet Higher` / `Bet Lower`)
  - draw/discard counters and reshuffle counter
  - hand history view and end-game summary
- Added a pure game engine in `src/gameEngine.ts`:
  - deck generation for number, wind, and dragon tiles
  - betting resolution and score handling
  - dynamic honor tile value scaling
  - game-over rules for value bounds and third deck exhaustion
- Added domain types in `src/types.ts`.
- Added persistence helper in `src/storage.ts`.
- Added walkthrough guidance in `WALKTHROUGH_CHECKLIST.md`.
- Added automated engine tests with Vitest in `src/gameEngine.test.ts`.

### Improved

- Replaced starter template styling with polished game UI.
- Added transitions and micro-interactions:
  - panel entry animations
  - button/stat/tile hover transitions
  - win/lose feedback animations
- Expanded `README.md` with setup, assumptions, architecture, testing, and AI usage note.

### Verification

- `npm run lint` passes.
- `npm run test` passes.
- `npm run build` passes.
