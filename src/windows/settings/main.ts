import { t } from './strings';
import { load, save, clearApiKey, checkApp, testKey, type Draft } from './data';
import type { AppEntry, Settings } from '../../services/contracts';
import { closeWindow, minimizeWindow } from '../../services/windows';

type Size = Settings['character']['size'];
type Kind = AppEntry['kind'];

type Tab = keyof typeof t.tabs;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const draft: Draft = load();
let apiKey = '';
let tab: Tab = 'sound';
let keyStatus: keyof typeof t.keyStatus | '' = '';
const form = { name: '', type: 'web' as Kind, target: '', error: '' };

const toggle = (path: string, label: string, on: boolean, disabled = false) =>
  `<label class="row">${label}<input type="checkbox" class="switch" data-bind="${path}" ${on ? 'checked' : ''} ${disabled ? 'disabled' : ''}></label>`;

const options = (list: [string, string][], selected: string) =>
  list
    .map(([v, l]) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${l}</option>`)
    .join('');

const mochi = (w: number) =>
  `<svg width="${w}" viewBox="0 0 100 90" aria-hidden="true"><path d="M50 18q-3-14 10-12" fill="none" stroke="#7ed6c1" stroke-width="4"/><path d="M50 18c26 0 36 26 36 48 0 14-14 18-36 18s-36-4-36-18c0-22 10-48 36-48z" fill="#fff0f5" stroke="#f6c6d6" stroke-width="2"/><g fill="#2b2540"><circle cx="38" cy="54" r="4"/><circle cx="62" cy="54" r="4"/></g><path d="M45 61q5 5 10 0" fill="none" stroke="#2b2540" stroke-width="2.5"/></svg>`;

const views: Record<Tab, () => string> = {
  sound: () => {
    const s = draft.sound;
    return `${toggle('sound.enabled', t.sound.effects, s.enabled)}${toggle('', t.sound.alerts, false, true)}
      <label class="field">${t.sound.volume}<input type="range" min="0" max="100" value="${s.volume}" data-bind="sound.volume"></label>
      <div class="line"><label class="field wide">${t.sound.tone}<select data-bind="sound.tone">${options(Object.entries(t.tones), s.tone)}</select></label>
      <button class="outline" data-act="play">${t.sound.play}</button></div>
      <div class="line"><input class="wide" disabled placeholder="${t.sound.pending}"><input disabled placeholder="${t.sound.pending}"></div>`;
  },
  character: () => {
    const c = draft.character;
    const sizes = (Object.keys(t.sizes) as Size[])
      .map(
        (k, i) =>
          `<button class="size ${k === c.size ? 'on' : ''}" data-size="${k}" aria-pressed="${k === c.size}">${mochi(60 + i * 18)}<span>${t.sizes[k]}</span></button>`,
      )
      .join('');
    const dots = t.positions
      .map((p) => `<button class="dot" disabled aria-label="${p}" title="${p}"></button>`)
      .join('');
    return `<div class="cols"><div><p>${t.character.size}</p><div class="line">${sizes}</div><p>${t.character.position}</p><div class="screen">${dots}</div></div>
      <div>${toggle('character.roam', t.character.walk, c.roam)}${toggle('character.alwaysOnTop', t.character.onTop, c.alwaysOnTop)}${toggle('', t.character.hideFullscreen, false, true)}</div></div>`;
  },
  ai: () => {
    const bad = keyStatus === 'empty' || keyStatus === 'invalid' || keyStatus === 'offline';
    return `<label class="field narrow">${t.ai.provider}<select data-bind="ai.provider">${options(
      [
        ['gemini', 'Gemini'],
        ['openai', 'OpenAI'],
        ['other', 'อื่น ๆ'],
      ],
      draft.ai.provider,
    )}</select></label>
      <label class="field mid">${t.ai.key}<input type="password" autocomplete="off" id="apiKey" value="${esc(apiKey)}" placeholder="${draft.ai.apiKeySet ? t.ai.keySet : ''}" class="${bad ? 'bad' : ''}"></label>
      <div class="line"><button class="outline" data-act="test" ${keyStatus === 'testing' ? 'disabled' : ''}>${t.ai.test}</button>
      <span role="status" class="${bad ? 'error' : keyStatus ? 'pill' : ''}">${keyStatus ? t.keyStatus[keyStatus] : ''}</span></div>
      <div class="note mid">${t.ai.note}</div><button class="danger" data-act="removeKey">${t.ai.remove}</button>`;
  },
  quota: () => {
    const q = draft.quota;
    return `${toggle('quota.saver', t.quota.enabled, q.saver)}<p>${t.quota.sub}</p>
      ${[t.quota.shortReply, t.quota.shortHistory, t.quota.pauseGames].map((l) => toggle('', l, false, true)).join('')}
      <div class="note warn">${t.quota.warn} ${q.dailyLimit}</div>`;
  },
  apps: () => {
    const rows = draft.apps
      .map(
        (a) =>
          `<div class="app"><b>${esc(a.name)}</b><small>${esc(a.target)}</small><span class="pill ${a.kind}">${t.apps[a.kind]}</span>
      ${a.builtIn ? '<span></span>' : `<button class="del" data-del="${a.id}" aria-label="${t.apps.remove} ${esc(a.name)}">${t.apps.remove}</button>`}</div>`,
      )
      .join('');
    const seg = (['web', 'program'] as const)
      .map(
        (k) =>
          `<button class="${k === form.type ? 'on' : ''}" data-type="${k}" aria-pressed="${k === form.type}">${t.apps[k]}</button>`,
      )
      .join('');
    return `<div class="app head"><b>${t.apps.name}</b><small>${t.apps.target}</small><span>${t.apps.type}</span><span></span></div>
      <div class="list">${rows}</div>
      <div class="line"><input id="appName" placeholder="${t.apps.name}" value="${esc(form.name)}"><div class="seg">${seg}</div>
      <input id="appTarget" class="wide ${form.error ? 'bad' : ''}" placeholder="${form.type === 'web' ? 'https://' : t.apps.appTarget}" value="${esc(form.target)}"></div>
      <p class="error" role="alert">${form.error}</p><button class="outline" data-act="add">${t.apps.add}</button>`;
  },
};

function render() {
  $('nav').innerHTML = (Object.keys(t.tabs) as Tab[])
    .map(
      (k) =>
        `<button class="${k === tab ? 'on' : ''}" data-tab="${k}"><i></i>${t.tabs[k]}</button>`,
    )
    .join('');
  $('view').innerHTML = `<h1>${t.tabs[tab]}</h1>${views[tab]()}`;
}

document.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === 'apiKey') apiKey = el.value;
  if (el.id === 'appName') form.name = el.value;
  if (el.id === 'appTarget') form.target = el.value;
  const path = el.dataset.bind;
  if (!path) return;
  const [group, key] = path.split('.');
  const value =
    el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
  (draft as unknown as Record<string, Record<string, unknown>>)[group][key] = value;
  $('status').textContent = '';
});

document.addEventListener('click', async (e) => {
  const el = (e.target as HTMLElement).closest('button');
  if (!el) return;
  const d = el.dataset;
  if (el.id === 'save') {
    try {
      await save(draft);
      $('status').textContent = t.saved;
    } catch {
      $('status').textContent = t.saveFail;
    }
    return;
  }
  $('status').textContent = '';
  if (d.tab) tab = d.tab as Tab;
  else if (d.size) draft.character.size = d.size as Size;
  else if (d.type) {
    form.type = d.type as Kind;
    form.error = '';
  } else if (d.del) draft.apps = draft.apps.filter((a) => a.id !== d.del);
  else if (d.act === 'add') {
    const name = form.name.trim();
    const target = form.target.trim();
    const error = checkApp(name, form.type, target, draft.apps);
    form.error = error ? t.appError[error] : '';
    if (!error) {
      draft.apps.push({ id: crypto.randomUUID(), name, kind: form.type, target, builtIn: false });
      form.name = form.target = '';
    }
  } else if (d.act === 'test') {
    keyStatus = 'testing';
    render();
    keyStatus = await testKey(apiKey.trim());
    if (keyStatus === 'ok') draft.ai.apiKeySet = true;
  } else if (d.act === 'removeKey') {
    // ลบทันที ไม่ต้องรอกดบันทึก
    await clearApiKey();
    draft.ai.apiKeySet = false;
    apiKey = '';
    keyStatus = 'removed';
  } else if (d.act === 'play') {
    return; // TODO: playSound(draft.sound.tone) จาก src/services/system.ts
  }
  render();
});

document.title = $('title').textContent = t.title;
$('save').textContent = t.save;
$('min').onclick = () => void minimizeWindow('settings');
$('close').onclick = () => void closeWindow('settings');
render();
