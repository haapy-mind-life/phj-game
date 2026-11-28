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
import { PREVIEW_ROBOTS } from "./robot-preview.ts";

test("Blue Cabi is a distinct summon card for new and existing saves", () => {
  const id = "rb-bluecabi";
  assert.ok(isRobotId(id), "Blue Cabi must be a real species, not a preview");
  assert.equal(robotById(id).name, "블루카비");
  assert.ok(isWatchCardAvailable(emptyRobots(), id));
  const old = normalizeRobots({ cards: { "rb-fire": { uses: 3, grade: 0 } }, parts: 9 });
  assert.ok(isWatchCardAvailable(old, id));
  assert.deepEqual(meetRobot(old, id), {
    ...old,
    cards: { ...old.cards, [id]: { uses: 0, grade: 0 } },
  });
  assert.equal(normalizeRobots({ grade: 2 }).cards[id], undefined);
});

test("summoning Blue Cabi does not add a fusion or change the army and legendary slots", () => {
  const id = "rb-bluecabi";
  assert.ok(isRobotId(id));
  assert.equal(validFusion(emptyRobots(), [id, "rb-police"]), false);
  assert.equal(ARMY.length, 100);
  assert.ok(ARMY.every((member) => member.species !== id));
  assert.equal(LEGENDS.length, 6);
  assert.deepEqual(
    PREVIEW_ROBOTS.map((robot) => robot.workName),
    ["황금 칼드케이트"],
  );
});
