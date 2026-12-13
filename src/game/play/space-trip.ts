import { josa, toward } from "./hangul-keyboard.ts";
// 박현준 러너 우주 여행: pick a rocket, fly to 지구·달·화성·목성, plant a flag on each.
// An animal-shaped exploration robot walks beside the player on every planet.
export type PlanetId = "earth" | "moon" | "mars" | "jupiter";
export type RocketId = "fire" | "thunder" | "star" | "explorer" | "rainbow";
export type CompanionId = "dog-bot" | "cat-bot" | "rabbit-bot" | "dino-bot";

export type Planet = {
  id: PlanetId;
  name: string;
  emoji: string;
  distance: number;
  sky: string;
  ground: string;
  find: string;
};
export type Rocket = { id: RocketId; name: string; color: string; flame: string; speed: number };
export type Companion = { id: CompanionId; name: string; emoji: string; skill: string };

// Ordered from home to the far end, so "화성 끝까지, 목성까지" reads left to right.
export const PLANETS: readonly Planet[] = [
  {
    id: "earth",
    name: "지구",
    emoji: "🌍",
    distance: 1,
    sky: "#9fd3f2",
    ground: "#7cbf6b",
    find: "예쁜 조약돌",
  },
  {
    id: "moon",
    name: "달",
    emoji: "🌕",
    distance: 2,
    sky: "#1c2340",
    ground: "#c9c6bd",
    find: "달 먼지 반짝이",
  },
  {
    id: "mars",
    name: "화성",
    emoji: "🔴",
    distance: 3,
    sky: "#e7a37a",
    ground: "#c4552f",
    find: "빨간 화성 돌",
  },
  {
    id: "jupiter",
    name: "목성",
    emoji: "🪐",
    distance: 4,
    sky: "#3b2a4a",
    ground: "#d9a066",
    find: "줄무늬 구름 조각",
  },
];
export const ROCKETS: readonly Rocket[] = [
  { id: "fire", name: "빨간 불꽃 로켓", color: "#e4513f", flame: "#ffb347", speed: 1 },
  { id: "thunder", name: "파란 번개 로켓", color: "#3d7be0", flame: "#9be7ff", speed: 1.2 },
  { id: "star", name: "황금 별 로켓", color: "#e9b52f", flame: "#fff1a8", speed: 1.4 },
  { id: "explorer", name: "초록 탐사 로켓", color: "#3f9a5c", flame: "#c8f59b", speed: 1.1 },
  { id: "rainbow", name: "무지개 로켓", color: "#b05fd6", flame: "#ff9ad5", speed: 1.6 },
];
export const COMPANIONS: readonly Companion[] = [
  { id: "dog-bot", name: "멍멍 탐사 로봇", emoji: "🐶", skill: "코로 킁킁 돌 찾기" },
  { id: "cat-bot", name: "야옹 탐사 로봇", emoji: "🐱", skill: "높이 폴짝 정찰" },
  { id: "rabbit-bot", name: "깡총 탐사 로봇", emoji: "🐰", skill: "귀 안테나로 신호 받기" },
  { id: "dino-bot", name: "공룡 탐사 로봇", emoji: "🦖", skill: "꼬리로 땅 파기" },
];

export type SpaceSave = {
  rocket: RocketId;
  companion: CompanionId;
  flags: PlanetId[];
  finds: PlanetId[];
};
export type TripPhase = "pick" | "flying" | "landed";
export type Trip = { phase: TripPhase; to: PlanetId; progress: number; message: string };

export const newSpaceSave = (): SpaceSave => ({
  rocket: "fire",
  companion: "dog-bot",
  flags: [],
  finds: [],
});
const isOne = <T extends string>(list: readonly { id: T }[], v: unknown): v is T =>
  list.some((x) => x.id === v);
export function readSpaceSave(raw: unknown): SpaceSave {
  const base = newSpaceSave();
  if (!raw || typeof raw !== "object") return base;
  const o = raw as Partial<Record<"rocket" | "companion" | "flags" | "finds", unknown>>;
  const planets = (v: unknown) =>
    Array.isArray(v) ? PLANETS.map((p) => p.id).filter((id) => v.includes(id)) : [];
  return {
    rocket: isOne(ROCKETS, o.rocket) ? o.rocket : base.rocket,
    companion: isOne(COMPANIONS, o.companion) ? o.companion : base.companion,
    flags: planets(o.flags),
    finds: planets(o.finds),
  };
}
export const planetById = (id: PlanetId) => PLANETS.find((p) => p.id === id)!;
export const rocketById = (id: RocketId) => ROCKETS.find((r) => r.id === id)!;
export const companionById = (id: CompanionId) => COMPANIONS.find((c) => c.id === id)!;

// Seconds of flight: farther planets take longer, faster rockets take less.
export const flightSeconds = (to: PlanetId, rocket: RocketId) =>
  Math.round((planetById(to).distance * 2.4 * 10) / rocketById(rocket).speed) / 10;

export function launch(to: PlanetId, rocket: RocketId): Trip {
  return {
    phase: "flying",
    to,
    progress: 0,
    message: `${rocketById(rocket).name} 발사! ${toward(planetById(to).name)} 슝!`,
  };
}
export function flyStep(trip: Trip, rocket: RocketId, dt: number): Trip {
  if (trip.phase !== "flying") return trip;
  const progress = Math.min(1, trip.progress + dt / flightSeconds(trip.to, rocket));
  if (progress < 1) return { ...trip, progress };
  return {
    ...trip,
    phase: "landed",
    progress: 1,
    message: `${planetById(trip.to).name} 도착! 깃발을 꽂아 볼까?`,
  };
}
export function plantFlag(save: SpaceSave, trip: Trip): { save: SpaceSave; trip: Trip } {
  if (trip.phase !== "landed") return { save, trip };
  const name = planetById(trip.to).name;
  if (save.flags.includes(trip.to))
    return { save, trip: { ...trip, message: `${name}에는 벌써 깃발이 있어요! 🚩` } };
  const flags = PLANETS.map((p) => p.id).filter((id) => id === trip.to || save.flags.includes(id));
  const all = flags.length === PLANETS.length;
  return {
    save: { ...save, flags },
    trip: {
      ...trip,
      message: all
        ? `${name}에 깃발 꽂기 성공! 지구부터 목성까지 깃발을 다 꽂았어요! 🏆`
        : `${name}에 깃발 꽂기 성공! 🚩`,
    },
  };
}
export function explore(save: SpaceSave, trip: Trip): { save: SpaceSave; trip: Trip } {
  if (trip.phase !== "landed") return { save, trip };
  const bot = companionById(save.companion);
  const planet = planetById(trip.to);
  const finds = save.finds.includes(trip.to)
    ? save.finds
    : PLANETS.map((p) => p.id).filter((id) => id === trip.to || save.finds.includes(id));
  return {
    save: { ...save, finds },
    trip: {
      ...trip,
      message: `${josa(bot.name, "이", "가")} ${bot.skill}! ${josa(planet.find, "을", "를")} 찾았어요.`,
    },
  };
}
export const goHome = (to: PlanetId): Trip => ({
  phase: "pick",
  to,
  progress: 0,
  message: "어디로 날아갈까? 로켓과 행성을 골라요.",
});
