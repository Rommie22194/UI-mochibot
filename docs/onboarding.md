# เริ่มต้นใช้งานสำหรับสมาชิกทีม

ทำตามลำดับจากบนลงล่าง ข้อ 1–2 ทำครั้งเดียว ข้อ 4–6 ทำทุกครั้งที่เริ่มงานชิ้นใหม่

ใครทำงานไหน และแก้โฟลเดอร์ไหนได้ ดูที่ [work-plan.md](work-plan.md)

---

## 1. ติดตั้งโปรแกรม (ครั้งเดียว)

| โปรแกรม | ใครต้องลง | ไว้ทำอะไร |
|---|---|---|
| [Git](https://git-scm.com/download/win) | ทุกคน | ดึงและส่งโค้ด |
| [Node.js](https://nodejs.org/) 20 ขึ้นไป | ทุกคน | รันหน้าจอและเทสต์ |
| [VS Code](https://code.visualstudio.com/) | แนะนำ | แก้โค้ด |
| [Rust](https://rustup.rs/) + [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) (เลือก "Desktop development with C++") | คนที่ 2, 3, 4 | รันเป็นแอป Tauri จริง |

- คนที่ 5 ไม่ต้องลง Rust เพราะงานเกมทำในเบราว์เซอร์ได้ทั้งหมด
- คนที่ 2–4 เริ่มจากเบราว์เซอร์ก่อนได้ แล้วค่อยลง Rust ตอนทำไฟล์ใน `src-tauri/`
- Build Tools ไม่ใช่ IDE เป็นตัว compile ที่ Rust ต้องใช้บน Windows ใช้คู่กับ VS Code ได้ตามปกติ

ก่อน push ได้ ต้องให้คนที่ 1 เพิ่มชื่อผู้ใช้ GitHub ของคุณเป็น collaborator ของ repo ก่อน

---

## 2. ดึงโปรเจกต์มาที่เครื่อง (ครั้งเดียว)

```powershell
git clone https://github.com/Rommie22194/UI-mochibot.git
cd UI-mochibot
npm install
```

---

## 3. เปิดดูแอป

**แบบเบราว์เซอร์** ไม่ต้องมี Rust แก้โค้ดแล้วหน้าเว็บรีเฟรชเอง

```powershell
npm run dev
```

แล้วเปิด `http://localhost:1420/src/windows/<ชื่อหน้าต่าง>/index.html`

| ชื่อหน้าต่าง | งาน |
|---|---|
| `character` | T1 ตัวละครบนจอ |
| `chat` | T2 แชต + สั่งเปิดแอป |
| `reminders` | T3 ตั้งแจ้งเตือน & จับเวลา |
| `popup` | T4 Popup |
| `settings` | T5 ตั้งค่า |
| `games` | T6–T8 มินิเกม |

**แบบแอปจริง** ต้องมี Rust ครั้งแรกใช้เวลา compile ประมาณ 5 นาที

```powershell
npm run app
```

- ลากหน้าต่างได้จากตัว Mochi หรือแถบหัวหน้าต่าง
- ปิดโปรแกรมด้วยปุ่ม "ออกจากโปรแกรม" หรือคลิกตัว Mochi แล้วกด Alt+F4

**Demo panel:** กด **Ctrl+Shift+D** ในหน้าต่างไหนก็ได้ ใช้จำลองไม่มีอินเทอร์เน็ต, ไม่พบไมโครโฟน, ปิดเสียงเครื่อง และยิง event แจ้งเตือน/จับเวลาทันที ใช้ทดสอบสถานะผิดพลาดโดยไม่ต้องถอดสายเน็ตจริง

---

## 4. เริ่มงานชิ้นใหม่

แตก branch จาก `main` ล่าสุดทุกครั้ง ชื่อ branch เป็น `feature/t<เลขงาน>-<ชื่อ>`

```powershell
git switch main
git pull
git switch -c feature/t3-timer
```

แก้ไฟล์เฉพาะในโฟลเดอร์ของงานตัวเอง ตัวอย่างงาน T3:

```text
src/windows/reminders/
src/features/reminders/
src/features/timer/
src-tauri/src/scheduler/
tests/unit/reminders/
tests/unit/timer/
```

### ใช้ของกลางที่เตรียมไว้

import จากไฟล์กลางได้ แต่อย่าแก้ไฟล์เหล่านั้น

| ต้องการ | import จาก | ตัวอย่าง |
|---|---|---|
| ปุ่ม, ช่องกรอก, toggle, กรอบหน้าต่าง | `src/components` | `Button`, `Field`, `Toggle`, `WindowFrame`, `PopupCard` |
| ตัว Mochi | `src/character` | `Mochi('happy', 160)` |
| ข้อมูลที่เก็บ | `src/services` | `read('timer')`, `write('apps', list)` |
| ส่ง/ฟัง event ข้ามหน้าต่าง | `src/services` | `emit('timer:done', …)`, `on('reminder:due', …)` |
| เปิดหน้าต่าง, เปิดลิงก์, เล่นเสียง | `src/services` | `openWindow('chat')`, `openUrl(url)`, `playSound('chime')` |
| สถานะจำลองจาก Demo panel | `src/services` | `demo.get().offline` |

ชนิดข้อมูลทั้งหมดอยู่ใน `src/services/contracts.ts` สี ฟอนต์ ระยะ อยู่ใน `src/styles/tokens.css` ใช้เป็นตัวแปร CSS เช่น `var(--c-pink)`

---

## 5. ส่งงาน

1. รันเช็กให้ผ่านทั้งหมดก่อน

   ```powershell
   npm run typecheck
   npm test
   npm run lint
   ```

2. commit เฉพาะโฟลเดอร์ของตัวเอง แล้ว push

   ```powershell
   git add src/windows/reminders src/features/timer
   git commit -m "feat(t3): add pomodoro timer settings"
   git push -u origin feature/t3-timer
   ```

3. เปิด Pull Request บน GitHub เข้า `main` ติ๊กรายการเช็กใน template ให้ครบ แล้วรอคนที่ 1 รีวิวและ merge

PR ควรเล็ก ไม่เกินประมาณ 400 บรรทัด ถ้างานใหญ่ให้แบ่งส่งหลายครั้ง

---

## 6. ดึงงานของคนอื่นเข้ามา

เมื่อมีคน merge งานเข้า `main` แล้ว ให้ดึงมาต่อท้าย branch ตัวเอง ทำบ่อย ๆ โดยเฉพาะก่อนเปิด PR

```powershell
git pull --rebase origin main
```

ถ้าทุกคนแก้แค่โฟลเดอร์ของตัวเอง ขั้นนี้จะไม่มี conflict

---

## กติกาสำคัญ

1. **ห้ามแก้ไฟล์กลางใน PR งานตัวเอง** ได้แก่ `package.json`, lockfile, `vite.config.ts`, `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs`, `src/services/`, `src/components/`, `src/character/`, `src/styles/` ถ้าจำเป็นต้องแก้ ให้เปิด PR แยกชื่อ `shared/<เรื่อง>` แก้เรื่องเดียว ให้คนที่ 1 รีวิว
2. **อยากได้ component เพิ่ม** ทำไว้ในโฟลเดอร์ตัวเองก่อน ถ้ามีคนที่สองอยากใช้ ค่อยย้ายเข้า `src/components/` ผ่าน PR `shared/*`
3. **ห้าม push ตรงเข้า `main`** ต้องผ่าน Pull Request เสมอ
4. **ห้าม commit API Key, ไฟล์ `.env` หรือข้อมูลส่วนตัว** เช่น รหัสนักศึกษา repo นี้ใครก็เปิดอ่านได้
5. **ข้อความบนหน้าจอ** เก็บใน `strings.ts` ของงานตัวเอง และใช้ข้อความตาม Acceptance Criteria ตรงตัว

---

## เจอปัญหา

| อาการ | วิธีแก้ |
|---|---|
| `npm` หรือ `node` ไม่รู้จัก | ปิดแล้วเปิด terminal ใหม่หลังลง Node.js |
| `npm run app` แจ้ง `link.exe` หรือ linker error | ยังไม่ได้ลง Visual Studio Build Tools ชุด C++ |
| พอร์ต 1420 ถูกใช้อยู่ | ปิด `npm run dev` หรือ `npm run app` ที่เปิดค้างไว้ |
| ปิดหน้าต่างแล้วโปรแกรมยังค้าง | ปิดจากปุ่ม "ออกจากโปรแกรม" หรือปิด terminal ที่รัน `npm run app` |
| `git pull --rebase` เจอ conflict | ตรวจว่าแก้ไฟล์นอกโฟลเดอร์ตัวเองหรือเปล่า แล้วถามคนที่ 1 |
