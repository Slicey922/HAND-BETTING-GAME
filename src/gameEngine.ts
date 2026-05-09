import type { BetDirection, EngineState, Tile } from "./types";

const STARTING_NON_NUMBER_VALUE = 5;
const HAND_SIZE = 2;
const MAX_NON_NUMBER_VALUE = 10;
const MIN_NON_NUMBER_VALUE = 0;
const MAX_RESHUFFLES = 3;

const WINDS = ["East Wind", "South Wind", "West Wind", "North Wind"] as const;
const DRAGONS = ["Red Dragon", "Green Dragon", "White Dragon"] as const;
const SUITS = ["bamboo", "character", "dot"] as const;

const createId = (() => {
  let i = 0;
  return () => `${Date.now()}-${i++}`;
})();

const shuffle = <T,>(items: T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const createBaseDeck = (): Tile[] => {
  const deck: Tile[] = [];

  for (const suit of SUITS) {
    for (let rank = 1; rank <= 9; rank += 1) {
      for (let copy = 0; copy < 4; copy += 1) {
        deck.push({
          id: createId(),
          kind: "number",
          label: `${rank} ${suit}`,
          suit,
          rank,
        });
      }
    }
  }

  for (const wind of WINDS) {
    for (let copy = 0; copy < 4; copy += 1) {
      deck.push({
        id: createId(),
        kind: "wind",
        label: wind,
        honorKey: `wind-${wind}`,
      });
    }
  }

  for (const dragon of DRAGONS) {
    for (let copy = 0; copy < 4; copy += 1) {
      deck.push({
        id: createId(),
        kind: "dragon",
        label: dragon,
        honorKey: `dragon-${dragon}`,
      });
    }
  }

  return deck;
};

const initNonNumberValues = (): Record<string, number> => {
  const values: Record<string, number> = {};
  for (const wind of WINDS) values[`wind-${wind}`] = STARTING_NON_NUMBER_VALUE;
  for (const dragon of DRAGONS) values[`dragon-${dragon}`] = STARTING_NON_NUMBER_VALUE;
  return values;
};

const getTileValue = (tile: Tile, values: Record<string, number>): number => {
  if (tile.kind === "number") return tile.rank ?? 0;
  if (!tile.honorKey) return STARTING_NON_NUMBER_VALUE;
  return values[tile.honorKey] ?? STARTING_NON_NUMBER_VALUE;
};

const handTotal = (hand: Tile[], values: Record<string, number>): number =>
  hand.reduce((sum, tile) => sum + getTileValue(tile, values), 0);

const drawHand = (
  state: Pick<EngineState, "drawPile" | "discardPile" | "drawPileReshuffles">
) => {
  let drawPile = [...state.drawPile];
  let discardPile = [...state.discardPile];
  let drawPileReshuffles = state.drawPileReshuffles;
  const hand: Tile[] = [];

  while (hand.length < HAND_SIZE) {
    if (drawPile.length === 0) {
      drawPileReshuffles += 1;
      if (drawPileReshuffles >= MAX_RESHUFFLES) {
        return {
          hand,
          drawPile,
          discardPile,
          drawPileReshuffles,
          deckOut: true,
        };
      }

      const freshDeck = createBaseDeck();
      drawPile = shuffle([...freshDeck, ...discardPile]);
      discardPile = [];
    }

    const tile = drawPile.pop();
    if (!tile) break;
    hand.push(tile);
  }

  return { hand, drawPile, discardPile, drawPileReshuffles, deckOut: false };
};

const applyDynamicHonorValues = (
  values: Record<string, number>,
  hand: Tile[],
  roundResult: "win" | "lose"
) => {
  const nextValues = { ...values };
  const delta = roundResult === "win" ? 1 : -1;

  for (const tile of hand) {
    if ((tile.kind === "dragon" || tile.kind === "wind") && tile.honorKey) {
      const current = nextValues[tile.honorKey] ?? STARTING_NON_NUMBER_VALUE;
      nextValues[tile.honorKey] = Math.max(
        MIN_NON_NUMBER_VALUE,
        Math.min(MAX_NON_NUMBER_VALUE, current + delta)
      );
    }
  }

  return nextValues;
};

const gameOverByHonorBounds = (values: Record<string, number>): string | null => {
  const outOfBounds = Object.entries(values).find(
    ([, value]) => value <= MIN_NON_NUMBER_VALUE || value >= MAX_NON_NUMBER_VALUE
  );

  if (!outOfBounds) return null;
  return `${outOfBounds[0]} reached value ${outOfBounds[1]}.`;
};

export const startGame = (): EngineState => {
  const nonNumberValues = initNonNumberValues();
  const drawPile = shuffle(createBaseDeck());
  const firstDraw = drawHand({ drawPile, discardPile: [], drawPileReshuffles: 0 });

  return {
    currentHand: firstDraw.hand,
    currentHandTotal: handTotal(firstDraw.hand, nonNumberValues),
    history: [],
    score: 0,
    drawPile: firstDraw.drawPile,
    discardPile: firstDraw.discardPile,
    nonNumberValues,
    drawPileReshuffles: firstDraw.drawPileReshuffles,
    lastResult: null,
    gameOverReason: firstDraw.deckOut ? "Draw pile exhausted 3 times." : null,
  };
};

export const resolveBet = (
  state: EngineState,
  direction: BetDirection
): EngineState => {
  if (state.gameOverReason) return state;

  const nextDraw = drawHand({
    drawPile: state.drawPile,
    discardPile: [...state.discardPile, ...state.currentHand],
    drawPileReshuffles: state.drawPileReshuffles,
  });

  if (nextDraw.deckOut || nextDraw.hand.length < HAND_SIZE) {
    return {
      ...state,
      drawPile: nextDraw.drawPile,
      discardPile: nextDraw.discardPile,
      drawPileReshuffles: nextDraw.drawPileReshuffles,
      gameOverReason: "Draw pile exhausted for the 3rd time.",
    };
  }

  const nextTotal = handTotal(nextDraw.hand, state.nonNumberValues);
  const didWin =
    direction === "higher"
      ? nextTotal > state.currentHandTotal
      : nextTotal < state.currentHandTotal;

  const lastResult: "win" | "lose" = didWin ? "win" : "lose";
  const newValues = applyDynamicHonorValues(
    state.nonNumberValues,
    nextDraw.hand,
    lastResult
  );
  const honorBoundReason = gameOverByHonorBounds(newValues);

  return {
    ...state,
    currentHand: nextDraw.hand,
    currentHandTotal: handTotal(nextDraw.hand, newValues),
    history: [
      {
        id: createId(),
        tiles: state.currentHand,
        total: state.currentHandTotal,
      },
      ...state.history,
    ].slice(0, 8),
    score: didWin ? state.score + 1 : state.score,
    drawPile: nextDraw.drawPile,
    discardPile: nextDraw.discardPile,
    nonNumberValues: newValues,
    drawPileReshuffles: nextDraw.drawPileReshuffles,
    lastResult,
    gameOverReason: honorBoundReason,
  };
};

export const tileDisplayValue = (
  tile: Tile,
  values: Record<string, number>
): number => getTileValue(tile, values);
