import assert from "node:assert/strict";
import test from "node:test";
import { createFrog, hopFrog, frogReward } from "./frog-coins.ts";

test("frog hops and collects one item only once", () => {
  const game = createFrog();
  const right = hopFrog(game, "right");
  assert.equal(right.x, 1);
  assert.equal(right.coins, 1);
  assert.equal(hopFrog(hopFrog(right, "left"), "right").coins, 1);
  assert.equal(game.coins, 0);
});

test("frog stays inside the pond", () => {
  const game = createFrog();
  assert.equal(hopFrog(game, "left"), game);
  assert.equal(hopFrog(game, "up"), game);
});

test("collecting every coin and star completes the game, and movement stops", () => {
  let game = createFrog();
  for (const dir of [
    "right",
    "right",
    "right",
    "right",
    "down",
    "left",
    "left",
    "left",
    "left",
    "down",
    "right",
    "right",
    "right",
    "right",
  ] as const) {
    game = hopFrog(game, dir);
  }
  assert.equal(game.coins, 5);
  assert.equal(game.stars, 3);
  assert.equal(game.won, true);
  assert.equal(hopFrog(game, "left"), game);
});

test("reward is granted only for a complete exact set of collected tokens", () => {
  assert.equal(frogReward(5, 3), 40);
  assert.equal(frogReward(4, 3), 0);
  assert.equal(frogReward(5, 2), 0);
  assert.equal(frogReward(6, 3), 0);
  assert.equal(frogReward(NaN, 3), 0);
});
