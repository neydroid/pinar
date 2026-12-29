// Connects the saved tree of spaces to Chrome's real tabs.
// Each space appears in Chrome as one tab group per window. Pins and nested groups live only in the sidebar.
//   S  saved for good:        { spaces, last: { pinId: url the pin's tab was on }, side: the side the person wants, or null,
//                               prefs: see PREFS, closed: [{ id, title, url, space, at, idle }] newest first,
//                               sync: { on, by: this computer's id, seen: see sync.js, format, sent and got: times, others: [{ name, at, v }], error } }
//   agreed  when the person agreed to what the sidebar uses. Without it nothing below runs.
//   R  for this browser run:  { groups: { groupId: spaceId }, pins: { pinId: tabId }, cur: { windowId: spaceId },
//                               seen: { "windowId:spaceId": tabId }, wait: { pinId: url }, until, undo,
//                               info: { tabId: what to remember if it closes }, paused: { tabId: true },
//                               fresh: { tabId: true } new tabs still to be sorted }
import { COLORS, chromeColor, change, find, insert, pinsIn, groupsIn, makeSpace, spaceOf, makeBackup, readBackup, renew, uniqueName } from './core.js';
import { dirty, incoming, outgoing } from './sync.js';
import { T, Tn, setLang } from './lang.js';

const BUILD = '1.3.0'; // The version in manifest.json. The panel compares the two to spot an old worker still running.

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

// Settings with their allowed values. The first one is the default.
const PREFS = {
  archive: [0, 12, 24, 168], // Hours without use before a tab is put away. 0 is never.
  names: [true, false], sort: [false, true], hover: [false, true], // Shorter names, sorting new tabs, summaries while pointing.
  lang: ['auto', 'en', 'es'], // See lang.js.
};
const pref = k => (PREFS[k].includes(S.prefs?.[k]) ? S.prefs[k] : PREFS[k][0]);

let S, R;
let agreed = false; // Until the person agrees to what the sidebar uses (see consent.js), it looks at no tab and saves nothing.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const quiet = p => p.catch(() => undefined);

// Everything runs one at a time, so an event never sees a half-finished change.
let queue = boot().catch(console.error);
function run(fn) {
  const out = queue.then(() => (agreed ? fn() : undefined));
  queue = out.catch(console.error).then(save);
  return queue.then(() => out);
}
const on = (event, fn) => event.addListener((...a) => { run(() => fn(...a)).catch(() => {}); });

let savedS, savedR;
async function save() {
  if (!agreed) return;
  const s = JSON.stringify(S), r = JSON.stringify(R);
  if (s !== savedS) { savedS = s; await chrome.storage.local.set({ state: S }); }
  if (r !== savedR) { savedR = r; await chrome.storage.session.set({ run: R }); }
  if (S.sync?.on && !sending && dirty(S.spaces, S.sync.seen)) sending = setTimeout(() => { run(sendOut).catch(() => {}); }, 3000); // A few changes in a row go out together.
  tell();
}
// Sync between computers. Chrome carries the data; see sync.js.
let sending;
async function sendOut() {
  clearTimeout(sending);
  sending = null;
  if (!S.sync?.on) return;
  await takeIn(); // Changes from elsewhere come first, so nothing is overwritten unseen.
  const stored = await chrome.storage.sync.get(), me = `d.${S.sync.by}`, v = chrome.runtime.getManifest().version;
  const write = async tight => {
    const o = await outgoing(S.spaces, S.sync.seen, stored, S.sync.by, Date.now(), tight);
    // Say hello at first, with every change and twice a day.
    if (Object.keys(o.set).length || stored[me]?.v !== v || Date.now() - stored[me].at > 12 * 3600e3) o.set[me] = { name: await computer(), at: Date.now(), v };
    if (o.remove.length) await chrome.storage.sync.remove(o.remove);
    if (Object.keys(o.set).length) { await chrome.storage.sync.set(o.set); S.sync.sent = Date.now(); }
    S.sync.seen = o.seen;
    S.sync.error = '';
  };
  try {
    await write(false).catch(e => { if (!/QUOTA_BYTES/i.test(e.message)) throw e; return write(true); });
  } catch (e) {
    console.warn('Sync:', e.message);
    S.sync.error = /QUOTA_BYTES/i.test(e.message) ? 'full' : 'wait'; // Too many changes in a short time: the next alarm tries again.
  }
}
const computer = async () => ({ mac: 'Mac', win: 'Windows PC', cros: 'Chromebook', linux: 'Linux computer' })[(await chrome.runtime.getPlatformInfo()).os] || 'Computer';
async function takeIn() {
  if (!S.sync?.on) return;
  if (S.sync.format !== 2) Object.assign(S.sync, { format: 2, seen: {} }); // 0.9.0 kept these differently. Start over by merging.
  const stored = await chrome.storage.sync.get();
  S.sync.others = Object.keys(stored).filter(k => k.startsWith('d.') && k !== `d.${S.sync.by}`).map(k => stored[k]).sort((a, b) => b.at - a.at).slice(0, 8);
  const r = await incoming(S, S.sync.seen, stored, S.sync.by, Date.now());
  S.sync.seen = r.seen;
  if (!r.changed) return;
  S.sync.got = Date.now();
  R.undo = null; // It would also undo what came from the other computer.
  const now = id => r.moved[id] || (r.gone.includes(id) ? S.spaces[0].id : id);
  for (const w in R.cur) R.cur[w] = now(R.cur[w]);
  for (const g in R.groups) if (r.moved[R.groups[g]]) R.groups[g] = now(R.groups[g]);
  for (const c of S.closed || []) c.space = now(c.space);
  for (const id of Object.keys(R.pins)) if (!find(S, id)) forget(id);
  await rehome();
  await paintGroups();
  await settle(Object.keys(R.pins));
}
let telling;
function tell() {
  clearTimeout(telling);
  telling = setTimeout(() => quiet(chrome.runtime.sendMessage({ changed: true })), 30);
}

// Chrome refuses tab changes for a moment while someone drags a tab.
async function retry(fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i > 20 || !/cannot be edited|dragging/i.test(e.message)) throw e;
      await sleep(100);
    }
  }
}

async function boot() {
  agreed = !!(await chrome.storage.local.get('agreed')).agreed;
  if (!agreed) return;
  S = (await chrome.storage.local.get('state')).state;
  R = (await chrome.storage.session.get('run')).run;
  setLang(S?.prefs?.lang);
  if (S && R) return;
  // Browser start, install or update: tab ids are new, so match everything again.
  await sleep(800);
  const first = !S;
  S ||= { spaces: [], last: {} };
  R = { groups: {}, pins: {}, cur: {}, seen: {}, wait: { ...S.last }, until: Date.now() + 60000 };
  for (const g of await chrome.tabGroups.query({})) await adopt(g.id);
  if (!S.spaces.length) S.spaces.push({ ...makeSpace(S, T('Home'), 'green'), art: 'pinar' });
  for (const w of await chrome.windows.getAll({ windowTypes: ['normal'], populate: true })) {
    if (w.incognito) continue;
    const active = w.tabs.find(t => t.active);
    R.cur[w.id] = R.groups[active?.groupId] || (first && S.spaces.find(s => s.name === T('Home'))?.id) || S.spaces[0].id;
    for (const t of w.tabs) { await rebind(t); remember(t); }
    const loose = w.tabs.filter(t => t.groupId < 0 && !t.pinned).map(t => t.id);
    if (loose.length) await quiet(group(w.id, R.cur[w.id], loose));
  }
  if (S.sync?.on) await quiet(takeIn());
  await save();
}

// Chrome does not say what a closed tab was, so note it while the tab is open.
function remember(t) {
  R.info ||= {};
  const url = t.pendingUrl || t.url || '';
  if (t.incognito || !/^(https?|file|chrome):/.test(url) || url.startsWith('chrome://newtab')) delete R.info[t.id];
  else R.info[t.id] = { title: (t.title || url).slice(0, 300), url, space: R.groups[t.groupId] || curOf(t.windowId) };
}
function addClosed(x, idle) {
  if (!x || !/^(https?|file):/.test(x.url)) return; // Extensions cannot count on reopening Chrome's own pages.
  const n = {};
  S.closed = [{ id: `c${Math.random().toString(36).slice(2, 10)}`, ...x, at: Date.now(), ...(idle ? { idle: true } : {}) }, ...(S.closed || []).filter(c => c.url !== x.url || c.space !== x.space)]
    .filter(c => (n[c.space] = (n[c.space] || 0) + 1) <= 40).slice(0, 400);
}
// Closes loose tabs nobody has looked at for a while. They stay in the list of recently closed tabs.
async function putAway() {
  const hours = pref('archive'), before = Date.now() - hours * 3600e3;
  if (!hours) return;
  for (const t of await chrome.tabs.query({ active: false, audible: false, pinned: false, windowType: 'normal' })) {
    if (t.incognito || !(t.lastAccessed < before) || pinOf(t.id) || !R.info?.[t.id] || !/^(https?|file):/.test(t.url) || R.paused?.[t.id]) continue;
    const x = R.info[t.id];
    delete R.info[t.id]; // So the closing itself does not add it a second time.
    if (await chrome.tabs.remove(t.id).then(() => true, () => false)) addClosed(x, true);
  }
}

// Tabs sorted into a group leave the list when they close. This catches those lost in a restart.
function dropGone() {
  if (Date.now() < R.until) return;
  for (const s of S.spaces) for (const p of pinsIn(s.items)) if (p.temp && !R.pins[p.id]) { const f = find(S, p.id); f.list.splice(f.i, 1); forget(p.id); }
}

// Runs inside a page: its main text.
function pageText() {
  const el = document.querySelector('main,article,[role=main]'), all = document.body?.innerText || '', main = el?.innerText || '';
  return (main.length > 400 ? main : all).slice(0, 12000);
}
// Reads open tabs, if the person allowed it. Never wakes a sleeping tab.
async function readTab(t) {
  if (t.discarded || t.status !== 'complete' || !/^(https?|file):/.test(t.url)) return '';
  const job = quiet(chrome.scripting.executeScript({ target: { tabId: t.id }, func: pageText }));
  return (await Promise.race([job, sleep(2500)]))?.[0]?.result || '';
}
async function readTabs(tabs) {
  const may = await chrome.permissions.contains({ origins: ['<all_urls>'] });
  return Promise.all(tabs.map(async (t, i) => ({ id: `t${t.id}`, title: t.title, url: t.url, at: t.lastAccessed, open: true, text: may && i < 8 ? await readTab(t) : '' })));
}

// Runs inside a page: pauses what plays, or resumes only what this paused.
function toggleSound(play) {
  if (play) { for (const m of globalThis.spacesPaused || []) m.play().catch(() => {}); globalThis.spacesPaused = []; return 0; }
  const on = [...document.querySelectorAll('video,audio')].filter(m => !m.paused && !m.ended);
  for (const m of on) m.pause();
  if (on.length) globalThis.spacesPaused = on;
  return on.length;
}

const pinOf = tabId => Object.keys(R.pins).find(p => R.pins[p] === tabId);
const pinSpace = id => find(S, id)?.space.id;
const curOf = win => (spaceOf(S, R.cur[win]) ? R.cur[win] : (R.cur[win] = S.spaces[0].id));

// After a restart, reconnects a restored tab to the pin it belonged to.
async function rebind(t) {
  if (Date.now() > R.until || pinOf(t.id)) return;
  const url = t.pendingUrl || t.url, sp = R.groups[t.groupId];
  if (!url) return;
  const p = Object.keys(R.wait).find(id => R.wait[id] === url && !R.pins[id] && find(S, id) && (!sp || pinSpace(id) === sp));
  if (p) { R.pins[p] = t.id; delete R.wait[p]; }
}

// Decides which space a Chrome tab group stands for, making a space for a group we have never seen.
async function adopt(gid) {
  if (R.groups[gid]) return R.groups[gid];
  const g = await quiet(chrome.tabGroups.get(gid));
  if (!g) return;
  const same = S.spaces.filter(s => (g.title ? s.name === g.title : s.auto));
  let s = same.find(x => chromeColor(x.color) === g.color) || (g.title ? same[0] : undefined);
  if (!s) {
    s = makeSpace(S, g.title || T('New space'), g.color);
    if (!g.title) s.auto = true; // Unnamed so far. Takes the group's name once it has one.
    S.spaces.push(s);
  }
  return (R.groups[gid] = s.id);
}

const tabsIn = async (win, space) =>
  (await chrome.tabs.query({ windowId: win })).filter(t => R.groups[t.groupId] === space);

async function group(win, space, tabIds) {
  const s = spaceOf(S, space);
  const all = await chrome.tabGroups.query({ windowId: win });
  const g = all.find(x => R.groups[x.id] === space);
  if (g) return retry(() => chrome.tabs.group({ groupId: g.id, tabIds }));
  const id = await retry(() => chrome.tabs.group({ createProperties: { windowId: win }, tabIds }));
  R.groups[id] = space;
  await quiet(chrome.tabGroups.update(id, { title: s.auto ? '' : s.name, color: chromeColor(s.color) }));
  return id;
}

async function open(win, space, url, active = true) {
  const t = await retry(() => chrome.tabs.create({ windowId: win, active, ...(url ? { url } : {}) }));
  await group(win, space, [t.id]);
  if (active) { R.cur[win] = space; R.seen[`${win}:${space}`] = t.id; }
  return t;
}

async function focus(tabId) {
  const t = await quiet(chrome.tabs.update(tabId, { active: true }));
  if (t) await quiet(chrome.windows.update(t.windowId, { focused: true }));
  if (t && R.groups[t.groupId] && R.groups[t.groupId] !== R.cur[t.windowId]) {
    R.cur[t.windowId] = R.groups[t.groupId];
    await fold(t.windowId, R.cur[t.windowId]);
  }
  return t;
}

async function go(win, space) {
  if (!spaceOf(S, space)) return;
  const old = curOf(win), mine = await tabsIn(win, space);
  R.cur[win] = space;
  const t = mine.find(x => x.id === R.seen[`${win}:${space}`]) || mine[0];
  if (t) await retry(() => chrome.tabs.update(t.id, { active: true })); else await open(win, space);
  if (old !== space) {
    const blank = (await tabsIn(win, old)).filter(x => x.url === 'chrome://newtab/' && !x.pendingUrl && !pinOf(x.id));
    if (blank.length) await quiet(chrome.tabs.remove(blank.map(x => x.id)));
  }
  await fold(win, space);
}
// Leaves only this space's group open in Chrome's tab bar.
async function fold(win, space) {
  for (const g of await chrome.tabGroups.query({ windowId: win })) {
    const hide = R.groups[g.id] !== space;
    if (R.groups[g.id] && g.collapsed !== hide) await quiet(chrome.tabGroups.update(g.id, { collapsed: hide }));
  }
}

// Closes tabs but stays in the same space, and never closes the window with its last tab.
async function close(ids) {
  const gone = new Set(ids);
  for (const id of ids) {
    const t = await quiet(chrome.tabs.get(id));
    if (!t?.active) continue;
    const space = R.groups[t.groupId] || curOf(t.windowId);
    const all = await tabsIn(t.windowId, space), i = all.findIndex(x => x.id === id);
    const next = [...all.slice(i + 1), ...all.slice(0, Math.max(i, 0)).reverse()].find(x => !gone.has(x.id));
    if (next) await quiet(chrome.tabs.update(next.id, { active: true })); else await open(t.windowId, space);
  }
  if (ids.length) await retry(() => chrome.tabs.remove(ids));
}

function forget(pinId) { delete R.pins[pinId]; delete S.last[pinId]; delete R.wait[pinId]; }

async function openPin(win, id, active = true) {
  const f = find(S, id);
  if (!f) return;
  if (R.pins[id]) {
    if (!active) return;
    if (await focus(R.pins[id])) return;
    forget(id);
  }
  const was = curOf(win), t = await open(win, f.space.id, f.node.url, active);
  if (active && was !== f.space.id) await fold(win, f.space.id);
  R.pins[id] = t.id;
  S.last[id] = f.node.url;
}

async function pinTab(tabId, to) {
  const t = await quiet(chrome.tabs.get(tabId));
  if (!t || pinOf(tabId)) return {};
  const url = t.pendingUrl || t.url, id = Math.random().toString(36).slice(2, 10);
  const node = { id, title: t.title || url, url };
  if (!insert(S, node, to || { space: R.groups[t.groupId] || curOf(t.windowId) })) return {};
  R.pins[id] = tabId;
  S.last[id] = url;
  await settle([id]);
  return { toast: T('{0} pinned', node.title) };
}

// Puts the open tabs of these pins into the Chrome group of the space that holds the pin.
async function settle(ids) {
  for (const id of ids) {
    const t = R.pins[id] && await quiet(chrome.tabs.get(R.pins[id])), sp = pinSpace(id);
    if (t && sp && R.groups[t.groupId] !== sp) await leave(t, sp);
  }
}
// Moves a tab to another space. If it was in front, its old space stays in front.
async function leave(t, space) {
  const from = R.groups[t.groupId] || curOf(t.windowId);
  if (t.active) {
    const next = (await tabsIn(t.windowId, from)).find(x => x.id !== t.id);
    if (next) await quiet(chrome.tabs.update(next.id, { active: true })); else await open(t.windowId, from);
  }
  await group(t.windowId, space, [t.id]);
}

// Everything the quick search can jump to.
async function everything(win) {
  const items = [], seen = {}, path = {};
  const walk = (list, place) => list.forEach(n => { if (n.items) walk(n.items, `${place} › ${n.name}`); else path[n.id] = place; });
  for (const s of S.spaces) walk(s.items, s.name);
  for (const t of await chrome.tabs.query({ windowType: 'normal' })) {
    const p = pinOf(t.id), info = { open: true, here: t.active && t.windowId === win, at: t.lastAccessed };
    if (p) seen[p] = info;
    else if (!t.incognito) items.push({ kind: 'tab', id: `t${t.id}`, title: t.title || t.pendingUrl || T('New tab'), url: t.url, place: spaceOf(S, R.groups[t.groupId])?.name, mine: t.windowId === win && R.groups[t.groupId] === curOf(win), ...info });
  }
  for (const s of S.spaces) {
    items.push(...groupsIn(s.items).map(({ g }) => ({ kind: 'group', id: g.id, title: g.name, color: g.color, icon: g.icon, place: s.name, to: { space: s.id, parent: g.id }, n: pinsIn(g.items).length })));
    for (const p of pinsIn(s.items)) items.push({ kind: 'pin', id: p.id, title: p.title, url: p.url, mark: p.mark, place: path[p.id], ...seen[p.id] });
    items.push({ kind: 'space', id: s.id, title: s.name, color: s.color, here: s.id === curOf(win) });
  }
  for (const c of S.closed || []) items.push({ kind: 'closed', id: c.id, title: c.title, url: c.url, place: spaceOf(S, c.space)?.name, at: c.at });
  return items;
}

// Where a tab can be sent: every space, and every group in it.
const places = () => S.spaces.flatMap(s => [{ kind: 'space', id: s.id, title: s.name, color: s.color, to: { space: s.id } },
  ...groupsIn(s.items).map(({ g }) => ({ kind: 'group', id: g.id, title: g.name, color: g.color, icon: g.icon, place: s.name, to: { space: s.id, parent: g.id } }))]);

// Finds a home for Chrome groups whose space is gone: the space with the same name, or the one in front.
async function rehome() {
  for (const g of await chrome.tabGroups.query({})) {
    if (spaceOf(S, R.groups[g.id])) continue;
    delete R.groups[g.id];
    const same = g.title && S.spaces.find(s => s.name === g.title);
    if (same) R.groups[g.id] = same.id;
    else {
      const ids = (await chrome.tabs.query({ groupId: g.id })).map(t => t.id);
      if (ids.length) await quiet(group(g.windowId, curOf(g.windowId), ids));
    }
  }
}
async function restore(spaces, mode) {
  if (mode === 'add') {
    for (const s of spaces) S.spaces.push({ ...s, id: renew([s])[0].id, name: uniqueName(S, s.name), items: renew(s.items) });
    return;
  }
  const names = Object.fromEntries(S.spaces.map(s => [s.id, s.name]));
  S.spaces = spaces;
  for (const w in R.cur) if (!spaceOf(S, R.cur[w])) R.cur[w] = (S.spaces.find(s => s.name === names[R.cur[w]]) || S.spaces[0]).id;
  for (const id of Object.keys(R.pins)) if (!find(S, id)) delete R.pins[id];
  S.last = Object.fromEntries(Object.entries(S.last).filter(([id]) => R.pins[id]));
  await rehome();
  // After a reinstall, tabs that are already open connect to their restored pins.
  R.wait = Object.fromEntries(S.spaces.flatMap(s => pinsIn(s.items)).map(p => [p.id, p.url]));
  R.until = Date.now() + 10000;
  for (const t of await chrome.tabs.query({ windowType: 'normal' })) {
    await rebind(t);
    if (pinOf(t.id)) S.last[pinOf(t.id)] = t.url;
  }
  R.wait = {};
  await paintGroups();
  await settle(Object.keys(R.pins));
}

async function view(win) {
  const cur = curOf(win), tabs = await chrome.tabs.query({ windowId: win }), active = tabs.find(t => t.active);
  const loud = (await chrome.tabs.query({ windowType: 'normal' })).filter(t => !t.incognito && (t.audible || R.paused?.[t.id]));
  return {
    sync: { on: !!S.sync?.on, sent: S.sync?.sent, got: S.sync?.got, others: S.sync?.others || [], error: S.sync?.error },
    prefs: Object.fromEntries(Object.keys(PREFS).map(k => [k, pref(k)])),
    closed: (S.closed || []).filter(c => c.space === cur),
    media: loud.map(t => ({ id: `t${t.id}`, title: t.title, url: t.url, muted: !!t.mutedInfo?.muted, paused: !!R.paused?.[t.id] })),
    build: BUILD, wantSide: S.side === undefined ? 'left' : S.side,
    cur, spaces: S.spaces, open: Object.fromEntries(Object.keys(R.pins).map(p => [p, true])),
    act: active ? pinOf(active.id) || `t${active.id}` : null,
    tabs: tabs.filter(t => !pinOf(t.id) && (R.groups[t.groupId] === cur || !R.groups[t.groupId]))
      .map(t => ({ id: `t${t.id}`, title: t.title || t.pendingUrl || T('New tab'), url: t.url, ...(R.fresh?.[t.id] ? { fresh: true, loading: t.status !== 'complete' } : {}) })),
  };
}

async function handle(m) {
  const { win } = m, tabId = /^t\d+$/.test(m.id) ? +m.id.slice(1) : null;
  const more = {}; // Extra facts undo needs.
  const before = { spaces: S.spaces, last: S.last, pins: R.pins,
    // These two can move many tabs between spaces, so undo also needs to know where each tab was.
    ...(['import', 'removeSpace', 'sorted', 'many'].includes(m.op) ? { cur: R.cur, where: Object.fromEntries((await chrome.tabs.query({})).map(t => [t.id, R.groups[t.groupId]])) } : {}) }, was = JSON.stringify(before);
  let r = {};
  switch (m.op) {
    case 'view': return view(win);
    case 'find': return m.places ? places() : everything(win);
    case 'export': return makeBackup(S);
    case 'import': {
      const b = readBackup(JSON.stringify({ app: 'spaces-sidebar', spaces: m.spaces }));
      if (b.error) return {};
      await restore(b.spaces, m.mode);
      r = { toast: m.mode === 'add' ? T('Backup added') : T('Backup restored') };
      break;
    }
    case 'side': // Chrome lets extensions read the panel's side but not set it, so this opens the setting.
      S.side = m.side;
      await open(win, curOf(win), 'chrome://settings/?search=side+panel+position');
      break;
    case 'keepSide': S.side = null; break;
    case 'goGroup': { const f = find(S, m.id); if (f) { f.node.open = true; for (let p = f.parent; p; p = find(S, p.id).parent) p.open = true; await go(win, f.space.id); } break; }
    case 'goNumber': if (S.spaces[m.n - 1]) await go(win, S.spaces[m.n - 1].id); break;
    case 'prefs': for (const k in m.set) if (PREFS[k]?.includes(m.set[k])) S.prefs = { ...S.prefs, [k]: m.set[k] }; setLang(pref('lang')); if (m.set.archive) await putAway(); break;
    case 'sync':
      S.sync = m.on ? { by: Math.random().toString(36).slice(2, 10), ...S.sync, on: true, seen: S.sync?.seen || {} } : { ...S.sync, on: false };
      if (m.on) await sendOut();
      break;
    case 'syncNow': await sendOut(); break;
    case 'reopen': {
      const c = S.closed?.find(x => x.id === m.id);
      if (!c) return {};
      S.closed = S.closed.filter(x => x !== c);
      const to = spaceOf(S, c.space) ? c.space : curOf(win), was = curOf(win);
      await open(win, to, c.url);
      if (was !== to) await fold(win, to);
      break;
    }
    case 'read': {
      const tabs = m.space ? (await tabsIn(win, m.space)).sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0)).filter(t => /^(https?|file):/.test(t.url)).slice(0, 20)
        : (await Promise.all(m.ids.map(id => quiet(chrome.tabs.get(R.pins[id] || +id.slice(1) || -1))))).filter(Boolean);
      const out = await readTabs(tabs), shut = m.space ? pinsIn(spaceOf(S, m.space).items).filter(p => !R.pins[p.id]).slice(0, 20) : [];
      return [...out, ...shut.map(p => ({ id: p.id, title: p.title, url: p.url }))];
    }
    case 'sorted': { // The panel decided where a new tab belongs, or that it stays.
      delete R.fresh?.[tabId];
      const t = await quiet(chrome.tabs.get(tabId));
      if (!m.to || !t || pinOf(tabId) || t.url !== m.url || !spaceOf(S, m.to.space) || (m.to.parent && !find(S, m.to.parent))) return {};
      const from = R.groups[t.groupId];
      if (from !== m.to.space) {
        await group(t.windowId, m.to.space, [tabId]);
        if (t.active) { R.cur[t.windowId] = m.to.space; R.seen[`${t.windowId}:${m.to.space}`] = tabId; await fold(t.windowId, m.to.space); }
      }
      if (m.to.parent) {
        const id = Math.random().toString(36).slice(2, 10);
        insert(S, { id, title: t.title, url: t.url, temp: true }, m.to);
        R.pins[id] = tabId;
        S.last[id] = t.url;
      }
      r = { toast: T('Moved to {0}', m.name || T('its place')) };
      break;
    }
    case 'make': {
      r = change(S, m.space ? { op: 'newSpace', name: m.name, color: Object.keys(COLORS).find(c => !S.spaces.some(s => chromeColor(s.color) === c)) } : { op: 'newGroup', name: m.name, color: 'blue', icon: 'folder', to: { space: curOf(win) } });
      if (m.space) await go(win, r.id);
      return {};
    }
    case 'many': { // One command for several tabs, from the search.
      const tabs = (await Promise.all(m.ids.map(id => quiet(chrome.tabs.get(R.pins[id] || +id.slice(1) || -1))))).filter(Boolean), n = tabs.length;
      if (!tabs.length) return {};
      if (m.what === 'mute') { for (const t of tabs) await quiet(chrome.tabs.update(t.id, { muted: true })); return { note: Tn(n, '{0} tab muted', '{0} tabs muted') }; }
      if (m.what === 'close') { more.reopen = tabs.filter(t => /^(https?|file):/.test(t.url)).map(t => ({ url: t.url, space: R.groups[t.groupId], pin: pinOf(t.id) })); await close(tabs.map(t => t.id)); }
      else if (m.what === 'pin') for (const t of tabs) await pinTab(t.id, m.to);
      else for (const t of tabs) {
        const p = pinOf(t.id);
        if (p) { change(S, { op: 'move', id: p, to: m.to }); await settle([p]); } else if (m.to.parent) await pinTab(t.id, m.to); else if (R.groups[t.groupId] !== m.to.space) await leave(t, m.to.space);
      }
      r = { toast: { close: Tn(n, '{0} tab closed', '{0} tabs closed'), pin: Tn(n, '{0} tab pinned', '{0} tabs pinned'), move: Tn(n, '{0} tab moved', '{0} tabs moved') }[m.what] };
      break;
    }
    case 'clearClosed': S.closed = (S.closed || []).filter(c => c.space !== curOf(win)); break;
    case 'mute': { const t = await quiet(chrome.tabs.get(tabId)); if (t) await quiet(chrome.tabs.update(tabId, { muted: !t.mutedInfo?.muted })); break; }
    case 'pause': case 'play': {
      const out = await quiet(chrome.scripting.executeScript({ target: { tabId, allFrames: true }, func: toggleSound, args: [m.op === 'play'] }));
      if (m.op === 'play') delete R.paused?.[tabId];
      else if (out?.some(x => x.result)) R.paused = { ...R.paused, [tabId]: true };
      else return { note: T('This page can’t be paused from here. You can mute it instead.') };
      break;
    }
    case 'send': { // Moves a tab or a pin to a space or into a group.
      const p = pinOf(tabId);
      if (p) return handle({ op: 'move', id: p, to: m.to, win, away: m.away });
      return handle(m.to.parent ? { op: 'pinTab', id: m.id, to: m.to, win, away: m.away } : { op: 'moveTab', id: m.id, space: m.to.space, win });
    }
    case 'go': await go(win, m.space); break;
    case 'newTab': await open(win, curOf(win)); break;
    case 'openTab': await focus(tabId); break;
    case 'closeTab': await close([tabId]); break;
    case 'openPin': await openPin(win, m.id); break;
    case 'closePin': if (R.pins[m.id]) await close([R.pins[m.id]]); break;
    case 'pinTab': r = await pinTab(tabId, m.to); break;
    case 'moveTab': {
      const t = await quiet(chrome.tabs.get(tabId));
      if (t && spaceOf(S, m.space) && R.groups[t.groupId] !== m.space) await leave(t, m.space);
      break;
    }
    case 'organize': { // An approved plan: make the new groups and pin the tabs inside them.
      let n = 0;
      if (!spaceOf(S, m.space)) return {};
      for (const g of m.groups) {
        const parent = g.id ? find(S, g.id)?.node.items && g.id : change(S, { ...g, id: undefined, op: 'newGroup', to: { space: m.space } }).id;
        const had = n;
        for (const id of parent ? g.tabs : []) if ((await pinTab(+id.slice(1), { space: m.space, parent })).toast) n++;
        if (parent && !g.id && n === had) change(S, { op: 'remove', id: parent }); // Its tabs were closed in the meantime.
      }
      if (n) r = { toast: Tn(n, '{0} tab organized', '{0} tabs organized') };
      break;
    }
    case 'repin': {
      const t = await quiet(chrome.tabs.get(R.pins[m.id])), f = find(S, m.id);
      if (t && f) { Object.assign(f.node, { url: t.url, title: t.title }); r = { toast: T('{0} is now the pinned page', t.title) }; }
      break;
    }
    case 'openAll': case 'closeAll': {
      const ids = pinsIn(find(S, m.id)?.node.items || []).map(p => p.id);
      if (m.op === 'openAll') for (const id of ids) await openPin(win, id, false);
      else await close(ids.map(id => R.pins[id]).filter(Boolean));
      break;
    }
    case 'undo':
      if (!R.undo) return {};
      { const u = JSON.parse(R.undo), ids = new Set((await chrome.tabs.query({})).map(t => t.id));
        S.spaces = u.spaces;
        S.last = u.last;
        // A pin opened or closed since then keeps its present state.
        R.pins = Object.fromEntries(Object.entries({ ...u.pins, ...R.pins }).filter(([p, t]) => ids.has(t) && find(S, p)));
        R.undo = null;
        for (const w in u.cur) if (R.cur[w]) R.cur[w] = u.cur[w];
        for (const t of u.where ? await chrome.tabs.query({}) : []) {
          const s = u.where[t.id];
          if (spaceOf(S, s) && R.groups[t.groupId] !== s) await quiet(group(t.windowId, s, [t.id]));
        }
        await rehome();
        await paintGroups();
        await settle(Object.keys(R.pins));
        for (const x of u.reopen || []) {
          if (x.pin) await openPin(win, x.pin, false); else await open(win, spaceOf(S, x.space) ? x.space : curOf(win), x.url, false);
          S.closed = (S.closed || []).filter(c => c.url !== x.url || c.space !== x.space);
        }
        dropGone(); }
      return {};
    case 'editPin': {
      const old = find(S, m.id)?.node.url;
      r = change(S, m);
      if (!r.toast) break;
      // If its tab is still on the old link, go to the new one. A tab that has moved on is left alone.
      const t = R.pins[m.id] && await quiet(chrome.tabs.get(R.pins[m.id]));
      if (t && (t.pendingUrl || t.url) === old) await quiet(chrome.tabs.update(t.id, { url: find(S, m.id).node.url }));
      break;
    }
    default: {
      r = change(S, m);
      if (!r.ok) return {};
      if (m.op === 'removeSpace') {
        // Its open tabs move to the neighbour space instead of closing.
        for (const w of await chrome.windows.getAll({ windowTypes: ['normal'] })) {
          const ids = (await tabsIn(w.id, m.id)).map(t => t.id);
          if (R.cur[w.id] === m.id) R.cur[w.id] = r.next;
          if (ids.length) await group(w.id, r.next, ids);
        }
        for (const g in R.groups) if (R.groups[g] === m.id) delete R.groups[g];
      }
      for (const id of Object.keys(R.pins)) if (!find(S, id)) forget(id); // Unpinned: the open tab becomes a normal tab.
      if (m.op === 'editSpace') await paintGroups();
      if (m.op === 'move') await settle(pinsIn([find(S, m.id).node]).map(p => p.id));
      if (m.op === 'newSpace') await go(win, r.id);
    }
  }
  if (r.toast) R.undo = JSON.stringify({ ...JSON.parse(was), ...more });
  if (r.toast && m.away) quiet(chrome.runtime.sendMessage({ say: r.toast, win })); // Asked for in the search popup: the sidebar shows it.
  return r;
}
async function paintGroups() {
  for (const g of await chrome.tabGroups.query({})) {
    const s = spaceOf(S, R.groups[g.id]);
    if (s && !s.auto && (g.title !== s.name || g.color !== chromeColor(s.color))) await quiet(chrome.tabGroups.update(g.id, { title: s.name, color: chromeColor(s.color) }));
  }
}

chrome.runtime.onMessage.addListener((m, from, reply) => {
  if (from.id !== chrome.runtime.id || !m.op) return;
  if (m.op === 'agree') {
    queue = queue.then(async () => { if (agreed) return; await chrome.storage.local.set({ agreed: Date.now() }); await boot(); }).catch(console.error).then(tell);
    void queue.then(() => reply({}));
    return true;
  }
  const job = m.op === 'view' ? (queue = queue.then(() => (agreed ? handle(m) : Promise.resolve({ ask: true, build: BUILD })).then(reply, e => { console.error(e); reply(null); }))) : run(() => handle(m)).then(reply, e => { console.error(e); reply({}); });
  void job;
  return true;
});

// Shows the search as the toolbar button's popup, which takes the keyboard straight away. A click on the button still
// opens the sidebar, because the popup is only set for this moment.
async function search(extra = '') {
  await queue;
  if (!agreed) { await chrome.tabs.create({ url: 'welcome.html' }); return; }
  const w = await chrome.windows.getLastFocused({ windowTypes: ['normal'] }), page = `search.html?win=${w.id}${extra}`;
  try {
    await chrome.action.setPopup({ popup: page });
    await chrome.action.openPopup({ windowId: w.id });
  } catch { // Older Chrome, or no toolbar to attach to.
    const width = 460, height = 520;
    await chrome.windows.create({ url: page, type: 'popup', width, height, left: Math.round(w.left + (w.width - width) / 2), top: w.top + 90 });
  } finally { await chrome.action.setPopup({ popup: '' }); }
}

chrome.storage.onChanged.addListener((ch, area) => {
  if (area === 'sync' && Object.keys(ch).some(k => /^[npd]\./.test(k))) run(takeIn).catch(() => {});
});
chrome.alarms.create('tidy', { periodInMinutes: 10 });
chrome.alarms.onAlarm.addListener(() => { run(async () => { dropGone(); await putAway(); if (S.sync?.on) await sendOut(); }).catch(() => {}); });
chrome.runtime.onInstalled.addListener(async ({ reason }) => { await queue; if (reason === 'install' && !agreed) await chrome.tabs.create({ url: 'welcome.html' }); });

chrome.commands.onCommand.addListener((cmd, tab) => {
  if (cmd === 'search') { search().catch(console.error); return; }
  if (cmd === 'move-tab') {
    void (async () => { tab ||= (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0]; if (tab) await search(`&move=t${tab.id}`); })().catch(console.error);
    return;
  }
  run(async () => {
    tab ||= (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
    if (!tab) return;
    if (/^space-\d$/.test(cmd)) return handle({ op: 'goNumber', n: +cmd.at(-1), win: tab.windowId });
    if (cmd === 'pin-tab') {
      const p = pinOf(tab.id);
      return p ? handle({ op: 'remove', id: p, win: tab.windowId }) : handle({ op: 'pinTab', id: `t${tab.id}`, win: tab.windowId });
    }
    const n = S.spaces.length, i = S.spaces.findIndex(s => s.id === curOf(tab.windowId));
    return go(tab.windowId, S.spaces[(i + (cmd === 'next-space' ? 1 : -1) + n) % n].id);
  }).catch(() => {});
});

on(chrome.tabs.onCreated, async t => {
  await sleep(120); // Links opened from a grouped tab join that group on their own.
  t = await quiet(chrome.tabs.get(t.id));
  if (!t || t.incognito) return;
  if (t.groupId >= 0) await adopt(t.groupId);
  await rebind(t);
  remember(t);
  if (pref('sort') && !pinOf(t.id) && Date.now() > R.until) R.fresh = { ...R.fresh, [t.id]: true };
  if (t.groupId >= 0 || t.pinned) return;
  const w = await quiet(chrome.windows.get(t.windowId));
  if (w?.type === 'normal') await group(t.windowId, pinOf(t.id) ? pinSpace(pinOf(t.id)) : curOf(t.windowId), [t.id]);
});
on(chrome.tabs.onUpdated, async (id, ch, tab) => {
  if (ch.status === 'complete' || ch.title) { // A pin with a new link takes the new page's title.
    const f = pinOf(id) && find(S, pinOf(id));
    if (f?.node.temp && tab.title) f.node.title = tab.title;
    if (f?.node.fresh && tab.status === 'complete' && tab.title && !/^(https?:\/\/|about:)/.test(tab.title)) { f.node.title = tab.title; delete f.node.fresh; }
  }
  if (ch.groupId >= 0) await adopt(ch.groupId);
  if (ch.status === 'complete' && R.fresh?.[id]) tell();
  if (ch.url || ch.title || ch.groupId >= 0) remember(tab);
  if (ch.audible || ch.url) delete R.paused?.[id];
  if (!ch.url) return;
  const p = pinOf(id);
  if (p) { S.last[p] = ch.url; const f = find(S, p); if (f?.node.temp) f.node.url = ch.url; }
  else if (Date.now() < R.until) { const t = await quiet(chrome.tabs.get(id)); if (t) await rebind(t); }
});
on(chrome.tabs.onActivated, async ({ tabId, windowId }) => {
  const t = await quiet(chrome.tabs.get(tabId));
  if (!t || t.groupId < 0) return;
  const s = await adopt(t.groupId);
  if (s && t.active) { R.cur[windowId] = s; R.seen[`${windowId}:${s}`] = tabId; }
});
on(chrome.tabs.onRemoved, async (id, { isWindowClosing, windowId }) => {
  const p = pinOf(id), x = R.info?.[id];
  delete R.info?.[id];
  delete R.paused?.[id];
  delete R.fresh?.[id];
  // When the last window closes, Chrome is quitting and will bring its tabs back.
  if (!p && !(isWindowClosing && !(await chrome.windows.getAll({ windowTypes: ['normal'] })).some(w => w.id !== windowId))) addClosed(x);
  if (!p) return;
  delete R.pins[p];
  const f = find(S, p);
  if (f?.node.temp && !isWindowClosing) { f.list.splice(f.i, 1); addClosed(x); }
  if (!isWindowClosing) delete S.last[p]; // Kept when quitting, so a restart can match the tab again.
});
on(chrome.tabs.onReplaced, async (now, old) => { const p = pinOf(old); if (p) R.pins[p] = now; });
on(chrome.tabs.onMoved, async () => {});
on(chrome.tabs.onAttached, async () => {});
on(chrome.tabGroups.onCreated, async g => { await adopt(g.id); });
on(chrome.tabGroups.onRemoved, async g => { delete R.groups[g.id]; });
on(chrome.tabGroups.onUpdated, async ({ id }) => {
  // Renamed or recolored in Chrome itself: the space follows.
  const g = await quiet(chrome.tabGroups.get(id)), s = g && spaceOf(S, await adopt(id));
  if (!s) return;
  const m = { op: 'editSpace', id: s.id, name: g.title || s.name, color: COLORS[g.color] && g.color !== chromeColor(s.color) ? g.color : s.color, art: s.art, solid: s.solid };
  if (m.name === s.name && m.color === s.color) return;
  const auto = s.auto && !g.title;
  change(S, m);
  if (auto) s.auto = true;
  await paintGroups();
});
on(chrome.windows.onRemoved, async id => {
  delete R.cur[id];
  for (const k in R.seen) if (k.startsWith(`${id}:`)) delete R.seen[k];
});
