// Keeps spaces the same on several computers through chrome.storage.sync, which follows the person's Google account.
// No browser calls here: background.js reads and writes the storage.
//   "n.<space>"            { at, by, h, n, pos, past } when it was changed, by which computer, checksum, number of pieces, position
//                          and the checksums of the versions before it, or { at, by, gone: true, past } for a deleted space
//   "p.<space>.<h>.<k>"    the pieces of that version, compressed. Chrome allows 8 KB for each item and 100 KB in all.
//   "d.<computer>"         { name, at, v } so each computer can show which others are connected
// Chrome keeps one winner for each item when two computers write at once, and it can be either one. So a version that does
// not build on this computer's own last one is merged, never just taken or skipped.
// `seen` is the last version sent or taken over here: { spaceId: { at, by, h, past, ids } or { at, by, gone, past } }.
import { find, groupsIn, insert, lasting, pinsIn, readBackup, spaceOf, uniqueName } from './core.js';

const PIECE = 7000;
const bare = items => items.map(n => (n.items
  ? { id: n.id, name: n.name, color: n.color, icon: n.icon, items: bare(n.items) } // Whether a group is open is each computer's own business.
  : { id: n.id, title: n.title, url: n.url, ...(n.mark ? { mark: n.mark } : {}), ...(n.named ? { named: true } : {}), ...(n.fresh ? { fresh: true } : {}) }));
const body = s => JSON.stringify({ id: s.id, name: s.name, color: s.color, art: s.art, solid: s.solid, items: bare(lasting(s.items)) });
function sum(text) { // A short checksum (FNV-1a, twice).
  let a = 0x811c9dc5, b = 0x1234567;
  for (let i = 0; i < text.length; i++) { a = Math.imul(a ^ text.charCodeAt(i), 0x01000193); b = Math.imul(b ^ text.charCodeAt(i), 0x85ebca6b) ^ (b >>> 13); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function pack(text) {
  const bytes = await through(new TextEncoder().encode(text), new CompressionStream('deflate-raw'));
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
const unpack = async s => new TextDecoder().decode(await through(Uint8Array.from(atob(s), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')));

export const dirty = (spaces, seen) => spaces.some(s => seen[s.id]?.h !== sum(body(s))) || Object.keys(seen).some(id => !seen[id].gone && !spaces.some(s => s.id === id));

const pieceKeys = x => Array.from({ length: x.n }, (_, k) => `p.${x.id}.${x.h}.${k}`);
const whole = (x, stored) => pieceKeys(x).every(k => typeof stored[k] === 'string');
const history = x => [x?.h, ...(x?.past || [])].filter(Boolean).slice(0, 12);

// What to write so the other computers get this one's changes: { set, remove, seen }.
// The version before stays for slow readers, unless space is `tight`.
export async function outgoing(spaces, seen, stored, by, now, tight = false) {
  const set = {}, next = { ...seen };
  const remove = Object.keys(stored).filter(k => /^[is]\./.test(k)); // Written by version 0.9.0.
  const old = (id, keep) => Object.keys(stored).filter(k => k.startsWith(`p.${id}.`) && !keep.includes(k.split('.')[2]));
  for (const [pos, s] of spaces.entries()) {
    const text = body(s), h = sum(text), last = seen[s.id], there = stored[`n.${s.id}`];
    const lost = there?.h === h && !whole({ id: s.id, ...there }, stored);
    if (last?.h === h && !lost) continue;
    const at = Math.max(now, (last?.at || 0) + 1, (there?.at || 0) + 1), data = await pack(text), n = Math.ceil(data.length / PIECE), past = history(last).filter(x => x !== h);
    for (let k = 0; k < n; k++) set[`p.${s.id}.${h}.${k}`] = data.slice(k * PIECE, (k + 1) * PIECE);
    set[`n.${s.id}`] = { at, by, h, n, pos, past };
    remove.push(...old(s.id, tight ? [h] : [h, there?.h]));
    next[s.id] = { at, by, h, past, ids: pinsIn(lasting(s.items)).map(p => p.id) };
  }
  for (const id of Object.keys(seen)) {
    if (seen[id].gone || spaces.some(s => s.id === id)) continue;
    const at = Math.max(now, seen[id].at + 1, (stored[`n.${id}`]?.at || 0) + 1), past = history(seen[id]);
    set[`n.${id}`] = { at, by, gone: true, past };
    remove.push(...old(id, []));
    next[id] = { at, by, gone: true, past };
  }
  return { set, remove, seen: next };
}

// Takes over changes from `stored`. Changes S.spaces. Returns { changed, seen, moved: { oldId: newId }, gone: [ids] }.
export async function incoming(S, seen, stored, by, now) {
  const next = { ...seen }, moved = {}, gone = [];
  let changed = false;
  const list = Object.keys(stored).filter(k => k.startsWith('n.')).map(k => ({ ...stored[k], id: k.slice(2) })).sort((a, b) => (a.pos ?? 0) - (b.pos ?? 0));
  const again = id => { next[id] = { ...seen[id], gone: false, h: '', past: history(seen[id]), ids: seen[id]?.ids || [], at: Math.max(seen[id]?.at || 0, stored[`n.${id}`].at) }; }; // Send ours once more.
  for (const x of list) {
    const last = seen[x.id], mine = spaceOf(S, x.id);
    if (last && (x.gone ? last.gone : !last.gone && last.h === x.h)) continue;
    if (last && x.by === by && x.at < last.at) { again(x.id); continue; } // An older version of ours came back.
    // Does it build on what we have? Our own last version may have lost against one written at the same time.
    const follows = !last || last.by !== by || (x.past || []).some(h => h === last.h || h === last.past?.[0] && !last.h);
    const touched = mine && last?.h !== sum(body(mine));
    if (x.gone) {
      if (!mine) next[x.id] = { at: x.at, by: x.by, gone: true, past: x.past };
      else if (last && !touched && follows && S.spaces.length > 1) { S.spaces = S.spaces.filter(s => s !== mine); gone.push(x.id); next[x.id] = { at: x.at, by: x.by, gone: true, past: x.past }; changed = true; }
      else next[x.id] = { at: x.at, by, h: '', past: x.past, ids: last?.ids || [] }; // Changed here in the meantime, or the last space: it stays, and is sent again.
      continue;
    }
    let text = '';
    try { if (whole(x, stored)) text = await unpack(pieceKeys(x).map(k => stored[k]).join('')); } catch { /* Damaged: treated like missing pieces. */ }
    if (!text || sum(text) !== x.h) { // Some pieces have not arrived yet. If they never do, our version takes over.
      if (mine && now - x.at > 10 * 60e3) again(x.id);
      continue;
    }
    const theirs = readBackup(JSON.stringify({ app: 'spaces-sidebar', spaces: [JSON.parse(text)] })).spaces?.[0];
    if (!theirs || theirs.id !== x.id) continue;
    if (last?.gone && !follows && !mine) { again(x.id); continue; } // Deleted here at the same time.
    // The first time, a space with the same name here is the same space, made on two computers. Both computers pick the same id.
    const twin = !mine && !last && S.spaces.find(s => s.name === theirs.name);
    const shared = twin && list.some(y => y.id === twin.id && !y.gone);
    if (shared && twin.id < x.id) {
      join(twin, theirs, new Set(), true);
      next[x.id] = { at: x.at, by: x.by, h: x.h, past: x.past, ids: [] }; // It is no longer here, so the next sending marks it as deleted.
      changed = true;
      continue;
    }
    const local = mine || twin, have = pinsIn(theirs.items).map(p => p.id);
    if (local) {
      const open = new Map(groupsIn(local.items).map(({ g }) => [g.id, g.open]));
      for (const { g } of groupsIn(theirs.items)) g.open = open.get(g.id) ?? true;
      join(theirs, local, new Set(mine && follows ? last?.ids : []), !last);
      S.spaces[S.spaces.indexOf(local)] = theirs;
      if (twin) { moved[twin.id] = theirs.id; if (!shared) delete next[twin.id]; }
    } else S.spaces.push(theirs);
    theirs.name = uniqueName(S, theirs.name, theirs.id);
    next[x.id] = { at: x.at, by: x.by, h: x.h, past: x.past, ids: have };
    changed = true;
  }
  return { changed, seen: next, moved, gone };
}
// Adds what only `from` has to `into`: pins that are not `known` from the last sync, and tabs that were only sorted into a group.
// `byLink`: the two were made separately, so a pin with the same link is the same pin.
function join(into, from, known, byLink) {
  const pins = pinsIn(into.items), ids = new Set(pins.map(p => p.id)), urls = new Set(pins.map(p => p.url)), one = { spaces: [into] };
  for (const p of pinsIn(from.items)) {
    if (ids.has(p.id) || (!p.temp && (known.has(p.id) || (byLink && urls.has(p.url))))) continue;
    const parent = find({ spaces: [from] }, p.id).parent;
    let place = parent && (find(one, parent.id)?.node || groupsIn(into.items).find(({ g }) => g.name === parent.name)?.g);
    if (parent && !place && !p.temp && !known.size) { place = { ...parent, items: [] }; into.items.push(place); } // A group only `from` has.
    if (p.temp && !place) continue;
    const open = place?.open;
    insert(one, p, { space: into.id, parent: place?.id });
    if (place) place.open = open;
  }
}
