// The site icon for a page: one fetched for a pasted link (see lookup.js), or the one Chrome already has.
export const chromeIcon = url => {
  const u = new URL(chrome.runtime.getURL('/_favicon/'));
  u.searchParams.set('pageUrl', url);
  u.searchParams.set('size', '32');
  return u.href;
};
let own = {}; // { page link: picture }, saved apart from the spaces so that sync and backups stay small.
export const loadIcons = async () => (own = (await chrome.storage.local.get('icons')).icons || {});
// Adds icons, and drops those of links that are no longer pinned.
export async function saveIcons(more, pinned) {
  const all = { ...await loadIcons(), ...more }, keep = new Set(pinned);
  own = Object.fromEntries(Object.entries(all).filter(([url]) => keep.has(url)));
  await chrome.storage.local.set({ icons: own });
}
export const favicon = t => (!/^https?:/.test(t.url || '') ? '' : own[t.url] || chromeIcon(t.url));
