import { test } from "node:test";
import assert from "node:assert/strict";
import { eraseJamo, josa, toward, typeJamo } from "./hangul-keyboard.ts";
import { CHAT_FRIENDS, friendReply, sendChat } from "./friend-chat.ts";
import {
  COMPANIONS,
  explore,
  flightSeconds,
  flyStep,
  launch,
  newSpaceSave,
  plantFlag,
  PLANETS,
  readSpaceSave,
  ROCKETS,
} from "./space-trip.ts";
import {
  BIN_SIZE,
  buyWithPretendCard,
  canBuy,
  feedPet,
  gather,
  newHomeSave,
  playPet,
  readHomeSave,
  sellAll,
  type HomeSave,
} from "./home-play.ts";

const type = (keys: string) => [...keys].reduce(typeJamo, "");

test("hangul keyboard joins jamo into syllables", () => {
  assert.equal(type("ㅇㅏㄴㄴㅕㅇ"), "안녕");
  assert.equal(type("ㄱㅏㄴㅏㄷㅏ"), "가나다");
  assert.equal(type("ㅎㅕㄴㅈㅜㄴ"), "현준");
  assert.equal(type("ㄷㅏㄹㄱㅇㅣ"), "닭이");
  assert.equal(type("ㄱㅘ"), "과");
  assert.equal(type("ㄹㅗㅂㅗㅅ"), "로봇");
  assert.equal(typeJamo("안녕", " "), "안녕 ");
  assert.equal(eraseJamo("강"), "가");
  assert.equal(eraseJamo("가"), "ㄱ");
  assert.equal(eraseJamo("닭"), "달");
  assert.equal(eraseJamo("과"), "고");
  assert.equal(josa("화성", "에", "에"), "화성에");
  assert.equal(toward("화성"), "화성으로");
  assert.equal(toward("달"), "달로");
  assert.equal(toward("지구"), "지구로");
});

test("friend chat answers inside the game without any network", () => {
  const friend = CHAT_FRIENDS[0]!;
  assert.match(friendReply(friend, "안녕"), /도윤이야/);
  assert.match(friendReply(friend, "화성 가자"), /화성/);
  const lines = sendChat([], friend, "같이 놀자");
  assert.equal(lines.length, 2);
  assert.equal(lines[0]?.from, "me");
  assert.equal(sendChat(lines, friend, "   ").length, 2);
});

test("space trip: rockets, four planets in order, flags on each", () => {
  assert.deepEqual(
    PLANETS.map((p) => p.name),
    ["지구", "달", "화성", "목성"],
  );
  assert.ok(ROCKETS.length >= 5);
  assert.ok(COMPANIONS.every((c) => c.name.includes("탐사 로봇")));
  assert.ok(flightSeconds("jupiter", "fire") > flightSeconds("moon", "fire"));
  assert.ok(flightSeconds("mars", "rainbow") < flightSeconds("mars", "fire"));
  let save = newSpaceSave();
  for (const planet of PLANETS) {
    let trip = launch(planet.id, "rainbow");
    assert.equal(plantFlag(save, trip).save.flags.length, save.flags.length);
    trip = flyStep(trip, "rainbow", 100);
    assert.equal(trip.phase, "landed");
    ({ save, trip } = plantFlag(save, trip));
    assert.ok(save.flags.includes(planet.id));
    ({ save } = explore(save, trip));
  }
  assert.equal(save.flags.length, 4);
  assert.equal(save.finds.length, 4);
  assert.deepEqual(readSpaceSave(JSON.parse(JSON.stringify(save))), save);
  assert.deepEqual(readSpaceSave({ flags: ["pluto", "mars"], rocket: "x" }).flags, ["mars"]);
});

test("home play: gather, sell, pretend card buys clocks step by step", () => {
  let save = newHomeSave();
  const first = gather(save, "bug");
  assert.equal(first.save.filled.bug, 2);
  for (let i = 0; i < 20; i++) save = gather(save, "bug").save;
  assert.equal(save.filled.bug, BIN_SIZE);
  assert.equal(gather(save, "bug").ok, false);
  assert.equal(gather(save, "gem").ok, false);
  save = sellAll(save).save;
  assert.equal(save.coins, BIN_SIZE * 1000);
  assert.equal(canBuy(save, "clock-gold"), "파란 채집 시계부터 사요");
  assert.equal(buyWithPretendCard(save, "clock-blue").ok, false);
  const rich: HomeSave = { ...save, coins: 500000 };
  const blue = buyWithPretendCard(rich, "clock-blue");
  assert.ok(blue.ok);
  assert.equal(blue.save.clock, "blue");
  assert.equal(blue.save.coins, 450000);
  assert.match(blue.message, /띡! 가짜 카드로 파란 채집 시계를 샀어요/);
  assert.equal(gather({ ...blue.save, filled: {} }, "flower").save.filled.flower, 4);
  const gold = buyWithPretendCard(blue.save, "clock-gold").save;
  const diamond = buyWithPretendCard(gold, "clock-diamond").save;
  assert.equal(diamond.clock, "diamond");
  assert.equal(diamond.coins, 0);
});

test("home play: pets need food, grow with care, and the save survives a reload", () => {
  let save: HomeSave = { ...newHomeSave(), coins: 100000 };
  save = buyWithPretendCard(save, "pet-cat").save;
  assert.equal(save.pets.length, 2);
  assert.equal(buyWithPretendCard(save, "pet-cat").ok, false);
  save = buyWithPretendCard(save, "bin-gem").save;
  assert.ok(save.bins.includes("gem"));
  const fed = feedPet(save, "dog");
  assert.equal(fed.save.food, save.food - 1);
  save = fed.save;
  for (let i = 0; i < 6; i++) save = playPet(feedPet(save, "dog").save, "dog").save;
  assert.ok(save.pets.find((p) => p.kind === "dog")!.level > 1);
  const empty = { ...save, food: 0 };
  assert.equal(feedPet(empty, "cat").ok, false);
  assert.deepEqual(readHomeSave(JSON.parse(JSON.stringify(save))), save);
  assert.equal(readHomeSave({ coins: -5, clock: "rainbow" }).coins, 0);
});
