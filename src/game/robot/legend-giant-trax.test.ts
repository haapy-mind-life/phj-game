import assert from "node:assert/strict";
import test from "node:test";
import {
  ALL_ROBOTS,
  GIANT_MAX,
  GIANT_MIN,
  LEGEND_ROCKET_SWORD,
  ROBOTS,
  isLegendTrio,
  robotById,
  type RobotSpeciesId,
} from "./robot-catalog.ts";
import {
  GIANT_FIST,
  LEGEND_BONUS,
  canPickForFusion,
  emptyRobots,
  fusionOrder,
  isLegendFusion,
  isSpecialFusion,
  isWatchCardAvailable,
  recordFusion,
  teamPower,
  teamWeapon,
  validFusion,
  validGiantFusion,
} from "./robot-engine.ts";

const TRIO: RobotSpeciesId[] = ["rb-rocket-x", "rb-emblus", "rb-rocket"];

test("Emblus + Rocket + Rocket X is the legend fusion in any order, Emblus first", () => {
  assert.ok(isLegendTrio(TRIO));
  assert.ok(isLegendFusion(["rb-rocket", "rb-rocket-x", "rb-emblus"]));
  assert.deepEqual(fusionOrder(TRIO), ["rb-emblus", "rb-rocket", "rb-rocket-x"]);
  assert.equal(isLegendFusion(["rb-emblus", "rb-rocket"]), false);
  assert.equal(isLegendFusion(["rb-tira", "rb-rocket", "rb-rocket-x"]), false);
  assert.equal(isSpecialFusion(TRIO), false, "Tira's special fusion is unchanged");
});

test("the legend fusion is valid, records once and keeps the other fixed teams", () => {
  const p = emptyRobots();
  assert.ok(validFusion(p, TRIO));
  assert.ok(validFusion(p, ["rb-rocket", "rb-rocket-x"]), "Dual Rocket still works");
  assert.ok(validFusion(p, ["rb-tira", "rb-emblus"]), "Tira + Emblus still works");
  assert.equal(validFusion(p, ["rb-emblus", "rb-rocket"]), false, "the legend needs all three");
  assert.equal(validFusion(p, ["rb-tira", "rb-rocket"]), false);
  assert.equal(validFusion(p, ["rb-emblus", "rb-rocket", "rb-police"]), false);
  const out = recordFusion(p, TRIO);
  assert.equal(out.fusionCount, 1);
  assert.equal(out.fusionBest, 3);
});

test("the legend fights with the antidote rocket blade and a legend bonus", () => {
  assert.deepEqual(teamWeapon(fusionOrder(TRIO)), LEGEND_ROCKET_SWORD);
  assert.equal(LEGEND_ROCKET_SWORD.kind, "antidote", "it can still cure the mist");
  assert.equal(teamPower(emptyRobots(), TRIO), 3 + LEGEND_BONUS);
});

test("the watch only lets the fixed teams build up, and generic robots mix freely", () => {
  assert.ok(canPickForFusion(["rb-emblus"], "rb-rocket"));
  assert.ok(canPickForFusion(["rb-emblus"], "rb-tira"));
  assert.ok(canPickForFusion(["rb-rocket", "rb-rocket-x"], "rb-emblus"));
  assert.ok(canPickForFusion(["rb-emblus", "rb-rocket"], "rb-rocket-x"));
  // Since the 4단 합체 (2026-12-22) Tira may join any part of it; it never fuses as a pair with
  // a rocket (validFusion), and the four-card case is in legend-quad.test.ts.
  assert.ok(canPickForFusion(["rb-emblus", "rb-rocket"], "rb-tira"));
  assert.ok(canPickForFusion(["rb-tira"], "rb-rocket"));
  assert.equal(canPickForFusion(["rb-tira", "rb-police"], "rb-rocket"), false);
  assert.equal(canPickForFusion(["rb-police"], "rb-rocket"), false);
  assert.ok(canPickForFusion(["rb-police", "rb-fire"], "rb-trax"));
  assert.equal(canPickForFusion(["rb-police", "rb-fire", "rb-sky"], "rb-trax"), false);
});

test("the giant takes 3 to 15 different watch robots of any kind", () => {
  const p = emptyRobots();
  const pool = ALL_ROBOTS.filter((r) => !r.summonOnly && isWatchCardAvailable(p, r.id)).map(
    (r) => r.id,
  );
  assert.ok(pool.length >= GIANT_MIN);
  assert.equal(GIANT_MIN, 3);
  assert.equal(GIANT_MAX, 15);
  assert.ok(validGiantFusion(p, ["rb-tira", "rb-rocket", "rb-police"]), "pairs mix in a giant");
  assert.equal(validGiantFusion(p, ["rb-tira", "rb-emblus"]), false, "at least 3");
  assert.equal(validGiantFusion(p, ["rb-police", "rb-police", "rb-fire"]), false, "no repeats");
  assert.equal(validGiantFusion(p, ["rb-police", "rb-fire", "rb-bluecabi"]), false);
  assert.equal(validGiantFusion(p, ["rb-police", "rb-fire", "lg-wing"]), false, "unfound legend");
  // With every legend found there are 16 robots: 15 make a giant, 16 are too many.
  const all = ALL_ROBOTS.filter((r) => !r.summonOnly).map((r) => r.id);
  const full = { ...p, cards: Object.fromEntries(all.map((id) => [id, { uses: 0, grade: 0 }])) };
  assert.ok(all.length > GIANT_MAX);
  assert.ok(validGiantFusion(full, all.slice(0, GIANT_MAX)));
  assert.equal(validGiantFusion(full, all.slice(0, GIANT_MAX + 1)), false);
});

test("a giant is recorded as a fusion; the saved best stays in the 2·3 scale", () => {
  const ids: RobotSpeciesId[] = ["rb-police", "rb-fire", "rb-sky", "rb-tira", "rb-trax"];
  const out = recordFusion(emptyRobots(), ids, true);
  assert.equal(out.fusionCount, 1);
  assert.equal(out.fusionBest, 3);
  assert.equal(recordFusion(emptyRobots(), ids).fusionCount, 0, "not a 2·3 fusion");
  assert.deepEqual(teamWeapon(ids, true), GIANT_FIST);
  assert.deepEqual(teamWeapon(["rb-police", "rb-fire", "rb-sky"], true), GIANT_FIST);
  assert.equal(teamPower(emptyRobots(), ids), 5);
});

test("기관 트랙스 is a starter train robot in the watch", () => {
  const trax = robotById("rb-trax");
  assert.equal(trax.name, "기관 트랙스");
  assert.equal(trax.starter, true);
  assert.equal(trax.summonOnly, undefined);
  assert.equal(trax.abilities?.length, 10);
  assert.deepEqual(trax.abilities?.slice(0, 5), [
    "레일 스케이트",
    "총알",
    "권총",
    "대포",
    "물대포",
  ]);
  assert.equal(trax.weapon.name, "권총");
  assert.ok(ROBOTS.some((r) => r.id === "rb-trax"));
  assert.ok(isWatchCardAvailable(emptyRobots(), "rb-trax"));
  assert.ok(validFusion(emptyRobots(), ["rb-trax", "rb-police"]));
});
