import { describe, expect, it } from "vitest";
import { resolveBet, startGame, tileDisplayValue } from "./gameEngine";
import type { EngineState, Tile } from "./types";

const createNumber = (id: string, rank: number): Tile => ({
  id,
  kind: "number",
  label: `${rank} bamboo`,
  suit: "bamboo",
  rank,
});

const createHonor = (id: string, kind: "wind" | "dragon", honorKey: string, label: string): Tile => ({
  id,
  kind,
  honorKey,
  label,
});

const baseValues = {
  "wind-East Wind": 5,
  "wind-South Wind": 5,
  "wind-West Wind": 5,
  "wind-North Wind": 5,
  "dragon-Red Dragon": 5,
  "dragon-Green Dragon": 5,
  "dragon-White Dragon": 5,
};

const createState = (overrides?: Partial<EngineState>): EngineState => ({
  currentHand: [createNumber("c1", 3), createNumber("c2", 4)],
  currentHandTotal: 7,
  history: [],
  score: 0,
  drawPile: [],
  discardPile: [],
  nonNumberValues: { ...baseValues },
  drawPileReshuffles: 0,
  lastResult: null,
  gameOverReason: null,
  ...overrides,
});

describe("gameEngine", () => {
  it("starts with a valid initial state", () => {
    const game = startGame();
    expect(game.currentHand).toHaveLength(2);
    expect(game.currentHandTotal).toBeGreaterThan(0);
    expect(game.score).toBe(0);
    expect(game.history).toHaveLength(0);
    expect(Object.values(game.nonNumberValues).every((v) => v === 5)).toBe(true);
  });

  it("increments score and honor values on win", () => {
    const eastWind = createHonor("w1", "wind", "wind-East Wind", "East Wind");
    const nextNumber = createNumber("n1", 4);
    const state = createState({
      drawPile: [nextNumber, eastWind], // pop order: eastWind then nextNumber
      currentHandTotal: 7,
    });

    const next = resolveBet(state, "higher");
    expect(next.score).toBe(1);
    expect(next.lastResult).toBe("win");
    expect(next.nonNumberValues["wind-East Wind"]).toBe(6);
    expect(next.currentHandTotal).toBe(10);
    expect(next.history).toHaveLength(1);
    expect(next.history[0].total).toBe(7);
  });

  it("decrements honor values and ends at bound", () => {
    const eastWind = createHonor("w1", "wind", "wind-East Wind", "East Wind");
    const lowNumber = createNumber("n1", 1);
    const state = createState({
      drawPile: [lowNumber, eastWind], // total = 6, lower than current 7 => win for lower
      currentHandTotal: 10,
      nonNumberValues: {
        ...baseValues,
        "wind-East Wind": 1,
      },
    });

    // Bet higher intentionally to force a losing round and decrement east wind to 0
    const next = resolveBet(state, "higher");
    expect(next.lastResult).toBe("lose");
    expect(next.nonNumberValues["wind-East Wind"]).toBe(0);
    expect(next.gameOverReason).toContain("wind-East Wind reached value 0");
  });

  it("returns game over when deck is exhausted for third reshuffle", () => {
    const state = createState({
      drawPile: [],
      discardPile: [],
      drawPileReshuffles: 2,
    });

    const next = resolveBet(state, "higher");
    expect(next.gameOverReason).toBe("Draw pile exhausted for the 3rd time.");
  });

  it("uses dynamic value for honor tiles in display helper", () => {
    const tile = createHonor("d1", "dragon", "dragon-Red Dragon", "Red Dragon");
    expect(tileDisplayValue(tile, { ...baseValues, "dragon-Red Dragon": 8 })).toBe(8);
  });
});
