// What the sidebar uses, and the button that lets it start. Shown in the sidebar and on the welcome page until the person agrees.
// Keep it in step with privacy.html and with the privacy answers in the Chrome Web Store.
import { T } from './lang.js';

export function consent(el, agree) {
  el.classList.add('consent');
  el.innerHTML = `<h2>${T('Before you start')}</h2>
<p>${T('To work, Pinar uses:')}</p>
<ul><li><b>${T('Your open and recently closed tabs:')}</b> ${T('their titles, addresses and icons, to list, group, search and reopen them.')}</li>
<li><b>${T('What you make here:')}</b> ${T('spaces, groups, pins and settings.')}</li></ul>
<p>${T('This is saved in Chrome on this computer. When Chrome’s own AI is available, it shortens long names here, without sending them anywhere.')}</p>
<p><b>${T('Off until you turn them on:')}</b> ${T('access to pages, for summaries, answers, pausing videos and the names and icons of links you paste, and syncing through your Google account.')}</p>
<p>${T('The developer receives nothing. There are no ads and no tracking.')}</p>
<button type="button" class="agree">${T('Agree and start')}</button>
<p class="fine">${T('Until you agree, it doesn’t look at your tabs.')} <a href="privacy.html#${T('en')}" target="_blank">${T('Privacy policy')}</a></p>`;
  const b = el.querySelector('.agree');
  b.onclick = async () => { b.disabled = true; try { await agree(); } finally { b.disabled = false; } };
}
// The shortcuts by their name in manifest.json, so they follow the sidebar's language.
export const COMMANDS = { _execute_action: 'Open or close the sidebar', search: 'Search tabs, pins and spaces', 'next-space': 'Next space', 'prev-space': 'Previous space', 'pin-tab': 'Pin or unpin this tab', 'move-tab': 'Move this tab to another space or group' };
