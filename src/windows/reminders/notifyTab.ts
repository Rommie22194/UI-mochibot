import { Button, Chip, Field, h, Toggle } from '../../components';
import {
  PRESETS,
  WEEKDAYS,
  describeSchedule,
  toDateKey,
  validateDraft,
} from '../../features/reminders/schedule';
import { PRESET_ACCENT } from '../../features/reminders/presetStyle';
import {
  onStoreChange,
  read,
  write,
  type Reminder,
  type ReminderPreset,
  type Weekday,
} from '../../services';

export function NotifyTab(): HTMLElement {
  let preset: ReminderPreset = 'custom';
  let days: Weekday[] = [];
  let sound = true;
  let editingId: string | null = null;

  const title = Field('หัวข้อ *', { placeholder: 'เช่น ได้เวลาทำการบ้านแล้วนะ!' });
  const time = Field('เวลา *', { type: 'time' });
  const date = Field('วันที่ (ครั้งเดียว)', { type: 'date', value: toDateKey(new Date()) });
  const banner = h('div', { class: 'banner banner--error', role: 'alert', hidden: true });
  const presetRow = h('div', { class: 'chips' });
  const dayRow = h('div', { class: 'days' });
  const soundToggle = h('span');
  const saveBtn = Button('บันทึกการแจ้งเตือน', save);
  const listTitle = h('h3', { class: 'section-title' });
  const list = h('div', { class: 'reminder-list' });

  function renderPresets() {
    presetRow.replaceChildren(
      ...PRESETS.map((p) =>
        Chip(p.label, preset === p.id, () => {
          preset = p.id;
          title.input.value = p.title;
          renderPresets();
        }),
      ),
    );
  }

  function renderDays() {
    dayRow.replaceChildren(
      ...WEEKDAYS.map((w) =>
        h(
          'button',
          {
            type: 'button',
            class: 'day',
            'aria-pressed': String(days.includes(w.day)),
            onclick: () => {
              days = days.includes(w.day) ? days.filter((d) => d !== w.day) : [...days, w.day];
              date.root.hidden = days.length > 0;
              renderDays();
            },
          },
          w.short,
        ),
      ),
    );
  }

  function renderSound() {
    soundToggle.replaceChildren(Toggle('เสียงแจ้งเตือน', sound, (on) => (sound = on)));
  }

  function reset() {
    preset = 'custom';
    days = [];
    sound = true;
    editingId = null;
    title.input.value = '';
    time.input.value = '';
    date.input.value = toDateKey(new Date());
    date.root.hidden = false;
    saveBtn.textContent = 'บันทึกการแจ้งเตือน';
    showErrors({});
    renderPresets();
    renderDays();
    renderSound();
  }

  function showErrors(errors: { title?: string; time?: string }) {
    title.setError(errors.title ?? null);
    time.setError(errors.time ?? null);
    const any = errors.title || errors.time;
    banner.hidden = !any;
    banner.textContent = any ? 'กรุณาระบุหัวข้อและเวลาในอนาคต' : '';
  }

  function save() {
    const draft = {
      title: title.input.value,
      time: time.input.value,
      date: date.input.value,
      days,
    };
    const errors = validateDraft(draft, new Date());
    showErrors(errors);
    if (errors.title || errors.time) return;

    const reminder: Reminder = {
      id: editingId ?? crypto.randomUUID(),
      title: draft.title.trim(),
      preset,
      time: draft.time,
      days: [...days].sort(),
      date: days.length ? null : draft.date || toDateKey(new Date()),
      sound,
      enabled: true,
    };
    const all = read('reminders').filter((r) => r.id !== reminder.id);
    write('reminders', [reminder, ...all]);
    reset();
    renderList();
  }

  function edit(r: Reminder) {
    editingId = r.id;
    preset = r.preset;
    days = [...r.days];
    sound = r.sound;
    title.input.value = r.title;
    time.input.value = r.time;
    date.input.value = r.date ?? toDateKey(new Date());
    date.root.hidden = days.length > 0;
    saveBtn.textContent = 'บันทึกการแก้ไข';
    showErrors({});
    renderPresets();
    renderDays();
    renderSound();
    title.input.focus();
  }

  function update(id: string, change: (r: Reminder) => Reminder | null) {
    const next = read('reminders').flatMap((r) => {
      if (r.id !== id) return [r];
      const changed = change(r);
      return changed ? [changed] : [];
    });
    write('reminders', next);
    renderList();
  }

  function renderList() {
    const reminders = read('reminders');
    listTitle.textContent = `รายการแจ้งเตือนของฉัน (${reminders.length})`;
    list.replaceChildren(
      ...(reminders.length
        ? reminders.map((r) =>
            h(
              'div',
              { class: 'reminder-row', style: `--accent:${PRESET_ACCENT[r.preset]}` },
              h(
                'div',
                { class: 'reminder-row__text' },
                h('strong', {}, r.title),
                h('small', {}, describeSchedule(r) + (r.sound ? '' : ' · ไม่มีเสียง')),
              ),
              Toggle(`เปิดแจ้งเตือน ${r.title}`, r.enabled, (on) =>
                update(r.id, (x) => ({ ...x, enabled: on })),
              ),
              Button('แก้ไข', () => edit(r), { kind: 'ghost' }),
              Button('ลบ', () => update(r.id, () => null), { kind: 'ghost' }),
            ),
          )
        : [h('p', { class: 'empty' }, 'ยังไม่มีการแจ้งเตือน ลองเลือก Preset ด้านบนดูนะ')]),
    );
  }

  onStoreChange('reminders', renderList);
  reset();
  renderList();

  return h(
    'section',
    { class: 'tab' },
    h('h3', { class: 'section-title' }, 'เลือก Preset ด่วน'),
    presetRow,
    h('h3', { class: 'section-title' }, 'สร้างการแจ้งเตือน'),
    h('div', { class: 'form-row' }, title.root, time.root, date.root),
    banner,
    h(
      'div',
      { class: 'form-row form-row--center' },
      h('span', { class: 'muted' }, 'ทำซ้ำ'),
      dayRow,
      h('span', { class: 'muted push' }, 'เสียงแจ้งเตือน'),
      soundToggle,
    ),
    h('div', { class: 'form-row' }, saveBtn, Button('ล้างฟอร์ม', reset, { kind: 'ghost' })),
    h('hr'),
    listTitle,
    list,
  );
}
