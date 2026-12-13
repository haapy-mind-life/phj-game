import "./space-home.css";
import { useEffect, useRef, useState } from "react";
import {
  BIN_SIZE,
  BINS,
  binTotal,
  buyWithPretendCard,
  canBuy,
  CLOCKS,
  clockById,
  feedPet,
  gather,
  owned,
  PET_MAX,
  petInfo,
  playPet,
  readHomeSave,
  SELL_PRICE,
  sellAll,
  SHOP,
  type BinId,
  type HomeSave,
  type Result,
  type ShopItemId,
} from "@/game/play/home-play";
import { CHAT_FRIENDS, sendChat, type ChatFriend, type ChatLine } from "@/game/play/friend-chat";
import { HangulKeyboard } from "./HangulKeyboard";

const KEY = "hyunjun-home-play-v1";
type Tab = "gather" | "shop" | "pets" | "chat";
const TABS: [Tab, string][] = [
  ["gather", "🧺 채집"],
  ["shop", "🏪 가게"],
  ["pets", "🐾 동물 키우기"],
  ["chat", "💬 친구랑 이야기"],
];
const won = (n: number) => n.toLocaleString("ko-KR");

function ClockFace({ color, ready }: { color: string; ready: number }) {
  const angle = ready * 360;
  return (
    <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
      <circle cx="40" cy="40" r="34" fill="#fff" stroke={color} strokeWidth="9" />
      <path
        d={`M40 40 L40 12`}
        stroke="#333"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${angle} 40 40)`}
      />
      <circle cx="40" cy="40" r="4" fill="#333" />
    </svg>
  );
}

export function HomePlay() {
  const [save, setSave] = useState<HomeSave>(() => readHomeSave(null));
  const [tab, setTab] = useState<Tab>("gather");
  const [bin, setBin] = useState<BinId>("bug");
  const [msg, setMsg] = useState("채집통을 고르고 채집하기 버튼을 눌러요!");
  const [readyAt, setReadyAt] = useState(0);
  const [now, setNow] = useState(0);
  const [beep, setBeep] = useState<ShopItemId | null>(null);
  const [friend, setFriend] = useState<ChatFriend>(CHAT_FRIENDS[0]!);
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [text, setText] = useState("");
  const loaded = useRef(false);
  useEffect(() => {
    try {
      setSave(readHomeSave(JSON.parse(window.localStorage.getItem(KEY) ?? "null")));
    } catch {
      // A broken save starts fresh.
    }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(save));
    } catch {
      // Saving can fail in private mode; play goes on.
    }
  }, [save]);
  useEffect(() => {
    if (now >= readyAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [now, readyAt]);

  const clock = clockById(save.clock);
  const readyShare = readyAt > now ? 1 - (readyAt - now) / clock.readyMs : 1;
  const apply = (r: Result) => {
    setSave(r.save);
    setMsg(r.message);
    return r.ok;
  };
  const doGather = () => {
    const t = Date.now();
    if (t < readyAt) return;
    if (apply(gather(save, bin))) {
      setReadyAt(t + clock.readyMs);
      setNow(t);
    }
  };
  // 가짜 카드를 리더기에 대면 "띡!" 하고 채집 코인으로 사요.
  const pay = (id: ShopItemId) => {
    if (!apply(buyWithPretendCard(save, id))) return;
    setBeep(id);
    window.setTimeout(() => setBeep(null), 900);
  };
  const say = () => {
    setLines(sendChat(lines, friend, text));
    setText("");
  };

  return (
    <section className="hp-card" aria-label="우리 집 놀이">
      <h2>우리 집 놀이</h2>
      <div className="hp-tabs" role="group" aria-label="집 놀이 고르기">
        {TABS.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
            {name}
          </button>
        ))}
      </div>
      <p className="hp-wallet">
        🪙 채집 코인 <b>{won(save.coins)}</b>
      </p>

      {tab === "gather" && (
        <>
          <div className="hp-bins" role="group" aria-label="채집통">
            {save.bins.map((id) => {
              const b = BINS.find((x) => x.id === id)!;
              const have = save.filled[id] ?? 0;
              return (
                <button key={id} type="button" aria-pressed={bin === id} onClick={() => setBin(id)}>
                  <span aria-hidden="true">{b.emoji}</span>
                  <b>{b.name}</b>
                  <i className="hp-fill">
                    <em style={{ width: `${(have / BIN_SIZE) * 100}%` }} />
                  </i>
                  <small>
                    {have}/{BIN_SIZE}
                  </small>
                </button>
              );
            })}
          </div>
          <div className="hp-gather">
            <div className="hp-clock" style={{ color: clock.color }}>
              <ClockFace color={clock.color} ready={readyShare} />
              <small>
                {clock.name} · 한 번에 {clock.gather}개
              </small>
            </div>
            <button type="button" className="hj-big" disabled={readyShare < 1} onClick={doGather}>
              {readyShare < 1 ? "시계가 도는 중…" : "🧺 채집하기"}
            </button>
          </div>
        </>
      )}

      {tab === "shop" && (
        <>
          <div className={`hp-paycard${beep ? " hp-beep" : ""}`} aria-hidden="true">
            <span className="hp-reader">{beep ? "띡!" : "카드 리더기"}</span>
            <span className="hp-pretend">💳 현준이 가짜 카드</span>
          </div>
          <p className="hp-note">가짜 카드는 게임 속 채집 코인으로만 사요. 진짜 돈은 안 써요.</p>
          <button type="button" className="hj-big" onClick={() => apply(sellAll(save))}>
            채집한 것 다 팔기 ({binTotal(save)}개 × {won(SELL_PRICE)} 코인)
          </button>
          <div className="hp-shop">
            {SHOP.map((item) => {
              const why = canBuy(save, item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!!why}
                  onClick={() => pay(item.id)}
                  className={beep === item.id ? "hp-bought" : ""}
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <b>{item.name}</b>
                  <small>
                    {owned(save, item.id) ? "가지고 있어요" : `${won(item.price)} 코인`}
                  </small>
                  {why && !owned(save, item.id) && <em>{why}</em>}
                  {!why && <em>💳 가짜 카드로 띡!</em>}
                </button>
              );
            })}
          </div>
          <p className="hp-clocks">
            시계 단계:{" "}
            {CLOCKS.map((c) => (c.id === save.clock ? `[${c.name}]` : c.name)).join(" → ")}
          </p>
        </>
      )}

      {tab === "pets" && (
        <>
          <p className="hp-note">🦴 동물 밥 {save.food}개</p>
          <div className="hp-pets">
            {save.pets.map((p) => {
              const info = petInfo(p.kind);
              return (
                <div key={p.kind} className="hp-pet">
                  <span
                    className="hp-pet-face"
                    style={{ fontSize: `${36 + p.level * 8}px` }}
                    aria-hidden="true"
                  >
                    {info.emoji}
                  </span>
                  <b>
                    {info.name} · {p.level}단계
                  </b>
                  <small>
                    배부름 {"🍖".repeat(p.full)}
                    {"·".repeat(PET_MAX - p.full)}
                  </small>
                  <small>
                    기분 {"💛".repeat(p.happy)}
                    {"·".repeat(PET_MAX - p.happy)}
                  </small>
                  <div>
                    <button type="button" onClick={() => apply(feedPet(save, p.kind))}>
                      밥 주기
                    </button>
                    <button type="button" onClick={() => apply(playPet(save, p.kind))}>
                      같이 놀기
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === "chat" && (
        <>
          <div className="hp-friends" role="group" aria-label="이야기할 친구">
            {CHAT_FRIENDS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={friend.id === f.id}
                onClick={() => {
                  setFriend(f);
                  setLines([]);
                }}
              >
                {f.emoji} {f.name}
              </button>
            ))}
          </div>
          <p className="hp-note">게임 속 친구랑 이야기해요. 다른 사람에게는 보내지지 않아요.</p>
          <div className="hp-chat" aria-live="polite">
            {lines.length === 0 && (
              <p className="hp-line friend">{friend.emoji} 안녕! 키보드로 말을 걸어 줘.</p>
            )}
            {lines.map((l, i) => (
              <p key={i} className={`hp-line ${l.from}`}>
                {l.from === "friend" ? `${friend.emoji} ` : ""}
                {l.text}
              </p>
            ))}
          </div>
          <form
            className="hp-input"
            onSubmit={(e) => {
              e.preventDefault();
              say();
            }}
          >
            <input
              value={text}
              maxLength={60}
              onChange={(e) => setText(e.target.value)}
              aria-label="친구에게 할 말"
              placeholder="여기에 말이 써져요"
            />
          </form>
          <HangulKeyboard value={text} onChange={(t) => setText(t.slice(0, 60))} onEnter={say} />
        </>
      )}
      <p className="hj-message" role="status">
        {msg}
      </p>
    </section>
  );
}
