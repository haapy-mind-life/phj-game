// 기차 놀이 (2026-12-13): Hyunjun asked for 기관 트랙스 and a new KTX as very long trains that
// run on rails and cannot change into robots. The two trains can join into one bigger train
// and split again. Pure rules only; the screen lives in components/hyunjun/TrainYard.tsx.

export type TrainId = "trax" | "ktx";
export type TrackId = "inner" | "outer";

export interface TrainKind {
  id: TrainId;
  name: string;
  /** Cars including the front engine. Both are long on purpose. */
  cars: number;
  body: string;
  stripe: string;
  line: string;
}

export const TRAINS: readonly TrainKind[] = [
  {
    id: "trax",
    name: "기관 트랙스",
    cars: 9,
    body: "#2f8a4e",
    stripe: "#f4c542",
    line: "기다란 초록 기관차예요. 연기는 안 나요.",
  },
  {
    id: "ktx",
    name: "KTX",
    cars: 10,
    body: "#f4f7fb",
    stripe: "#2d5bd7",
    line: "뾰족한 코의 아주 빠른 기차예요.",
  },
];

export function trainById(id: TrainId): TrainKind {
  return TRAINS.find((t) => t.id === id) ?? TRAINS[0]!;
}

/** A stadium-shaped loop: two straight rails joined by half circles. */
export interface Track {
  id: TrackId;
  x0: number;
  x1: number;
  cy: number;
  r: number;
}

export const TRACKS: Record<TrackId, Track> = {
  inner: { id: "inner", x0: 140, x1: 420, cy: 130, r: 56 },
  outer: { id: "outer", x0: 140, x1: 420, cy: 130, r: 100 },
};

export const VIEW = { width: 560, height: 260 };

export function trackLength(track: Track): number {
  return 2 * (track.x1 - track.x0) + 2 * Math.PI * track.r;
}

export interface Point {
  x: number;
  y: number;
  /** Heading in degrees, 0 = to the right. */
  deg: number;
}

/** Point at distance s along the loop, starting at the left end of the top rail, clockwise. */
export function pointAt(track: Track, s: number): Point {
  const total = trackLength(track);
  const L = track.x1 - track.x0;
  const half = Math.PI * track.r;
  let d = ((s % total) + total) % total;
  if (d < L) return { x: track.x0 + d, y: track.cy - track.r, deg: 0 };
  d -= L;
  if (d < half) {
    const a = -Math.PI / 2 + d / track.r;
    return {
      x: track.x1 + track.r * Math.cos(a),
      y: track.cy + track.r * Math.sin(a),
      deg: ((a + Math.PI / 2) * 180) / Math.PI,
    };
  }
  d -= half;
  if (d < L) return { x: track.x1 - d, y: track.cy + track.r, deg: 180 };
  d -= L;
  const a = Math.PI / 2 + d / track.r;
  return {
    x: track.x0 + track.r * Math.cos(a),
    y: track.cy + track.r * Math.sin(a),
    deg: ((a + Math.PI / 2) * 180) / Math.PI,
  };
}

/** SVG path for a loop offset sideways from the middle line (rails sit at ±offset). */
export function trackPath(track: Track, offset = 0): string {
  const r = track.r + offset;
  const top = track.cy - r;
  const bottom = track.cy + r;
  return `M${track.x0} ${top} H${track.x1} A${r} ${r} 0 0 1 ${track.x1} ${bottom} H${track.x0} A${r} ${r} 0 0 1 ${track.x0} ${top} Z`;
}

export const SPEEDS = [
  { level: 1, name: "천천히", unitsPerSecond: 60 },
  { level: 2, name: "보통", unitsPerSecond: 110 },
  { level: 3, name: "빠르게", unitsPerSecond: 170 },
] as const;
export type SpeedLevel = 1 | 2 | 3;

export const CAR = { length: 34, gap: 4, width: 16 };
/** When the two trains join, every car is drawn this much bigger. */
export const JOINED_SCALE = 1.35;

export interface Yard {
  joined: boolean;
  /** Distance of each front along its own track. When joined, trax leads on the outer track. */
  pos: Record<TrainId, number>;
  running: Record<TrainId, boolean>;
  laps: Record<TrainId, number>;
  joinedLaps: number;
  speed: SpeedLevel;
}

export function newYard(): Yard {
  return {
    joined: false,
    pos: { trax: 360, ktx: 120 },
    running: { trax: false, ktx: false },
    laps: { trax: 0, ktx: 0 },
    joinedLaps: 0,
    speed: 2,
  };
}

export const trackOf = (yard: Yard, id: TrainId): Track =>
  yard.joined || id === "ktx" ? TRACKS.outer : TRACKS.inner;

const stepOf = (yard: Yard) => (CAR.length + CAR.gap) * (yard.joined ? JOINED_SCALE : 1);

/** Total length of a train as it is drawn right now (joined: one train of both). */
export function trainLength(yard: Yard, id?: TrainId): number {
  const cars = yard.joined || !id ? TRAINS.reduce((n, t) => n + t.cars, 0) : trainById(id).cars;
  return cars * stepOf(yard);
}

export function toggleRun(yard: Yard, id: TrainId): Yard {
  if (yard.joined) {
    const go = !(yard.running.trax || yard.running.ktx);
    return { ...yard, running: { trax: go, ktx: go } };
  }
  return { ...yard, running: { ...yard.running, [id]: !yard.running[id] } };
}

export const setSpeed = (yard: Yard, speed: SpeedLevel): Yard => ({ ...yard, speed });

export function step(yard: Yard, dt: number): Yard {
  const v = (SPEEDS.find((s) => s.level === yard.speed) ?? SPEEDS[1]).unitsPerSecond;
  const move = Math.max(0, Math.min(dt, 0.1)) * v;
  if (move === 0) return yard;
  if (yard.joined) {
    if (!yard.running.trax) return yard;
    const len = trackLength(TRACKS.outer);
    const next = yard.pos.trax + move;
    return {
      ...yard,
      pos: { ...yard.pos, trax: next % len },
      joinedLaps: yard.joinedLaps + (next >= len ? 1 : 0),
    };
  }
  const pos = { ...yard.pos };
  const laps = { ...yard.laps };
  for (const t of TRAINS) {
    if (!yard.running[t.id]) continue;
    const len = trackLength(trackOf(yard, t.id));
    const next = pos[t.id] + move;
    if (next >= len) laps[t.id] += 1;
    pos[t.id] = next % len;
  }
  return { ...yard, pos, laps };
}

/** Join: KTX couples behind 기관 트랙스 and they run as one bigger train on the big loop. */
export function join(yard: Yard): Yard {
  if (yard.joined) return yard;
  const inner = trackLength(TRACKS.inner);
  const outer = trackLength(TRACKS.outer);
  const go = yard.running.trax || yard.running.ktx;
  return {
    ...yard,
    joined: true,
    pos: { ...yard.pos, trax: (yard.pos.trax / inner) * outer },
    running: { trax: go, ktx: go },
  };
}

/** Split: 기관 트랙스 goes back to the small loop and KTX keeps the big one. */
export function split(yard: Yard): Yard {
  if (!yard.joined) return yard;
  const inner = trackLength(TRACKS.inner);
  const outer = trackLength(TRACKS.outer);
  const head = yard.pos.trax;
  const ktxFront = head - TRAINS[0]!.cars * stepOf(yard);
  return {
    ...yard,
    joined: false,
    pos: { trax: (head / outer) * inner, ktx: ((ktxFront % outer) + outer) % outer },
  };
}

export interface DrawnCar extends Point {
  key: string;
  train: TrainId;
  /** nose = pointed front, tail = pointed back (KTX has a nose at both ends). */
  shape: "nose" | "tail" | "car";
  length: number;
  width: number;
}

function carsAlong(
  track: Track,
  head: number,
  list: { train: TrainId; shape: DrawnCar["shape"] }[],
  scale: number,
): DrawnCar[] {
  const stepLen = (CAR.length + CAR.gap) * scale;
  return list.map((c, i) => ({
    ...pointAt(track, head - stepLen * i - (CAR.length * scale) / 2),
    key: `${c.train}-${i}`,
    train: c.train,
    shape: c.shape,
    length: CAR.length * scale,
    width: CAR.width * scale,
  }));
}

type Shape = DrawnCar["shape"];
const flip = (s: Shape): Shape => (s === "nose" ? "tail" : s === "tail" ? "nose" : s);

function carList(id: TrainId, reverse = false) {
  const t = trainById(id);
  const last = t.cars - 1;
  const cars = Array.from({ length: t.cars }, (_, i) => {
    let shape: Shape = "car";
    if (i === 0) shape = "nose";
    else if (id === "ktx" && i === last) shape = "tail";
    return { train: id, shape };
  });
  if (!reverse) return cars;
  return cars.reverse().map((c) => ({ ...c, shape: flip(c.shape) }));
}

/** Every car to draw, front first. Joined: trax engine leads, KTX hangs on behind it. */
export function drawCars(yard: Yard): DrawnCar[] {
  if (yard.joined) {
    // KTX joins nose-to-tail behind trax, so its back end (tail) faces the front of the train.
    return carsAlong(
      TRACKS.outer,
      yard.pos.trax,
      [...carList("trax"), ...carList("ktx", true)],
      JOINED_SCALE,
    );
  }
  return [
    ...carsAlong(TRACKS.inner, yard.pos.trax, carList("trax"), 1),
    ...carsAlong(TRACKS.outer, yard.pos.ktx, carList("ktx"), 1),
  ];
}
