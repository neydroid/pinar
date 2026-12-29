// Shared data model: spaces hold a tree of pins and groups. No browser calls here.
import { ICONS } from './icons.js';
import { T, Tn } from './lang.js';

export const COLORS = {
  blue: '#2f6bff', orange: '#ff6f52', yellow: '#f5bd1f', cyan: '#12a594', pink: '#e0569b',
  green: '#2f9e44', red: '#d93a2b', purple: '#8250df', grey: '#6b7280',
}; // The keys are the nine colors Chrome allows for tab groups.

// More ready-made colors. A saved color is one of the nine names above or a hex code like these.
export const MORE = {
  Rose: '#f43f5e', Crimson: '#9f1239', Brown: '#92522b', Amber: '#d97706', Sand: '#c8a27a', Olive: '#7c8a1e',
  Lime: '#84cc16', Mint: '#4fd1a5', Forest: '#166534', Teal: '#0f766e', Sky: '#38bdf8', Navy: '#1e3a8a',
  Indigo: '#4f46e5', Lavender: '#a78bfa', Plum: '#701a75', Magenta: '#d926a9', Slate: '#334155', Black: '#17181c',
};
// "#abc", "abc" or "AABBCC" as "#aabbcc". Anything else is null.
export function parseHex(text) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(text ?? '').trim());
  return m && `#${(m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]).toLowerCase()}`;
}
export const isColor = c => typeof c === 'string' && (Object.hasOwn(COLORS, c) || /^#[0-9a-f]{6}$/.test(c));
export const hex = c => (!isColor(c) ? COLORS.grey : COLORS[c] || c);

const linear = c => [1, 3, 5].map(i => { const v = parseInt(hex(c).slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const light = c => { const [r, g, b] = linear(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// White stays on most colors, as before. Pale ones such as yellow get dark drawings.
export const inkOn = c => (1.05 / (light(c) + 0.05) < 2.3 ? '#17181c' : '#fff');
// For running text on a full color: whichever of dark and light reads better.
export const readsDark = c => (light(c) + 0.05) / 0.0592 > 1.05 / (light(c) + 0.05);
// The closest of Chrome's nine, compared the way eyes see color (hue in OKLab).
export function chromeColor(c) {
  if (Object.hasOwn(COLORS, c ?? '')) return c;
  const lab = x => {
    const [r, g, b] = linear(x), l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.6300 * b);
    return [0.5 * (0.2105 * l + 0.7936 * m - 0.0041 * s), 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]; // Lightness counts half.
  };
  // Grey only for colors with hardly any color in them, so a deep navy stays blue.
  const me = lab(c), dull = Math.hypot(me[1], me[2]) < 0.045, turn = v => Math.atan2(v[2], v[1]);
  const far = k => { const v = lab(k), d = Math.abs(turn(v) - turn(me)); return Math.min(d, 2 * Math.PI - d) + Math.abs(v[0] - me[0]); }; // Hue first, then lightness.
  return dull ? 'grey' : Object.keys(COLORS).filter(k => k !== 'grey').sort((a, b) => far(a) - far(b))[0];
}

// The first emoji in some text, or ''.
export const oneEmoji = text => [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(String(text ?? '').slice(0, 60))].map(s => s.segment)
  .find(s => /\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|[#*\d]\uFE0F?\u20E3/u.test(s)) || '';
// A pin's own icon: the name of one in icons.js, or an emoji. Undefined means the site's icon.
const cleanMark = m => (typeof m === 'string' && (Object.hasOwn(ICONS, m) ? m : oneEmoji(m))) || undefined;

// Turns what someone typed into a full link, or '' if it cannot be one.
export function cleanUrl(text) {
  let u = String(text ?? '').trim();
  if (!u || /\s/.test(u)) return '';
  if (/^(localhost|\d+\.\d+\.\d+\.\d+|\[[\da-f:]+\])([:/?#]|$)/i.test(u)) u = `http://${u}`;
  else if (/^[^/?#:]+\.[^/?#:]+(:\d+)?([/?#]|$)/.test(u)) u = `https://${u}`;
  try { const x = new URL(u); return /^(javascript|data|blob|about):$/.test(x.protocol) || (/^https?:$/.test(x.protocol) && !x.hostname) ? '' : x.href; } catch { return ''; }
}

// A link as it is shown until its page gives a title: "github.com/neydroid".
export const bareUrl = url => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// Finds the links in pasted text: [{ url, title }], each link once, with an empty title if the text has none.
// A line can be a plain link, Markdown ("- [Title](link)") or a title next to its link. Lines without a link are skipped.
export function readLinks(text) {
  const out = new Map();
  const add = (link, name) => {
    const url = cleanUrl(link), title = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (!/^(https?|file|chrome):/.test(url)) return;
    const real = /[\p{L}\p{N}]/u.test(title) && cleanUrl(title) !== url ? title : ''; // Some lists repeat the link as its title.
    if (!out.get(url)) out.set(url, real);
  };
  for (const raw of String(text ?? '').split(/\r\n?|\n/)) {
    const line = raw.trim().replace(/^(?:[-*+•]|\d+[.)])\s+/, '').replace(/^\[[ x]\]\s+/i, '');
    const marked = [...line.matchAll(/\[(.*?)\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+"[^"]*")?\s*\)/g)];
    if (marked.length) { for (const [, name, link] of marked) add(link, name.replace(/\\([^\p{L}\p{N}\s])/gu, '$1')); continue; }
    const links = [...line.matchAll(/(?:https?|file|chrome):\/\/(?:(?![,;](?:https?|file|chrome):\/\/)[^\s<>"])+/gi)].map(([found]) => {
      let link = found.replace(/[.,;:!?'\]]+$/, '');
      while (link.endsWith(')') && link.split(')').length > link.split('(').length) link = link.slice(0, -1); // "(see https://a.com)", but not ".../Pine_(tree)".
      return [link, found];
    });
    if (links.length === 1) add(links[0][0], line.replace(links[0][1], ' ').replace(/^[\s\-–—|:,;"'<>()[\]]+|[\s\-–—|:,;"'<>([\]]+$/g, ''));
    else if (links.length) links.forEach(([l]) => add(l));
    else if (/^[^\s/?#:@]+\.[^\s/?#:@]+(:\d+)?([/?#]|$)/.test(line)) add(line); // "github.com/neydroid"
  }
  return [...out].map(([url, title]) => ({ url, title }));
}
// Of those, the ones that are not yet right inside `items`.
export function newLinks(links, items) {
  const have = new Set(items.filter(n => !n.items).map(p => cleanUrl(p.url)));
  return links.filter(l => !have.has(l.url));
}

// Everything but the tabs that were sorted into groups on their own. Those leave the list when they close.
export const lasting = items => items.filter(n => !n.temp).map(n => (n.items ? { ...n, items: lasting(n.items) } : n));

// Backup files. Everything read from a file is checked and rebuilt, because the file may have been edited or damaged.
export const makeBackup = S => ({ app: 'spaces-sidebar', version: 1, saved: new Date().toISOString(), spaces: S.spaces.map(s => ({ ...s, items: lasting(s.items) })) });
export function readBackup(text) {
  let d;
  try { d = JSON.parse(text); } catch { return { error: T('That file is not a Pinar backup.') }; }
  if (d?.app !== 'spaces-sidebar' || !Array.isArray(d.spaces) || !d.spaces.length) return { error: T('That file is not a Pinar backup.') };
  if (d.version > 1) return { error: T('That backup is from a newer version. Update the extension first.') };
  const used = new Set(), str = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');
  const id = x => { let out = /^[a-z0-9]{1,24}$/i.test(x) ? String(x) : uid(); while (used.has(out)) out = uid(); used.add(out); return out; };
  const color = (c, or) => (isColor(c) ? c : or);
  const node = (n, deep) => {
    if (!n || typeof n !== 'object') return [];
    if (Array.isArray(n.items)) {
      return deep > 40 ? [] : [{ id: id(n.id), name: str(n.name, 60) || 'Group', color: color(n.color, 'grey'), icon: Object.hasOwn(ICONS, n.icon) ? n.icon : 'folder', open: !!n.open, items: n.items.flatMap(k => node(k, deep + 1)) }];
    }
    const url = typeof n.url === 'string' && cleanUrl(n.url) ? n.url : '';
    return url ? [{ id: id(n.id), title: str(n.title, 300) || url, url, ...(cleanMark(n.mark) ? { mark: cleanMark(n.mark) } : {}), ...(n.named === true ? { named: true } : {}), ...(n.fresh === true ? { fresh: true } : {}) }] : [];
  };
  const spaces = [];
  for (const s of d.spaces) {
    if (!s || typeof s !== 'object') continue;
    const art = str(s.art, 30);
    spaces.push({ id: id(s.id), name: uniqueName({ spaces }, str(s.name, 60) || 'Space'), color: color(s.color, 'blue'), items: (Array.isArray(s.items) ? s.items : []).flatMap(n => node(n, 0)), ...(/^[a-z]+$/i.test(art) ? { art } : {}), ...(s.solid === true ? { solid: true } : {}) });
  }
  return spaces.length ? { spaces, saved: d.saved } : { error: T('That backup is empty.') };
}
// The same spaces with new ids, for adding beside the ones already there.
export const renew = items => items.map(n => ({ ...n, id: uid(), ...(n.items ? { items: renew(n.items) } : {}) }));

export const uid = () => Math.random().toString(36).slice(2, 10);
export const spaceOf = (S, id) => S.spaces.find(s => s.id === id);

// Finds a pin or group anywhere: { node, list, i, space, parent }.
export function find(S, id) {
  const walk = (list, space, parent) => {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return { node: list[i], list, i, space, parent };
      const hit = list[i].items && walk(list[i].items, space, list[i]);
      if (hit) return hit;
    }
  };
  for (const s of S.spaces) { const hit = walk(s.items, s, null); if (hit) return hit; }
}
export const pinsIn = items => items.flatMap(n => (n.items ? pinsIn(n.items) : [n]));
export const allPins = S => S.spaces.flatMap(s => pinsIn(s.items));
export const groupsIn = (items, depth = 0) =>
  items.filter(n => n.items).flatMap(g => [{ g, depth }, ...groupsIn(g.items, depth + 1)]);

export function uniqueName(S, name, except) {
  const taken = new Set(S.spaces.filter(s => s.id !== except).map(s => s.name));
  let out = name, k = 2;
  while (taken.has(out)) out = `${name} ${k++}`;
  return out;
}
export const makeSpace = (S, name, color) =>
  ({ id: uid(), name: uniqueName(S, name), color: isColor(color) ? color : 'blue', items: [] });

// Puts a node at { space, parent, before }. Returns false if the place is not valid.
export function insert(S, node, to) {
  const g = to.parent && find(S, to.parent);
  const list = to.parent ? g?.node.items : spaceOf(S, to.space)?.items;
  if (!list) return false;
  const at = to.before ? list.findIndex(n => n.id === to.before) : -1;
  list.splice(at < 0 ? list.length : at, 0, node);
  if (g) g.node.open = true;
  return true;
}

// A space can carry a ready-made background from art.js, by name.
// `solid` shows its color at full strength instead of a soft tint.
const setArt = (s, { art, solid }) => { if (art) s.art = String(art).slice(0, 30); else delete s.art; if (solid) s.solid = true; else delete s.solid; };

// Applies a change to the tree. Returns { ok, toast }. `toast` marks a change worth undoing.
export function change(S, m) {
  const f = m.id && find(S, m.id);
  const clean = s => String(s ?? '').trim().slice(0, 60);
  switch (m.op) {
    case 'newGroup': {
      const g = { id: uid(), name: clean(m.name) || T('New group'), color: isColor(m.color) ? m.color : 'grey', icon: m.icon, open: true, items: [] };
      return { ok: insert(S, g, m.to), id: g.id };
    }
    case 'editGroup':
      if (!f?.node.items) return {};
      Object.assign(f.node, { name: clean(m.name) || f.node.name, color: isColor(m.color) ? m.color : f.node.color, icon: m.icon });
      return { ok: true };
    case 'editPin': {
      if (!f || f.node.items) return {};
      const p = f.node, url = cleanUrl(m.url), moved = !!url && url !== p.url, name = String(m.name ?? '').trim().slice(0, 300);
      const kept = !name || name === p.title; // The name was not touched.
      if (name && !kept) { p.title = name; p.named = true; } // A name someone chose is shown as it is.
      delete p.temp;
      if ('mark' in m) { const k = cleanMark(m.mark); if (k) p.mark = k; else delete p.mark; }
      if (!moved) return { ok: true };
      p.url = url;
      // The old page's title no longer fits. Show the address until the new page opens and gives its own.
      if (kept) { p.title = bareUrl(url); p.fresh = true; delete p.named; } else delete p.fresh;
      return { ok: true, toast: T('Link updated') };
    }
    case 'addLinks': { // A pasted list becomes closed pins, in its order.
      const into = m.to.parent ? find(S, m.to.parent)?.node.items : spaceOf(S, m.to.space)?.items;
      const list = into ? newLinks(readLinks(m.text), into) : [];
      if (!list.length) return {};
      const pins = list.map(({ url, title }) => ({ id: uid(), title: title || bareUrl(url), url, ...(title ? {} : { fresh: true }) }));
      for (const p of pins) insert(S, p, m.to);
      return { ok: true, pins, toast: Tn(list.length, '{0} link added', '{0} links added') };
    }
    case 'named': // Titles read from pages that were not opened. Opening one still updates its title.
      for (const x of m.list) {
        const p = find(S, x.id)?.node, title = String(x.title ?? '').trim().slice(0, 300);
        if (p?.fresh && p.url === x.url && title) p.title = title;
      }
      return { ok: true };
    case 'toggle':
      if (!f) return {};
      f.node.open = !f.node.open;
      return { ok: true };
    case 'move': {
      if (!f || m.to.before === m.id || m.to.parent === m.id) return {};
      if (m.to.parent && f.node.items && find({ spaces: [f.node] }, m.to.parent)) return {}; // Not into itself.
      const target = m.to.parent ? find(S, m.to.parent)?.node : spaceOf(S, m.to.space);
      if (!target) return {};
      f.list.splice(f.i, 1);
      return { ok: insert(S, f.node, m.to) };
    }
    case 'keep': // A tab that was sorted into a group becomes a real pin.
      if (!f?.node.temp) return {};
      delete f.node.temp;
      return { ok: true, toast: T('{0} pinned', f.node.title) };
    case 'ungroup':
      if (!f?.node.items) return {};
      f.list.splice(f.i, 1, ...f.node.items);
      return { ok: true, toast: T('{0} ungrouped', f.node.name) };
    case 'remove':
      if (!f) return {};
      f.list.splice(f.i, 1);
      return { ok: true, toast: f.node.items ? T('{0} deleted', f.node.name) : T('{0} unpinned', f.node.title) };
    case 'newSpace': {
      const s = makeSpace(S, clean(m.name) || T('New space'), m.color);
      setArt(s, m);
      S.spaces.push(s);
      return { ok: true, id: s.id };
    }
    case 'editSpace': {
      const s = spaceOf(S, m.id);
      if (!s) return {};
      s.name = uniqueName(S, clean(m.name) || s.name, s.id);
      if (isColor(m.color)) s.color = m.color;
      setArt(s, m);
      delete s.auto;
      return { ok: true };
    }
    case 'removeSpace': {
      const i = S.spaces.findIndex(s => s.id === m.id);
      if (i < 0 || S.spaces.length < 2) return {};
      const [s] = S.spaces.splice(i, 1);
      return { ok: true, toast: T('{0} deleted', s.name), next: S.spaces[Math.max(0, i - 1)].id };
    }
  }
  return {};
}
