// Names and icons for links that were never opened: visits each page once, without a tab, and reads its title and site icon.
// Runs in the sidebar, only when the person asks for it and has allowed the extension to read pages.
import { bareUrl } from './core.js';
import { chromeIcon } from './favicon.js';

const AT_ONCE = 6, LIMIT = 2e6, WAIT = 15000;
const get = (url, accept = '*/*') => fetch(url, { headers: { accept }, credentials: 'include', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(WAIT) }); // With the person's own sign-in, as in a tab.

async function start(r) { // The first part of a page is enough, and some pages never end.
  const parts = [], reader = r.body.getReader();
  let size = 0;
  try {
    for (let x; size < LIMIT && !(x = await reader.read()).done;) { parts.push(x.value); size += x.value.length; }
  } catch { /* It took too long. What has arrived may do. */ }
  reader.cancel().catch(() => {});
  const bytes = new Uint8Array(await new Blob(parts).arrayBuffer());
  const set = /charset=["']?([\w-]+)/i.exec(r.headers.get('content-type') || '') || /charset=["']?([\w-]+)/i.exec(new TextDecoder('latin1').decode(bytes.subarray(0, 4096)));
  try { return new TextDecoder(set?.[1] || 'utf-8').decode(bytes); } catch { return new TextDecoder().decode(bytes); }
}

// A page that sends visitors to its sign-in form has a title that says nothing about the link.
const SIGN_IN = /(^|[./_-])(log[-_]?in|sign[-_]?in|sso|o?auth2?|accounts)([./_-]|$)/i;
const signIn = u => SIGN_IN.test(u.hostname + u.pathname);

// { title, icons: [links, best first] }. No title when the page did not answer properly.
async function read(url) {
  const plain = [new URL('/favicon.ico', url).href];
  let r;
  try { r = await get(url, 'text/html,application/xhtml+xml,*/*;q=0.8'); } catch { return { title: '', icons: plain }; }
  const at = new URL(r.url || url);
  if (!r.ok || !/html/i.test(r.headers.get('content-type') || '') || (signIn(at) && !signIn(new URL(url)))) { r.body?.cancel().catch(() => {}); return { title: '', icons: plain }; }
  const doc = new DOMParser().parseFromString(await start(r), 'text/html');
  const size = l => (/svg/i.test(l.type + l.getAttribute('href')) ? 32 : parseInt(l.getAttribute('sizes'), 10) || 16);
  const worth = l => (/apple/i.test(l.rel) ? 1000 : 0) + (size(l) < 32 ? 500 : size(l)); // The smallest that is still sharp.
  const icons = [...doc.querySelectorAll('link[rel~=icon i][href],link[rel=apple-touch-icon i][href]')].sort((a, b) => worth(a) - worth(b)).slice(0, 3)
    .flatMap(l => { try { return [new URL(l.getAttribute('href'), at).href]; } catch { return []; } });
  const title = (doc.title || doc.querySelector('meta[property="og:title"]')?.content || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  return { title, icons: [...icons, new URL('/favicon.ico', at).href, ...plain] };
}

// A picture as a small data link, or '' if it is not one.
async function picture(href) {
  try {
    const r = await get(href), blob = r.ok && await r.blob();
    if (!blob?.size || blob.size > 1e6) return '';
    if (/svg/i.test(blob.type)) return blob.size > 30000 ? '' : await new Promise((done, fail) => { const f = new FileReader(); f.onload = () => done(f.result); f.onerror = fail; f.readAsDataURL(blob); });
    const pic = await createImageBitmap(blob), k = Math.min(1, 64 / Math.max(pic.width, pic.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(pic.width * k));
    c.height = Math.max(1, Math.round(pic.height * k));
    c.getContext('2d').drawImage(pic, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  } catch { return ''; }
}

const bytes = async url => { try { return new Uint8Array(await (await fetch(url)).arrayBuffer()).join(); } catch { return ''; } };

// Fills in what is missing for these pins. `found([{ id, url, title, icon }])` runs every moment with what has arrived.
// Returns { n: how many pins missed something, bad: how many still have no name }.
export async function lookup(pins, icons, found) {
  const none = await bytes(chromeIcon('https://nothing.invalid/')); // What Chrome draws for a page it does not know.
  const todo = [];
  for (const p of pins) {
    if (!/^https?:/.test(p.url)) continue;
    const name = !!p.fresh && p.title === bareUrl(p.url), icon = !p.mark && !icons[p.url] && await bytes(chromeIcon(p.url)) === none;
    if (name || icon) todo.push({ p, name, icon });
  }
  const n = todo.length, seen = new Map();
  let ready = [], bad = 0;
  const once = href => { if (!seen.has(href)) seen.set(href, picture(href)); return seen.get(href); };
  const flush = async () => { const list = ready; ready = []; if (list.length) await found(list); };
  const work = async () => {
    for (let x; (x = todo.shift());) {
      const { p, name, icon } = x, page = await read(p.url);
      let pic = '';
      if (icon) for (const href of new Set(page.icons)) if ((pic = await once(href))) break;
      if (name && !page.title) bad++;
      if (pic || (name && page.title)) ready.push({ id: p.id, url: p.url, title: name ? page.title : '', icon: pic });
    }
  };
  let last = Promise.resolve();
  const tick = setInterval(() => { last = last.then(flush).catch(console.warn); }, 700);
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  clearInterval(tick);
  await last;
  await flush();
  return { n, bad };
}
