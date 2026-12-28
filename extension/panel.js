// Draws the sidebar and turns clicks, menus and drags into messages.
// `send(message)` returns a promise of { toast }. Call the returned `draw(view)` with each new state:
// view = { cur, spaces, open: { pinId: true }, act: id | null, tabs: [{ id, title, url, icon, c }],
//          side: 'left' | 'right' | undefined, wantSide: the side to suggest moving to,
//          prefs, short: { long name: short name }, closed: [{ id, title, url, icon, at, idle }], media: [{ id, title, url, icon, muted, paused }] }
import { COLORS, MORE, find, pinsIn, groupsIn, hex, parseHex, isColor, inkOn, readsDark, cleanUrl, oneEmoji, readLinks, newLinks } from './core.js';
import { ICONS, ICON_INFO } from './icons.js';
import { ARTS, backdrop } from './art.js';
import { badge, esc, svg, icon, mendIcons, P } from './ui.js';
import { digit, finder, openHit } from './search.js';
import { settings } from './settings.js';
import { aiStatus } from './ai.js';
import { asker } from './ask.js';
import { parse, understand } from './commands.js';
import { tidyName } from './names.js';
import { organizer } from './organizer.js';
import { T, Tn, setLang, spanish } from './lang.js';
import { ICONS_ES } from './es.js';

// `host`, if given, turns on organizing tabs and the settings that need the browser:
//   { save(), pick(), shortcuts(), changeShortcuts(), canRead(), allowRead(on), lookUp(pins), welcome(), summary(tab, signal) }. pick() resolves to a checked backup.
const plain = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function mount(root, send, host) {
  root.classList.add('sb');
  root.innerHTML = '<div class="list"></div><div class="media"></div><nav></nav><div class="tip" hidden></div><div class="toast" role="status" hidden></div><div class="pop" hidden></div><div class="about" role="tooltip" hidden></div>';
  const [list, media, nav, tip, toast, pop, about] = root.children;
  let V, drag = null, late = null, timer, back;
  let halt = null; // Stops the organizer's work when its sheet closes.
  let peek = null; // Unsaved edits shown while the editor is open: { id, name, color, icon, art }.
  const look = n => (peek && peek.id === n.id ? { ...n, ...peek } : n);
  const other = () => (V.side === 'left' ? 'right' : 'left');
  const sortable = tabs => tabs.filter(t => !/^chrome:\/\/newtab/.test(t.url));
  const space = () => V.spaces.find(s => s.id === V.cur);

  // The name to show for a tab or pin. The full title stays in the tooltip.
  const named = t => { if (t.named || V.prefs?.names === false) return t.title; const n = tidyName(t.title, t.url); return V.short?.[n] || n; };
  const tooltip = t => (V.prefs?.hover ? '' : `title="${esc(t.title)}"`); // The summary card takes its place.
  function say(text) {
    toast.innerHTML = `<span class="t">${esc(text)}</span><button data-do="undo">${T('Undo')}</button>`;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 7000);
  }
  async function act(m) {
    const r = await send(m);
    if (r?.note) note(r.note);
    if (!r?.toast) return r;
    say(r.toast);
    return r;
  }

  const btn = (what, id, label, p) => `<button class="x" data-do="${what}" data-k="${what}${id}" title="${label}" aria-label="${label}">${svg(p)}</button>`;
  const pinRow = (p, d) => {
    const on = V.act === p.id, open = V.open[p.id];
    return `<div class="row ${on ? 'on' : ''} ${open ? '' : 'shut'}" style="--d:${d}" draggable="true" data-kind="pin" data-id="${p.id}">
<button class="go" data-do="openPin" data-k="${p.id}" ${tooltip(p)} ${on ? 'aria-current="true"' : ''} aria-label="${esc(p.title)}${open ? '' : T(', closed, click to open')}">${icon(p)}<span class="t">${esc(named(p))}</span></button>
${p.temp ? btn('keep', p.id, T('Keep pinned'), P.pin) : ''}${btn('menu', p.id, T('More'), P.more)}${open ? btn('closePin', p.id, T('Close tab'), P.x) : ''}</div>`;
  };
  const nodes = (items, d) => items.map(n => (n.items ? groupRow(n, d) : pinRow(n, d))).join('');
  const groupRow = (saved, d) => {
    const g = look(saved);
    const pins = pinsIn(g.items), live = pins.find(p => p.id === V.act);
    return `<div class="row fold" style="--d:${d}" draggable="true" data-kind="group" data-id="${g.id}">
<button class="go" data-do="toggle" data-k="${g.id}" aria-expanded="${!!g.open}" title="${esc(g.name)}">${badge(g)}<span class="t">${esc(g.name)}</span><span class="chev">${svg(P.chev)}</span><span class="n">${pins.length || ''}</span></button>
${btn('addIn', g.id, T('New group inside'), P.addgrp)}${btn('menu', g.id, T('More'), P.more)}</div>`
      + (g.open ? `<div class="kids" style="--d:${d};--s:${hex(g.color)}">${nodes(g.items, d + 1)}</div>` : live ? pinRow(live, d + 1) : '');
  };
  const tabRow = t => `<div class="row ${V.act === t.id ? 'on' : ''}" draggable="true" data-kind="tab" data-id="${t.id}">
<button class="go" data-do="openTab" data-k="${t.id}" ${tooltip(t)} ${V.act === t.id ? 'aria-current="true"' : ''}>${icon(t)}<span class="t">${esc(named(t))}</span></button>
${btn('pinTab', t.id, T('Pin'), P.pin)}${btn('closeTab', t.id, T('Close tab'), P.x)}</div>`;

  function draw(v) {
    setLang(v.prefs?.lang);
    nav.setAttribute('aria-label', T('Spaces'));
    if (drag) { late = v; return; }
    V = v;
    paint();
  }
  function paint() {
    hideAbout();
    const v = V, s = look(space()), k = document.activeElement?.dataset?.k, top = list.scrollTop;
    const skin = peek?.id === 'new' ? peek : s, art = ARTS[skin.art];
    root.style.setProperty('--c', hex(skin.color));
    root.style.background = art ? backdrop(skin.art) : skin.solid ? hex(skin.color) : '';
    root.style.colorScheme = art || skin.solid ? ((art ? art.ink === 'dark' : readsDark(skin.color)) ? 'light' : 'dark') : ''; // The background decides, not the system theme.
    root.classList.toggle('art', !!art || !!skin.solid);
    root.classList.toggle('solid', !art && !!skin.solid);
    list.innerHTML = `<div class="head"><h2 class="t">${esc(s.name)}</h2><span class="x2">${btn('find', '', T('Search tabs, pins and spaces'), P.find)}${btn('menuSpace', '', T('Space options'), P.more)}</span></div>
<div class="head sec" data-zone="pins"><h3>${T('Pinned')}</h3>${btn('addGroup', '', T('New group'), P.addgrp)}</div>
${nodes(s.items, 0) || `<p class="none" data-zone="pins">${T('Pin a tab and it stays here, open or closed.')}</p>`}
<div class="head sec" data-zone="tabs"><h3>${T('Tabs')}</h3><span class="x2">${host && sortable(v.tabs).length > 2 ? `<button class="tidy" data-do="organize" data-k="organize">${svg(ICONS.sparkles)}${T('Organize')}</button>` : ''}${v.closed?.length ? btn('closed', '', T('Recently closed'), P.clock) : ''}</span></div>${v.tabs.map(tabRow).join('')}
<button class="new" data-do="newTab" data-k="new" data-zone="tabs">${svg(P.plus)}${T('New tab')}</button>`;
    media.innerHTML = (v.media || []).map(m => `<div class="sound" data-id="${m.id}"><button class="go" data-do="openTab" data-k="s${m.id}" title="${esc(m.title)}">${icon(m)}<span class="t">${esc(m.title)}</span></button>
${host ? btn(m.paused ? 'play' : 'pause', m.id, m.paused ? T('Play') : T('Pause'), m.paused ? P.play : P.pause) : ''}${m.paused ? '' : btn('mute', m.id, m.muted ? T('Unmute') : T('Mute'), m.muted ? P.mute : P.loud)}</div>`).join('');
    nav.innerHTML = v.spaces.map(look).map(x => `<button data-do="go" data-space="${x.id}" data-k="${x.id}" aria-pressed="${x.id === v.cur}" aria-label="${esc(x.name)}" title="${esc(x.name)}"><i style="--s:${ARTS[x.art]?.base || hex(x.color)}"></i>${x.id === v.cur ? `<span class="t">${esc(x.name)}</span>` : ''}</button>`).join('')
      + `<button data-do="addSpace" data-k="addSpace" aria-label="${T('Add a space')}" title="${T('Add a space')}">${svg(P.plus)}</button>`;
    tip.hidden = !v.wantSide || v.wantSide === v.side;
    if (!tip.hidden) tip.innerHTML = `<p>${T('Only Chrome can move the sidebar. In its settings, scroll to “Side panel position” and choose <b>{0}</b>. You do this once.', T(v.wantSide))}</p><div><button data-do="side" data-side="${v.wantSide}">${T('Open settings')}</button><button data-do="keepSide">${T('Not now')}</button></div>`;
    list.scrollTop = top;
    if (k && pop.hidden) root.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus();
  }

  // Popovers: menus, editors and search.
  function place(at) {
    const r = root.getBoundingClientRect();
    hideAbout();
    toast.hidden = true;
    pop.hidden = false;
    list.inert = media.inert = nav.inert = true; // Also keeps the rows' tooltips from covering what is open.
    pop.style.left = `${Math.max(8, Math.min(at.x - r.left, r.width - pop.offsetWidth - 8))}px`;
    pop.style.top = `${Math.max(8, Math.min(at.y - r.top, r.height - pop.offsetHeight - 8))}px`;
  }
  function shut() {
    if (pop.hidden) return;
    halt?.();
    halt = null;
    pop.hidden = true;
    pop.innerHTML = '';
    pop.classList.remove('sheet', 'tall', 'finder', 'sorter');
    list.inert = media.inert = nav.inert = false;
    if (peek) { peek = null; paint(); }
    if (back) root.querySelector(`[data-k="${CSS.escape(back)}"]`)?.focus();
  }
  // items: [label, action, icon html, indent] or null for a line.
  function menu(items, at) {
    pop.innerHTML = items.map((x, i) => (x ? `<button data-i="${i}" style="padding-left:${10 + (x[3] || 0) * 14}px">${x[2] || ''}<span class="t">${esc(x[0])}</span></button>` : '<hr>')).join('');
    pop.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { shut(); items[b.dataset.i][1](); } };
    place(at);
    pop.querySelector('button')?.focus();
  }
  function editPin(id) {
    const p = find(V, id).node;
    let mark = p.mark;
    pop.onclick = null;
    pop.classList.add('sheet', 'tall');
    pop.innerHTML = `<form novalidate><label>${T('Name')}<span class="with"><b></b><input name="name" maxlength="300" value="${esc(p.title)}" autocomplete="off"></span></label>
<label>${T('Link')}<input name="url" value="${esc(p.url)}" autocomplete="off" spellcheck="false" inputmode="url" aria-describedby="bad"></label><p id="bad" role="alert" hidden>${T('That doesn’t look like a link.')}</p>
<div class="shorter"></div><div class="custom"><button type="button" class="no" data-site>${T('Site icon')}</button><input name="emoji" placeholder="Emoji" aria-label="${T('Use an emoji as the icon')}" autocomplete="off"></div>
<label class="look">${svg(P.find)}<input name="q" placeholder="${T('Search icons')}" aria-label="${T('Search icons')}" autocomplete="off" spellcheck="false"></label><div class="icons"></div><div class="end"><button type="button" class="no">${T('Cancel')}</button><button class="ok">${T('Save')}</button></div></form>`;
    const form = pop.firstChild, { name, url, emoji, q } = form.elements, bad = form.querySelector('#bad');
    const grid = iconGrid(form.querySelector('.icons'), q, key => { mark = key; press(); });
    const press = () => {
      form.querySelector('b').innerHTML = icon({ ...p, mark });
      form.querySelector('[data-site]').setAttribute('aria-pressed', !mark);
      if (document.activeElement !== emoji) emoji.value = mark && !ICONS[mark] ? mark : '';
      grid.press(mark);
    };
    emoji.oninput = () => { const e = oneEmoji(emoji.value); if (e) { mark = e; emoji.value = e; press(); } };
    emoji.onblur = press;
    // The pages above this one on the same site, for when a page deep inside was pinned by mistake.
    const offer = () => {
      let list = [];
      try {
        const u = new URL(cleanUrl(url.value)), parts = u.pathname.split('/').filter(Boolean);
        if (/^https?:$/.test(u.protocol)) list = parts.map((_, n) => `${u.origin}/${parts.slice(0, n).join('/')}`).reverse().slice(0, 3);
        if (!list.length && (u.search || u.hash) && /^https?:$/.test(u.protocol)) list = [`${u.origin}/`];
      } catch { /* Not a link yet. */ }
      form.querySelector('.shorter').innerHTML = list.length ? `<small>${T('Use a shorter link')}</small>${list.map(x => `<button type="button" data-url="${esc(x)}" class="t">${esc(x.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</button>`).join('')}` : '';
    };
    form.onclick = e => {
      const b = e.target.closest('button');
      if (b && 'site' in b.dataset) { mark = undefined; press(); }
      else if (b?.className === 'no') shut();
      else if (b?.dataset.url) { url.value = b.dataset.url; bad.hidden = true; offer(); url.focus(); }
    };
    form.oninput = e => { if (e.target === url) { bad.hidden = true; offer(); } };
    form.onsubmit = e => {
      e.preventDefault();
      if (!cleanUrl(url.value)) { bad.hidden = false; url.focus(); return; }
      const m = { op: 'editPin', id, name: name.value, url: url.value === p.url ? p.url : cleanUrl(url.value), mark: mark || '' };
      shut();
      act(m);
    };
    offer();
    place({ x: 0, y: 0 });
    press();
    grid.reveal();
    name.select();
  }
  // Gets the names and icons that pins still miss. `asked`: from the menu, so it also says when there is nothing to do.
  async function fill(pins, asked) {
    if (asked) note(T('Getting names and icons…'));
    const { n, bad } = await host.lookUp(pins);
    while (!asked && bad && !toast.hidden) await new Promise(r => { setTimeout(r, 500); }); // Leave Undo in reach.
    if (bad) note(Tn(bad, '{0} page didn’t give its name. It gets one when you open it.', '{0} pages didn’t give their names. They get one when you open them.'));
    else if (asked) note(n ? T('Names and icons are ready.') : T('Nothing is missing here.'));
  }
  const fillFrom = items => Promise.resolve(host.allowRead(true)).then(yes => (yes ? fill(pinsIn(items), true) : note(T('Without that permission, names and icons load when you open each page.')))).catch(console.error);
  // A box for a list of links. Each one becomes a pin in the group, or in the space when there is no `parent`.
  function pasteLinks(parent) {
    const to = { space: V.cur, parent }, into = parent ? find(V, parent).node : space();
    pop.onclick = null;
    pop.classList.add('sheet');
    pop.innerHTML = `<form><label class="paste">${T('Paste links into {0}', esc(into.name))}<textarea name="text" placeholder="https://…" autocomplete="off" spellcheck="false" aria-describedby="count"></textarea></label>
<p id="count" role="status"></p>${host ? `<label class="set"><span><b>${T('Get names and icons')}</b><small>${T('Visits each new link once, without opening a tab. Chrome may ask you to allow it.')}</small></span><input type="checkbox" role="switch" name="look" checked></label>` : ''}<div class="end"><button type="button" class="no">${T('Cancel')}</button><button class="ok">${T('Add')}</button></div></form>`;
    const form = pop.firstChild, { text, look } = form.elements, count = form.querySelector('#count'), ok = form.querySelector('.ok');
    let fresh = 0;
    text.oninput = () => {
      const links = readLinks(text.value), had = links.length - (fresh = newLinks(links, into.items).length);
      count.textContent = !text.value.trim() ? T('One link per line. Markdown lists work too, and keep their titles.') : !links.length ? T('There are no links in this text.')
        : [fresh && Tn(fresh, '{0} new link.', '{0} new links.'), had && Tn(had, '{0} is already here.', '{0} are already here.')].filter(Boolean).join(' ');
      ok.disabled = !fresh;
    };
    form.querySelector('.no').onclick = shut;
    form.onsubmit = e => {
      e.preventDefault();
      if (!fresh) return;
      const m = { op: 'addLinks', to, text: text.value }, allowed = look?.checked && host.allowRead(true); // Chrome's question has to come straight from the click.
      shut();
      act(m).then(async r => { if (r?.pins && await allowed) await fill(r.pins); }).catch(console.error);
    };
    text.oninput();
    place({ x: 0, y: 0 });
    text.focus();
  }
  // Every color on offer: Chrome's nine, the extra ones, then custom colors already used somewhere.
  function swatches() {
    const all = Object.entries({ ...Object.fromEntries(Object.keys(COLORS).map(k => [T(k[0].toUpperCase() + k.slice(1)), k])), ...Object.fromEntries(Object.entries(MORE).map(([n, c]) => [T(n), c])) });
    const known = new Set(all.map(([, c]) => c)), used = V.spaces.flatMap(s => [s.color, ...groupsIn(s.items).map(x => x.g.color)]);
    for (const c of used) if (isColor(c) && !known.has(c)) { known.add(c); all.push([c, c]); }
    return all; // [name, saved value]
  }
  // The row with the system's color picker and a hex field. `pick(color)` runs for every valid change.
  const customRow = extra => `<div class="custom"><label class="well" title="${T('Pick any color')}"><input type="color" name="well" aria-label="${T('Pick any color')}"></label><input name="hex" maxlength="7" placeholder="#2f6bff" aria-label="${T('Hex color')}" autocomplete="off" spellcheck="false">${extra || ''}</div>`;
  function customColor(form, get, pick) {
    const { well, hex: field } = form.elements;
    const show = () => { well.value = hex(get()); if (document.activeElement !== field) field.value = hex(get()); };
    well.oninput = () => { pick(parseHex(well.value)); };
    field.oninput = () => { const c = parseHex(field.value); if (c) pick(c); };
    field.onblur = show; // Half-typed codes go back to the color in use.
    return show;
  }
  // Leaves the previewed look on screen until the saved state arrives.
  function keep() {
    const node = peek && (V.spaces.find(s => s.id === peek.id) || find(V, peek.id)?.node);
    if (node) { const { id, ...now } = peek; Object.assign(node, now); }
  }
  const note = text => { toast.innerHTML = `<span>${esc(text)}</span>`; toast.hidden = false; clearTimeout(timer); timer = setTimeout(() => { toast.hidden = true; }, 7000); };
  function openFinder() {
    pop.onclick = null;
    pop.classList.add('finder');
    finder(pop, send({ op: 'find' }), x => { back = null; shut(); openHit(act, x); }, undefined, { parse, understand, ready: async () => !!host && (await aiStatus()) === 'available' });
    place({ x: 0, y: 0 });
    pop.querySelector('input').focus();
  }
  function askSpace(catchUp) {
    const s = space();
    pop.onclick = null;
    pop.classList.add('sheet', 'sorter');
    place({ x: 0, y: 0 });
    halt = asker(pop, { name: s.name, catchUp, close: shut, read: () => send({ op: 'read', space: s.id }), canRead: host.canRead, allowRead: host.allowRead,
      go: id => { back = null; shut(); act({ op: /^t\d+$/.test(id) ? 'openTab' : 'openPin', id }); } });
  }
  function organize() {
    const s = space();
    pop.onclick = null;
    pop.classList.add('sheet', 'sorter');
    place({ x: 0, y: 0 });
    halt = organizer(pop, {
      space: s.name, tabs: sortable(V.tabs), close: shut,
      groups: groupsIn(s.items).map(({ g }) => ({ id: g.id, name: g.name, color: g.color, icon: g.icon, has: pinsIn(g.items).map(p => p.title) })),
      apply: groups => { shut(); act({ op: 'organize', space: s.id, groups }); },
    });
  }
  async function restore(at) {
    const b = await host.pick();
    if (!b) return;
    if (b.error) { note(b.error); return; }
    const many = (n, w) => Tn(n, `{0} ${w}`, `{0} ${w}s`), groups = b.spaces.flatMap(s => groupsIn(s.items)).length, pins = b.spaces.flatMap(s => pinsIn(s.items)).length;
    pop.onclick = null;
    pop.innerHTML = `<form><h3>${T('Restore this backup?')}</h3><p>${b.date ? `${T('Saved {0}.', esc(b.date))} ` : ''}${T('It has {0}, {1} and {2}.', many(b.spaces.length, 'space'), many(groups, 'group'), many(pins, 'pin'))}</p>
<button class="ok" data-mode="replace">${T('Replace what I have now')}</button><button class="no" type="button" data-mode="add">${T('Add as extra spaces')}</button><button class="no" type="button">${T('Cancel')}</button><p>${T('Your open tabs stay open either way.')}</p></form>`;
    pop.firstChild.onclick = e => {
      const x = e.target.closest('button');
      if (!x) return;
      e.preventDefault();
      shut();
      if (x.dataset.mode) act({ op: 'import', mode: x.dataset.mode, spaces: b.spaces });
    };
    place(at);
    pop.querySelector('.ok').focus();
  }
  // The space editor: a sheet with every background in a grid. The lower part of the panel stays clear to show the choice.
  function spaceSheet({ id, title, name, color, art, solid, ok }) {
    const of = scene => Object.keys(ARTS).filter(k => !!ARTS[k].scene === scene);
    const sets = { Scenes: of(true), Gradients: of(false), Colors: swatches().map(([, c]) => c) }, names = Object.fromEntries(swatches().map(([n, c]) => [c, n]));
    let set = !ARTS[art] ? 'Colors' : ARTS[art].scene ? 'Scenes' : 'Gradients';
    pop.onclick = null;
    pop.classList.add('sheet');
    pop.innerHTML = `<form><label>${title}<input name="name" maxlength="60" placeholder="${T('Name')}" value="${esc(name)}" autocomplete="off"></label>
<div class="tabs" role="group" aria-label="${T('Kind of background')}">${Object.keys(sets).map(k => `<button type="button" data-set="${k}">${T(k)}</button>`).join('')}</div>
${customRow(`<label class="full"><input type="checkbox" name="solid">${T('Full color')}</label>`)}<div class="grid"></div><div class="end"><button type="button" class="no">${T('Cancel')}</button><button class="ok">${T('Save')}</button></div></form>`;
    const form = pop.firstChild, grid = form.querySelector('.grid');
    const tiles = () => [...grid.querySelectorAll('button')], part = k => ARTS[k]?.set || 'Classics';
    const picked = k => (set === 'Colors' ? !ARTS[art] && k === color : k === art);
    const press = () => { for (const b of tiles()) b.setAttribute('aria-pressed', picked(b.dataset.pick)); showCustom(); };
    const showCustom = customColor(form, () => color, c => { color = c; art = undefined; press(); });
    form.elements.solid.checked = !!solid;
    form.elements.solid.onchange = () => { art = undefined; press(); preview(); }; // Full color means the color, not a picture.
    const show = () => {
      for (const b of form.querySelectorAll('[data-set]')) b.setAttribute('aria-pressed', b.dataset.set === set);
      grid.innerHTML = sets[set].map((k, i, all) => `${set === 'Scenes' && (!i || part(k) !== part(all[i - 1])) ? `<h3>${T(part(k))}</h3>` : ''}<button type="button" data-pick="${k}"><i></i><span>${ARTS[k] ? T(ARTS[k].name) : esc(names[k])}</span></button>`).join('');
      for (const b of tiles()) b.firstChild.style.background = backdrop(b.dataset.pick) || hex(b.dataset.pick);
      grid.classList.toggle('flat', set === 'Colors');
      form.querySelector('.custom').hidden = set !== 'Colors';
      press();
      grid.scrollTop = 0;
      grid.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
    };
    const preview = () => { solid = form.elements.solid.checked; peek = { id, color, art, solid, name: form.elements.name.value.trim() || name }; paint(); };
    form.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.className === 'no') shut();
      else if (b.dataset.set) { set = b.dataset.set; show(); }
      else if (b.dataset.pick) {
        if (set === 'Colors') { color = b.dataset.pick; art = undefined; }
        else { art = b.dataset.pick; color = ARTS[art].color; } // The picture brings a matching color for Chrome's tab group.
        press();
        preview();
      }
    };
    grid.onkeydown = e => { // Arrow keys walk through the backgrounds, trying each one on.
      if (!/^Arrow/.test(e.key)) return;
      e.preventDefault();
      const next = arrow(tiles(), e.target.closest('button'), e.key);
      if (next) { next.focus(); next.click(); }
    };
    form.oninput = preview;
    form.onsubmit = e => { e.preventDefault(); const n = form.elements.name.value; keep(); shut(); ok({ name: n, color, art, solid }); };
    place({ x: 0, y: 0 });
    show();
    form.elements.name.select();
  }
  // Where an arrow key leads from `me` in a grid of buttons. Up and down go to the nearest one in the next row, also across sections.
  function arrow(all, me, key) {
    if (!me || !/^Arrow(Up|Down)$/.test(key)) return all[all.indexOf(me) + (key === 'ArrowRight' ? 1 : -1)];
    const r = me.getBoundingClientRect(), down = key === 'ArrowDown', far = all.map(b => [b, b.getBoundingClientRect()]).filter(([, s]) => (down ? s.top > r.top + 5 : s.top < r.top - 5));
    const row = far.length && (down ? Math.min : Math.max)(...far.map(([, s]) => s.top));
    return far.filter(([, s]) => Math.abs(s.top - row) < 5).sort((a, b) => Math.abs(a[1].left - r.left) - Math.abs(b[1].left - r.left))[0]?.[0];
  }
  // Every icon, by section or by search. `pick(key)` runs on a click, on Enter in the search and with the arrow keys.
  function iconGrid(box, q, pick) {
    let now;
    const press = key => { now = key; for (const b of box.querySelectorAll('[data-icon]')) b.setAttribute('aria-pressed', b.dataset.icon === now); };
    const show = () => {
      const words = plain(q.value).split(/\s+/).filter(Boolean);
      const hits = ICON_INFO.filter(x => words.every(w => plain(`${x.section} ${T(x.section)} ${x.words} ${ICONS_ES[x.key] || ''}`).split(' ').some(t => t.startsWith(w))));
      const some = l => `<div>${l.map(x => `<button type="button" data-icon="${x.key}" aria-label="${esc((spanish() && ICONS_ES[x.key] || x.words).split(' ').slice(0, 2).join(' '))}">${svg(ICONS[x.key])}</button>`).join('')}</div>`;
      box.innerHTML = words.length ? (hits.length ? some(hits) : `<p class="none">${T('No icon for that. Try another word.')}</p>`)
        : [...new Set(hits.map(x => x.section))].map(c => `<h3>${T(c)}</h3>${some(hits.filter(x => x.section === c))}`).join('');
      press(now);
    };
    box.onclick = e => { const b = e.target.closest('[data-icon]'); if (b) pick(b.dataset.icon); };
    q.oninput = show;
    q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (q.value.trim()) box.querySelector('[data-icon]')?.click(); } };
    box.onkeydown = e => {
      if (!/^Arrow/.test(e.key)) return;
      e.preventDefault();
      const to = arrow([...box.querySelectorAll('[data-icon]')], e.target.closest('[data-icon]'), e.key);
      if (to) { to.focus(); to.click(); }
    };
    show();
    return { press, reveal() { const b = box.querySelector('[aria-pressed=true]'); if (b) box.scrollTop = b.offsetTop - box.offsetTop - 60; } };
  }
  // The group editor: a sheet with the colors and every icon, by section or by search.
  function groupSheet({ id, title, name, color, icon: pick, ok }) {
    pop.onclick = null;
    pop.classList.add('sheet', 'tall');
    pop.innerHTML = `<form><label>${title}<span class="with"><b></b><input name="name" maxlength="60" placeholder="${T('Name')}" value="${esc(name)}" autocomplete="off"></span></label>
<div class="sw" role="group" aria-label="${T('Color')}">${swatches().map(([n, c]) => `<button type="button" data-color="${c}" aria-label="${esc(n)}" title="${esc(n)}"><i style="--s:${hex(c)}"></i></button>`).join('')}</div>${customRow()}
<label class="look">${svg(P.find)}<input name="q" placeholder="${T('Search icons')}" aria-label="${T('Search icons')}" autocomplete="off" spellcheck="false"></label>
<div class="icons"></div><div class="end"><button type="button" class="no">${T('Cancel')}</button><button class="ok">${T('Save')}</button></div></form>`;
    const form = pop.firstChild, box = form.querySelector('.icons'), q = form.elements.q;
    const press = () => {
      for (const b of form.querySelectorAll('[data-color]')) b.setAttribute('aria-pressed', b.dataset.color === color);
      grid.press(pick);
      form.querySelector('b').innerHTML = badge({ color, icon: pick });
      showCustom();
    };
    const showCustom = customColor(form, () => color, c => { color = c; press(); });
    const grid = iconGrid(box, q, key => { pick = key; press(); preview(); });
    const preview = () => { if (id) { peek = { id, color, icon: pick, name: form.elements.name.value.trim() || name }; paint(); } };
    form.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.className === 'no') { shut(); return; }
      if (!b.dataset.color) return;
      color = b.dataset.color;
      press();
      preview();
    };
    form.oninput = e => { if (e.target !== q) preview(); };
    form.onsubmit = e => { e.preventDefault(); const n = form.elements.name.value; keep(); shut(); ok({ name: n, color, icon: pick }); };
    place({ x: 0, y: 0 });
    press();
    grid.reveal();
    form.elements.name.select();
  }
  function closedMenu(at) {
    menu([...V.closed.slice(0, 15).map(c => [c.title, () => act({ op: 'reopen', id: c.id }), icon(c)]), null, [T('Clear this list'), () => act({ op: 'clearClosed' })]], at);
  }
  const openSettings = at => {
    pop.onclick = null;
    pop.classList.add('sheet', 'sorter');
    place({ x: 0, y: 0 });
    halt = settings(pop, { get: () => V, other, act, note, host, close: shut, restore: () => { shut(); restore(at); } });
  };
  const newGroup = parent => groupSheet({ title: T('New group'), name: '', color: parent ? find(V, parent).node.color : space().color, icon: 'folder',
    ok: r => act({ op: 'newGroup', ...r, to: { space: V.cur, parent } }) });
  function moveMenu(kind, id, at) {
    const self = kind === 'group' ? find(V, id).node : null;
    const inside = self ? new Set([id, ...groupsIn(self.items).map(x => x.g.id)]) : new Set();
    const go = to => () => act(kind === 'tab' ? (to.tab ? { op: 'moveTab', id, space: to.space } : { op: 'pinTab', id, to }) : { op: 'move', id, to });
    const dot = c => `<span class="ic" style="--s:${hex(c)}"></span>`;
    menu(V.spaces.flatMap(s => [
      [s.name, go({ space: s.id, tab: true }), dot(s.color)],
      ...groupsIn(s.items).filter(x => !inside.has(x.g.id)).map(({ g, depth }) => [g.name, go({ space: s.id, parent: g.id }), badge(g), depth + 1]),
    ]), at);
  }
  function rowMenu(kind, id, at) {
    if (kind === 'tab') return menu([[T('Pin'), () => act({ op: 'pinTab', id })], [T('Move to…'), () => moveMenu(kind, id, at)], null, [T('Close tab'), () => act({ op: 'closeTab', id })]], at);
    const n = find(V, id)?.node;
    if (!n) return;
    if (kind === 'pin') {
      return menu([
        ...(n.temp ? [[T('Keep pinned'), () => act({ op: 'keep', id })]] : []),
        [T('Edit name, link and icon'), () => editPin(id)],
        [T('Move to…'), () => moveMenu(kind, id, at)],
        ...(V.open[id] ? [[T('Replace link with current page'), () => act({ op: 'repin', id })], [T('Close tab'), () => act({ op: 'closePin', id })]] : []),
        null, [T('Unpin'), () => act({ op: 'remove', id })],
      ], at);
    }
    return menu([
      [T('Edit name, color, icon'), () => groupSheet({ id, title: T('Edit group'), name: n.name, color: n.color, icon: n.icon, ok: r => act({ op: 'editGroup', id, ...r }) })],
      [T('New group inside'), () => newGroup(id)], [T('Paste a list of links'), () => pasteLinks(id)], ...(host && pinsIn(n.items).length ? [[T('Get names and icons'), () => fillFrom(n.items)]] : []), [T('Move to…'), () => moveMenu(kind, id, at)],
      ...(pinsIn(n.items).length ? [null, [T('Open all'), () => act({ op: 'openAll', id })], [T('Close all'), () => act({ op: 'closeAll', id })]] : []),
      null, [T('Ungroup, keep its pins'), () => act({ op: 'ungroup', id })], [T('Delete with its pins'), () => act({ op: 'remove', id })],
    ], at);
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button[data-do]');
    if (!b) return;
    const d = b.dataset.do, row = b.closest('.row,.sound'), id = row?.dataset.id, r = b.getBoundingClientRect(), at = { x: r.left, y: r.bottom + 2 };
    back = b.dataset.k;
    if (d === 'undo') { toast.hidden = true; send({ op: 'undo' }); }
    else if (d === 'go') act({ op: 'go', space: b.dataset.space });
    else if (d === 'side') act({ op: 'side', side: b.dataset.side });
    else if (d === 'find') openFinder();
    else if (d === 'organize') organize();
    else if (d === 'pause') { // Chrome's question about reading pages has to come straight from the click.
      Promise.resolve(host.allowRead(true)).then(yes => (yes ? act({ op: 'pause', id }) : note(T('Without that permission the sidebar can only mute this tab.'))));
    } else if (d === 'closed') closedMenu(at);
    else if (d === 'menu') rowMenu(row.dataset.kind, id, at);
    else if (d === 'addGroup') newGroup(null);
    else if (d === 'addIn') newGroup(id);
    else if (d === 'addSpace') {
      const used = new Set(V.spaces.map(s => s.color));
      spaceSheet({ id: 'new', title: T('New space'), name: '', color: Object.keys(COLORS).find(c => !used.has(c)) || 'blue', ok: x => act({ op: 'newSpace', ...x }) });
    } else if (d === 'menuSpace') {
      const s = space();
      menu([[T('Edit name and background'), () => spaceSheet({ id: s.id, art: s.art, solid: s.solid, title: T('Edit space'), name: s.name, color: s.color, ok: x => act({ op: 'editSpace', id: s.id, ...x }) })],
        [T('New group'), () => newGroup(null)], [T('Paste a list of links'), () => pasteLinks()], ...(host && pinsIn(s.items).length ? [[T('Get names and icons'), () => fillFrom(s.items)]] : []),
        ...(host ? [null, [T('Catch me up'), () => askSpace(true), svg(ICONS.sparkles)], [T('Ask this space…'), () => askSpace(false), svg(ICONS.sparkles)], null] : []), [T('Settings'), () => openSettings(at)], ...(V.spaces.length > 1 ? [null, [T('Delete space'), () => act({ op: 'removeSpace', id: s.id })]] : [])], at);
    } else act({ op: d, id });
  });
  root.addEventListener('contextmenu', e => {
    const row = e.target.closest('.row');
    if (!row) return;
    e.preventDefault();
    back = row.dataset.id;
    const r = row.getBoundingClientRect();
    rowMenu(row.dataset.kind, row.dataset.id, e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + 20, y: r.bottom });
  });
  root.addEventListener('auxclick', e => {
    const row = e.target.closest('.row');
    if (e.button !== 1 || !row || row.dataset.kind === 'group') return;
    e.preventDefault();
    act({ op: row.dataset.kind === 'pin' ? 'closePin' : 'closeTab', id: row.dataset.id });
  });
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.classList.contains('sheet') && !pop.contains(e.target)) { back = null; shut(); } }, true);
  document.addEventListener('keydown', e => {
    const s = digit(e) && pop.hidden && V.spaces[digit(e) - 1];
    if (s) { e.preventDefault(); act({ op: 'go', space: s.id }); }
  });
  root.addEventListener('keydown', e => {
    if (pop.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); shut(); }
    if (/^Arrow(Up|Down)$/.test(e.key) && !pop.querySelector('form,.find')) {
      e.preventDefault();
      const all = [...pop.querySelectorAll('button')], i = all.indexOf(document.activeElement);
      all[(i + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus();
    }
  });
  mendIcons(root);

  // Pointing at a row for a moment shows a few lines about its page.
  let point, look2;
  function hideAbout() { clearTimeout(point); look2?.abort(); about.hidden = true; }
  list.addEventListener('pointerover', e => {
    const row = e.target.closest('.row'), id = row?.dataset.id;
    if (!host || !V?.prefs?.hover || drag || !pop.hidden || row?.contains(e.relatedTarget)) return;
    hideAbout();
    if (!row || row.dataset.kind === 'group') return;
    point = setTimeout(async () => {
      const t = V.tabs.find(x => x.id === id) || find(V, id)?.node, { signal } = (look2 = new AbortController());
      if (!t) return;
      const show = text => {
        about.innerHTML = `<b>${esc(t.title)}</b><small class="t">${esc(t.url.replace(/^https?:\/\/(www\.)?/, '').split(/[?#]/)[0].replace(/\/$/, ''))}</small>${text ? `<p>${esc(text)}</p>` : ''}`;
        about.hidden = false;
        const r = root.getBoundingClientRect(), b = row.getBoundingClientRect(), under = b.bottom - r.top + 4;
        about.style.top = `${under + about.offsetHeight > r.height - 8 ? Math.max(8, b.top - r.top - about.offsetHeight - 4) : under}px`;
      };
      show('');
      const text = await host.summary(t, signal).catch(() => '');
      if (!signal.aborted && text && row.isConnected) show(text);
    }, 600);
  });
  list.addEventListener('pointerleave', hideAbout);
  list.addEventListener('scroll', hideAbout);

  // Drag and drop: onto a group, between rows, onto a space, or into Tabs to unpin.
  let mark;
  const unmark = () => { mark?.classList.remove('before', 'after', 'into'); mark = null; };
  function spot(e) {
    const dot = e.target.closest('[data-space]');
    if (dot) return { el: dot, cls: 'into', to: { space: dot.dataset.space, tab: true } };
    const zone = e.target.closest('[data-zone]')?.dataset.zone, row = e.target.closest('.row');
    if (zone === 'pins') return { el: e.target.closest('[data-zone]'), cls: 'after', to: { space: V.cur, before: space().items[0]?.id } };
    if (zone === 'tabs' || row?.dataset.kind === 'tab') return drag.kind === 'pin' ? { el: row || e.target.closest('[data-zone]'), cls: 'into', to: 'tabs' } : null;
    if (!row || row.dataset.id === drag.id) return null;
    const f = find(V, row.dataset.id), r = row.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
    if (!f) return null;
    if (drag.kind === 'group' && find({ spaces: [find(V, drag.id).node] }, row.dataset.id)) return null;
    if (f.node.items && y > 0.28 && (y < 0.72 || f.node.open)) return { el: row, cls: 'into', to: { space: V.cur, parent: f.node.id } };
    const before = y < 0.5 ? f.node.id : f.list[f.i + 1]?.id;
    return { el: row, cls: y < 0.5 ? 'before' : 'after', to: { space: V.cur, parent: f.parent?.id, before } };
  }
  root.addEventListener('dragstart', e => {
    const row = e.target.closest?.('.row');
    if (!row) return;
    drag = { kind: row.dataset.kind, id: row.dataset.id };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', row.textContent.trim());
    setTimeout(() => row.classList.add('drag'));
  });
  root.addEventListener('dragover', e => {
    if (!drag) return;
    const s = spot(e);
    unmark();
    if (!s) return;
    e.preventDefault();
    mark = s.el;
    mark.classList.add(s.cls);
  });
  root.addEventListener('drop', e => {
    if (!drag) return;
    e.preventDefault();
    const s = spot(e), { kind, id } = drag;
    if (!s) return;
    if (s.to.before === id) { const f = find(V, id); s.to.before = f.list[f.i + 1]?.id; }
    if (s.to === 'tabs') act({ op: 'remove', id });
    else if (kind !== 'tab') act({ op: 'move', id, to: s.to });
    else act(s.to.tab ? { op: 'moveTab', id, space: s.to.space } : { op: 'pinTab', id, to: s.to });
  });
  document.addEventListener('dragend', () => {
    unmark();
    root.querySelector('.drag')?.classList.remove('drag');
    drag = null;
    if (late) { draw(late); late = null; }
  });
  return Object.assign(draw, { act, say });
}
