import { useMemo, useState } from "react";
import { resolveBet, startGame, tileDisplayValue } from "./gameEngine";
import { saveScore, loadTopScores } from "./storage";
import type {
  BetDirection,
  EngineState,
  GameStatus,
  LeaderboardEntry,
  Tile,
} from "./types";

const prettyHonorName = (key: string) => key.replace("wind-", "").replace("dragon-", "");

const TileCard = ({
  tile,
  nonNumberValues,
  compact = false,
}: {
  tile: Tile;
  nonNumberValues: Record<string, number>;
  compact?: boolean;
}) => {
  const tileClass = `tile-card ${tile.kind} ${compact ? "compact" : ""}`;
  return (
    <article className={tileClass}>
      <p className="tile-label">{tile.label}</p>
      <p className="tile-value">Value: {tileDisplayValue(tile, nonNumberValues)}</p>
    </article>
  );
};

function App() {
  const [status, setStatus] = useState<GameStatus>("landing");
  const [playerName, setPlayerName] = useState<string>("");
  const [topScores, setTopScores] = useState<LeaderboardEntry[]>(() => loadTopScores());
  const [engine, setEngine] = useState<EngineState | null>(null);

  const launchGame = () => {
    setEngine(startGame());
    setStatus("playing");
  };

  const placeBet = (direction: BetDirection) => {
    if (!engine) return;
    const updated = resolveBet(engine, direction);
    setEngine(updated);

    if (updated.gameOverReason) {
      setTopScores(saveScore(playerName, updated.score));
      setStatus("game-over");
    }
  };

  const finishToLanding = () => {
    setStatus("landing");
    setEngine(null);
  };

  const sortedHonorValues = useMemo(() => {
    if (!engine) return [];
    return Object.entries(engine.nonNumberValues).sort(([a], [b]) => a.localeCompare(b));
  }, [engine]);

  const resultClass =
    engine?.lastResult === "win"
      ? "result-text win"
      : engine?.lastResult === "lose"
        ? "result-text lose"
        : "result-text";

  return (
    <main className="app-shell">
      {status === "landing" && (
        <section className="panel animate-in">
          <header>
            <p className="eyebrow">Technical Assessment</p>
            <h1>Mahjong Hand Betting Game</h1>
            <p className="lead">
              Bet whether the next hand will be higher or lower than the current hand.
            </p>
          </header>
          <button type="button" className="button primary" onClick={launchGame}>
            New Game
          </button>
          <label className="name-input-wrap">
            <span>Player Name</span>
            <input
              type="text"
              value={playerName}
              onChange={(event) => setPlayerName(event.target.value)}
              placeholder="Enter your name"
              maxLength={24}
            />
          </label>
          <section className="leaderboard">
            <h2>Top 5 High Scores</h2>
            {topScores.length === 0 && <p>No scores yet. Start the first run.</p>}
            {topScores.length > 0 && (
              <ol>
                {topScores.map((entry, index) => (
                  <li key={`${entry.name}-${entry.score}-${index}`}>
                    #{index + 1} - {entry.name}: {entry.score}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </section>
      )}

      {status === "playing" && engine && (
        <section className="panel animate-in">
          <header className="game-header">
            <div>
              <p className="eyebrow">Current Score</p>
              <h2>{engine.score}</h2>
            </div>
            <button type="button" className="button secondary" onClick={finishToLanding}>
              Exit to Landing
            </button>
          </header>

          <section className="stats-row">
            <div className="stat-card">Draw Pile: {engine.drawPile.length}</div>
            <div className="stat-card">Discard Pile: {engine.discardPile.length}</div>
            <div className="stat-card">Reshuffles: {engine.drawPileReshuffles}/3</div>
          </section>

          <section className="hand-area">
            <h3>Current Hand Total: {engine.currentHandTotal}</h3>
            <div className="tiles-grid">
              {engine.currentHand.map((tile) => (
                <TileCard key={tile.id} tile={tile} nonNumberValues={engine.nonNumberValues} />
              ))}
            </div>
            <div className="actions">
              <button type="button" className="button primary" onClick={() => placeBet("higher")}>
                Bet Higher
              </button>
              <button type="button" className="button ghost" onClick={() => placeBet("lower")}>
                Bet Lower
              </button>
            </div>
            <p className={resultClass}>
              Last round: {engine.lastResult ? engine.lastResult.toUpperCase() : "N/A"}
            </p>
          </section>

          <section className="honor-values">
            <h3>Dynamic Honor Tile Values</h3>
            <ul>
              {sortedHonorValues.map(([key, value]) => (
                <li key={key}>
                  <span>{prettyHonorName(key)}</span>
                  <strong>{value}</strong>
                </li>
              ))}
            </ul>
          </section>

          <section className="history">
            <h3>History</h3>
            {engine.history.length === 0 && <p>No previous hands yet.</p>}
            {engine.history.length > 0 && (
              <div className="history-grid">
                {engine.history.map((round) => (
                  <article key={round.id} className="history-card">
                    <p className="history-total">Total: {round.total}</p>
                    <div className="history-tiles">
                      {round.tiles.map((tile) => (
                        <TileCard
                          key={tile.id}
                          tile={tile}
                          nonNumberValues={engine.nonNumberValues}
                          compact
                        />
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </section>
      )}

      {status === "game-over" && engine && (
        <section className="panel animate-in">
          <header>
            <p className="eyebrow">Game Over</p>
            <h2>Final Score: {engine.score}</h2>
            <p>{engine.gameOverReason}</p>
          </header>
          <div className="actions">
            <button type="button" className="button primary" onClick={launchGame}>
              Play Again
            </button>
            <button type="button" className="button secondary" onClick={finishToLanding}>
              Back to Landing
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
