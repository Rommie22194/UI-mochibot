
export type MochiMood = 'thinking' | 'happy' | 'surprised' | 'sad';


export interface MochiGuessEntry {
  key: string;
  emojis: string[];
  guess: string;
  mood: MochiMood;
}

export const MOCHI_GUESS_TABLE: MochiGuessEntry[] = [
  { key: '🍜+🌙', emojis: ['🍜', '🌙'], guess: 'บะหมี่รอบดึก', mood: 'happy' },
  { key: '🎮+🔥', emojis: ['🎮', '🔥'], guess: 'หัวร้อนเพราะเกม', mood: 'surprised' },
  { key: '📚+💤', emojis: ['📚', '💤'], guess: 'อ่านหนังสือจนหลับ', mood: 'thinking' },
  { key: '☕+💻', emojis: ['☕', '💻'], guess: 'โค้ดยาวจนเช้า', mood: 'thinking' },
  { key: '🌧️+🏠', emojis: ['🌧️', '🏠'], guess: 'รถติดกลับบ้านไม่ได้', mood: 'sad' },
  { key: '🧋+🎉', emojis: ['🧋', '🎉'], guess: 'ฉลองชานมไข่มุก', mood: 'happy' },
];

function buildEmojiKey(emojis: string[]): string {
  return [...emojis]
    .map((item) => item.trim())
    .filter(Boolean)
    .sort()
    .join('+');
}


export function findMochiGuess(emojis: string[]): MochiGuessEntry {
  const normalizedKey = buildEmojiKey(emojis);
  const matched = MOCHI_GUESS_TABLE.find(
    (entry) => buildEmojiKey(entry.emojis) === normalizedKey
  );

  return (
    matched ?? {
      key: normalizedKey || "EMPTY",
      emojis,
      guess: "อืม... เหมือนจะเป็นเรื่องสนุกนะ แต่ขอลองทายใหม่อีกที!",
      mood: "thinking",
    }
  );
}
