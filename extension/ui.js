// Small drawing helpers shared by the sidebar and the search.
import { hex, inkOn } from './core.js';
import { ICONS } from './icons.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const P = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', chev: '<path d="M8 4l9 8-9 8"/>',
  pin: '<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  clock: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4M12 8v4.500l3 1.500"/>', pause: '<path d="M9 6v12M15 6v12" stroke-width="3"/>', play: '<path d="M8 5l11 7-11 7z"/>',
  loud: '<path d="M4 10v4h3l5 4V6L7 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 10v4h3l5 4V6L7 10zM16 10l4 4M20 10l-4 4"/>',
  find: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>',
  addgrp: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10.500v5M9.500 13h5"/>',
};
// A group's tile.
export const badge = g => `<span class="ic" style="--s:${hex(g.color)};color:${inkOn(g.color)}" aria-hidden="true">${svg(ICONS[g.icon] || ICONS.folder)}</span>`;
export const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const TINTS = ['#d93a2b', '#1f66d6', '#0f7f73', '#7a3f8f', '#22803c', '#a85410'];
const tint = s => TINTS[[...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % TINTS.length];
export const letter = t => `<span class="ic" style="--s:${esc(t.c || tint(t.url || t.title))}" aria-hidden="true">${esc([...(t.title || '?')][0].toUpperCase())}</span>`;
// A pin's own icon or emoji comes first, then the site's icon, then a letter.
export const icon = t => (t.mark ? (Object.hasOwn(ICONS, t.mark) ? `<span class="ic" style="--s:${esc(t.c || tint(t.url || t.title))}" aria-hidden="true">${svg(ICONS[t.mark])}</span>` : `<span class="ic emoji" aria-hidden="true">${esc(t.mark)}</span>`) : t.icon ? `<img class="ic" src="${esc(t.icon)}" alt="" data-t="${esc(t.title)}" data-u="${esc(t.url)}" draggable="false">` : letter(t));

// A site icon that fails to load becomes a letter tile.
export const mendIcons = root => root.addEventListener('error', e => {
  if (e.target.matches?.('img.ic')) e.target.outerHTML = letter({ title: e.target.dataset.t, url: e.target.dataset.u });
}, true);
