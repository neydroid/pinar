// The settings sheet. Each choice is saved as soon as it is made.
import { aiStatus } from './ai.js';
import { esc } from './ui.js';
import { T, Tn, setLang } from './lang.js';

const HOURS = [[0, 'Never'], [12, 'After 12 hours'], [24, 'After 1 day'], [168, 'After 1 week']];
const LANGS = [['auto', 'Same as Chrome'], ['en', 'English'], ['es', 'Español']];

// `get()` returns the panel's current view. Returns a function that stops listening.
export function settings(el, { get, other, act, note, host, close, restore }) {
  let reads = false, keys = [], ai = '', gone = false;
  const aiText = () => ({ available: T('Ready. It runs on this computer.'), downloadable: T('Not downloaded yet. Organize or “Ask this space” will offer it.'), downloading: T('Downloading.'), unavailable: T('Not available on this computer. Organizing by site, clean names, commands and sorting by site still work.') })[ai] || T('Checking…');
  const p = () => get().prefs || {};
  const toggle = (name, on, title, text) => `<label class="set"><span><b>${title}</b><small>${text}</small></span><input type="checkbox" role="switch" name="${name}" ${on ? 'checked' : ''}></label>`;
  // What is known about the connection. Chrome does not tell extensions whether its sync works, so the other computers' greetings do.
  let shown = '';
  const when = at => { const m = Math.round((Date.now() - at) / 60e3); return m < 1 ? T('just now') : m < 60 ? T('{0} min ago', m) : m < 1440 ? T('{0} h ago', Math.round(m / 60)) : Tn(Math.round(m / 1440), '{0} day ago', '{0} days ago'); };
  const link = () => {
    const box = el.querySelector('.link'), s = get().sync || {}, v = host?.version;
    if (!box) return;
    let html = '';
    if (s.on) {
      const old = s.others.filter(o => o.v !== v);
      html = (s.others.length ? `<p><b>${T('Connected')}</b> ${s.others.map(o => T('{0}, last change {1}', esc(T(String(o.name))), when(o.at))).join('. ')}.</p>${old.length ? `<p>${T('The other computer has a different version of the extension. Update both to the same one.')}</p>` : ''}`
        : `<p><b>${T('No other computer found yet.')}</b> ${T('It can take a few minutes. If nothing comes, check this on both computers:')}</p><ol><li>${T('This switch is on, and the extension is version {0}.', esc(v))}</li><li>${T('Chrome uses the same Google account.')}</li><li>${T('In Chrome’s settings, under “You and Google”, sync is on and includes Extensions.')}</li></ol>`)
        + ({ full: `<p><b>${T('Chrome’s 100 KB limit is reached, so the latest changes are not synced.')}</b></p>`, wait: `<p>${T('Chrome asked to wait. It tries again within 10 minutes.')}</p>` }[s.error] || '')
        + `<div class="end">${s.others.length ? '' : `<button type="button" class="no" data-a="chromesync">${T('Chrome’s sync settings')}</button>`}<button type="button" class="no" data-a="syncnow">${T('Sync now')}</button></div>`;
    }
    if (html !== shown || !box.innerHTML) { shown = html; box.innerHTML = html; }
  };
  const draw = () => {
    const top = el.querySelector('.plan')?.scrollTop || 0, on = document.activeElement?.name;
    el.innerHTML = `<form tabindex="-1"><h3>${T('Settings')}</h3><div class="plan">
<section><label class="set"><span><b>${T('Put away unused tabs')}</b><small>${T('Closes tabs you haven’t looked at and keeps them under Recently closed. Pins stay.')}</small></span><select name="archive">${HOURS.map(([h, t]) => `<option value="${h}" ${h === p().archive ? 'selected' : ''}>${T(t)}</option>`).join('')}</select></label></section>
<section><label class="set"><span><b>${T('Language')}</b></span><select name="lang">${LANGS.map(([k, t]) => `<option value="${k}" ${k === (p().lang || 'auto') ? 'selected' : ''}>${T(t)}</option>`).join('')}</select></label></section>
<section>${toggle('names', p().names !== false, T('Clean tab names'), T('Drops counters and site names. Long titles are shortened if Chrome’s AI is available. Point at a tab to see its full title.'))}
${host ? toggle('sort', p().sort, T('Sort new tabs'), T('A new tab moves to the group or space that has pins from the same site or topic. It leaves the group when you close it.')) + toggle('hover', p().hover, T('Summaries'), T('Point at a tab to read what it’s about. Needs Chrome’s AI and “Use what’s on pages”.')) : ''}</section>
${host ? `<section><div class="set"><span><b>${T('Chrome’s AI')}</b><small class="ai">${aiText()}</small></span></div></section>
<section>${toggle('reads', reads, T('Use what’s on pages'), T('Needed to pause videos, for summaries, for answers about your tabs and for the names and icons of links you paste. Chrome will ask you to allow it. The developer receives nothing.'))}</section>
<section><div class="set"><b>${T('Shortcuts')}</b><button type="button" class="no" data-a="keys">${T('Change')}</button></div>
<dl>${keys.map(k => `<div><dt>${esc(T(k.what))}</dt><dd>${k.key ? `<kbd>${esc(k.key)}</kbd>` : T('not set')}</dd></div>`).join('')}<div><dt>${T('Go to space 1 to 9, in the sidebar or in search')}</dt><dd><kbd>⌃1</kbd></dd></div></dl></section>
<section>${toggle('sync', get().sync?.on, T('Sync between computers'), T('Keeps your spaces, groups and pins the same through your Google account. Open tabs that aren’t pinned stay on their own computer.'))}<div class="link"></div></section>
<section><div class="set"><span><b>${T('Backup')}</b><small>${T('A file with your spaces, groups and pins.')}</small></span></div><div class="end"><button type="button" class="no" data-a="save">${T('Save a backup')}</button><button type="button" class="no" data-a="restore">${T('Restore')}</button></div></section>` : ''}
<section><div class="set"><span><b>${T('Sidebar side')}</b><small>${T('Chrome has this setting. The button takes you there.')}</small></span><button type="button" class="no" data-a="side">${T('Move to the {0}', T(other()))}</button></div></section>
${host ? `<section><div class="set"><b>${T('Welcome page')}</b><button type="button" class="no" data-a="welcome">${T('Open')}</button></div></section><section><div class="set"><b>${T('Privacy policy')}</b><button type="button" class="no" data-a="privacy">${T('Open')}</button></div></section>` : ''}</div>
<div class="end"><button type="button" class="ok" data-a="close">${T('Done')}</button></div></form>`;
    link();
    el.querySelector('.plan').scrollTop = top;
    (on && el.querySelector(`[name="${on}"]`) || el.firstChild).focus();
  };
  el.onclick = async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'close') close();
    else if (a === 'syncnow') { await act({ op: 'syncNow' }); link(); }
    else if (a === 'chromesync') host.chromeSync();
    else if (a === 'keys') host.changeShortcuts();
    else if (a === 'welcome') host.welcome();
    else if (a === 'privacy') host.privacy();
    else if (a === 'save') note(await host.save());
    else if (a === 'restore') restore();
    else if (a === 'side') { const side = other(); close(); act({ op: 'side', side }); }
  };
  el.onchange = async e => {
    const { name, value, checked } = e.target;
    if (name === 'archive') act({ op: 'prefs', set: { archive: +value } });
    if (name === 'lang') { setLang(value); await act({ op: 'prefs', set: { lang: value } }); setTimeout(() => { if (el.querySelector('.plan')) draw(); }, 300); }
    if (['names', 'sort', 'hover'].includes(name)) act({ op: 'prefs', set: { [name]: checked } });
    if (name === 'sync') { await act({ op: 'sync', on: checked }); setTimeout(() => { if (el.querySelector('.plan')) draw(); }, 300); }
    if (name === 'hover' && checked && !reads) { reads = await host.allowRead(true); if (el.querySelector('.plan')) draw(); }
    if (name === 'reads') { reads = await host.allowRead(checked); if (el.querySelector('.plan')) draw(); }
  };
  // Shown once everything is known, because a redraw in the middle of a click would swallow the click.
  // The AI's state can take a while, so that one line is filled in on its own.
  if (host) {
    Promise.all([host.canRead(), host.shortcuts()]).then(([r, k]) => { reads = r; keys = k; if (!gone) draw(); });
    aiStatus().then(x => { ai = x; if (gone) return; const line = el.querySelector('.ai'); if (line) line.textContent = aiText(); });
  } else draw();
  const watch = setInterval(link, 1500);
  return () => { gone = true; clearInterval(watch); el.onclick = el.onchange = null; };
}
