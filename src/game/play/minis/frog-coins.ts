export const FROG_COLS = 5;
export const FROG_ROWS = 4;
export type FrogDirection = "up" | "down" | "left" | "right";
type Token = { x: number; y: number; kind: "coin" | "star" };
const TOKENS: readonly Token[] = [
  { x: 1, y: 0, kind: "coin" },
  { x: 3, y: 0, kind: "star" },
  { x: 4, y: 0, kind: "coin" },
  { x: 4, y: 1, kind: "star" },
  { x: 2, y: 1, kind: "coin" },
  { x: 0, y: 1, kind: "coin" },
  { x: 1, y: 2, kind: "star" },
  { x: 4, y: 2, kind: "coin" },
];
export const FROG_GOAL = { coins: 5, stars: 3 } as const;
export const FROG_REWARD = 40;
export function frogReward(coins: number, stars: number): number {
  return coins === FROG_GOAL.coins && stars === FROG_GOAL.stars ? FROG_REWARD : 0;
}
export type FrogGame = {
  x: number;
  y: number;
  tokens: readonly Token[];
  coins: number;
  stars: number;
  won: boolean;
};

export const createFrog = (): FrogGame => ({
  x: 0,
  y: 0,
  tokens: TOKENS,
  coins: 0,
  stars: 0,
  won: false,
});
const DELTA = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] } as const;
export function hopFrog(game: FrogGame, direction: FrogDirection): FrogGame {
  if (game.won) return game;
  const [dx, dy] = DELTA[direction];
  const x = game.x + dx;
  const y = game.y + dy;
  if (x < 0 || x >= FROG_COLS || y < 0 || y >= FROG_ROWS) return game;
  const token = game.tokens.find((item) => item.x === x && item.y === y);
  const tokens = game.tokens.filter((item) => item !== token);
  return {
    x,
    y,
    tokens,
    coins: game.coins + Number(token?.kind === "coin"),
    stars: game.stars + Number(token?.kind === "star"),
    won: tokens.length === 0,
  };
}
