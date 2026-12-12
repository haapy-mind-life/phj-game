// 게임 속 친구와 한글로 이야기하기. The friend is a character inside the game: nothing is sent
// over the network, and replies come from simple word matching.
import { hasFinal } from "./hangul-keyboard.ts";

export type ChatFriend = { id: string; name: string; emoji: string; likes: string };
export const CHAT_FRIENDS: readonly ChatFriend[] = [
  { id: "doyun", name: "도윤", emoji: "🧒", likes: "로봇 합체" },
  { id: "seoa", name: "서아", emoji: "👧", likes: "동물 키우기" },
  { id: "robo", name: "로보 친구", emoji: "🤖", likes: "로켓 타고 우주 여행" },
];
export type ChatLine = { from: "me" | "friend"; text: string };

const RULES: readonly { words: readonly string[]; reply: (f: ChatFriend) => string }[] = [
  {
    words: ["안녕", "하이", "반가"],
    reply: (f) => `안녕! 나는 ${f.name}${hasFinal(f.name) ? "이야" : "야"}. 만나서 반가워!`,
  },
  {
    words: ["이름", "누구"],
    reply: (f) =>
      `내 이름은 ${f.name}! 나는 ${f.likes}${hasFinal(f.likes) ? "을" : "를"} 제일 좋아해.`,
  },
  {
    words: ["로봇", "합체", "트랙스", "엠블러스"],
    reply: () => "로봇 합체 진짜 멋지다! 대왕 로봇은 몇 대까지 합체했어?",
  },
  {
    words: ["로켓", "우주", "화성", "목성", "달", "깃발"],
    reply: () => "나도 로켓 타고 화성에 깃발 꽂고 싶어! 🚀🚩",
  },
  {
    words: ["동물", "강아지", "고양이", "토끼", "키우"],
    reply: () => "동물 친구 밥 줬어? 같이 놀아 주면 엄청 좋아해!",
  },
  {
    words: ["채집", "시계", "곤충", "꽃"],
    reply: () => "채집하기 버튼 누르면 채집통이 가득 차! 파란 시계면 더 많이 모여.",
  },
  { words: ["놀자", "놀래", "같이"], reply: () => "좋아! 같이 놀자! 뭐 하고 놀까? 달리기? 채집?" },
  { words: ["좋아", "최고", "재밌", "사랑"], reply: () => "나도 너 최고로 좋아! 😄" },
  { words: ["배고", "밥", "먹"], reply: () => "나도 배고파! 맛있는 거 먹고 또 놀자." },
  { words: ["잘자", "잘 자", "바이", "안녕히", "또 봐"], reply: () => "잘 가! 내일 또 놀자! 👋" },
];

export function friendReply(friend: ChatFriend, text: string): string {
  const said = text.replace(/\s+/g, " ").trim();
  if (!said) return "뭐라고 말할지 키보드로 적어 줘!";
  const rule = RULES.find((r) => r.words.some((w) => said.includes(w)));
  if (rule) return rule.reply(friend);
  if (said.endsWith("?")) return "음… 잘 모르겠어! 너는 어떻게 생각해?";
  return `"${said.slice(0, 20)}" 멋진 말이다! 더 이야기해 줘.`;
}
export function sendChat(lines: readonly ChatLine[], friend: ChatFriend, text: string): ChatLine[] {
  const said = text.trim();
  if (!said) return [...lines];
  const next: ChatLine[] = [
    ...lines,
    { from: "me", text: said },
    { from: "friend", text: friendReply(friend, said) },
  ];
  return next.slice(-30);
}
