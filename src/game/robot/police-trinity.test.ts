import assert from "node:assert/strict";
import test from "node:test";
import { ARMY } from "./robot-army.ts";
import {
  FEATURED_MAIN,
  LEGENDS,
  POLICE_TRIO,
  POLICE_TRIO_NAME,
  POLICE_TRIO_SWORD,
  isPoliceTrio,
  isRobotId,
  robotById,
  type RobotSpeciesId,
} from "./robot-catalog.ts";
import {
  POLICE_TRIO_BONUS,
  canPickForFusion,
  emptyRobots,
  fusionOrder,
  isGiantTeam,
  isTrinityFusion,
  normalizeRobots,
  recordFusion,
  teamPower,
  teamWeapon,
  validFusion,
  validGiantFusion,
} from "./robot-engine.ts";

// Hyunjun's 트리니X (2026-12-23): Blue Cabi + police bus + police truck, very strong.
const TRIO: RobotSpeciesId[] = ["rb-police-bus", "rb-bluecabi", "rb-police-truck"];

test("the police bus and police truck are new starter police robots with vehicle details", () => {
  for (const id of ["rb-police-bus", "rb-police-truck"] as const) {
    assert.ok(isRobotId(id), id);
    const r = robotById(id);
    assert.equal(r.family, "police");
    assert.equal(r.starter, true);
    assert.equal(r.summonOnly, undefined, "they can be summoned and fused like other robots");
  }
  assert.equal(robotById("rb-police-bus").vehicle, "bus");
  assert.equal(robotById("rb-police-truck").vehicle, "truck");
});

test("the three in any order are 트리니X: Blue Cabi body, truck arms, bus legs", () => {
  assert.equal(POLICE_TRIO_NAME, "트리니X");
  assert.ok(isPoliceTrio(TRIO));
  assert.ok(isTrinityFusion(TRIO));
  assert.deepEqual(fusionOrder(TRIO), ["rb-bluecabi", "rb-police-truck", "rb-police-bus"]);
  assert.deepEqual([...POLICE_TRIO], fusionOrder(TRIO));
  assert.ok(validFusion(emptyRobots(), TRIO));
  assert.equal(isGiantTeam(TRIO), false);
});

test("트리니X is stronger than a plain trio and carries its own blade", () => {
  const p = emptyRobots();
  assert.equal(teamPower(p, TRIO), 3 + POLICE_TRIO_BONUS);
  assert.ok(teamPower(p, TRIO) > teamPower(p, ["rb-police", "rb-police-bus", "rb-police-truck"]));
  assert.deepEqual(teamWeapon(TRIO), POLICE_TRIO_SWORD);
  assert.ok(POLICE_TRIO_SWORD.range > robotById("rb-police-truck").weapon.range + 80);
});

test("Blue Cabi fuses only as the trinity body; the bus and truck still mix freely", () => {
  const p = emptyRobots();
  assert.equal(validFusion(p, ["rb-bluecabi", "rb-police"]), false);
  assert.equal(validFusion(p, ["rb-bluecabi", "rb-police-bus"]), false, "all three are needed");
  assert.equal(validFusion(p, ["rb-bluecabi", "rb-police-bus", "rb-police"]), false);
  assert.equal(validFusion(p, ["rb-golden-kaldkeite", "rb-police-bus", "rb-police-truck"]), false);
  assert.ok(validFusion(p, ["rb-police-bus", "rb-police"]));
  assert.ok(validFusion(p, ["rb-police-truck", "rb-fire", "rb-police-bus"]));
  assert.ok(canPickForFusion(["rb-bluecabi"], "rb-police-bus"));
  assert.ok(canPickForFusion(["rb-bluecabi", "rb-police-bus"], "rb-police-truck"));
  assert.equal(canPickForFusion(["rb-bluecabi"], "rb-police"), false);
  assert.equal(canPickForFusion(["rb-police"], "rb-bluecabi"), false);
  assert.equal(canPickForFusion(TRIO, "rb-fire"), false);
  // The giant keeps Blue Cabi out, as before; the bus and truck may join it.
  assert.equal(validGiantFusion(p, [...TRIO]), false);
  assert.ok(validGiantFusion(p, ["rb-police-bus", "rb-police-truck", "rb-police"]));
});

test("a finished trinity is recorded once and the army, legends and featured six stay", () => {
  const p = recordFusion(emptyRobots(), TRIO);
  assert.equal(p.fusionCount, 1);
  assert.equal(p.fusionBest, 3);
  for (const id of TRIO) assert.deepEqual(p.cards[id], { uses: 0, grade: 0 });
  assert.equal(ARMY.length, 100);
  assert.ok(ARMY.every((m) => !POLICE_TRIO.includes(m.species)));
  assert.equal(LEGENDS.length, 6);
  assert.equal(FEATURED_MAIN.length, 6);
  // The old one-grade watch save does not hand its grade to the new robots.
  const old = normalizeRobots({ grade: 2 });
  assert.equal(old.cards["rb-police-bus"], undefined);
  assert.equal(old.cards["rb-police-truck"], undefined);
});
