import type { EmojiGuessErrorState } from './puzzles';

export const STRINGS = {
  title: 'ทายคำจาก Emoji',
  backToGames: 'กลับหน้ารวมเกม',
  attemptsLeft: (left: number, max: number) => `โอกาสเหลือ ${left}/${max} ครั้ง`,
  hintLabel: (hint: string) => `คำใบ้: ${hint}`,
  inputPlaceholder: 'พิมพ์คำตอบของคุณ...',
  submit: 'ส่งคำตอบ',
  nextPuzzle: 'ข้อถัดไป',
  playAgain: 'เล่นใหม่อีกครั้ง',
  correctTitle: 'เก่งมาก! ทายถูกแล้ว',
  wrongTryAgain: 'ยังไม่ถูกนะ ลองใหม่อีกครั้ง!',
  outOfAttemptsTitle: 'โอกาสหมดแล้ว มาดูเฉลยกัน',
  answerLabel: (answer: string) => `เฉลย: ${answer}`,
  demoPanelTitle: 'จำลองสถานะผิดพลาด (Demo)',
  clearError: 'ปกติ (NONE)',
  errors: {
    NONE: '',
    NO_NETWORK: 'ไม่มีการเชื่อมต่ออินเทอร์เน็ต กรุณาตรวจสอบเครือข่ายแล้วลองใหม่',
    QUOTA_EXCEEDED: 'โควตาการใช้งานเต็มแล้ว กรุณารอสักครู่แล้วลองใหม่',
    INVALID_INPUT: 'กรุณาพิมพ์คำตอบก่อนกดส่ง',
    EMPTY_PUZZLE_BANK: 'ไม่พบโจทย์ในระบบในขณะนี้',
    TIMEOUT: 'การตอบสนองใช้เวลานานเกินกำหนด กรุณาลองอีกครั้ง',
  } satisfies Record<EmojiGuessErrorState, string>,
} as const;
