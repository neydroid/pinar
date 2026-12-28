// Quiet work the sidebar does with the tabs it shows: sorting new ones, shortening long names and summaries.
import { aiStatus } from './ai.js';
import { bareUrl } from './core.js';
import { summarize } from './ask.js';
import { LONG, shorten, tidyName } from './names.js';
import { byTopic, bySite, isSearch } from './sort.js';

const load = (area, key) => area.get(key).then(r => r[key] || {}, () => ({}));
const cap = (o, n) => Object.fromEntries(Object.entries(o).slice(-n));

export async function helper({ send, act, redraw }) {
  const short = await load(chrome.storage.session, 'short'), about = await load(chrome.storage.session, 'about');
  const failed = new Set(), sorting = new Set();
  let ready = (await aiStatus()) === 'available', naming = false;
  setInterval(async () => { ready = (await aiStatus()) === 'available'; }, 60000);

  async function sort(v) {
    for (const t of v.tabs.filter(x => x.fresh && !sorting.has(x.id))) {
      if (!/^https?:/.test(t.url) || t.loading || isSearch(t.url)) continue;
      sorting.add(t.id);
      let to = bySite(t, v.spaces, v.cur);
      if (!to && ready) to = await byTopic(t, v.spaces, v.cur).catch(() => null);
      await act({ op: 'sorted', id: t.id, url: t.url, to: to?.to || null, name: to?.name });
      sorting.delete(t.id);
    }
  }
  async function name(v) {
    if (naming || !ready) return;
    const list = [...new Set([...v.tabs, ...v.pins].filter(t => !t.named && !(t.fresh && t.title === bareUrl(t.url))).map(t => tidyName(t.title, t.url)).filter(t => t.length > LONG && !short[t] && !failed.has(t)))].slice(0, 8);
    if (!list.length) return;
    naming = true;
    try {
      (await shorten(list)).forEach((n, i) => { if (n === list[i]) failed.add(n); else short[list[i]] = n; });
      await chrome.storage.session.set({ short: cap(short, 400) });
      redraw();
    } catch (e) { console.warn('Names:', e); for (const t of list) failed.add(t); } finally { naming = false; }
  }
  return {
    short, about,
    see(v) { if (v.prefs.sort) sort(v).catch(console.warn); if (v.prefs.names) name(v); },
    // A few lines about a page, for the card shown while pointing at a row. Empty when there is nothing to say.
    async summary(t, signal) {
      if (about[t.url]) return about[t.url];
      if (!ready) return '';
      const [page] = await send({ op: 'read', ids: [t.id] }) || [];
      if (!page?.text || page.text.length < 200 || signal.aborted) return '';
      about[page.url] = await summarize(page, signal);
      await chrome.storage.session.set({ about: cap(about, 200) });
      return about[page.url];
    },
  };
}
