// Ready-made backgrounds for the sidebar, drawn in code for a tall, narrow panel.
// Each one is a base gradient that stretches to any height, plus drawings anchored to the top or bottom edge
// or repeated down the panel, so nothing important is cropped when the panel changes size.
//   ink    'dark' text on a light picture, or 'light' text on a dark one
//   color  the Chrome tab group color that goes with it
//   set    the section it is shown under in the picker. Scenes without one are the classics.
import { W, rng, range, n1, el, g, glow, ring, dot, ridge, peaks, pine, cloud, balloon, leaf, frond, flower, koi, pad, css, blob } from './draw.js';
import { SCENES } from './scenes.js';
import { PINAR } from './pinar.js';

export const ARTS = {
  // Gradients
  sunrise: { name: 'Sunrise', ink: 'dark', color: 'orange', base: css(blob('85% 22%', '#fff3cf', 80, 28), 'linear-gradient(180deg,#ffe2b4,#ffb890 45%,#ff958c 76%,#f794b8)') },
  lagoon: { name: 'Lagoon', ink: 'dark', color: 'cyan', base: css(blob('10% 42%', '#c9f7d6', 80, 26), 'linear-gradient(172deg,#f0fbdf,#9be9da 38%,#5cc9e2 72%,#7db1f7)') },
  sherbet: { name: 'Sherbet', ink: 'dark', color: 'pink', base: css(blob('5% 4%', '#fff09a'), blob('100% 30%', '#ffb3d1'), blob('0% 62%', '#ffcf9e'), blob('95% 98%', '#c3b2ff'), 'linear-gradient(#ffe3ea,#ffe3ea)') },
  pearl: { name: 'Pearl', ink: 'dark', color: 'grey', base: css(blob('0% 12%', '#cfeeff'), blob('100% 34%', '#f3d3ff'), blob('10% 66%', '#ffeec4'), blob('90% 96%', '#c8f7dc'), 'linear-gradient(#f8f5fb,#f8f5fb)') },
  dusk: { name: 'Dusk', ink: 'light', color: 'purple', base: 'linear-gradient(180deg,#15143f,#3f1d69 38%,#86286a 70%,#a93d2c)' },
  aurora: { name: 'Aurora', ink: 'light', color: 'green', base: css(blob('15% 34%', '#0d6b52', 60, 34), blob('95% 52%', '#175a86', 75, 30), blob('30% 84%', '#4d2a88', 90, 30), 'linear-gradient(#06172a,#0a1130)') },
  ember: { name: 'Ember', ink: 'light', color: 'red', base: 'radial-gradient(150% 85% at 50% 106%,#b23c14,#7d1a28 38%,#3a1024 68%,#190a18)' },
  ultraviolet: { name: 'Ultraviolet', ink: 'light', color: 'blue', base: css(blob('100% 0%', '#0a4fc9', 110, 40), 'linear-gradient(168deg,#2a22c8,#631fbd 52%,#a81f86)') },

  // Scenes
  ...Object.fromEntries(Object.entries(PINAR).map(([k, a]) => [k, { ...a, scene: true, set: 'Pinar' }])),
  peaks: {
    name: 'Rose peaks', scene: true, ink: 'dark', color: 'pink', base: 'linear-gradient(180deg,#e6e6f7,#fbe3d6 45%,#ffd2b8 80%)',
    bottom: () => el(430, `<defs>${glow('s', '#fff6da')}${g('a', [[0, '#eeb0b4'], [1, '#f6c8bf']])}${g('b', [[0, '#dc9db4'], [1, '#ebb5bb']])}${g('c', [[0, '#c995bb'], [1, '#daa6bd']])}${g('d', [[0, '#b790c0'], [1, '#c79cc0']])}</defs>
<circle cx="222" cy="120" r="110" fill="url(#s)"/><circle cx="222" cy="120" r="38" fill="#fff8e6"/>
${peaks([[0, 190], [42, 138], [74, 172], [128, 84], [176, 160], [206, 132], [262, 196], [320, 150]], 430, 'url(#a)')}<path d="M128 84L100 129 118 122 128 136 142 120 154 126z" fill="#fff3ee"/><path d="M42 138L27 157 40 153 50 160 60 157z" fill="#fff3ee"/>
${peaks([[0, 250], [58, 188], [108, 246], [170, 196], [236, 262], [288, 204], [320, 232]], 430, 'url(#b)')}<path d="M170 196L152 211 168 208 178 217 190 214zM288 204L271 223 286 217 296 224 303 217z" fill="#fbe3e4"/>
${ridge([[0, 300], [70, 262], [150, 312], [235, 272], [320, 318]], 430, 'url(#c)')}${ridge([[0, 352], [90, 372], [190, 330], [320, 376]], 430, 'url(#d)')}`),
  },
  pines: {
    name: 'Night pines', scene: true, ink: 'light', color: 'blue', base: 'linear-gradient(180deg,#080e2e,#17255c 55%,#2f4487)',
    fill: () => { const r = rng(11); return el(620, range(75, () => dot(r() * W, r() * 620, 0.5 + r() * 1.1, '#dfe6ff', 0.3 + r() * 0.5)) + `<path d="M40 150l46-20" stroke="#dfe6ff" stroke-width="1.200" opacity=".5"/>`); },
    bottom: () => {
      const r = rng(5), row = (n, y, s, c) => range(n, i => pine((i + r() * 0.7) * (W / (n - 1)), y + r() * 14, s * (0.7 + r() * 0.6), c));
      return el(400, `<defs>${glow('m', '#6f86d6', 0.55)}</defs><circle cx="232" cy="92" r="92" fill="url(#m)"/><circle cx="232" cy="92" r="30" fill="#6a7cc0"/><circle cx="222" cy="86" r="6" fill="#5b6cb0"/><circle cx="240" cy="102" r="8" fill="#5b6cb0"/><circle cx="238" cy="78" r="3.500" fill="#5b6cb0"/>
${ridge([[0, 232], [80, 182], [160, 226], [240, 176], [320, 220]], 400, '#27397a')}${ridge([[0, 270], [110, 232], [210, 276], [320, 240]], 400, '#1c2a62')}
${row(11, 300, 74, '#152150')}<rect y="296" width="320" height="104" fill="#152150"/>${row(8, 372, 118, '#0a1233')}<rect y="350" width="320" height="50" fill="#0a1233"/>`);
    },
  },
  deep: {
    name: 'Deep sea', scene: true, ink: 'light', color: 'cyan', base: 'linear-gradient(180deg,#0d5f80,#0b4870 30%,#082a52 70%,#061535)',
    top: () => el(420, `<defs>${g('r', [[0, '#b6f3ff', 0.1], [1, '#b6f3ff', 0]])}</defs><path d="M20 0H70L10 420H-90zM110 0H140L130 400H60zM190 0H250L300 420H190zM290 0H310L420 380H360z" fill="url(#r)"/>`),
    fill: () => { const r = rng(23); return el(700, range(22, () => { const x = r() * W, y = r() * 700, s = 2 + r() * 6; return ring(x, y, s, '#8fd6ea55', 1.2) + dot(x - s * 0.35, y - s * 0.35, s * 0.2, '#c8f3ff', 0.5); })); },
    bottom: () => {
      const jelly = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="6" r="62" fill="url(#j)"/><g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".75">${range(5, i => `<path d="M${-24 + i * 12} 8q${i % 2 ? 12 : -12} 22 0 44t0 ${34 + (i % 3) * 16}"/>`)}</g><path d="M-36 10C-36-20-18-36 0-36S36-20 36 10C28 4 24 14 18 10S6 14 0 10-12 14-18 10-28 4-36 10z" fill="${c}"/><path d="M-24-6C-22-20-12-27-4-28" stroke="#e6d2ff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/></g>`;
      const weed = (x, h, c, w) => `<path d="M${x} 470C${x - 22} ${470 - h * 0.3} ${x + 22} ${470 - h * 0.6} ${x} ${470 - h}C${x + 34} ${470 - h * 0.6} ${x - 6} ${470 - h * 0.3} ${x + w} 470z" fill="${c}"/>`;
      return el(470, `<defs>${glow('j', '#9a6be0', 0.35)}</defs>${jelly(226, 110, 1, '#7a55b8')}${jelly(84, 214, 0.55, '#5e58b0')}
${weed(28, 190, '#0d4a5e', 20)}${weed(62, 130, '#0a3a54', 18)}${weed(286, 210, '#0d4a5e', 22)}${weed(252, 140, '#0a3a54', 18)}${weed(300, 120, '#125a66', 16)}${weed(8, 110, '#125a66', 16)}
${ridge([[0, 424], [80, 442], [170, 420], [320, 440]], 470, '#041027')}<g fill="none" stroke="#8f3350" stroke-width="8" stroke-linecap="round"><path d="M128 440V404M128 424l-16-16v-10M128 418l14-14v-12M128 404l-4-16"/></g><g fill="none" stroke="#8a4a2c" stroke-width="6" stroke-linecap="round"><path d="M196 440V414M196 430l12-10v-8M196 424l-10-9v-8"/></g>`);
    },
  },
  jungle: {
    name: 'Jungle', scene: true, ink: 'light', color: 'green', base: 'linear-gradient(180deg,#0c3a30,#082a25 60%,#051d1b)',
    top: () => el(300, `${frond(330, -20, 1.1, 212, '#0f4a39')}${leaf(300, -8, 1, 205, '#18623f', '#0f4a35')}${leaf(338, 96, 0.85, 262, '#125239', '#0b3a2b')}`),
    bottom: () => el(420, `${frond(-6, 330, 1.35, 24, '#0f4836')}${frond(330, 350, 1.3, -26, '#0e4334')}${leaf(16, 330, 1.05, 32, '#17603f', '#0e4532')}${leaf(300, 420, 1.35, -30, '#1a6844', '#104d36')}${leaf(150, 440, 1.2, 6, '#11513a', '#0a3a2b')}${leaf(20, 446, 1.3, 24, '#1d6f47', '#125239')}
<g transform="translate(232 330) rotate(18)"><path d="M0 60C-4 30-2 10 0 0" stroke="#0e4532" stroke-width="5" fill="none"/><path d="M0 0C-30-6-34-40-10-64 2-44 14-20 0 0z" fill="#a83c4a"/><path d="M0 0C22-8 32-34 18-56 4-40-6-18 0 0z" fill="#8c2f45"/></g>`),
  },
  dunes: {
    name: 'Dunes', scene: true, ink: 'dark', color: 'yellow', base: 'linear-gradient(180deg,#d6ecee,#fdebc8 48%,#ffd29c 85%)',
    bottom: () => el(420, `<defs>${glow('s', '#fffbe6')}${g('a', [[0, '#fbc98f'], [1, '#f9bd84']])}${g('b', [[0, '#f5b178'], [1, '#f3a470']])}${g('c', [[0, '#eb9a68'], [1, '#e58d60']])}</defs>
<circle cx="96" cy="104" r="100" fill="url(#s)"/><circle cx="96" cy="104" r="34" fill="#fffaf0"/>
${ridge([[0, 206], [100, 176], [210, 214], [320, 168]], 420, 'url(#a)')}
<path d="M0 262C70 262 120 204 196 200 176 236 214 262 320 276V420H0z" fill="url(#b)"/><path d="M196 200C176 236 214 262 320 276V244C270 238 226 222 196 200z" fill="#fdd6a4"/>
<path d="M0 316C40 300 74 296 110 286 98 326 150 352 320 330V420H0z" fill="url(#c)"/><path d="M110 286C98 326 150 352 320 330V312C230 322 150 318 110 286z" fill="#f9c08c"/>
<g fill="none" stroke="#fbc997" stroke-width="1.600" opacity=".6">${range(5, i => `<path d="M${-10 + i * 4} ${352 + i * 14}q60 ${-14 + i} 130 2t210 -4"/>`)}</g>
<g fill="#b0643f"><path id="k" d="M232 246v-9q-3-1-3-5 0-4 3-4 2-7 5 0 2-6 5-1l3 1 1-7 5-1v3l-3 1-1 8q-2 4-4 5v9h-1.500v-8h-6v8z"/><path d="M262 250v-9q-3-1-3-5 0-4 3-4 2-7 5 0 2-6 5-1l3 1 1-7 5-1v3l-3 1-1 8q-2 4-4 5v9h-1.500v-8h-6v8z"/></g>`),
  },
  waves: {
    name: 'Great waves', scene: true, ink: 'dark', color: 'blue', base: 'linear-gradient(180deg,#fdf3e0,#f3efe6 40%,#d5e8ef)',
    top: () => el(200, `<circle cx="236" cy="112" r="46" fill="#f7a08c"/><path d="M190 118h92M193 130h86M201 142h70" stroke="#fbf2e2" stroke-width="4"/>`),
    bottom: () => el(440, range(8, k => { const y = 150 + k * 40; return range(6, i => { const x = i * 80 - (k % 2 ? 40 : 0) - 40, c = ['#d3e7f1', '#c3def0', '#b0d3ec', '#9ec8e8', '#8fbee4', '#82b3df', '#7aacdb', '#72a5d7'][k];
      return dot(x, y + 44, 44, '#fdfaf2') + dot(x, y + 44, 40.500, c) + dot(x, y + 44, 30, '#fdfaf2') + dot(x, y + 44, 26.500, c) + dot(x, y + 44, 16, '#fdfaf2') + dot(x, y + 44, 12.500, c); }); })),
  },
  city: {
    name: 'City lights', scene: true, ink: 'light', color: 'purple', base: 'linear-gradient(180deg,#120e33,#35195a 45%,#74295f 78%,#94393f)',
    fill: () => { const r = rng(41); return el(620, range(30, () => dot(r() * W, r() * 620, 0.5 + r() * 0.8, '#f1ddff', 0.25 + r() * 0.35))); },
    bottom: () => {
      const r = rng(77);
      const row = (xs, c, lit, w) => xs.map(([x, bw, h, top]) => {
        const y = 480 - h; let s = `<path d="M${x} 480V${y}h${bw}V480z" fill="${c}"/>`;
        if (top === 1) s += `<path d="M${x + bw / 2 - 9} ${y}v-16h18v16zM${x + bw / 2 - 1} ${y - 16}v-34h2v34z" fill="${c}"/>`;
        if (top === 2) s += `<path d="M${x} ${y}l${bw} -26v26z" fill="${c}"/>`;
        if (top === 3) s += `<path d="M${x} ${y}a${bw / 2} ${bw / 2} 0 0 1 ${bw} 0z" fill="${c}"/>`;
        for (let wy = y + 12; wy < 470; wy += 14) for (let wx = x + 7; wx < x + bw - 8; wx += 11) if (r() < w) s += `<rect x="${wx}" y="${wy}" width="5" height="7" rx="1" fill="${lit[Math.floor(r() * lit.length)]}"/>`;
        return s;
      }).join('');
      return el(480, row([[-6, 48, 250, 2], [46, 38, 330, 1], [92, 56, 220], [154, 40, 390, 1], [202, 52, 270, 3], [262, 64, 320, 2]], '#4a2059', ['#7d3f68', '#8a4d5c'], 0.4)
        + row([[-10, 60, 150], [54, 52, 240, 3], [112, 46, 170, 2], [166, 58, 210], [230, 40, 260, 1], [276, 54, 180]], '#25133f', ['#a8743a', '#8b5a45', '#6d4f7e'], 0.36)
        + row([[-4, 74, 70], [76, 60, 110], [142, 70, 60], [218, 48, 120, 2], [270, 60, 80]], '#140b28', ['#a8743a', '#5b4270'], 0.28));
    },
  },
  balloons: {
    name: 'Balloons', scene: true, ink: 'dark', color: 'cyan', base: 'linear-gradient(180deg,#a5d8f6,#cfeaf5 50%,#fdf0dc)',
    top: () => el(300, `${cloud(-30, 46, 1.1, '#fff', 0.75)}${balloon(252, 150, 0.62, '#ffd27a', '#ff9d85', '#b57a58')}${cloud(222, 220, 1.2, '#fff', 0.8)}`),
    bottom: () => el(460, `${balloon(66, 78, 0.42, '#b9a5f2', '#f6d9f0', '#a07a68')}${cloud(-34, 118, 1, '#fff', 0.85)}${balloon(206, 178, 1.15, '#ff9a86', '#fff0d0', '#b57a58')}${balloon(58, 262, 0.7, '#7cc9b4', '#ffdf8c', '#a8795a')}
${cloud(196, 300, 1.5, '#fff', 0.9)}${cloud(-40, 330, 1.7, '#fff', 0.9)}${ridge([[0, 412], [90, 384], [200, 418], [320, 388]], 460, '#b5dcae')}${ridge([[0, 438], [120, 420], [230, 444], [320, 424]], 460, '#98cd9d')}`),
  },
  blossom: {
    name: 'Blossom', scene: true, ink: 'dark', color: 'pink', base: 'linear-gradient(180deg,#e3f0f3,#fbeff0 50%,#fcdbe0)',
    top: () => {
      const r = rng(9), at = [[300, 60], [272, 92], [240, 88], [214, 122], [180, 128], [250, 142], [276, 178], [262, 214], [150, 146], [306, 130], [286, 250], [128, 170], [226, 70], [200, 96]];
      return el(330, `<g fill="none" stroke="#a87f78" stroke-linecap="round"><path d="M330 20C290 60 280 90 240 104S170 120 122 168" stroke-width="7"/><path d="M286 78C296 130 270 170 288 256" stroke-width="5"/><path d="M240 104C234 86 222 78 226 62M262 96C254 120 256 130 248 144" stroke-width="3"/></g>`
        + at.map(([x, y]) => flower(x, y, 0.9 + r() * 0.7, r() * 72, r() < 0.4 ? '#fff' : '#f9b4c4', '#e8788f')).join(''));
    },
    fill: () => { const r = rng(31); return el(760, range(16, () => `<path d="M0 0C-6-5-5-13 0-15 5-13 6-5 0 0z" fill="${r() < 0.5 ? '#f8b6c5' : '#fff'}" opacity=".85" transform="translate(${n1(r() * W)} ${n1(r() * 760)}) rotate(${n1(r() * 360)})"/>`)); },
    bottom: () => { const r = rng(17); return el(200, ridge([[0, 150], [100, 128], [210, 156], [320, 132]], 200, '#f8c3cd') + ridge([[0, 178], [140, 160], [320, 180]], 200, '#f4aebd') + range(9, i => flower(14 + i * 37, 168 + r() * 24, 0.8 + r() * 0.5, r() * 72, r() < 0.5 ? '#fff' : '#fbd0d9', '#e8788f'))); },
  },
  koi: {
    name: 'Koi pond', scene: true, ink: 'dark', color: 'cyan', base: 'linear-gradient(180deg,#dcf1e6,#b4e0d6 55%,#8fcfca)',
    fill: () => { const r = rng(53); return el(640, range(7, () => { const x = r() * W, y = r() * 640, s = 18 + r() * 26; return ring(x, y, s, '#ffffff88', 1.5) + ring(x, y, s * 0.6, '#ffffff77', 1.3); })); },
    top: () => el(240, `${pad(292, 60, 44, 150, '#8ecb9f', '#b5dfbb')}${pad(238, 26, 24, 60, '#9fd4a8', '#c3e6c5')}`),
    bottom: () => el(500, `${koi(226, 130, 1.15, -24, '#fffaf0', '#ff8a5c')}${koi(96, 236, 1.3, 28, '#ffa071', '#fff3e2')}${koi(232, 340, 1, -52, '#ffe6a8', '#ffb55e')}
${pad(20, 420, 58, 20, '#83c499', '#abd9b5')}${pad(98, 474, 40, 110, '#94cda2', '#b9e0bd')}${pad(306, 462, 50, 200, '#83c499', '#abd9b5')}${flower(34, 410, 1.7, 10, '#ffd3de', '#ffd27a')}${flower(34, 410, 1.1, 46, '#fff', '#ffd27a')}`),
  },
  retro: {
    name: 'Retro stripes', scene: true, ink: 'dark', color: 'orange', base: 'linear-gradient(#ffeed0,#ffeed0)',
    // The stripes run down the right edge at any height, then sweep left at the bottom.
    fill: () => el(100, ['#ffd166', '#fbab58', '#f58a5b', '#6cc3ac', '#58a9b8'].map((c, i) => `<rect x="${200 + i * 20}" width="20.500" height="100" fill="${c}"/>`).join('')),
    bottom: () => el(330, `<rect width="320" height="330" fill="#ffeed0"/>` + ['#ffd166', '#fbab58', '#f58a5b', '#6cc3ac', '#58a9b8'].map((c, i) => `<path d="M${210 + i * 20}-2V60A${120 + i * 20} ${120 + i * 20} 0 0 1 ${90} ${180 + i * 20}H-5" fill="none" stroke="${c}" stroke-width="20.500"/>`).join('')),
  },
  contour: {
    name: 'Contour map', scene: true, ink: 'light', color: 'grey', base: 'linear-gradient(180deg,#1d2330,#171b26)',
    fill: () => {
      const H = 720, hill = (cx, cy, n, step, sx, sy, p, c) => range(n, k => {
        const R = 8 + k * step, pts = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 2 * Math.PI, w = 1 + 0.16 * Math.sin(2 * a + p) + 0.1 * Math.sin(3 * a - p * 2 + k * 0.08) + 0.05 * Math.sin(5 * a + p); return [n1(cx + Math.cos(a) * R * w * sx), n1(cy + Math.sin(a) * R * w * sy)]; });
        return `<path d="M${pts.join('L')}z" stroke="${c}" stroke-width="${k % 4 === 3 ? 1.8 : 0.9}"/>`;
      });
      // Each half has its own clip, so the pattern repeats without a visible join.
      return el(H, `<g fill="none" stroke-linejoin="round">${hill(236, 180, 17, 9, 0.95, 1.15, 0.6, '#8a5f42')}${hill(70, 520, 17, 9, 0.95, 1.15, 2.4, '#3f6f78')}</g>`);
    },
  },
  terrazzo: {
    name: 'Terrazzo', scene: true, ink: 'dark', color: 'grey', base: 'linear-gradient(#f7f3ec,#f7f3ec)',
    fill: () => {
      const r = rng(88), C = ['#f5a99c', '#8ecabf', '#f4d078', '#a5b8ec', '#d5cfc6', '#f8c9b8'], put = [];
      let s = '';
      for (let i = 0; i < 900 && put.length < 95; i++) {
        const R = put.length < 26 ? 15 + r() * 13 : 4 + r() * 8, x = r() * W, y = R + r() * (640 - 2 * R);
        if (put.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + R + 3)) continue;
        put.push([x, y, R]);
        const k = 5 + Math.floor(r() * 3), o = r() * 6;
        s += `<path d="M${Array.from({ length: k }, (_, j) => { const a = o + (j + r() * 0.5) / k * 2 * Math.PI, q = R * (0.72 + r() * 0.28); return `${n1(x + Math.cos(a) * q)} ${n1(y + Math.sin(a) * q)}`; }).join('L')}z" fill="${C[Math.floor(r() * C.length)]}" stroke-linejoin="round"/>`;
      }
      return el(640, s);
    },
  },
  ...SCENES,
};

const made = {};
// The CSS `background` for a picture: anchored drawings first, then the repeating one, then the gradient.
export function backdrop(key) {
  if (made[key]) return made[key];
  const a = ARTS[key];
  if (!a) return '';
  const layer = (f, how) => {
    if (!f) return [];
    const { h, body } = f();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}">${body}</svg>`;
    return [`url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\n/g, ''))}") ${how}`];
  };
  return (made[key] = [
    ...layer(a.top, 'center top/100% auto no-repeat'), ...layer(a.bottom, 'center bottom/100% auto no-repeat'),
    ...layer(a.fill, 'center top/100% auto repeat-y'), a.base,
  ].join(','));
}
