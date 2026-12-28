import { mount } from './panel.js';
import { allPins, readBackup } from './core.js';
import { favicon, loadIcons, saveIcons } from './favicon.js';
import { lookup } from './lookup.js';
import { helper } from './helper.js';
import { COMMANDS, consent } from './consent.js';
import { T, locale } from './lang.js';

const win = (await chrome.windows.getCurrent()).id;
const send = m => chrome.runtime.sendMessage({ ...m, win });
const withIcons = items => items.map(n => (n.items ? { ...n, items: withIcons(n.items) } : { ...n, icon: favicon(n) }));

let help; // Sorting, names and summaries. Set once it has loaded.
const ask = async m => {
  const r = await send(m);
  return m.op === 'find' ? r?.map(x => ({ ...x, icon: favicon(x), about: help?.about[x.url] })) : m.op === 'read' ? r?.map(x => ({ ...x, icon: favicon(x), about: help?.about[x.url] })) : r;
};
const pages = { origins: ['<all_urls>'] };
const host = {
  async save() {
    const b = await send({ op: 'export' });
    if (!b) return T('The backup could not be saved. Try again.');
    const day = new Date().toLocaleDateString('sv'); // 2026-12-26, in local time.
    const a = Object.assign(document.createElement('a'), { download: `pinar-${day}.json`, href: URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: 'application/json' })) });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return T('Backup saved to your downloads');
  },
  canRead: () => chrome.permissions.contains(pages),
  allowRead: on => (on ? chrome.permissions.request(pages).catch(() => false) : chrome.permissions.remove(pages).then(gone => !gone, () => true)),
  shortcuts: async () => (await chrome.commands.getAll()).filter(c => c.shortcut || !/^space-/.test(c.name)).map(c => ({ what: COMMANDS[c.name] || c.description, key: c.shortcut })),
  changeShortcuts: () => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }),
  version: chrome.runtime.getManifest().version,
  chromeSync: () => chrome.tabs.create({ url: 'chrome://settings/syncSetup/advanced' }),
  welcome: () => chrome.tabs.create({ url: 'welcome.html' }),
  privacy: () => chrome.tabs.create({ url: `privacy.html#${T('en')}` }),
  summary: async (t, signal) => (await help?.summary(t, signal)) || '',
  // Gets the names and icons of pins that were never opened. They show up as they arrive.
  lookUp: async pins => lookup(pins, await loadIcons(), async list => {
    const { spaces } = await send({ op: 'view' }), icons = Object.fromEntries(list.filter(x => x.icon).map(x => [x.url, x.icon]));
    await saveIcons(icons, allPins({ spaces }).map(p => p.url));
    await send({ op: 'named', list: list.map(({ id, url, title }) => ({ id, url, title })) });
  }),
  pick: () => new Promise(done => {
    const f = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
    f.oncancel = () => done(null);
    f.onchange = async () => {
      const b = readBackup(await f.files[0].text()), d = new Date(b.saved);
      done({ ...b, date: Number.isNaN(+d) ? '' : d.toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' }) });
    };
    f.click();
  }),
};
const draw = mount(document.getElementById('app'), ask, host);
// Chrome 140 and later can say which side the panel is on. No event reports a change, so look while the tip is up.
const sideNow = async () => (await chrome.sidePanel.getLayout?.().catch(() => null))?.side;
let asked = 0, shown, waiting = false;
setInterval(async () => { if (waiting && await sideNow() !== shown) refresh(); }, 1500);
async function refresh() {
  const n = ++asked, v = await send({ op: 'view' });
  const side = await sideNow();
  if (n !== asked || !v) return;
  // New files with the old worker still running: restart the extension, at most once for each version.
  const { version } = chrome.runtime.getManifest();
  if (v.build !== version && localStorage.restarted !== version) { localStorage.restarted = version; chrome.runtime.reload(); return; }
  const first = document.getElementById('consent');
  document.getElementById('app').hidden = !!v.ask;
  if (v.ask) {
    if (first.hidden) { first.hidden = false; consent(first, () => send({ op: 'agree' })); }
    return;
  }
  first.hidden = true;
  shown = side;
  waiting = !!side && !!v.wantSide && v.wantSide !== side;
  draw({
    ...v, side, short: help?.short,
    wantSide: side && v.wantSide,
    spaces: v.spaces.map(s => ({ ...s, items: withIcons(s.items) })),
    ...Object.fromEntries(['tabs', 'closed', 'media'].map(k => [k, v[k].map(t => ({ ...t, icon: favicon(t) }))])),
  });
  help?.see({ ...v, pins: allPins({ spaces: v.spaces.filter(s => s.id === v.cur) }) });
}
chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch.icons) loadIcons().then(refresh); });
await loadIcons();
chrome.runtime.onMessage.addListener(m => { if (m.changed) refresh(); if (m.say && m.win === win) draw.say(m.say); });
refresh();
help = await helper({ send, act: draw.act, redraw: refresh });
refresh();
