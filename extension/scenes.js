// More scenes for the sidebar: technology, sports and countries. See art.js for how a scene is put together.
// Text has to stay readable on top. With light ink, colors stay dark; with dark ink, they stay pale.
import { W, cloud, css, blob, dot, el, flower, frond, g, glow, leaf, n1, peaks, pine, range, ridge, ring, rng } from './draw.js';

const box = (x, y, w, h, c, r = 0, more = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ''} fill="${c}"${more}/>`;
const line = (d, c, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''} scale(${s})">${body}</g>`;
const palm = (x, y, s, c, trunk) => at(x, y, s, line('M0 0C-8-40 2-90 18-124', trunk, 7) + [[-112, 0.8], [-74, 1], [-34, 0.95], [6, 0.8], [44, 0.95], [84, 1], [122, 0.8]].map(([a, k]) => at(18, -124, k, `<path d="M0 0C-6-26 0-58 26-78 16-62 14-50 14-42l-7 2 5 8-8 1 4 8-7 1 3 8z" fill="${c}"/>`, a - 14)).join(''));

const TECH = {
  chip: {
    name: 'Microchip', ink: 'light', color: 'green', base: 'linear-gradient(180deg,#06211f,#0a2f2a 60%,#07231f)',
    fill: () => {
      const run = (x, n, y0, y1, s) => range(n, i => { const a = x + i * 10, k = s > 0 ? n - 1 - i : i, p = y0 + k * 5, q = y1 - k * 5; return line(`M${a} 0V${p}l${s} ${Math.abs(s)}V${q}l${-s} ${Math.abs(s)}V640`, i % 3 === 1 ? '#1f7a66' : '#155547', 2.4); });
      const via = [[86, 70], [92, 250], [188, 130], [196, 420], [296, 60], [298, 300], [16, 330], [184, 560], [90, 590], [294, 540]].map(([x, y], i) => line(`M${x} ${y}v${i % 2 ? 34 : -28}`, '#155547', 2.4) + `<circle cx="${x}" cy="${y}" r="5" fill="#07231f" stroke="#8a6a2e" stroke-width="2.600"/>`).join('');
      return el(640, run(18, 4, 110, 420, 24) + run(112, 5, 210, 500, 24) + run(214, 6, 60, 330, 20) + via);
    },
    bottom: () => {
      const pins = range(10, i => { const p = 74 + i * 18; return box(p, 114, 8, 22, '#7c622f', 2) + box(p, 334, 8, 22, '#7c622f', 2) + box(42, p + 70, 22, 8, '#7c622f', 2) + box(262, p + 70, 22, 8, '#7c622f', 2); });
      const legs = range(10, i => line(`M${78 + i * 18} 356V${376 + (i % 4) * 10}l${i < 5 ? -20 : 20} 20V460`, '#1f7a66', 2.4) + line(`M${78 + i * 18} 114V${92 - (i % 3) * 9}`, '#1f7a66', 2.4) + dot(78 + i * 18, 88 - (i % 3) * 9, 4, '#8a6a2e'));
      return el(460, `<defs>${g('b', [[0, '#1a2329'], [1, '#0a0f13']], 'x1="0" y1="0" x2="1" y2="1"')}${g('d', [[0, '#1d5f73'], [0.5, '#3b3f86'], [1, '#6a2f6f']], 'x1="0" y1="0" x2="1" y2="1"')}${glow('w', '#1d8a78', 0.5)}</defs>
${legs}<circle cx="163" cy="235" r="190" fill="url(#w)"/>${pins}${box(60, 132, 206, 206, 'url(#b)', 12)}${box(60.7, 132.7, 204.6, 204.6, 'none', 12, ' stroke="#33424a" stroke-width="1.500"')}${box(104, 176, 118, 118, 'url(#d)', 6)}
${range(3, i => line(`M${133 + i * 30} 176V294M104 ${205 + i * 30}H222`, '#0a0f13', 2, ' opacity=".55"'))}${box(134, 206, 58, 58, '#10181d', 4)}${line('M150 246l13-24 13 24M155 238h16', '#5fb3a4', 3.2)}${dot(78, 150, 5, '#33424a')}`);
    },
  },
  neural: {
    name: 'AI', ink: 'light', color: 'purple', base: css(blob('85% 30%', '#33217a', 90, 34), blob('10% 78%', '#0d4d6a', 90, 34), 'linear-gradient(180deg,#0b0a26,#120d38 55%,#0a1030)'),
    fill: () => { const r = rng(61); return el(600, range(46, () => dot(r() * W, r() * 600, 0.6 + r() * 1.3, '#a9b4ff', 0.2 + r() * 0.4))); },
    bottom: () => {
      const r = rng(19), rows = [[4, 50], [6, 140], [7, 232], [6, 324], [4, 414]].map(([n, y]) => Array.from({ length: n }, (_, i) => [W * (i + 0.5) / n + (r() - 0.5) * 12, y + (r() - 0.5) * 22]));
      const path = [2, 3, 2, 4, 2], C = ['#4a7fc4', '#5b63c9', '#7a4fc0', '#a0469c', '#b2486f'];
      const links = rows.slice(0, -1).map((a, k) => a.map((p, i) => rows[k + 1].map((q, j) => { const on = path[k] === i && path[k + 1] === j; return Math.abs(p[0] - q[0]) > 150 ? '' : line(`M${p.map(n1).join(' ')}C${n1(p[0])} ${n1(p[1] + 44)} ${n1(q[0])} ${n1(q[1] - 44)} ${q.map(n1).join(' ')}`, on ? '#8a6be0' : '#3a3f8c', on ? 3 : 1, on ? '' : ' opacity=".7"'); }).join('')).join('')).join('');
      return el(470, `<defs>${C.map((c, i) => glow(`g${i}`, c, 0.55)).join('')}</defs>${links}${rows.map((a, k) => a.map(([x, y], i) => { const on = path[k] === i; return (on ? `<circle cx="${n1(x)}" cy="${n1(y)}" r="38" fill="url(#g${k})"/>` : '') + dot(x, y, on ? 12 : 8, C[k]) + dot(x, y, on ? 7 : 4.5, '#120d38') + (on ? dot(x, y, 3.5, '#c9bcff') : ''); }).join('')).join('')}`);
    },
  },
  desertSun: {
    name: 'Desert sun', ink: 'dark', color: 'orange', base: 'linear-gradient(180deg,#f7f2e9,#f5e9db 55%,#f3d9c6)',
    top: () => el(230, at(262, 92, 0.72, line('M-46-30h74a16 16 0 0 1 16 16v26a16 16 0 0 1-16 16h-48l-18 16v-16h-8a16 16 0 0 1-16-16v-26a16 16 0 0 1 16-16z', '#e3bfa8', 3) + line('M-40-10H22M-40 8H2', '#e3bfa8', 3))),
    bottom: () => {
      const r = rng(37), rays = range(23, i => { const a = Math.PI * (1.03 + i * 0.94 / 22), b = 74 + r() * 10, l = 150 + r() * 74, w = 5 + r() * 4, c = Math.cos(a), s = Math.sin(a), p = (d, k) => `${n1(160 + c * d - s * k)} ${n1(300 + s * d + c * k)}`; return `<path d="M${p(b, -w * 0.6)}L${p(l * 0.75, -w)}Q${p(l + 8, 0)} ${p(l * 0.75, w)}L${p(b, w * 0.6)}z" fill="${i % 2 ? '#e8a283' : '#e59674'}"/>`; });
      return el(450, `<defs>${glow('s', '#fff3e2')}</defs><circle cx="160" cy="300" r="250" fill="url(#s)"/>${rays}<path d="M106 300a54 54 0 0 1 108 0z" fill="#e59674"/>
${ridge([[0, 306], [90, 286], [200, 316], [320, 290]], 450, '#efc3a5')}${ridge([[0, 346], [120, 364], [230, 332], [320, 356]], 450, '#e8b08f')}${ridge([[0, 398], [80, 384], [210, 410], [320, 388]], 450, '#dd9c7a')}
${line('M-10 352q70 22 130 14t104-32q50-12 106 22', '#f6d9c4', 2, ' opacity=".8"')}${[[36, 392], [58, 396], [268, 394], [290, 390]].map(([x, y]) => line(`M${x} ${y}q-2-16 2-26m-2 18q-8-4-10-12m10 6q8-4 9-12`, '#b9765a', 2.4)).join('')}`);
    },
  },
  nightChat: {
    name: 'Night chat', ink: 'light', color: 'green', base: css(blob('90% 96%', '#0d5b48', 100, 34), 'linear-gradient(180deg,#1c1d1f,#17191a)'),
    fill: () => el(420, [[150, 28, 150, 34], [204, 226, 96, 34]].map(([x, y, w, h]) => box(x, y, w, h, '#2b2d30', 17) + box(x + 16, y + 14, w - 32, 6, '#4b4e53', 3)).join('')
      + [[86, [250, 268, 220, 244, 130]], [284, [262, 210, 240, 90]]].map(([y, ws]) => `<circle cx="26" cy="${y + 8}" r="9" fill="#0f6b55"/>${line(`M22 ${y + 8}h8M26 ${y + 4}v8`, '#0b2f27', 2)}` + ws.map((w, i) => box(46, y + 4 + i * 20, w - 10, 7, '#303337', 3.5)).join('')).join('')),
    bottom: () => el(200, `<defs>${g('f', [[0, '#17191a', 0], [0.4, '#16201e', 1], [1, '#0f3a30', 1]])}</defs>${box(0, 0, 320, 200, 'url(#f)')}${box(18, 78, 284, 52, '#2b3331', 26, ' stroke="#3c4a46" stroke-width="1.500"')}${line('M42 104h12M48 98v12', '#7f8f8a', 2.4)}${box(68, 96, 2.5, 17, '#9fb3ad', 1)}${box(78, 101, 104, 7, '#46524f', 3.5)}${dot(276, 104, 16, '#0f6b55')}${line('M276 111V97M270 103l6-6 6 6', '#cfe9e1', 2.6)}`),
  },
  code: {
    name: 'Code', ink: 'light', color: 'blue', base: 'linear-gradient(180deg,#0e1424,#0b101d)',
    fill: () => {
      const r = rng(71), C = ['#6b4a9c', '#2c6a94', '#3b7154', '#8a5a34', '#45506e', '#45506e'], depth = [0, 1, 1, 2, 2, 3, 3, 2, 1, 1, 0, -1, 0, 1, 2, 2, 1, 1, 2, 3, 2, 1, 0, -1, 0, 1, 1, 2, 1, 0, -1];
      return el(depth.length * 20, box(0, 0, 34, 620, '#0b101d') + depth.map((d, i) => { const y = 8 + i * 20; let s = box(12, y, 5 + (i > 8 ? 6 : 0), 5, '#2b3550', 2.5); if (d < 0) return s; let x = 46 + d * 18; for (let k = 0, n = 2 + Math.floor(r() * 3); k < n && x < 290; k++) { const w = 16 + r() * 46; s += box(x, y, w, 7, C[Math.floor(r() * C.length)], 3.5); x += w + 7; } return s + range(d, k => box(50 + k * 18, y - 7, 1, 20, '#1c2540')); }).join(''));
    },
    bottom: () => el(260, `<defs>${g('f', [[0, '#0b101d', 0], [1, '#0b101d', 1]])}</defs>${box(0, 0, 320, 260, 'url(#f)')}${box(20, 58, 280, 224, '#141b2e', 12, ' stroke="#2c3654" stroke-width="1.500"')}${dot(40, 78, 5, '#8f3f3f')}${dot(56, 78, 5, '#8a6a2e')}${dot(72, 78, 5, '#3b7154')}${line('M20 98H300', '#2c3654', 1.5)}
${line('M38 118l7 6-7 6M38 194l7 6-7 6', '#3f9a72', 2.8)}${box(56, 121, 74, 7, '#56638a', 3.5)}${box(136, 121, 40, 7, '#2c6a94', 3.5)}${box(38, 146, 190, 6, '#303b5c', 3)}${box(38, 164, 128, 6, '#303b5c', 3)}${box(56, 194, 9, 14, '#7d8cc0', 1)}`),
  },
  robot: {
    name: 'Robot', ink: 'dark', color: 'cyan', base: 'linear-gradient(180deg,#e4e6fb,#d6f0ef 55%,#bfe6dc)',
    fill: () => el(240, range(5, i => range(4, j => { const x = 30 + i * 64 + (j % 2) * 32, y = 30 + j * 60; return (i + j) % 3 ? dot(x, y, 2.4, '#b3bfe3') : line(`M${x - 5} ${y}h10M${x} ${y - 5}v10`, '#aebbe3', 2.4); }))),
    bottom: () => el(430, `<ellipse cx="160" cy="426" rx="150" ry="26" fill="#9fd2c6"/>
${line('M160 116V80', '#8f9cc4', 7)}${dot(160, 70, 14, '#ff9d85')}${dot(155, 65, 4, '#ffd0c2')}${box(38, 176, 26, 58, '#a9b6de', 11)}${box(256, 176, 26, 58, '#a9b6de', 11)}
${box(56, 112, 208, 178, '#f7f8ff', 46)}${box(56, 112, 208, 178, 'none', 46, ' stroke="#b7c2e6" stroke-width="4"')}${box(80, 144, 160, 104, '#a7dcd6', 32)}${dot(122, 192, 17, '#f7fffd')}${dot(198, 192, 17, '#f7fffd')}${dot(125, 194, 8, '#5c8f9a')}${dot(201, 194, 8, '#5c8f9a')}${line('M142 222q18 14 36 0', '#5c8f9a', 4.5)}${dot(98, 220, 8, '#ffc1b0')}${dot(222, 220, 8, '#ffc1b0')}
${box(136, 288, 48, 22, '#a9b6de', 4)}<path d="M84 430V346a40 40 0 0 1 40-40h72a40 40 0 0 1 40 40v84z" fill="#f7f8ff" stroke="#b7c2e6" stroke-width="4"/>${line('M84 350C50 356 40 384 46 414M236 350C270 344 284 316 278 286', '#a9b6de', 18)}${dot(278, 278, 17, '#ff9d85')}${box(122, 340, 76, 46, '#d5def7', 12)}${line('M132 364h14l7-13 11 24 8-11h16', '#7f9fd0', 3.6)}${dot(136, 404, 6, '#ffd27a')}${dot(160, 404, 6, '#8fd0bb')}${dot(184, 404, 6, '#ff9d85')}`),
  },
};

const chalk = (d, w = 3, a = 0.42) => line(d, '#e9f5ec', w, ` opacity="${a}"`);
const SPORT = {
  soccer: {
    name: 'Soccer', ink: 'light', color: 'green', base: 'linear-gradient(#155230,#155230)',
    fill: () => el(160, box(0, 0, 320, 80, '#185a35') + chalk('M14 0V160M306 0V160')),
    top: () => el(60, box(0, 0, 320, 14, '#155230') + chalk('M14 60V14H306V60M14 28a14 14 0 0 0 14-14M292 14a14 14 0 0 0 14 14')),
    bottom: () => el(520, box(14, 504, 292, 16, '#155230') + box(300, 504, 20, 16, '#155230') + box(0, 504, 20, 16, '#155230') + chalk('M14 90H306M14 504H306M14 490a14 14 0 0 1 14 14M292 504a14 14 0 0 1 14-14M62 504V372H258V504M112 504V452H208V504M126 372a42 42 0 0 1 68 0') + chalk('M104 90a56 56 0 1 0 112 0a56 56 0 1 0-112 0') + dot(160, 90, 4, '#e9f5ec', 0.5) + dot(160, 412, 4, '#e9f5ec', 0.5)
      + box(124, 504, 72, 14, '#124a2a') + chalk('M124 504v13h72v-13', 3, 0.6)
      + `<ellipse cx="276" cy="306" rx="17" ry="8" fill="#0f4425"/>` + at(270, 294, 0.8, dot(0, 0, 20, '#a3b5aa') + '<path d="M0-8L8-2 5 7H-5L-8-2z" fill="#23382c"/><path d="M0-8V-20M8-2L19-6M5 7L12 16M-5 7L-12 16M-8-2L-19-6" stroke="#23382c" stroke-width="2.200"/><path d="M-6-19L0-15 6-19zM15-13L14-6 20-2zM17 9L11 11 8 18zM-17 9L-11 11-8 18zM-15-13L-14-6-20-2z" fill="#23382c"/>')),
  },
  baseball: {
    name: 'Baseball', ink: 'light', color: 'red', base: 'linear-gradient(180deg,#14402f,#1a5236)',
    fill: () => el(120, box(0, 0, 160, 60, '#17482f') + box(160, 60, 160, 60, '#17482f')),
    top: () => el(190, at(262, 88, 1, dot(0, 0, 46, '#2a5c48') + line('M-22-39C-4-20-4 20-22 39M22-39C4-20 4 20 22 39', '#93404a', 2.6) + range(9, i => { const t = -32 + i * 8, x = -9.5 - Math.abs(t) * Math.abs(t) * 0.0085; return line(`M${n1(x - 5)} ${t - 3}l5 3 5-3M${n1(-x - 5)} ${t - 3}l5 3 5-3`, '#93404a', 2); }))),
    bottom: () => el(440, `<path d="M160 418L-20 238C10 90 310 90 340 238z" fill="#6b4329"/><path d="M160 386L46 272 160 158 274 272z" fill="#1d5a3b"/><path d="M160 158L274 272 160 386 46 272z" fill="none" stroke="#7a5033" stroke-width="16" stroke-linejoin="round"/>${dot(160, 274, 20, '#6b4329')}${box(151, 272, 18, 4, '#b9b2a4', 1)}${dot(160, 392, 34, '#6b4329')}
${chalk('M160 400L-20 220M160 400L340 220', 2.6, 0.5)}${[[46, 272], [160, 158], [274, 272]].map(([x, y]) => `<path d="M${x} ${y - 10}l10 10-10 10-10-10z" fill="#c3bcae"/>`).join('')}<path d="M151 388h18v9l-9 9-9-9z" fill="#c3bcae"/>${chalk('M130 380v28h14v-28zM176 380v28h14v-28z', 2, 0.5)}${line('M-10 176C60 40 260 40 330 176', '#1f6643', 5)}`),
  },
  basketball: {
    name: 'Basketball', ink: 'dark', color: 'orange', base: 'linear-gradient(#f6d2a2,#f6d2a2)',
    fill: () => { const r = rng(15); return el(480, range(8, i => box(i * 40, 0, 40, 480, i % 2 ? '#f3cb97' : '#f6d2a2') + range(2, () => { const y = r() * 470; return box(i * 40, y, 40, 1.4, '#e2b27a'); }) + box(i * 40, 0, 1.2, 480, '#e6b983'))); },
    top: () => el(170, at(270, 82, 1, dot(0, 0, 42, '#f3a266') + line('M-42 0H42M0-42V42M-31-28C-10-12-10 12-31 28M31-28C10-12 10 12 31 28', '#b56a3a', 2.6))),
    bottom: () => el(470, `${line('M-6 80H326M108 80a52 52 0 0 0 104 0', '#fffaf0', 4)}<path d="M94 470V268H226V470z" fill="#ee9f75"/><path d="M94 268a66 66 0 0 1 132 0z" fill="#f2b48c"/>${line('M94 470V268H226V470M94 268a66 66 0 0 1 132 0', '#fffaf0', 4)}${line('M94 268a66 66 0 0 0 132 0', '#fffaf0', 3, ' stroke-dasharray="9 11"')}${line('M22 470V400C22 236 298 236 298 400V470', '#fffaf0', 4)}
${[300, 336, 372].map(y => line(`M86 ${y}h8M226 ${y}h8`, '#fffaf0', 4)).join('')}${box(122, 436, 76, 6, '#8c8f9c', 2)}${line('M160 436v-7', '#d9694a', 5)}${ring(160, 412, 17, '#d9694a', 4)}${ring(160, 412, 10, '#fffaf0', 1.6)}${line('M144 408l32 8M148 424l24-24M160 396v32', '#fffaf0', 1.4)}`),
  },
  tennis: {
    name: 'Tennis', ink: 'light', color: 'blue', base: 'linear-gradient(#194a75,#194a75)',
    fill: () => el(100, box(0, 0, 26, 100, '#175c4b') + box(294, 0, 26, 100, '#175c4b') + chalk('M26 0V100M294 0V100M58 0V100M262 0V100')),
    bottom: () => el(500, box(0, 440, 320, 60, '#175c4b') + chalk('M26 440H294M58 300H262M160 300V110M26 440v0M160 440v-10', 3) + chalk('M58 110V300M262 110V300', 3, 0.01)
      + `<rect y="96" width="320" height="30" fill="#0f2f4c" opacity=".55"/>${range(40, i => line(`M${i * 8} 98V126`, '#5f86a8', 0.8, ' opacity=".6"'))}${range(4, i => line(`M0 ${104 + i * 6}H320`, '#5f86a8', 0.8, ' opacity=".6"'))}${box(0, 92, 320, 6, '#8fa9bd')}${box(157, 98, 6, 28, '#8fa9bd')}`
      + at(238, 372, 1.05, '<g transform="rotate(38)">' + line('M0 34V92', '#8a4b3a', 9) + line('M-10 26L0 40 10 26', '#93404a', 5) + `<ellipse cy="-8" rx="27" ry="36" fill="#143b5e" stroke="#93404a" stroke-width="5"/>` + range(5, i => line(`M${-16 + i * 8} ${-38 + Math.abs(i - 2) * 5}V${22 - Math.abs(i - 2) * 5}M${-22 + Math.abs(i - 2) * 4} ${-28 + i * 10}H${22 - Math.abs(i - 2) * 4}`, '#7f9ab0', 1)) + '</g>')
      + `<ellipse cx="103" cy="392" rx="13" ry="6" fill="#123a5e"/>` + dot(98, 380, 13, '#8f9f35') + line('M88 372q9 7 5 20M108 388q-9-7-5-20', '#c6d08a', 2)),
  },
  swimming: {
    name: 'Swimming', ink: 'dark', color: 'cyan', base: 'linear-gradient(180deg,#a9e4ee,#8ed6ea)',
    fill: () => { const r = rng(29); return el(480, range(3, i => box(48 + i * 107, 0, 10, 480, '#73bfdc', 0, ' opacity=".7"')) + range(26, () => { const x = r() * 290, y = 8 + r() * 460, w = 14 + r() * 22; return line(`M${n1(x)} ${n1(y)}q${n1(w / 4)}-6 ${n1(w / 2)} 0t${n1(w / 2)} 0`, '#dff8fb', 2.4); }) + [106, 213].map(x => range(40, i => box(x - 4, i * 12 + 1, 8, 10, Math.floor(i / 5) % 2 ? '#fff8f2' : '#f08a7c', 3.5))).join('')); },
    bottom: () => {
      const swim = (x, y, cap, suit, f) => at(x, y, 1, `<g transform="scale(${f} 1)">${range(3, i => line(`M${-10 + i * 10} ${82 + i % 2 * 6}q-4 14 2 26`, '#f4fdff', 5))}<path d="M-9 76L-6 34H6L9 76Q5 92 2 76L0 58-2 76Q-5 92-9 76z" fill="#d99b75"/><path d="M-10 48C-14 26-12 10-8 4H8C12 10 14 26 10 48z" fill="${suit}"/>${line('M-10 8C-20 0-24-22-16-44', '#d99b75', 8)}${line('M10 8C20 14 26 26 26 40', '#d99b75', 8)}${dot(0, -8, 10, cap)}${line('M-24-50q8-8 18-2M-30-34q-6 6-4 12', '#f4fdff', 4)}</g>`);
      return el(470, swim(54, 210, '#ffd166', '#5b8fd6', 1) + swim(160, 112, '#ff8d7c', '#7a6fcf', -1) + swim(268, 262, '#fff', '#e0708f', 1) + box(0, 430, 320, 40, '#f3efe6') + box(0, 424, 320, 8, '#c7dfe4') + range(3, i => box(30 + i * 107, 412, 46, 34, '#dfe6ea', 5) + `<text x="${53 + i * 107}" y="437" font-family="sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="#6d93a8">${i + 1}</text>`));
    },
  },
  running: {
    name: 'Running track', ink: 'light', color: 'red', base: 'linear-gradient(#772a20,#772a20)',
    fill: () => { const r = rng(43); return el(400, range(90, () => dot(r() * W, r() * 400, 0.7 + r(), '#8a3529', 0.8)) + range(5, i => line(`M${64 * i + 0.01} 0V400`, '#e8cfc6', 2.4, ' opacity=".38"'))); },
    bottom: () => el(440, line('M0 300H320', '#e8cfc6', 8, ' opacity=".6"') + range(5, i => `<text x="${32 + i * 64}" y="356" font-family="sans-serif" font-weight="800" font-size="40" text-anchor="middle" fill="#b57e70">${i + 1}</text>`)
      + range(5, i => `<path d="M${22 + i * 64} 268l20 0-3 16h-14z" fill="#3d1a17"/>${line(`M${32 + i * 64} 254V292`, '#5c6070', 4)}`) + `<path d="M0 396C90 378 230 378 320 396V440H0z" fill="#1c5534"/>${line('M0 396C90 378 230 378 320 396', '#e8cfc6', 4, ' opacity=".6"')}`
      + at(214, 176, 1.25, `<ellipse cx="-4" cy="62" rx="40" ry="7" fill="#5f2018"/><g stroke-linecap="round" stroke-linejoin="round" fill="none">${line('M2-6L-6 22M-6 22L16 34 8 58M-6 22L-22 40-42 36', '#1d1f33', 10)}${line('M4-6L20 8 32-4M4-6L-14-2-20 14', '#8a5338', 7)}${line('M3-8L-4 18', '#b0562c', 14)}</g>${dot(12, -26, 9, '#8a5338')}<path d="M3-30q8-9 18-3l-2 5q-8-3-15 3z" fill="#1d1f33"/>${line('M8 60h11M-46 33l3 9', '#a8743a', 5)}`)),
  },
};

const PLACE = {
  guatemala: {
    name: 'Guatemala', ink: 'dark', color: 'green', base: 'linear-gradient(180deg,#d5eef7,#f3f4e6 48%,#fde3bd 82%)',
    top: () => el(330, `${line('M330 70C290 74 262 84 214 80M282 76q-14-16-34-18M262 80q-10 12-26 16', '#a98f74', 5)}${leaf(306, 74, 0.3, 200, '#8fc59a', '#b7dcb5')}${leaf(238, 58, 0.24, 300, '#9ccda3', '#c3e3bf')}${leaf(222, 84, 0.24, 236, '#8fc59a', '#b7dcb5')}
${line('M266 104C262 160 278 220 262 300M272 104C274 170 252 230 276 286', '#5fb894', 5)}<path d="M262 40C278 40 284 60 280 86 277 104 268 112 264 108 254 92 252 70 254 54z" fill="#5fb894"/><path d="M256 62C254 82 258 98 265 107 272 98 268 74 262 62z" fill="#f08b80"/>${dot(262, 46, 11, '#66c09c')}<path d="M252 42l-9 5 10 3z" fill="#f6c95e"/><path d="M256 37q4-9 14-7 6 2 4 8z" fill="#7bcdaa"/>${dot(259, 45, 2, '#23312c')}<path d="M270 58C282 66 284 84 278 98 270 88 266 72 270 58z" fill="#4da685"/>`),
    bottom: () => {
      const r = rng(83), steps = range(9, i => { const w = 178 - i * 15, y = 330 - i * 21; return box(160 - w / 2, y, w, 21, i % 2 ? '#dcd0b8' : '#d3c6ac') + box(160 - w / 2, y, w, 3, '#ebe2cf'); });
      const trees = (n, y, s, C) => range(n, i => { const x = i * (W / (n - 1)); return dot(x + r() * 8, y + r() * 16, s * (0.8 + r() * 0.5), C[Math.floor(r() * C.length)]) + dot(x + 14, y + 4 + r() * 10, s * 0.7, C[0]); });
      return el(470, `<defs>${glow('s', '#fff6da')}</defs><circle cx="70" cy="150" r="110" fill="url(#s)"/>${dot(70, 150, 30, '#fff7e2')}${ridge([[0, 262], [90, 228], [200, 262], [320, 222]], 470, '#cfe3cf')}
${steps}<path d="M142 351L149 142H171L178 351z" fill="#efe7d6"/>${range(17, i => line(`M${n1(148.500 - i * 0.4)} ${156 + i * 12}h${n1(23 + i * 0.8)}`, '#d3c6ac', 1.6))}${box(128, 116, 64, 26, '#dcd0b8')}${box(150, 122, 20, 20, '#a8977c')}${box(134, 100, 52, 16, '#d3c6ac')}<path d="M140 100L146 58H174L180 100z" fill="#dcd0b8"/>${box(143, 74, 34, 4, '#ebe2cf')}
${trees(9, 322, 26, ['#a7cfa6', '#b6d9b0', '#9bc79f'])}<rect y="330" width="320" height="140" fill="#a7cfa6"/>${trees(8, 372, 32, ['#8cc096', '#98c89d', '#82b88e'])}<rect y="384" width="320" height="86" fill="#8cc096"/>${trees(7, 436, 38, ['#7ab389', '#86bb92', '#74ad84'])}<rect y="452" width="320" height="20" fill="#7ab389"/>${cloud(-20, 296, 1.1, '#fff', 0.6)}${cloud(230, 270, 1.2, '#fff', 0.6)}`);
    },
  },
  belize: {
    name: 'Belize', ink: 'light', color: 'cyan', base: 'linear-gradient(180deg,#0a546f,#0a5a73)',
    fill: () => { const r = rng(47); return el(560, range(22, () => { const x = r() * 290, y = 10 + r() * 540, w = 20 + r() * 26; return line(`M${n1(x)} ${n1(y)}q${n1(w / 4)}-7 ${n1(w / 2)} 0t${n1(w / 2)} 0`, '#23728a', 2, ' opacity=".8"'); })); },
    bottom: () => {
      const r = rng(67), rim = (R, w, n) => `M${Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, q = R * (1 + (r() - 0.5) * w); return `${n1(166 + Math.cos(a) * q)} ${n1(236 + Math.sin(a) * q * 0.96)}`; }).join('L')}z`;
      return el(470, `<defs><radialGradient id="h"><stop offset="0" stop-color="#03142f"/><stop offset=".7" stop-color="#062650"/><stop offset="1" stop-color="#0a3c6c"/></radialGradient></defs>
<path d="${rim(172, 0.12, 40)}" fill="#0d6474"/><path d="${rim(150, 0.1, 44)}" fill="#176c70"/><path d="${rim(132, 0.1, 44)}" fill="#316c5d"/>${range(46, () => { const a = r() * 6.28, q = 116 + r() * 38; return dot(166 + Math.cos(a) * q, 236 + Math.sin(a) * q * 0.96, 2 + r() * 5, r() < 0.5 ? '#1b6a62' : '#6b7a4c', 0.8); })}<circle cx="166" cy="236" r="112" fill="#0d4f78"/><circle cx="166" cy="236" r="104" fill="url(#h)"/>${ring(166, 236, 78, '#0d3f70', 1.4)}${ring(166, 236, 50, '#0b3562', 1.2)}
${line('M262 420q-28 10-52 36M272 424q-14 18-18 40', '#4f97a8', 2.4)}${at(270, 404, 1, '<path d="M-22 6H24C20 20 8 22-4 22S-20 16-22 6z" fill="#9fb0b8"/><path d="M-2 2V-46L26 0z" fill="#b9c9d0"/><path d="M-6 2V-38L-24 0z" fill="#93a8b2"/>')}
${at(64, 420, 1, `<g fill="#08405c"><path d="M-14-16C-34-30-50-22-56-8-42-14-28-8-16 0zM14-16C34-30 50-22 56-8 42-14 28-8 16 0zM-14 18C-26 22-32 32-30 40-20 38-12 32-8 26zM14 18C26 22 32 32 30 40 20 38 12 32 8 26z"/><ellipse cy="-33" rx="8" ry="11"/></g><ellipse rx="22" ry="28" fill="#0f5a66"/>${line('M0-28V28M-20-10L0-4 20-10M-20 12L0 6 20 12', '#08405c', 2)}`, 28)}`);
    },
  },
  elsalvador: {
    name: 'El Salvador', ink: 'light', color: 'red', base: 'linear-gradient(180deg,#171a45,#4a2262 42%,#86294f 66%,#a13a2c 82%)',
    fill: () => { const r = rng(97); return el(620, range(28, () => dot(r() * W, r() * 620, 0.5 + r() * 0.9, '#ffe3ef', 0.25 + r() * 0.35))); },
    bottom: () => el(480, `<defs>${glow('l', '#c0461f', 0.75)}${g('v', [[0, '#5a1f38'], [1, '#2b1436']])}${g('m', [[0, '#1d3f6b'], [1, '#0c2145']])}</defs>
${ridge([[0, 236], [70, 206], [150, 226], [250, 196], [320, 222]], 480, '#5f2350')}<circle cx="196" cy="104" r="84" fill="url(#l)"/>${[[182, 70, 15], [202, 52, 19], [226, 34, 15], [208, 76, 13]].map(([x, y, R]) => dot(x, y, R, '#5b2d58', 0.8)).join('')}
<path d="M26 300C110 250 148 176 180 108Q196 114 212 108C240 170 278 246 350 296z" fill="url(#v)"/><path d="M180 108Q196 114 212 108L208 118 202 113 197 124 190 114 185 119z" fill="#c0522a"/>${line('M192 118C188 150 200 170 194 204M203 114C210 146 222 160 226 188', '#b0452a', 3)}
<rect y="288" width="320" height="192" fill="url(#m)"/>${range(6, i => line(`M${116 + i * 9} ${300 + i * 8}h${120 - i * 18}`, '#a13a2c', 3, ' opacity=".55"'))}
<path d="M-10 372C40 330 96 322 138 336 182 350 178 392 146 394 170 378 150 358 122 362 84 368 70 420 120 480H-10z" fill="#17567c"/><path d="M-10 372C40 330 96 322 138 336 182 350 178 392 146 394 170 378 150 352 118 354 70 358 30 384-10 420z" fill="#2a7394"/>${line('M-6 368C44 330 96 322 138 336 176 350 176 384 150 394', '#8fb4c6', 4)}${line('M20 400q24-20 54-24M10 432q24-26 50-34M44 452q4-22 20-38', '#4c8ca8', 2.4)}
${at(112, 330, 0.9, `<g transform="rotate(8)">${'<path d="M-34 14C-14 6 22 6 40 12 22 20-14 22-34 14z" fill="#b5863a"/>'}${line('M-8 10L-4-6 8-10M14 10L8-10', '#160d26', 7)}${line('M8-12L10-32', '#8f2f45', 9)}${line('M10-32L30-24M10-32L-10-24', '#160d26', 5)}${dot(13, -44, 7, '#160d26')}</g>`)}
<path d="M120 480C160 432 240 430 330 410V480z" fill="#0f3157"/>${line('M112 470C160 436 240 432 326 412', '#8fb4c6', 3.4)}${palm(296, 480, 1.05, '#130c26', '#130c26')}`),
  },
  honduras: {
    name: 'Honduras', ink: 'dark', color: 'red', base: 'linear-gradient(180deg,#bfe6f7,#e3f5f0 52%,#fdf3d3)',
    top: () => el(150, `${cloud(-28, 58, 1, '#fff', 0.8)}${cloud(238, 34, 1.1, '#fff', 0.8)}`),
    bottom: () => {
      const r = rng(21), row = (n, y, s, c) => range(n, i => pine((i + r() * 0.7) * (W / (n - 1)), y + r() * 14, s * (0.7 + r() * 0.6), c));
      const feathers = (n, a0, a1, l, w, c) => range(n, i => `<path d="M0 0C${w} ${-l * 0.4} ${w} ${-l * 0.8} 0 ${-l * (0.86 + 0.14 * Math.sin(i / (n - 1) * 3.14))}C${-w} ${-l * 0.8} ${-w} ${-l * 0.4} 0 0z" fill="${c}" transform="rotate(${n1(a0 + (a1 - a0) * i / (n - 1))})"/>`);
      const wing = side => `<g transform="scale(${side} 1) translate(8 -6)">${feathers(9, 22, 104, 118, 11, '#7fb2ea')}${feathers(8, 18, 100, 88, 11, '#ffd36b')}${feathers(7, 14, 100, 60, 13, '#f58a7a')}</g>`;
      return el(480, `${ridge([[0, 268], [80, 226], [170, 262], [250, 216], [320, 250]], 480, '#cbe6d2')}${ridge([[0, 316], [100, 284], [210, 322], [320, 280]], 480, '#b0d9bd')}
${at(172, 146, 1.02, `<g transform="rotate(24)">${wing(1)}${wing(-1)}${[[-7, '#7fb2ea', 118], [7, '#7fb2ea', 118], [-3, '#f58a7a', 150], [3, '#ee7a6b', 146]].map(([x, c, l]) => `<path d="M${x} 30C${x - 7} ${30 + l * 0.5} ${x - 3} ${20 + l} ${x} ${30 + l} ${x + 5} ${20 + l} ${x + 7} ${30 + l * 0.5} ${x} 30z" fill="${c}"/>`).join('')}<path d="M0-46C16-44 19-20 15 6 12 30 5 46 0 50-5 46-12 30-15 6-19-20-16-44 0-46z" fill="#f2806f"/>${dot(0, -46, 15, '#f2806f')}<path d="M-9-50q9-6 18 0l-3 9h-12z" fill="#fff4ea"/><path d="M-7-58q7-14 14 0l-4 9q-3 5-6 0z" fill="#fff"/><path d="M-4-52l4 8 4-8z" fill="#7a6a66"/>${dot(-8, -48, 1.8, '#33302f')}${dot(8, -48, 1.8, '#33302f')}</g>`)}
${row(12, 366, 66, '#93c8a6')}<rect y="350" width="320" height="130" fill="#93c8a6"/>${row(9, 440, 96, '#79b591')}<rect y="416" width="320" height="64" fill="#79b591"/>`);
    },
  },
  nicaragua: {
    name: 'Nicaragua', ink: 'dark', color: 'blue', base: 'linear-gradient(180deg,#a8d4f5,#d9ecf5 42%,#fdeccf 66%,#fccfa4 80%)',
    top: () => el(190, `${cloud(214, 66, 1.05, '#fff', 0.8)}${cloud(-34, 112, 0.9, '#fff', 0.75)}`),
    bottom: () => el(500, `<defs>${glow('s', '#fff8df')}${g('c', [[0, '#8fa8d0'], [1, '#a9cbc6']])}${g('d', [[0, '#7fb2ae'], [1, '#9dcfb4']])}${g('w', [[0, '#a3d2ee'], [1, '#5fa9dc']])}</defs>
<circle cx="246" cy="132" r="120" fill="url(#s)"/>${dot(246, 132, 32, '#fffaf0')}
<path d="M-60 312C28 272 74 178 98 110Q108 118 120 110C144 178 190 270 268 312z" fill="url(#c)"/><path d="M98 110Q108 118 120 110C124 122 130 136 136 150L124 138 116 154 106 136 96 156 90 142 82 152C88 138 94 122 98 110z" fill="#a79db3"/>${line('M84 190C70 230 48 262 26 286M108 176C108 220 102 256 96 292M134 188C146 224 168 258 196 288', '#8aa9bf', 3, ' opacity=".6"')}
<path d="M150 312C196 280 214 232 244 212 262 202 280 206 294 220 312 246 330 270 380 312z" fill="url(#d)"/>${line('M248 222C238 250 224 276 204 300M276 218C282 250 292 274 306 298', '#72a69f', 3, ' opacity=".6"')}${cloud(62, 72, 0.95, '#fff', 0.92)}${cloud(214, 196, 0.8, '#fff', 0.8)}
${ridge([[0, 304], [80, 298], [180, 306], [320, 298]], 330, '#86bf9c')}<rect y="314" width="320" height="186" fill="url(#w)"/>${range(7, i => line(`M${214 + (i % 2) * 12} ${326 + i * 11}h${64 - i * 6}`, '#fff3d6', 3.4, ' opacity=".8"'))}${[[20, 348, 60], [100, 372, 44], [30, 396, 50], [150, 420, 56], [250, 416, 50], [90, 446, 60]].map(([x, y, w]) => line(`M${x} ${y}q${w / 4}-6 ${w / 2} 0t${w / 2} 0`, '#d6eefa', 2.6)).join('')}
${at(112, 352, 0.95, '<path d="M-34 6H36C30 22 16 24 0 24S-28 20-34 6z" fill="#b0714f"/><path d="M-34 6H36l-2 5H-32z" fill="#fff4e2"/><path d="M2 2V-62C28-44 34-20 32 2z" fill="#fffaf2"/><path d="M-3 2V-50C-20-34-24-16-24 2z" fill="#7db4ea"/><path d="M0 6V-66" stroke="#8a5a42" stroke-width="3"/>')}
${leaf(2, 508, 0.8, 34, '#6fae86', '#93c79f')}${leaf(320, 512, 0.85, -36, '#6fae86', '#93c79f')}${leaf(282, 520, 0.7, -8, '#7ebb92', '#a3d2ac')}
${[[34, 462, 2, 8], [70, 482, 1.7, 40], [16, 432, 1.35, 60], [292, 468, 1.9, 20], [258, 488, 1.5, 50], [310, 434, 1.25, 0]].map(([x, y, s, a]) => at(x, y, s, range(5, i => `<path d="M0 0C-9-4-11-15-4-19 4-19 8-9 0 0z" fill="#fffdf6" stroke="#f3dfb0" stroke-width=".6" transform="rotate(${i * 72})"/>`) + dot(0, 0, 5, '#ffd766') + dot(0, 0, 2.4, '#f8b84a'), a)).join('')}`),
  },
  costarica: {
    name: 'Costa Rica', ink: 'light', color: 'green', base: 'linear-gradient(180deg,#0d4250,#0e4b45 50%,#0a352c)',
    top: () => el(260, `${leaf(326, 30, 0.95, 226, '#15593c', '#0d4430')}${leaf(262, -30, 0.7, 176, '#114c37', '#0b3b2b')}${line('M296 60C286 110 300 150 288 214M314 90C308 140 318 180 308 240', '#15593c', 3)}
${at(66, 118, 0.95, '<path d="M0 0C-8-30-40-42-50-26-56-10-30 6 0 2-22 8-34 26-22 34-10 38 0 20 0 4 0 20 10 38 22 34 34 26 22 8 0 2 30 6 56-10 50-26 40-42 8-30 0 0z" fill="#1d5f9e"/><path d="M-6-4C-18-22-34-30-42-22-46-12-26-2-6-4zM6-4C18-22 34-30 42-22 46-12 26-2 6-4z" fill="#2f7fbe"/><path d="M0-10V14M0-10l-6-12M0-10l6-12" stroke="#0a1c26" stroke-width="3" stroke-linecap="round"/>', -18)}`),
    bottom: () => el(500, `<defs>${g('v', [[0, '#1c5a62'], [1, '#125044']])}${g('f', [[0, '#6d989d'], [1, '#437a84']])}</defs>
<path d="M-40 290C60 250 112 150 142 84Q156 92 170 84C200 150 246 246 360 290V500H-40z" fill="url(#v)"/>${line('M150 96C140 140 116 184 88 224M164 96C172 144 196 190 226 226', '#2a6f70', 3, ' opacity=".6"')}${[[150, 66, 14], [166, 50, 18], [190, 38, 13]].map(([x, y, R]) => dot(x, y, R, '#2f6a74', 0.8)).join('')}${at(28, 148, 1, cloud(0, 0, 1, '#3d7a80', 0.55))}${cloud(196, 176, 1.1, '#3d7a80', 0.5)}
${ridge([[0, 262], [70, 236], [150, 270], [240, 232], [320, 256]], 500, '#0f4a3a')}<path d="M144 276Q162 264 182 276C186 310 186 350 192 408H148C146 350 152 310 144 276z" fill="url(#f)"/>${line('M158 280C162 316 156 350 161 400M170 280C174 316 170 350 178 400', '#8fb5b8', 2.4, ' opacity=".7"')}<ellipse cx="172" cy="412" rx="70" ry="15" fill="#2f6670"/>${dot(150, 404, 9, '#6d989d', 0.7)}${dot(169, 408, 11, '#6d989d', 0.7)}${dot(190, 404, 9, '#6d989d', 0.7)}
<path d="M0 330C60 306 100 330 128 440L120 500H0zM320 316C262 304 222 340 212 440L224 500H320z" fill="#0c3d30"/>${frond(330, 420, 1.2, -30, '#11573c')}${frond(-8, 380, 1.1, 30, '#11523a')}${leaf(296, 500, 1.15, -26, '#186444', '#0f4a35')}${leaf(150, 520, 1, 14, '#135539', '#0c402d')}
<path d="M-20 470C30 408 120 398 190 440 130 486 50 500-20 500z" fill="#1c6c46"/>${line('M-10 480C50 440 110 430 186 440', '#114f36', 3)}
${at(96, 408, 1.05, `${line('M-26 12C-46 4-50 22-40 30M26 12C46 4 50 22 40 30', '#2f7d3c', 10)}<path d="M-34 10C-36-18-18-34 0-34S36-18 34 10C30 28-30 28-34 10z" fill="#3a8a40"/><path d="M-22 14C-12 24 12 24 22 14 18 30-18 30-22 14z" fill="#8c9a62"/>${line('M-34 4q4 12 8 14M34 4q-4 12-8 14', '#2b5f9e', 4)}${dot(-22, -26, 12, '#3a8a40')}${dot(22, -26, 12, '#3a8a40')}${dot(-23, -27, 9, '#a62c22')}${dot(23, -27, 9, '#a62c22')}<ellipse cx="-23" cy="-27" rx="2.200" ry="7" fill="#12100f"/><ellipse cx="23" cy="-27" rx="2.200" ry="7" fill="#12100f"/>${line('M-16-4q16 10 32 0', '#1f5f2c', 2.6)}${[-40, 40, -16, 16].map(x => line(`M${x} ${Math.abs(x) > 20 ? 30 : 26}l-7 6M${x} ${Math.abs(x) > 20 ? 30 : 26}v9M${x} ${Math.abs(x) > 20 ? 30 : 26}l7 6`, '#b5622a', 4.2)).join('')}`)}`),
  },
  panama: {
    name: 'Panama', ink: 'dark', color: 'blue', base: 'linear-gradient(180deg,#c5e5f5,#e8f1ec 50%,#fbe2cc 80%)',
    top: () => el(180, `${cloud(218, 52, 1.1, '#fff', 0.8)}${cloud(-36, 96, 1, '#fff', 0.75)}${line('M96 120q10-10 18 0q8-10 18 0M132 92q7-7 13 0q6-7 13 0', '#8ba6b8', 2.6)}`),
    bottom: () => {
      const r = rng(59), tower = (x, w, h, c, win) => box(x, 270 - h, w, h + 40, c, 3) + range(Math.floor(h / 13), i => box(x + 5, 280 - h + i * 13, w - 10, 3, win));
      const boxes = range(4, k => range(8, i => box(76 + i * 21, 330 - k * 18, 20, 17, ['#f2917f', '#8cb8e6', '#ffd27f', '#93cdb0', '#d8b2dc'][Math.floor(r() * 5)], 1.5) + line(`M${82 + i * 21} ${334 - k * 18}v9M${86 + i * 21} ${334 - k * 18}v9M${90 + i * 21} ${334 - k * 18}v9`, '#ffffff', 1, ' opacity=".6"')));
      return el(500, `${tower(-6, 30, 96, '#c6d8e6', '#dbe7f0')}${tower(28, 24, 150, '#b9cfe0', '#d3e2ed')}${tower(56, 30, 116, '#cbdce8', '#dfeaf2')}${tower(218, 26, 128, '#c6d8e6', '#dbe7f0')}${tower(248, 32, 176, '#b9cfe0', '#d3e2ed')}${tower(284, 40, 108, '#cbdce8', '#dfeaf2')}
<path d="M112 310V92L128 74V310z" fill="#a9cfc6"/>${range(12, i => `<path d="M${110 - (i % 2) * 3} ${96 + i * 18}L${134 + (i % 2) * 3} ${86 + i * 18}V${98 + i * 18}L${110 - (i % 2) * 3} ${108 + i * 18}z" fill="${i % 2 ? '#8fc1b6' : '#b9dbd2'}"/>`)}${tower(150, 26, 190, '#c0d4e3', '#d8e5ee')}<path d="M150 80L163 54 176 80z" fill="#c0d4e3"/>${line('M163 54V34', '#c0d4e3', 3)}${tower(182, 30, 140, '#cddde9', '#e0ebf2')}
${ridge([[0, 268], [90, 252], [220, 270], [320, 250]], 330, '#a8d0ad')}<path d="M0 300H320V500H0z" fill="#8cc6e2"/>
${boxes}${box(140, 226, 44, 34, '#fffaf2', 3)}${box(146, 234, 32, 7, '#8fb0c4', 2)}${box(120, 252, 84, 8, '#fffaf2', 2)}<path d="M62 346H262L248 440C232 458 92 458 76 440z" fill="#d9796a"/><path d="M62 346H262L259 366H65z" fill="#fff4e6"/><path d="M80 420H244L241 442C226 458 98 458 83 442z" fill="#a9584f"/>${line('M162 366V452', '#b9655a', 3)}${dot(104, 386, 5, '#fff4e6')}${dot(220, 386, 5, '#fff4e6')}
<path d="M0 392H42L56 500H0zM320 392H282L268 500H320z" fill="#d5d0c4"/><path d="M0 392H42L44 406H0zM320 392H282L280 406H320z" fill="#ece8de"/>${line('M10 424H40M8 450H42M6 476H44M310 424H284M312 450H282M314 476H280', '#b9b4a6', 2)}${line('M42 398L70 372M282 398L254 372', '#8a93a0', 2.4)}${box(8, 366, 24, 26, '#f7f3ea', 2)}<path d="M4 366L20 354 36 366z" fill="#e79a80"/>${box(16, 374, 8, 9, '#8fb0c4', 1)}
${[[70, 470, 60], [150, 482, 70], [120, 462, 40], [214, 468, 44]].map(([x, y, w]) => line(`M${x} ${y}q${w / 4}-6 ${w / 2} 0t${w / 2} 0`, '#dff2fa', 3)).join('')}`);
    },
  },
};

const section = (set, all) => Object.fromEntries(Object.entries(all).map(([k, a]) => [k, { ...a, scene: true, set }]));
export const SCENES = { ...section('Tech', TECH), ...section('Sports', SPORT), ...section('Central America', PLACE) };
