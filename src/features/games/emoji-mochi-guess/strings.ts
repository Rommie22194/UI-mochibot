import type { MochiMood } from './guesses';

export const STRINGS = {
  title: 'ใบ้ Emoji ให้ Mochi ทาย',
  backToGames: 'กลับหน้ารวมเกม',
  prompt: 'เลือกชุด Emoji (หรือกดชุดตัวอย่าง) แล้วให้ Mochi ลองทาย',
  guessButton: 'ให้ Mochi ทาย',
  correctButton: 'ทายถูก!',
  wrongButton: 'ยังไม่ถูก',
  nextRound: 'รอบถัดไป',
  scoreLabel: (score: number, rounds: number) => `คะแนน ${score} · รอบที่ ${rounds}`,
  mochiGuessLabel: (guess: string) => `Mochi ทายว่า: "${guess}"`,
  feedbackCorrect: 'เย้! Mochi ดีใจที่ทายถูก',
  feedbackWrong: 'อ้าว ยังไม่ถูก เดี๋ยวรอบหน้าแก้ตัวใหม่!',
  emptySelection: 'เลือก Emoji อย่างน้อย 1 ตัวก่อนนะ',
  moodLabels: {
    thinking: 'กำลังคิด...',
    happy: 'ยิ้มแฉ่ง',
    surprised: 'ตกใจตาวาว',
    sad: 'หงอยนิดหน่อย',
  } satisfies Record<MochiMood, string>,
} as const;
