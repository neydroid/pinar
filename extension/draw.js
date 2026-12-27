// Shapes shared by the backgrounds in art.js and scenes.js. Every drawing is 320 units wide.
export const W = 320;
export const rng = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const n1 = x => Math.round(x * 10) / 10;
export const el = (h, body) => ({ h, body });
export const g = (id, stops, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
export const glow = (id, c, a = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
export const ring = (x, y, r, c, w = 1.5) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
export const dot = (x, y, r, c, a = 1) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}"${a < 1 ? ` opacity="${n1(a * 10) / 10}"` : ''}/>`;

// A smooth ridge across the panel, filled down to `h`.
export function ridge(points, h, fill) {
  let d = `M0 ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i], m = (x0 + x1) / 2;
    d += `C${m} ${y0} ${m} ${y1} ${x1} ${y1}`;
  }
  return `<path d="${d}V${h}H0z" fill="${fill}"/>`;
}
export const peaks = (pts, h, fill) => `<path d="M0 ${h}L${pts.map(p => p.join(' ')).join('L')}L${W} ${h}z" fill="${fill}"/>`;

export function pine(x, y, s, c) {
  return `<path d="${[0, 1, 2].map(i => `M${n1(x)} ${n1(y - s * (1 - i * 0.24))}l${n1(s * (0.14 + i * 0.07))} ${n1(s * 0.4)}h${n1(-s * (0.28 + i * 0.14))}z`).join('')}M${n1(x - s * 0.03)} ${n1(y - s * 0.2)}h${n1(s * 0.06)}v${n1(s * 0.3)}h${n1(-s * 0.06)}z" fill="${c}"/>`;
}
export function cloud(x, y, s, c, a) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${a}"><circle cx="24" cy="20" r="16"/><circle cx="48" cy="12" r="22"/><circle cx="74" cy="20" r="17"/><rect x="6" y="18" width="88" height="20" rx="10"/></g>`;
}
export function balloon(x, y, s, a, b, c) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-50C31-50 50-28 50-2 50 24 24 44 12 60H-12C-24 44-50 24-50-2-50-28-31-50 0-50z" fill="${a}"/>
<path d="M0-50C16-50 27-28 27-2 27 24 13 44 7 60H-7C-13 44-27 24-27-2-27-28-16-50 0-50z" fill="${b}"/><path d="M0-50C6-50 10-28 10-2 10 24 5 44 3 60H-3C-5 44-10 24-10-2-10-28-6-50 0-50z" fill="${a}"/>
<path d="M50-2C50 24 24 44 12 60H4C20 40 36 22 34-6 33-26 22-42 8-49.500 34-47 50-26 50-2z" fill="#5b2f4d" opacity=".12"/>
<path d="M-11 60L-8 76M11 60L8 76" stroke="${c}" stroke-width="1.500"/><rect x="-10" y="75" width="20" height="14" rx="3" fill="${c}"/></g>`;
}
export function leaf(x, y, s, r, c, v) { // A split monstera-like leaf.
  const cut = side => [20, 42, 64].map(t => `<path d="M${side * 14} ${-t - 6}L${side * 70} ${-t - 34}L${side * 70} ${-t - 25}z" fill="${v}"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C-52-8-64-62-38-98-24-116-8-122 0-134 8-122 24-116 38-98 64-62 52-8 0 0z" fill="${c}"/>${cut(1)}${cut(-1)}<path d="M0 34V-120" stroke="${v}" stroke-width="3" fill="none"/></g>`;
}
export function frond(x, y, s, r, c) { // A palm frond.
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="none" stroke="${c}" stroke-linecap="round"><path d="M0 0Q14-80 0-170" stroke-width="3"/>${range(13, i => {
    const t = 14 + i * 12, l = 62 * Math.sin((i + 2.5) / 15.5 * Math.PI), bx = 14 * Math.sin(t / 170 * Math.PI) * 0.75;
    return `<path d="M${n1(bx)} ${-t}q${n1(l * 0.5)}-4 ${n1(l)}-${n1(26 - i)}M${n1(bx)} ${-t}q${n1(-l * 0.5)}-4 ${n1(-l)}-${n1(26 - i)}" stroke-width="7"/>`;
  })}</g>`;
}
export function flower(x, y, s, r, c, core) {
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${n1(s * 10) / 10})">${range(5, i => `<path d="M0 0C-9-6-9-17-3-19L0-16 3-19C9-17 9-6 0 0z" fill="${c}" transform="rotate(${i * 72})"/>`)}<circle r="3.500" fill="${core}"/></g>`;
}
export function koi(x, y, s, r, body, spot) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M10 14C-10 0-16-32 0-56 18-32 14 0 10 14z" fill="#2f7f7a" opacity=".14" transform="translate(12 12)"/>
<path d="M-12-22C-28-20-34-8-32 0-24-4-14-8-10-12zM12-22C28-20 34-8 32 0 24-4 14-8 10-12z" fill="${body}" opacity=".7"/>
<path d="M0 30C-4 44-20 56-22 70-10 66-2 58 1 50 6 60 14 66 24 66 20 54 6 44 3 30z" fill="${body}" opacity=".8"/>
<path d="M0-56C14-52 17-34 15-16 12 6 6 24 1 40-6 24-13 6-15-16-17-34-14-52 0-56z" fill="${body}"/>
<path d="M-9-48C-2-54 8-50 10-42 6-34-6-32-11-38zM-14-18C-6-26 8-22 13-10 8 2-6 0-13-8zM-4 14C2 10 7 12 7 16 4 24 0 28-2 26z" fill="${spot}"/></g>`;
}
export const pad = (x, y, r, a, c, v) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0L${r} ${-r * 0.2}A${r} ${r} 0 1 1 ${n1(r * 0.86)} ${n1(-r * 0.55)}z" fill="${c}"/>${range(6, i => `<path d="M0 0L${n1(Math.cos(0.5 + i * 0.95) * r * 0.8)} ${n1(Math.sin(0.5 + i * 0.95) * r * 0.8)}" stroke="${v}" stroke-width="1.300"/>`)}</g>`;

export const css = (...a) => a.join(',');
export const blob = (at, c, w = 90, h = 45) => `radial-gradient(${w}% ${h}% at ${at},${c},transparent)`;
