import { useEffect, useState } from "react";
import {
  CARD_USES_TO_UNLOCK,
  GRADES,
  ALL_ROBOTS,
  FEATURED_MAIN,
  GIANT_MAX,
  GIANT_MIN,
  GIANT_NAME,
  LEGEND_QUAD,
  LEGEND_QUAD_NAME,
  LEGEND_TRIO_NAME,
  LEGENDS,
  POLICE_TRIO,
  POLICE_TRIO_NAME,
  ROBOTS,
  isDuoId,
  isRosterId,
  type RobotMissionMode,
  type RobotSpeciesId,
} from "@/game/robot/robot-catalog";
import {
  canPickForFusion,
  gradeOf,
  isLegendFusion,
  isQuadFusion,
  isTrinityFusion,
  isWatchCardAvailable,
  type RobotProgress,
} from "@/game/robot/robot-engine";
import { FusedRobotArt } from "./FusedRobotArt";
import { GiantFusionArt } from "./GiantArt";
import { RobotPortrait } from "./RobotPortrait";
import { DualRocketArt } from "./RocketDuoArt";

export type WatchTabId = "summon" | "fuse" | "mission" | "army" | "legend";
const ROLES_2 = ["머리·몸", "팔·무기"];
const ROLES_3 = ["머리·몸", "팔·무기", "다리·날개"];
const FEATURED = FEATURED_MAIN.map((id) => ROBOTS.find((r) => r.id === id)!);
const SOLO_ADDITIONS = ROBOTS.filter((r) => r.summonOnly);
const OTHER_ROBOTS = ROBOTS.filter((r) => !r.summonOnly && !FEATURED_MAIN.includes(r.id));
/**
 * The wrist robot-summon watch. Every card is already stored in the watch (no card to find or
 * insert): pick a picture, then summon, fuse or send the robot on a job.
 */
export function RobotWatch({
  progress,
  tab,
  setTab,
  team,
  mode,
  onSummon,
  onFuse,
  onSplit,
  onMode,
  onRecall,
  onMission,
  onClose,
  army,
  trinixReadyAt = 0,
}: {
  progress: RobotProgress;
  tab: WatchTabId;
  setTab: (tab: WatchTabId) => void;
  team: RobotSpeciesId[];
  mode: "follow" | "ride" | null;
  onSummon: (id: RobotSpeciesId) => void;
  /** `giant` makes the 대왕 로봇 from 3 to 15 robots instead of a 2·3 fusion. */
  onFuse: (ids: RobotSpeciesId[], giant: boolean) => void;
  onSplit: () => void;
  onMode: (mode: "follow" | "ride") => void;
  onRecall: () => void;
  onMission: (mode: RobotMissionMode) => void;
  onClose: () => void;
  /** When 트리니X's energy is full again after a try (0 when it is full already). */
  trinixReadyAt?: number;
  /** The robot army (v3): 100 robots, the rally square and the giant. */
  army: {
    total: number;
    unique: number;
    legendsFound: number;
    atRally: boolean;
    phase: string;
    onCall: () => void;
    onSplit: () => void;
  };
}) {
  const [selected, setSelected] = useState<RobotSpeciesId>(team[0] ?? "rb-police");
  const [picks, setPicks] = useState<RobotSpeciesId[]>([]);
  const chosen = ALL_ROBOTS.find((r) => r.id === selected)!;
  const uses = progress.cards[selected]?.uses ?? 0;
  const roles = picks.length > 2 ? ROLES_3 : ROLES_2;
  // 대왕 로봇 mode: any 3 to 15 robots, pairs and legends included, become one giant.
  const [giantMode, setGiantMode] = useState(false);
  // Blue Cabi is summon-only, but in 2·3 mode it can be the body of 트리니X.
  const available = ALL_ROBOTS.filter(
    (r) =>
      (!r.summonOnly || (!giantMode && POLICE_TRIO.includes(r.id))) &&
      isWatchCardAvailable(progress, r.id),
  );
  const trinityPick = !giantMode && picks.includes("rb-bluecabi");
  const trinityReady = trinityPick && isTrinityFusion(picks);
  const trinityOpen = POLICE_TRIO.every((id) => isWatchCardAvailable(progress, id));
  // 트리니X's energy refills for a while after every try; the watch counts down the seconds.
  const [now, setNow] = useState(() => Date.now());
  const charging = now < trinixReadyAt;
  useEffect(() => {
    if (!charging) return;
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, [charging]);
  useEffect(() => setNow(Date.now()), [trinixReadyAt]);
  const chargeSeconds = Math.max(0, Math.ceil((trinixReadyAt - now) / 1000));
  // Tira with a rocket can only be the 4단 합체 (Emblus, Rocket, Rocket X and Tira).
  const quadPick = !giantMode && picks.includes("rb-tira") && picks.some(isDuoId);
  const quadReady = quadPick && isQuadFusion(picks);
  const quadOpen = LEGEND_QUAD.every((id) => isWatchCardAvailable(progress, id));
  const legendPick = !giantMode && !quadPick && picks.includes("rb-emblus") && picks.some(isDuoId);
  const specialPick = !giantMode && !legendPick && !quadPick && picks.some(isRosterId);
  const rocketPick = !giantMode && !legendPick && !quadPick && picks.some(isDuoId);
  const legendReady = legendPick && isLegendFusion(picks);
  // Tira + Emblus, Rocket + Rocket X, Emblus + both rockets and the 4단 합체 are fixed teams,
  // so the other cards rest while one of them is being built.
  const pickBlocked = (id: RobotSpeciesId) =>
    giantMode ? !picks.includes(id) && picks.length >= GIANT_MAX : !canPickForFusion(picks, id);
  const togglePick = (id: RobotSpeciesId) =>
    setPicks((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : pickBlocked(id) ? p : [...p, id],
    );
  const switchGiant = (on: boolean) => {
    setGiantMode(on);
    setPicks([]);
  };
  const canFuse = giantMode
    ? picks.length >= GIANT_MIN
    : picks.length >= 2 &&
      (!legendPick || legendReady) &&
      (!quadPick || quadReady) &&
      (!trinityPick || (trinityReady && !charging)) &&
      !(picks.length === 2 && picks.includes("rb-emblus") && picks.some(isDuoId));
  const summonCard = (r: (typeof ROBOTS)[number]) => {
    const open = isWatchCardAvailable(progress, r.id);
    return (
      <button
        type="button"
        key={r.id}
        disabled={!open}
        className={selected === r.id ? "chosen" : ""}
        aria-pressed={selected === r.id}
        onClick={() => setSelected(r.id)}
        aria-label={`${r.name} 카드${open ? "" : " (잠김)"}`}
        data-card={r.id}
      >
        <RobotPortrait robot={r} grade={gradeOf(progress, r.id)} size={46} />
        <b>{r.name}</b>
        <small>{open ? `${progress.cards[r.id]?.uses ?? 0}/7` : "🔒 7번 쓰면 열려"}</small>
      </button>
    );
  };
  return (
    <div className="hj-garage-backdrop" onClick={onClose}>
      <section
        className="hj-watch"
        role="dialog"
        aria-modal="true"
        aria-label="로봇 소환 시계"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="hj-watch-header">
          <h2>⌚ 로봇 소환 시계</h2>
          <button onClick={onClose} aria-label="소환 시계 닫기">
            닫기 ✕
          </button>
        </header>
        <div className="hj-watch-face" data-watch-preview={selected}>
          <div className="hj-watch-bezel" aria-hidden="true" />
          <RobotPortrait
            robot={chosen}
            grade={gradeOf(progress, selected)}
            size={86}
            label={`시계 화면: ${chosen.name}`}
          />
          <b>
            {gradeOf(progress, selected) > 0 ? GRADES[gradeOf(progress, selected)] + " " : ""}
            {chosen.name}
          </b>
          <span className="hj-watch-pips" aria-label={`카드 사용 ${uses}/${CARD_USES_TO_UNLOCK}`}>
            {Array.from({ length: CARD_USES_TO_UNLOCK }, (_, i) => (
              <i key={i} className={i < uses ? "on" : ""} />
            ))}
          </span>
          <small>⚔ {chosen.weapon.name}</small>
          {chosen.abilities && (
            <small data-abilities={chosen.abilities.length}>
              ✨ 기능 {chosen.abilities.length}가지: {chosen.abilities.join(" · ")}
            </small>
          )}
        </div>
        <div className="hj-watch-tabs" role="tablist">
          {(
            [
              ["summon", "🃏 소환"],
              ["fuse", "💥 합체"],
              ["mission", "🚨 출동"],
              ["army", "🤖 군단"],
              ["legend", "⭐ 전설"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={tab === id ? "chosen" : ""}
              onClick={() => setTab(id)}
            >
              {text}
            </button>
          ))}
        </div>
        {tab === "summon" && (
          <>
            <div className="hj-watch-cards" role="group" aria-label="시계에 저장된 로봇 카드">
              {FEATURED.map(summonCard)}
            </div>
            <p className="hj-watch-help">🆕 지금 소환할 수 있는 로봇</p>
            <div className="hj-watch-cards" role="group" aria-label="새로 소환할 수 있는 로봇 카드">
              {SOLO_ADDITIONS.map(summonCard)}
            </div>
            <p className="hj-watch-help">다른 로봇</p>
            <div className="hj-watch-cards" role="group" aria-label="다른 로봇 카드">
              {OTHER_ROBOTS.map(summonCard)}
            </div>
            <button className="hj-watch-go" onClick={() => onSummon(selected)}>
              ✨ {chosen.name} 소환!
            </button>
            {mode && (
              <div className="hj-watch-row">
                <button onClick={() => onMode(mode === "ride" ? "follow" : "ride")}>
                  {mode === "ride" ? "🚶 따라오게 하기" : "🕹 로봇 타기"}
                </button>
                <button onClick={onRecall}>⌚ 시계로 돌려보내기</button>
              </div>
            )}
          </>
        )}
        {tab === "fuse" && (
          <>
            <div className="hj-watch-row" role="group" aria-label="합체 종류">
              <button
                className={giantMode ? "" : "chosen"}
                aria-pressed={!giantMode}
                onClick={() => switchGiant(false)}
              >
                💥 2·3단 합체
              </button>
              <button
                className={giantMode ? "chosen" : ""}
                aria-pressed={giantMode}
                onClick={() => switchGiant(true)}
                data-giant-mode={giantMode ? "on" : "off"}
              >
                👑 {GIANT_NAME} 합체
              </button>
            </div>
            {!giantMode && (
              // One tap picks all four, for when finding the four cards one by one is hard.
              <button
                className={`hj-watch-row-button${quadReady ? " chosen" : ""}`}
                aria-pressed={quadReady}
                disabled={!quadOpen}
                data-quad-quick
                onClick={() => setPicks([...LEGEND_QUAD])}
              >
                ⭐ 4단 합체
              </button>
            )}
            {!giantMode && (
              <button
                className={`hj-watch-row-button${trinityReady ? " chosen" : ""}`}
                aria-pressed={trinityReady}
                disabled={!trinityOpen}
                data-trinity-quick
                onClick={() => setPicks([...POLICE_TRIO])}
              >
                🚓 {POLICE_TRIO_NAME}
                {charging ? ` 🔋 ${chargeSeconds}초` : ""}
              </button>
            )}
            <p className="hj-watch-help">
              {giantMode
                ? `${GIANT_NAME}는 로봇을 ${GIANT_MIN}개에서 ${GIANT_MAX}개까지 골라서 한 몸으로 합체해! 지금 ${picks.length}개 골랐어.`
                : trinityPick
                  ? charging
                    ? `${POLICE_TRIO_NAME} 에너지가 다 떨어졌어! 🔋 ${chargeSeconds}초 뒤에 다시 합체할 수 있어.`
                    : trinityReady
                      ? `🚓 ${POLICE_TRIO_NAME} 준비 완료! 블루카비는 머리·몸, 경찰 트럭은 팔·무기, 경찰 버스는 다리·날개가 되고 경찰 모자를 써. 하트 세 개가 가운데서 만날 때 💗 버튼을 눌러야 마음이 하나가 돼!`
                      : `블루카비는 경찰 버스·경찰 트럭과 셋이 ${POLICE_TRIO_NAME}로 합체해! 남은 로봇을 마저 골라 줘.`
                  : quadPick
                    ? quadReady
                      ? `⭐ 4단 합체 준비 완료! 엠블러스 몸에 로켓은 빨간 팔, 로켓 X는 파란 팔, 티라는 가슴이 돼.`
                      : `티라·엠블러스·로켓·로켓 X는 넷이 ${LEGEND_QUAD_NAME}해! 남은 로봇을 마저 골라 줘.`
                    : legendPick
                      ? `엠블러스·로켓·로켓 X는 셋이 전설 특수 합체해! 엠블러스 몸에 로켓은 빨간 팔, 로켓 X는 파란 팔이 돼.${legendReady ? " 티라까지 고르면 4단 합체야!" : " 남은 로봇을 마저 골라 줘."}`
                      : specialPick
                        ? picks.length === 1 && picks[0] === "rb-emblus"
                          ? "엠블러스는 티라와 특수 합체, 로켓·로켓 X와 셋이 전설 특수 합체, 넷이 모이면 4단 합체를 해!"
                          : "티라와 엠블러스는 둘이 특수 합체해! 티라 머리는 가슴, 꼬리와 손발은 해독 칼이 돼."
                        : rocketPick
                          ? "로켓과 로켓 X는 둘이 듀얼 로켓으로 합체해! 엠블러스까지 고르면 셋이 전설 특수 합체, 티라까지 넷이면 4단 합체야."
                          : "로봇을 2개 또는 3개 눌러 봐! 처음 고른 로봇이 머리·몸, 두 번째가 팔·무기, 세 번째가 다리·날개가 돼."}
            </p>
            <div className="hj-watch-cards" role="group" aria-label="합체할 로봇 고르기">
              {available.map((r) => {
                const at = picks.indexOf(r.id);
                return (
                  <button
                    type="button"
                    key={r.id}
                    className={at >= 0 ? "chosen" : ""}
                    aria-pressed={at >= 0}
                    disabled={pickBlocked(r.id)}
                    onClick={() => togglePick(r.id)}
                    aria-label={`합체: ${r.name}`}
                  >
                    <RobotPortrait robot={r} grade={gradeOf(progress, r.id)} size={46} />
                    <b>{r.name}</b>
                    <small>
                      {at >= 0
                        ? giantMode
                          ? `👑 ${at + 1}번째`
                          : trinityPick
                            ? r.id === "rb-bluecabi"
                              ? "머리·몸"
                              : r.id === "rb-police-truck"
                                ? "팔·무기"
                                : "다리·날개"
                            : quadPick
                              ? r.id === "rb-emblus"
                                ? "몸"
                                : r.id === "rb-rocket"
                                  ? "빨간 팔·날개"
                                  : r.id === "rb-rocket-x"
                                    ? "파란 팔·지느러미"
                                    : "가슴·꼬리 칼"
                              : legendPick
                                ? r.id === "rb-emblus"
                                  ? "몸·가슴"
                                  : r.id === "rb-rocket"
                                    ? "빨간 팔·날개"
                                    : "파란 팔·날개"
                                : specialPick
                                  ? r.id === "rb-emblus"
                                    ? "몸·손"
                                    : "가슴·해독 칼"
                                  : rocketPick
                                    ? r.id === "rb-rocket"
                                      ? "빨간 쪽"
                                      : "파란 쪽"
                                    : `${at + 1}. ${roles[at]}`
                        : giantMode
                          ? "고르기"
                          : r.id === "rb-bluecabi"
                            ? "트리니X"
                            : r.id === "rb-emblus"
                              ? "특수·전설"
                              : r.id === "rb-tira"
                                ? "특수·4단"
                                : isRosterId(r.id)
                                  ? "특수 합체"
                                  : isDuoId(r.id)
                                    ? "듀얼·전설"
                                    : "고르기"}
                    </small>
                  </button>
                );
              })}
            </div>
            {giantMode ? (
              picks.length >= GIANT_MIN && (
                <div className="hj-watch-fuse-preview">
                  <GiantFusionArt
                    phase="giant"
                    partColors={Array.from(
                      { length: 12 },
                      (_, i) => ALL_ROBOTS.find((r) => r.id === picks[i % picks.length])!.color,
                    )}
                    legends={picks.flatMap(
                      (id) => ALL_ROBOTS.find((r) => r.id === id)!.legendary ?? [],
                    )}
                    weaponOut={false}
                    size={170}
                    label={`${GIANT_NAME} 미리보기 (${picks.length}대)`}
                  />
                </div>
              )
            ) : picks.length >= 2 && rocketPick ? (
              <div className="hj-watch-fuse-preview">
                <DualRocketArt size={150} label="듀얼 로켓 미리보기" />
              </div>
            ) : (
              canFuse && (
                <div className="hj-watch-fuse-preview">
                  <FusedRobotArt
                    team={picks.map((id) => ALL_ROBOTS.find((r) => r.id === id)!)}
                    grades={picks.map((id) => gradeOf(progress, id))}
                    weaponOut={false}
                    size={150}
                    label={
                      trinityReady
                        ? `${POLICE_TRIO_NAME} 미리보기`
                        : quadReady
                          ? `${LEGEND_QUAD_NAME} 미리보기`
                          : legendReady
                            ? `${LEGEND_TRIO_NAME} 미리보기`
                            : `${picks.length}단 합체 미리보기`
                    }
                    phase="fused"
                  />
                </div>
              )
            )}
            <button
              className="hj-watch-go"
              disabled={!canFuse}
              onClick={() => onFuse(picks, giantMode)}
            >
              {giantMode ? "👑" : "💥"}{" "}
              {giantMode
                ? canFuse
                  ? `${GIANT_NAME} 합체 시작! (${picks.length}대)`
                  : `${GIANT_MIN}개 이상 골라 줘`
                : canFuse
                  ? trinityReady
                    ? `${POLICE_TRIO_NAME} 합체 시작!`
                    : quadReady
                      ? "4단 합체 시작!"
                      : legendReady
                        ? "전설 특수 합체 시작!"
                        : specialPick
                          ? "특수 합체 시작!"
                          : rocketPick
                            ? "듀얼 로켓 합체 시작!"
                            : `${picks.length}단 합체 시작!`
                  : trinityPick
                    ? charging
                      ? `🔋 에너지 충전 중 (${chargeSeconds}초)`
                      : "트리니X 로봇을 마저 골라 줘"
                    : quadPick
                      ? "4단 합체 로봇을 마저 골라 줘"
                      : specialPick || rocketPick || legendPick
                        ? "짝꿍 로봇을 골라 줘"
                        : "2개 이상 골라 줘"}
            </button>
            {team.length > 1 && (
              <button className="hj-watch-row-button" onClick={onSplit}>
                합체 풀기
              </button>
            )}
          </>
        )}
        {tab === "mission" && (
          <>
            {!mode && <p className="hj-watch-help">먼저 🃏 소환에서 로봇을 불러 줘!</p>}
            <div className="hj-watch-missions">
              <button disabled={!mode} onClick={() => onMission("villain")}>
                🤖 악당 물리치기
              </button>
              <button disabled={!mode} onClick={() => onMission("rescue")}>
                🔥 위험한 친구 구하기
              </button>
              <button disabled={!mode} onClick={() => onMission("thief")}>
                💰 도둑 잡기
              </button>
              <button disabled={!mode} onClick={() => onMission("cure")}>
                🟢 미스트 해독
              </button>
            </div>
            <div className="hj-watch-stats">
              <span>🏆 악당 {progress.wins}</span>
              <span>🧡 구조 {progress.rescues}</span>
              <span>🚓 체포 {progress.catches}</span>
              <span>🟢 해독 {progress.cures}</span>
              <span>🔩 부품 {progress.parts}</span>
              <span>💥 최고 {progress.fusionBest}단</span>
            </div>
          </>
        )}
        {tab === "legend" && (
          <>
            <p className="hj-watch-help">
              전설 로봇은 딱 6종! 마을에서 전설 로봇 가까이 가면 카드가 시계에 저장돼. 찾은 전설{" "}
              {army.legendsFound}/6
            </p>
            <div className="hj-watch-cards" role="group" aria-label="전설 로봇 카드">
              {LEGENDS.map((r) => {
                const found = isWatchCardAvailable(progress, r.id);
                return (
                  <button
                    type="button"
                    key={r.id}
                    disabled={!found}
                    className={`hj-legend-card${selected === r.id ? " chosen" : ""}`}
                    aria-pressed={selected === r.id}
                    onClick={() => setSelected(r.id)}
                    aria-label={`${r.name} 카드${found ? "" : " (아직 못 찾음)"}`}
                    data-legend-card={r.id}
                  >
                    <RobotPortrait robot={r} grade={gradeOf(progress, r.id)} size={46} />
                    <b>{r.name}</b>
                    <small>
                      {found ? `${progress.cards[r.id]?.uses ?? 0}/7` : "🔍 마을에서 찾기"}
                    </small>
                  </button>
                );
              })}
            </div>
            {chosen.legendary && <p className="hj-watch-help">⭐ {chosen.role}</p>}
            <button
              className="hj-watch-go"
              disabled={!chosen.legendary || !isWatchCardAvailable(progress, chosen.id)}
              onClick={() => onSummon(selected)}
            >
              ✨ {chosen.legendary ? chosen.name : "전설 로봇"} 소환!
            </button>
            {army.legendsFound < LEGENDS.length && (
              <ul className="hj-legend-hints" aria-label="전설 로봇 힌트">
                {LEGENDS.filter((r) => !isWatchCardAvailable(progress, r.id)).map((r) => (
                  <li key={r.id} data-legend-hint={r.id}>
                    <b>🔍 {r.name}</b> {r.hint}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        {tab === "army" && (
          <>
            <div
              className="hj-watch-army"
              data-army-total={army.total}
              data-army-unique={army.unique}
            >
              <b>🤖 로봇 군단 {army.unique}대</b>
              <span>20개 부대가 마을 곳곳을 순찰하고 행진해</span>
              <span>
                ⭐ 전설 {army.legendsFound}/6 · 💥 100대 합체 {progress.massFusions}번
              </span>
              <span>
                👹 거대 악당 {progress.bossWins}번 · 🔧 졸개 {progress.minionWaves}번 물리침
              </span>
            </div>
            {army.phase === "giant" ? (
              <button className="hj-watch-go" onClick={army.onSplit}>
                초대형 합체 풀기
              </button>
            ) : (
              <>
                <p className="hj-watch-help">
                  {army.atRally
                    ? "여기가 집결 광장이야! 100대를 불러 봐!"
                    : "100대를 부르려면 남쪽 🤖 군단 집결 광장으로 가야 해. 지도에서 갈 수 있어."}
                </p>
                <button
                  className="hj-watch-go"
                  disabled={!army.atRally || army.phase !== "idle"}
                  onClick={army.onCall}
                >
                  📣 100대 집결!
                </button>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
