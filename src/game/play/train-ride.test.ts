import { test } from "node:test";
import assert from "node:assert/strict";
import {
  drawCars,
  join,
  JOINED_SCALE,
  newYard,
  pointAt,
  setSpeed,
  split,
  step,
  toggleRun,
  trackLength,
  TRACKS,
  trainLength,
  TRAINS,
} from "./train-ride.ts";

test("both trains are long and fit on their loops, also when joined", () => {
  const yard = newYard();
  for (const t of TRAINS) assert.ok(t.cars >= 9, `${t.name} is long`);
  assert.ok(trainLength(yard, "trax") < trackLength(TRACKS.inner));
  assert.ok(trainLength(yard, "ktx") < trackLength(TRACKS.outer));
  const joined = join(yard);
  assert.ok(trainLength(joined) < trackLength(TRACKS.outer));
});

test("joining makes one bigger train, splitting gives two trains back", () => {
  const yard = newYard();
  const joined = join(yard);
  const cars = drawCars(joined);
  assert.equal(cars.length, 19);
  assert.equal(cars[0]?.train, "trax");
  assert.equal(cars.at(-1)?.train, "ktx");
  assert.ok(trainLength(joined) > trainLength(yard, "trax") + trainLength(yard, "ktx"));
  assert.equal(cars[0]?.width, drawCars(yard)[0]!.width * JOINED_SCALE);
  const apart = split(joined);
  assert.equal(apart.joined, false);
  assert.equal(drawCars(apart).length, 19);
  assert.equal(drawCars(apart).filter((c) => c.train === "ktx").length, 10);
});

test("trains only move while running, joined trains move together", () => {
  let yard = toggleRun(newYard(), "trax");
  const moved = step(yard, 0.05);
  assert.ok(moved.pos.trax > yard.pos.trax);
  assert.equal(moved.pos.ktx, yard.pos.ktx);
  yard = join(yard);
  assert.deepEqual(yard.running, { trax: true, ktx: true });
  yard = toggleRun(yard, "ktx");
  assert.deepEqual(yard.running, { trax: false, ktx: false });
  assert.equal(step(yard, 0.05), yard);
});

test("faster speed goes further and laps are counted", () => {
  const slow = step(toggleRun(setSpeed(newYard(), 1), "ktx"), 0.1);
  const fast = step(toggleRun(setSpeed(newYard(), 3), "ktx"), 0.1);
  assert.ok(fast.pos.ktx - newYard().pos.ktx > slow.pos.ktx - newYard().pos.ktx);
  let yard = toggleRun(setSpeed(newYard(), 3), "trax");
  for (let i = 0; i < 80; i++) yard = step(yard, 0.1);
  assert.ok(yard.laps.trax >= 1);
});

test("the loop is continuous and closes on itself", () => {
  const track = TRACKS.outer;
  const len = trackLength(track);
  const a = pointAt(track, 0);
  const b = pointAt(track, len);
  assert.ok(Math.abs(a.x - b.x) < 1e-9 && Math.abs(a.y - b.y) < 1e-9);
  for (let s = 0; s < len; s += 5) {
    const p = pointAt(track, s);
    const q = pointAt(track, s + 1);
    assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 1.01);
  }
});
