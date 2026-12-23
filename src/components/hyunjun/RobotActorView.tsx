import type { CSSProperties } from "react";
import type { Point } from "@/game/world/adventure";
import {
  LEGEND_QUAD_STEPS,
  isRocketPair,
  type LegendId,
  type RobotSpecies,
} from "@/game/robot/robot-catalog";
import type { RobotForm } from "@/game/robot/robot-forms";
import type { DualStep } from "@/game/robot/rocket-dual";
import { TRINIX_HEART_MEET_MS } from "@/game/robot/trinix-heart";
import { FusedRobotArt } from "./FusedRobotArt";
import { GiantFusionArt } from "./GiantArt";
import { SummonBeamArt } from "./MissionArt";
import { RobotPortrait } from "./RobotPortrait";
import { DualFusionStage, DualRocketArt } from "./RocketDuoArt";
import type { ActorPhase } from "./useRobotWorld";

const GATHER_NEAR = [
  { x: -150, y: 0 },
  { x: 150, y: 0 },
  { x: 0, y: -150 },
];
/** Up to three members walk in from the sides and top; a giant's 4 to 15 come from a ring. */
const gatherFrom = (i: number, n: number) =>
  n <= 3
    ? GATHER_NEAR[i]!
    : {
        x: Math.round(Math.cos((2 * Math.PI * i) / n) * 190),
        y: Math.round(Math.sin((2 * Math.PI * i) / n) * 120),
      };
/** The 대왕 로봇's 12 parts take the members' colours in turn; legends add their parts. */
function GiantTeamArt({
  team,
  phase,
  weaponOut,
  label,
}: {
  team: RobotSpecies[];
  phase: "assembling" | "giant" | "splitting";
  weaponOut: boolean;
  label: string;
}) {
  const colors = Array.from({ length: 12 }, (_, i) => team[i % team.length]!.color);
  const legends = team.flatMap((r) => (r.legendary ? [r.legendary as LegendId] : []));
  return (
    <div className="hj-solo-row" data-giant-team={team.length}>
      <GiantFusionArt
        phase={phase}
        partColors={colors}
        legends={legends}
        weaponOut={weaponOut}
        size={Math.min(300, 220 + team.length * 6)}
        label={label}
      />
    </div>
  );
}
/**
 * The summoned robot as one world actor, in every phase. Its engine state is written to data-*
 * attributes so browser checks assert the game state, not just the picture.
 */
export function RobotActorView({
  team,
  others,
  grades,
  phase,
  mode,
  weaponOut,
  moving,
  poweringUp,
  label,
  world,
  style,
  form = "robot",
  facing = -1,
  dualCountdown = null,
  giant = false,
  quadStep = null,
  heart = null,
}: {
  team: RobotSpecies[];
  others: RobotSpecies[];
  grades: number[];
  phase: ActorPhase;
  mode: "follow" | "ride";
  weaponOut: boolean;
  moving: boolean;
  poweringUp: boolean;
  label: string;
  world: Point;
  style?: CSSProperties;
  form?: RobotForm;
  facing?: number;
  /** Rocket + Rocket X while their 10 s fusion runs. */
  dualCountdown?: { step: DualStep; seconds: number } | null;
  /** The 대왕 로봇 made from 3 to 15 picked robots. */
  giant?: boolean;
  /** The 4단 합체 step (1 to 4) while it locks together. */
  quadStep?: number | null;
  /** 트리니X's heart check while it runs: three hearts fly to the middle. */
  heart?: { startedAt: number } | null;
}) {
  const core = team[0];
  if (!core) return null;
  const fusionPhase =
    phase === "gathering" ||
    phase === "assembling" ||
    phase === "splitting" ||
    phase === "returning" ||
    phase === "dualFusing"
      ? phase
      : team.length > 1
        ? "fused"
        : "single";
  return (
    <div
      className={`hj-robot-actor${poweringUp ? " powering-up" : ""}`}
      data-robot-actor
      data-mode={mode}
      data-phase={phase}
      data-team={team.map((r) => r.id).join(",")}
      data-grade={grades[0] ?? 0}
      data-weapon={weaponOut ? "drawn" : "stowed"}
      data-fusion-phase={fusionPhase}
      data-form={form}
      data-giant={giant ? "yes" : "no"}
      data-quad-step={quadStep ?? undefined}
      data-heart={heart ? "running" : undefined}
      data-x={Math.round(world.x)}
      data-y={Math.round(world.y)}
      style={style}
    >
      {quadStep && (
        // Big step words so Hyunjun can shout along: 1단! 2단! 3단! 4단 합체!
        <div key={quadStep} className="hj-quad-count" role="status" data-quad-count={quadStep}>
          {LEGEND_QUAD_STEPS[quadStep - 1]?.words.split("!")[0]}!
        </div>
      )}
      {heart && (
        // Three hearts (one per robot) meet in the middle; the 💗 button wins when they meet.
        <div
          key={heart.startedAt}
          className="hj-heart-sync"
          role="status"
          aria-label="마음을 하나로! 하트가 만날 때 눌러!"
          style={{ "--meet": `${TRINIX_HEART_MEET_MS}ms` } as CSSProperties}
        >
          <span className="hj-heart-goal" aria-hidden="true" />
          <span className="hj-heart h1" aria-hidden="true">
            💙
          </span>
          <span className="hj-heart h2" aria-hidden="true">
            💛
          </span>
          <span className="hj-heart h3" aria-hidden="true">
            🩵
          </span>
        </div>
      )}
      {phase === "summoning" && (
        <div className="hj-summon-beam">
          <SummonBeamArt color={core.color} size={140} />
        </div>
      )}
      {phase === "dualFusing" && dualCountdown ? (
        <DualFusionStage step={dualCountdown.step} seconds={dualCountdown.seconds} size={150} />
      ) : isRocketPair(
          phase === "splitting" ? [core, ...others].map((r) => r.id) : team.map((r) => r.id),
        ) &&
        phase !== "gathering" &&
        phase !== "assembling" ? (
        // Dual Rocket stands as one robot or drives as the one dual car; it never falls back to
        // the generic fused look.
        <div className={`hj-solo-row${phase === "splitting" ? " hj-dual-splitting" : ""}`}>
          <DualRocketArt
            mode={form === "car" ? "car" : "robot"}
            size={form === "car" ? 130 : 150}
            label={label}
            weaponOut={weaponOut}
            moving={moving}
            changing={phase === "transforming"}
            facing={facing}
          />
        </div>
      ) : phase === "gathering" ? (
        // The members walk in from around the core before locking together.
        <div className="hj-gather-group">
          {others.map((r, i) => (
            <div
              key={r.id}
              className="hj-gather-member"
              style={
                {
                  "--gx": `${gatherFrom(i, others.length).x}px`,
                  "--gy": `${gatherFrom(i, others.length).y}px`,
                } as CSSProperties
              }
            >
              <RobotPortrait robot={r} grade={grades[i] ?? 0} moving size={70} />
            </div>
          ))}
        </div>
      ) : giant && phase !== "returning" ? (
        <GiantTeamArt
          team={phase === "splitting" ? [core, ...others] : team}
          phase={phase === "assembling" || phase === "splitting" ? phase : "giant"}
          weaponOut={weaponOut}
          label={label}
        />
      ) : phase === "assembling" || phase === "splitting" ? (
        <FusedRobotArt
          key={phase}
          team={phase === "splitting" ? [core, ...others] : team}
          grades={grades}
          weaponOut={false}
          size={team.length + others.length > 3 ? 224 : team.length + others.length > 2 ? 210 : 190}
          label={label}
          phase={phase}
          quadStep={quadStep}
        />
      ) : team.length > 1 ? (
        <FusedRobotArt
          team={team}
          grades={grades}
          weaponOut={weaponOut}
          moving={moving}
          size={team.length > 3 ? 224 : team.length > 2 ? 210 : 190}
          label={label}
          phase="fused"
        />
      ) : (
        <div className="hj-solo-row">
          <RobotPortrait
            robot={core}
            grade={grades[0] ?? 0}
            moving={moving}
            weaponOut={weaponOut}
            size={(grades[0] ? 92 : 82) * (core.worldScale ?? 1)}
            label={label}
            form={form}
            changing={phase === "transforming"}
            facing={facing}
          />
          {phase === "returning" &&
            others.map((r) => (
              <div key={r.id} className="hj-beam-out" data-returning={r.id}>
                <RobotPortrait robot={r} size={64} />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
