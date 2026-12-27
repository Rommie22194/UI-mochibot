export const STRINGS = {
  title: 'หมากฮอส',
  backToGames: 'กลับหน้ารวมเกม',
  restart: 'เริ่มเกมใหม่',
  turnPlayer: 'ตาของคุณ (สีแดง)',
  turnBot: 'Mochi กำลังคิด...',
  statusCounts: (player: number, bot: number) => `หมากคุณ ${player} · Mochi ${bot}`,
  kingBadge: '👑',
  winTitle: 'คุณชนะแล้ว!',
  loseTitle: 'Mochi ชนะรอบนี้',
  drawTitle: 'เสมอกัน',
  invalidMove: 'เดินช่องนั้นไม่ได้ ลองเลือกช่องที่ไฮไลต์ไว้',
  mustCaptureHint: 'มีตาที่กินได้ ลองเลือกตัวที่กินได้ก่อนนะ',
} as const;
