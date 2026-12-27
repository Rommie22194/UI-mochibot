import { WindowFrame } from '../../components';
import { boot } from '../../services';

type UIState =
  | 'text-ready'
  | 'voice-listening'
  | 'voice-idle'
  | 'error-nomic'
  | 'error-offline';

const root = boot();

const content = document.createElement('div');
content.className = 'chat-app';
content.innerHTML = `
  <!-- ปุ่มจำลองสลับดู 5 สถานะ (ลบออกได้หลังต่อ Logic จริง) -->
  <div class="state-switcher">
    <button type="button" class="state-btn active" data-set-state="text-ready">พิมพ์</button>
    <button type="button" class="state-btn" data-set-state="voice-listening">กำลังฟัง</button>
    <button type="button" class="state-btn" data-set-state="voice-idle">พูดแล้ว</button>
    <button type="button" class="state-btn" data-set-state="error-nomic">ไม่พบไมค์</button>
    <button type="button" class="state-btn" data-set-state="error-offline">ไม่มีเน็ต</button>
  </div>

  <!-- Header: Mochi + Status Dot + Right Pill -->
  <header class="chat-header">
    <div class="mascot-group">
      <div id="mascot-avatar" class="mascot-avatar">
        <span class="sprout"></span>
        <span id="mascot-face" class="mascot-face">^ ^</span>
      </div>
      <span id="status-dot" class="status-dot online"></span>
    </div>
    <div id="header-badge" class="header-badge">พร้อมคุย</div>
  </header>

  <!-- Chat Area -->
  <main id="chat-messages" class="chat-messages"></main>

  <!-- Footer: Segmented Toggle + Input Bar -->
  <footer class="chat-footer">
    <div class="toggle-row">
      <div class="mode-toggle" role="tablist" aria-label="สลับโหมดพิมพ์และพูด">
        <button id="toggle-text" type="button" class="toggle-btn active" title="โหมดพิมพ์" aria-selected="true">
          ⌨
        </button>
        <button id="toggle-voice" type="button" class="toggle-btn" title="โหมดพูด" aria-selected="false">
          🎤
        </button>
      </div>
    </div>

    <!-- 1) Text Input Bar (Normal / Offline) -->
    <div id="bar-text" class="input-row">
      <input
        id="chat-input"
        type="text"
        class="text-input"
        placeholder='พิมพ์ข้อความ หรือ "เปิด ..."'
      />
      <button id="btn-send" type="button" class="send-btn" disabled title="ส่งข้อความ">ส่ง</button>
    </div>

    <!-- 2) Voice Listening Bar (Mint) -->
    <div id="bar-listening" class="voice-listening-bar hidden">
      <button id="btn-mic-active" type="button" class="mic-circle mint" title="กำลังฟัง">🎤</button>
      <div class="waveform" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span>
        <span></span><span></span><span></span><span></span>
      </div>
      <button id="btn-stop-listen" type="button" class="stop-pill">หยุด</button>
    </div>

    <!-- 3) Voice Idle / Ready Bar -->
    <div id="bar-voice-idle" class="voice-idle-bar hidden">
      <button id="btn-mic-start" type="button" class="mic-circle pink" title="เริ่มพูด">🎤</button>
      <span class="voice-hint">แตะเพื่อพูดคำสั่งหรือคุยกับโมจิ</span>
    </div>

    <!-- 4) Voice Disabled Bar (No Mic) -->
    <div id="bar-voice-disabled" class="voice-disabled-bar hidden">
      <span class="mic-circle disabled">🔇</span>
      <span class="voice-hint disabled-text">ไม่พบไมโครโฟน</span>
    </div>
  </footer>
`;

root.append(WindowFrame('chat', 'คุยกับ Mochi', content));

// อ้างอิง Element ภายใน content
const mascotFace = content.querySelector('#mascot-face')!;
const statusDot = content.querySelector('#status-dot')!;
const headerBadge = content.querySelector('#header-badge')!;
const chatMessages = content.querySelector('#chat-messages')!;

const toggleText = content.querySelector('#toggle-text')!;
const toggleVoice = content.querySelector('#toggle-voice')!;

const barText = content.querySelector('#bar-text')!;
const barListening = content.querySelector('#bar-listening')!;
const barVoiceIdle = content.querySelector('#bar-voice-idle')!;
const barVoiceDisabled = content.querySelector('#bar-voice-disabled')!;

const chatInput = content.querySelector('#chat-input') as HTMLInputElement;
const btnSend = content.querySelector('#btn-send') as HTMLButtonElement;
const btnStopListen = content.querySelector('#btn-stop-listen')!;
const btnMicStart = content.querySelector('#btn-mic-start')!;

const stateBtns = content.querySelectorAll<HTMLButtonElement>('[data-set-state]');

function renderState(state: UIState) {
  barText.classList.add('hidden');
  barListening.classList.add('hidden');
  barVoiceIdle.classList.add('hidden');
  barVoiceDisabled.classList.add('hidden');
  chatInput.disabled = false;
  btnSend.disabled = chatInput.value.trim().length === 0;

  stateBtns.forEach((b) => b.classList.toggle('active', b.dataset.setState === state));

  if (state === 'text-ready') {
    mascotFace.textContent = '^ ^';
    statusDot.className = 'status-dot online';
    headerBadge.textContent = 'พร้อมคุย';
    toggleText.classList.add('active');
    toggleVoice.classList.remove('active');
    barText.classList.remove('hidden');
    chatMessages.innerHTML = `
      <div class="msg-row mochi"><div class="bubble">สวัสดี! วันนี้ให้โมจิช่วยอะไรดี?</div></div>
      <div class="msg-row user"><div class="bubble">เปิดยูทูบให้หน่อย</div></div>
      <div class="msg-row mochi"><div class="bubble">ได้เลย กำลังเปิด YouTube ให้นะ~</div></div>
    `;
  } else if (state === 'voice-listening') {
    mascotFace.textContent = '・o・';
    statusDot.className = 'status-dot listening';
    headerBadge.textContent = 'กำลังฟัง';
    toggleText.classList.remove('active');
    toggleVoice.classList.add('active');
    barListening.classList.remove('hidden');
    chatMessages.innerHTML = `
      <div class="msg-row mochi"><div class="bubble">พูดมาได้เลย โมจิกำลังฟังอยู่นะ</div></div>
    `;
  } else if (state === 'voice-idle') {
    mascotFace.textContent = '^ ^';
    statusDot.className = 'status-dot online';
    headerBadge.textContent = 'พร้อมคุย';
    toggleText.classList.remove('active');
    toggleVoice.classList.add('active');
    barVoiceIdle.classList.remove('hidden');
    chatMessages.innerHTML = `
      <div class="msg-row mochi"><div class="bubble">สวัสดี! วันนี้ให้โมจิช่วยอะไรดี?</div></div>
      <div class="msg-row user">
        <div class="bubble">เปิดยูทูบให้หน่อย</div>
        <span class="voice-tag">🎤 จากเสียง</span>
      </div>
      <div class="msg-row mochi"><div class="bubble">กำลังเปิด YouTube ให้เลย!</div></div>
    `;
  } else if (state === 'error-nomic') {
    mascotFace.textContent = 'o o';
    statusDot.className = 'status-dot online';
    headerBadge.textContent = 'ไม่พบไมค์';
    toggleText.classList.remove('active');
    toggleVoice.classList.add('active');
    barVoiceDisabled.classList.remove('hidden');
    chatMessages.innerHTML = `
      <div class="msg-row mochi"><div class="bubble">ลองพูดคุยกับโมจิด้วยเสียงได้เลยนะ</div></div>
      <div class="alert-card">
        <div class="alert-head">
          <span class="alert-dot"></span>
          <span>ไม่พบไมโครโฟน กรุณาตรวจสอบอุปกรณ์หรือสลับกลับไปใช้โหมดพิมพ์</span>
        </div>
        <button type="button" class="alert-action" id="btn-fallback-text">สลับไปพิมพ์</button>
      </div>
    `;
    content.querySelector('#btn-fallback-text')?.addEventListener('click', () => {
      renderState('text-ready');
    });
  } else if (state === 'error-offline') {
    mascotFace.textContent = 'ò ó';
    statusDot.className = 'status-dot offline';
    headerBadge.textContent = 'ออฟไลน์';
    toggleText.classList.add('active');
    toggleVoice.classList.remove('active');
    barText.classList.remove('hidden');
    chatInput.disabled = true;
    btnSend.disabled = true;
    chatMessages.innerHTML = `
      <div class="msg-row mochi"><div class="bubble">กำลังเชื่อมต่อให้ใหม่อยู่นะ...</div></div>
      <div class="alert-card">
        <div class="alert-head">
          <span class="alert-dot"></span>
          <span>ไม่มีการเชื่อมต่ออินเทอร์เน็ต กรุณาตรวจสอบเครือข่ายแล้วลองอีกครั้ง</span>
        </div>
        <button type="button" class="alert-action" id="btn-retry-net">ลองใหม่</button>
      </div>
    `;
    content.querySelector('#btn-retry-net')?.addEventListener('click', () => {
      renderState('text-ready');
    });
  }
}

stateBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    renderState(btn.dataset.setState as UIState);
  });
});

toggleText.addEventListener('click', () => renderState('text-ready'));
toggleVoice.addEventListener('click', () => renderState('voice-listening'));
btnStopListen.addEventListener('click', () => renderState('voice-idle'));
btnMicStart.addEventListener('click', () => renderState('voice-listening'));

chatInput.addEventListener('input', () => {
  btnSend.disabled = chatInput.value.trim().length === 0;
});

renderState('text-ready');
