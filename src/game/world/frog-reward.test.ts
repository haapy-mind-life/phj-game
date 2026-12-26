import assert from "node:assert/strict";
import test from "node:test";
import { migrateSave, reduceWorld } from "../../lib/world-model.ts";

test("winning frog coins and stars earns 40 saved star coins exactly once", () => {
  const old = migrateSave({ money: 123, aquariumFish: 2 });
  const action = { type: "settle-frog", id: "frog-test", coins: 5, stars: 3 } as const;
  const next = reduceWorld(old, action);
  assert.equal(next.money, 163);
  assert.equal(next.aquariumFish, 2);
  assert.equal(reduceWorld(next, action), next);
  assert.equal(migrateSave(next).money, 163);
  assert.equal(reduceWorld(next, { ...action, id: "frog-other", stars: 2 }), next);
});
