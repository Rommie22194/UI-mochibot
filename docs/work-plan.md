# แผนแบ่งงาน · UI Prototype

เป้าหมายรอบนี้คือแอป Tauri ที่กดใช้งานได้เหมือน board ใน Penpot ทุกหน้า โดย **ยังไม่ต่อ AI จริง** คำตอบของ Mochi, การฟังเสียง และการทายของ Mochi ใช้ข้อมูลจำลอง (mock) ทั้งหมด

วิธีติดตั้งและส่งงานทีละขั้น ดูที่ [onboarding.md](onboarding.md)

หลักการที่ทำให้ merge ง่าย: **1 งาน = เจ้าของโฟลเดอร์ของตัวเอง** ไฟล์ที่ทุกคนต้องใช้ร่วมกันสร้างเสร็จใน T0 ก่อนทุกคนเริ่ม แล้วหลังจากนั้นไม่มีใครแก้ไฟล์ของคนอื่น

---

## ลำดับงาน

```text
T0 ฐานโปรเจกต์ (1 คน · merge ก่อน)
 └─► T1 … T8 ทำพร้อมกันได้ทั้งหมด · merge ลำดับไหนก็ได้
```

T1–T8 ไม่ต้องรอกัน เพราะคุยกันผ่าน "สัญญา" ที่ T0 กำหนดไว้แล้วเท่านั้น (ชื่อหน้าต่าง, ข้อมูลที่เก็บ, ชื่อ event) ระหว่างพัฒนาแต่ละคนใช้ค่าเริ่มต้นหรือปุ่มจำลองแทนข้อมูลจากงานอื่น

---

## งานแต่ละชิ้น

| งาน | ทำอะไร | Board | เป็นเจ้าของโฟลเดอร์ |
|---|---|---|---|
| **T0** ฐานโปรเจกต์ | โครง Tauri + Vite + TS, design tokens, component กลาง, ตัวละคร Mochi ทุกอารมณ์, สัญญากลาง, หน้าต่างเปล่าครบทุกหน้า, แผงจำลองสถานะ | 00 | ทุกไฟล์ที่ไม่อยู่ในตารางนี้ (ดูหัวข้อถัดไป) |
| **T1** ตัวละครบนจอ | หน้าต่างโปร่งใส always-on-top, ลากย้ายได้, แอนิเมชัน หยุดนิ่ง/เดินเล่น/ทักทาย/แจ้งเตือน, เมนูคลิกขวาเปิดหน้าต่างอื่น, ไอคอน tray | 01 | `src/windows/character/` · `src-tauri/src/windows/` · `src-tauri/src/tray/` |
| **T2** แชต + สั่งเปิดแอป | หน้าแชต สลับพิมพ์ ↔ พูด (จำลองการฟัง), Mochi ตอบจากชุดคำตอบที่เขียนไว้ + เปลี่ยนสีหน้าตามคำ, ส่งข้อความว่างไม่ได้, สถานะไม่มีเน็ต/ไม่พบไมค์, คำสั่ง "เปิด …" เปิดลิงก์จากรายชื่อแอป | 02 · 06 | `src/windows/chat/` · `src/features/chat/` · `src/features/voice/` · `src/features/command/` · `src-tauri/src/commands/` |
| **T3** ตั้งแจ้งเตือน & จับเวลา | แท็บแจ้งเตือน (Preset 6 แบบ, ตรวจหัวข้อว่าง/เวลาในอดีต/ไม่เลือกเวลา), แท็บจับเวลา Pomodoro (เวลาอ่าน/พัก/จำนวนรอบ, ตรวจค่า 0), ตัวนับเวลาเบื้องหลังที่ส่ง event | 03 | `src/windows/reminders/` · `src/features/reminders/` · `src/features/timer/` · `src-tauri/src/scheduler/` |
| **T4** Popup | Popup แจ้งเตือน (ปุ่ม "รับทราบ" ปุ่มเดียว, แบบปิดเสียง), Popup เวลา Pomodoro (กำลังอ่าน/ช่วงพัก/ครบทุกรอบ) โดยฟัง event จาก T3 | 04 · 05 | `src/windows/popup/` |
| **T5** ตั้งค่า | กรอบหน้าตั้งค่า + 5 หัวข้อ: เสียง, ตัวละคร, AI & API Key (จำลองการทดสอบ), ประหยัดโควตา, แอปที่สั่งเปิดได้ (เพิ่ม/ลบ, ตรวจ https://) บันทึกลง store | 07a–e | `src/windows/settings/` |
| **T6** หน้ารวมเกม + ตีตุ่น | หน้าเลือกเกม, เกมตีตุ่น 3×3 (+1 คะแนน, ตีตัวเดิมซ้ำได้ 1 คะแนน, นับถอยหลัง, หน้าหมดเวลา) | 08a | `src/windows/games/` · `src/features/games/whack-a-mole/` |
| **T7** เกมทายคำ Emoji | โหมด 1 ผู้เล่นทาย (โอกาส 3 ครั้ง, เฉลย), โหมด 2 Mochi ทาย (ตอบจากตารางจำลอง, ปุ่ม "ทายถูก!"/"ยังไม่ถูก"), สถานะผิดพลาดทั้ง 6 แบบ | 08b | `src/features/games/emoji-guess/` · `src/features/games/emoji-mochi-guess/` |
| **T8** หมากฮอส | กระดาน 8×8, แสดงช่องที่เดินได้, ห้ามเดินผิดกติกา, บอทเดินตอบแบบง่าย, ฮอส, ชนะ/แพ้ | 08c | `src/features/games/checkers/` |

ไฟล์ test, รูป และเสียงของแต่ละงานเก็บไว้ในโฟลเดอร์ของงานนั้น เช่น `tests/unit/timer/`, `src/windows/chat/assets/` ไม่ใช้โฟลเดอร์รวม

---

## แบ่งงาน 5 คน

ขนาดงานเป็นแต้มโดยประมาณ (เดา จากจำนวนหน้าจอและสถานะใน board ยังไม่ได้วัดจริง): T0 8 · T1 4 · T2 6 · T3 5 · T4 2 · T5 4 · T6 3 · T7 4 · T8 5

| คน | งาน | แต้ม | หน้าที่เพิ่ม |
|---|---|---|---|
| **คนที่ 1** | T0 ฐานโปรเจกต์ | 8 | เจ้าของไฟล์กลาง · รีวิว/merge PR `shared/*` ภายในวันนั้น · รวมแอปเตรียมพรีเซนต์ |
| **คนที่ 2** | T2 แชต + สั่งเปิดแอป · T6 หน้ารวมเกม + ตีตุ่น | 9 | |
| **คนที่ 3** | T3 แจ้งเตือน & จับเวลา · T4 Popup | 7 | |
| **คนที่ 4** | T1 ตัวละครบนจอ · T5 ตั้งค่า | 8 | |
| **คนที่ 5** | T7 เกมทายคำ Emoji · T8 หมากฮอส | 9 | |

ทำไมจับคู่แบบนี้:
- **คนที่ 3** ได้ทั้งฝั่งส่ง event (T3) และฝั่งรับ (T4) ไม่ต้องรอใครเรื่อง `reminder:due` / `timer:*`
- **คนที่ 4** ได้ทั้งหน้าตั้งค่าตัวละคร (T5) และตัวละครที่ใช้ค่านั้น (T1)
- **คนที่ 5** ได้เกมที่ไม่ต้องคุยกับงานไหนเลย ทำต่อเนื่องได้ทั้งสองเกม
- **คนที่ 1** แต้มต่ำกว่าคนอื่นเล็กน้อย เพราะต้องคอยรับ PR ไฟล์กลางตลอดโปรเจกต์ และเป็นคนรวมแอปตอนท้าย

### ไทม์ไลน์

| ช่วง | คนที่ 1 | คนที่ 2–5 |
|---|---|---|
| ช่วงที่ 1 | ทำ T0 แล้ว merge | เตรียมเฉพาะไฟล์ข้อมูลในโฟลเดอร์ตัวเอง ดูหัวข้อถัดไป |
| ช่วงที่ 2 | รีวิว PR `shared/*` · ทำ demo panel ให้ครบ | ทำงานแรกของตัวเอง (T2, T3, T1, T7) |
| ช่วงที่ 3 | รวมแอป · ไล่เช็กทุก board ตามเกณฑ์งานเสร็จ | ทำงานที่สอง (T6, T4, T5, T8) |

ลำดับงานแรกเลือกจากงานที่คนอื่นรอใช้ผลลัพธ์ (T3 ส่ง event, T1 เป็นทางเข้าทุกหน้าต่าง) และงานที่ใหญ่กว่า (T2, T7)

### ระหว่างรอ T0 ทำอะไรได้

สร้างได้เฉพาะไฟล์ข้อมูลในโฟลเดอร์ของตัวเองบน branch ของตัวเอง ห้ามสร้าง `index.html`, `main.ts` หรือ `index.ts` เพราะ T0 จะสร้างไฟล์ชื่อนี้ ถ้าสร้างซ้ำจะชนกัน

| คน | ไฟล์ที่เตรียมได้ |
|---|---|
| คนที่ 2 | `src/features/chat/replies.ts` ชุดคำตอบจำลองของ Mochi + คำที่ทำให้เปลี่ยนสีหน้า · `src/windows/chat/strings.ts` · `src/features/games/whack-a-mole/rules.ts` |
| คนที่ 3 | `src/features/reminders/presets.ts` 6 Preset + ข้อความ Popup · `src/features/reminders/validate.ts` · `src/features/timer/validate.ts` พร้อม unit test |
| คนที่ 4 | `src/windows/character/states.ts` ตารางสถานะ/แอนิเมชันของตัวละคร · `src/windows/settings/strings.ts` |
| คนที่ 5 | `src/features/games/emoji-guess/puzzles.ts` โจทย์ + Emoji · `src/features/games/emoji-mochi-guess/guesses.ts` ตาราง Emoji → คำทายของ Mochi · `src/features/games/checkers/rules.ts` กติกาเดินหมาก พร้อม unit test |

ไฟล์พวกนี้เป็นตรรกะล้วน ไม่ต้องพึ่งไฟล์กลาง เปิด PR ได้ทันทีหลัง T0 merge โดยไม่ชนกับใคร

### CODEOWNERS

```text
*                                   @คนที่1
/src/windows/chat/                  @คนที่2
/src/features/chat/                 @คนที่2
/src/features/voice/                @คนที่2
/src/features/command/              @คนที่2
/src-tauri/src/commands/            @คนที่2
/src/windows/games/                 @คนที่2
/src/features/games/whack-a-mole/   @คนที่2
/src/windows/reminders/             @คนที่3
/src/features/reminders/            @คนที่3
/src/features/timer/                @คนที่3
/src-tauri/src/scheduler/           @คนที่3
/src/windows/popup/                 @คนที่3
/src/windows/character/             @คนที่4
/src-tauri/src/windows/             @คนที่4
/src-tauri/src/tray/                @คนที่4
/src/windows/settings/              @คนที่4
/src/features/games/emoji-guess/        @คนที่5
/src/features/games/emoji-mochi-guess/  @คนที่5
/src/features/games/checkers/           @คนที่5
/tests/unit/<ชื่อโฟลเดอร์ฟีเจอร์>/   เจ้าของเดียวกับฟีเจอร์นั้น
```

ตอนสร้างไฟล์จริงใน T0 ให้แทน `@คนที่N` ด้วยชื่อผู้ใช้ GitHub ของแต่ละคน

---

## สิ่งที่ T0 ต้องส่งมอบ

ทุกอย่างในหัวข้อนี้คือไฟล์กลาง เมื่อ T0 merge แล้วถือว่า **ล็อก** ใครจำเป็นต้องแก้ ให้เปิด PR เล็กแยกเฉพาะเรื่องนั้น (ดูกติกาข้อ 3)

1. **โครงโปรเจกต์:** Tauri v2 + Vite + TypeScript, `package.json` และ lockfile ที่มีทุก dependency ที่คาดว่าจะใช้
2. **หน้าต่างเปล่าครบทุกหน้า:** `character`, `chat`, `reminders`, `popup`, `settings`, `games` แต่ละหน้ามี `index.html` + `main.ts` ที่แสดงคำว่า TODO ประกาศไว้ใน `vite.config.ts` และ `tauri.conf.json` แล้ว จึงไม่มีใครต้องแก้สองไฟล์นี้อีก
3. **โมดูล Rust เปล่า:** `commands/`, `scheduler/`, `windows/`, `tray/` แต่ละอันมี `mod.rs` พร้อมฟังก์ชัน `init()` ว่าง ๆ ที่ `lib.rs` เรียกไว้แล้ว เจ้าของงานแก้แค่ข้างใน `mod.rs` ของตัวเอง
4. **โมดูลเกมเปล่า:** แต่ละโฟลเดอร์เกมมี `index.ts` ที่ export ฟังก์ชัน mount ว่าง ๆ และหน้ารวมเกมรู้จักทั้ง 4 เกมแล้ว
5. **Design tokens:** `src/styles/tokens.css` สี ฟอนต์ ระยะ มุมโค้ง ตาม board 00
6. **Component กลาง** ใน `src/components/`: Button, Chip, Toggle, Field, Dropdown, Segmented, Bubble, WindowFrame, PopupCard
7. **ตัวละคร** ใน `src/character/`: Mochi ทุกอารมณ์ที่ใช้ใน board (idle, happy, sad, surprised, thinking, sleep, focus, alert, walk, listen, cheer) แปลงจาก `pet()` ใน `design/gen_boards.py`
8. **สัญญากลาง** ใน `src/services/`:

   | ไฟล์ | กำหนดอะไร |
   |---|---|
   | `contracts.ts` | type ของ Reminder, TimerConfig, AppEntry, Settings, ChatMessage, Mood และชื่อหน้าต่างทั้งหมด |
   | `store.ts` | อ่าน/เขียนข้อมูลแบบมี type + ค่าเริ่มต้น เช่น รายชื่อแอปตั้งต้น Netflix, YouTube |
   | `events.ts` | ชื่อ event และข้อมูลที่ส่ง: `reminder:due`, `timer:tick`, `timer:phase`, `timer:done`, `settings:changed` |
   | `windows.ts` | `openWindow(name)` / `closeWindow(name)` |
   | `system.ts` | `openUrl(url)`, `playSound(name)` |
   | `demo.ts` | สวิตช์จำลอง: ไม่มีอินเทอร์เน็ต, ไม่พบไมโครโฟน, ปิดเสียงเครื่อง, ยิง event แจ้งเตือน/จับเวลาทันที |

9. **แผงจำลองสถานะ (Demo panel):** กดคีย์ลัดแล้วเปิดสวิตช์จาก `demo.ts` ได้ ใช้ตอนพัฒนาและตอนพรีเซนต์ ทุกงานจึงแสดงสถานะผิดพลาดได้โดยไม่ต้องถอดสายเน็ตจริง
10. **ไฟล์กันชนกัน:** `.gitattributes` (`* text=auto eol=lf`), `.editorconfig`, ตั้งค่า Prettier + ESLint, `.github/CODEOWNERS` ตามตารางเจ้าของโฟลเดอร์, PR template

---

## การคุยกันระหว่างงาน

งานคุยกันผ่าน store และ event เท่านั้น ไม่ import โค้ดในโฟลเดอร์ของงานอื่น

| ผู้ส่ง | ผ่านอะไร | ผู้รับ | ระหว่างรอ ผู้รับใช้อะไรแทน |
|---|---|---|---|
| T3 จับเวลา/แจ้งเตือน | event `reminder:due`, `timer:*` | T4 Popup, T1 ท่าทางแจ้งเตือน | ปุ่มยิง event ใน demo panel |
| T5 แอปที่สั่งเปิดได้ | store `apps` | T2 คำสั่ง "เปิด …" | รายชื่อตั้งต้นใน `store.ts` |
| T5 ตัวละคร / เสียง | store `character`, `sound` + event `settings:changed` | T1, T4 | ค่าเริ่มต้นใน `store.ts` |
| T1 เมนูคลิกขวา | `openWindow(name)` | ทุกหน้าต่าง | เปิดหน้าต่างเปล่าของ T0 |

---

## กติกาทีม

1. **แก้เฉพาะโฟลเดอร์ของตัวเอง** CODEOWNERS จะขอรีวิวจากเจ้าของโดยอัตโนมัติถ้ามีใครแตะโฟลเดอร์คนอื่น
2. **ไม่แก้ไฟล์กลางใน PR งานของตัวเอง** รวมถึง `package.json`, lockfile, `vite.config.ts`, `tauri.conf.json`, `lib.rs`, `src/styles/`, `src/components/`, `src/character/`, `src/services/`
3. **ต้องแก้ไฟล์กลาง:** เปิด PR เล็กแยก ชื่อ `shared/<เรื่อง>` แก้เรื่องเดียว ให้เจ้าของ T0 รีวิวและ merge ภายในวันนั้น แล้วทุกคน rebase
4. **อยากได้ component เพิ่ม:** ทำไว้ในโฟลเดอร์ตัวเองก่อน ถ้าภายหลังมีคนที่สองอยากใช้ ค่อยย้ายเข้า `src/components/` ผ่าน PR แบบข้อ 3
5. **ข้อความที่แสดงผล** เก็บในไฟล์ `strings.ts` ของงานตัวเอง ใช้ข้อความตาม Acceptance Criteria ตรงตัว
6. **Branch** ชื่อ `feature/t<เลข>-<ชื่อ>` เช่น `feature/t3-timer` · rebase จาก `main` ก่อนเปิด PR · PR ละไม่เกินประมาณ 400 บรรทัด
7. **ไม่ format ไฟล์ของคนอื่น** และให้ Prettier จัดเฉพาะไฟล์ที่ตัวเองแก้

---

## เกณฑ์ว่างานเสร็จ

- ทุกสถานะใน board ของงานนั้นกดไปถึงได้ในแอปจริง รวมสถานะผิดพลาด (ใช้ demo panel)
- ข้อความตรงกับ Acceptance Criteria และ `docs/decisions/001-spec-alignment.md`
- ปุ่มไม่เล็กกว่า 40×40 px ตัวหนังสือไม่เล็กกว่า 16 px ในหน้าแชต
- PR แตะเฉพาะโฟลเดอร์ในตารางเจ้าของ และ build ผ่าน
