# MochiBot 🍡

**Desktop Pet + AI Assistant บน Windows** — เพื่อนคู่หน้าจอที่ช่วยคลายเหงาและแบ่งเบาภาระงาน คุยได้ แสดงสีหน้าท่าทางได้ คอยแจ้งเตือน จับเวลา สั่งเปิดแอป/เว็บ และชวนเล่นมินิเกม

> **สถานะ:** มีฐานโปรเจกต์ (T0) แล้ว ทุกหน้าต่างยังเป็นหน้า TODO รอแต่ละงานตาม [แผนแบ่งงาน](docs/work-plan.md)

## เอกสารโปรเจกต์

| เอกสาร | เนื้อหา |
|---|---|
| [SE_UserStories](https://docs.google.com/document/d/1plhlzZAKj6Zex8Mr9FaW9SY98sN3jXzNuKEFhY0lH6M/edit?tab=t.0) | ภาพรวม ปัญหา กลุ่มผู้ใช้ Persona ขอบเขต (5.1–5.4) และ User Stories |
| [Backlog](https://docs.google.com/document/d/1RhW2_cG0OiwftSxXBV2aZrWVmKeRLYFyMNuaZuhWY5U/edit?tab=t.0) | Product Backlog, MoSCoW, Acceptance Criteria, NFR และ Product Goal |
| [docs/decisions/001-spec-alignment.md](docs/decisions/001-spec-alignment.md) | จุดที่ปรับเอกสารกับดีไซน์ให้ตรงกัน |
| [docs/onboarding.md](docs/onboarding.md) | เริ่มต้นใช้งานสำหรับสมาชิกทีม: ติดตั้ง รัน แตก branch ส่ง PR |
| [docs/work-plan.md](docs/work-plan.md) | แบ่งงานทำ UI Prototype (ยังไม่ต่อ AI) แบบเจ้าของโฟลเดอร์ใครโฟลเดอร์มัน |

---

## ภาพรวม

| | |
|---|---|
| **ปัญหา** | คนที่ใช้คอมพิวเตอร์อยู่คนเดียวรู้สึกเหงา อยากมีใครอยู่เคียงข้าง |
| **เป้าหมาย** | ผู้ใช้ไม่เบื่อตอนอยู่คนเดียว และมีผู้ช่วยแบ่งเบางาน |
| **ผู้ใช้** | บุคคลทั่วไปอายุ 12–58 ปี (นักเรียน, นักศึกษา, พนักงาน WFH, วัยใกล้เกษียณ, ฟรีแลนซ์) |
| **จุดต่างจาก ChatGPT / Gemini / Claude** | เป็นตัวละครที่อยู่บนหน้าจอตลอดเวลา โต้ตอบอย่างมีชีวิตชีวาเหมือนเพื่อนหรือสัตว์เลี้ยง |
| **Product Goal (1 ปี)** | เพื่อนคู่ใจบนหน้าจอที่จัดการเวลา คุยคลายเหงา เปิดแอป/เว็บ และทำกิจกรรมผ่อนคลายได้ครบในที่เดียว |

---

## ขอบเขต (Scope)

**ทำในเทอมนี้ (5.1)**
- ตัวละคร Desktop Pet อยู่เหนือ/ข้างหน้าต่างแอป พร้อมแอนิเมชัน หยุดนิ่ง · เดินเล่น · ทักทาย · กำลังคิด · แจ้งเตือน
- คุยกับ AI (AI API) พร้อมอารมณ์/ท่าทางตามบริบท
- ตั้งค่าพื้นฐาน: เสียงเอฟเฟกต์/แจ้งเตือน, ตำแหน่ง/ขนาดตัวละคร, API Key, โหมดประหยัดโควตา

**ไม่ทำ (5.2)**
- ระบบบัญชีผู้ใช้ ฐานข้อมูลคลาวด์ ฟีเจอร์โซเชียล
- การจับภาพหน้าจอเพื่อวิเคราะห์

**แพลตฟอร์ม (5.3):** Windows · Local Desktop App · ใช้อินเทอร์เน็ตเฉพาะตอนเรียก AI API

**ข้อจำกัด (5.4):** 1 เทอม → เน้น MVP · ใช้เครื่องมือฟรี/โอเพนซอร์ส · AI แบบ Free Tier (มี Rate Limit) → ต้องรองรับโควตาเต็ม/เน็ตหลุดโดยแอปไม่ค้าง

---

## Product Backlog (สรุป)

| ID | ฟีเจอร์ | MoSCoW | MVP |
|---|---|---|---|
| US-02 | แจ้งเตือนพักสายตา / ทำการบ้าน | Must | ✅ |
| US-03 | สั่งเปิดเว็บ/แอปด้วยการพิมพ์หรือพูด (รายชื่อตั้งต้น + ผู้ใช้เพิ่มเอง) | Must | ✅ |
| US-05 | แจ้งเตือนพักเบรก / เลิกงาน | Must | ✅ |
| US-07 | แชตกับ MochiBot ด้วยการพิมพ์หรือพูด พร้อมสีหน้าท่าทาง | Must | ✅ |
| US-11 | จับเวลาอ่านหนังสือ (Pomodoro 45/10 กำหนดจำนวนรอบได้) | Must | ✅ |
| US-01a–d | มินิเกม: ตีตุ่น · ทายคำจาก Emoji · ให้ Mochi ทาย Emoji · หมากฮอส | Should | |
| US-08 | มินิเกมฝึกสมอง (ใช้เกม US-01a/b) + แจ้งเตือนดื่มน้ำ/ทานยา | Should | |
| US-12 | คุยช่วงพักเบรก + เปิดเว็บดูอนิเมะ | Should | |
| US-04 | นั่งดูหนังด้วยกันข้างหน้าต่าง + แชตเม้าท์ | Could | |
| US-09 | จัดระเบียบไฟล์ตามนามสกุล + เปิดโปรแกรม | Could | |
| US-06, US-10 | โหมด Karaoke | Won't | |

> US-02 / US-05 / US-08 ใช้ **ระบบแจ้งเตือนเดียวกัน** แยกเป็น Preset (พักสายตา, ทำการบ้าน, พักเบรก, เลิกงาน, ดื่มน้ำ, ทานยา) Popup มีปุ่ม "รับทราบ" ปุ่มเดียว
>
> ส่วนที่ต่างจากเอกสาร final ดูที่ [docs/decisions/001-spec-alignment.md](docs/decisions/001-spec-alignment.md)

---

## เทคโนโลยีที่เลือก

| ส่วน | เทคโนโลยี | เหตุผล |
|---|---|---|
| Desktop shell | **Tauri v2** (Rust) | ไฟล์เล็ก กิน RAM/CPU ต่ำ (ตรง NFR "กินทรัพยากรต่ำขณะรอเบื้องหลัง") · หน้าต่างโปร่งใส + always-on-top ได้ |
| Frontend | **TypeScript + Vite** (+ เฟรมเวิร์ก UI ที่ทีมถนัด) | แปลงดีไซน์ Penpot เป็น HTML/CSS ได้ตรง ๆ · เอกสาร/ชุมชนเยอะ |
| AI | Free Tier AI API ผ่าน service layer | ตาม 5.4 · มีโหมดประหยัดโควตา |
| เสียงพูด → ข้อความ | Speech-to-Text | โหมด "พูด" ในหน้าแชต |
| เก็บข้อมูล | ไฟล์ในเครื่อง (Tauri store) | ไม่ใช้คลาวด์ ตาม 5.2 |

---

## โครงสร้างโฟลเดอร์

```text
UI-mochibot/
├── README.md
├── docs/                          # เอกสาร (ไม่ใช่โค้ด)
│   ├── requirements/              # User Stories, Product Backlog, Acceptance Criteria, NFR
│   ├── design/                    # ลิงก์ Penpot + ภาพ export แต่ละ board + style guide
│   ├── architecture.md            # การทำงาน / การสื่อสาร Frontend ↔ Rust
│   └── decisions/                 # บันทึกการตัดสินใจทางเทคนิค (ADR)
│
├── src/                           # Frontend (TypeScript)
│   ├── windows/                   # 1 โฟลเดอร์ = 1 หน้าต่าง
│   │   ├── character/             # ตัวละครบนจอ + เมนูคลิกขวา
│   │   ├── chat/                  # แชต พิมพ์/พูด + สั่งเปิดแอปผ่านแชต
│   │   ├── reminders/             # ตั้งแจ้งเตือน & จับเวลา (2 แท็บ)
│   │   ├── popup/                 # Popup แจ้งเตือน + Popup แสดงเวลา
│   │   ├── settings/              # ตั้งค่า: เสียง · ตัวละคร · AI & API Key · ประหยัดโควตา · แอปที่สั่งเปิดได้
│   │   └── games/                 # หน้ารวมมินิเกม
│   │
│   ├── features/                  # ตรรกะแต่ละฟีเจอร์ (แยกจากหน้าตา)
│   │   ├── chat/                  # US-07  คุยกับ AI, สถานะออฟไลน์, ตอบภายใน 3 วิ
│   │   ├── voice/                 # Speech-to-Text, สลับพิมพ์ ↔ พูด
│   │   ├── command/               # US-03  แปลง "เปิด ..." → เปิดแอป/URL (HTTPS)
│   │   ├── reminders/             # US-02/05/08  Preset + ตรวจหัวข้อว่าง/เวลาในอดีต
│   │   ├── timer/                 # US-11  Pomodoro, สลับช่วงพักอัตโนมัติ
│   │   ├── games/                 # US-01
│   │   │   ├── whack-a-mole/      #   01a ตีตุ่น
│   │   │   ├── emoji-guess/       #   01b ผู้เล่นทายคำจาก Emoji ที่ Mochi ใบ้
│   │   │   ├── emoji-mochi-guess/ #   01c ผู้เล่นใบ้ Emoji ให้ Mochi (AI) ทาย
│   │   │   └── checkers/          #   01d หมากฮอสกับบอท
│   │   ├── watch-along/           # US-04/12 (Could/Should) นั่งดูหนัง/อนิเมะข้างหน้าต่าง
│   │   └── file-organizer/        # US-09 (Could) แยกไฟล์ตามนามสกุลในโฟลเดอร์ที่เลือก
│   │
│   ├── character/                 # ภาพ/แอนิเมชันตัวละคร + สถานะอารมณ์
│   ├── components/                # UI ใช้ซ้ำ: Button, Toggle, Field, Segmented, Bubble, Popup
│   ├── services/                  # ตัวกลางภายนอก: AI client, storage, notification, คำสั่ง Rust
│   ├── styles/                    # Design tokens (สี/ฟอนต์/ระยะ) จาก Style Guide
│   └── assets/                    # ไอคอน เสียงแจ้งเตือน ฟอนต์
│
├── src-tauri/                     # Backend (Rust) — งานระดับระบบ
│   ├── src/
│   │   ├── commands/              # ฟังก์ชันที่ Frontend เรียก: เปิดแอป/URL, (Could) จัดไฟล์
│   │   ├── scheduler/             # ตัวจับเวลาแจ้งเตือนเบื้องหลัง (±1 วินาที)
│   │   ├── windows/               # หน้าต่างโปร่งใส, always-on-top, ตำแหน่ง
│   │   └── tray/                  # ไอคอนใน System Tray
│   ├── capabilities/              # สิทธิ์ที่แอปได้รับ (เปิดเฉพาะที่จำเป็น)
│   ├── icons/
│   └── tauri.conf.json
│
└── tests/
    ├── unit/                      # validation, timer, กติกาเกม
    └── e2e/                       # ทดสอบตาม Acceptance Criteria (กรณีปกติ + กรณีผิดพลาด)
```

> โฟลเดอร์ด้านบนยังไม่ถูกสร้าง จะสร้างตอน setup โปรเจกต์จริง · ไม่มีโฟลเดอร์ Karaoke เพราะเป็น Won't

---

## แผนที่ User Story → โฟลเดอร์ → ดีไซน์

| User Story | หน้าต่าง (`src/windows/`) | ตรรกะ (`src/features/`) | Rust (`src-tauri/src/`) | Penpot board |
|---|---|---|---|---|
| ตัวละคร (5.1) | `character/` | — | `windows/`, `tray/` | 01 |
| US-07 แชต | `chat/` | `chat/`, `voice/` | — | 02 |
| US-03 เปิดแอป/เว็บ | `chat/`, `settings/` | `command/` | `commands/` | 06, 07e |
| US-02 / 05 / 08 แจ้งเตือน | `reminders/`, `popup/` | `reminders/` | `scheduler/` | 03, 04 |
| US-11 Pomodoro | `reminders/`, `popup/` | `timer/` | `scheduler/` | 03, 05 |
| ตั้งค่า (5.1) | `settings/` | — | `windows/` | 07a–e |
| US-01a–d มินิเกม | `games/` | `games/*` | — | 08a–c |
| US-04 / 12 ดูด้วยกัน | `character/`, `chat/` | `watch-along/` | `commands/` | — |
| US-09 จัดไฟล์ | `chat/` | `file-organizer/` | `commands/` | — |

---

## Non-Functional Requirements หลัก

| เรื่อง | เกณฑ์ |
|---|---|
| ความเร็วตอบแชต | ≤ 3 วินาที · เน็ตหลุดต้องเตือนภายใน ≤ 5 วินาที |
| แจ้งเตือน / จับเวลา | ตรงเวลา ±1 วินาที · กินทรัพยากรต่ำขณะรอ |
| เปิดเว็บ | เปิด URL (HTTPS) ภายใน 1 วินาที |
| การเข้าถึง | ฟอนต์แชต ≥ 16px · ปุ่ม ≥ 40×40 px |
| มินิเกม | ตอบสนองภายใน ≤ 0.5 วินาที · บอทหมากฮอสเดินภายใน 3 วินาที |
| NFR-01 ความเสถียร | Crash-free ≥ 99.5% ใน E2E · แจ้งเตือน/กู้สถานะ ≤ 2 วินาที · ไม่ปิดตัวเอง |
| NFR-03 ความปลอดภัยข้อมูล | (US-09) ย้ายเฉพาะโฟลเดอร์/นามสกุลที่อนุญาต · 0% ลบหรือเขียนทับไฟล์ |

---

## ดีไซน์

- ไฟล์ Penpot: **MochiBot_UI** (Page 1) — 15 boards (00 Style Guide → 08c หมากฮอส)
- โทนพาสเทล · ตัวละครโมจิกลม ๆ มีใบไม้มินต์

---

## ข้อตกลงของทีม (เบื้องต้น)

- **Branch:** `main` = เวอร์ชันที่ใช้งานได้ · ทำงานใน `feature/t<เลข>-<ชื่อ>` เช่น `feature/t3-timer` แล้วเปิด Pull Request
- **Definition of Done:** ผ่าน Acceptance Criteria ทั้งกรณีปกติและกรณีผิดพลาด + ผ่าน NFR ของ story นั้น
- **ห้าม commit:** API Key หรือไฟล์ `.env` ใด ๆ

---

## เริ่มพัฒนา

สมาชิกทีมที่เพิ่งเริ่ม อ่านขั้นตอนเต็มที่ [docs/onboarding.md](docs/onboarding.md)

ต้องมี Node.js 20 ขึ้นไป, Rust (rustup) และ Visual Studio Build Tools (C++) สำหรับ Tauri บน Windows

```powershell
npm install
npm run dev      # เปิดในเบราว์เซอร์ที่ http://localhost:1420/src/windows/character/index.html (ไม่ต้องมี Rust)
npm run app      # เปิดเป็นแอป Tauri จริง
npm test         # unit test
npm run typecheck
```

- กด **Ctrl+Shift+D** ในหน้าต่างไหนก็ได้ เพื่อเปิด Demo panel: จำลองไม่มีเน็ต / ไม่พบไมค์ / ปิดเสียงเครื่อง และยิง event แจ้งเตือน / จับเวลา
- ไฟล์กลางที่ใช้ร่วมกันอยู่ใน `src/services/` (สัญญา, store, event, หน้าต่าง), `src/components/`, `src/character/`, `src/styles/` ดูกติกาการแก้ใน [docs/work-plan.md](docs/work-plan.md)
