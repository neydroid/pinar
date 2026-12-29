// The Pinar scenes: the pine forest in different places, seasons and hours. See art.js for how a scene is put together.
// Text has to stay readable on top. With light ink, colors stay dark; with dark ink, they stay pale.
import { W, blob, css, dot, el, g, glow, n1, pine, range, peaks, ridge, rng } from './draw.js';

// A tuft of long needles, fanned around the angle `a` (0 points down).
const tuft = (x, y, s, a, c, n = 15) => `<path d="${range(n, i => { const t = (a + (i / (n - 1) - 0.5) * 150) * Math.PI / 180, l = s * (0.8 + 0.2 * Math.cos((i / (n - 1) - 0.5) * 3)); return `M${n1(x)} ${n1(y)}q${n1(Math.sin(t) * l * 0.55)} ${n1(Math.cos(t) * l * 0.4)} ${n1(Math.sin(t) * l)} ${n1(Math.cos(t) * l)}`; })}" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round"/>`;
const cone = (x, y, s, r, c, v) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${r}) scale(${s})"><path d="M0-4C13-4 17 8 14 20 11 31 5 38 0 40-5 38-11 31-14 20-17 8-13-4 0-4z" fill="${c}"/><path d="M-14 9q7 7 14 0 7 7 14 0M-14 19q7 7 14 0 7 7 14 0M-9 29q5 6 9 0 5 6 9 0" fill="none" stroke="${v}" stroke-width="2.200" stroke-linecap="round"/></g>`;
const fern = (x, y, s, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"><path d="M0 0Q4-40 0-78" stroke-width="2.500"/>${range(8, i => { const l = 24 * (1 - i / 9); return `<path d="M2 ${-10 - i * 8.5}q${n1(l * 0.6)}-2 ${n1(l)}-${n1(9 - i * 0.6)}M2 ${-10 - i * 8.5}q${n1(-l * 0.6)}-2 ${n1(-l)}-${n1(9 - i * 0.6)}"/>`; })}</g>`;
function bough(x, y, s, r, C) {
  const on = [[34, 7], [66, 16], [98, 28], [128, 44], [152, 62]];
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q80 8 156 66M62 14Q86 34 92 62" fill="none" stroke="${C.twig}" stroke-width="5" stroke-linecap="round"/>
${on.map(([a, b], i) => tuft(a, b, 46 - i * 2, i * 9, C.back)).join('')}${tuft(92, 62, 40, 10, C.back)}${on.map(([a, b], i) => tuft(a + 8, b - 2, 34 - i, 34 + i * 6, C.leaf, 12)).join('')}${tuft(156, 66, 36, 56, C.leaf)}${cone(74, 34, 0.62, 8, C.cone, C.scale)}${cone(112, 48, 0.5, -12, C.cone, C.scale)}</g>`;
}
// Standing inside the forest. The trunks repeat down the panel, the boughs hang from the top and the floor stays at the bottom.
function forest(C) {
  const trunk = (x, w, c, v, r) => `<rect x="${x}" width="${w}" height="560" fill="${c}"/><path d="${range(Math.round(w * 0.9), () => { const a = x + 2 + r() * (w - 4), b = 14 + r() * 500, l = 10 + r() * 26; return `M${n1(a)} ${n1(b)}v${n1(l)}`; })}" stroke="${v}" stroke-width="2" stroke-linecap="round"/>`;
  return {
    top: () => el(620, `<defs>${g('r', [[0, C.ray, C.rays], [0.55, C.ray, C.rays * 0.35], [1, C.ray, 0]])}${glow('s', C.sun, C.glow)}${g('h', [[0, C.haze, 1], [1, C.haze, 0]])}</defs><rect width="320" height="190" fill="url(#h)"/>
<circle cx="92" cy="96" r="190" fill="url(#s)"/><path d="M40-10L96-10 212 470 96 470zM120-10L146-10 330 440 268 470zM-20-10L10-10 48 440-48 440z" fill="url(#r)"/>
${bough(362, -74, 0.74, 108, C)}${bough(150, -58, 0.62, 30, C)}`),
    bottom: () => {
      const r = rng(17), row = (n, y, s, c) => range(n, i => pine((i + r() * 0.8) * (W / (n - 1)) - 8, y + r() * 10, s * (0.7 + r() * 0.6), c));
      return el(420, `<defs>${g('f', [[0, C.mist, 0], [0.5, C.mist, 0.85], [1, C.mist, 1]])}</defs><rect width="320" height="420" fill="url(#f)"/>${row(13, 224, 64, C.far)}
${ridge([[0, 214], [90, 196], [200, 218], [320, 200]], 420, C.far)}${row(9, 306, 92, C.mid)}${ridge([[0, 286], [120, 300], [220, 276], [320, 296]], 420, C.mid)}
<path d="M150 420C130 372 214 356 196 322 188 306 168 300 170 288 186 300 214 304 222 324 236 358 200 380 232 420z" fill="${C.path}"/>
${ridge([[0, 342], [70, 330], [160, 372], [320, 348]], 420, C.near)}${pine(34, 366, 118, C.tree)}${pine(74, 378, 74, C.tree)}${pine(296, 374, 132, C.tree)}${pine(254, 384, 66, C.tree)}
${ridge([[0, 384], [110, 372], [220, 394], [320, 376]], 420, C.floor)}${fern(118, 398, 0.62, -20, C.fern)}${fern(126, 400, 0.74, 8, C.fern)}${fern(136, 400, 0.56, 34, C.fern)}${fern(206, 408, 0.5, -26, C.fern)}${fern(212, 408, 0.6, 6, C.fern)}${cone(170, 392, 0.42, 74, C.cone, C.scale)}${cone(60, 398, 0.36, -60, C.cone, C.scale)}`);
    },
    fill: () => { const r = rng(29); return el(560, trunk(18, 9, C.t3, C.t3v, r) + trunk(84, 12, C.t3, C.t3v, r) + trunk(140, 8, C.t3, C.t3v, r) + trunk(206, 11, C.t3, C.t3v, r) + trunk(268, 9, C.t3, C.t3v, r)
      + trunk(46, 21, C.t2, C.t2v, r) + trunk(170, 19, C.t2, C.t2v, r) + trunk(232, 24, C.t2, C.t2v, r) + trunk(-12, 26, C.t1, C.t1v, r) + trunk(296, 38, C.t1, C.t1v, r) + range(26, () => dot(20 + r() * 280, 10 + r() * 540, 0.8 + r() * 1.6, C.mote, 0.5 + r() * 0.4))); },
  };
}

// A fuller pine, for the ones close by. `lit` colors its right side, `snow` its tiers.
function fir(x, y, s, c, lit, snow) {
  const tier = i => { const t = y - s * (1 - i * 0.155), w = s * (0.085 + i * 0.05), h = s * 0.26, p = (a, b) => `${n1(x + w * a)} ${n1(t + h * b)}`;
    return `<path d="M${p(0, 0)}Q${p(0.3, 0.62)} ${p(1, 1)}L${p(0.68, 0.9)} ${p(0.46, 1.03)} ${p(0.02, 0.92)} ${p(-0.42, 1.04)} ${p(-0.66, 0.9)} ${p(-1, 1)}Q${p(-0.3, 0.62)} ${p(0, 0)}z" fill="${c}"/>`
      + (lit ? `<path d="M${p(0, 0)}Q${p(0.3, 0.62)} ${p(1, 1)}L${p(0.68, 0.9)} ${p(0.46, 1.03)} ${p(0.2, 0.96)}Q${p(0.22, 0.5)} ${p(0, 0)}z" fill="${lit}"/>` : '')
      + (snow ? `<path d="M${p(0, 0)}Q${p(0.3, 0.62)} ${p(1, 1)}Q${p(0.66, 0.66)} ${p(0.42, 0.82)}T${p(-0.04, 0.68)}T${p(-0.5, 0.82)}T${p(-1, 1)}Q${p(-0.3, 0.62)} ${p(0, 0)}z" fill="${snow}"/>` : ''); };
  return `<path d="M${n1(x - s * 0.025)} ${n1(y - s * 0.16)}h${n1(s * 0.05)}v${n1(s * 0.18)}h${n1(-s * 0.05)}z" fill="${c}"/>${range(5, i => tier(4 - i))}`;
}
// A row of them across the panel, along the height that `at` gives for each x.
const firs = (r, n, at, s, c, lit, snow) => range(n, i => { const x = (i + 0.1 + r() * 0.8) * (W / n); return fir(x, at(x) + r() * 8, s * (0.7 + r() * 0.6), c, lit, snow); });
const line = (d, c, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const at = (x, y, s, body, r = 0) => `<g transform="translate(${n1(x)} ${n1(y)})${r ? ` rotate(${n1(r)})` : ''} scale(${s})">${body}</g>`;
const blades = (r, n, y, h, c) => range(n, i => { const x = (i + r()) * (W / n), l = h * (0.5 + r() * 0.7), b = (r() - 0.5) * 16; return `<path d="M${n1(x - 2)} ${y}Q${n1(x)} ${n1(y - l * 0.6)} ${n1(x + b)} ${n1(y - l)}Q${n1(x + 3)} ${n1(y - l * 0.5)} ${n1(x + 2.5)} ${y}z" fill="${c}"/>`; });
// Spots at least `gap` apart in a tile that repeats every `H`.
function spread(r, H, gap, tries, ok = () => true) {
  const put = [];
  for (let i = 0; i < tries; i++) {
    const x = r() * W, y = r() * H;
    if (ok(x, y) && put.every(p => Math.hypot(p[0] - x, Math.min(Math.abs(p[1] - y), H - Math.abs(p[1] - y))) > gap)) put.push([x, y]);
  }
  return put;
}
// Draws what crosses the edge of a repeating tile on both of its sides.
const wrap = (y, H, m, f) => f(y) + (y < m ? f(y + H) : '') + (y > H - m ? f(y - H) : '');

// Colors for the boughs at the top of some scenes.
const SNOWY = { twig: '#a99a8f', back: '#a3c0d0', leaf: '#f7fbfe', cone: '#b98d6a', scale: '#95694a' };
const FRESH = { twig: '#a88a63', back: '#9accae', leaf: '#7dba98', cone: '#c08a55', scale: '#99683a' };
const GOLDEN = { twig: '#a9764a', back: '#f3c274', leaf: '#e9a552', cone: '#b06a3a', scale: '#8a4d2a' };
const NIGHT = { twig: '#0a1d25', back: '#0f3240', leaf: '#15404c', cone: '#33302f', scale: '#1f1f21' };

export const PINAR = {
  pinar: { name: 'Pine grove', ink: 'dark', color: 'green', base: css(blob('24% 12%', '#fffbe2', 90, 34), 'linear-gradient(180deg,#eff5dd,#e2f0d9 40%,#cfe6cf)'), ...forest({
    ray: '#fffdf0', rays: 0.75, sun: '#fff8d2', glow: 0.95, haze: '#f6f8e2', mist: '#d9ecd4', far: '#bfdcc0', mid: '#a5cdab', near: '#8fbf98', floor: '#7fb58b', path: '#e9dfb8', tree: '#6fa982', fern: '#a9d49b',
    t3: '#d9e9d1', t3v: '#cfe2c8', t2: '#cadfc4', t2v: '#bcd4b6', t1: '#b7d1b2', t1v: '#a5c3a1', mote: '#fffef0', twig: '#a88a63', back: '#8dbf93', leaf: '#6dab7d', cone: '#c08a55', scale: '#99683a' }) },
  ocote: { name: 'Pines at dusk', ink: 'light', color: 'green', base: css(blob('26% 14%', '#7a4a3c', 100, 34), 'linear-gradient(180deg,#3b2b45,#1d3b3d 45%,#0e2a27)'), ...forest({
    ray: '#ffc98a', rays: 0.16, sun: '#ffb070', glow: 0.35, haze: '#43304a', mist: '#12322e', far: '#1a443c', mid: '#143830', near: '#0f2d27', floor: '#0b2420', path: '#4a4632', tree: '#0a211d', fern: '#1f5a45',
    t3: '#25373f', t3v: '#2c4047', t2: '#1c2d33', t2v: '#25393e', t1: '#14231f', t1v: '#1d302b', mote: '#ffd79a', twig: '#3c2a24', back: '#1d4a3c', leaf: '#28614b', cone: '#6b4426', scale: '#432813' }) },
  neblina: {
    name: 'Misty pines', ink: 'dark', color: 'grey', base: css(blob('70% 20%', '#fdfbf2', 80, 26), 'linear-gradient(180deg,#e9f0f1,#d9e6e8 50%,#c3d6d9)'),
    top: () => el(240, `${line('M196 118q8-8 14 0 6-8 14 0M236 92q6-6 11 0 5-6 11 0M226 146q5-5 9 0 4-5 9 0', '#93abb0', 2)}`),
    bottom: () => {
      const r = rng(41), C = ['#cfdfe1', '#c0d4d7', '#afc8cc', '#9dbabf', '#8badb3'];
      return el(560, `<defs>${g('m', [[0, '#eef4f4', 0], [0.6, '#eef4f4', 0.75], [1, '#eef4f4', 0]])}</defs>${C.map((c, k) => { const y = 130 + k * 92, f = x => y + Math.sin(x / 52 + k * 2.1) * 16; return firs(r, 9 - k, f, 84 + k * 24, c) + ridge([[0, f(0) - 4], [80, f(80) - 4], [160, f(160) - 4], [240, f(240) - 4], [320, f(320) - 4]], 560, c) + (k < 4 ? `<rect y="${y - 6}" width="320" height="96" fill="url(#m)"/>` : ''); }).join('')}`);
    },
  },
  nieve: {
    name: 'Snowy pines', ink: 'dark', color: 'blue', base: 'linear-gradient(180deg,#c9dcee,#dce8f3 45%,#f3ece9 80%)',
    top: () => el(200, bough(362, -74, 0.74, 108, SNOWY) + bough(150, -58, 0.62, 30, SNOWY)),
    fill: () => { const r = rng(83); return el(520, range(58, () => dot(r() * W, 6 + r() * 508, 1 + r() * 2.4, '#ffffff', 0.6 + r() * 0.4))); },
    bottom: () => {
      const r = rng(12);
      return el(420, `${firs(r, 11, () => 178, 70, '#bfd3e3', '', '#eaf2f8')}${ridge([[0, 168], [110, 156], [220, 176], [320, 158]], 420, '#e6eff7')}
${firs(r, 7, () => 256, 116, '#9dbbcd', '', '#f4f9fc')}${ridge([[0, 246], [90, 260], [210, 236], [320, 252]], 420, '#eef4fa')}
${fir(40, 344, 196, '#7ea3b7', '#8db0c2', '#fafdff')}${fir(292, 338, 170, '#7ea3b7', '#8db0c2', '#fafdff')}${ridge([[0, 326], [100, 312], [220, 340], [320, 322]], 420, '#fafcfe')}${ridge([[0, 392], [120, 372], [320, 396]], 420, '#e9f1f8')}
${[[262, 408], [250, 396], [234, 388], [222, 376], [206, 370], [196, 359]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${4.2 - i * 0.3}" ry="${2.6 - i * 0.2}" fill="#c9dbe9"/>`).join('')}
${at(170, 352, 0.62, `<path d="M18 2C44 4 54-16 44-34 40-42 32-40 34-32 36-20 26-12 14-12z" fill="#e58a55"/><path d="M44-34C40-42 32-40 34-32 35-28 34-25 32-22 38-22 44-26 44-34z" fill="#fff8f0"/><path d="M-14 2C-18-22-10-40 2-44 16-38 24-18 20 2z" fill="#ec9660"/><path d="M-10 2C-12-14-8-28-2-34 6-26 6-10 4 2z" fill="#fff8f0"/><path d="M-22-54L-18-76-6-64H6L16-76 20-54C16-42 6-34-2-32-10-34-18-42-22-54z" fill="#ec9660"/><path d="M-22-54C-16-52-8-50-2-36 4-50 14-52 20-54 16-42 6-34-2-32-10-34-18-42-22-54z" fill="#fff8f0"/><path d="M-16-70l-2 10 6-4zM14-70l2 10-6-4z" fill="#8a5038"/>${dot(-9, -53, 2.2, '#5a3a30')}${dot(7, -53, 2.2, '#5a3a30')}${dot(-2, -35, 2.8, '#5a3a30')}`)}`);
    },
  },
  cascada: {
    name: 'Pine waterfall', ink: 'dark', color: 'cyan', base: 'linear-gradient(180deg,#e4f2e6,#cfe8e0 60%,#b5dad6)',
    top: () => el(200, bough(362, -74, 0.74, 108, FRESH) + bough(150, -58, 0.62, 30, FRESH)),
    fill: () => {
      const r = rng(9), H = 640, wave = (x, a, p) => Array.from({ length: 33 }, (_, i) => `${n1(x + a * Math.sin(i / 32 * 2 * Math.PI * 2 + p) + a * 0.5 * Math.sin(i / 32 * 2 * Math.PI * 5 + p))} ${i * 20}`), band = (x0, x1, a, c) => `<path d="M${wave(x0, a, 0).join('L')}L${wave(x1, a, 2).reverse().join('L')}z" fill="${c}"/>`;
      const ledge = (x, y, s) => `<path d="M${x} ${y}q${s * 26}-10 ${s * 58} 2 ${-s * 14} 16 ${-s * 58} 18z" fill="#a9cdb9"/>`;
      return el(H, `${band(-20, 34, 8, '#c4dfd0')}${band(286, 340, 8, '#c4dfd0')}${band(148, 272, 6, '#bfdcd2')}${band(160, 260, 5, '#e3f4f4')}${band(176, 246, 4, '#f3fbfb')}
${range(44, () => { const x = 166 + r() * 88, y = 10 + r() * 540; return line(`M${n1(x)} ${n1(y)}v${n1(22 + r() * 56)}`, r() < 0.5 ? '#cbe7ea' : '#ffffff', n1(1.5 + r() * 2)); })}
${ledge(0, 150, 1)}${fir(18, 154, 96, '#8fc0a2', '#a0ccb0')}${fir(44, 154, 58, '#9ccab0', '#aed5bd')}${ledge(320, 330, -1)}${fir(302, 334, 104, '#8fc0a2', '#a0ccb0')}${ledge(0, 520, 1)}${fir(22, 524, 82, '#9ccab0', '#aed5bd')}`);
    },
    bottom: () => {
      const r = rng(31), rock = (x, y, w, h, c, l) => `<path d="M${x - w} ${y}Q${x - w * 0.9} ${y - h} ${x - w * 0.2} ${y - h}T${x + w} ${y}z" fill="${c}"/><path d="M${n1(x - w * 0.6)} ${n1(y - h * 0.72)}Q${n1(x - w * 0.3)} ${y - h} ${x} ${n1(y - h * 0.94)}Q${n1(x - w * 0.1)} ${n1(y - h * 0.6)} ${n1(x - w * 0.6)} ${n1(y - h * 0.72)}z" fill="${l}"/>`;
      return el(420, `<defs>${glow('f', '#ffffff', 0.95)}${g('p', [[0, '#a6dbdc'], [1, '#7fc3cb']])}</defs>${fir(26, 232, 170, '#86ba9b', '#98c7aa')}${fir(74, 240, 112, '#93c4a6', '#a6d0b5')}${fir(306, 236, 150, '#86ba9b', '#98c7aa')}
<path d="M0 226C60 216 110 236 160 232S280 222 320 230V420H0z" fill="url(#p)"/><ellipse cx="210" cy="232" rx="104" ry="58" fill="url(#f)"/>
${range(16, () => dot(150 + r() * 120, 226 + r() * 22, 6 + r() * 11, '#ffffff', 0.9))}${range(4, i => `<ellipse cx="208" cy="${256 + i * 14}" rx="${76 + i * 26}" ry="${9 + i * 4}" fill="none" stroke="#e8f8f8" stroke-width="2" opacity="${0.9 - i * 0.18}"/>`)}
${rock(120, 262, 34, 30, '#9fb9ae', '#b9d0c4')}${rock(286, 268, 40, 36, '#93afa4', '#b0c9bd')}${rock(92, 284, 22, 18, '#8aa89c', '#a8c3b6')}
${ridge([[0, 316], [70, 330], [170, 372], [320, 350]], 420, '#8cc39c')}${ridge([[0, 372], [130, 384], [320, 378]], 420, '#7db78f')}${fir(40, 384, 128, '#6fac88', '#83bb98')}${fern(104, 402, 0.7, -16, '#a9d9a6')}${fern(114, 404, 0.8, 12, '#a9d9a6')}${fern(262, 404, 0.66, -14, '#a9d9a6')}${fern(272, 406, 0.78, 16, '#a9d9a6')}`);
    },
  },
  laguna: {
    name: 'Pine lake', ink: 'dark', color: 'yellow', base: 'linear-gradient(180deg,#f3e6f2,#fde6d6 45%,#ffdca8 75%)',
    top: () => el(200, `${line('M22 74h74M40 86h96M218 128h70M196 140h62', '#ffffff', 5, ' opacity=".55"')}`),
    bottom: () => {
      const shore = () => { const r = rng(77); return `${firs(r, 13, () => 222, 62, '#c9b0b4')}${firs(r, 9, x => 226 - Math.abs(x - 170) * 0.05, 100, '#a99aa8', '#b9a7b0')}${fir(18, 230, 176, '#8f8a9f', '#a298a8')}${fir(56, 230, 118, '#988fa3', '#ab9dac')}${fir(300, 230, 150, '#8f8a9f', '#a298a8')}`; };
      return el(480, `<defs>${glow('s', '#fffbe8')}${g('w', [[0, '#ffe3b8'], [0.5, '#f7cdbb'], [1, '#d9b9cd']])}<g id="t">${peaks([[0, 176], [54, 128], [104, 170], [168, 96], [236, 172], [278, 138], [320, 168]], 228, '#e9c9c6')}${shore()}</g><clipPath id="c"><rect y="228" width="320" height="252"/></clipPath></defs>
<circle cx="214" cy="132" r="150" fill="url(#s)"/><circle cx="214" cy="132" r="32" fill="#fffaf0"/><use href="#t"/><rect y="228" width="320" height="252" fill="url(#w)"/><g clip-path="url(#c)"><g transform="matrix(1 0 0 -1 0 456)" opacity=".38"><use href="#t"/></g></g>
${[[214, 244, 40], [206, 258, 58], [222, 274, 34], [210, 292, 52], [218, 312, 28], [206, 334, 40]].map(([x, y, w]) => line(`M${x - w / 2} ${y}h${w}`, '#fff8e6', 3, ' opacity=".85"')).join('')}${line('M20 262h46M70 288h30M262 270h40M30 330h36M272 340h34M108 380h48', '#fbe3d6', 2, ' opacity=".8"')}
${line('M0 228H320', '#fff3e0', 2, ' opacity=".7"')}${at(128, 330, 1, `<ellipse cx="0" cy="9" rx="52" ry="5" fill="#a98a9c" opacity=".35"/><path d="M-50-9C-38 1-26 3 0 3S38 1 50-9C48 5 34 11 0 11S-48 5-50-9z" fill="#c4775c"/><path d="M-50-9C-38 1-26 3 0 3S38 1 50-9" fill="none" stroke="#e8a98a" stroke-width="2"/>${line('M8 2L30-22', '#8f6a5c', 2.4)}<path d="M28-21l6-10q5 0 5 5l-7 7z" fill="#8f6a5c"/>`)}
${range(12, i => { const x = [8, 16, 26, 36, 48, 60, 262, 272, 284, 294, 304, 314][i], h = 60 + (i * 37) % 46; return line(`M${x} 484q${i % 2 ? 5 : -5}-${h / 2} ${i % 2 ? 2 : -2}-${h}`, '#a98fa0', 2.4) + (i % 3 ? '' : `<rect x="${x + (i % 2 ? 2 : -2) - 3}" y="${478 - h}" width="6" height="20" rx="3" fill="#9a6f68"/>`); })}`);
    },
  },
  otono: {
    name: 'Autumn pines', ink: 'dark', color: 'orange', base: css(blob('20% 10%', '#fffdf0', 90, 30), 'linear-gradient(180deg,#fff2d2,#ffe4b8 50%,#fbcf97)'),
    top: () => el(200, bough(362, -74, 0.74, 108, GOLDEN) + bough(150, -58, 0.62, 30, GOLDEN)),
    fill: () => { const r = rng(67), C = ['#f3b765', '#eda05a', '#e58b57', '#f6c983']; return el(560, range(30, () => at(r() * W, 12 + r() * 536, n1(0.6 + r() * 0.6), `<path d="M0-9C6-4 6 4 0 9-6 4-6-4 0-9z" fill="${C[Math.floor(r() * 4)]}"/>`, r() * 360))); },
    bottom: () => {
      const r = rng(23), mix = (n, y, s, C) => range(n, i => { const [c, l] = C[Math.floor(r() * C.length)]; return fir((i + 0.1 + r() * 0.8) * (W / n), y + r() * 10, s * (0.7 + r() * 0.6), c, l); });
      return el(430, `${mix(12, 176, 74, [['#f6cb8b', '#f9d79f'], ['#f2bd7c', '#f6cb90'], ['#dccb92', '#e5d6a4']])}${ridge([[0, 166], [100, 150], [210, 174], [320, 154]], 430, '#f6cd92')}
${mix(8, 262, 122, [['#eda95c', '#f3ba74'], ['#e79658', '#eea86c'], ['#c0b57a', '#cfc48c']])}${ridge([[0, 248], [120, 262], [230, 240], [320, 256]], 430, '#efb873')}
${fir(34, 358, 206, '#dd8a4c', '#e89d5f')}${fir(82, 366, 118, '#e6a054', '#efb26a')}${fir(300, 360, 178, '#a9a56c', '#bab57e')}${ridge([[0, 340], [90, 356], [210, 336], [320, 350]], 430, '#e7a566')}${ridge([[0, 398], [150, 384], [320, 404]], 430, '#dd9759')}
${at(196, 344, 0.74, `<path d="M-30-30C-34-44-20-50-4-48L14-50C20-54 22-66 24-74L34-86 46-80 54-74C54-70 46-69 41-68 38-56 34-42 26-34L24 0H19L16-28C4-24-8-24-16-26L-19 0H-24L-25-22C-28-24-30-26-30-30z" fill="#a8623c"/><path d="M-8-26L-10 0H-15L-16-26zM24-32L30-1H25L16-28z" fill="#945434"/>${line('M34-84C30-96 22-98 20-112M27-97l-11-3M38-84C40-96 48-98 50-112M43-98l11-4', '#8a5436', 3)}<path d="M29-82l-12-4q4 9 11 9z" fill="#a8623c"/><path d="M-30-42l-7 8 8 4z" fill="#fbe6cc"/>${dot(41, -76, 1.7, '#4f2c1c')}`)}
${range(9, i => cone([16, 60, 104, 140, 176, 232, 262, 290, 120][i], 404 + (i * 7) % 16, 0.3, i * 47, '#b06a3a', '#8a4d2a'))}`);
    },
  },
  pinas: {
    name: 'Cones and needles', ink: 'dark', color: 'yellow', base: 'linear-gradient(#f8f2e4,#f8f2e4)',
    fill: () => {
      const r = rng(94), H = 640, C = { twig: '#d6c3a4', back: '#cfdfc4', leaf: '#bdd4b4' };
      const sprig = `${line('M0 44Q4 10 0-30', C.twig, 4)}${[[2, 20, 80], [1, 20, -80], [2, -4, 62], [1, -4, -62]].map(([x, y, a]) => tuft(x, y, 30, a, C.back, 9)).join('')}${tuft(0, -26, 34, 180, C.leaf, 13)}`;
      const berry = `${line('M0 18Q0 0-10-10M0 6Q4-6 12-8', C.twig, 2.5)}${dot(-11, -13, 7, '#efbfae')}${dot(13, -11, 7, '#efbfae')}${dot(1, -20, 7, '#f3cdbf')}`;
      const cap = `<path d="M-5 2h10l2 18q-7 5-14 0z" fill="#efe4cf"/><path d="M-20 4C-20-14 20-14 20 4 12 9-12 9-20 4z" fill="#f0cdb5"/>${dot(-8, -3, 2.4, '#f8ecdc')}${dot(4, -5, 3, '#f8ecdc')}${dot(12, 0, 2, '#f8ecdc')}`;
      const kinds = [[() => cone(0, -26, 1.35, 0, '#ead2b3', '#d9ba95')], [() => sprig], [() => cone(0, -20, 1, 0, '#eed9be', '#ddc19e')], [() => sprig], [() => berry], [() => cap]];
      return el(H, spread(r, H, 66, 4000).map(([x, y], i) => { const [f] = kinds[i % 6], a = i % 6 === 5 ? (r() - 0.5) * 40 : r() * 360, k = n1(0.8 + r() * 0.25); return wrap(y, H, 70, q => at(x, q, k, f(), a)); }).join('') + range(40, () => dot(r() * W, 5 + r() * 630, 1.6, '#e3d6bb')));
    },
  },
  luciernagas: {
    name: 'Fireflies', ink: 'light', color: 'blue', base: css(blob('70% 14%', '#23506b', 90, 30), 'linear-gradient(180deg,#0e2438,#0f2f3c 50%,#0a2428)'),
    top: () => el(230, bough(362, -74, 0.9, 108, NIGHT) + bough(130, -70, 0.8, 26, NIGHT)),
    fill: () => {
      const r = rng(47), t = (x, w, c) => `<path d="M${x} 0h${w}V600h${-w}z" fill="${c}"/>`;
      return el(600, `<defs>${glow('g', '#e9f58a', 0.7)}</defs>${t(58, 12, '#133240')}${t(120, 9, '#133240')}${t(214, 13, '#133240')}${t(262, 9, '#133240')}${t(18, 24, '#0f2a36')}${t(158, 21, '#0f2a36')}${t(284, 30, '#0c232d')}${range(24, () => { const x = n1(r() * W), y = n1(20 + r() * 560), s = n1(6 + r() * 9); return `<circle cx="${x}" cy="${y}" r="${s}" fill="url(#g)" opacity=".7"/>` + dot(x, y, 1.1 + r() * 0.8, '#f2f7b0', 0.9); })}`);
    },
    bottom: () => {
      const r = rng(15), shroom = (x, y, s, a) => at(x, y, s, `<circle cy="-20" r="46" fill="url(#m)"/><path d="M-4 0Q-2-14-3-24H4Q3-12 6 0z" fill="#5f8f8c"/><path d="M-20-20C-18-42 18-42 20-20 10-15-10-15-20-20z" fill="#3d8f8b"/><path d="M-12-26q4-9 12-10" fill="none" stroke="#7cc9bd" stroke-width="2.500" stroke-linecap="round"/>`, a);
      return el(420, `<defs>${glow('m', '#4fd0bd', 0.4)}${glow('g', '#e9f58a', 0.75)}${g('f', [[0, '#0b262b', 0], [0.4, '#0b262b', 1]])}</defs>${firs(r, 9, () => 260, 120, '#0f3038')}<rect y="150" width="320" height="270" fill="url(#f)"/>${firs(r, 5, () => 330, 170, '#0b252c')}
${line('M330 176C290 182 262 172 226 180M286 178q-10-14-26-18', '#071a1e', 9)}${at(262, 172, 0.86, `<path d="M-19-34L-17-52-8-44H8L17-52 19-34C23-14 14 2 0 2S-23-14-19-34z" fill="#3b4a4f"/><path d="M-11-14C-11-4-6 1 0 1S11-4 11-14C6-20-6-20-11-14z" fill="#566a6c"/>${dot(-8, -33, 7.5, '#6d8482')}${dot(8, -33, 7.5, '#6d8482')}${dot(-8, -33, 4.6, '#e8d27a')}${dot(8, -33, 4.6, '#e8d27a')}${dot(-8, -33, 2.4, '#0b1a1e')}${dot(8, -33, 2.4, '#0b1a1e')}<path d="M-3-28h6l-3 6z" fill="#c99a4a"/>${line('M-6 3v4M-2 3v4M3 3v4M7 3v4', '#c99a4a', 2)}`)}
${ridge([[0, 346], [120, 360], [230, 342], [320, 356]], 420, '#0a2023')}${shroom(58, 372, 1, -6)}${shroom(84, 380, 0.62, 8)}${shroom(38, 382, 0.5, -14)}${shroom(214, 386, 0.7, 6)}${fern(130, 398, 0.8, -18, '#17464a')}${fern(142, 400, 0.9, 10, '#17464a')}${fern(286, 398, 0.9, -10, '#17464a')}${blades(r, 44, 422, 62, '#0d2e31')}${blades(r, 40, 422, 40, '#071a1c')}
${[[104, 300], [176, 332], [238, 268], [24, 280], [150, 250], [300, 320]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="url(#g)"/>` + dot(x, y, 2.2, '#f7fac4')).join('')}`);
    },
  },
  fogata: {
    name: 'Campfire', ink: 'light', color: 'purple', base: 'linear-gradient(180deg,#10122e,#231f4a 50%,#43294f 82%,#5a2f48)',
    fill: () => { const r = rng(35); return el(600, range(80, () => dot(r() * W, 4 + r() * 592, 0.5 + r() * 1.2, r() < 0.2 ? '#ffd9a8' : '#dfe0ff', 0.3 + r() * 0.5))); },
    top: () => { const r = rng(52); return el(300, `<defs>${glow('v', '#6d5bb0', 0.34)}</defs><g transform="rotate(28 220 110)"><ellipse cx="220" cy="110" rx="62" ry="200" fill="url(#v)"/>${range(70, () => { const a = (r() + r() - 1) * 46; return dot(220 + a, -60 + r() * 330, 0.5 + r() * 0.8, '#e8e2ff', 0.3 + r() * 0.5); })}</g>`); },
    bottom: () => {
      const r = rng(28);
      return el(420, `<defs>${glow('f', '#ff9a4a', 0.55)}${glow('i', '#ffcf7a', 0.9)}${g('t', [[0, '#8a4a34'], [1, '#c4713a']])}</defs>${firs(r, 12, () => 232, 92, '#2b2348')}<rect y="226" width="320" height="194" fill="#2b2348"/>${firs(r, 7, () => 300, 158, '#1b1836')}${ridge([[0, 296], [90, 306], [200, 290], [320, 302]], 420, '#1b1836')}
<circle cx="212" cy="340" r="150" fill="url(#f)"/>${fir(20, 372, 230, '#100f26', '#191533')}${fir(306, 366, 196, '#100f26', '#231733')}${ridge([[0, 350], [110, 342], [220, 352], [320, 344]], 420, '#1a1430')}<ellipse cx="212" cy="364" rx="92" ry="14" fill="#6b3a34" opacity=".55"/>
<path d="M44 360L98 270 152 360z" fill="url(#t)"/><path d="M98 270L152 360 172 350 112 272z" fill="#5a3038"/><path d="M98 284L82 360H116z" fill="#ffc06a" opacity=".85"/><path d="M98 284L82 360 74 360z" fill="#7a3f30"/>${line('M98 270L92 260M98 270l6-10M44 360l-12 5M172 350l12 4', '#3a2230', 2.4)}
<circle cx="212" cy="342" r="50" fill="url(#i)" opacity=".7"/><path d="M212 298C216 314 234 322 230 342 228 354 220 358 212 358S194 354 194 340C194 330 202 328 202 316 208 318 212 310 212 298z" fill="#f07a35"/><path d="M213 320C215 330 223 334 221 346 219 354 215 356 211 356S201 352 203 343C204 337 208 337 208 331 211 331 213 326 213 320z" fill="#ffc65a"/>${line('M190 362L234 354M190 354L234 362', '#5a3426', 7)}${[184, 198, 212, 226, 240].map((x, i) => `<ellipse cx="${x}" cy="${368 - Math.abs(i - 2)}" rx="7" ry="4.500" fill="#3a2b3c"/>`).join('')}${line('M250 366l26-6', '#4a2c2a', 11)}${dot(250, 366, 5.4, '#8a5a40')}
${range(16, () => { const y = r() * 170; return dot(212 + (r() - 0.5) * (24 + y * 0.35), 300 - y, 0.9 + r() * 1.3, '#ffb25e', 0.9 - y / 260); })}${ridge([[0, 398], [150, 386], [320, 400]], 420, '#120e24')}`);
    },
  },
  arriba: {
    name: 'Pines from above', ink: 'light', color: 'green', base: 'linear-gradient(#12352f,#12352f)',
    fill: () => {
      const r = rng(63), H = 720, river = y => 212 + 46 * Math.sin(y / H * 2 * Math.PI) + 16 * Math.sin(y / H * 4 * Math.PI + 1), C = [['#0f4035', '#16503f', '#1e604a'], ['#124639', '#1a5744', '#24684f'], ['#0f3d3a', '#164c47', '#1e5b54'], ['#1d4a34', '#28593b', '#346a44']];
      const pts = Array.from({ length: 37 }, (_, i) => `${n1(river(i * 20))} ${i * 20}`).join('L'), bed = (w, c) => `<path d="M${n1(river(-20))}-20L${pts}L${n1(river(H + 20))} ${H + 20}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
      const star = (R, n, c, o) => `<path d="M${Array.from({ length: n * 2 }, (_, i) => { const a = o + i / n * Math.PI, q = i % 2 ? R * 0.66 : R; return `${n1(Math.cos(a) * q)} ${n1(Math.sin(a) * q)}`; }).join('L')}z" fill="${c}"/>`;
      const kinds = range(8, i => { const c = C[i % 4]; return `<g id="t${i}"><circle cx="4" cy="6" r="17" fill="#0a2622" opacity=".6"/>${star(18.5, 11, c[0], i)}${star(12.6, 9, c[1], i + 1)}${star(6.7, 7, c[2], i + 2)}</g>`; });
      const trees = spread(r, H, 25, 9000, (x, y) => Math.abs(x - river(y)) > 36).map(([x, y]) => { const i = Math.floor(r() * 8), k = n1(0.8 + r() * 0.4); return wrap(y, H, 34, q => `<use href="#t${i}" transform="translate(${n1(x)} ${n1(q)}) scale(${k})"/>`); });
      return el(H, `<defs>${kinds}</defs>${bed(58, '#2c4a3c')}${bed(46, '#17505a')}${bed(30, '#1b5c67')}${range(26, () => { const y = 10 + r() * 680, x = river(y) + (r() - 0.5) * 24; return line(`M${n1(x)} ${n1(y)}q${r() < 0.5 ? 3 : -3} 8 0 ${n1(10 + r() * 12)}`, '#347a84', 1.6); })}${trees.join('')}`);
    },
  },
  lluvia: {
    name: 'Rainy cabin', ink: 'light', color: 'cyan', base: 'linear-gradient(180deg,#26343f,#2c434c 50%,#24393f)',
    top: () => el(220, `<g fill="#1f2b35">${[[20, 0, 46], [80, -8, 58], [150, -14, 56], [214, -4, 60], [286, -8, 56]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}"/>`).join('')}</g><g fill="#1a242d">${[[-4, -14, 46], [54, -22, 50], [120, -28, 52], [186, -22, 50], [250, -24, 54], [318, -16, 48]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}"/>`).join('')}</g>`),
    fill: () => { const r = rng(59); return el(560, range(70, () => { const x = r() * W, y = 4 + r() * 516, l = 12 + r() * 22; return line(`M${n1(x)} ${n1(y)}l${n1(-l * 0.2)} ${n1(l)}`, '#8fb3bf', n1(0.9 + r() * 0.7), ` opacity="${n1(0.2 + r() * 0.3)}"`); })); },
    bottom: () => {
      const r = rng(38);
      return el(430, `<defs>${glow('l', '#ffc46a', 0.5)}${g('m', [[0, '#3f5b62', 0], [0.6, '#3f5b62', 0.6], [1, '#3f5b62', 0]])}</defs>${firs(r, 11, () => 190, 96, '#33505a')}<rect y="182" width="320" height="248" fill="#33505a"/><rect y="130" width="320" height="100" fill="url(#m)"/>${firs(r, 7, () => 274, 156, '#243e46')}${ridge([[0, 262], [100, 276], [220, 260], [320, 272]], 430, '#243e46')}
${line('M206 216C196 200 214 190 204 172S216 148 208 130', '#6f8a90', 8, ' opacity=".3"')}<circle cx="184" cy="288" r="110" fill="url(#l)"/>
<rect x="198" y="216" width="15" height="34" fill="#38302f"/><path d="M128 266H236V322H128z" fill="#4c3730"/>${line('M130 278H234M130 290H234M130 302H234M130 314H234', '#3a2925', 2)}<path d="M114 270L146 226H220L250 270z" fill="#1c2a30"/>${line('M124 262H240M132 251H234M140 240H226', '#28393f', 2)}<rect x="142" y="280" width="28" height="24" rx="2" fill="#ffcb74"/>${line('M156 280v24M142 292h28', '#5a3c2c', 2.4)}<rect x="188" y="278" width="24" height="44" rx="2" fill="#2f211e"/><rect x="193" y="283" width="14" height="12" fill="#ffcb74"/>${dot(207, 302, 1.6, '#c99a4a')}
${fir(44, 344, 216, '#152a30', '#1b343a')}${fir(92, 340, 128, '#19323a', '#203c44')}${fir(292, 346, 190, '#152a30', '#1b343a')}${ridge([[0, 330], [110, 322], [220, 324], [320, 334]], 430, '#1a3034')}
<path d="M62 384C86 362 130 372 170 366S262 366 268 386 214 412 160 408 46 404 62 384z" fill="#37545c"/><path d="M140 370h32v26h-32zM190 370h14v14h-14z" fill="#ffc46a" opacity=".3"/>${[[108, 386, 16], [226, 388, 13], [166, 396, 11]].map(([x, y, q]) => `<g fill="none" stroke="#9dbcc4" stroke-width="1.400"><ellipse cx="${x}" cy="${y}" rx="${q}" ry="${n1(q * 0.32)}" opacity=".6"/><ellipse cx="${x}" cy="${y}" rx="${n1(q * 0.5)}" ry="${n1(q * 0.16)}" opacity=".8"/></g>`).join('')}${blades(r, 30, 432, 30, '#122327')}`);
    },
  },
};
