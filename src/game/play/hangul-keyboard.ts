// 한글(가나다) on-screen keyboard: jamo keys are assembled into syllables as they are typed.
const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const JONG = " ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ";
const VOWEL_PAIRS: Record<string, string> = {
  ㅗㅏ: "ㅘ",
  ㅗㅐ: "ㅙ",
  ㅗㅣ: "ㅚ",
  ㅜㅓ: "ㅝ",
  ㅜㅔ: "ㅞ",
  ㅜㅣ: "ㅟ",
  ㅡㅣ: "ㅢ",
};
const FINAL_PAIRS: Record<string, string> = {
  ㄱㅅ: "ㄳ",
  ㄴㅈ: "ㄵ",
  ㄴㅎ: "ㄶ",
  ㄹㄱ: "ㄺ",
  ㄹㅁ: "ㄻ",
  ㄹㅂ: "ㄼ",
  ㄹㅅ: "ㄽ",
  ㄹㅌ: "ㄾ",
  ㄹㅍ: "ㄿ",
  ㄹㅎ: "ㅀ",
  ㅂㅅ: "ㅄ",
};
const SPLIT_FINAL = Object.fromEntries(Object.entries(FINAL_PAIRS).map(([k, v]) => [v, k]));

export const KEY_ROWS: readonly (readonly string[])[] = [
  ["ㅂ", "ㅈ", "ㄷ", "ㄱ", "ㅅ", "ㅛ", "ㅕ", "ㅑ", "ㅐ", "ㅔ"],
  ["ㅁ", "ㄴ", "ㅇ", "ㄹ", "ㅎ", "ㅗ", "ㅓ", "ㅏ", "ㅣ"],
  ["ㅋ", "ㅌ", "ㅊ", "ㅍ", "ㅠ", "ㅜ", "ㅡ"],
];
export const SHIFT: Record<string, string> = {
  ㅂ: "ㅃ",
  ㅈ: "ㅉ",
  ㄷ: "ㄸ",
  ㄱ: "ㄲ",
  ㅅ: "ㅆ",
  ㅐ: "ㅒ",
  ㅔ: "ㅖ",
};

const isVowel = (j: string) => JUNG.includes(j);
const isConsonant = (j: string) => CHO.includes(j) || (JONG.includes(j) && j !== " ");
const syllable = (cho: string, jung: string, jong = " ") =>
  String.fromCharCode(
    0xac00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong),
  );
function parts(ch: string): [string, string, string] | null {
  const code = ch.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return null;
  return [
    CHO.charAt(Math.floor(code / 588)),
    JUNG.charAt(Math.floor((code % 588) / 28)),
    JONG.charAt(code % 28),
  ];
}

// Add one jamo (or any other character) to the end of the text, joining it with the last syllable.
export function typeJamo(text: string, key: string): string {
  const last = text.slice(-1);
  const head = text.slice(0, -1);
  const p = last ? parts(last) : null;
  if (isVowel(key)) {
    if (p && p[2] === " ") {
      const pair = VOWEL_PAIRS[p[1] + key];
      return pair ? head + syllable(p[0], pair) : text + key;
    }
    if (p) {
      // Move the final consonant over: 각 + ㅏ → 가가, 닭 + ㅏ → 달가
      const split = SPLIT_FINAL[p[2]];
      if (split)
        return head + syllable(p[0], p[1], split.charAt(0)) + syllable(split.charAt(1), key);
      if (CHO.includes(p[2])) return head + syllable(p[0], p[1]) + syllable(p[2], key);
      return text + key;
    }
    if (last && CHO.includes(last)) return head + syllable(last, key);
    if (last && VOWEL_PAIRS[last + key]) return head + VOWEL_PAIRS[last + key];
    return text + key;
  }
  if (isConsonant(key)) {
    if (p && p[2] === " " && JONG.includes(key)) return head + syllable(p[0], p[1], key);
    if (p && p[2] !== " " && FINAL_PAIRS[p[2] + key])
      return head + syllable(p[0], p[1], FINAL_PAIRS[p[2] + key]);
    return text + key;
  }
  return text + key;
}
// Backspace removes the last jamo, not the whole syllable: 강 → 가 → ㄱ.
export function eraseJamo(text: string): string {
  const last = text.slice(-1);
  const head = text.slice(0, -1);
  const p = last ? parts(last) : null;
  if (!p) return head;
  if (p[2] !== " ") {
    const split = SPLIT_FINAL[p[2]];
    return head + syllable(p[0], p[1], split ? split.charAt(0) : " ");
  }
  const pair = Object.entries(VOWEL_PAIRS).find(([, v]) => v === p[1]);
  return pair ? head + syllable(p[0], pair[0].charAt(0)) : head + p[0];
}
// True when the word ends with a final consonant (받침), for picking 이/가, 을/를, 은/는.
export function hasFinal(word: string): boolean {
  const p = parts(word.trim().slice(-1));
  return p ? p[2] !== " " : false;
}
// 로/으로: a word ending in ㄹ or a vowel takes 로, any other final consonant takes 으로.
export function toward(word: string): string {
  const p = parts(word.trim().slice(-1));
  return word + (p && p[2] !== " " && p[2] !== "ㄹ" ? "으로" : "로");
}
export const josa = (word: string, withFinal: string, without: string) =>
  word + (hasFinal(word) ? withFinal : without);
