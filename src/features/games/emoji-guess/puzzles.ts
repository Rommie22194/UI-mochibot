export type EmojiGuessErrorState =
<<<<<<< HEAD
  | "NONE"
  | "NO_NETWORK"
  | "QUOTA_EXCEEDED"
  | "INVALID_INPUT"
  | "EMPTY_PUZZLE_BANK"
  | "TIMEOUT";
=======
  'NONE' | 'NO_NETWORK' | 'QUOTA_EXCEEDED' | 'INVALID_INPUT' | 'EMPTY_PUZZLE_BANK' | 'TIMEOUT';
>>>>>>> de30d2a9227150fb37fea46a25142550f742a7f3

export interface EmojiPuzzle {
  id: string;
  emojis: string[];
  answer: string;
  aliases?: string[];
  hint: string;
  category: string;
}

<<<<<<< HEAD
export const EMOJI_GUESS_ERROR_STATES: readonly Exclude<EmojiGuessErrorState, "NONE">[] = [
  "NO_NETWORK",
  "QUOTA_EXCEEDED",
  "INVALID_INPUT",
  "EMPTY_PUZZLE_BANK",
  "TIMEOUT",
];

export const EMOJI_PUZZLES: EmojiPuzzle[] = [
  { id: "p-01", emojis: ["🌧️", "☔", "🍵"], answer: "ฝนตกจิบชา", aliases: ["จิบชาตอนฝนตก"], hint: "บรรยากาศวันหยุดอยู่บ้าน", category: "ชีวิตประจำวัน" },
  { id: "p-02", emojis: ["💻", "🌙", "☕"], answer: "ปั่นงานดึก", aliases: ["ทำงานดึก"], hint: "สายโค้ดน่าจะคุ้น", category: "การทำงาน" },
  { id: "p-03", emojis: ["🐱", "📦", "😴"], answer: "แมวหลับในกล่อง", aliases: ["แมวนอนกล่อง"], hint: "ของโปรดของทาสแมว", category: "สัตว์เลี้ยง" },
  { id: "p-04", emojis: ["🍜", "🔥", "🥵"], answer: "ก๋วยเตี๋ยวเผ็ด", aliases: ["บะหมี่เผ็ด"], hint: "เหงื่อแตกตั้งแต่คำแรก", category: "อาหาร" },
  { id: "p-05", emojis: ["✈️", "🏖️", "🕶️"], answer: "เที่ยวทะเล", aliases: ["ทริปทะเล"], hint: "พักผ่อนหน้าร้อน", category: "ท่องเที่ยว" },
  { id: "p-06", emojis: ["📚", "⏰", "😵"], answer: "อ่านหนังสือสอบ", aliases: ["ติวสอบ"], hint: "ใกล้เดดไลน์แล้ว", category: "การเรียน" },
  { id: "p-07", emojis: ["🎬", "🍿", "🛋️"], answer: "ดูหนังที่บ้าน", aliases: ["นั่งดูหนัง"], hint: "ไม่ต้องออกจากห้อง", category: "ความบันเทิง" },
  { id: "p-08", emojis: ["🏃", "💧", "🥵"], answer: "ออกกำลังกาย", aliases: ["วิ่งลดน้ำหนัก"], hint: "ได้เหงื่อและสดชื่น", category: "สุขภาพ" },
];

export function normalizeAnswer(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, " ");
=======
export const EMOJI_GUESS_ERROR_STATES: readonly Exclude<EmojiGuessErrorState, 'NONE'>[] = [
  'NO_NETWORK',
  'QUOTA_EXCEEDED',
  'INVALID_INPUT',
  'EMPTY_PUZZLE_BANK',
  'TIMEOUT',
];

export const EMOJI_PUZZLES: EmojiPuzzle[] = [
  {
    id: 'p-01',
    emojis: ['🌧️', '☔', '🍵'],
    answer: 'ฝนตกจิบชา',
    aliases: ['จิบชาตอนฝนตก'],
    hint: 'บรรยากาศวันหยุดอยู่บ้าน',
    category: 'ชีวิตประจำวัน',
  },
  {
    id: 'p-02',
    emojis: ['💻', '🌙', '☕'],
    answer: 'ปั่นงานดึก',
    aliases: ['ทำงานดึก'],
    hint: 'สายโค้ดน่าจะคุ้น',
    category: 'การทำงาน',
  },
  {
    id: 'p-03',
    emojis: ['🐱', '📦', '😴'],
    answer: 'แมวหลับในกล่อง',
    aliases: ['แมวนอนกล่อง'],
    hint: 'ของโปรดของทาสแมว',
    category: 'สัตว์เลี้ยง',
  },
  {
    id: 'p-04',
    emojis: ['🍜', '🔥', '🥵'],
    answer: 'ก๋วยเตี๋ยวเผ็ด',
    aliases: ['บะหมี่เผ็ด'],
    hint: 'เหงื่อแตกตั้งแต่คำแรก',
    category: 'อาหาร',
  },
  {
    id: 'p-05',
    emojis: ['✈️', '🏖️', '🕶️'],
    answer: 'เที่ยวทะเล',
    aliases: ['ทริปทะเล'],
    hint: 'พักผ่อนหน้าร้อน',
    category: 'ท่องเที่ยว',
  },
  {
    id: 'p-06',
    emojis: ['📚', '⏰', '😵'],
    answer: 'อ่านหนังสือสอบ',
    aliases: ['ติวสอบ'],
    hint: 'ใกล้เดดไลน์แล้ว',
    category: 'การเรียน',
  },
  {
    id: 'p-07',
    emojis: ['🎬', '🍿', '🛋️'],
    answer: 'ดูหนังที่บ้าน',
    aliases: ['นั่งดูหนัง'],
    hint: 'ไม่ต้องออกจากห้อง',
    category: 'ความบันเทิง',
  },
  {
    id: 'p-08',
    emojis: ['🏃', '💧', '🥵'],
    answer: 'ออกกำลังกาย',
    aliases: ['วิ่งลดน้ำหนัก'],
    hint: 'ได้เหงื่อและสดชื่น',
    category: 'สุขภาพ',
  },
];

export function normalizeAnswer(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ');
>>>>>>> de30d2a9227150fb37fea46a25142550f742a7f3
}

export function checkEmojiGuess(puzzle: EmojiPuzzle, guess: string): boolean {
  const normalized = normalizeAnswer(guess);
  if (!normalized) return false;

  const candidates = [puzzle.answer, ...(puzzle.aliases ?? [])].map(normalizeAnswer);
  return candidates.includes(normalized);
}
