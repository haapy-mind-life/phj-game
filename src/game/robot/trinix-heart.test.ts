import assert from "node:assert/strict";
import test from "node:test";
import {
  TRINIX_HEART_MEET_MS,
  TRINIX_HEART_TIMEOUT_MS,
  TRINIX_HEART_WINDOW_MS,
  TRINIX_RECHARGE_MS,
  judgeHeartTap,
  trinixCharge,
  trinixReady,
  trinixSecondsLeft,
} from "./trinix-heart.ts";

test("a tap when the hearts meet makes the hearts one, with a generous window", () => {
  assert.equal(judgeHeartTap(TRINIX_HEART_MEET_MS), "one");
  assert.equal(judgeHeartTap(TRINIX_HEART_MEET_MS - TRINIX_HEART_WINDOW_MS), "one");
  assert.equal(judgeHeartTap(TRINIX_HEART_MEET_MS + TRINIX_HEART_WINDOW_MS), "one");
  assert.ok(TRINIX_HEART_WINDOW_MS >= 500, "a small child needs at least a second in all");
});

test("too early or too late fails, and no tap fails at the timeout", () => {
  assert.equal(judgeHeartTap(0), "early");
  assert.equal(judgeHeartTap(TRINIX_HEART_MEET_MS - TRINIX_HEART_WINDOW_MS - 1), "early");
  assert.equal(judgeHeartTap(TRINIX_HEART_MEET_MS + TRINIX_HEART_WINDOW_MS + 1), "late");
  assert.equal(TRINIX_HEART_TIMEOUT_MS, TRINIX_HEART_MEET_MS + TRINIX_HEART_WINDOW_MS);
});

test("every try empties the energy at once; the next try waits until it is full", () => {
  assert.equal(trinixCharge(5_000, null), 1);
  assert.ok(trinixReady(5_000, null));
  assert.equal(trinixSecondsLeft(5_000, null), 0);
  const tried = 10_000;
  assert.equal(trinixCharge(tried, tried), 0);
  assert.equal(trinixReady(tried, tried), false);
  assert.equal(trinixSecondsLeft(tried, tried), TRINIX_RECHARGE_MS / 1000);
  assert.equal(trinixCharge(tried + TRINIX_RECHARGE_MS / 2, tried), 0.5);
  assert.equal(trinixReady(tried + TRINIX_RECHARGE_MS - 1, tried), false);
  assert.equal(trinixSecondsLeft(tried + TRINIX_RECHARGE_MS - 1, tried), 1);
  assert.ok(trinixReady(tried + TRINIX_RECHARGE_MS, tried));
  assert.equal(TRINIX_RECHARGE_MS, 30_000, "30 seconds, provisional");
});
