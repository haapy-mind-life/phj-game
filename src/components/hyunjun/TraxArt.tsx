import { G, OUT, c, g, gradeMark, l, lamp, p, r, shadow } from "./robot-art-kit";

// 기관 트랙스: Hyunjun's train robot (2026-12-12). Hyunjun asked for a long train, not a baby
// train: a long green locomotive body on a row of small wheels, a robot head and arms riding on
// the front, and no smoke. Machine lamp eyes only, never a human face.
const T = {
  green: "#2f8a4e",
  dark: "#1d5a33",
  gold: "#f4c542",
  black: "#262b31",
  red: "#c8402f",
  glass: "#a6dceb",
  lamp: "#fff2a8",
};
const VB = "0 0 300 170";
const smallWheel = (x: number) =>
  G(c(x, 146, 9, T.black, OUT, 2), c(x, 146, 3.5, T.gold, OUT, 1.2));
function traxBody(grade: number) {
  return G(
    shadow(150, 158, 136),
    // rails link and the row of small wheels under the whole body
    r(22, 130, 256, 8, T.black, 2),
    ...[40, 70, 100, 130, 160, 190, 220, 250].map((x) => g({ key: x }, smallWheel(x))),
    // long locomotive body: front nose on the left, carriage stretching right
    p("M14 128 L20 92 L44 78 H200 V128 Z", T.green),
    r(200, 70, 84, 58, T.green, 6),
    r(14, 112, 270, 8, T.gold, 1, OUT, 1.5),
    r(208, 80, 30, 22, T.glass, 3),
    r(246, 80, 30, 22, T.glass, 3),
    ...[60, 104, 148].map((x) => g({ key: x }, r(x, 88, 32, 16, T.glass, 3))),
    // front buffer and headlamp
    p("M8 128 L14 112 H28 V128 Z", T.red),
    c(24, 100, 7, T.lamp, OUT, 2),
    gradeMark(grade, 150, 124, 60),
    // robot arms on the front
    g({ className: "hj-mech-leg left" }, r(54, 52, 14, 30, T.dark, 4), c(61, 84, 7, T.gold)),
    g(
      { className: "hj-roster-weapon", "data-weapon-part": "rail-cannon" },
      r(116, 52, 14, 30, T.dark, 4),
      r(128, 58, 34, 10, T.black, 3),
      c(166, 63, 6, T.lamp, OUT, 1.5),
    ),
    // robot head on top of the front, lamp eyes, no smoke stack
    r(64, 22, 56, 40, T.dark, 7),
    p("M58 24 H126 L120 12 H64 Z", T.black),
    r(70, 32, 44, 14, "#13202a", 3),
    lamp(74, 35, 14, 7, T.lamp),
    lamp(96, 35, 14, 7, T.lamp),
    l("M86 54 H98", OUT, 2),
  );
}
export function TraxArt({
  grade = 0,
  moving = false,
  weaponOut = false,
  size = 96,
  label,
}: {
  grade?: number;
  moving?: boolean;
  weaponOut?: boolean;
  size?: number;
  label: string;
}) {
  const height = size * 0.75;
  return (
    <svg
      className={`hj-mech hj-roster${moving ? " moving" : ""}${weaponOut ? " weapon-out" : ""}`}
      viewBox={VB}
      width={(height * 300) / 170}
      height={height}
      role="img"
      aria-label={label}
      data-roster="rb-trax"
      data-weapon={weaponOut ? "drawn" : "stowed"}
    >
      {traxBody(grade)}
    </svg>
  );
}
