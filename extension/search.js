// Quick search over open tabs, pins (open or closed) and spaces. Used in the shortcut's popup and in the sidebar.
// item = { kind: 'tab' | 'pin' | 'space' | 'group' | 'closed', id, title, url, icon, color, place, open, here, at }
import { hex } from './core.js';
import { ICONS } from './icons.js';
import { badge, esc, svg, icon, P } from './ui.js';
import { T } from './lang.js';

const plain = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); // "Código" matches "codigo".
const site = u => String(u ?? '').replace(/^[a-z-]+:\/\/(www\.)?/i, '').replace(/\/$/, '');

// 3 for Control+3 or Option+3. Otherwise 0.
export const digit = e => ((e.ctrlKey || e.altKey) && !e.metaKey && !e.shiftKey && +/^Digit([1-9])$/.exec(e.code)?.[1]) || 0;

// How well one typed word fits an item. 0 means it does not.
function fit(word, x) {
  const at = x.t.indexOf(word);
  if (at === 0) return 10;
  if (at > 0) return /[\p{L}\p{N}]/u.test(x.t[at - 1]) ? 5 : 8;
  if (x.u.split('/')[0].includes(word)) return 6;
  if (x.p.includes(word)) return 4;
  if (x.u.includes(word)) return 2;
  let i = 0; // Letters in order, starting at a word: "gcal" finds "Google Calendar".
  for (const c of x.t) if (c === word[i]) i++;
  return word.length > 2 && i === word.length && new RegExp(`(^|[^\\p{L}\\p{N}])${word[0].replace(/\W/g, '\\$&')}`, 'u').test(x.t) ? 1 : 0;
}
export function rank(items, query, places) { // `places`: show groups before anything is typed.
  const words = plain(query).split(/\s+/).filter(Boolean);
  // Nothing typed: last used first, without the tab in front, so Enter goes back to the previous tab.
  if (!words.length) {
    return items.filter(x => !x.here && x.kind !== 'closed' && (x.kind !== 'group' || places)).sort((a, b) => !!b.open - !!a.open || (b.at || 0) - (a.at || 0) || (a.kind === 'space') - (b.kind === 'space'));
  }
  return items.map(x => {
    const flat = { t: plain(x.title), u: plain(site(x.url)), p: plain(x.place) }, each = words.map(w => fit(w, flat));
    return { x, n: each.every(Boolean) ? each.reduce((a, b) => a + b, 0) / words.length + (x.open ? 0.5 : 0) + (x.kind === 'space' ? 0.7 : 0) - (x.here ? 1 : 0) - (x.kind === 'closed' ? 1.5 : 0) : 0 };
  }).filter(r => r.n > 0).sort((a, b) => b.n - a.n || (b.x.at || 0) - (a.x.at || 0)).map(r => r.x);
}

// `smart`, if given, is { parse(text, all), understand(text, all, signal), ready }: commands in plain words and finding by meaning.
// Shows the search in `el`. `items` may be a promise. `pick(item)` runs on Enter or click.
export async function finder(el, items, pick, hint = T('Search, or type “close YouTube tabs”'), smart) {
  el.innerHTML = `<div class="find"><label>${svg(P.find)}<input type="text" role="combobox" aria-expanded="true" aria-controls="found" aria-label="${smart ? T('Search tabs, pins and spaces, or type a command') : hint}" placeholder="${hint}" autocomplete="off" spellcheck="false"></label><div id="found" role="listbox" aria-label="${T('Results')}"></div></div>`;
  const input = el.querySelector('input'), out = el.querySelector('#found');
  let all = [], hits = [], stop = new AbortController(), ready = false, on = 0, nth = new Map(); // nth: each space's number, for Control+1 and so on.
  const show = () => {
    [...out.children].forEach((b, i) => b.setAttribute?.('aria-selected', i === on));
    input.setAttribute('aria-activedescendant', hits.length ? `hit${on}` : '');
    out.children[on]?.scrollIntoView({ block: 'nearest' });
  };
  const draw = () => {
    stop.abort();
    stop = new AbortController();
    const text = input.value.trim(), command = smart && text ? smart.parse(text, all) : null;
    hits = [...(command ? [command] : []), ...rank(all, text, !smart).slice(0, 40)];
    if (ready && text.length > 3 && (hits.length < 4 || /\s/.test(text))) hits.push({ kind: 'ai', id: 'ai', title: T('Ask AI: “{0}”', text), detail: T('Finds by meaning, or does it after you confirm') });
    paint();
  };
  const paint = () => {
    on = 0;
    out.innerHTML = hits.map((x, i) => `<div role="option" id="hit${i}" data-i="${i}" class="${x.open || /^(space|group|do|ai)$/.test(x.kind) ? '' : 'shut'}">${x.kind === 'space' ? `<span class="ic" style="--s:${hex(x.color)}"></span>` : x.kind === 'group' ? badge(x) : x.kind === 'do' || x.kind === 'ai' ? `<span class="ic cmd">${svg(x.kind === 'ai' ? ICONS.sparkles : ICONS.bolt || ICONS.sparkles)}</span>` : icon(x)}
<span class="two"><span class="t">${esc(x.title)}</span><small class="t">${esc(x.detail ?? (x.kind === 'space' ? T('Space') : x.kind === 'group' ? T('Group in {0}', x.place) : [x.place, x.kind === 'pin' ? (x.open ? T('pinned') : T('pinned, closed')) : x.kind === 'closed' ? T('recently closed') : site(x.url)].filter(Boolean).join(' · ')))}</small></span>${x.kind === 'space' && nth.get(x.id) < 10 ? `<kbd title="${T('Hold Control and press {0}', nth.get(x.id))}">⌃${nth.get(x.id)}</kbd>` : ''}</div>`).join('')
      || `<p class="none">${all.length ? T('Nothing found.') : ''}</p>`;
    show();
  };
  async function choose(x) {
    if (x.kind !== 'ai') { pick(x); return; }
    const { signal } = stop;
    out.innerHTML = `<p class="none" role="status">${T('Looking through your tabs…')}</p>`;
    let found;
    try { found = await smart.understand(input.value, all, signal); } catch (e) { if (!signal.aborted) console.warn('Search:', e); }
    if (signal.aborted) return;
    hits = found || [];
    paint();
    if (!hits.length) out.innerHTML = `<p class="none">${found ? T('Nothing fits that.') : T('The AI couldn’t finish this time. Try again.')}</p>`;
  }
  input.oninput = draw;
  input.onkeydown = e => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && hits.length) { e.preventDefault(); on = (on + step + hits.length) % hits.length; show(); }
    const n = digit(e), jump = n && all.find(x => nth.get(x.id) === n);
    if (jump) { e.preventDefault(); e.stopPropagation(); pick(jump); }
    if (e.key === 'Enter' && !e.isComposing && hits[on]) { e.preventDefault(); choose(hits[on]); }
  };
  out.onmousemove = e => { const b = e.target.closest('[data-i]'); if (b && +b.dataset.i !== on) { on = +b.dataset.i; show(); } };
  out.onclick = e => { const b = e.target.closest('[data-i]'); if (b) choose(hits[b.dataset.i]); };
  input.focus();
  all = await items || [];
  nth = new Map(all.filter(x => x.kind === 'space').map((x, i) => [x.id, i + 1]));
  draw();
  if (smart?.ready) { ready = await smart.ready(); if (ready && input.value) draw(); }
}
export const openHit = (send, x) => send(x.kind === 'do' ? x.m : x.kind === 'space' ? { op: 'go', space: x.id } : x.kind === 'group' ? { op: 'goGroup', id: x.id } : { op: { pin: 'openPin', closed: 'reopen' }[x.kind] || 'openTab', id: x.id });
