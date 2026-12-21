// Isolated preview saves; requires existing playwright-core and headless Chromium.
// 4단 전설 합체 (docs/robot-fusion/2026-12-22-legend-quad): Emblus, Rocket, Rocket X and Tira
// picked one by one or with the one-tap button fuse in four steps of about a second into one
// body; a stopped or travelled fusion records nothing; the older fusions and the giant are
// unchanged. Checks read the engine (data-* attributes and the save), not only pictures.
// Run against `npm run preview:pages` (PHJ_PREVIEW_URL) like verify-rocket-dual.cjs.
const assert = require("node:assert/strict");
const { enterWorld } = require("./enter-world.cjs");
const fs = require("node:fs");
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || "playwright-core");
const out = process.env.PHJ_EVIDENCE_DIR || "/tmp/phj-legend-quad-evidence";
const url = process.env.PHJ_PREVIEW_URL || "http://127.0.0.1:4173/phj-game/";
fs.mkdirSync(out, { recursive: true });
const SEED = {
  version: 3,
  money: 500,
  ownedCars: ["car-001"],
  robots: { cards: { "rb-police": { uses: 3, grade: 1 } }, parts: 4, fusionCount: 2 },
};
const QUAD_TEAM = "rb-emblus,rb-rocket,rb-rocket-x,rb-tira";
const pass = (name, what) => console.log(`PASS ${name} ${what}`);

async function open(browser, viewport, errors, extra = {}) {
  const context = await browser.newContext({ viewport, hasTouch: viewport.width < 900, ...extra });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((seed) => {
    if (!localStorage.getItem("hyunjun-game-v2"))
      localStorage.setItem("hyunjun-game-v2", JSON.stringify(seed));
  }, SEED);
  await page.goto(url, { waitUntil: "networkidle" });
  await enterWorld(page);
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("hyunjun-game-v2") || "{}"));
  const actor = page.locator("[data-robot-actor]").first();
  const attr = (name) => actor.getAttribute(name);
  async function openWatch(tab) {
    await btn("⌚ 시계").click();
    await page.getByRole("tab", { name: tab }).click();
  }
  async function summon(name) {
    await openWatch("🃏 소환");
    await btn(`${name} 카드`).click();
    await page.getByRole("button", { name: `✨ ${name} 소환!` }).click();
    await page.locator('[data-robot-actor][data-phase="active"]').first().waitFor();
  }
  async function waitActive() {
    await page.waitForFunction(
      () => document.querySelector("[data-robot-actor]")?.getAttribute("data-phase") === "active",
      null,
      { timeout: 8000 },
    );
  }
  /** Picks the four one by one (Tira first, as Hyunjun said them) or with the one-tap button. */
  async function startQuad(oneTap = false) {
    await openWatch("💥 합체");
    if (oneTap) await btn("⭐ 4단 합체").click();
    else for (const n of ["티라", "로켓 X", "엠블러스", "로켓"]) await btn(`합체: ${n}`).click();
    await page.locator('.hj-watch-fuse-preview svg[data-fusion-kind="legend-quad"]').waitFor();
    await btn("💥 4단 합체 시작!").click();
    await page.locator("[data-robot-actor][data-quad-step]").waitFor();
  }
  return { context, page, btn, saved, actor, attr, openWatch, summon, waitActive, startQuad };
}

async function run(browser, viewport, errors, name) {
  const g = await open(browser, viewport, errors);
  const { page, btn, saved, attr, summon, waitActive, startQuad } = g;
  const shot = (file) => page.screenshot({ path: `${out}/${name}-${file}.png` });
  await summon("엠블러스");

  // Q1: the four cards build up in any order; other cards rest, a fourth generic card can't.
  await g.openWatch("💥 합체");
  await btn("합체: 티라").click();
  await btn("합체: 로켓 X").click();
  assert.equal(await btn("합체: 경찰 로봇").isDisabled(), true);
  assert.equal(await btn("합체: 엠블러스").isDisabled(), false);
  await btn("합체: 엠블러스").click();
  await btn("합체: 로켓").click();
  assert.match(await page.locator(".hj-watch-help").innerText(), /4단 합체 준비 완료/);
  await shot("watch-ready");
  await btn("소환 시계 닫기").click();
  pass(name, "Q1 four cards build up in any order; other cards rest");

  // Q1·Q3: four steps of about a second, then one body; recorded once, save format kept.
  const before = await saved();
  await startQuad();
  const steps = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 6000) {
    const step = await attr("data-quad-step");
    if (!step) break;
    if (steps.at(-1) !== step) {
      steps.push(step);
      await shot(`step-${step}`);
    }
    await page.waitForTimeout(120);
  }
  const took = Date.now() - t0;
  assert.deepEqual(steps, ["1", "2", "3", "4"]);
  assert.ok(took >= 3500 && took < 5200, `fusion took ${took}ms`);
  await waitActive();
  assert.equal(await attr("data-team"), QUAD_TEAM);
  const art = page.locator('[data-robot-actor] svg[data-fusion-kind="legend-quad"]');
  assert.equal(await art.count(), 1);
  assert.equal(await art.getAttribute("data-quad-step"), "4");
  assert.equal(await art.getAttribute("data-part-chest"), "rb-tira");
  assert.equal(await page.locator('[data-robot-actor] [data-quad-part="crown"]').count(), 1);
  assert.equal(await attr("data-giant"), "no");
  await page.waitForTimeout(500);
  const after = await saved();
  assert.equal(after.version, 3);
  assert.equal(after.robots.fusionCount, before.robots.fusionCount + 1, "recorded once");
  assert.ok(after.robots.fusionBest <= 3, "best fusion stays on the 2·3 scale");
  assert.equal(after.robots.parts, 4, "no parts paid or taken");
  await shot("legend-quad");
  pass(name, `Q1/Q3 steps 1→4 in ${took}ms, one 4단 전설 합체, recorded once`);

  // Q4: the antidote tail rocket blade; Q7: the buttons stay clear of the robot.
  const weapon = page.locator(".hj-weapon-button");
  assert.match(await weapon.innerText(), /전설 해독 꼬리 로켓 칼/);
  for (const b of [weapon, page.locator(".hj-fuse-button")]) {
    const box = await b.boundingBox();
    assert.ok(box, "button on screen");
    const onTop = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest("button")?.className ?? "",
      [box.x + box.width / 2, box.y + box.height / 2],
    );
    assert.match(onTop, /hj-car-mode/, "nothing covers the button");
  }
  await weapon.click();
  assert.equal(await attr("data-weapon"), "drawn");
  pass(name, "Q4/Q7 antidote tail rocket blade; buttons not covered");

  // Q5: split, then the one-tap button gives the same result (Q2).
  await btn("합체 풀기").click();
  await waitActive();
  assert.equal(await attr("data-team"), "rb-emblus");
  await startQuad(true);
  await waitActive();
  assert.equal(await attr("data-team"), QUAD_TEAM);
  await btn("합체 풀기").click();
  await waitActive();
  pass(name, "Q2/Q5 one-tap button fuses the same; split leaves Emblus");

  // Q5: stopping mid-fusion and map travel record nothing and leave Emblus.
  const count = (await saved()).robots.fusionCount;
  await startQuad();
  await page.waitForTimeout(1600);
  await btn("✋ 합체 멈추기").click();
  assert.equal(await attr("data-phase"), "active");
  assert.equal(await attr("data-team"), "rb-emblus");
  await page.waitForTimeout(4000);
  assert.equal(await attr("data-team"), "rb-emblus", "a stopped fusion never finishes later");
  await startQuad();
  await page.waitForTimeout(1600);
  await page.locator(".adv-map-button").click();
  await btn("1. 우리 마을").click();
  await page.waitForTimeout(300);
  assert.equal(await attr("data-team"), "rb-emblus");
  await page.waitForTimeout(4000);
  assert.equal((await saved()).robots.fusionCount, count);
  pass(name, "Q5 stop and map travel: Emblus stays, nothing recorded");

  // Q6: the older fusions and the giant are unchanged.
  for (const [picks, kind] of [
    [["티라", "엠블러스"], "special"],
    [["엠블러스", "로켓", "로켓 X"], "legend"],
  ]) {
    await g.openWatch("💥 합체");
    for (const n of picks) await btn(`합체: ${n}`).click();
    await page.locator(`.hj-watch-fuse-preview svg[data-fusion-kind="${kind}"]`).waitFor();
    await btn("소환 시계 닫기").click();
  }
  await g.openWatch("💥 합체");
  await btn("👑 대왕 로봇 합체").click();
  for (const n of ["티라", "로켓 X", "엠블러스", "로켓"]) await btn(`합체: ${n}`).click();
  await btn("👑 대왕 로봇 합체 시작! (4대)").click();
  await waitActive();
  assert.equal(await attr("data-giant"), "yes", "the same four in 대왕 mode make the giant");
  pass(name, "Q6 special, legend trio and giant unchanged");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  assert.ok(overflow <= 0, `page is ${overflow}px too wide`);
  await g.context.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE,
    args: ["--no-sandbox"],
  });
  const errors = [];
  try {
    for (const [name, viewport] of [
      ["390", { width: 390, height: 844 }],
      ["desktop", { width: 1280, height: 800 }],
    ])
      await run(browser, viewport, errors, name);
    assert.deepEqual(errors, []);
    pass("all", "no page errors");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
