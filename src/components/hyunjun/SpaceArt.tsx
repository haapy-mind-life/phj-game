import type { CompanionId } from "@/game/play/space-trip";

// A side-view rocket in the rocket's own colors.
export function RocketArt({
  color,
  flame,
  size = 64,
  flying = false,
}: {
  color: string;
  flame: string;
  size?: number;
  flying?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 60"
      width={size}
      height={size / 2}
      aria-hidden="true"
      className={flying ? "sp-rocket sp-rocket-on" : "sp-rocket"}
    >
      <path className="sp-flame" d="M18 30 0 20 6 30 0 40Z" fill={flame} />
      <path
        d="M22 18h56q26 0 38 12-12 12-38 12H22Z"
        fill={color}
        stroke="#2b2b3a"
        strokeWidth="3"
      />
      <path
        d="M30 18 16 4h18l14 14M30 42 16 56h18l14-14"
        fill={color}
        stroke="#2b2b3a"
        strokeWidth="3"
      />
      <circle cx="78" cy="30" r="8" fill="#bfe9ff" stroke="#2b2b3a" strokeWidth="3" />
      <path d="M50 22v16" stroke="#fff" strokeWidth="4" opacity=".7" />
    </svg>
  );
}

// 동물 모양 탐사 로봇: a little wheeled robot with the animal's ears or crest and an antenna.
export function AnimalBotArt({ kind, size = 84 }: { kind: CompanionId; size?: number }) {
  const color = {
    "dog-bot": "#d9a066",
    "cat-bot": "#9aa7b8",
    "rabbit-bot": "#f1c3d4",
    "dino-bot": "#7cc47a",
  }[kind];
  const ears = {
    "dog-bot": (
      <>
        <ellipse cx="30" cy="34" rx="9" ry="16" fill="#8a5a33" />
        <ellipse cx="90" cy="34" rx="9" ry="16" fill="#8a5a33" />
      </>
    ),
    "cat-bot": (
      <>
        <path d="M28 30 34 8l14 16Z" fill={color} stroke="#3a3a4a" strokeWidth="3" />
        <path d="M92 30 86 8 72 24Z" fill={color} stroke="#3a3a4a" strokeWidth="3" />
      </>
    ),
    "rabbit-bot": (
      <>
        <ellipse cx="44" cy="12" rx="7" ry="20" fill={color} stroke="#3a3a4a" strokeWidth="3" />
        <ellipse cx="76" cy="12" rx="7" ry="20" fill={color} stroke="#3a3a4a" strokeWidth="3" />
      </>
    ),
    "dino-bot": <path d="M40 22l8-12 8 12 8-12 8 12 8-12 6 14" fill="#3f8a46" />,
  }[kind];
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className="sp-bot">
      <ellipse cx="60" cy="114" rx="34" ry="5" fill="#0003" />
      <path d="M60 22V8" stroke="#3a3a4a" strokeWidth="4" />
      <circle className="sp-bot-lamp" cx="60" cy="7" r="5" fill="#ff6b6b" />
      {ears}
      <rect
        x="26"
        y="20"
        width="68"
        height="48"
        rx="20"
        fill={color}
        stroke="#3a3a4a"
        strokeWidth="3"
      />
      <rect x="36" y="32" width="48" height="24" rx="10" fill="#203040" />
      <circle cx="49" cy="44" r="5" fill="#7ff0ff" />
      <circle cx="71" cy="44" r="5" fill="#7ff0ff" />
      <rect
        x="34"
        y="70"
        width="52"
        height="30"
        rx="10"
        fill={color}
        stroke="#3a3a4a"
        strokeWidth="3"
      />
      <rect x="50" y="78" width="20" height="10" rx="3" fill="#ffe27a" />
      <circle cx="40" cy="104" r="9" fill="#3a3a4a" />
      <circle cx="80" cy="104" r="9" fill="#3a3a4a" />
      {kind === "dino-bot" && (
        <path d="M86 86q22-2 26 16-12-6-26-4" fill={color} stroke="#3a3a4a" strokeWidth="3" />
      )}
    </svg>
  );
}

export function FlagArt({ size = 40 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 40 60"
      width={size}
      height={size * 1.5}
      aria-hidden="true"
      className="sp-flag"
    >
      <path d="M8 4v54" stroke="#6b4e2e" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 6h24l-6 9 6 9H10Z" fill="#ef4f4f" />
      <path
        d="m19 10 1.6 3.4 3.7.5-2.7 2.6.6 3.7-3.2-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5Z"
        fill="#ffe27a"
      />
    </svg>
  );
}
