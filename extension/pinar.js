// The Pinar scenes: standing inside a pine forest. The trunks repeat down the panel, the boughs hang from the top and the floor stays at the bottom.
// The same drawing in two lights. See art.js for how a scene is put together.
import { W, blob, css, dot, el, g, glow, n1, pine, range, ridge, rng } from './draw.js';

// A tuft of long needles, fanned around the angle `a` (0 points down).
const tuft = (x, y, s, a, c, n = 15) => `<path d="${range(n, i => { const t = (a + (i / (n - 1) - 0.5) * 150) * Math.PI / 180, l = s * (0.8 + 0.2 * Math.cos((i / (n - 1) - 0.5) * 3)); return `M${n1(x)} ${n1(y)}q${n1(Math.sin(t) * l * 0.55)} ${n1(Math.cos(t) * l * 0.4)} ${n1(Math.sin(t) * l)} ${n1(Math.cos(t) * l)}`; })}" fill="none" stroke="${c}" stroke-width="2.200" stroke-linecap="round"/>`;
const cone = (x, y, s, r, c, v) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${r}) scale(${s})"><path d="M0-4C13-4 17 8 14 20 11 31 5 38 0 40-5 38-11 31-14 20-17 8-13-4 0-4z" fill="${c}"/><path d="M-14 9q7 7 14 0 7 7 14 0M-14 19q7 7 14 0 7 7 14 0M-9 29q5 6 9 0 5 6 9 0" fill="none" stroke="${v}" stroke-width="2.200" stroke-linecap="round"/></g>`;
const fern = (x, y, s, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"><path d="M0 0Q4-40 0-78" stroke-width="2.500"/>${range(8, i => { const l = 24 * (1 - i / 9); return `<path d="M2 ${-10 - i * 8.5}q${n1(l * 0.6)}-2 ${n1(l)}-${n1(9 - i * 0.6)}M2 ${-10 - i * 8.5}q${n1(-l * 0.6)}-2 ${n1(-l)}-${n1(9 - i * 0.6)}"/>`; })}</g>`;
function bough(x, y, s, r, C) {
  const on = [[34, 7], [66, 16], [98, 28], [128, 44], [152, 62]];
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q80 8 156 66M62 14Q86 34 92 62" fill="none" stroke="${C.twig}" stroke-width="5" stroke-linecap="round"/>
${on.map(([a, b], i) => tuft(a, b, 46 - i * 2, i * 9, C.back)).join('')}${tuft(92, 62, 40, 10, C.back)}${on.map(([a, b], i) => tuft(a + 8, b - 2, 34 - i, 34 + i * 6, C.leaf, 12)).join('')}${tuft(156, 66, 36, 56, C.leaf)}${cone(74, 34, 0.62, 8, C.cone, C.scale)}${cone(112, 48, 0.5, -12, C.cone, C.scale)}</g>`;
}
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
export const PINAR = {
  pinar: { name: 'Pine grove', ink: 'dark', color: 'green', base: css(blob('24% 12%', '#fffbe2', 90, 34), 'linear-gradient(180deg,#eff5dd,#e2f0d9 40%,#cfe6cf)'), ...forest({
    ray: '#fffdf0', rays: 0.75, sun: '#fff8d2', glow: 0.95, haze: '#f6f8e2', mist: '#d9ecd4', far: '#bfdcc0', mid: '#a5cdab', near: '#8fbf98', floor: '#7fb58b', path: '#e9dfb8', tree: '#6fa982', fern: '#a9d49b',
    t3: '#d9e9d1', t3v: '#cfe2c8', t2: '#cadfc4', t2v: '#bcd4b6', t1: '#b7d1b2', t1v: '#a5c3a1', mote: '#fffef0', twig: '#a88a63', back: '#8dbf93', leaf: '#6dab7d', cone: '#c08a55', scale: '#99683a' }) },
  ocote: { name: 'Pines at dusk', ink: 'light', color: 'green', base: css(blob('26% 14%', '#7a4a3c', 100, 34), 'linear-gradient(180deg,#3b2b45,#1d3b3d 45%,#0e2a27)'), ...forest({
    ray: '#ffc98a', rays: 0.16, sun: '#ffb070', glow: 0.35, haze: '#43304a', mist: '#12322e', far: '#1a443c', mid: '#143830', near: '#0f2d27', floor: '#0b2420', path: '#4a4632', tree: '#0a211d', fern: '#1f5a45',
    t3: '#25373f', t3v: '#2c4047', t2: '#1c2d33', t2v: '#25393e', t1: '#14231f', t1v: '#1d302b', mote: '#ffd79a', twig: '#3c2a24', back: '#1d4a3c', leaf: '#28614b', cone: '#6b4426', scale: '#432813' }) },
};
