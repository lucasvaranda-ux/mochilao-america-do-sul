// Servidor local que imita a Vercel para testar o Aprendiz (e os outros apps) no navegador, sem rede:
// cleanUrls, os cabeçalhos, os redirecionamentos e as reescritas do vercel.json (com as condições de host e de
// cabeçalho) e o middleware.js de verdade, só na raiz, como na Vercel.
//
// Endereços: http://aprendiz.localhost:<porta>/ é o endereço do app (aprendiz.madeinbr.app); http://localhost:<porta>/
// é o mochilão (mochilao.madeinbr.app), onde o app abre em /aprendiz. O navegador manda *.localhost para 127.0.0.1
// e trata esses endereços como seguros (o service worker funciona). Para as regras do vercel.json, que pedem o host
// de verdade, "aprendiz.localhost" vale como "aprendiz.madeinbr.app" (o mesmo para egito, estudos, inv, whatch).
//
// Uso: node scripts/aprendiz-srv.mjs [porta]   (sem porta, 8790; "--log" mostra cada pedido)
//      ou, de um teste: const s = await inicia({ porta: 0 }); ... s.porta ... await s.fecha();
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.ics': 'text/calendar; charset=utf-8',
  '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.xml': 'application/xml', '.md': 'text/markdown; charset=utf-8'
};
/** o host que as regras do vercel.json enxergam */
export function hostVercel(host) {
  const h = String(host || '').toLowerCase().replace(/:\d+$/, '');
  const m = /^([a-z0-9-]+)\.localhost$/.exec(h);
  if (m) return m[1] + '.madeinbr.app';
  if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1') return 'mochilao.madeinbr.app';
  return h;
}

// ---------- os padrões de caminho do vercel.json (path-to-regexp) ----------
function fechaGrupo(s, i) {
  let n = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue; }
    if (s[j] === '(') n++;
    else if (s[j] === ')') { n--; if (n === 0) return j; }
  }
  throw new Error('parêntese sem par em ' + s);
}
const ESC = c => c.replace(/[.+*?^${}()|[\]\\/]/g, '\\$&');
/** "/:slug([a-z]+)", "/aprendiz/(.*).(json|js)", "/(index|peru)(\\.html)?" → { re, nomes } */
export function padrao(src) {
  let out = '', nomes = [], i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === ':') {
      const m = /^:([A-Za-z_][A-Za-z0-9_]*)/.exec(src.slice(i));
      i += m[0].length; nomes.push(m[1]);
      if (src[i] === '(') { const f = fechaGrupo(src, i); out += '(' + src.slice(i + 1, f) + ')'; i = f + 1; }
      else if (src[i] === '*') { out += '(.*)'; i++; }
      else if (src[i] === '+') { out += '(.+)'; i++; }
      else out += '([^/]+?)';
      if (src[i] === '?') { out += '?'; i++; }
    } else if (c === '(') {
      const f = fechaGrupo(src, i);
      out += '(' + src.slice(i + 1, f) + ')'; nomes.push(String(nomes.length)); i = f + 1;
      if (src[i] && '?*+'.includes(src[i])) { out += src[i]; i++; }
    } else { out += ESC(c); i++; }
  }
  return { re: new RegExp('^' + out + '/?$', 'i'), nomes };
}
function casa(src, caminho) {
  const p = padrao(src), m = p.re.exec(caminho);
  if (!m) return null;
  const params = {};
  p.nomes.forEach((n, k) => { params[n] = m[k + 1] || ''; });
  return { params, grupos: m.slice(1) };
}
function condicoes(regra, req) {
  const ok = c => {
    if (c.type === 'host') return new RegExp('^(?:' + c.value + ')$', 'i').test(req.hostV);
    if (c.type === 'header') { const v = req.headers[String(c.key).toLowerCase()]; return v != null && (c.value == null || new RegExp('^(?:' + c.value + ')$').test(v)); }
    if (c.type === 'query') { const v = req.url.searchParams.get(c.key); return v != null && (c.value == null || new RegExp('^(?:' + c.value + ')$').test(v)); }
    return false;
  };
  return (regra.has || []).every(ok) && !(regra.missing || []).some(ok);
}
function destino(d, r) {
  return d.replace(/\$(\d+)/g, (_, n) => r.grupos[+n - 1] || '').replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, (_, n) => r.params[n] != null ? r.params[n] : ':' + n);
}

// ---------- os arquivos ----------
async function arquivo(caminho) {
  const p = path.join(RAIZ, decodeURIComponent(caminho));
  if (!p.startsWith(RAIZ + path.sep) && p !== RAIZ) return null;
  if (path.relative(RAIZ, p).split(path.sep).some(x => x.startsWith('.') && x !== '.well-known')) return null;
  try { const s = await stat(p); return s.isFile() ? p : null; } catch { return null; }
}
/** com cleanUrls: /x → x.html, /dir → dir/index.html, / → index.html */
async function resolve(caminho) {
  if (caminho.endsWith('/')) return arquivo(caminho + 'index.html');
  return (await arquivo(caminho)) || (await arquivo(caminho + '.html')) || (await arquivo(caminho + '/index.html'));
}

let VERCEL = null, MW = null;
function config() {
  if (!VERCEL) VERCEL = JSON.parse(readFileSync(path.join(RAIZ, 'vercel.json'), 'utf8'));
  return VERCEL;
}
async function middleware() {
  if (MW) return MW;
  const avisos = process.listeners('warning');
  process.removeAllListeners('warning');   // middleware.js é ESM num package.json sem "type": o Node avisa e segue
  try { MW = await import(pathToFileURL(path.join(RAIZ, 'middleware.js')).href); }
  finally { setTimeout(() => avisos.forEach(f => process.on('warning', f)), 50); }
  return MW;
}

/** um pedido: { metodo, url (URL com o host de verdade), headers (minúsculas) } → { status, headers, corpo } */
export async function atende(pedido) {
  const V = config();
  const req = { ...pedido, hostV: hostVercel(pedido.url.host) };
  let caminho = decodeURIComponent(pedido.url.pathname);
  const cab = {};
  const poeCabecalhos = (c) => {
    for (const regra of V.headers || []) {
      if (!casa(regra.source, c) || !condicoes(regra, req)) continue;
      for (const { key, value } of regra.headers) cab[key.toLowerCase()] = value;
    }
  };
  // cleanUrls: /x.html e /x/index.html voltam para /x (308), como na Vercel
  if (V.cleanUrls && /\.html$/.test(caminho) && !caminho.startsWith('/api/')) {
    const limpo = caminho.replace(/(\/index)?\.html$/, '') || '/';
    if (await arquivo(caminho)) return { status: 308, headers: { location: limpo + pedido.url.search }, corpo: '' };
  }
  poeCabecalhos(caminho);
  for (const regra of V.redirects || []) {
    const r = casa(regra.source, caminho);
    if (!r || !condicoes(regra, req)) continue;
    return { status: regra.permanent ? 308 : 307, headers: { ...cab, location: destino(regra.destination, r) }, corpo: '' };
  }
  // o middleware só roda na raiz (config.matcher = ['/'])
  const M = await middleware();
  if ((M.config?.matcher || []).includes(caminho)) {
    const fora = globalThis.fetch;
    const local = new Set(['localhost', '127.0.0.1']);
    globalThis.fetch = async (u, init = {}) => {
      const x = new URL(String(u));
      if (!(local.has(x.hostname) || x.hostname.endsWith('.localhost'))) return fora(u, init);
      const hs = {}; new Headers(init.headers || {}).forEach((v, k) => { hs[k] = v; });
      const r = await atende({ metodo: 'GET', url: x, headers: hs });
      return new Response(r.status === 204 || r.status === 304 || [301, 302, 307, 308].includes(r.status) ? null : r.corpo, { status: r.status, headers: r.headers });
    };
    let resp;
    try { resp = await M.default(new Request(pedido.url.href, { headers: pedido.headers })); }
    finally { globalThis.fetch = fora; }
    const rw = resp.headers.get('x-middleware-rewrite');
    if (rw) caminho = new URL(rw).pathname;
    else if (!resp.headers.get('x-middleware-next')) {
      const hs = { ...cab };
      resp.headers.forEach((v, k) => { hs[k] = v; });
      return { status: resp.status, headers: hs, corpo: Buffer.from(await resp.arrayBuffer()) };
    }
  }
  // reescritas: a primeira que casa e leva a um arquivo
  let arq = null;
  for (const regra of V.rewrites || []) {
    const r = casa(regra.source, caminho);
    if (!r || !condicoes(regra, req)) continue;
    const d = destino(regra.destination, r);
    if (/^https?:/.test(d)) continue;
    arq = await resolve(d);
    if (arq) break;
  }
  if (!arq) arq = await resolve(caminho);
  if (!arq) return { status: 404, headers: { ...cab, 'content-type': 'text/plain; charset=utf-8' }, corpo: 'não achado: ' + caminho };
  const ext = path.extname(arq).toLowerCase();
  const hs = { 'content-type': TIPOS[ext] || 'application/octet-stream', ...cab };
  return { status: 200, headers: hs, corpo: pedido.metodo === 'HEAD' ? '' : await readFile(arq) };
}

/** sobe o servidor. { porta (0 = qualquer livre), log } → { porta, fecha() } */
export function inicia({ porta = 0, log = false } = {}) {
  const srv = http.createServer(async (rq, rs) => {
    try {
      const host = rq.headers.host || 'localhost';
      const url = new URL(rq.url, 'http://' + host);
      const r = await atende({ metodo: rq.method, url, headers: Object.fromEntries(Object.entries(rq.headers).map(([k, v]) => [k.toLowerCase(), Array.isArray(v) ? v.join(', ') : v])) });
      if (log) console.log(r.status + ' ' + host + rq.url);
      rs.writeHead(r.status, { 'cache-control': 'no-store', ...r.headers });
      rs.end(rq.method === 'HEAD' ? undefined : r.corpo);
    } catch (e) {
      if (log) console.log('500 ' + rq.url + ': ' + e.message);
      rs.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      rs.end('erro: ' + e.message);
    }
  });
  return new Promise((ok) => srv.listen(porta, () => ok({ porta: srv.address().port, servidor: srv, fecha: () => new Promise(f => { srv.closeAllConnections?.(); srv.close(() => f()); }) })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const porta = +(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 8790);
  const s = await inicia({ porta, log: process.argv.includes('--log') });
  console.log('Aprendiz: http://aprendiz.localhost:' + s.porta + '/   (e http://localhost:' + s.porta + '/aprendiz)');
}
