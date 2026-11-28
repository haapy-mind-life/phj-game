import { test } from "node:test";
import assert from "node:assert/strict";
import { isRobotId } from "./robot-catalog.ts";
import { normalizeRobots } from "./robot-engine.ts";

test("old preview ids are not treated as acquired robot cards", () => {
  assert.equal(isRobotId("pv-bluecabi"), false);
  assert.equal(isRobotId("pv-golden-kaldkeite"), false);
  const saved = normalizeRobots({
    cards: {
      "pv-bluecabi": { uses: 7 },
      "pv-golden-kaldkeite": { uses: 3 },
      "rb-police": { uses: 2 },
    },
  });
  assert.deepEqual(Object.keys(saved.cards), ["rb-police"]);
});
