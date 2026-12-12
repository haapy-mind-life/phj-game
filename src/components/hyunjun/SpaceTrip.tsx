import "./space-home.css";
import { useEffect, useRef, useState } from "react";
import type { FamilyAppearanceId } from "@/game/family/family-identity";
import type { Outfit } from "@/lib/world-model";
import {
  COMPANIONS,
  companionById,
  explore,
  flightSeconds,
  flyStep,
  goHome,
  launch,
  PLANETS,
  plantFlag,
  planetById,
  readSpaceSave,
  rocketById,
  ROCKETS,
  type PlanetId,
  type SpaceSave,
  type Trip,
} from "@/game/play/space-trip";
import { toward } from "@/game/play/hangul-keyboard";
import { PlayerAvatar } from "./PlayerAvatar";
import { AnimalBotArt, FlagArt, RocketArt } from "./SpaceArt";

const KEY = "hyunjun-space-v1";
function load(): SpaceSave {
  try {
    return readSpaceSave(JSON.parse(window.localStorage.getItem(KEY) ?? "null"));
  } catch {
    return readSpaceSave(null);
  }
}

export function SpaceTrip({ identity, outfit }: { identity: FamilyAppearanceId; outfit: Outfit }) {
  const [save, setSave] = useState<SpaceSave>(() => readSpaceSave(null));
  const [trip, setTrip] = useState<Trip>(() => goHome("moon"));
  const loaded = useRef(false);
  useEffect(() => {
    setSave(load());
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(save));
    } catch {
      // Saving can fail in private mode; the trip still plays.
    }
  }, [save]);
  useEffect(() => {
    if (trip.phase !== "flying") return;
    let raf = 0;
    let last = 0;
    const loop = (time: number) => {
      const dt = last ? (time - last) / 1000 : 0;
      last = time;
      setTrip((t) => flyStep(t, save.rocket, dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [trip.phase, save.rocket]);

  const rocket = rocketById(save.rocket);
  const bot = companionById(save.companion);
  const planet = planetById(trip.to);
  const choose = (to: PlanetId) =>
    setTrip({ ...goHome(to), message: `${planetById(to).name}에 갈까요? 발사 버튼을 눌러요!` });
  const act = (fn: typeof plantFlag) => {
    const next = fn(save, trip);
    setSave(next.save);
    setTrip(next.trip);
  };

  return (
    <section className="sp-card" aria-label="로켓 우주 여행">
      <div className="sp-flagmap" role="group" aria-label="깃발 꽂은 곳">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={trip.to === p.id}
            disabled={trip.phase === "flying"}
            onClick={() => choose(p.id)}
          >
            <span className="sp-planet-emoji" aria-hidden="true">
              {p.emoji}
            </span>
            <b>{p.name}</b>
            <small>{save.flags.includes(p.id) ? "🚩 깃발 있음" : "깃발 없음"}</small>
          </button>
        ))}
      </div>
      <p className="sp-count">
        깃발 {save.flags.length}/{PLANETS.length} · 탐사 발견 {save.finds.length}개
      </p>

      {trip.phase === "pick" && (
        <>
          <h3>로켓 고르기</h3>
          <div className="sp-pick" role="group" aria-label="로켓 고르기">
            {ROCKETS.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={save.rocket === r.id}
                onClick={() => setSave({ ...save, rocket: r.id })}
              >
                <RocketArt color={r.color} flame={r.flame} />
                <b>{r.name}</b>
                <small>
                  {planet.name}까지 {flightSeconds(trip.to, r.id)}초
                </small>
              </button>
            ))}
          </div>
          <h3>동물 탐사 로봇 고르기</h3>
          <div className="sp-pick" role="group" aria-label="동물 탐사 로봇 고르기">
            {COMPANIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={save.companion === c.id}
                onClick={() => setSave({ ...save, companion: c.id })}
              >
                <AnimalBotArt kind={c.id} size={56} />
                <b>{c.name}</b>
                <small>{c.skill}</small>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="hj-big sp-launch"
            onClick={() => setTrip(launch(trip.to, save.rocket))}
          >
            🚀 {toward(planet.name)} 발사!
          </button>
        </>
      )}

      {trip.phase === "flying" && (
        <div className="sp-flight" aria-label={`${toward(planet.name)} 날아가는 중`}>
          <span className="sp-stars" aria-hidden="true" />
          <span className="sp-target" aria-hidden="true">
            {planet.emoji}
          </span>
          <div className="sp-fly" style={{ left: `${5 + trip.progress * 70}%` }}>
            <RocketArt color={rocket.color} flame={rocket.flame} size={120} flying />
          </div>
          <div className="hj-progress sp-progress">
            <i style={{ width: `${trip.progress * 100}%` }} />
          </div>
        </div>
      )}

      {trip.phase === "landed" && (
        <>
          <div
            className={`sp-surface sp-surface-${planet.id}`}
            style={{ background: `linear-gradient(${planet.sky} 0 62%, ${planet.ground} 62%)` }}
            aria-label={`${planet.name} 땅 위`}
          >
            <span className="sp-sky-planet" aria-hidden="true">
              {planet.id === "earth" ? "☀️" : "🌍"}
            </span>
            {save.flags.includes(planet.id) && (
              <div className="sp-planted">
                <FlagArt size={44} />
              </div>
            )}
            <div className="sp-walker">
              <PlayerAvatar identity={identity} outfit={outfit} moving className="sp-player" />
              <div className="sp-follow">
                <AnimalBotArt kind={bot.id} size={72} />
              </div>
            </div>
            <div className="sp-parked">
              <RocketArt color={rocket.color} flame={rocket.flame} size={96} />
            </div>
          </div>
          <div className="sp-actions">
            <button type="button" className="hj-big" onClick={() => act(plantFlag)}>
              🚩 깃발 꽂기
            </button>
            <button type="button" className="hj-big" onClick={() => act(explore)}>
              🔍 {toward(bot.name)} 탐사
            </button>
            <button type="button" className="hj-big" onClick={() => setTrip(goHome(trip.to))}>
              🚀 다른 곳으로
            </button>
          </div>
        </>
      )}
      <p className="hj-message" role="status">
        {trip.message}
      </p>
    </section>
  );
}
