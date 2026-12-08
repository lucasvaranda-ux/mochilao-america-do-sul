// Teste de navegador do Aprendiz (Playwright), com o servidor local que imita a Vercel (scripts/aprendiz-srv.mjs):
// o app em http://aprendiz.localhost:<porta>/ (o endereço próprio, com o middleware de verdade) e em
// http://localhost:<porta>/aprendiz (o mochilão). A rede fica interceptada: nenhum pedido sai para terceiros (as letras
// do Google respondem vazio; qualquer outro host é recusado e conta como falha).
//
// Cobre: os 8 modos em 390, 1280, 1440 e 1920 px, claro e escuro (sem erro, sem pedido a terceiros, sem rolagem
// lateral; no computador, painéis lado a lado na largura inteira); a Trilha com as três voltas (segmentado, "Hoje",
// lista das 34 com o ano, lentes e casos da volta 3, o laço da U34 à U1, a régua acesa); uma unidade da volta 3 inteira
// (aposta, sessões, jogo "jl" no Caderno › As lentes, cartões com relógio falso pelos sete degraus e a aposta no dia 21);
// a U34 (a aposta da U1 na porta, a tabela caso × lente, também a 1.280 e 1.440 px com a Trilha ao lado, as sete
// respostas, "E você?" e a volta à U1); os fios da última sessão recolhidos e os dois lados da U28; os brinquedos
// Troque a lente e Advogado do outro lado (o outro lado só depois da resposta); Lição de casa, Caderno e busca com a
// volta 3; as 8 cenas novas no banco de prova (exemplo e args de verdade, 390 e 1440, claro e escuro, com e sem
// movimento reduzido); sem internet nos dois endereços (service worker v3, as 34 unidades, as lentes e as fotos
// guardadas); exportar, apagar e importar o Caderno com as respostas do jl; e todas as sessões das três voltas abrindo.
//
// Uso: node scripts/aprendiz.pw.mjs [--sem-capturas] [--so=modos,trilha,unidade,u34,brincar,outros,banco,offline,caderno,sessoes]
// Capturas (PNG reduzidos, até 30) em docs/aprendiz/capturas/v3/. Sai com código 1 se algo falhar.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, readdirSync, unlinkSync, renameSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { inicia } from './aprendiz-srv.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const le = p => JSON.parse(readFileSync(path.join(RAIZ, p), 'utf8'));
const ARGS = process.argv.slice(2);
const SO = (ARGS.find(a => a.startsWith('--so=')) || '').slice(5).split(',').filter(Boolean);
const faz = s => !SO.length || SO.includes(s);
const CAPTURAS = !ARGS.includes('--sem-capturas');
const VERBOSO = !ARGS.includes('--quieto');
const CAP = path.join(RAIZ, 'docs/aprendiz/capturas/v3');
const TMP = path.join(os.tmpdir(), 'aprendiz-pw-' + process.pid);
mkdirSync(TMP, { recursive: true });

const ATLAS = le('aprendiz/dados/atlas.json');
const LENTES = le('aprendiz/dados/lentes.json');
const MIDIAS = le('aprendiz/dados/midias.json');
const UNIDADES = ATLAS.unidades.filter(u => !u.exemplo);
const V3 = UNIDADES.filter(u => u.volta === 3);
const porId = Object.fromEntries(UNIDADES.map(u => [u.id, u]));
const LETRAS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
const MODOS = { trilha: '#/trilha', atlas: '#/atlas', brincar: '#/brincar', casa: '#/casa', revisar: '#/revisar', caderno: '#/caderno', sobre: '#/sobre', unidade: '#/u/u28-marx/s1' };

let oks = 0, falhas = 0;
const lista = [];
function ok(c, m) { if (c) { oks++; if (VERBOSO) console.log('ok     ' + m); } else { falhas++; lista.push(m); console.log('FALHA  ' + m); } return !!c; }
function secao(t) { console.log('\n== ' + t); }
const dorme = ms => new Promise(r => setTimeout(r, ms));

// ---------- estado do aparelho ----------
const EM = '2026-12-01T10:00:00';
function estado({ voltas = [], unidades = {}, ui = {} } = {}) {
  const feitas = {};
  for (const u of UNIDADES) if (voltas.includes(u.volta)) feitas[u.id] = { sessoes: u.sessoes.map(s => s.id), em: '2026-12-01', fim: true };
  for (const [id, ss] of Object.entries(unidades)) feitas[id] = { sessoes: ss === 'todas' ? porId[id].sessoes.map(s => s.id) : ss, em: '2026-12-01' };
  return JSON.stringify({ v: 1, inicio: '2026-11-01', ui, feitas, cartoes: {}, casa: {}, ultimo: null, sessoes: [] });
}
function notas({ apostas = {}, respostas = {} } = {}) {
  const r = o => Object.fromEntries(Object.entries(o).map(([k, t]) => [k, { texto: t, em: EM }]));
  return JSON.stringify({ v: 1, notas: [], apostas: r(apostas), respostas: r(respostas), fios_meus: [], escolhas: {} });
}

// ---------- capturas ----------
let nCap = 0;
// a rodada inteira refaz as capturas (as antigas saem); com --so, só as das seções pedidas são trocadas
if (CAPTURAS) { mkdirSync(CAP, { recursive: true }); if (!SO.length) for (const f of readdirSync(CAP)) if (f.endsWith('.png')) unlinkSync(path.join(CAP, f)); }
const temConvert = spawnSync('convert', ['-version']).status === 0;
async function captura(p, nome, opcoes = {}) {
  if (!CAPTURAS || nCap >= 30) return;
  nCap++;
  const bruto = path.join(TMP, nome + '.png'), fim = path.join(CAP, nome + '.png');
  await p.screenshot({ path: bruto, ...opcoes });
  // reduzida: no máximo 1280 px de largura, 256 cores, sem metadados (sem o ImageMagick, vai como saiu)
  if (temConvert && spawnSync('convert', [bruto, '-resize', '1280x>', '-strip', '-colors', '256', '-define', 'png:compression-level=9', fim]).status === 0) return;
  renameSync(bruto, fim);
}

// ---------- navegador ----------
const nav = await chromium.launch();
const srv = await inicia({ porta: 0 });
const APP = 'http://aprendiz.localhost:' + srv.porta, MOCH = 'http://localhost:' + srv.porta;
const local = u => u.hostname === 'localhost' || u.hostname.endsWith('.localhost') || u.hostname === '127.0.0.1';

async function abre(rota, o = {}) {
  const largura = o.largura || 1440;
  const ctx = await nav.newContext({
    viewport: { width: largura, height: o.altura || (largura < 600 ? 844 : 900) }, deviceScaleFactor: 1,
    colorScheme: o.tema === 'escuro' ? 'dark' : 'light', reducedMotion: o.reduz ? 'reduce' : 'no-preference',
    hasTouch: largura < 600, serviceWorkers: o.sw ? 'allow' : 'block', acceptDownloads: true
  });
  const erros = [], fora = [];
  ctx.on('request', r => { try { const u = new URL(r.url()); if (/^https?:$/.test(u.protocol) && !local(u) && !LETRAS.has(u.hostname)) fora.push(u.hostname); } catch { /* nada */ } });
  const trata = r => {
    const u = new URL(r.request().url());
    if (u.hostname === 'fonts.googleapis.com') return r.fulfill({ status: 200, contentType: 'text/css', body: '' });
    return r.abort();
  };
  if (o.sw) await ctx.route(u => !local(new URL(u)), trata);
  else await ctx.route('**/*', r => local(new URL(r.request().url())) ? r.continue() : trata(r));
  if (o.estado || o.notas) {
    await ctx.addInitScript(([e, n]) => {
      try { if (!sessionStorage.getItem('pw-estado')) { if (e) localStorage.setItem('aprendiz_v1', e); if (n) localStorage.setItem('aprendiz_notas_v1', n); sessionStorage.setItem('pw-estado', '1'); } } catch (x) { /* nada */ }
    }, [o.estado || null, o.notas || null]);
  }
  const p = await ctx.newPage();
  if (o.hora) await p.clock.setFixedTime(o.hora);
  p.on('pageerror', e => erros.push('erro: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !(o.semRede && /Failed to load resource|ERR_INTERNET_DISCONNECTED|ERR_FAILED|fonts/.test(m.text()))) erros.push('console: ' + m.text()); });
  if (rota != null) await p.goto((o.base || APP) + (o.caminho || '/') + rota);
  return { ctx, p, erros, fora, fecha: () => ctx.close() };
}
/** espera o app e o modo: o atlas chegou (html.ja-dados) e a tela do modo tem conteúdo */
async function pronto(p, modo) {
  try {
    await p.waitForFunction(() => document.documentElement.classList.contains('ja-dados'), null, { timeout: 20000 });
    if (modo === 'unidade') await p.waitForSelector('.un-s-cab h2', { timeout: 20000 });
    else if (modo) await p.waitForFunction(m => { const s = document.getElementById('modo-' + m); return s && !s.hidden && s.textContent.trim().length > 80; }, modo, { timeout: 20000 });
    await p.waitForTimeout(450);
    return true;
  } catch (e) { return false; }
}
async function lateral(p) {
  return p.evaluate(() => {
    const d = document.documentElement, pn = document.getElementById('painel');
    return Math.max(d.scrollWidth - d.clientWidth, pn && pn.offsetParent ? pn.scrollWidth - pn.clientWidth : 0);
  });
}
const vaiA = (p, rota) => p.evaluate(r => { location.hash = r; }, rota);
const texto = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent : ''; }, sel);
const conta = (p, sel) => p.evaluate(s => document.querySelectorAll(s).length, sel);
const guarda = (p, fn, ...a) => p.evaluate(([f, x]) => APRENDIZ.guarda[f](...x), [fn, a]);
async function esperaTexto(p, sel, re, ms = 8000) {
  try { await p.waitForFunction(([s, r]) => { const e = document.querySelector(s); return !!e && new RegExp(r).test(e.textContent); }, [sel, re.source || re], { timeout: ms }); return true; } catch { return false; }
}
/** pedido HTTP direto ao servidor local, com o host do endereço (o Node não resolve *.localhost; o navegador sim) */
function pede(url) {
  const u = new URL(url);
  return new Promise((ok2, erro) => {
    const rq = http.request({ host: '127.0.0.1', port: u.port, path: u.pathname + u.search, headers: { host: u.host } }, rs => {
      const partes = [];
      rs.on('data', c => partes.push(c));
      rs.on('end', () => ok2({ status: rs.statusCode, headers: { get: k => rs.headers[k.toLowerCase()] || null }, text: async () => Buffer.concat(partes).toString('utf8') }));
    });
    rq.on('error', erro);
    rq.end();
  });
}
async function seguro(nome, fn) {
  try { await fn(); } catch (e) { ok(false, nome + ': parou com erro: ' + (e && e.message ? e.message.split('\n')[0] : e)); }
}

// =====================================================================================================================
if (faz('modos')) await seguro('modos', async () => {
  secao('A. Hospedagem e os 8 modos em 390, 1280, 1440 e 1920 px, claro e escuro');
  // a casca no endereço do app sai do middleware de verdade, com o manifesto da raiz e a CSP no cabeçalho
  const r = await pede(APP + '/');
  const html = await r.text();
  const meta = (/http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html) || [])[1];
  ok(r.status === 200 && /<title>Aprendiz<\/title>/.test(html) && /manifest-app\.webmanifest/.test(html), 'aprendiz.localhost/: o middleware serve a casca com o título e o manifesto do app');
  ok(meta && r.headers.get('content-security-policy') === meta + "; frame-ancestors 'none'" && r.headers.get('x-robots-tag') === 'noindex', 'a CSP do cabeçalho é a do <meta> mais frame-ancestors, e noindex');
  const sw = await pede(APP + '/aprendiz/sw.js');
  ok(sw.headers.get('service-worker-allowed') === '/' && /var VERSAO = 'v3'/.test(await sw.text()), 'sw.js na versão v3, com Service-Worker-Allowed: /');
  const red = await pede(APP + '/peru');
  ok([307, 308].includes(red.status) && red.headers.get('location') === '/', 'no endereço do app, /peru volta para /');
  const m = await pede(MOCH + '/aprendiz');
  ok(m.status === 200 && m.headers.get('x-robots-tag') === 'noindex', 'mochilao/aprendiz abre, com noindex');
  for (const nome of ['lentes.json', 'u/u34-boyer.json']) ok((await pede(APP + '/aprendiz/dados/' + nome)).status === 200, 'dados/' + nome + ' publicado');

  const GRADE = { trilha: '.tr-grade', atlas: '.at-grade', brincar: '.br-jogos', casa: '.casa-grade', revisar: '.rv-grade', caderno: '.cd-grade', sobre: '.sb-grade' };
  for (const largura of [390, 1280, 1440, 1920]) for (const tema of ['claro', 'escuro']) {
    const ruins = [];
    for (const [modo, rota] of Object.entries(MODOS)) {
      const A = await abre(rota, { largura, tema });
      const pr = await pronto(A.p, modo);
      const lat = await lateral(A.p);
      const fundo = await A.p.evaluate(() => { const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; });
      let lado = { colunas: 2, frac: 1 };
      // no computador: a grade do modo tem duas colunas ou mais e ocupa 90% da largura (a unidade: a lista e o painel lado a lado)
      if (largura >= 1280) lado = await A.p.evaluate(([m, sel]) => {
        if (m === 'unidade') {
          const rs = [document.getElementById('conteudo'), document.getElementById('painel')].filter(Boolean).map(e => e.getBoundingClientRect()).filter(x => x.width > 40);
          return rs.length ? { colunas: new Set(rs.map(x => Math.round(x.left / 8))).size, frac: (Math.max(...rs.map(x => x.right)) - Math.min(...rs.map(x => x.left))) / innerWidth } : { colunas: 0, frac: 0 };
        }
        const g = document.querySelector('#modo-' + m + ' ' + sel);
        if (!g) return { colunas: 0, frac: 0 };
        return { colunas: getComputedStyle(g).gridTemplateColumns.split(' ').filter(Boolean).length, frac: g.getBoundingClientRect().width / innerWidth };
      }, [modo, GRADE[modo]]);
      const prob = [];
      if (!pr) prob.push('não abriu');
      if (A.erros.length) prob.push(A.erros.slice(0, 2).join(' | '));
      if (A.fora.length) prob.push('pedidos a terceiros: ' + [...new Set(A.fora)].join(', '));
      if (lat > 1) prob.push('rolagem lateral de ' + lat + ' px');
      if (tema === 'escuro' ? fundo > 0.3 : fundo < 0.6) prob.push('o tema não pegou (luz ' + fundo.toFixed(2) + ')');
      if (lado.colunas < 2 || lado.frac < 0.9) prob.push('no computador, ' + lado.colunas + ' coluna(s) em ' + Math.round(lado.frac * 100) + '% da largura');
      if (prob.length) ruins.push(modo + ': ' + prob.join('; '));
      if ((largura === 1440 && tema === 'claro') || (largura === 390 && tema === 'escuro')) await captura(A.p, 'modo-' + modo + '-' + largura + '-' + tema);
      await A.fecha();
    }
    ok(!ruins.length, largura + ' px, ' + tema + ': os 8 modos abrem sem erro, sem pedido a terceiros e sem rolagem lateral' + (largura >= 1280 ? ', com painéis lado a lado em 90% da largura ou mais' : '') + (ruins.length ? ' (' + ruins.join(' / ') + ')' : ''));
  }
});

// =====================================================================================================================
if (faz('trilha')) await seguro('trilha', async () => {
  secao('B. A Trilha com as três voltas, Hoje e a régua');
  let A = await abre('#/trilha', { largura: 1440 });
  await pronto(A.p, 'trilha');
  const seg = await A.p.$$eval('.tr-vseg button', bs => bs.map(b => [b.textContent, b.getAttribute('aria-pressed')]));
  ok(seg.length === 3 && seg[2][0] === 'Volta 3 · Os porquês' && seg[0][1] === 'true', 'o segmentado tem as três voltas e, sem nada feito, abre na volta 1 (' + seg.map(s => s[0]).join(' | ') + ')');
  const itens = await A.p.$$eval('.tr-caminho .tr-li', as => as.map(a => [a.getAttribute('href'), (a.querySelector('.tr-li-a') || {}).textContent || '']));
  ok(itens.length === 34 && itens.every(x => x[1].trim()), 'a lista da esquerda tem as 34 unidades, cada uma com o ano da âncora (' + itens.length + ')');
  ok(itens.slice(27).map(x => x[0]).join() === V3.map(u => '#/u/' + u.id).join(), 'as sete da volta 3 na ordem, de U28 a U34');
  ok(await conta(A.p, '.tr-caminho .tr-laco-li a[href="#/u/u01-mao-na-parede"]') === 1, 'na lista, a U34 tem o laço de volta à U1');
  // a régua acende o trecho da unidade ao passar o ponteiro
  await A.p.hover('.tr-caminho a[href="#/u/u30-durkheim"]');
  ok(await esperaTexto(A.p, '.rg-un-t', /Unidade 30/), 'passar o ponteiro na U30 acende o trecho dela na régua (' + (await texto(A.p, '.rg-un-t')).slice(0, 60) + ')');
  await A.p.click('.tr-vseg button:nth-child(3)');
  await A.p.waitForTimeout(300);
  ok((await texto(A.p, '#tr-volta-t')) === 'Os porquês' && await conta(A.p, '.tr-volta .tr-cartao') === 7, 'tocar em "Volta 3" mostra Os porquês, com sete cartões');
  const sum = await texto(A.p, '.tr-lentes-d summary');
  ok(/As sete lentes e os quatro casos/.test(sum) && /Marx/.test(sum) && /Tanna/.test(sum), 'a volta 3 abre com "As sete lentes e os quatro casos", recolhido');
  await A.p.click('.tr-lentes-d summary');
  ok(await conta(A.p, '.tr-teorias .tr-jeito') === 7 && await conta(A.p, '.tr-casos-l li') === 4, 'aberto: as sete teorias com a pergunta e a unidade, e os quatro casos');
  ok(await conta(A.p, '.tr-laco a[href="#/u/u01-mao-na-parede"]') === 1 && /termina onde começou/.test(await texto(A.p, '.tr-laco')), 'depois da U34, o laço com o texto do fecho e "Voltar à U1"');
  await A.p.hover('.tr-volta a[href="#/u/u32-geertz"]');
  ok(await esperaTexto(A.p, '.rg-un-t', /Unidade 32/), 'passar o ponteiro num cartão da volta 3 também acende a régua');
  ok(!A.erros.length && !A.fora.length, 'Trilha: sem erro e sem pedido a terceiros');
  await A.fecha();

  // com as voltas 1 e 2 feitas, a Trilha abre na volta 3 e Hoje sugere a U28
  A = await abre('#/trilha', { largura: 1920, estado: estado({ voltas: [1, 2] }) });
  await pronto(A.p, 'trilha');
  ok((await texto(A.p, '#tr-volta-t')) === 'Os porquês' && /Unidade 28/.test(await texto(A.p, '.tr-prox')), 'com as voltas 1 e 2 feitas, abre na volta 3 e "Hoje" sugere a U28');
  await captura(A.p, 'trilha-volta3-1920-claro');
  await A.fecha();
  A = await abre('#/trilha', { largura: 1280, tema: 'escuro', estado: estado({ voltas: [1, 2], unidades: { 'u28-marx': 'todas', 'u29-weber': ['s1', 's2'] } }) });
  await pronto(A.p, 'trilha');
  ok(/Unidade 29/.test(await texto(A.p, '.tr-prox')) && /Sessão 3 de 7/.test(await texto(A.p, '.tr-prox')), '"Hoje" segue a próxima sessão entre as voltas (U29, sessão 3)');
  await A.p.evaluate(() => { const e = document.querySelector('.tr-laco'); if (e) e.scrollIntoView({ block: 'center' }); });
  await captura(A.p, 'trilha-laco-1280-escuro');
  await A.fecha();
  A = await abre('#/trilha', { largura: 390, estado: estado({ voltas: [1, 2, 3] }) });
  await pronto(A.p, 'trilha');
  ok(/três voltas/.test(await texto(A.p, '.tr-prox')), 'com tudo feito, "Hoje" diz que as três voltas terminaram');
  ok(await lateral(A.p) <= 1, 'Trilha no celular, com as três voltas: sem rolagem lateral');
  await A.fecha();
  // com uma unidade da volta 3 aberta ao lado, a régua acende a unidade
  A = await abre('#/u/u31-eliade-otto/s2', { largura: 1440 });
  await pronto(A.p, 'unidade');
  ok(await esperaTexto(A.p, '.rg-un-t', /Unidade 31/), 'com a U31 aberta, a régua acende o trecho dela');
  await captura(A.p, 'u31-regua-1440-claro');
  await A.fecha();
});

// =====================================================================================================================
if (faz('unidade')) await seguro('unidade', async () => {
  secao('C. Uma unidade da volta 3 inteira (U29), com relógio falso pelos sete degraus');
  const U29 = le('aprendiz/dados/u/u29-weber.json');
  const dia0 = new Date('2026-12-08T10:00:00');
  const A = await abre('#/u/u29-weber/s1', { largura: 1440, hora: dia0 });
  await pronto(A.p, 'unidade');
  const APOSTA = 'Acho que uma crença muda a conta quando muda o que a pessoa faz com o próprio tempo.';
  await A.p.fill('.bl-aposta textarea', APOSTA);
  await A.p.click('.bl-aposta .bt.pri');
  ok(await esperaTexto(A.p, '.bl-aposta blockquote.minha', /muda a conta/), 'a aposta da porta fica guardada e aparece no lugar do campo');
  const titulos = [];
  for (let i = 0; i < U29.sessoes.length; i++) {
    const s = U29.sessoes[i];
    const ok1 = await esperaTexto(A.p, '.un-s-cab h2', new RegExp('^' + s.titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
    titulos.push(ok1 ? '✓' : s.id);
    if (i < U29.sessoes.length - 1) { await A.p.click('.un-s-nav .bt.pri'); await A.p.waitForTimeout(250); }
  }
  ok(titulos.every(t => t === '✓'), 'as sete sessões abrem em ordem pelo botão de seguir (' + titulos.join(' ') + ')');
  const jl = await A.p.$('.bl-jl textarea');
  ok(!!jl && /As duas perguntas da lente/.test(await texto(A.p, '.bl-jl')), 'a última sessão tem o jogo jl, "As duas perguntas da lente"');
  const JL = 'Vê a conduta que a crença cria; não vê quem fica de fora da conta nem o que a fé diz de si.';
  if (jl) { await jl.fill(JL); await jl.evaluate(e => e.blur()); await A.p.waitForTimeout(400); }
  ok((await guarda(A.p, 'resposta', 'u29-weber.jl')) === JL, 'a resposta do jl fica guardada em u29-weber.jl');
  ok(await conta(A.p, '.bl-jl a[href="#/caderno?s=lentes"]') === 1, 'o jl leva ao Caderno › As lentes');
  await A.p.click('.un-s-marca .bt');
  ok(await esperaTexto(A.p, '.un-s-marca [role="status"]', /Unidade terminada/), 'marcar a última sessão termina a unidade');
  const ks = Object.keys(await guarda(A.p, 'cartoes')).filter(k => k.startsWith('u29-weber.'));
  ok(ks.length === U29.cartoes.length, 'os ' + U29.cartoes.length + ' cartões da U29 entram na revisão (' + ks.length + ')');
  await vaiA(A.p, '#/caderno?s=lentes');
  await pronto(A.p, 'caderno');
  ok(await esperaTexto(A.p, '.cd-lentes .jl-lista', /quem fica de fora da conta/) && /1 de 7 respondidas/.test(await texto(A.p, '.cd-lentes')), 'Caderno › As lentes mostra a resposta, com Weber, e "1 de 7 respondidas"');
  // o relógio anda pelos sete degraus; no dia 21, a aposta da porta volta
  let viuAposta = false;
  const dias = [1, 4, 11, 21, 32, 92, 272, 637];
  for (const d of dias) {
    await A.p.clock.setFixedTime(new Date(dia0.getTime() + d * 86400000));
    await A.p.goto('about:blank');
    await A.p.goto(APP + '/#/revisar');
    await pronto(A.p, 'revisar');
    for (let n = 0; n < 30; n++) {
      if (!(await A.p.$('.rv-cartao'))) break;
      if (/muda a conta/.test(await texto(A.p, '.rv-cartao'))) viuAposta = viuAposta || d === 21;
      if (await A.p.$('.rv-cartao .rv-virar')) { await A.p.click('.rv-cartao .rv-virar'); await A.p.waitForTimeout(80); }
      const bt = await A.p.$('.rv-cartao .rv-tres .bt.pri') || await A.p.$('.rv-cartao .rv-bts .bt.pri');
      if (!bt) break;
      await bt.click();
      await A.p.waitForTimeout(80);
    }
  }
  const cs = await guarda(A.p, 'cartoes');
  const graus = U29.cartoes.filter(k => k.tipo !== 'sua-resposta').map(k => cs['u29-weber.' + k.id] && cs['u29-weber.' + k.id].d);
  ok(graus.length && graus.every(g => g === 6), 'depois de 7 "Lembrei", os cartões chegam ao último degrau (' + graus.join(',') + ')');
  ok(viuAposta, 'no dia 21, a aposta da porta volta na revisão');
  ok(!A.erros.length && !A.fora.length, 'unidade inteira: sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
  await A.fecha();
});

// =====================================================================================================================
if (faz('u34')) await seguro('u34', async () => {
  secao('D. A U34: a aposta da U1 na porta, a tabela caso × lente, as sete respostas e a volta à U1');
  const resp = {};
  for (const u of V3.slice(0, 6)) resp[u.id + '.jl'] = 'Resposta guardada de ' + u.curto + ': vê uma parte, não vê outra.';
  const APOSTA_U1 = 'Para chamar o bicho antes da caçada, com o fogo tremendo na parede.';
  const est = estado({ voltas: [1, 2], unidades: Object.fromEntries(V3.slice(0, 6).map(u => [u.id, 'todas'])) });
  const nts = notas({ apostas: { 'u01-mao-na-parede.ap1': APOSTA_U1 }, respostas: { ...resp, 'u01-mao-na-parede.ap1.depois': 'Talvez fosse para ninguém, só para o escuro.' } });
  let A = await abre('#/u/u34-boyer/s1', { largura: 1440, tema: 'escuro', estado: est, notas: nts });
  await pronto(A.p, 'unidade');
  ok(await esperaTexto(A.p, '.bl-fecho', /chamar o bicho/) && /só para o escuro/.test(await texto(A.p, '.bl-fecho')), 'a porta da U34 mostra a aposta que a pessoa fez na U1 e o que disse depois');
  ok(await A.p.evaluate(() => { const f = document.querySelector('.bl-t-foto'), b = document.querySelector('.bl-t-fecho'), a = document.querySelector('.bl-t-aposta'); return !!(f && b && a && (f.compareDocumentPosition(b) & 4) && (b.compareDocumentPosition(a) & 4)); }), 'a ordem da porta: a foto de Chauvet, a resposta antiga, a aposta nova');
  await A.p.evaluate(() => document.querySelector('.bl-t-fecho').scrollIntoView({ block: 'center' }));
  await captura(A.p, 'u34-porta-1440-escuro');
  await A.fecha();
  // sem a U1 feita: o convite
  A = await abre('#/u/u34-boyer/s1', { largura: 390 });
  await pronto(A.p, 'unidade');
  ok(await esperaTexto(A.p, '.bl-fecho', /ainda não passou/) && await conta(A.p, '.bl-fecho a[href="#/u/u01-mao-na-parede"]') === 1, 'sem a U1, a porta diz "Você ainda não passou pela mão na parede", com a ligação');
  await A.fecha();

  // a última sessão em tela cheia: a tabela, o jl com as sete, "E você?" e a volta
  A = await abre('#/u/u34-boyer/s7', { largura: 1920, estado: est, notas: nts });
  await pronto(A.p, 'unidade');
  await A.p.click('.un-cheia');
  await A.p.evaluate(() => document.querySelector('.bl-peca-alvo').scrollIntoView({ block: 'start' }));
  let tab = false;
  try { await A.p.waitForSelector('table.pc-tl-tab', { timeout: 10000 }); tab = true; } catch { /* segue */ }
  ok(tab, 'em tela cheia, a tabela caso × lente aparece como tabela (dados/lentes.json)');
  if (tab) {
    const forma = await A.p.evaluate(() => ({
      casos: [...document.querySelectorAll('table.pc-tl-tab thead th.pc-tl-caso .pc-tl-caso-n')].map(e => e.textContent),
      linhas: [...document.querySelectorAll('table.pc-tl-tab tbody th .pc-tl-teo-n')].map(e => e.textContent.trim()),
      voz: document.querySelectorAll('table.pc-tl-tab .pc-tl-lin-voz .pc-tl-cel-voz').length,
      fechadas: document.querySelectorAll('table.pc-tl-tab .pc-tl-fechada').length,
      campos: document.querySelectorAll('table.pc-tl-tab tfoot textarea').length,
      tamVoz: parseFloat(getComputedStyle(document.querySelector('.pc-tl-cel-voz .pc-tl-txt')).fontSize),
      tamLente: parseFloat(getComputedStyle(document.querySelector('tbody .pc-tl-cel .pc-tl-txt')).fontSize)
    }));
    ok(forma.casos.join('|') === LENTES.casos.map(c => c.nome).join('|'), 'quatro colunas, os casos: ' + forma.casos.join(', '));
    ok(forma.linhas.length === 7 && forma.linhas.every((t, i) => t.includes(LENTES.teorias[i].nome)), 'sete linhas, as teorias na ordem da trilha: ' + forma.linhas.join(', '));
    ok(forma.voz === 4 && forma.tamVoz === forma.tamLente, '"Quem pratica diz" vem primeiro, nos quatro casos, com o mesmo tamanho de letra das leituras');
    ok(forma.fechadas === 0, 'na U34 nenhuma célula fica fechada');
    ok(forma.campos === 4, 'a oitava linha, "E você?", tem um campo por caso');
    await A.p.click('table.pc-tl-tab tbody tr:nth-child(1) td:nth-of-type(1) .pc-tl-cel');
    ok(await esperaTexto(A.p, '.pc-tl-det', /Ortiz|Marx/), 'tocar numa célula abre o detalhe ao lado');
    const EU = 'Eu leria o terreiro pela caridade: quem ajuda quem, e por quê.';
    await A.p.fill('table.pc-tl-tab tfoot td:nth-of-type(1) textarea', EU);
    await A.p.evaluate(() => document.activeElement && document.activeElement.blur());
    await A.p.waitForTimeout(1500);
    ok((await guarda(A.p, 'resposta', 'u34-boyer.x-terreiro')) === EU, '"E você?" do terreiro fica guardado em u34-boyer.x-terreiro');
    await A.p.evaluate(() => { const e = document.querySelector('.bl-t-peca'); e.scrollIntoView({ block: 'start' }); const pn = document.getElementById('painel'); if (pn) pn.scrollTop -= 70; });
    await A.p.waitForTimeout(300);
    await captura(A.p, 'u34-tabela-1920-claro');
  }
  // o jl da U34 junta as sete
  const ta = await A.p.$('.bl-jl textarea');
  if (ta) { await ta.fill('Boyer vê por que é fácil de lembrar; não vê por que esta fé e não outra.'); await A.p.waitForTimeout(500); }
  const sete = await A.p.$$eval('.jl-todas .jl-lista li', ls => ls.map(l => [(l.querySelector('.jl-teoria') || {}).textContent, l.classList.contains('vazio')]));
  ok(sete.length === 7 && sete.map(x => x[0]).join('|') === LENTES.teorias.map(t => t.nome).join('|') && sete.every(x => !x[1]), 'abaixo do jl da U34, as sete respostas na ordem, com o nome de cada teoria (' + sete.filter(x => !x[1]).length + ' de 7)');
  ok(await conta(A.p, '.bl-t-exercicio textarea') >= 1 && /Qual das sete/.test(await texto(A.p, '.un-sessao')), 'a pergunta da volta à mão (x-volta) está na última sessão');
  const ordem = await A.p.evaluate(() => { const t = document.querySelector('.bl-t-peca'), j = document.querySelector('.bl-jl'), f = document.querySelector('.bl-fecho-fim'); return !!(t && j && f && (t.compareDocumentPosition(j) & 4) && (j.compareDocumentPosition(f) & 4)); });
  ok(ordem, 'a ordem do fim: a tabela, o jl, e por último "Voltar à mão na parede"');
  await A.p.evaluate(() => document.querySelector('.bl-fecho-fim').scrollIntoView({ block: 'center' }));
  await A.p.click('.fecho-bt');
  ok(await esperaTexto(A.p, '.un-cab h1', /^A mão na parede$/), '"Voltar à mão na parede" abre a U1');
  ok(!A.erros.length && !A.fora.length, 'U34: sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
  await A.fecha();
  // no computador, com a Trilha ao lado (sem tela cheia), a tabela também é tabela: a sessão dela usa a largura do
  // painel e a margem desce (leitura fria de 08/12/2026: antes, de 1.280 a 1.920 px ela virava uma lista de cartões)
  for (const larg of [1280, 1440]) {
    A = await abre('#/u/u34-boyer/s7', { largura: larg, estado: est, notas: nts });
    await pronto(A.p, 'unidade');
    await A.p.evaluate(() => document.querySelector('.bl-peca-alvo').scrollIntoView({ block: 'start' }));
    let tab2 = false;
    try { await A.p.waitForSelector('table.pc-tl-tab', { timeout: 10000 }); tab2 = true; } catch { /* segue */ }
    const geo = await A.p.evaluate(() => {
      const g = document.querySelector('.un-grade'), t = document.querySelector('.bl-p-tabela-lentes'), m = document.querySelector('.un-margem'), tx = document.querySelector('.un-sessao .bl-t-texto');
      const r = e => e ? e.getBoundingClientRect() : null;
      return { larga: !!(g && g.classList.contains('sessao-larga')), tab: r(t) && Math.round(r(t).width), margemDepois: !!(m && t && r(m).top > r(t).bottom), texto: r(tx) && Math.round(r(tx).width) };
    });
    ok(tab2 && geo.larga && geo.tab >= 720 && geo.margemDepois && geo.texto <= 800, larg + ' px, com a Trilha ao lado: a tabela caso × lente é tabela (' + geo.tab + ' px), a margem desce e o texto fica na medida de leitura (' + geo.texto + ' px)');
    if (larg === 1440) {
      await A.p.evaluate(() => { const pn = document.getElementById('painel'); if (pn) pn.scrollTop -= 70; });
      await A.p.waitForTimeout(300);
      await captura(A.p, 'u34-tabela-1440-claro');
    }
    await A.p.evaluate(s => { location.hash = s; }, '#/u/u34-boyer/s6');
    await A.p.waitForTimeout(600);
    ok(!(await A.p.evaluate(() => document.querySelector('.un-grade').classList.contains('sessao-larga'))), larg + ' px: nas outras sessões a margem volta para o lado');
    await A.fecha();
  }
  // os fios da última sessão: os escritos para a unidade à vista, os que só passam por ela recolhidos, e o jl logo depois
  A = await abre('#/u/u28-marx/s7', { largura: 390 });
  await pronto(A.p, 'unidade');
  const fios = await A.p.evaluate(() => ({
    vis: document.querySelectorAll('.bl-fios > ul.cxs > li').length,
    mais: (document.querySelector('.fios-mais > summary') || {}).textContent || '',
    jlDepois: (() => { const f = document.querySelector('.bl-fios'), j = document.querySelector('.bl-jl'); return !!(f && j && (f.compareDocumentPosition(j) & 4)); })()
  }));
  ok(fios.vis >= 3 && fios.vis <= 8 && /^Mais \d+ fios/.test(fios.mais) && fios.jlDepois, 'U28, última sessão: ' + fios.vis + ' fios da unidade à vista, "' + fios.mais.split('escritos')[0].trim() + '" recolhidos e o jl logo depois');
  await A.p.tap('.fios-mais > summary');
  await A.p.waitForTimeout(300);
  const aberto = await A.p.evaluate(() => ({ n: document.querySelectorAll('.fios-mais .cxs > li').length, t: document.querySelector('.bl-fios').textContent }));
  ok(aberto.n > 20 && !/Leitura de (o|a|Aprendiz|leitura)\b/i.test(aberto.t), 'tocar abre os outros ' + aberto.n + ' fios; "Leitura do Aprendiz", nunca "Leitura de o Aprendiz"');
  await vaiA(A.p, '#/u/u28-marx/s3');
  await A.p.waitForTimeout(800);
  await A.p.evaluate(() => { const d = document.querySelector('.bl-p-dois-lados'); if (d) d.scrollIntoView({ block: 'center' }); });
  await A.p.waitForTimeout(800);
  ok(await A.p.evaluate(() => { const d = document.querySelector('.bl-p-dois-lados'); return !!d && d.textContent.length > 100 && !/sem dado deste lado/.test(d.textContent); }), 'U28, "Em cima e embaixo": cada linha tem os dois lados');
  await A.fecha();
  A = await abre('#/caderno?s=lentes', { largura: 1440, estado: est, notas: notas({ respostas: { ...resp, 'u34-boyer.x-reforma': 'A Reforma, para mim, é uma briga sobre quem pode ler.' } }) });
  await pronto(A.p, 'caderno');
  ok(/6 de 7 respondidas/.test(await texto(A.p, '.cd-lentes')) && await conta(A.p, '.cd-lentes .jl-lista li') === 7, 'Caderno › As lentes: as sete, com atalho para a que falta');
  ok(await A.p.evaluate(() => [...document.querySelectorAll('.cd-evoce textarea')].some(t => /quem pode ler/.test(t.value))), 'Caderno › As lentes › "E você?" traz o que foi escrito na tabela');
  await captura(A.p, 'caderno-lentes-1440-claro');
  await A.fecha();
  // no celular, a tabela vira um caso por vez
  A = await abre('#/u/u34-boyer/s7', { largura: 390, tema: 'escuro' });
  await pronto(A.p, 'unidade');
  await A.p.evaluate(() => document.querySelector('.bl-peca-alvo').scrollIntoView({ block: 'start' }));
  await A.p.waitForTimeout(800);
  ok(await conta(A.p, 'table.pc-tl-tab') === 0 && await conta(A.p, '.pc-tl-voz') >= 1 && await lateral(A.p) <= 1, 'no celular, a tabela mostra um caso por vez, com a voz no alto, sem rolagem lateral');
  await captura(A.p, 'u34-tabela-390-escuro');
  await A.fecha();
});

// =====================================================================================================================
if (faz('brincar')) await seguro('brincar', async () => {
  secao('E. Troque a lente e Advogado do outro lado');
  // sem unidade da volta 3 aberta: o modo das sete pede para voltar depois
  let A = await abre('#/brincar?j=lente&m=sete', { largura: 1440 });
  await pronto(A.p, 'brincar');
  ok(await esperaTexto(A.p, '.tl-vazio', /Volte depois da U30/), 'Troque a lente, sete teorias, sem a volta 3 aberta: "Volte depois da U30"');
  await A.fecha();
  // seis lentes (voltas 1 e 2)
  A = await abre('#/brincar?j=lente&m=seis&s=teste6', { largura: 390, tema: 'escuro' });
  await pronto(A.p, 'brincar');
  ok(await conta(A.p, '.tl-op') === 5 && (await texto(A.p, '.tl-trecho .tl-texto')).length > 30, 'Troque a lente, seis lentes: um trecho das voltas 1 e 2 e cinco lentes para escolher');
  await A.fecha();
  // sete teorias, com quatro unidades da volta 3 abertas: uma rodada inteira
  const est = estado({ unidades: { 'u28-marx': ['s1'], 'u29-weber': ['s1'], 'u30-durkheim': ['s1'], 'u31-eliade-otto': ['s1'] } });
  A = await abre('#/brincar?j=lente&m=sete&s=teste7', { largura: 1440, estado: est });
  await pronto(A.p, 'brincar');
  const nomes = Object.fromEntries(LENTES.teorias.map(t => [t.nome, t]));
  const ruins = [];
  let voz = 0, mesmoTam = true;
  for (let i = 0; i < 7; i++) {
    const antes = await texto(A.p, '.tl-trecho .tl-texto');
    if (/[óo]pio/i.test(antes)) ruins.push('trecho com o ópio');
    if (await A.p.$('.tl-voz')) {
      voz++;
      const r = await A.p.evaluate(() => { const v = document.querySelector('.tl-voz'), t = document.querySelector('.tl-trecho'); return { antes: !!(v.compareDocumentPosition(t) & 4), tam: getComputedStyle(v.querySelector('.tl-texto')).fontSize === getComputedStyle(t.querySelector('.tl-texto')).fontSize }; });
      if (!r.antes) ruins.push('a voz depois do trecho'); if (!r.tam) mesmoTam = false;
    }
    await A.p.click('.tl-op');
    await A.p.waitForSelector('.tl-resp');
    const certa = (await texto(A.p, '.tl-trecho .k')).replace(/^.*A lente:\s*/, '').trim();
    const t = nomes[certa];
    if (!t) ruins.push('resposta sem teoria: ' + certa);
    else for (const w of t.nome.split(/ e /)) if (new RegExp('\\b' + w + '\\b').test(antes)) ruins.push('o nome ' + w + ' apareceu antes da resposta');
    await A.p.click('.tl-resp .bt.pri');
  }
  ok(!ruins.length, 'sete trechos: nenhum com o ópio, nenhum com o nome da teoria antes da resposta' + (ruins.length ? ' (' + ruins.join('; ') + ')' : ''));
  ok(voz > 0 && mesmoTam, 'quando há caso, a voz de quem pratica vem antes do trecho, com o mesmo tamanho (' + voz + ' de 7)');
  ok(await esperaTexto(A.p, '.tl h3', /de 7 reconhecidos/) && await conta(A.p, '.tl-fim li') === 7, 'no fim da rodada, "N de 7 reconhecidos" e a lista dos sete');
  await captura(A.p, 'troque-a-lente-1440-claro');
  await vaiA(A.p, '#/caderno?s=lentes');
  await pronto(A.p, 'caderno');
  ok(await esperaTexto(A.p, '.cd-lentes', /Você viu 7 trechos/), 'o placar do Troque a lente vai para Caderno › As lentes, sem nota');
  await vaiA(A.p, '#/brincar?j=lente&m=sete&f=1&s=facil');
  await pronto(A.p, 'brincar');
  await A.p.waitForSelector('.tl-op');
  ok(await conta(A.p, '.tl-op') === 3, 'modo fácil: três opções');
  ok(!A.erros.length && !A.fora.length, 'Troque a lente: sem erro e sem pedido a terceiros');
  await A.fecha();

  // Advogado do outro lado, com um debate: o argumento do outro lado só depois da defesa
  const deb = LENTES.posicoes.find(x => x.unidade === 'u33-harris') || LENTES.posicoes[0];
  A = await abre('#/brincar?j=advogado&p=' + deb.unidade + '.' + deb.debate, { largura: 390, tema: 'escuro' });
  await pronto(A.p, 'brincar');
  await A.p.waitForSelector('.adv-pos-t');
  const pag = () => A.p.evaluate(() => document.getElementById('modo-brincar').innerText);
  ok(!(await pag()).includes(deb.posicoes[0].argumento.slice(0, 60)) && !(await pag()).includes(deb.posicoes[1].argumento.slice(0, 60)), 'antes da escolha, só os títulos dos dois lados (nenhum argumento)');
  await A.p.click('.adv-ops .tl-op');
  await A.p.waitForSelector('#adv-ta');
  await A.p.fill('#adv-ta', 'Curto.');
  await A.p.click('.adv-corpo .br-acoes .bt.pri');
  ok(await conta(A.p, '.adv-unidade') === 0 && /Faltam/.test(await texto(A.p, '.adv-corpo .br-acoes')), 'com menos de 20 letras, o outro lado não abre');
  ok(!(await pag()).includes(deb.posicoes[1].argumento.slice(0, 60)), 'o argumento do outro lado continua escondido');
  const DEF = 'Começo por um fato: quem defende o outro lado tem razões que o meu não explica, e eu as levo a sério.';
  await A.p.fill('#adv-ta', DEF);
  await A.p.click('.adv-corpo .br-acoes .bt.pri');
  ok(await esperaTexto(A.p, '.adv-unidade', new RegExp(deb.posicoes[1].argumento.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))) && await conta(A.p, '.adv-marcas input') === 3, 'com a defesa escrita, aparece o argumento da unidade para o outro lado, ao lado, e as três caixas');
  await captura(A.p, 'advogado-390-escuro');
  ok(await lateral(A.p) <= 1 && !A.erros.length && !A.fora.length, 'Advogado no celular: sem rolagem lateral, sem erro, sem pedido a terceiros');
  await vaiA(A.p, '#/caderno?s=lentes');
  await pronto(A.p, 'caderno');
  ok(await esperaTexto(A.p, '.cd-adv', /Começo por um fato/), 'a defesa vai para Caderno › As lentes › Do outro lado');
  await A.fecha();
  // com as lentes: a voz em cima, fora dos lados
  A = await abre('#/brincar?j=advogado&v=lentes&s=lentes1', { largura: 1440, estado: est });
  await pronto(A.p, 'brincar');
  await A.p.waitForSelector('.adv-lados');
  const l = await A.p.evaluate(() => { const v = document.querySelector('.adv .tl-voz'), d = document.querySelector('.adv-lados'); return { voz: !!v, antes: !!(v && d && (v.compareDocumentPosition(d) & 4)), lados: document.querySelectorAll('.adv-lados .adv-pos').length }; });
  ok(l.voz && l.antes && l.lados === 2, 'Advogado com as lentes: duas teorias sobre um caso, e a voz de quem pratica acima, sem ser um dos lados');
  await A.p.click('.adv-ops .tl-op');
  await A.p.waitForSelector('#adv-ta');
  ok(await conta(A.p, '.tl-naove') === 1 && await conta(A.p, '.adv-unidade') === 0, 'escolhida a preferida, o ponto de partida é o que ela não vê; a outra ainda fechada');
  await A.p.fill('#adv-ta', DEF);
  await A.p.click('.adv-corpo .br-acoes .bt.pri');
  ok(await conta(A.p, '.adv-unidade') === 1, 'com a defesa, abre o que a unidade da outra teoria diz');
  await A.fecha();
});

// =====================================================================================================================
if (faz('outros')) await seguro('outros', async () => {
  secao('F. Lição de casa, Caderno e busca com a volta 3');
  let A = await abre('#/casa', { largura: 1440 });
  await pronto(A.p, 'casa');
  const vs = await A.p.$$eval('.casa-voltas button', bs => bs.map(b => b.textContent));
  ok(vs.join('|') === 'Todas|Volta 1|Volta 2|Volta 3', 'Lição de casa: filtro "Todas · Volta 1 · Volta 2 · Volta 3"');
  ok(await A.p.evaluate(() => new Set([...document.querySelectorAll('.casa-voltas button')].map(b => Math.round(b.getBoundingClientRect().top))).size === 1), 'o filtro de volta cabe numa linha na coluna da estante');
  await A.p.click('.casa-voltas button:nth-child(4)');
  await A.p.waitForTimeout(400);
  const est = await texto(A.p, '.casa-estante');
  const f3 = MIDIAS.filmes.filter(f => f.pedido_por.some(u => porId[u] && porId[u].volta === 3)).map(f => f.titulo);
  const f1 = MIDIAS.filmes.filter(f => f.pedido_por.every(u => porId[u] && porId[u].volta === 1)).map(f => f.titulo);
  ok(f3.every(t => est.includes(t)) && !f1.some(t => est.includes(t)), 'com a Volta 3, a estante mostra os ' + f3.length + ' filmes dela e nenhum só da volta 1');
  ok(/U28|28/.test(est), 'a estante se agrupa pela unidade que pede (U28 primeiro)');
  await A.fecha();
  A = await abre('#/caderno', { largura: 1280 });
  await pronto(A.p, 'caderno');
  const secs = await A.p.$$eval('.cd-grade nav a, .cd-grade nav button', as => as.map(a => a.textContent.trim()));
  ok(secs.some(s => /As lentes/.test(s)) && secs.some(s => /As viagens/.test(s)), 'o Caderno tem As viagens e As lentes');
  await A.fecha();
  A = await abre('#/trilha', { largura: 1440 });
  await pronto(A.p, 'trilha');
  await A.p.fill('#busca', 'Durkheim');
  await A.p.waitForTimeout(600);
  const res = await A.p.$$eval('[id^="busca-op-"]', os => os.map(o => o.textContent));
  ok(res.some(t => /Com Durkheim/.test(t)), 'a busca acha a volta 3 ("Durkheim" → Com Durkheim)');
  await A.p.fill('#busca', 'Tanna');
  await A.p.waitForTimeout(600);
  ok((await A.p.$$eval('[id^="busca-op-"]', os => os.map(o => o.textContent))).some(t => /John Frum/.test(t)), 'e os casos ("Tanna" → John Frum)');
  await A.fecha();
  A = await abre('#/sobre', { largura: 1440 });
  await pronto(A.p, 'sobre');
  const sb = await texto(A.p, '#modo-sobre');
  ok(/Volta 3, "Os porquês"/.test(sb) && /As três voltas estão abertas/.test(sb) && !/As voltas 2 e 3/.test(sb), 'Sobre fala das três voltas abertas');
  await A.fecha();
});

// =====================================================================================================================
if (faz('banco')) await seguro('banco', async () => {
  secao('G. As 8 cenas novas no banco de prova');
  const CENAS = { 'frase-inteira': 'u28-marx', elos: 'u29-weber', efervescencia: 'u30-durkheim', limiar: 'u31-eliade-otto', piscadela: 'u32-geertz', 'conta-da-vaca': 'u33-harris', 'quase-comum': 'u34-boyer', 'tabela-lentes': 'u34-boyer' };
  for (const largura of [390, 1440]) for (const tema of ['claro', 'escuro']) for (const reduz of [false, true]) {
    const A = await abre(null, { largura, tema, reduz });
    const ruins = [];
    let n = 0;
    for (const [peca, u] of Object.entries(CENAS)) for (const real of [false, true]) {
      A.erros.length = 0;
      await A.p.goto(APP + '/aprendiz/pecas/teste.html?p=' + peca + '&tema=' + tema + (reduz ? '&reduzido=1' : '') + (real ? '&u=' + u : ''));
      try { await A.p.waitForSelector('body[data-pronto="1"]', { timeout: 15000 }); } catch { ruins.push(peca + ' não ficou pronta'); continue; }
      await A.p.waitForTimeout(250);
      const vazia = await A.p.evaluate(() => document.body.getAttribute('data-vazia'));
      const lat = await lateral(A.p);
      n++;
      if (vazia !== '0' || A.erros.length || lat > 1) ruins.push(peca + (real ? ' (' + u + ')' : ' (exemplo)') + ': vazia=' + vazia + (lat > 1 ? ', rolagem lateral' : '') + (A.erros.length ? ', ' + A.erros[0] : ''));
      if (real && ((peca === 'quase-comum' && largura === 1440 && tema === 'escuro' && !reduz) || (peca === 'conta-da-vaca' && largura === 390 && tema === 'claro' && !reduz) || (peca === 'efervescencia' && largura === 1440 && tema === 'claro' && reduz))) await captura(A.p, 'cena-' + peca + '-' + largura + '-' + tema + (reduz ? '-reduzido' : ''), { fullPage: largura === 390 });
    }
    ok(!ruins.length && !A.fora.length, largura + ' px, ' + tema + (reduz ? ', movimento reduzido' : '') + ': as 8 cenas montam (' + n + ' combinações, exemplo e args de verdade)' + (ruins.length ? ' (' + ruins.slice(0, 3).join(' / ') + ')' : ''));
    await A.fecha();
  }
});

// =====================================================================================================================
if (faz('offline')) await seguro('offline', async () => {
  secao('H. Sem internet: service worker v3 nos dois endereços');
  const s2 = await inicia({ porta: 0 });
  const BASE2 = 'http://aprendiz.localhost:' + s2.porta, MOCH2 = 'http://localhost:' + s2.porta;
  const imagens = new Set(MIDIAS.imagens.map(i => i.arquivo)).size;
  for (const [nome, base, caminho, escopo, largura] of [['aprendiz.localhost', BASE2, '/', '/', 390], ['mochilao/aprendiz', MOCH2, '/aprendiz', '/aprendiz', 1440]]) {
    const A = await abre('#/trilha', { largura, sw: true, base, caminho, semRede: true });
    await pronto(A.p, 'trilha');
    const reg = await A.p.evaluate(async () => { const r = await navigator.serviceWorker.ready; return new URL(r.scope).pathname; });
    ok(reg === (escopo === '/' ? '/' : '/aprendiz'), nome + ': o service worker vale para ' + reg);
    await A.p.reload();
    await pronto(A.p, 'trilha');
    ok(await A.p.evaluate(() => !!navigator.serviceWorker.controller), nome + ': a página fica sob o service worker');
    // "Guardar a trilha inteira" pelo botão do topo (no celular, pelo menu Mais)
    const r = await A.p.evaluate(() => new Promise(res => {
      const urls = ['dados/atlas.json', 'dados/conexoes.json', 'dados/midias.json', 'dados/busca.json', 'dados/lentes.json', 'mapa/mundo.json'].map(x => APRENDIZ.raiz + x)
        .concat(APRENDIZ.app.unidades().filter(u => u.versao).map(u => APRENDIZ.raiz + 'dados/u/' + u.id + '.json'));
      const c = new MessageChannel(); c.port1.onmessage = ev => res(ev.data); navigator.serviceWorker.controller.postMessage({ tipo: 'guardar', urls }, [c.port2]);
    }));
    ok(r && !r.erro && r.n > 0, nome + ': "guardar a trilha" guardou ' + (r && r.n) + ' de ' + (r && r.total) + ' arquivos' + (r && r.erro ? ' (' + r.erro + ')' : ''));
    const cx = await A.p.evaluate(async () => {
      const ks = await caches.keys(), out = { ks };
      const d = await caches.open('aprendiz-dados'), di = (await d.keys()).map(q => new URL(q.url).pathname);
      out.unidades = di.filter(p => /\/dados\/u\/u\d\d-/.test(p)).length; out.lentes = di.some(p => p.endsWith('/dados/lentes.json'));
      const im = await caches.open('aprendiz-img'); out.img = (await im.keys()).filter(q => /-640\.webp$/.test(q.url)).length;
      return out;
    });
    ok(cx.ks.includes('aprendiz-casca-v3') && cx.unidades === 34 && cx.lentes, nome + ': casca v3, as 34 unidades e as lentes guardadas (' + cx.unidades + ')');
    ok(cx.img >= imagens, nome + ': as ' + imagens + ' fotos de 640 px guardadas (' + cx.img + ')');
    // sem rede: a casca, uma unidade da volta 3 nunca aberta (com foto e cena), os brinquedos das lentes e a tabela
    await A.ctx.setOffline(true);
    await A.p.goto(base + caminho + '#/u/u31-eliade-otto/s4');
    const ab = await pronto(A.p, 'unidade');
    for (const sel of ['.bl-peca-alvo', '.un-sessao img']) {
      await A.p.evaluate(x => { const e = document.querySelector(x); if (e) e.scrollIntoView({ block: 'center' }); }, sel);
      await A.p.waitForTimeout(900);
    }
    const u = await A.p.evaluate(() => ({ h2: (document.querySelector('.un-s-cab h2') || {}).textContent, foto: [...document.querySelectorAll('.un-sessao img')].some(i => i.complete && i.naturalWidth > 0), peca: document.querySelectorAll('.bl-peca-alvo:not(.vazia) > *').length }));
    ok(ab && u.h2 && u.foto && u.peca > 0, nome + ', sem rede: a U31 (sessão 4, nunca aberta) abre com foto e cena' + (u.foto && u.peca ? '' : ' (foto ' + u.foto + ', cena ' + u.peca + ')'));
    if (largura === 390) await captura(A.p, 'sem-internet-u31-390-claro');
    await A.p.goto(base + caminho + '#/brincar?j=lente&m=seis&s=offline');
    await pronto(A.p, 'brincar');
    try { await A.p.waitForSelector('.tl-op', { timeout: 8000 }); } catch { /* segue */ }
    ok(await conta(A.p, '.tl-op') === 5, nome + ', sem rede: Troque a lente abre (lentes.json guardado)');
    await A.p.goto(base + caminho + '#/u/u34-boyer/s7');
    await pronto(A.p, 'unidade');
    await A.p.evaluate(() => { const e = document.querySelector('.bl-peca-alvo'); if (e) e.scrollIntoView({ block: 'start' }); });
    await A.p.waitForTimeout(1200);
    ok(await conta(A.p, '.pc-tl') >= 1, nome + ', sem rede: a tabela caso × lente da U34 aparece');
    ok(!A.erros.length && !A.fora.length, nome + ': sem erro (fora as letras do Google, que sem rede não vêm) e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  await s2.fecha();
});

// =====================================================================================================================
if (faz('caderno')) await seguro('caderno', async () => {
  secao('I. Exportar, apagar e importar o Caderno com as respostas do jl');
  const resp = {};
  for (const u of V3) resp[u.id + '.jl'] = 'O que ' + u.curto + ' vê e não vê, nas minhas palavras.';
  const A = await abre('#/caderno?s=guardar', { largura: 1440, notas: notas({ respostas: { ...resp, 'brincar.advogado.u34-boyer.d1': 'Uma defesa do outro lado, com um fato e uma objeção.' } }) });
  await pronto(A.p, 'caderno');
  const [dl] = await Promise.all([A.p.waitForEvent('download'), A.p.click('text=Exportar (arquivo)')]);
  const arq = path.join(TMP, 'caderno.json');
  await dl.saveAs(arq);
  const exp = JSON.parse(readFileSync(arq, 'utf8'));
  ok(exp.app === 'aprendiz' && V3.every(u => exp.notas.respostas[u.id + '.jl']) && exp.notas.respostas['brincar.advogado.u34-boyer.d1'], 'o arquivo exportado leva as sete respostas do jl e a defesa do Advogado');
  const md = A.p.waitForEvent('download');
  await A.p.click('text=Exportar em texto');
  const tx = readFileSync(await (await md).path(), 'utf8');
  ok(/As duas perguntas da lente|vê e não vê/.test(tx) && /Com Boyer/.test(tx), 'o texto exportado traz as respostas do jl, pela unidade');
  await A.p.click('text=Apagar tudo deste aparelho');
  await A.p.click('text=Toque de novo para apagar');
  await A.p.waitForTimeout(300);
  ok(!(await guarda(A.p, 'resposta', 'u28-marx.jl')), 'apagar tudo leva as respostas');
  await A.p.setInputFiles('#cd-arquivo', arq);
  await A.p.click('text=Juntar com o que está aqui');
  await A.p.waitForTimeout(300);
  ok((await guarda(A.p, 'resposta', 'u34-boyer.jl')) === resp['u34-boyer.jl'], 'importar (juntar) devolve as respostas do jl');
  await vaiA(A.p, '#/caderno?s=lentes');
  await pronto(A.p, 'caderno');
  ok(/7 de 7 respondidas/.test(await texto(A.p, '.cd-lentes')) && await esperaTexto(A.p, '.cd-adv', /com um fato/), 'Caderno › As lentes, depois de importar: 7 de 7 e o Advogado');
  ok(!A.erros.length && !A.fora.length, 'Caderno: sem erro e sem pedido a terceiros');
  await A.fecha();
});

// =====================================================================================================================
if (faz('sessoes')) await seguro('sessoes', async () => {
  secao('J. Todas as sessões das três voltas abrem, no celular e no computador');
  for (const largura of [390, 1440]) {
    const A = await abre('#/trilha', { largura });
    await pronto(A.p, 'trilha');
    const porVolta = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, ruins = [];
    let npecas = 0;
    for (const u of UNIDADES) for (const s of u.sessoes) {
      const antes = A.erros.length;
      await vaiA(A.p, '#/u/' + u.id + '/' + s.id);
      let abriu = false;
      try {
        await A.p.waitForFunction(([t]) => { const e = document.querySelector('.un-s-cab h2'); return e && e.textContent === t && document.querySelector('.un-sessao .bl'); }, [s.titulo], { timeout: 12000 });
        abriu = true;
      } catch { /* conta como falha */ }
      porVolta[u.volta][1]++;
      const lat = largura < 600 ? await lateral(A.p) : 0;
      // no computador, cada peça da sessão é levada à tela e tem de montar (nenhuma fica vazia)
      let vazias = 0;
      if (abriu && largura >= 1280 && await conta(A.p, '.un-sessao .bl-peca-alvo')) {
        npecas += await A.p.evaluate(async () => { const l = [...document.querySelectorAll('.un-sessao .bl-peca-alvo')]; for (const e of l) { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 120)); } return l.length; });
        try { await A.p.waitForFunction(() => !document.querySelector('.un-sessao .bl-peca-alvo.carregando, .un-sessao .bl-peca-alvo:not(.peca)'), null, { timeout: 6000 }); } catch { /* conta abaixo */ }
        vazias = await conta(A.p, '.un-sessao .bl-peca-alvo.vazia, .un-sessao .bl-peca-alvo.carregando');
      }
      if (abriu && A.erros.length === antes && lat <= 1 && !vazias) porVolta[u.volta][0]++;
      else ruins.push(u.id + '/' + s.id + (abriu ? '' : ' não abriu') + (lat > 1 ? ' rolagem lateral' : '') + (vazias ? ' ' + vazias + ' peça(s) vazia(s)' : '') + (A.erros.length > antes ? ' ' + A.erros[antes] : ''));
    }
    const tot = Object.values(porVolta).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);
    ok(porVolta[1][0] + porVolta[2][0] === porVolta[1][1] + porVolta[2][1], largura + ' px: as ' + (porVolta[1][1] + porVolta[2][1]) + ' sessões das voltas 1 e 2 ainda abrem (' + (porVolta[1][0] + porVolta[2][0]) + ')' + (ruins.length ? ' (' + ruins.filter(x => !/^u(2[89]|3\d)-/.test(x)).slice(0, 3).join(' / ') + ')' : ''));
    ok(porVolta[3][0] === porVolta[3][1], largura + ' px: as ' + porVolta[3][1] + ' sessões da volta 3 abrem (' + porVolta[3][0] + ')' + (ruins.length ? ' (' + ruins.slice(0, 3).join(' / ') + ')' : ''));
    ok(!A.fora.length, largura + ' px: ' + tot[1] + ' sessões sem pedido a terceiros' + (npecas ? ', e as ' + npecas + ' peças delas montadas' : ''));
    await A.fecha();
  }
});

await nav.close();
await srv.fecha();
console.log('\n' + (oks + falhas) + ' checagens: ' + oks + ' ok, ' + falhas + ' falha(s).' + (CAPTURAS ? ' ' + nCap + ' capturas em docs/aprendiz/capturas/v3/.' : ''));
if (falhas) { console.log('\nFalhas:\n- ' + lista.join('\n- ')); process.exit(1); }
console.log('TUDO OK');
