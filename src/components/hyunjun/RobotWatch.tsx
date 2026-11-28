import { useState } from "react";
import {
  CARD_USES_TO_UNLOCK,
  GRADES,
  ALL_ROBOTS,
  FEATURED_MAIN,
  LEGENDS,
  MAX_FUSION,
  ROBOTS,
  isDuoId,
  isRosterId,
  type RobotMissionMode,
  type RobotSpeciesId,
} from "@/game/robot/robot-catalog";
import { gradeOf, isWatchCardAvailable, type RobotProgress } from "@/game/robot/robot-engine";
import { FusedRobotArt } from "./FusedRobotArt";
import { PREVIEW_ROBOTS, type PreviewRobotId } from "@/game/robot/robot-preview";
import { PreviewRobotArt } from "./PreviewRobotArt";
import { RobotPortrait } from "./RobotPortrait";
import { DualRocketArt } from "./RocketDuoArt";

export type WatchTabId = "summon" | "fuse" | "mission" | "army" | "legend";
const ROLES_2 = ["머리·몸", "팔·무기"];
const ROLES_3 = ["머리·몸", "팔·무기", "다리·날개"];
const FEATURED = FEATURED_MAIN.map((id) => ROBOTS.find((r) => r.id === id)!);
const OTHER_ROBOTS = ROBOTS.filter((r) => !FEATURED_MAIN.includes(r.id));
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
}: {
  progress: RobotProgress;
  tab: WatchTabId;
  setTab: (tab: WatchTabId) => void;
  team: RobotSpeciesId[];
  mode: "follow" | "ride" | null;
  onSummon: (id: RobotSpeciesId) => void;
  onFuse: (ids: RobotSpeciesId[]) => void;
  onSplit: () => void;
  onMode: (mode: "follow" | "ride") => void;
  onRecall: () => void;
  onMission: (mode: RobotMissionMode) => void;
  onClose: () => void;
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
  const available = ALL_ROBOTS.filter((r) => !r.summonOnly && isWatchCardAvailable(progress, r.id));
  const [selected, setSelected] = useState<RobotSpeciesId>(team[0] ?? "rb-police");
  const [picks, setPicks] = useState<RobotSpeciesId[]>([]);
  // "Coming soon" robots have their own state: they are pictures, never a summon choice.
  const [preview, setPreview] = useState<PreviewRobotId | null>(null);
  const previewRobot = PREVIEW_ROBOTS.find((r) => r.id === preview);
  const chosen = ALL_ROBOTS.find((r) => r.id === selected)!;
  const uses = progress.cards[selected]?.uses ?? 0;
  const roles = picks.length > 2 ? ROLES_3 : ROLES_2;
  const specialPick = picks.some(isRosterId);
  const rocketPick = picks.some(isDuoId);
  // Tira + Emblus and Rocket + Rocket X fuse only with each other, so the other cards rest
  // while one of a pair is picked.
  const pairGroup = (id: RobotSpeciesId) => (isRosterId(id) ? "roster" : isDuoId(id) ? "duo" : "");
  const pickBlocked = (id: RobotSpeciesId) =>
    picks.length > 0 && !picks.includes(id) && pairGroup(id) !== pairGroup(picks[0]!);
  const togglePick = (id: RobotSpeciesId) =>
    setPicks((p) =>
      p.includes(id)
        ? p.filter((x) => x !== id)
        : p.length < MAX_FUSION && !pickBlocked(id)
          ? [...p, id]
          : p,
    );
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
            <p className="hj-watch-help">🆕 곧 만날 로봇 (아직 소환은 못 해)</p>
            <div className="hj-watch-cards" role="group" aria-label="곧 만날 로봇">
              {PREVIEW_ROBOTS.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  className={preview === r.id ? "chosen" : ""}
                  aria-pressed={preview === r.id}
                  onClick={() => setPreview((p) => (p === r.id ? null : r.id))}
                  aria-label={`${r.workName} 미리보기`}
                  data-preview-card={r.id}
                >
                  <PreviewRobotArt id={r.id} size={46} label={r.workName} />
                  <b>{r.workName}</b>
                  <small>곧 만나요</small>
                </button>
              ))}
            </div>
            {previewRobot && (
              <div className="hj-preview-detail" data-preview-detail={previewRobot.id}>
                <PreviewRobotArt
                  id={previewRobot.id}
                  size={96}
                  label={`${previewRobot.workName} 그림`}
                />
                <div>
                  <b>{previewRobot.workName}</b>
                  <span>{previewRobot.name}</span>
                  <p>{previewRobot.about}</p>
                  <small>
                    변신 {previewRobot.forms.length}가지: {previewRobot.forms.join(" · ")}
                  </small>
                </div>
              </div>
            )}
          </>
        )}
        {tab === "fuse" && (
          <>
            <p className="hj-watch-help">
              {specialPick
                ? "티라와 엠블러스는 둘이 특수 합체해! 티라 머리는 가슴, 꼬리와 손발은 해독 칼이 돼."
                : rocketPick
                  ? "로켓과 로켓 X는 둘이 듀얼 로켓으로 합체해! 10초 동안 준비 → 에너지 연결 → 합체 변형 → 완성."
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
                        ? specialPick
                          ? r.id === "rb-emblus"
                            ? "몸·손"
                            : "가슴·해독 칼"
                          : rocketPick
                            ? r.id === "rb-rocket"
                              ? "빨간 쪽"
                              : "파란 쪽"
                            : `${at + 1}. ${roles[at]}`
                        : isRosterId(r.id)
                          ? "특수 합체"
                          : isDuoId(r.id)
                            ? "듀얼 합체"
                            : "고르기"}
                    </small>
                  </button>
                );
              })}
            </div>
            {picks.length >= 2 && rocketPick ? (
              <div className="hj-watch-fuse-preview">
                <DualRocketArt size={150} label="듀얼 로켓 미리보기" />
              </div>
            ) : (
              picks.length >= 2 && (
                <div className="hj-watch-fuse-preview">
                  <FusedRobotArt
                    team={picks.map((id) => ALL_ROBOTS.find((r) => r.id === id)!)}
                    grades={picks.map((id) => gradeOf(progress, id))}
                    weaponOut={false}
                    size={150}
                    label={`${picks.length}단 합체 미리보기`}
                    phase="fused"
                  />
                </div>
              )
            )}
            <button
              className="hj-watch-go"
              disabled={picks.length < 2}
              onClick={() => onFuse(picks)}
            >
              💥{" "}
              {picks.length >= 2
                ? specialPick
                  ? "특수 합체 시작!"
                  : rocketPick
                    ? "듀얼 로켓 합체 시작!"
                    : `${picks.length}단 합체 시작!`
                : specialPick || rocketPick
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
