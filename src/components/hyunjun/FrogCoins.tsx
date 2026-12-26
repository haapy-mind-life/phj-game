import { useEffect, useRef, useState } from "react";
import {
  createFrog,
  FROG_COLS,
  FROG_ROWS,
  FROG_GOAL,
  FROG_REWARD,
  hopFrog,
  type FrogDirection,
} from "@/game/play/minis/frog-coins";
import { useGame } from "@/lib/game-state";
import "./frog-coins.css";

const KEYS: Record<string, FrogDirection> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};
const CONTROLS = [
  ["up", "↑", "위"],
  ["left", "←", "왼쪽"],
  ["down", "↓", "아래"],
  ["right", "→", "오른쪽"],
] as const;

export function FrogCoins({ onClose }: { onClose: () => void }) {
  const [game, setGame] = useState(createFrog);
  const [runId, setRunId] = useState(() => `frog-${crypto.randomUUID()}`);
  const { state, dispatch } = useGame();
  useEffect(() => {
    if (game.won)
      dispatch({ type: "settle-frog", id: runId, coins: game.coins, stars: game.stars });
  }, [game.won, game.coins, game.stars, runId, dispatch]);
  const retry = () => {
    setRunId(`frog-${crypto.randomUUID()}`);
    setGame(createFrog());
  };
  const dialog = useRef<HTMLDivElement>(null);
  const hop = (direction: FrogDirection) => setGame((previous) => hopFrog(previous, direction));

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    return () => previous?.focus();
  }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const direction = KEYS[event.key];
      if (!direction || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      setGame((previous) => hopFrog(previous, direction));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <div className="adv-modal">
      <div
        className="adv-game frog-game"
        role="dialog"
        aria-modal="true"
        aria-labelledby="frog-title"
        ref={dialog}
        tabIndex={-1}
      >
        <header>
          <h2 id="frog-title">🐸 개구리 코인별</h2>
          <button type="button" onClick={onClose}>
            월드로 돌아가기
          </button>
        </header>
        <p>
          화살표를 누르거나 옆의 연잎을 톡! 코인과 별을 모두 모아 보자. 성공하면 {FROG_REWARD}코인을
          받아!
        </p>
        <div className="adv-game-hud" aria-live="polite">
          <b>
            🪙 {game.coins}/{FROG_GOAL.coins}
          </b>
          <b>
            ⭐ {game.stars}/{FROG_GOAL.stars}
          </b>
        </div>
        <p>내 돈: {state.money.toLocaleString("ko-KR")}코인</p>
        <div className="frog-pond" aria-label="연잎 연못">
          {Array.from({ length: FROG_ROWS * FROG_COLS }, (_, index) => {
            const x = index % FROG_COLS;
            const y = Math.floor(index / FROG_COLS);
            const occupied = x === game.x && y === game.y;
            const token = game.tokens.find((item) => item.x === x && item.y === y);
            const adjacent = Math.abs(x - game.x) + Math.abs(y - game.y) === 1;
            return (
              <button
                type="button"
                key={index}
                className={`frog-lily ${occupied ? "frog-here" : ""}`}
                disabled={!adjacent || game.won}
                aria-label={`${y + 1}행 ${x + 1}열 ${occupied ? "개구리" : token?.kind === "coin" ? "코인" : token?.kind === "star" ? "별" : "연잎"}`}
                onClick={() =>
                  hop(x < game.x ? "left" : x > game.x ? "right" : y < game.y ? "up" : "down")
                }
              >
                {occupied
                  ? "🐸"
                  : token?.kind === "coin"
                    ? "🪙"
                    : token?.kind === "star"
                      ? "⭐"
                      : "·"}
              </button>
            );
          })}
        </div>
        <div className="frog-controls">
          {CONTROLS.map(([direction, symbol, label]) => (
            <button
              type="button"
              key={direction}
              aria-label={label + "로 뛰기"}
              onClick={() => hop(direction)}
              disabled={game.won}
            >
              {symbol}
            </button>
          ))}
        </div>
        {game.won && (
          <div className="frog-success" role="status">
            <b>🎉 성공! 보상 {FROG_REWARD}코인을 받았어!</b>
            <button type="button" className="adv-primary" onClick={retry}>
              다시 놀기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
