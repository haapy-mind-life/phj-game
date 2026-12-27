// 트리니X's heart check (Hyunjun's idea, 2026-12-23): the three robots only fuse when their
// hearts become one. Three hearts fly to the middle; tapping when they meet makes 트리니X. A tap
// that is too early or too late, or no tap at all, fails and the three split again. Every try,
// won or failed, empties 트리니X's energy at once, and it has to fill again before the next try.

/** The hearts take this long to meet in the middle. */
export const TRINIX_HEART_MEET_MS = 2500;
/** A tap this close to the meeting, before or after, still counts: generous for a small child. */
export const TRINIX_HEART_WINDOW_MS = 600;
/** With no tap by the end of the window, the try fails. */
export const TRINIX_HEART_TIMEOUT_MS = TRINIX_HEART_MEET_MS + TRINIX_HEART_WINDOW_MS;
/** Seconds for 트리니X's energy to fill again after a try (provisional until Hyunjun says). */
export const TRINIX_RECHARGE_MS = 30_000;

export type HeartJudge = "one" | "early" | "late";
/** Judges a tap `elapsedMs` after the hearts set off. */
export function judgeHeartTap(elapsedMs: number): HeartJudge {
  const off = elapsedMs - TRINIX_HEART_MEET_MS;
  if (off < -TRINIX_HEART_WINDOW_MS) return "early";
  if (off > TRINIX_HEART_WINDOW_MS) return "late";
  return "one";
}
/** 0 right after a try, 1 when full again (and before the first try). */
export function trinixCharge(now: number, lastTry: number | null): number {
  if (lastTry === null) return 1;
  return Math.min(1, Math.max(0, (now - lastTry) / TRINIX_RECHARGE_MS));
}
export const trinixReady = (now: number, lastTry: number | null) => trinixCharge(now, lastTry) >= 1;
/** Whole seconds left until the next try, for the watch and the message. */
export function trinixSecondsLeft(now: number, lastTry: number | null): number {
  if (lastTry === null) return 0;
  return Math.max(0, Math.ceil((lastTry + TRINIX_RECHARGE_MS - now) / 1000));
}
