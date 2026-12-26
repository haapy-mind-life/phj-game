import { useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/game-state";
import "./aquarium.css";

export function Aquarium({
  onClose,
  onOpenFishing,
}: {
  onClose: () => void;
  onOpenFishing?: () => void;
}) {
  const { state } = useGame();
  const dialog = useRef<HTMLDivElement>(null);
  const [fed, setFed] = useState(false);
  const count = state.aquariumFish;
  useEffect(() => {
    dialog.current?.focus();
  }, []);
  const fish = Array.from({ length: Math.min(count, 20) }, (_, index) => index);
  return (
    <div className="adv-modal">
      <div
        className="adv-game aquarium-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="aquarium-title"
        tabIndex={-1}
        ref={dialog}
      >
        <header>
          <div>
            <small>호숫가에서 온 물고기 친구들</small>
            <h2 id="aquarium-title">대형 수조 🐠</h2>
          </div>
          <button onClick={onClose}>월드로 돌아가기</button>
        </header>
        <p>내가 낚은 물고기를 여기에서 돌봐요! 다른 곳에 갔다 와도 물고기는 그대로 있어요.</p>
        <div className="adv-game-hud">
          <b>물고기 {count.toLocaleString("ko-KR")}마리</b>
          {count > 20 && <span>대표 친구 20마리 보기</span>}
        </div>
        <div className="aquarium-tank" aria-label={`수조에 물고기 ${count}마리`}>
          <span className="aquarium-weed" aria-hidden="true">
            🌿 🪸 🌱
          </span>
          {fish.map((i) => (
            <span
              aria-hidden="true"
              className="aquarium-fish"
              key={i}
              style={{
                left: `${8 + (i % 5) * 19}%`,
                top: `${10 + Math.floor(i / 5) * 19 + (i % 2) * 6}%`,
              }}
            >
              {["🐟", "🐠", "🐡"][i % 3]}
            </span>
          ))}
          {count === 0 && <p>아직 물고기가 없어요. 호숫가에서 낚시해 봐!</p>}
        </div>
        <div className="aquarium-actions">
          <button className="adv-primary" disabled={count === 0} onClick={() => setFed(true)}>
            먹이 주기
          </button>
          {onOpenFishing && (
            <button className="adv-primary" onClick={onOpenFishing}>
              호숫가 낚시 가기
            </button>
          )}
        </div>
        <p role="status">
          {fed ? "물고기 친구들이 맛있게 먹었어! 고마워!" : "물고기를 더 잡으러 가도 좋아요."}
        </p>
      </div>
    </div>
  );
}
