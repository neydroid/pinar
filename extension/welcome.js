import { backdrop } from './art.js';
import { COMMANDS, consent } from './consent.js';
import { T, savedLang } from './lang.js';
import { esc } from './ui.js';

document.getElementById('scene').style.background = backdrop('pinar');
await savedLang();
document.title = T(document.title);
for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.textContent);
const { id } = await chrome.windows.getCurrent();
const start = document.querySelector('.start'), ask = document.getElementById('consent');
const open = () => chrome.sidePanel.open({ windowId: id }).catch(console.error);
start.onclick = open;
const show = agreed => { start.hidden = !agreed; ask.hidden = !!agreed; };
consent(ask, async () => { open(); await chrome.runtime.sendMessage({ op: 'agree' }); }); // The sidebar has to open straight from the click.
chrome.storage.onChanged.addListener(ch => { if (ch.agreed) show(ch.agreed.newValue); });
show((await chrome.storage.local.get('agreed')).agreed);
const keys = (await chrome.commands.getAll()).filter(c => c.shortcut);
document.querySelector('dl').innerHTML = keys.map(c => `<div><dt>${esc(T(COMMANDS[c.name] || c.description))}</dt><dd><kbd>${esc(c.shortcut)}</kbd></dd></div>`).join('');
