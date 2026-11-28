import assert from "node:assert/strict";
import { test } from "node:test";
import { ARMY } from "./robot-army.ts";
import { isRobotId, LEGENDS, robotById } from "./robot-catalog.ts";
import {
  emptyRobots,
  isWatchCardAvailable,
  meetRobot,
  normalizeRobots,
  validFusion,
} from "./robot-engine.ts";

test("both promoted cards are available and Golden Kaldkeite can be summoned with existing progress", () => {
  const id = "rb-golden-kaldkeite";
  assert.ok(isRobotId(id), "Golden Kaldkeite is a real robot, not a preview");
  assert.equal(robotById(id).name, "황금 칼드케이트");
  const existing = normalizeRobots({
    cards: { "rb-bluecabi": { uses: 2, grade: 0 }, "pv-golden-kaldkeite": { uses: 3 } },
    parts: 9,
  });
  for (const profile of [emptyRobots(), existing]) {
    assert.ok(isWatchCardAvailable(profile, "rb-bluecabi"));
    assert.ok(isWatchCardAvailable(profile, id));
  }
  assert.deepEqual(meetRobot(existing, id), {
    ...existing,
    cards: { "rb-bluecabi": { uses: 2, grade: 0 }, [id]: { uses: 0, grade: 0 } },
  });
  assert.equal(normalizeRobots({ grade: 2 }).cards[id], undefined);
  assert.equal(validFusion(existing, [id, "rb-bluecabi"]), false);
  assert.equal(LEGENDS.length, 6);
  assert.equal(ARMY.length, 100);
  assert.ok(!ARMY.some((entry) => entry.species === id));
});
