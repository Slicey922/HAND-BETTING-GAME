export type TileKind = "number" | "wind" | "dragon";
export type BetDirection = "higher" | "lower";
export type GameStatus = "landing" | "playing" | "game-over";

export interface Tile {
  id: string;
  kind: TileKind;
  label: string;
  suit?: "bamboo" | "character" | "dot";
  rank?: number;
  honorKey?: string;
}

export interface RoundRecord {
  id: string;
  tiles: Tile[];
  total: number;
}

export interface EngineState {
  currentHand: Tile[];
  currentHandTotal: number;
  history: RoundRecord[];
  score: number;
  drawPile: Tile[];
  discardPile: Tile[];
  nonNumberValues: Record<string, number>;
  drawPileReshuffles: number;
  lastResult: "win" | "lose" | null;
  gameOverReason: string | null;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
}
