// The "Organize tabs" sheet: get suggestions, let the person change them, then hand back the final plan.
import { aiStatus, here } from './ai.js';
import { askAI, bySite } from './organize.js';
import { hex, inkOn } from './core.js';
import { ICONS } from './icons.js';
import { esc, svg, icon, P } from './ui.js';
import { T, Tn } from './lang.js';

// Returns a function that stops any work in progress.
export function organizer(el, { space, tabs, groups, apply, close }) {
  const stop = new AbortController(), many = n => Tn(n, '{0} tab', '{0} tabs');
  let plan = [], how = '';
  const frame = (body, buttons) => {
    el.innerHTML = `<form tabindex="-1"><h3>${T('Organize {0}', many(tabs.length))}</h3>${body}<div class="end">${buttons}</div></form>`;
    el.firstChild.onsubmit = e => { e.preventDefault(); finish(); };
    el.firstChild.focus(); // Keeps the keyboard here, so Escape works at every step.
  };
  const cancel = `<button type="button" class="no" data-a="close">${T('Cancel')}</button>`;
  const rest = () => { const used = new Set(plan.flatMap(p => p.tabs)); return tabs.filter(t => !used.has(t)); };

  function working(text, part) {
    frame(`<div class="busy" role="status"><p>${text}</p><progress ${part === undefined ? '' : `max="1" value="${part}"`} aria-label="${T('Progress')}"></progress><p class="how">${here()}</p></div>`, cancel);
  }
  function offer() {
    frame(`<p>${T('Chrome has a free AI model that can sort tabs by topic. It has to be downloaded once, and it needs about 22 GB of free disk space.')}</p><p class="how">${here()}</p>`,
      `<button type="button" class="no" data-a="site">${T('By site instead')}</button><button type="button" class="ok" data-a="get">${T('Download and use')}</button>`);
    el.querySelector('.ok').focus();
  }
  function simple(why) {
    plan = bySite(tabs, groups);
    how = why;
    review();
  }
  async function smart() {
    working(T('Sorting {0} by topic…', many(tabs.length)));
    try {
      plan = await askAI({ space, tabs, groups, signal: stop.signal, onDownload: part => {
        if (part === null) working(T('Sorting {0} by topic…', many(tabs.length)));
        else if (part < 1) working(T('Chrome is downloading the AI model: {0}%. This happens once. If you close this, come back later to finish.', Math.floor(part * 100)), part);
        else working(T('Getting the AI model ready…'));
      } });
      if (stop.signal.aborted) return;
      how = here();
      review();
    } catch (e) {
      if (stop.signal.aborted) return;
      console.warn('Organize tabs:', e);
      simple(T('The AI couldn’t finish this time, so these are grouped by site.'));
    }
  }

  const options = now => [T('Stay in Tabs'), ...plan.map(p => p.name)].map((n, i) => `<option value="${i - 1}" ${i - 1 === now ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const row = (t, at) => `<div class="tabline" data-t="${tabs.indexOf(t)}">${icon(t)}<span class="t" title="${esc(t.title)}">${esc(t.title)}</span><label title="${T('Move to another group')}">${svg(P.chev)}<select aria-label="${T('Group for {0}', esc(t.title))}">${options(at)}</select></label></div>`;
  function review() {
    const left = rest();
    if (!plan.length) {
      frame(`<p>${T('These tabs don’t have much in common, so there is nothing to group.')}</p><p class="how">${esc(how)}</p>`, `<button type="button" class="ok" data-a="close">${T('Close')}</button>`);
      return;
    }
    const top = el.querySelector('.plan')?.scrollTop || 0;
    frame(`<p class="how">${esc(how)} ${T('Nothing moves until you save.')}</p><div class="plan">${plan.map((p, i) => `<section data-g="${i}"><header>
<span class="ic" style="--s:${hex(p.color)};color:${inkOn(p.color)}">${svg(ICONS[p.icon] || ICONS.folder)}</span>${p.id ? `<span class="t"><b>${esc(p.name)}</b> <small>${T('your group')}</small></span>` : `<input value="${esc(p.name)}" maxlength="60" aria-label="${T('Group name')}" autocomplete="off">`}
<button type="button" class="x" data-a="skip" title="${T('Don’t make this group')}" aria-label="${T('Don’t use {0}', esc(p.name))}">${svg(P.x)}</button></header>${p.tabs.map(t => row(t, i)).join('')}</section>`).join('')}
${left.length ? `<section><header><b>${T('Stay in Tabs')}</b></header>${left.map(t => row(t, -1)).join('')}</section>` : ''}</div>`,
    `${cancel}<button class="ok">${Tn(plan.length, 'Save {0} group', 'Save {0} groups')}</button>`);
    el.querySelector('.plan').scrollTop = top;
  }
  function finish() {
    if (plan.length) apply(plan.map(({ id, name, icon: i, color, tabs: list }) => ({ id, name, icon: i, color, tabs: list.map(t => t.id) })));
  }

  el.onclick = e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'close') close();
    else if (a === 'site') simple(T('Grouped by site.'));
    else if (a === 'get') smart(); // Straight from the click, which Chrome requires before it downloads.
    else if (a === 'skip') { plan.splice(b.closest('[data-g]').dataset.g, 1); review(); }
  };
  el.oninput = e => { if (e.target.matches('header input')) plan[e.target.closest('[data-g]').dataset.g].name = e.target.value; };
  el.onchange = e => {
    if (e.target.matches('header input')) { // Show the new name in the lists. An empty name goes back to a usable one.
      const p = plan[e.target.closest('[data-g]').dataset.g];
      p.name = p.name.trim() || T('New group');
      e.target.value = p.name;
      for (const s of el.querySelectorAll('select')) s.innerHTML = options(+s.value);
    }
    if (!e.target.matches('select')) return;
    const t = tabs[e.target.closest('[data-t]').dataset.t], to = plan[e.target.value];
    for (const p of plan) p.tabs = p.tabs.filter(x => x !== t);
    to?.tabs.push(t);
    plan = plan.filter(p => p.tabs.length);
    review();
    el.querySelector(`[data-t="${tabs.indexOf(t)}"] select`)?.focus();
  };

  working(T('Looking at {0}…', many(tabs.length)));
  aiStatus().then(s => {
    if (stop.signal.aborted) return;
    if (s === 'available') smart();
    else if (s === 'unavailable') simple(T('Chrome’s on-device AI isn’t available on this computer, so these are grouped by site.'));
    else offer();
  });
  return () => { stop.abort(); el.onclick = el.oninput = el.onchange = null; };
}
