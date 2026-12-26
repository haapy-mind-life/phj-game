import assert from "node:assert/strict";
import test from "node:test";
import { migrateSave, reduceWorld } from "../../lib/world-model.ts";

test("old saves preserve fishing records but do not invent fish", () => {
  const old = migrateSave({ money: 123, miniBest: { fishing: 5 } });
  assert.equal(old.aquariumFish, 0);
  assert.equal(old.money, 123);
  assert.equal(old.miniBest.fishing, 5);
});

test("lake fishing puts caught fish in the aquarium exactly once", () => {
  const state = migrateSave({ aquariumFish: 2 });
  const action = { type: "settle-mini", game: "fishing", id: "mini-fish", score: 3 } as const;
  const next = reduceWorld(state, action);
  assert.equal(next.aquariumFish, 5);
  assert.equal(reduceWorld(next, action), next);
  assert.equal(migrateSave(next).aquariumFish, 5);
  assert.equal(reduceWorld(next, { ...action, id: "mini-stars", game: "stars" }).aquariumFish, 5);
});

test("fishing catch count is bounded by the existing score rules", () => {
  const state = migrateSave({ aquariumFish: -8 });
  assert.equal(state.aquariumFish, 0);
  assert.equal(
    reduceWorld(state, { type: "settle-mini", game: "fishing", id: "bad", score: -1 }),
    state,
  );
  assert.equal(
    reduceWorld(state, { type: "settle-mini", game: "fishing", id: "limit", score: 100 })
      .aquariumFish,
    5,
  );
});
