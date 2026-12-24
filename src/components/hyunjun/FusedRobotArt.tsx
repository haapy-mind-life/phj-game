import { useId } from "react";
import { POLICE_TRIO, type RobotSpecies } from "@/game/robot/robot-catalog";
import {
  isLegendFusion,
  isQuadFusion,
  isSpecialFusion,
  isTrinityFusion,
} from "@/game/robot/robot-engine";
import { LegendFusionArt, LegendQuadFusionArt, SpecialFusionArt } from "./RobotRosterArt";
import "./robot-fusion.css";

// One combined fusion robot: a single skeleton where each body part comes from a team member and
// keeps that member's family look and color. Visor and lamp eyes only, never a human face.
// Base frame: body centred on x=100, feet on y=200. 3단 is the same skeleton scaled ×1.25.

export type FusionPhase = "assembling" | "fused" | "splitting";

const OUTLINE = "#2f3a44";
const JOINT = "#3d4650";
const GOLD = "#f5c542";
const GOLD_DARK = "#8a6a12";
const SILVER = "#d9dfe5";
const SILVER_DARK = "#7d8790";
const EYE = "#7ff3ff";
const MIRROR = "translate(200 0) scale(-1 1)";

function Rivets({ points }: { points: [number, number][] }) {
  return (
    <g fill={SILVER_DARK}>
      {points.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
      ))}
    </g>
  );
}

function Head({ m, grade }: { m: RobotSpecies; grade: number }) {
  return (
    <g>
      {grade >= 1 && (
        <g fill={GOLD} stroke={GOLD_DARK} strokeWidth="2">
          <rect x="71" y="50" width="9" height="20" rx="3" />
          <rect x="120" y="50" width="9" height="20" rx="3" />
        </g>
      )}
      <rect x="92" y="76" width="16" height="10" fill={JOINT} />
      <rect
        x="78"
        y="44"
        width="44"
        height="36"
        rx="9"
        fill={m.color}
        stroke={OUTLINE}
        strokeWidth="4"
      />
      <rect
        x="83"
        y="53"
        width="34"
        height="15"
        rx="5"
        fill="#1f2a33"
        stroke={grade >= 1 ? GOLD : "none"}
        strokeWidth="2"
      />
      <rect className="hj-feye" x="87" y="57.5" width="10" height="6" rx="2" fill={EYE} />
      <rect className="hj-feye" x="103" y="57.5" width="10" height="6" rx="2" fill={EYE} />
      {grade >= 2 && (
        <g>
          <rect
            x="81"
            y="70"
            width="14"
            height="7"
            rx="2"
            fill={SILVER}
            stroke={SILVER_DARK}
            strokeWidth="1.5"
          />
          <rect
            x="105"
            y="70"
            width="14"
            height="7"
            rx="2"
            fill={SILVER}
            stroke={SILVER_DARK}
            strokeWidth="1.5"
          />
          <Rivets
            points={[
              [84, 73.5],
              [92, 73.5],
              [108, 73.5],
              [116, 73.5],
            ]}
          />
        </g>
      )}
      {m.family === "police" && (
        <g>
          <rect x="88" y="33" width="24" height="12" rx="4" fill={OUTLINE} />
          <rect
            className="hj-fsiren red"
            x="90"
            y="35"
            width="9"
            height="8"
            rx="2"
            fill="#ff5d5d"
          />
          <rect
            className="hj-fsiren blue"
            x="101"
            y="35"
            width="9"
            height="8"
            rx="2"
            fill="#5d9bff"
          />
        </g>
      )}
      {m.family === "fire" && (
        <g>
          <path d="M80 46h40l-5-13H85z" fill="#ffd36b" stroke={OUTLINE} strokeWidth="3" />
          <rect x="96" y="35" width="8" height="8" rx="2" fill="#e05a4f" />
        </g>
      )}
      {m.family === "sky" && (
        <path d="M100 24l9 20H91z" fill={m.accent} stroke={OUTLINE} strokeWidth="3" />
      )}
      {grade >= 1 && m.family !== "police" && (
        <path d="M94 44l6-9 6 9z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="2" />
      )}
    </g>
  );
}

function Torso({ m, grade, glowId }: { m: RobotSpecies; grade: number; glowId: string }) {
  return (
    <g>
      <rect
        x="70"
        y="84"
        width="60"
        height="56"
        rx="12"
        fill={m.color}
        stroke={OUTLINE}
        strokeWidth="4"
      />
      <rect x="80" y="92" width="40" height="26" rx="6" fill={m.accent} />
      {m.family === "police" && (
        <path
          d="M100 94l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"
          fill="#f7c948"
          stroke={OUTLINE}
          strokeWidth="2"
        />
      )}
      {m.family === "fire" && (
        <g>
          <circle cx="100" cy="105" r="9" fill="#e05a4f" stroke={OUTLINE} strokeWidth="2" />
          <path d="M100 99q5 6 0 11q-5-5 0-11z" fill="#9ee3ff" />
        </g>
      )}
      {m.family === "sky" && (
        <path d="M86 112l14-12 14 12" fill="none" stroke={m.color} strokeWidth="5" />
      )}
      {m.mark === "bolt" && <path d="M86 96l5-4-1 4h3l-5 6 1-5z" fill="#ffe45c" />}
      {m.mark === "lava" && (
        <path d="M74 132l8-6 6 5 8-8 8 7 8-6 8 8" fill="none" stroke="#ffb347" strokeWidth="3" />
      )}
      {m.mark === "laser" && <rect x="112" y="96" width="6" height="6" rx="2" fill="#9ef3ff" />}
      <circle cx="100" cy="127" r="9" fill={`url(#${glowId})`} />
      <circle
        className="hj-fcore"
        cx="100"
        cy="127"
        r="5"
        fill="#c9fbff"
        stroke={OUTLINE}
        strokeWidth="2"
      />
      <rect x="74" y="134" width="52" height="9" rx="3" fill={JOINT} />
      {grade >= 1 && (
        <rect
          x="78"
          y="82"
          width="44"
          height="7"
          rx="3"
          fill={GOLD}
          stroke={GOLD_DARK}
          strokeWidth="2"
        />
      )}
      {grade >= 2 && (
        <g>
          <rect
            x="72"
            y="94"
            width="9"
            height="32"
            rx="2"
            fill={SILVER}
            stroke={SILVER_DARK}
            strokeWidth="1.5"
          />
          <rect
            x="119"
            y="94"
            width="9"
            height="32"
            rx="2"
            fill={SILVER}
            stroke={SILVER_DARK}
            strokeWidth="1.5"
          />
          <Rivets
            points={[
              [76.5, 98],
              [76.5, 122],
              [123.5, 98],
              [123.5, 122],
            ]}
          />
        </g>
      )}
    </g>
  );
}

/** Left arm in base coordinates; the right arm is the same drawing mirrored. */
function Arm({ m, grade, side }: { m: RobotSpecies; grade: number; side: "l" | "r" }) {
  const { color, accent, family } = m;
  return (
    <g>
      <rect
        x="54"
        y="90"
        width="16"
        height="28"
        rx="6"
        fill={color}
        stroke={OUTLINE}
        strokeWidth="3"
      />
      {family === "police" && (
        <g>
          <rect
            x="44"
            y="112"
            width="24"
            height="38"
            rx="7"
            fill={color}
            stroke={OUTLINE}
            strokeWidth="3"
          />
          {side === "l" ? (
            <g>
              <path
                d="M24 110h24v26q0 14-12 21q-12-7-12-21z"
                fill={accent}
                stroke={color}
                strokeWidth="4"
              />
              <path
                d="M36 120l2.6 5 5.4.6-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.4-.6z"
                fill="#f7c948"
                stroke={OUTLINE}
                strokeWidth="1.5"
              />
            </g>
          ) : (
            <path d="M44 118l-10 4v20l10 4z" fill={accent} stroke={OUTLINE} strokeWidth="2.5" />
          )}
          <rect x="47" y="116" width="18" height="5" rx="2" fill="#5d9bff" />
          <circle cx="56" cy="155" r="7" fill={JOINT} />
        </g>
      )}
      {family === "fire" && (
        <g>
          <rect
            x="40"
            y="112"
            width="30"
            height="36"
            rx="9"
            fill={color}
            stroke={OUTLINE}
            strokeWidth="3"
          />
          <path d="M40 122h30M40 136h30" stroke="#ffd36b" strokeWidth="4" />
          <rect x="45" y="146" width="20" height="11" rx="2" fill={JOINT} />
          <rect x="43" y="155" width="24" height="5" rx="2" fill="#a9b4bf" stroke={OUTLINE} />
          <circle cx="55" cy="161" r="3" fill="#9ee3ff" />
        </g>
      )}
      {family === "sky" && (
        <g>
          <path
            d="M48 116L14 102L22 126L12 140L46 148z"
            fill={accent}
            stroke={color}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M44 124L22 116M44 136L24 136" stroke={color} strokeWidth="2.5" />
          <rect
            x="46"
            y="112"
            width="20"
            height="38"
            rx="6"
            fill={color}
            stroke={OUTLINE}
            strokeWidth="3"
          />
          <circle cx="56" cy="155" r="7" fill={JOINT} />
        </g>
      )}
      <circle cx="64" cy="94" r="8" fill={JOINT} stroke={OUTLINE} strokeWidth="2" />
      {grade >= 1 && (
        <rect
          x="46"
          y="84"
          width="28"
          height="12"
          rx="5"
          fill={GOLD}
          stroke={GOLD_DARK}
          strokeWidth="2"
        />
      )}
      {grade >= 2 && (
        <g>
          <rect
            x="48"
            y="124"
            width="16"
            height="14"
            rx="2"
            fill={SILVER}
            stroke={SILVER_DARK}
            strokeWidth="1.5"
          />
          <Rivets
            points={[
              [51, 127],
              [61, 127],
              [51, 135],
              [61, 135],
            ]}
          />
        </g>
      )}
    </g>
  );
}

/** Left leg in base coordinates. */
function Leg({ m, grade }: { m: RobotSpecies; grade: number }) {
  const { color, accent, family } = m;
  return (
    <g>
      <rect
        x="77"
        y="140"
        width="18"
        height="28"
        rx="5"
        fill={color}
        stroke={OUTLINE}
        strokeWidth="3"
      />
      <circle cx="86" cy="168" r="5" fill={JOINT} />
      {family === "police" && (
        <g>
          <rect
            x="74"
            y="168"
            width="24"
            height="24"
            rx="5"
            fill={color}
            stroke={OUTLINE}
            strokeWidth="3"
          />
          <rect x="78" y="173" width="16" height="5" rx="2" fill={accent} />
          <rect x="70" y="189" width="30" height="10" rx="3" fill={JOINT} />
          <circle className="hj-fsiren red" cx="77" cy="194" r="2.6" fill="#ff5d5d" />
          <circle className="hj-fsiren blue" cx="93" cy="194" r="2.6" fill="#5d9bff" />
        </g>
      )}
      {family === "fire" && (
        <g>
          <rect
            x="72"
            y="166"
            width="28"
            height="24"
            rx="5"
            fill={color}
            stroke={OUTLINE}
            strokeWidth="3"
          />
          <g stroke="#a5682d" strokeWidth="2.5" fill="none">
            <path d="M70 142v46M76 142v46" />
            <path d="M70 150h6M70 160h6M70 170h6M70 180h6" />
          </g>
          <path d="M70 142v46M76 142v46" stroke="#ffd36b" strokeWidth="1.5" />
          <rect x="66" y="186" width="38" height="13" rx="6" fill={JOINT} />
          <g fill="#8d98a3">
            <circle cx="73" cy="192.5" r="3.5" />
            <circle cx="85" cy="192.5" r="3.5" />
            <circle cx="97" cy="192.5" r="3.5" />
          </g>
        </g>
      )}
      {family === "sky" && (
        <g>
          <path
            d="M74 168h24l-3 22H77z"
            fill={color}
            stroke={OUTLINE}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M78 176h16" stroke={accent} strokeWidth="3" />
          <path d="M77 190h18l3 7H74z" fill="#8d98a3" stroke={OUTLINE} strokeWidth="2" />
          <path className="hj-fjet" d="M78 198h16l-8 9z" fill="#ffb347" />
          <path className="hj-fjet" d="M82 198h8l-4 5z" fill="#fff3a0" />
        </g>
      )}
      {grade >= 1 && (
        <rect
          x="79"
          y="162"
          width="14"
          height="11"
          rx="4"
          fill={GOLD}
          stroke={GOLD_DARK}
          strokeWidth="2"
        />
      )}
      {grade >= 2 && (
        <g>
          <rect
            x="79"
            y="144"
            width="14"
            height="15"
            rx="2"
            fill={SILVER}
            stroke={SILVER_DARK}
            strokeWidth="1.5"
          />
          <Rivets
            points={[
              [82, 147],
              [90, 147],
              [82, 156],
              [90, 156],
            ]}
          />
        </g>
      )}
    </g>
  );
}

/** 2단 backpack from the arms member, peeking out above the shoulders (left half; mirrored). */
function BackpackHalf({ m }: { m: RobotSpecies }) {
  const { color, accent, family } = m;
  if (family === "police") {
    return (
      <g>
        <rect
          x="68"
          y="66"
          width="18"
          height="36"
          rx="5"
          fill={color}
          stroke={OUTLINE}
          strokeWidth="3"
        />
        <rect x="70" y="58" width="12" height="10" rx="3" fill={OUTLINE} />
        <rect className="hj-fsiren red" x="72" y="60" width="8" height="6" rx="2" fill="#ff5d5d" />
      </g>
    );
  }
  if (family === "fire") {
    return (
      <g>
        <rect
          x="66"
          y="60"
          width="16"
          height="44"
          rx="8"
          fill={color}
          stroke={OUTLINE}
          strokeWidth="3"
        />
        <rect
          x="70"
          y="54"
          width="8"
          height="8"
          rx="2"
          fill="#a9b4bf"
          stroke={OUTLINE}
          strokeWidth="2"
        />
        <path d="M66 74h16" stroke="#ffd36b" strokeWidth="3" />
      </g>
    );
  }
  return (
    <g>
      <path
        d="M84 86L58 52L66 76L56 82z"
        fill={accent}
        stroke={color}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <rect
        x="70"
        y="70"
        width="16"
        height="30"
        rx="5"
        fill={color}
        stroke={OUTLINE}
        strokeWidth="3"
      />
    </g>
  );
}

/** 3단 big back wings / thrusters from the legs member (left half; mirrored). */
function WingHalf({ m }: { m: RobotSpecies }) {
  const { color, accent, family } = m;
  if (family === "sky") {
    return (
      <g>
        <path
          d="M82 96L6 50L16 76L0 88L18 104L8 120L78 126z"
          fill={accent}
          stroke={color}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M76 104L18 72M76 112L14 96M76 120L22 116" stroke={color} strokeWidth="3" />
      </g>
    );
  }
  if (family === "police") {
    return (
      <g>
        <path
          d="M82 94L10 60L22 92L14 118L80 128z"
          fill={color}
          stroke={OUTLINE}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M76 100L20 72M74 116L22 108" stroke={accent} strokeWidth="4" />
        <circle className="hj-fsiren red" cx="14" cy="64" r="5" fill="#ff5d5d" />
        <circle className="hj-fsiren blue" cx="18" cy="114" r="5" fill="#5d9bff" />
      </g>
    );
  }
  return (
    <g transform="rotate(-18 66 96)">
      <rect
        x="54"
        y="52"
        width="22"
        height="66"
        rx="10"
        fill={color}
        stroke={OUTLINE}
        strokeWidth="4"
      />
      <path d="M54 68h22M54 98h22" stroke="#ffd36b" strokeWidth="4" />
      <path d="M57 118h16l3 9H54z" fill="#8d98a3" stroke={OUTLINE} strokeWidth="2" />
      <path className="hj-fjet" d="M56 127h20l-10 16z" fill="#ffb347" />
      <path className="hj-fjet" d="M61 127h10l-5 8z" fill="#fff3a0" />
    </g>
  );
}

/** Weapon at the right hand (hand ≈ 144,155 in base coordinates). */
/** 트리니X's police cap (Hyunjun's request, 2026-12-23): a navy cap with a gold badge, two long
 * long antennas rising from its sides with glowing tips (made longer on 2026-12-23, kept inside
 * the picture), and a glowing visor over the eyes. Hyunjun
 * asked for "something long" on the cap; the design is our own. It sits over the head's siren. */
function PoliceCap() {
  return (
    <g className="hj-fpart hj-fpart-cap" data-cap="police-antenna">
      <g data-cap-part="antennas" fill={SILVER} stroke={OUTLINE} strokeWidth="2.5">
        <path d="M80 38L42 17L47 11L88 33Z" />
        <path d="M120 38L158 17L153 11L112 33Z" />
        <circle className="hj-fsiren blue" cx="44" cy="14" r="5" fill="#5d9bff" />
        <circle className="hj-fsiren red" cx="156" cy="14" r="5" fill="#ff5d5d" />
      </g>
      <path d="M74 46C72 22 128 22 126 46Z" fill="#1b2f6b" stroke={OUTLINE} strokeWidth="3" />
      <rect x="75" y="39" width="50" height="8" rx="2" fill="#111a33" />
      <path d="M70 46h60q-3 9-30 9q-27 0-30-9z" fill="#111a33" stroke={OUTLINE} strokeWidth="2" />
      <path
        d="M100 25l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"
        fill={GOLD}
        stroke={GOLD_DARK}
        strokeWidth="1.5"
      />
      <rect
        data-cap-part="visor"
        className="hj-feye"
        x="81"
        y="54"
        width="38"
        height="13"
        rx="6"
        fill="#7fe3ff"
        fillOpacity="0.75"
        stroke="#e9fbff"
        strokeWidth="2"
      />
    </g>
  );
}

/** 4-point sparkle around 트리니X's sword. */
const Spark = ({ x, y, r, delay }: { x: number; y: number; r: number; delay: string }) => (
  <path
    className="hj-trinix-spark"
    style={{ animationDelay: delay }}
    d={`M${x} ${y - r}L${x + r * 0.28} ${y - r * 0.28}L${x + r} ${y}L${x + r * 0.28} ${y + r * 0.28}L${x} ${y + r}L${x - r * 0.28} ${y + r * 0.28}L${x - r} ${y}L${x - r * 0.28} ${y - r * 0.28}Z`}
    fill="#fffbe0"
    stroke="#ffd23f"
    strokeWidth="1"
  />
);

/**
 * 트리니X's sword (Hyunjun, 2026-12-23: "the sword matters"). The police bus carries a sword
 * summoner; when the weapon comes out, the summoner sends the sword to the right hand with a
 * flash. Two big, broad, shining blades of our own design, one in each hand, with light spreading
 * out behind the robot. Stowed, only the summoner box shows at the hip.
 */
function TrinixSword({ out }: { out: boolean }) {
  return out ? (
    <g className="hj-fweapon drawn hj-trinix-sword" data-weapon-kind="trinix-sword">
      <circle
        className="hj-trinix-summon"
        cx="144"
        cy="156"
        r="26"
        fill="none"
        stroke="#ffd23f"
        strokeWidth="4"
      />
      <g transform="rotate(15 144 156)">
        <path d="M144 0L166 24V148H122V24Z" fill="#7ff3ff" opacity=".3" />
        <path
          d="M144 4L162 26V146H126V26Z"
          fill="#f2feff"
          stroke="#2f8fd8"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M144 12V144" stroke="#7fd8ff" strokeWidth="4" />
        <path
          d="M134 122l10-12 10 12M134 100l10-12 10 12"
          fill="none"
          stroke="#ffd23f"
          strokeWidth="3"
        />
        <rect
          x="116"
          y="144"
          width="56"
          height="9"
          rx="3"
          fill={GOLD}
          stroke={GOLD_DARK}
          strokeWidth="2"
        />
        <circle cx="144" cy="148.5" r="5" fill="#3f6fd1" stroke="#e9fbff" strokeWidth="1.5" />
        <rect x="139" y="152" width="10" height="16" rx="3" fill="#1b2f6b" />
        <circle cx="144" cy="171" r="4" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5" />
      </g>
      <Spark x={196} y={26} r={6} delay="0s" />
      <Spark x={186} y={64} r={7} delay=".3s" />
      <Spark x={176} y={102} r={6} delay=".6s" />
      <Spark x={170} y={130} r={5} delay=".15s" />
    </g>
  ) : (
    <g className="hj-fweapon stowed hj-trinix-summoner" data-weapon-kind="trinix-summoner">
      <rect
        x="146"
        y="112"
        width="20"
        height="28"
        rx="4"
        fill="#24489e"
        stroke={OUTLINE}
        strokeWidth="2"
      />
      <path d="M156 116v16M151 128h10" stroke={GOLD} strokeWidth="2.5" strokeLinecap="round" />
      <circle className="hj-fsiren blue" cx="156" cy="136" r="2" fill="#7fe3ff" />
    </g>
  );
}

/** 트리니X's wing (Hyunjun, 2026-12-24: "it has wings and the bus shows"): a big white wing
 * with a row of bus windows along it and siren lamps at the tips. Our own shape. */
function TrinixWingHalf() {
  return (
    <g data-trinix-part="wing">
      <path
        d="M82 92L4 50L18 90L8 122L80 130z"
        fill="#f4f8fb"
        stroke={OUTLINE}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M78 100L22 74L18 92L76 114z" fill="#24489e" stroke={OUTLINE} strokeWidth="2" />
      <g fill="#bfe6ff">
        <rect x="62" y="96" width="9" height="7" rx="1.5" transform="rotate(25 66 100)" />
        <rect x="48" y="89" width="9" height="7" rx="1.5" transform="rotate(25 52 93)" />
        <rect x="34" y="83" width="9" height="7" rx="1.5" transform="rotate(25 38 87)" />
      </g>
      <circle className="hj-fsiren red" cx="8" cy="54" r="5" fill="#ff5d5d" />
      <circle className="hj-fsiren blue" cx="12" cy="118" r="5" fill="#5d9bff" />
    </g>
  );
}

/** The stand on 트리니X's back that reaches down to the ground behind its legs (Hyunjun,
 * 2026-12-24). Drawn first, so the body stands in front of it. */
function TrinixBackStand() {
  return (
    <g data-trinix-part="back-stand">
      <path d="M92 128h16l6 66h-28z" fill="#8d98a3" stroke={OUTLINE} strokeWidth="3" />
      <rect
        x="66"
        y="192"
        width="68"
        height="9"
        rx="4"
        fill="#5b6670"
        stroke={OUTLINE}
        strokeWidth="2.5"
      />
      <circle cx="100" cy="150" r="4" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.5" />
    </g>
  );
}

/** 트리니X's chest (Hyunjun, 2026-12-24): a big X across the chest in place of the police star,
 * and a rainbow gem in the middle with "YX" written on it. */
function TrinixChest({ gemId }: { gemId: string }) {
  return (
    <g data-trinix-part="chest">
      <rect x="80" y="92" width="40" height="26" rx="6" fill="#bfe6ff" />
      <g stroke={OUTLINE} strokeWidth="9" strokeLinecap="round">
        <path d="M78 88L122 136M122 88L78 136" />
      </g>
      <g stroke="#f4f8fb" strokeWidth="5" strokeLinecap="round">
        <path d="M78 88L122 136M122 88L78 136" />
      </g>
      <path
        data-trinix-part="gem"
        d="M100 97l13 7.5v15L100 127l-13-7.5v-15z"
        fill={`url(#${gemId})`}
        stroke={OUTLINE}
        strokeWidth="2.5"
      />
      <text
        x="100"
        y="115.5"
        textAnchor="middle"
        fontSize="11"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        fill="#ffffff"
        stroke={OUTLINE}
        strokeWidth="2.5"
        paintOrder="stroke"
      >
        YX
      </text>
    </g>
  );
}

/** Light that spreads out behind 트리니X while its two swords are out. */
function TrinixRays() {
  return (
    <g className="hj-trinix-rays" data-trinix-rays aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const w = Math.PI / 30;
        const p = (t: number) =>
          `${(100 + Math.cos(t) * 95).toFixed(1)} ${(110 + Math.sin(t) * 95).toFixed(1)}`;
        return (
          <path
            key={i}
            d={`M100 110L${p(a - w)}L${p(a + w)}Z`}
            fill={i % 2 ? "#bfe6ff" : "#fff2a8"}
            opacity=".7"
          />
        );
      })}
    </g>
  );
}

function Weapon({ m, out }: { m: RobotSpecies; out: boolean }) {
  if (m.family === "police") {
    return out ? (
      <g className="hj-fweapon drawn">
        <g transform="rotate(38 144 156)">
          <rect x="136" y="56" width="16" height="96" rx="8" fill="#7ff3ff" opacity=".35" />
          <rect
            x="139.5"
            y="60"
            width="9"
            height="90"
            rx="4.5"
            fill="#e6feff"
            stroke="#3fd8ff"
            strokeWidth="2"
          />
          <rect
            x="132"
            y="148"
            width="24"
            height="6"
            rx="2"
            fill={GOLD}
            stroke={GOLD_DARK}
            strokeWidth="1.5"
          />
          <rect x="140" y="153" width="8" height="12" rx="2" fill={JOINT} />
        </g>
      </g>
    ) : (
      <g className="hj-fweapon stowed">
        <rect
          x="153"
          y="116"
          width="6"
          height="28"
          rx="3"
          fill="#bfeff7"
          stroke={OUTLINE}
          strokeWidth="1.5"
        />
      </g>
    );
  }
  if (m.family === "fire") {
    return out ? (
      <g className="hj-fweapon drawn">
        <g transform="rotate(-68 145 156)">
          <rect
            x="138"
            y="154"
            width="14"
            height="30"
            rx="3"
            fill="#a9b4bf"
            stroke={OUTLINE}
            strokeWidth="2.5"
          />
          <rect x="136" y="180" width="18" height="7" rx="2" fill={JOINT} />
          <g className="hj-fspray" fill="#8fd8ff" stroke="#3a9bd8" strokeWidth="1.5">
            <path d="M139 188q6 6 12 0l14 30q-20 10-40 0z" fill="#bfeaff" />
            <circle cx="132" cy="222" r="4" />
            <circle cx="145" cy="228" r="5" />
            <circle cx="158" cy="222" r="4" />
            <circle cx="126" cy="210" r="3" />
            <circle cx="164" cy="210" r="3" />
          </g>
        </g>
      </g>
    ) : (
      <g className="hj-fweapon stowed">
        <rect
          x="150"
          y="160"
          width="10"
          height="5"
          rx="2"
          fill="#a9b4bf"
          stroke={OUTLINE}
          strokeWidth="1.5"
        />
      </g>
    );
  }
  const blade = "M0-4C10-22 26-22 30-16C18-14 10-8 4 2z";
  return out ? (
    <g className="hj-fweapon drawn">
      <g transform="translate(168 120)">
        <circle
          r="26"
          fill="none"
          stroke="#bff6ec"
          strokeWidth="3"
          strokeDasharray="10 8"
          opacity=".8"
        />
        <g className="hj-fboom">
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              d={blade}
              transform={`rotate(${a})`}
              fill={m.accent}
              stroke={m.color}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          ))}
          <circle r="5" fill={m.color} stroke={OUTLINE} strokeWidth="2" />
        </g>
      </g>
    </g>
  ) : (
    <g className="hj-fweapon stowed">
      <path
        d="M152 120l8 10-8 10"
        fill="none"
        stroke={m.accent}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </g>
  );
}

export function FusedRobotArt({
  team: picked,
  grades: pickedGrades,
  weaponOut,
  moving = false,
  size = 120,
  label,
  phase,
  quadStep,
}: {
  team: RobotSpecies[];
  grades: number[];
  weaponOut: boolean;
  moving?: boolean;
  size?: number;
  label: string;
  phase: FusionPhase;
  /** 4단 합체 only: how many of its four steps are locked (1 to 4); finished when left out. */
  quadStep?: number | null;
}) {
  // 트리니X always stands the same way: Blue Cabi head and body, truck arms, bus legs.
  const trinity = isTrinityFusion(picked.map((m) => m.id));
  const order = trinity
    ? POLICE_TRIO.map((id) => picked.findIndex((m) => m.id === id))
    : picked.map((_, i) => i);
  const team = order.map((i) => picked[i]!);
  const grades = order.map((i) => pickedGrades[i] ?? 0);
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const core = team[0];
  if (!core) return <svg role="img" aria-label={label} width={size} height={size} />;
  if (isQuadFusion(team.map((m) => m.id)))
    return (
      <LegendQuadFusionArt
        grades={grades}
        weaponOut={weaponOut}
        moving={moving}
        size={size}
        label={label}
        phase={phase}
        step={quadStep ?? 4}
      />
    );
  if (isLegendFusion(team.map((m) => m.id)))
    return (
      <LegendFusionArt
        grades={grades}
        weaponOut={weaponOut}
        moving={moving}
        size={size}
        label={label}
        phase={phase}
      />
    );
  if (isSpecialFusion(team.map((m) => m.id)))
    return (
      <SpecialFusionArt
        grades={grades}
        weaponOut={weaponOut}
        moving={moving}
        size={size}
        label={label}
        phase={phase}
      />
    );
  const stage = team.length >= 3 ? 3 : 2;
  const armsM = team[1] ?? core;
  const legsM = stage === 3 ? (team[2] ?? core) : core;
  const g0 = grades[0] ?? 0;
  const g1 = grades[1] ?? 0;
  const legGrade = stage === 3 ? (grades[2] ?? 0) : g0;
  const glowId = `hjfg-${uid}`;
  const auraId = `hjfa-${uid}`;
  const gemId = `hjfgem-${uid}`;
  const scale = stage === 3 ? "translate(100 200) scale(1.25) translate(-100 -200)" : undefined;

  return (
    <svg
      className={`hj-fused stage-${stage} phase-${phase}${moving ? " moving" : ""}`}
      viewBox="-30 -40 260 250"
      width={size}
      height={(size * 250) / 260}
      role="img"
      aria-label={label}
      data-fusion={team.length}
      data-fusion-name={trinity ? "police-trinity" : undefined}
      data-fusion-phase={phase}
      data-part-head={core.id}
      data-part-torso={core.id}
      data-part-arms={armsM.id}
      data-part-legs={legsM.id}
      data-weapon={weaponOut ? "drawn" : "stowed"}
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#7ff3ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gemId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5d5d" />
          <stop offset=".2" stopColor="#ffb347" />
          <stop offset=".4" stopColor="#ffe45c" />
          <stop offset=".6" stopColor="#5ee08a" />
          <stop offset=".8" stopColor="#5d9bff" />
          <stop offset="1" stopColor="#a66bff" />
        </linearGradient>
        <radialGradient id={auraId}>
          <stop offset="0" stopColor="#fff6b8" stopOpacity=".9" />
          <stop offset=".55" stopColor="#ffe27a" stopOpacity=".55" />
          <stop offset="1" stopColor={legsM.color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="203" rx={stage === 3 ? 62 : 44} ry="6" fill="#355e6426" />
      {stage === 3 && (
        <ellipse
          className="hj-faura"
          cx="100"
          cy="100"
          rx="128"
          ry="128"
          fill={`url(#${auraId})`}
        />
      )}
      <g transform={scale}>
        <g className="hj-fbody">
          {trinity && weaponOut && <TrinixRays />}
          {trinity && <TrinixBackStand />}
          {stage === 3 && (
            <g className="hj-fpart hj-fpart-wings">
              {trinity ? <TrinixWingHalf /> : <WingHalf m={legsM} />}
              <g transform={MIRROR}>{trinity ? <TrinixWingHalf /> : <WingHalf m={legsM} />}</g>
            </g>
          )}
          {stage === 2 && (
            <g className="hj-fpart hj-fpart-backpack">
              <BackpackHalf m={armsM} />
              <g transform={MIRROR}>
                <BackpackHalf m={armsM} />
              </g>
            </g>
          )}
          <g className="hj-fpart hj-fpart-legs">
            <g className="hj-fleg hj-fleg-l">
              <Leg m={legsM} grade={legGrade} />
            </g>
            <g className="hj-fleg hj-fleg-r">
              <g transform={MIRROR}>
                <Leg m={legsM} grade={legGrade} />
              </g>
            </g>
          </g>
          <g className="hj-fpart hj-fpart-torso">
            <Torso m={core} grade={g0} glowId={glowId} />
            {trinity && <TrinixChest gemId={gemId} />}
          </g>
          <g className="hj-fpart hj-fpart-head">
            <Head m={core} grade={g0} />
          </g>
          {trinity && <PoliceCap />}
          <g className="hj-fpart hj-fpart-arms">
            <g className="hj-farm hj-farm-l">
              <Arm m={armsM} grade={g1} side="l" />
              {trinity && weaponOut && (
                // 트리니X holds a sword in each hand: the left one mirrors the right.
                <g transform={MIRROR}>
                  <TrinixSword out />
                </g>
              )}
            </g>
            <g className="hj-farm hj-farm-r">
              <g transform={MIRROR}>
                <Arm m={armsM} grade={g1} side="r" />
              </g>
              {trinity ? <TrinixSword out={weaponOut} /> : <Weapon m={armsM} out={weaponOut} />}
            </g>
          </g>
        </g>
      </g>
      {phase === "assembling" && (
        <circle className="hj-fflash" cx="100" cy="120" r="110" fill="#fffbe0" />
      )}
    </svg>
  );
}
