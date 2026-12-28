import { aiStatus } from './ai.js';
import { parse, understand } from './commands.js';
import { finder, openHit } from './search.js';
import { mendIcons } from './ui.js';
import { favicon, loadIcons } from './favicon.js';
import { T, savedLang } from './lang.js';

const query = new URLSearchParams(location.search), win = +query.get('win'), move = query.get('move'), app = document.getElementById('app');
const send = m => chrome.runtime.sendMessage({ ...m, win, away: true });
mendIcons(app);
await savedLang();
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
addEventListener('blur', () => close());
if (move) finder(app, send({ op: 'find', places: true }), async x => { await send({ op: 'send', id: move, to: x.to }); close(); }, T('Move this tab to…'));
else {
  await loadIcons();
  const { about = {} } = await chrome.storage.session.get('about');
  finder(app, send({ op: 'find' }).then(all => all?.map(x => ({ ...x, icon: favicon(x), about: about[x.url] }))), async x => { await openHit(send, x); close(); }, undefined,
    { parse, understand, ready: async () => (await aiStatus()) === 'available' });
}
