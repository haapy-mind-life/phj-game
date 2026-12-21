import assert from "node:assert/strict";
import test from "node:test";
import {
  LEGEND_QUAD,
  LEGEND_QUAD_NAME,
  LEGEND_QUAD_STEPS,
  LEGEND_QUAD_STEP_MS,
  LEGEND_QUAD_SWORD,
  LEGEND_ROCKET_SWORD,
  MAX_FUSION,
  ROBOT_ENERGY,
  isLegendQuad,
  type RobotSpeciesId,
} from "./robot-catalog.ts";
import {
  GIANT_FIST,
  LEGEND_QUAD_BONUS,
  canPickForFusion,
  emptyRobots,
  fusionOrder,
  isGiantTeam,
  isLegendFusion,
  isQuadFusion,
  isSpecialFusion,
  recordFusion,
  teamPower,
  teamWeapon,
  validFusion,
  validGiantFusion,
} from "./robot-engine.ts";

// Hyunjun's 4단 합체 (2026-12-22): Tira + Rocket X + "강철 앰뷸런스" (Emblus) + Rocket.
const QUAD: RobotSpeciesId[] = ["rb-tira", "rb-rocket-x", "rb-emblus", "rb-rocket"];

test("the four robots in any order are the 4단 합체, Emblus body first and Tira chest last", () => {
  assert.ok(isLegendQuad(QUAD));
  assert.ok(isQuadFusion(["rb-rocket", "rb-emblus", "rb-tira", "rb-rocket-x"]));
  assert.deepEqual(fusionOrder(QUAD), ["rb-emblus", "rb-rocket", "rb-rocket-x", "rb-tira"]);
  assert.deepEqual([...LEGEND_QUAD], fusionOrder(QUAD));
  assert.equal(LEGEND_QUAD_NAME, "4단 전설 합체", "working name until Hyunjun names it");
  assert.equal(isLegendFusion(QUAD), false, "the trio stays its own fusion");
  assert.equal(isSpecialFusion(QUAD), false, "Tira + Emblus stays its own fusion");
});

test("three of them, or the old pairs, still make the fusions they made before", () => {
  const p = emptyRobots();
  assert.ok(isLegendFusion(["rb-emblus", "rb-rocket", "rb-rocket-x"]));
  assert.ok(validFusion(p, ["rb-emblus", "rb-rocket", "rb-rocket-x"]));
  assert.ok(validFusion(p, ["rb-tira", "rb-emblus"]));
  assert.ok(validFusion(p, ["rb-rocket", "rb-rocket-x"]));
  assert.equal(isQuadFusion(["rb-emblus", "rb-rocket", "rb-rocket-x"]), false);
  assert.equal(
    teamWeapon(fusionOrder(["rb-rocket-x", "rb-emblus", "rb-rocket"])).name,
    LEGEND_ROCKET_SWORD.name,
  );
});

test("only the exact four, all different and all in the watch, are a valid 4단 합체", () => {
  const p = emptyRobots();
  assert.ok(validFusion(p, QUAD));
  assert.equal(validFusion(p, ["rb-tira", "rb-rocket-x", "rb-emblus", "rb-police"]), false);
  assert.equal(validFusion(p, ["rb-tira", "rb-rocket-x", "rb-rocket", "rb-police"]), false);
  assert.equal(validFusion(p, [...QUAD, "rb-police"]), false, "five is not the 4단 합체");
  assert.equal(validFusion(p, ["rb-tira", "rb-rocket-x", "rb-emblus", "rb-emblus"]), false);
  assert.equal(validFusion(p, ["rb-tira", "rb-rocket"]), false, "Tira never pairs with a rocket");
  assert.equal(validFusion(p, ["rb-tira", "rb-emblus", "rb-rocket"]), false);
  assert.equal(
    validFusion(p, ["rb-police", "rb-fire", "rb-sky", "rb-thunder-police"]),
    false,
    "other robots still stop at 3",
  );
});

test("the watch lets the four build up one by one in any order, and nothing else reaches 4", () => {
  assert.ok(canPickForFusion([], "rb-tira"));
  assert.ok(canPickForFusion(["rb-tira"], "rb-rocket-x"));
  assert.ok(canPickForFusion(["rb-tira", "rb-rocket-x"], "rb-emblus"));
  assert.ok(canPickForFusion(["rb-tira", "rb-rocket-x", "rb-emblus"], "rb-rocket"));
  assert.ok(canPickForFusion(["rb-emblus", "rb-rocket", "rb-rocket-x"], "rb-tira"));
  assert.equal(canPickForFusion(QUAD, "rb-police"), false, "no fifth card");
  assert.equal(canPickForFusion(["rb-tira", "rb-emblus"], "rb-police"), false);
  assert.equal(canPickForFusion(["rb-police", "rb-fire", "rb-sky"], "rb-trax"), false);
  assert.equal(MAX_FUSION, 3, "the 2·3 fusion limit itself is unchanged");
});

test("the 4단 합체 is not a giant, but the same four in 대왕 mode still make the giant", () => {
  assert.equal(isGiantTeam(fusionOrder(QUAD)), false);
  assert.ok(isGiantTeam(["rb-police", "rb-fire", "rb-sky", "rb-thunder-police"]));
  assert.ok(validGiantFusion(emptyRobots(), QUAD));
  assert.deepEqual(teamWeapon(QUAD, true), GIANT_FIST);
});

test("it fights with the antidote tail rocket blade, so it can still cure the mist", () => {
  assert.deepEqual(teamWeapon(fusionOrder(QUAD)), LEGEND_QUAD_SWORD);
  assert.equal(LEGEND_QUAD_SWORD.kind, "antidote");
  assert.equal(LEGEND_QUAD_SWORD.range, 320);
  assert.equal(LEGEND_QUAD_SWORD.cooldownMs, 800);
  assert.ok(LEGEND_QUAD_SWORD.range > LEGEND_ROCKET_SWORD.range);
});

test("power is the four members plus 4, and upgraded members still count", () => {
  const p = emptyRobots();
  assert.equal(LEGEND_QUAD_BONUS, 4);
  assert.equal(teamPower(p, QUAD), 4 + LEGEND_QUAD_BONUS);
  const strong = { ...p, cards: { ...p.cards, "rb-tira": { uses: 7, grade: 2 } } };
  assert.equal(teamPower(strong, QUAD), 4 + 2 + LEGEND_QUAD_BONUS);
  // The energy bar uses the existing rule: 5 + 2 for each extra member.
  assert.equal(ROBOT_ENERGY + (QUAD.length - 1) * 2, 11);
});

test("recording keeps the save format: cards untouched, best fusion stays at 3", () => {
  const p = emptyRobots();
  const out = recordFusion(p, fusionOrder(QUAD));
  assert.equal(out.fusionCount, 1);
  assert.equal(out.fusionBest, 3);
  assert.deepEqual(Object.keys(out).sort(), Object.keys(p).sort());
  assert.equal(recordFusion(p, ["rb-tira", "rb-rocket"]), p, "an invalid team records nothing");
});

test("the 4단 합체 shows four steps of about one second, one new member each", () => {
  assert.equal(LEGEND_QUAD_STEPS.length, 4);
  assert.deepEqual(
    LEGEND_QUAD_STEPS.map((s) => s.part),
    [...LEGEND_QUAD],
  );
  assert.deepEqual(
    LEGEND_QUAD_STEPS.map((s) => s.words.split("!")[0]),
    ["1단", "2단", "3단", "4단 합체"],
  );
  assert.equal(LEGEND_QUAD_STEP_MS * LEGEND_QUAD_STEPS.length, 4000);
});
