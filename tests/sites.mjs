import http from 'node:http';
// Made-up sites for the tests.
export const S = {
  'fieldnotes.test': ['#2f6bff', 'F', { '/launch': 'Launch plan', '/roadmap': 'Spring roadmap', '/interviews': 'Customer interviews' }],
  'palette.test': ['#e0569b', 'P', { '/home': 'Homepage design', '/icons': 'Icon set' }],
  'ledger.test': ['#12a594', 'L', { '/invoices': 'March invoices', '/budget': 'Trip budget' }],
  'readlater.test': ['#ff6f52', 'R', { '/calm': 'How small teams stay calm', '/type': 'A short guide to type scales', '/tabs': 'Why we keep so many tabs' }],
  'trailmap.test': ['#2f9e44', 'T', { '/volcano': 'Volcano day hikes', '/lake': 'Lake towns by boat' }],
  'staywell.test': ['#8250df', 'S', { '/cabin': 'Cabin by the lake', '/hostel': 'Old town guesthouse' }],
  'kitchen.test': ['#f5bd1f', 'K', { '/pupusas': 'Weekend pupusas', '/bread': 'No-knead bread' }],
};
const ES = { 'Launch plan': 'Plan de lanzamiento', 'Spring roadmap': 'Plan de primavera', 'Customer interviews': 'Entrevistas a clientes', 'Homepage design': 'Diseño de la portada', 'Icon set': 'Juego de íconos', 'March invoices': 'Facturas de marzo', 'Trip budget': 'Presupuesto del viaje', 'How small teams stay calm': 'Equipos pequeños y con calma', 'A short guide to type scales': 'Guía breve de tipografía', 'Why we keep so many tabs': 'Por qué abrimos tantas pestañas', 'Volcano day hikes': 'Caminatas al volcán', 'Lake towns by boat': 'Pueblos del lago en lancha', 'Cabin by the lake': 'Cabaña junto al lago', 'Old town guesthouse': 'Posada en el centro', 'Weekend pupusas': 'Pupusas de domingo', 'No-knead bread': 'Pan sin amasar', Page: 'Página' };
export const tr = t => (process.env.L === 'es' && { ...ES, Studio: 'Estudio', Launch: 'Lanzamiento', Research: 'Investigación', Money: 'Dinero', Trip: 'Viaje', Places: 'Lugares', 'Where to stay': 'Dónde dormir', Home: 'Casa', Recipes: 'Recetas', trip: 'viaje', 'Edit name and background': 'Editar nombre y fondo' }[t]) || t;
export const page = (host, path) => {
  const [c, l, p] = S[host] || ['#6b7280', '?', {}], t = tr(p[path] || 'Page');
  return `<!doctype html><title>${t}</title><link rel="icon" href="/i.svg"><body style="margin:0;font:18px/1.6 Inter,system-ui;color:#17181c;background:#fff">
<div style="height:64px;display:flex;align-items:center;gap:12px;padding:0 48px;border-bottom:1px solid #e6e8ee;font-weight:600"><i style="width:28px;height:28px;border-radius:8px;background:${c};color:#fff;display:grid;place-items:center;font-style:normal;font-size:15px">${l}</i>${host.split('.')[0][0].toUpperCase() + host.split('.')[0].slice(1)}</div>
<main style="max-width:640px;padding:56px 48px"><h1 style="font-size:44px;line-height:1.1;margin:0 0 20px">${t}</h1>${[92, 100, 96, 64, 0, 100, 88, 97, 40].map(w => `<div style="height:12px;margin:0 0 14px;border-radius:6px;background:${w ? '#e9ebf1' : 'none'};width:${w}%"></div>`).join('')}
<div style="height:220px;border-radius:18px;background:${c};opacity:.16;margin-top:28px"></div></main>`;
};
const serve = (q, r) => {
  const host = q.headers.host.split(':')[0], [c, l] = S[host] || ['#6b7280', '?'];
  if (q.url === '/i.svg') { r.setHeader('content-type', 'image/svg+xml'); r.end(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="${c}"/><text x="16" y="22.500" text-anchor="middle" font-family="Inter,Arial" font-weight="700" font-size="18" fill="#fff">${l}</text></svg>`); return; }
  r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(page(host, q.url));
};
http.createServer(serve).listen(+(process.env.P||8099));
