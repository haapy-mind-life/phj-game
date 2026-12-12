import { useState } from "react";
import { eraseJamo, KEY_ROWS, SHIFT, typeJamo } from "@/game/play/hangul-keyboard";

// 화면 한글 자판: tap ㄱ ㅏ and it becomes 가. Shift gives ㄲ ㄸ ㅃ ㅆ ㅉ ㅒ ㅖ.
export function HangulKeyboard({
  value,
  onChange,
  onEnter,
}: {
  value: string;
  onChange: (text: string) => void;
  onEnter: () => void;
}) {
  const [shift, setShift] = useState(false);
  const press = (key: string) => {
    onChange(typeJamo(value, shift ? (SHIFT[key] ?? key) : key));
    setShift(false);
  };
  return (
    <div className="hp-keyboard" role="group" aria-label="한글 자판">
      {KEY_ROWS.map((row, i) => (
        <div key={i} className="hp-key-row">
          {row.map((key) => (
            <button key={key} type="button" onClick={() => press(key)}>
              {shift ? (SHIFT[key] ?? key) : key}
            </button>
          ))}
        </div>
      ))}
      <div className="hp-key-row">
        <button
          type="button"
          aria-pressed={shift}
          className="hp-key-wide"
          onClick={() => setShift(!shift)}
        >
          ⇧ 쌍자음
        </button>
        <button type="button" className="hp-key-space" onClick={() => onChange(`${value} `)}>
          띄어쓰기
        </button>
        <button type="button" onClick={() => onChange(`${value}?`)}>
          ?
        </button>
        <button type="button" onClick={() => onChange(`${value}!`)}>
          !
        </button>
        <button
          type="button"
          className="hp-key-wide"
          onClick={() => onChange(eraseJamo(value))}
          aria-label="지우기"
        >
          ⌫ 지우기
        </button>
        <button type="button" className="hp-key-wide hp-key-send" onClick={onEnter}>
          보내기
        </button>
      </div>
    </div>
  );
}
