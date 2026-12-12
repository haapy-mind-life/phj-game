// 우리 집 놀이: 채집통 채우기, 채집 시계 업그레이드, 가게에서 가짜 카드로 사기, 동물 키우기.
// Everything is paid with 채집 코인 earned inside the game. There is no real money or card here:
// the 가짜 카드 is a pretend card that only spends 채집 코인.
import { josa } from "./hangul-keyboard.ts";

export type BinId = "bug" | "flower" | "berry" | "shell" | "stone" | "leaf" | "stardust" | "gem";
export type ClockId = "green" | "blue" | "gold" | "diamond";
export type PetKind = "dog" | "cat" | "rabbit" | "turtle" | "dino";
export type ShopItemId =
  | "clock-blue"
  | "clock-gold"
  | "clock-diamond"
  | "bin-leaf"
  | "bin-stardust"
  | "bin-gem"
  | "food"
  | "pet-cat"
  | "pet-rabbit"
  | "pet-turtle"
  | "pet-dino";

export const BINS: readonly { id: BinId; name: string; emoji: string; starter: boolean }[] = [
  { id: "bug", name: "곤충 채집통", emoji: "🐞", starter: true },
  { id: "flower", name: "꽃 채집통", emoji: "🌼", starter: true },
  { id: "berry", name: "열매 채집통", emoji: "🍓", starter: true },
  { id: "shell", name: "조개 채집통", emoji: "🐚", starter: true },
  { id: "stone", name: "돌멩이 채집통", emoji: "🪨", starter: true },
  { id: "leaf", name: "나뭇잎 채집통", emoji: "🍀", starter: false },
  { id: "stardust", name: "별가루 채집통", emoji: "✨", starter: false },
  { id: "gem", name: "보석 채집통", emoji: "💎", starter: false },
];
export const BIN_SIZE = 20;
// The clock above the 채집하기 button: better clocks gather more and get ready faster.
export const CLOCKS: readonly {
  id: ClockId;
  name: string;
  color: string;
  gather: number;
  readyMs: number;
}[] = [
  { id: "green", name: "초록 채집 시계", color: "#58b06b", gather: 2, readyMs: 2000 },
  { id: "blue", name: "파란 채집 시계", color: "#3d7be0", gather: 4, readyMs: 1500 },
  { id: "gold", name: "금 채집 시계", color: "#e2b23a", gather: 6, readyMs: 1000 },
  { id: "diamond", name: "다이아 금 채집 시계", color: "#7fe0f0", gather: 10, readyMs: 500 },
];
export const PETS: readonly { kind: PetKind; name: string; emoji: string }[] = [
  { kind: "dog", name: "강아지", emoji: "🐶" },
  { kind: "cat", name: "고양이", emoji: "🐱" },
  { kind: "rabbit", name: "토끼", emoji: "🐰" },
  { kind: "turtle", name: "거북이", emoji: "🐢" },
  { kind: "dino", name: "아기 공룡", emoji: "🦕" },
];
export const SELL_PRICE = 1000;
export const SHOP: readonly { id: ShopItemId; name: string; emoji: string; price: number }[] = [
  { id: "clock-blue", name: "파란 채집 시계", emoji: "🔵", price: 50000 },
  { id: "clock-gold", name: "금 채집 시계", emoji: "🟡", price: 150000 },
  { id: "clock-diamond", name: "다이아 금 채집 시계", emoji: "💠", price: 300000 },
  { id: "bin-leaf", name: "나뭇잎 채집통", emoji: "🍀", price: 10000 },
  { id: "bin-stardust", name: "별가루 채집통", emoji: "✨", price: 20000 },
  { id: "bin-gem", name: "보석 채집통", emoji: "💎", price: 40000 },
  { id: "food", name: "동물 밥 5개", emoji: "🦴", price: 3000 },
  { id: "pet-cat", name: "고양이 친구", emoji: "🐱", price: 20000 },
  { id: "pet-rabbit", name: "토끼 친구", emoji: "🐰", price: 20000 },
  { id: "pet-turtle", name: "거북이 친구", emoji: "🐢", price: 30000 },
  { id: "pet-dino", name: "아기 공룡 친구", emoji: "🦕", price: 50000 },
];

export type Pet = { kind: PetKind; full: number; happy: number; care: number; level: number };
export type HomeSave = {
  coins: number;
  clock: ClockId;
  bins: BinId[];
  filled: Partial<Record<BinId, number>>;
  food: number;
  pets: Pet[];
};
export type Result = { save: HomeSave; ok: boolean; message: string };
export const PET_MAX = 5;
export const LEVEL_MAX = 5;

const newPet = (kind: PetKind): Pet => ({ kind, full: 3, happy: 3, care: 0, level: 1 });
export const newHomeSave = (): HomeSave => ({
  coins: 0,
  clock: "green",
  bins: BINS.filter((b) => b.starter).map((b) => b.id),
  filled: {},
  food: 5,
  pets: [newPet("dog")],
});
export const binById = (id: BinId) => BINS.find((b) => b.id === id)!;
export const clockById = (id: ClockId) => CLOCKS.find((c) => c.id === id)!;
export const petInfo = (kind: PetKind) => PETS.find((p) => p.kind === kind)!;
const shopItem = (id: ShopItemId) => SHOP.find((s) => s.id === id)!;
const int = (v: unknown, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;

export function readHomeSave(raw: unknown): HomeSave {
  const base = newHomeSave();
  if (!raw || typeof raw !== "object") return base;
  const o = raw as Partial<
    Record<"coins" | "clock" | "bins" | "filled" | "food" | "pets", unknown>
  >;
  const bins = BINS.map((b) => b.id).filter(
    (id) => binById(id).starter || (Array.isArray(o.bins) && o.bins.includes(id)),
  );
  const filledRaw = (o.filled && typeof o.filled === "object" ? o.filled : {}) as Record<
    string,
    unknown
  >;
  const filled: Partial<Record<BinId, number>> = {};
  for (const id of bins)
    if (int(filledRaw[id], BIN_SIZE)) filled[id] = int(filledRaw[id], BIN_SIZE);
  const pets: Pet[] = [];
  if (Array.isArray(o.pets))
    for (const p of o.pets as Partial<
      Record<"kind" | "full" | "happy" | "care" | "level", unknown>
    >[]) {
      if (!p || !PETS.some((x) => x.kind === p.kind) || pets.some((x) => x.kind === p.kind))
        continue;
      pets.push({
        kind: p.kind as PetKind,
        full: int(p.full, PET_MAX),
        happy: int(p.happy, PET_MAX),
        care: int(p.care, 1000),
        level: Math.max(1, int(p.level, LEVEL_MAX)),
      });
    }
  return {
    coins: int(o.coins, 99_999_999),
    clock: CLOCKS.some((c) => c.id === o.clock) ? (o.clock as ClockId) : base.clock,
    bins,
    filled,
    food: int(o.food, 999),
    pets: pets.length ? pets : base.pets,
  };
}

// 채집하기: fills the chosen bin by the clock's amount, up to the bin size.
export function gather(save: HomeSave, bin: BinId): Result {
  if (!save.bins.includes(bin))
    return { save, ok: false, message: "가게에서 그 채집통을 먼저 사요." };
  const have = save.filled[bin] ?? 0;
  const info = binById(bin);
  if (have >= BIN_SIZE)
    return {
      save,
      ok: false,
      message: `${josa(info.name, "이", "가")} 가득 찼어요! 가게에서 팔아 볼까?`,
    };
  const got = Math.min(clockById(save.clock).gather, BIN_SIZE - have);
  return {
    save: { ...save, filled: { ...save.filled, [bin]: have + got } },
    ok: true,
    message: `${info.emoji} ${got}개 채집! (${have + got}/${BIN_SIZE})`,
  };
}
export const binTotal = (save: HomeSave) =>
  save.bins.reduce((sum, id) => sum + (save.filled[id] ?? 0), 0);

// 가게에서 팔기: every gathered thing becomes 채집 코인.
export function sellAll(save: HomeSave): Result {
  const total = binTotal(save);
  if (!total) return { save, ok: false, message: "팔 물건이 없어요. 먼저 채집하기!" };
  const earned = total * SELL_PRICE;
  return {
    save: { ...save, coins: save.coins + earned, filled: {} },
    ok: true,
    message: `채집한 것 ${total}개를 팔아서 ${earned.toLocaleString("ko-KR")} 코인을 받았어요!`,
  };
}

const CLOCK_FOR: Partial<Record<ShopItemId, ClockId>> = {
  "clock-blue": "blue",
  "clock-gold": "gold",
  "clock-diamond": "diamond",
};
const BIN_FOR: Partial<Record<ShopItemId, BinId>> = {
  "bin-leaf": "leaf",
  "bin-stardust": "stardust",
  "bin-gem": "gem",
};
const PET_FOR: Partial<Record<ShopItemId, PetKind>> = {
  "pet-cat": "cat",
  "pet-rabbit": "rabbit",
  "pet-turtle": "turtle",
  "pet-dino": "dino",
};
const clockRank = (id: ClockId) => CLOCKS.findIndex((c) => c.id === id);

export function owned(save: HomeSave, id: ShopItemId): boolean {
  const clock = CLOCK_FOR[id];
  if (clock) return clockRank(save.clock) >= clockRank(clock);
  const bin = BIN_FOR[id];
  if (bin) return save.bins.includes(bin);
  const pet = PET_FOR[id];
  return pet ? save.pets.some((p) => p.kind === pet) : false;
}
// Clocks go up one step at a time: 초록 → 파란 → 금 → 다이아 금.
export function canBuy(save: HomeSave, id: ShopItemId): string | null {
  const item = shopItem(id);
  if (owned(save, id)) return "벌써 있어요";
  const clock = CLOCK_FOR[id];
  if (clock && clockRank(clock) !== clockRank(save.clock) + 1)
    return `${CLOCKS[clockRank(clock) - 1]?.name ?? "앞 시계"}부터 사요`;
  if (save.coins < item.price)
    return `${(item.price - save.coins).toLocaleString("ko-KR")} 코인 더 모아요`;
  return null;
}
// 가짜 카드로 띡! The pretend card pays with 채집 코인 only.
export function buyWithPretendCard(save: HomeSave, id: ShopItemId): Result {
  const why = canBuy(save, id);
  const item = shopItem(id);
  if (why) return { save, ok: false, message: `${item.name}: ${why}` };
  const next: HomeSave = { ...save, coins: save.coins - item.price };
  const clock = CLOCK_FOR[id];
  const bin = BIN_FOR[id];
  const pet = PET_FOR[id];
  if (clock) next.clock = clock;
  else if (bin) next.bins = BINS.map((b) => b.id).filter((b) => b === bin || save.bins.includes(b));
  else if (pet) next.pets = [...save.pets, newPet(pet)];
  else next.food = save.food + 5;
  return {
    save: next,
    ok: true,
    message: `띡! 가짜 카드로 ${josa(item.name, "을", "를")} 샀어요!`,
  };
}

function care(save: HomeSave, kind: PetKind, change: (p: Pet) => Pet): HomeSave {
  return {
    ...save,
    pets: save.pets.map((p) => {
      if (p.kind !== kind) return p;
      const next = change(p);
      const level = Math.min(LEVEL_MAX, 1 + Math.floor(next.care / 3));
      return { ...next, level };
    }),
  };
}
export function feedPet(save: HomeSave, kind: PetKind): Result {
  const pet = save.pets.find((p) => p.kind === kind);
  if (!pet) return { save, ok: false, message: "아직 없는 동물이에요." };
  const name = petInfo(kind).name;
  if (save.food <= 0) return { save, ok: false, message: "동물 밥이 없어요. 가게에서 사요!" };
  if (pet.full >= PET_MAX)
    return { save, ok: false, message: `${josa(name, "은", "는")} 배불러요!` };
  const next = care({ ...save, food: save.food - 1 }, kind, (p) => ({
    ...p,
    full: Math.min(PET_MAX, p.full + 2),
    care: p.care + 1,
  }));
  return { save: next, ok: true, message: grew(save, next, kind) ?? `${name} 냠냠! 맛있어요.` };
}
export function playPet(save: HomeSave, kind: PetKind): Result {
  const pet = save.pets.find((p) => p.kind === kind);
  if (!pet) return { save, ok: false, message: "아직 없는 동물이에요." };
  const name = petInfo(kind).name;
  if (pet.full <= 0)
    return { save, ok: false, message: `${josa(name, "이", "가")} 배고파요. 밥 먼저 줘요!` };
  const next = care(save, kind, (p) => ({
    ...p,
    full: p.full - 1,
    happy: Math.min(PET_MAX, p.happy + 1),
    care: p.care + 1,
  }));
  return {
    save: next,
    ok: true,
    message: grew(save, next, kind) ?? `${josa(name, "이랑", "랑")} 신나게 놀았어요!`,
  };
}
function grew(before: HomeSave, after: HomeSave, kind: PetKind): string | null {
  const a = before.pets.find((p) => p.kind === kind)!.level;
  const b = after.pets.find((p) => p.kind === kind)!.level;
  const name = josa(petInfo(kind).name, "이", "가");
  return b > a ? (b === LEVEL_MAX ? `${name} 다 컸어요! 🎉` : `${name} 쑥 컸어요! ${b}단계`) : null;
}
