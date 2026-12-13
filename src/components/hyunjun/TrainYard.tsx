import "./train.css";
import { useEffect, useState } from "react";
import {
  drawCars,
  join,
  newYard,
  setSpeed,
  SPEEDS,
  split,
  step,
  toggleRun,
  trackLength,
  trackPath,
  TRACKS,
  trainById,
  TRAINS,
  VIEW,
  pointAt,
  type DrawnCar,
  type Track,
  type TrainId,
  type Yard,
} from "@/game/play/train-ride";

// 기차 놀이: 기관 트랙스 and KTX as very long trains on rails. No robot change on purpose:
// Hyunjun said these two cannot turn into robots.

function Sleepers({ track }: { track: Track }) {
  const len = trackLength(track);
  const marks = [];
  for (let s = 0; s < len; s += 14) {
    const p = pointAt(track, s);
    marks.push(
      <rect
        key={s}
        x={-2.5}
        y={-12}
        width={5}
        height={24}
        rx={1.5}
        fill="#8a5a33"
        transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.deg.toFixed(1)})`}
      />,
    );
  }
  return <g>{marks}</g>;
}

function Rails({ track }: { track: Track }) {
  return (
    <g fill="none" strokeWidth={2.5} stroke="#5d6670">
      <Sleepers track={track} />
      <path d={trackPath(track, -7)} />
      <path d={trackPath(track, 7)} />
    </g>
  );
}

function Car({ car }: { car: DrawnCar }) {
  const t = trainById(car.train);
  const L = car.length;
  const W = car.width;
  const front = L / 2;
  const back = -L / 2;
  const nose = car.shape === "nose";
  const tail = car.shape === "tail";
  const pointy = car.train === "ktx" ? L * 0.45 : L * 0.22;
  const outline = [
    `M${tail ? back + pointy : back} ${-W / 2}`,
    `H${nose ? front - pointy : front}`,
    nose
      ? `Q${front} ${-W / 2} ${front} 0 Q${front} ${W / 2} ${front - pointy} ${W / 2}`
      : `V${W / 2}`,
    `H${tail ? back + pointy : back}`,
    tail
      ? `Q${back} ${W / 2} ${back} 0 Q${back} ${-W / 2} ${back + pointy} ${-W / 2}`
      : `V${-W / 2}`,
    "Z",
  ].join(" ");
  const windows = [-L / 4, 0, L / 4].filter((x) => !(nose && x > 0) && !(tail && x < 0));
  return (
    <g
      transform={`translate(${car.x.toFixed(1)} ${car.y.toFixed(1)}) rotate(${car.deg.toFixed(1)})`}
    >
      <path d={outline} fill={t.body} stroke="#22313f" strokeWidth={1.4} />
      <rect x={back + 2} y={W / 2 - W * 0.28} width={L - 4} height={W * 0.14} fill={t.stripe} />
      {windows.map((x) => (
        <rect
          key={x}
          x={x - L * 0.08}
          y={-W * 0.28}
          width={L * 0.16}
          height={W * 0.3}
          rx={1.5}
          fill="#a6dceb"
        />
      ))}
      {nose && (
        <circle
          cx={front - 3}
          cy={0}
          r={W * 0.14}
          fill="#fff2a8"
          stroke="#22313f"
          strokeWidth={0.8}
        />
      )}
    </g>
  );
}

/** Side view of one whole long train, for the cards above the rails. */
function TrainSideArt({ id, cars }: { id: TrainId; cars: number }) {
  const t = trainById(id);
  const w = 26;
  const width = cars * (w + 3) + 30;
  const ktx = id === "ktx";
  return (
    <svg viewBox={`0 0 ${width} 44`} className="tr-side" role="img" aria-label={`${t.name} 옆모습`}>
      <rect x={4} y={36} width={width - 8} height={3} fill="#5d6670" />
      {Array.from({ length: cars }, (_, i) => {
        const x = 8 + i * (w + 3);
        const first = i === 0;
        const last = ktx && i === cars - 1;
        const d = first
          ? ktx
            ? `M${x + w} 10 H${x + 12} Q${x} 14 ${x} 30 H${x + w} Z`
            : `M${x + w} 8 H${x + 8} L${x + 2} 18 V30 H${x + w} Z`
          : last
            ? `M${x} 10 H${x + w - 12} Q${x + w} 14 ${x + w} 30 H${x} Z`
            : `M${x} 10 H${x + w} V30 H${x} Z`;
        return (
          <g key={i}>
            <path d={d} fill={t.body} stroke="#22313f" strokeWidth={1.2} />
            <rect x={x + 2} y={24} width={w - 4} height={2.5} fill={t.stripe} />
            {!first && !last && (
              <rect x={x + 6} y={14} width={w - 12} height={7} rx={1.5} fill="#a6dceb" />
            )}
            <circle cx={x + 6} cy={33} r={2.6} fill="#262b31" />
            <circle cx={x + w - 6} cy={33} r={2.6} fill="#262b31" />
          </g>
        );
      })}
    </svg>
  );
}

export function TrainYard() {
  const [yard, setYard] = useState<Yard>(newYard);
  const moving = yard.running.trax || yard.running.ktx;
  useEffect(() => {
    if (!moving) return;
    let raf = 0;
    let last = 0;
    const loop = (time: number) => {
      const dt = last ? (time - last) / 1000 : 0;
      last = time;
      setYard((y) => step(y, dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [moving]);
  const cars = drawCars(yard);
  return (
    <section className="tr-card" aria-label="기차 놀이">
      <p className="tr-note">
        기관 트랙스와 KTX는 로봇으로 변신하지 않는 아주 긴 기차예요. 레일 위를 달리고, 합체하면
        하나의 더 큰 기차가 돼요.
      </p>
      <div className="tr-trains">
        {TRAINS.map((t) => (
          <div key={t.id} className="tr-train">
            <b>
              {t.name} <span>· {t.cars}칸</span>
            </b>
            <TrainSideArt id={t.id} cars={t.cars} />
            <span>{t.line}</span>
          </div>
        ))}
      </div>
      <svg
        className={`tr-yard${yard.joined ? " is-joined" : ""}`}
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="img"
        aria-label={
          yard.joined ? "합체한 큰 기차가 큰 레일을 달려요" : "두 기차가 각자 레일을 달려요"
        }
      >
        <rect width={VIEW.width} height={VIEW.height} rx={24} fill="#cfe9b4" />
        <Rails track={TRACKS.outer} />
        {!yard.joined && <Rails track={TRACKS.inner} />}
        {[...cars].reverse().map((car) => (
          <Car key={car.key} car={car} />
        ))}
        <text
          x={VIEW.width / 2}
          y={TRACKS.outer.cy + 6}
          textAnchor="middle"
          className="tr-yard-label"
        >
          {yard.joined ? "🔗 합체 기차" : "🚆 기차역"}
        </text>
      </svg>
      <div className="tr-actions">
        {yard.joined ? (
          <button
            type="button"
            className="hj-big"
            onClick={() => setYard((y) => toggleRun(y, "trax"))}
          >
            {moving ? "⏸ 합체 기차 멈춤" : "▶ 합체 기차 출발"}
          </button>
        ) : (
          TRAINS.map((t) => (
            <button key={t.id} type="button" onClick={() => setYard((y) => toggleRun(y, t.id))}>
              {yard.running[t.id] ? `⏸ ${t.name} 멈춤` : `▶ ${t.name} 출발`}
            </button>
          ))
        )}
        <button
          type="button"
          className="tr-join"
          onClick={() => setYard((y) => (y.joined ? split(y) : join(y)))}
        >
          {yard.joined ? "✂️ 분리하기" : "🔗 합체하기"}
        </button>
      </div>
      <div className="tr-speed" role="group" aria-label="속도">
        {SPEEDS.map((s) => (
          <button
            key={s.level}
            type="button"
            aria-pressed={yard.speed === s.level}
            onClick={() => setYard((y) => setSpeed(y, s.level))}
          >
            {s.name}
          </button>
        ))}
      </div>
      <p className="tr-laps">
        {yard.joined
          ? `합체 기차 ${yard.joinedLaps}바퀴 · 모두 ${cars.length}칸`
          : `기관 트랙스 ${yard.laps.trax}바퀴 · KTX ${yard.laps.ktx}바퀴`}
      </p>
    </section>
  );
}
