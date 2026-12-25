// Teste de navegador do Aprendiz (Playwright), com o servidor local que imita a Vercel (scripts/aprendiz-srv.mjs):
// o app em http://aprendiz.localhost:<porta>/ (o endereço próprio, com o middleware de verdade) e em
// http://localhost:<porta>/aprendiz (o mochilão). A rede fica interceptada: nenhum pedido sai para terceiros (as letras
// do Google respondem vazio; qualquer outro host é recusado e conta como falha).
//
// Cobre: os 8 modos em 390, 1280, 1440 e 1920 px, claro e escuro (sem erro, sem pedido a terceiros, sem rolagem
// lateral; no computador, painéis lado a lado na largura inteira); a Trilha com as quatro voltas (segmentado, "Hoje",
// lista das unidades com o ano, lentes e casos da volta 3, o laço da U34 à U1, a régua acesa); uma unidade da volta 3 inteira
// (aposta, sessões, jogo "jl" no Caderno › As lentes, cartões com relógio falso pelos sete degraus e a aposta no dia 21);
// a U34 (a aposta da U1 na porta, a tabela caso × lente, também a 1.280 e 1.440 px com a Trilha ao lado, as sete
// respostas, "E você?" e a volta à U1); os fios da última sessão recolhidos e os dois lados da U28; os brinquedos
// Troque a lente e Advogado do outro lado (o outro lado só depois da resposta); Lição de casa, Caderno e busca com a
// volta 3; as 8 cenas novas no banco de prova (exemplo e args de verdade, 390 e 1440, claro e escuro, com e sem
// movimento reduzido); sem internet nos dois endereços (service worker v9, as unidades, as lentes e as fotos
// guardadas); exportar, apagar e importar o Caderno com as respostas do jl; e todas as sessões das quatro voltas abrindo.
// K (volta 4, verbetes e entrada livre; tudo pelos dados, com 2 ou com 1.030 verbetes): a rota #/p/<id> e com seção em
// 390, 1280, 1440 e 1920, claro e escuro (painel ao lado do atlas no computador); o Voltar e o Esc de um ponto a outro;
// todos os verbetes abrindo com as seções do molde e as peças montadas; a busca pelo outro nome ("Hekate" acha Hécate;
// "Minerva" acha Atena quando ela existir), com duas letras trocadas e no texto; a Estante e "Estudar este ponto" no
// Atlas; Marcar como lido, Quero ver depois e nota; os cartões do verbete no Revisar com relógio falso pelos sete
// degraus; Caderno › Pontos; exportar e importar com os pontos; sem internet (o verbete aberto abre inteiro; o nunca
// aberto mostra o resumo do atlas; "Guardar" leva só os pontos abertos e as fotos deles).
//
// L (volta 4 na trilha, 24/12/2026): as quatro voltas no segmentado, a volta 4 com as 14 unidades (U35 a U48) e sem
// previstas, "Hoje" levando à U35, depois à U36 e, no fim, dizendo que a trilha inteira foi feita, as sessões de todas
// as unidades da volta 4 com as seções de verbete (390 e 1.440 px), o fim da U48, a Lição de casa, o Sobre e o fim da U34.
//
// M (iPhone, 25/12/2026; --so=iphone): no celular emulado (390 px, toque, isMobile), claro e escuro, em 13 rotas: nada
// passa da borda (getBoundingClientRect, fora das fileiras que rolam de propósito), todo campo com letra de 16 px ou mais
// (com menos, o Safari amplia a página), a faixa dos anos só no Atlas (e --regua-h 0 nas outras), os nomes da barra de
// baixo inteiros; a busca como tela própria (de 0 a 390, "Fechar", a janela de 470 px como com o teclado, a barra de baixo
// escondida, "Fechar" volta ao mesmo ponto da rolagem); a folha do Mais de borda a borda; a Legenda do Atlas inteira na
// tela; "Comparar com…" inteiro numa segunda linha; e, a 1.440 px, a faixa dos anos só na Trilha e no Atlas.
//
// N (ver maior, 25/12/2026; --so=visor): o visor (A.visor) a 390 e 1.440, claro e escuro: a foto do verbete na tela inteira
// (celular) ou numa janela de até 1.200 (computador), com a de 1280, legenda e crédito; "Fechar", Esc e o Voltar fecham sem
// mexer no endereço, na rolagem nem no histórico; o tamanho real; a peça levada ao visor (o mesmo nó, mais de 1.000 de
// largura) e devolvida, redesenhada; a página parada e o painel aberto; o mapa da margem, com + e −, e "Abrir no Atlas"; a
// tocha e o "Olhe de perto" da U1; a ficha de filme com "Visto"; e o botão em toda foto e toda peça das páginas abertas.
//
// Uso: node scripts/aprendiz.pw.mjs [--sem-capturas] [--so=modos,trilha,unidade,u34,brincar,outros,banco,offline,caderno,sessoes,volta4,verbetes,iphone,visor]
// Capturas (PNG reduzidos, até 30) em docs/aprendiz/capturas/v3/, as da seção K (até 24) em v4/ e as da L (até 16) em
// volta4/. Sai com código 1 se algo falhar.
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
    hasTouch: largura < 600, isMobile: !!o.movel, serviceWorkers: o.sw ? 'allow' : 'block', acceptDownloads: true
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
  ok(sw.headers.get('service-worker-allowed') === '/' && /var VERSAO = 'v9'/.test(await sw.text()), 'sw.js na versão v9, com Service-Worker-Allowed: /');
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
  secao('B. A Trilha com as quatro voltas, Hoje e a régua');
  let A = await abre('#/trilha', { largura: 1440 });
  await pronto(A.p, 'trilha');
  const seg = await A.p.$$eval('.tr-vseg button', bs => bs.map(b => [b.textContent, b.getAttribute('aria-pressed')]));
  ok(seg.length === 4 && seg[2][0] === 'Volta 3 · Os porquês' && seg[3][0] === 'Volta 4 · As cosmovisões e as grandes histórias' && seg[0][1] === 'true', 'o segmentado tem as quatro voltas e, sem nada feito, abre na volta 1 (' + seg.map(s => s[0]).join(' | ') + ')');
  const itens = await A.p.$$eval('.tr-caminho .tr-li', as => as.map(a => [a.getAttribute('href'), (a.querySelector('.tr-li-a') || {}).textContent || '']));
  ok(itens.length === UNIDADES.length && itens.every(x => x[1].trim()), 'a lista da esquerda tem as ' + UNIDADES.length + ' unidades, cada uma com o ano da âncora (' + itens.length + ')');
  ok(itens.slice(27, 34).map(x => x[0]).join() === V3.map(u => '#/u/' + u.id).join(), 'as sete da volta 3 na ordem, de U28 a U34');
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
  ok(await conta(A.p, '.tr-laco a[href="#/u/u01-mao-na-parede"]') === 1 && /terminam onde a trilha começou/.test(await texto(A.p, '.tr-laco')), 'depois da U34, o laço com o texto do fecho ("Os porquês terminam onde a trilha começou") e "Voltar à U1"');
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
  A = await abre('#/trilha', { largura: 390, estado: estado({ voltas: [1, 2, 3, 4] }) });
  await pronto(A.p, 'trilha');
  const proxTudo = await texto(A.p, '.tr-prox');
  ok(/Você fez todas as sessões da trilha/.test(proxTudo) && !/sendo escrit|já estão no ar/.test(proxTudo), 'com tudo feito (as quatro voltas inteiras no ar), "Hoje" diz que a trilha inteira foi feita, sem nada "sendo escrito"');
  ok(await lateral(A.p) <= 1, 'Trilha no celular, com as quatro voltas: sem rolagem lateral');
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
  const vs = await A.p.$$eval('.casa-voltas button', bs => bs.map(b => b.textContent + (b.getAttribute('aria-label') ? '=' + b.getAttribute('aria-label') : '')));
  ok(vs.join('|') === 'Todas|1=Volta 1: O mapa|2=Volta 2: As viagens|3=Volta 3: Os porquês|4=Volta 4: As cosmovisões e as grandes histórias' && /^Volta/.test(await texto(A.p, '.casa-voltas-l')), 'Lição de casa: filtro "Volta: Todas · 1 · 2 · 3 · 4", com o nome inteiro de cada volta no aria-label (' + vs.join(' | ') + ')');
  ok(await A.p.evaluate(() => new Set([...document.querySelectorAll('.casa-voltas button')].map(b => Math.round(b.getBoundingClientRect().top))).size === 1), 'o filtro de volta cabe numa linha na coluna da estante');
  await A.p.click('.casa-voltas button:nth-child(4)');
  await A.p.waitForTimeout(400);
  const est = await texto(A.p, '.casa-estante');
  const f3 = MIDIAS.filmes.filter(f => f.pedido_por.some(u => porId[u] && porId[u].volta === 3)).map(f => f.titulo);
  const f1 = MIDIAS.filmes.filter(f => f.pedido_por.length && f.pedido_por.every(u => porId[u] && porId[u].volta === 1)).map(f => f.titulo); // só os pedidos por unidade (um filme só de verbete não tem pedido_por)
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
  ok(/Volta 3, "Os porquês"/.test(sb) && /Volta 4, "As cosmovisões e as grandes histórias"/.test(sb) && /As quatro voltas estão abertas/.test(sb) && !/três voltas/.test(sb), 'Sobre fala das quatro voltas abertas');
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
  secao('H. Sem internet: service worker v9 nos dois endereços');
  const s2 = await inicia({ porta: 0 });
  const BASE2 = 'http://aprendiz.localhost:' + s2.porta, MOCH2 = 'http://localhost:' + s2.porta;
  // as fotos que as unidades pedem (as dos verbetes só entram com o ponto aberto: seção K)
  const imagens = new Set(MIDIAS.imagens.filter(i => (i.pedido_por || []).length || !Array.isArray(i.pedido_por_verbete)).map(i => i.arquivo)).size;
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
    ok(cx.ks.includes('aprendiz-casca-v9') && cx.unidades === UNIDADES.length && cx.lentes, nome + ': casca v9, as ' + UNIDADES.length + ' unidades e as lentes guardadas (' + cx.unidades + ')');
    ok(cx.img >= imagens, nome + ': as ' + imagens + ' fotos de 640 px das unidades guardadas (' + cx.img + ')');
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
  secao('J. Todas as sessões das quatro voltas abrem, no celular e no computador');
  for (const largura of [390, 1440]) {
    const A = await abre('#/trilha', { largura });
    await pronto(A.p, 'trilha');
    const porVolta = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0] }, ruins = [];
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
      // volta 4: as seções de verbete chegam depois (dados/v/<id>.json); espera todas antes de contar as peças
      if (abriu && await conta(A.p, '.un-sessao .bl-verbete')) { try { await A.p.waitForFunction(() => !document.querySelector('.un-sessao .vb-corpo[aria-busy]'), null, { timeout: 10000 }); } catch { /* conta abaixo */ } }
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
    ok(porVolta[1][0] + porVolta[2][0] === porVolta[1][1] + porVolta[2][1], largura + ' px: as ' + (porVolta[1][1] + porVolta[2][1]) + ' sessões das voltas 1 e 2 ainda abrem (' + (porVolta[1][0] + porVolta[2][0]) + ')' + (ruins.length ? ' (' + ruins.filter(x => !/^u(2[89]|[34]\d)-/.test(x)).slice(0, 3).join(' / ') + ')' : ''));
    ok(porVolta[3][0] === porVolta[3][1], largura + ' px: as ' + porVolta[3][1] + ' sessões da volta 3 abrem (' + porVolta[3][0] + ')' + (ruins.length ? ' (' + ruins.filter(x => /^u(2[89]|3[0-4])-/.test(x)).slice(0, 3).join(' / ') + ')' : ''));
    ok(porVolta[4][1] > 0 && porVolta[4][0] === porVolta[4][1], largura + ' px: as ' + porVolta[4][1] + ' sessões da volta 4 abrem, com as seções de verbete e as peças delas (' + porVolta[4][0] + ')' + (ruins.length ? ' (' + ruins.filter(x => /^u(3[5-9]|4\d)-/.test(x)).slice(0, 3).join(' / ') + ')' : ''));
    ok(!A.fora.length, largura + ' px: ' + tot[1] + ' sessões sem pedido a terceiros' + (npecas ? ', e as ' + npecas + ' peças delas montadas' : ''));
    await A.fecha();
  }
});

// =====================================================================================================================
// L. A volta 4 na trilha (24/12/2026): as quatro voltas no segmentado (numa linha no computador, em duas no celular), a
// volta 4 com as 14 unidades (U35, a porta, a U48, as convergências) e sem previstas, os cartões lado a lado no
// computador, "Hoje" levando à U35 e, depois dela, à U36, e dizendo que a trilha inteira foi feita no fim; as sessões de
// todas as unidades da volta 4, cada bloco "verbete" com a seção desenhada (em 390 e 1.440 px, sem erro e sem pedido para
// fora), "Abrir o verbete inteiro", a Lição de casa e o Sobre com a volta 4, e o fim da U34 que segue para a volta 4.
// Capturas em docs/aprendiz/capturas/volta4/.
const U4 = UNIDADES.filter(u => u.volta === 4);
const U35 = U4[0], U48 = U4[U4.length - 1];
const V4T = (ATLAS.trilha.voltas || []).find(v => v.n === 4);
let nCap5 = 0;
const CAP5 = path.join(RAIZ, 'docs/aprendiz/capturas/volta4');
if (CAPTURAS && faz('volta4')) { mkdirSync(CAP5, { recursive: true }); for (const f of readdirSync(CAP5)) if (f.endsWith('.png')) unlinkSync(path.join(CAP5, f)); }
async function captura5(p, nome) {
  if (!CAPTURAS || nCap5 >= 16) return;
  nCap5++;
  const bruto = path.join(TMP, 'v5-' + nome + '.png'), fim = path.join(CAP5, nome + '.png');
  await p.screenshot({ path: bruto });
  if (temConvert && spawnSync('convert', [bruto, '-resize', '1280x>', '-strip', '-colors', '256', '-define', 'png:compression-level=9', fim]).status === 0) return;
  renameSync(bruto, fim);
}
if (faz('volta4')) await seguro('volta4', async () => {
  secao('L. A volta 4: as quatro voltas, as ' + U4.length + ' unidades (U35 a U48), Hoje, as sessões de todas elas com os verbetes, Lição de casa, Sobre e o fim da U34');
  if (!ok(U4.length === 14 && !!V4T && V4T.aberta && JSON.stringify(V4T.unidades) === JSON.stringify(U4.map(u => u.id)) && !(V4T.previstas || []).length && U35.id === 'u35-muitos-nomes' && U48.id === 'u48-convergencias', 'a volta 4 está aberta no atlas, com as 14 unidades, da U35 à U48, e sem previstas (' + U4.length + ')')) return;
  const UD = Object.fromEntries(U4.map(u => [u.id, le('aprendiz/dados/u/' + u.id + '.json')]));
  const U35D = UD[U35.id];
  const tituloSecao = (no, sec) => { const n = ATLAS.nos.find(x => x.id === no), m = n && ATLAS.moldes && ATLAS.moldes[n.molde], s = m && (m.secoes || []).find(x => x.id === sec); return s ? s.titulo : ((le('aprendiz/dados/v/' + no + '.json').secoes || []).find(x => x.id === sec) || {}).titulo; };
  const hrefs4 = U4.map(u => '#/u/' + u.id);
  // o segmentado: as quatro voltas numa linha a partir de 640 px, em duas no celular, com a mesma altura, sem rolagem lateral
  for (const [largura, tema] of [[390, 'claro'], [1280, 'escuro'], [1440, 'claro'], [1920, 'escuro']]) {
    const A = await abre('#/trilha', { largura, tema });
    await pronto(A.p, 'trilha');
    const f = await A.p.evaluate(() => {
      const bs = [...document.querySelectorAll('.tr-vseg button')], rs = bs.map(b => b.getBoundingClientRect()), g = document.querySelector('.tr-vseg');
      return { n: bs.length, linhas: new Set(rs.map(r => Math.round(r.top))).size, alturas: new Set(rs.map(r => Math.round(r.height))).size, larg: g ? g.getBoundingClientRect().width : 0, cabe: rs.every(r => r.right <= innerWidth + 0.5 && r.left >= -0.5) };
    });
    const lat = await lateral(A.p);
    ok(f.n === 4 && f.cabe && lat <= 1 && f.linhas === (largura < 640 ? 2 : 1) && f.alturas === 1, largura + ' px, ' + tema + ': as quatro voltas no segmentado, ' + (largura < 640 ? 'em duas linhas' : 'numa linha só') + ', com a mesma altura e sem rolagem lateral (' + f.linhas + ' linha(s) em ' + Math.round(f.larg) + ' px)');
    await A.p.click('.tr-vseg button:nth-child(4)');
    await A.p.waitForTimeout(300);
    const v4 = await A.p.evaluate(() => {
      const cs = [...document.querySelectorAll('.tr-volta .tr-cartao')];
      return {
        t: (document.querySelector('#tr-volta-t') || {}).textContent, k: (document.querySelector('.tr-volta > .k') || {}).textContent || '',
        cartoes: cs.map(a => a.getAttribute('href')), colunas: new Set(cs.map(a => Math.round(a.getBoundingClientRect().left))).size,
        prev: document.querySelectorAll('.tr-volta .tr-prev, .tr-volta .tr-prev-l li').length,
        nota: (document.querySelector('.tr-volta .tr-volta-nota') || {}).textContent || ''
      };
    });
    ok(v4.t === V4T.titulo && v4.cartoes.join() === hrefs4.join() && !v4.prev && /Volta 4 de 4 · 14 unidades/.test(v4.k) && !/previst/.test(v4.k) && /U35/.test(v4.nota) && /U48/.test(v4.nota) && !/vêm depois/.test(v4.nota), largura + ' px: tocar em "Volta 4" mostra as ' + v4.cartoes.length + ' unidades, da U35 à U48, sem previstas, e a nota diz qual é a porta e qual fecha a volta (' + v4.k + ')');
    if (largura >= 1280) ok(v4.colunas >= 2, largura + ' px: os cartões da volta 4 lado a lado, em ' + v4.colunas + ' colunas');
    ok(await lateral(A.p) <= 1, largura + ' px: a volta 4 aberta, sem rolagem lateral');
    if (largura >= 1280) {
      const cam = await A.p.evaluate(hs => ({ comAno: hs.filter(h => { const a = document.querySelector('.tr-caminho .tr-li[href="' + h + '"] .tr-li-a'); return a && a.textContent.trim(); }).length, prev: document.querySelectorAll('.tr-caminho .tr-prev-d').length }), hrefs4);
      ok(cam.comAno === hrefs4.length && !cam.prev, largura + ' px: no caminho, a volta 4 lista as ' + cam.comAno + ' unidades, cada uma com o ano da âncora, e nenhuma prevista');
    }
    ok(!A.erros.length && !A.fora.length, largura + ' px: Trilha com a volta 4 sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    if (largura === 1440 || largura === 390) await captura5(A.p, 'trilha-volta4-' + largura + '-' + tema);
    await A.fecha();
  }
  // "Hoje": com as voltas 1 a 3 feitas, a Trilha abre na volta 4 e sugere a U35; "Começar" abre a porta
  let A = await abre('#/trilha', { largura: 1440, estado: estado({ voltas: [1, 2, 3] }) });
  await pronto(A.p, 'trilha');
  const prox = await texto(A.p, '.tr-prox');
  ok((await texto(A.p, '#tr-volta-t')) === V4T.titulo && /Unidade 35/.test(prox) && /volta 4/.test(prox), 'com as voltas 1, 2 e 3 feitas, a Trilha abre na volta 4 e "Hoje" sugere a U35 (' + prox.slice(0, 80) + ')');
  await A.p.click('.tr-prox .bt.pri');
  ok(await esperaTexto(A.p, '.un-s-cab h2', new RegExp('^' + U35D.sessoes[0].titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')), '"Começar" abre a primeira sessão da U35');
  await A.fecha();
  // depois da U35, "Hoje" sugere a U36; com as quatro voltas feitas, diz que a trilha inteira foi feita (nada "sendo escrito")
  A = await abre('#/trilha', { largura: 1440, estado: estado({ voltas: [1, 2, 3], unidades: { [U35.id]: 'todas' } }) });
  await pronto(A.p, 'trilha');
  const prox36 = await texto(A.p, '.tr-prox');
  ok(new RegExp('Unidade ' + U4[1].n).test(prox36) && prox36.includes(U4[1].titulo), 'com a U35 feita, "Hoje" sugere a U' + U4[1].n + ' (' + prox36.slice(0, 80) + ')');
  await A.fecha();
  A = await abre('#/trilha', { largura: 1440, estado: estado({ voltas: [1, 2, 3, 4] }) });
  await pronto(A.p, 'trilha');
  const proxFim = await texto(A.p, '.tr-prox');
  ok(/Você fez todas as sessões da trilha/.test(proxFim) && !/sendo escrit/.test(proxFim), 'com as quatro voltas feitas, "Hoje" diz que a trilha inteira foi feita (' + proxFim.slice(0, 80) + ')');
  await A.fecha();

  // as sessões de todas as unidades da volta 4, em 390 e 1440: cada bloco "verbete" desenha a seção pedida, com o título e o link certos
  let nVb = 0, nSes = 0;
  for (const [largura, tema] of [[390, 'escuro'], [1440, 'claro']]) {
    const B = await abre('#/u/' + U35.id + '/' + U35D.sessoes[0].id, { largura, tema });
    await pronto(B.p, 'unidade');
    const ruins = [];
    let nS = 0;
    for (const u of U4) for (const s of UD[u.id].sessoes) {
      nS++;
      const antes = B.erros.length;
      await vaiA(B.p, '#/u/' + u.id + '/' + s.id);
      let abriu = false;
      try { await B.p.waitForFunction(([id, t]) => { const e = document.querySelector('.un-s-cab h2'); return !!e && e.textContent === t && location.hash.indexOf('#/u/' + id + '/') === 0; }, [u.id, s.titulo], { timeout: 12000 }); abriu = true; } catch { /* conta abaixo */ }
      const pedidos = s.blocos.filter(b => b.t === 'verbete').map(b => ({ no: b.no, secao: b.secao, titulo: tituloSecao(b.no, b.secao) }));
      let vb = { n: 0, prontos: 0, certos: 0, vazias: 0 };
      if (abriu && pedidos.length) {
        try { await B.p.waitForFunction(n => document.querySelectorAll('.un-sessao .bl-verbete').length === n && !document.querySelector('.un-sessao .vb-corpo[aria-busy]'), pedidos.length, { timeout: 12000 }); } catch { /* conta abaixo */ }
        if (largura >= 1280) { await B.p.evaluate(async () => { for (const e of document.querySelectorAll('.un-sessao .vb-corpo .bl-peca-alvo')) { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 150)); } }); await B.p.waitForTimeout(400); }
        vb = await B.p.evaluate(ps => {
          const els = [...document.querySelectorAll('.un-sessao .bl-verbete')];
          return {
            n: els.length, prontos: els.filter(e => e.querySelector('.vb-corpo .vb-b')).length,
            certos: els.filter((e, i) => ps[i] && e.dataset.no === ps[i].no && e.dataset.secao === ps[i].secao && !!e.querySelector('a[href="#/p/' + ps[i].no + '/' + ps[i].secao + '"]') && (e.querySelector('.vb-sec') || {}).textContent === ps[i].titulo).length,
            vazias: document.querySelectorAll('.un-sessao .vb-corpo .bl-peca-alvo.vazia').length
          };
        }, pedidos);
        nVb += vb.prontos;
      }
      const lat = largura < 600 ? await lateral(B.p) : 0;
      if (!abriu || B.erros.length > antes || lat > 1 || vb.n !== pedidos.length || vb.prontos !== pedidos.length || vb.certos !== pedidos.length || vb.vazias)
        ruins.push(u.id + '/' + s.id + (abriu ? '' : ' não abriu') + (lat > 1 ? ' rolagem lateral' : '') + (vb.n !== pedidos.length ? ' ' + vb.n + ' de ' + pedidos.length + ' verbetes' : '') + (vb.prontos !== pedidos.length ? ' ' + vb.prontos + ' desenhados' : '') + (vb.certos !== pedidos.length ? ' ' + vb.certos + ' certos' : '') + (vb.vazias ? ' ' + vb.vazias + ' peça(s) vazia(s)' : '') + (B.erros.length > antes ? ' ' + B.erros[antes] : ''));
      const cap = (largura === 1440 && ((u === U35 && s.id === 's2') || (u === U48 && s.id === 's3'))) || (largura === 390 && ((u === U35 && s.id === 's6') || (u === U4[6] && s.id === 's2')));
      if (pedidos.length && cap) { await B.p.evaluate(() => { const e = document.querySelector('.un-sessao .bl-verbete'); if (e) e.scrollIntoView({ block: 'start' }); const pn = document.getElementById('painel'); if (pn && pn.scrollTop) pn.scrollTop -= 60; }); await B.p.waitForTimeout(300); await captura5(B.p, u.id.slice(0, 3) + '-' + s.id + '-verbete-' + largura + '-' + tema); }
    }
    nSes = nS;
    ok(!ruins.length, largura + ' px, ' + tema + ': as ' + nS + ' sessões das ' + U4.length + ' unidades da volta 4 abrem sem erro e sem rolagem lateral, e cada bloco "verbete" desenha a seção pedida, com o título e o link certos' + (ruins.length ? ' (' + ruins.slice(0, 6).join(' / ') + (ruins.length > 6 ? ' e mais ' + (ruins.length - 6) : '') + ')' : ''));
    ok(!B.fora.length, largura + ' px: as unidades da volta 4 sem pedido a terceiros' + (B.fora.length ? ' (' + [...new Set(B.fora)].join(', ') + ')' : ''));
    if (largura === 1440) {
      // "Abrir o verbete inteiro" leva à página do ponto, na mesma seção
      const p0 = U35D.sessoes.flatMap(s => s.blocos.map(b => ({ s: s.id, b }))).find(x => x.b.t === 'verbete');
      await vaiA(B.p, '#/u/' + U35.id + '/' + p0.s);
      await B.p.waitForSelector('.un-sessao .bl-verbete .vb-pe a', { timeout: 12000 }).catch(() => null);
      await B.p.click('.un-sessao .bl-verbete .vb-pe a');
      let foi = false;
      try { await B.p.waitForSelector('#pt-s-' + p0.b.secao, { timeout: 12000 }); foi = true; } catch { /* conta abaixo */ }
      ok(foi && /#\/p\//.test(await B.p.evaluate(() => location.hash)), '"Abrir o verbete inteiro" abre a página do ponto (' + p0.b.no + '), na seção ' + p0.b.secao);
    }
    await B.fecha();
  }
  ok(nVb > 0, 'as seções de verbete das ' + nSes + ' sessões da volta 4 desenhadas nas duas larguras: ' + nVb);
  // o fim da U48: a última sessão termina no "escreva", sem laço nem "O fim da volta"
  {
    const ult = UD[U48.id].sessoes[UD[U48.id].sessoes.length - 1];
    const C = await abre('#/u/' + U48.id + '/' + ult.id, { largura: 1440 });
    await pronto(C.p, 'unidade');
    const f48 = await C.p.evaluate(() => ({ escreva: document.querySelectorAll('.un-sessao .bl-jogo.jogo-escreva textarea').length, fecho: document.querySelectorAll('.bl-fecho-fim').length }));
    ok(f48.escreva >= 1 && !f48.fecho && !C.erros.length, 'a última sessão da U48 termina no "escreva", sem o laço de outra volta, sem erro');
    await C.fecha();
  }
  // sem o verbete (o arquivo não chega): o resumo do ponto e "Tentar de novo", sem erro
  {
    const C = await abre(null, { largura: 1440 });
    await C.ctx.route(/\/dados\/v\/[a-z0-9-]+\.json/, r => r.fulfill({ status: 503, body: '' }));
    const s1 = U35D.sessoes.find(s => s.blocos.some(b => b.t === 'verbete'));
    await C.p.goto(APP + '/#/u/' + U35.id + '/' + s1.id);
    await pronto(C.p, 'unidade');
    const falhou = await esperaTexto(C.p, '.un-sessao .bl-verbete', /não abriu agora/, 12000);
    ok(falhou && await conta(C.p, '.un-sessao .bl-verbete .vb-corpo button') >= 1 && !C.erros.filter(e => !/503|Failed to load resource/.test(e)).length, 'sem o arquivo do verbete, o bloco mostra o resumo do ponto e "Tentar de novo", sem erro');
    await C.fecha();
  }

  // Lição de casa: "Volta: Todas · 1 · 2 · 3 · 4" numa linha, no celular e no computador; a volta 4 mostra os filmes das
  // 14 unidades, agrupados por unidade, na ordem da trilha
  const ids4 = new Set(U4.map(u => u.id));
  const f4 = MIDIAS.filmes.filter(f => (f.pedido_por || []).some(id => ids4.has(id))).map(f => f.titulo);
  const grupos4 = U4.filter(u => MIDIAS.filmes.concat(MIDIAS.livros).some(m => (m.pedido_por || []).includes(u.id))).map(u => u.n + ' · ' + (u.curto || u.titulo));
  for (const largura of [390, 1440]) {
    const D = await abre('#/casa', { largura });
    await pronto(D.p, 'casa');
    const linha = await D.p.evaluate(() => new Set([...document.querySelectorAll('.casa-voltas button')].map(b => Math.round(b.getBoundingClientRect().top))).size);
    ok(linha === 1 && await lateral(D.p) <= 1, largura + ' px: o filtro de volta da Lição de casa, com quatro voltas, cabe numa linha, sem rolagem lateral');
    await D.p.click('.casa-voltas button[aria-label^="Volta 4"]');
    await D.p.waitForTimeout(400);
    const est = await texto(D.p, '.casa-estante');
    const gs = await D.p.$$eval('.casa-estante .casa-grupo', l => l.map(x => x.textContent.trim()));
    const falta = f4.filter(x => !est.includes(x));
    ok(f4.length > 0 && !falta.length && gs.join('|') === grupos4.join('|'), largura + ' px: com a volta 4, a estante mostra os ' + f4.length + ' filmes das unidades dela, agrupados pelas ' + gs.length + ' unidades, na ordem da trilha' + (falta.length ? ' (faltam ' + falta.slice(0, 3).join(', ') + ')' : '') + (gs.join('|') !== grupos4.join('|') ? ' (grupos: ' + gs.slice(0, 4).join(', ') + '…)' : ''));
    ok(await lateral(D.p) <= 1, largura + ' px: a Lição de casa da volta 4 sem rolagem lateral');
    if (largura === 1440) await captura5(D.p, 'casa-volta4-1440-claro');
    await D.fecha();
  }
  // Sobre no celular e no computador: a volta 4 com as 14 unidades, a porta e o fim, sem previstas, e as quatro voltas abertas
  for (const [largura, tema] of [[390, 'escuro'], [1440, 'claro']]) {
    A = await abre('#/sobre', { largura, tema });
    await pronto(A.p, 'sobre');
    const sb = await texto(A.p, '#modo-sobre');
    ok(/Volta 4, "As cosmovisões e as grandes histórias"/.test(sb) && /14 unidades/.test(sb) && sb.includes('A U35, "' + U35.titulo + '", é a porta, e a U48, "' + U48.titulo + '", fecha a volta.') && !/previstas/.test(sb) && /As quatro voltas estão abertas/.test(sb) && !/três voltas/.test(sb) && await lateral(A.p) <= 1, 'Sobre (' + largura + ' px): a volta 4 com as 14 unidades, a porta (U35) e o fim (U48), sem previstas, e "As quatro voltas estão abertas"');
    await A.fecha();
  }
  // o fim da U34: "O fim da volta 3", a volta à U1 e o caminho para a volta 4
  A = await abre('#/u/u34-boyer/s7', { largura: 1440 });
  await pronto(A.p, 'unidade');
  const fimU34 = await A.p.evaluate(() => { const f = document.querySelector('.bl-fecho-fim'); return f ? { k: (f.querySelector('.k') || {}).textContent, seg: (f.querySelector('.fecho-seg a') || {}).getAttribute ? f.querySelector('.fecho-seg a').getAttribute('href') : null, t: f.textContent } : null; });
  ok(!!fimU34 && fimU34.k === 'O fim da volta 3' && fimU34.seg === '#/u/' + U35.id && /volta 4/.test(fimU34.t) && /terminam onde a trilha começou/.test(fimU34.t), 'o fim da U34 diz "O fim da volta 3", volta à mão na parede e segue para a volta 4 (U35)');
  await A.fecha();
});

// =====================================================================================================================
// K. Verbetes e entrada livre (volta 4). Tudo sai dos dados: funciona com os 2 exemplos, com 300 e com 1.030 verbetes.
const VERBETES = ATLAS.nos.filter(n => n.verbete);
const VB = Object.fromEntries(VERBETES.map(n => [n.id, le('aprendiz/dados/v/' + n.id + '.json')]));
// o ponto da vitrine: Hécate quando existe; senão o primeiro completo; senão o primeiro
const V0 = VERBETES.find(n => n.id === 'hecate') || VERBETES.find(n => n.verbete === 'completo') || VERBETES[0];
// um segundo ponto com verbete (para o Voltar de um ponto a outro e o "nunca aberto" sem rede)
const V1 = VERBETES.find(n => n.id === 'demeter' && n !== V0) || VERBETES.find(n => n !== V0);
const normaliza = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
let nCap4 = 0;
const CAP4 = path.join(RAIZ, 'docs/aprendiz/capturas/v4');
if (CAPTURAS && faz('verbetes')) { mkdirSync(CAP4, { recursive: true }); if (!SO.length || SO.includes('verbetes')) for (const f of readdirSync(CAP4)) if (f.endsWith('.png')) unlinkSync(path.join(CAP4, f)); }
async function captura4(p, nome, opcoes = {}) {
  if (!CAPTURAS || nCap4 >= 24) return;
  nCap4++;
  const bruto = path.join(TMP, 'v4-' + nome + '.png'), fim = path.join(CAP4, nome + '.png');
  await p.screenshot({ path: bruto, ...opcoes });
  if (temConvert && spawnSync('convert', [bruto, '-resize', '1280x>', '-strip', '-colors', '256', '-define', 'png:compression-level=9', fim]).status === 0) return;
  renameSync(bruto, fim);
}
/** espera a página do ponto: o modo à vista, o título e (com verbete) as seções */
async function prontoPonto(p, id, ms = 20000) {
  try {
    await p.waitForFunction(([i, comV]) => {
      const s = document.getElementById('modo-ponto'); if (!s || s.hidden) return false;
      const h1 = s.querySelector('h1'); if (!h1 || !h1.textContent.trim()) return false;
      return comV ? s.querySelectorAll('.pt-sec').length > 0 || /abre com internet/.test(s.textContent) : true;
    }, [id, !!(ATLAS.nos.find(n => n.id === id) || {}).verbete], { timeout: ms });
    await p.waitForTimeout(350);
    return true;
  } catch { return false; }
}
const ladoALado = p => p.evaluate(() => {
  const a = document.getElementById('conteudo').getBoundingClientRect(), b = document.getElementById('painel').getBoundingClientRect();
  return { ok: a.width > 200 && b.width > 400 && b.left >= a.right - 2 && (b.right - a.left) / innerWidth > 0.9, conteudo: Math.round(a.width), painel: Math.round(b.width) };
});
/** a busca do topo: no celular, primeiro o botão da lupa; devolve os títulos dos resultados */
async function buscaTopo(p, q, largura) {
  if (largura < 900 && !(await p.evaluate(() => document.documentElement.classList.contains('busca-aberta')))) await p.click('#bt-busca');
  await p.fill('#busca', q);
  try { await p.waitForFunction(() => { const r = document.getElementById('busca-res'); return r && !r.hidden && r.querySelector('.busca-op'); }, null, { timeout: 4000 }); } catch { /* sem resultado */ }
  await p.waitForTimeout(150);
  return p.evaluate(() => [...document.querySelectorAll('#busca-res .busca-op')].map(o => ({ t: (o.querySelector('.busca-op-tit') || {}).textContent || '', k: (o.querySelector('.busca-k') || {}).textContent || '', s: (o.querySelector('.busca-op-s') || {}).textContent || '' })));
}

if (faz('verbetes')) await seguro('verbetes', async () => {
  secao('K. Verbetes e entrada livre: ' + VERBETES.length + ' ponto(s) com verbete');
  if (!ok(VERBETES.length > 0 && V0 && VB[V0.id], 'há pelo menos um verbete no atlas (' + VERBETES.map(n => n.id).slice(0, 6).join(', ') + (VERBETES.length > 6 ? '…' : '') + ')')) return;
  const sec2 = (VB[V0.id].secoes[1] || VB[V0.id].secoes[0]).id;
  ok((await pede(APP + '/aprendiz/dados/v/' + V0.id + '.json')).status === 200 && (await pede(APP + '/aprendiz/dados/estante.json')).status === 200, 'dados/v/' + V0.id + '.json e dados/estante.json publicados');

  // K1. a rota #/p/<id> em 390, 1280, 1440 e 1920, claro e escuro
  for (const largura of [390, 1280, 1440, 1920]) for (const tema of ['claro', 'escuro']) {
    const A = await abre('#/p/' + V0.id, { largura, tema });
    const pr = await prontoPonto(A.p, V0.id);
    const info = await A.p.evaluate(() => ({
      modo: document.documentElement.getAttribute('data-modo'), painel: !document.getElementById('painel').hidden,
      h1: (document.querySelector('#modo-ponto h1') || {}).textContent || '', secoes: document.querySelectorAll('#modo-ponto .pt-sec').length,
      indice: document.querySelectorAll('#modo-ponto .pt-ind-a').length, daqui: !!document.querySelector('#pt-daqui'), lido: !!document.querySelector('#modo-ponto .pt-lido-topo')
    }));
    const lat = await lateral(A.p);
    const lado = largura >= 1280 ? await ladoALado(A.p) : { ok: true };
    const prob = [];
    if (!pr) prob.push('não abriu');
    if (info.modo !== 'p' || !info.painel) prob.push('fora do painel (' + info.modo + ')');
    if (info.h1.trim() !== V0.titulo) prob.push('título "' + info.h1 + '"');
    if (info.secoes !== VB[V0.id].secoes.length || info.indice !== info.secoes) prob.push(info.secoes + ' seções, ' + info.indice + ' no índice');
    if (!info.daqui || !info.lido) prob.push('sem Daqui para onde ou Marcar como lido');
    if (lat > 1) prob.push('rolagem lateral de ' + lat + ' px');
    if (!lado.ok) prob.push('no computador, o painel não fica ao lado do atlas na largura inteira (' + lado.conteudo + ' + ' + lado.painel + ')');
    if (A.erros.length) prob.push(A.erros.slice(0, 2).join(' | '));
    if (A.fora.length) prob.push('pedidos a terceiros: ' + [...new Set(A.fora)].join(', '));
    ok(!prob.length, largura + ' px, ' + tema + ': #/p/' + V0.id + ' abre a página do ponto (' + info.secoes + ' seções, índice, Daqui para onde)' + (largura >= 1280 ? ', ao lado do atlas' : '') + (prob.length ? ' (' + prob.join('; ') + ')' : ''));
    if ((largura === 1440 && tema === 'claro') || (largura === 390 && tema === 'escuro') || (largura === 1920 && tema === 'escuro') || (largura === 1280 && tema === 'claro')) await captura4(A.p, 'ponto-' + V0.id + '-' + largura + '-' + tema);
    await A.fecha();
  }
  // com seção, o link mandado e o Voltar
  {
    const A = await abre('#/p/' + V0.id + '/' + sec2, { largura: 1440 });
    await prontoPonto(A.p, V0.id);
    await A.p.waitForTimeout(900);
    const vis = await A.p.evaluate(s => { const e = document.getElementById('pt-s-' + s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top < 320 && r.bottom > 0; }, sec2);
    ok(vis && new RegExp('^#/p/' + V0.id + '/' + sec2).test(await A.p.evaluate(() => location.hash)), 'link direto #/p/' + V0.id + '/' + sec2 + ' abre a página já na seção');
    ok(await A.p.evaluate(() => document.documentElement.getAttribute('data-base') === 'atlas' || !!document.querySelector('#modo-atlas:not([hidden])')), 'link mandado direto a um ponto: o Atlas fica ao lado');
    await A.fecha();
    const B = await abre('#/trilha', { largura: 1440 });
    await pronto(B.p, 'trilha');
    await vaiA(B.p, '#/p/' + V0.id); await prontoPonto(B.p, V0.id);
    if (V1) { await vaiA(B.p, '#/p/' + V1.id); await prontoPonto(B.p, V1.id); }
    await B.p.goBack(); await B.p.waitForTimeout(700);
    const v1 = await B.p.evaluate(() => ({ modo: document.documentElement.getAttribute('data-modo'), h: location.hash }));
    if (V1) {
      ok(v1.modo === 'p' && new RegExp('^#/p/' + V0.id).test(v1.h), 'o Voltar do navegador, de um ponto a outro, volta ao ponto anterior (' + v1.h + ')');
      await B.p.goBack(); await B.p.waitForTimeout(700);
    }
    const v2 = await B.p.evaluate(() => ({ modo: document.documentElement.getAttribute('data-modo'), painel: document.getElementById('painel').hidden, h: location.hash }));
    ok(v2.modo === 'trilha' && v2.painel, 'o Voltar, no fim, fecha o ponto e volta à Trilha (' + v2.h + ')');
    await vaiA(B.p, '#/p/' + V0.id); await prontoPonto(B.p, V0.id);
    await B.p.keyboard.press('Escape'); await B.p.waitForTimeout(700);
    ok(await B.p.evaluate(() => document.documentElement.getAttribute('data-modo') === 'trilha'), 'Esc fecha o ponto');
    await B.p.goto(APP + '/#/p'); await B.p.waitForTimeout(700);
    ok(await B.p.evaluate(() => location.hash === '#/atlas'), '#/p sem id vai ao Atlas');
    ok(!B.erros.length && !B.fora.length, 'rota e Voltar: sem erro e sem pedido a terceiros' + (B.erros.length ? ' (' + B.erros[0] + ')' : ''));
    await B.fecha();
  }

  // K2. todos os verbetes abrem, com as seções do molde e as peças montadas (no celular e no computador)
  for (const largura of [390, 1440]) {
    const A = await abre('#/atlas', { largura });
    await pronto(A.p, 'atlas');
    const ruins = []; let npecas = 0;
    for (const n of VERBETES) {
      const antes = A.erros.length;
      await vaiA(A.p, '#/p/' + n.id);
      let abriu = false;
      try { await A.p.waitForFunction(([t, k]) => { const s = document.getElementById('modo-ponto'); const h = s && s.querySelector('h1'); return h && h.textContent.trim() === t && s.querySelectorAll('.pt-sec').length === k; }, [n.titulo, VB[n.id].secoes.length], { timeout: 12000 }); abriu = true; } catch { /* conta abaixo */ }
      let vazias = 0;
      if (abriu && largura >= 1280 && await conta(A.p, '#modo-ponto .bl-peca-alvo')) {
        npecas += await A.p.evaluate(async () => { const l = [...document.querySelectorAll('#modo-ponto .bl-peca-alvo')]; for (const e of l) { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 150)); } return l.length; });
        try { await A.p.waitForFunction(() => !document.querySelector('#modo-ponto .bl-peca-alvo.carregando'), null, { timeout: 6000 }); } catch { /* conta abaixo */ }
        vazias = await conta(A.p, '#modo-ponto .bl-peca-alvo.vazia, #modo-ponto .bl-peca-alvo.carregando');
      }
      const lat = largura < 600 ? await lateral(A.p) : 0;
      if (!abriu || A.erros.length > antes || lat > 1 || vazias) ruins.push(n.id + (abriu ? '' : ' não abriu') + (lat > 1 ? ' rolagem lateral' : '') + (vazias ? ' ' + vazias + ' peça(s) vazia(s)' : '') + (A.erros.length > antes ? ' ' + A.erros[antes] : ''));
    }
    ok(!ruins.length, largura + ' px: os ' + VERBETES.length + ' verbetes abrem com as seções do molde, sem erro' + (largura >= 1280 ? ' e com as ' + npecas + ' peça(s) montada(s)' : ', sem rolagem lateral') + (ruins.length ? ' (' + ruins.slice(0, 4).join(' / ') + ')' : ''));
    ok(!A.fora.length, largura + ' px: os verbetes sem pedido a terceiros');
    await A.fecha();
  }

  // K3. a busca: por nome alternativo, com erro de uma letra e no texto
  for (const largura of [390, 1280, 1440, 1920]) for (const tema of ['claro', 'escuro']) {
    const A = await abre('#/trilha', { largura, tema });
    await pronto(A.p, 'trilha');
    const prob = [];
    if (V0.id === 'hecate') {
      const r = await buscaTopo(A.p, 'Hekate', largura);
      if (!r[0] || r[0].t !== 'Hécate') prob.push('"Hekate" deu ' + (r[0] ? r[0].t : 'nada'));
      else if (!/Deus ou ser/.test(r[0].k) || !/completo · 15 a 20 min/.test(r[0].k)) prob.push('o resultado não diz o tipo e o tamanho (' + r[0].k + ')');
    }
    const atena = ATLAS.nos.find(n => n.id === 'atena' && n.verbete);
    if (atena) { const r = await buscaTopo(A.p, 'Minerva', largura); if (!r.slice(0, 3).some(x => x.t === atena.titulo)) prob.push('"Minerva" não achou Atena'); }
    const lat = await lateral(A.p);
    if (lat > 1) prob.push('rolagem lateral de ' + lat + ' px');
    if (A.erros.length) prob.push(A.erros[0]);
    ok(!prob.length, largura + ' px, ' + tema + ': a busca acha pelo outro nome' + (V0.id === 'hecate' ? ' ("Hekate" → Hécate, com tipo e tamanho)' : '') + (atena ? ' e "Minerva" → Atena' : '') + (prob.length ? ' (' + prob.join('; ') + ')' : ''));
    if ((largura === 390 && tema === 'claro') || (largura === 1440 && tema === 'escuro')) await captura4(A.p, 'busca-' + largura + '-' + tema);
    await A.fecha();
  }
  if (!ATLAS.nos.some(n => n.id === 'atena' && n.verbete)) console.log('       (Atena ainda não tem verbete: a busca por "Minerva" entra sozinha quando ela chegar)');
  {
    const A = await abre('#/trilha', { largura: 1440 });
    await pronto(A.p, 'trilha');
    // cada verbete (até 80, sorteados de forma fixa) acha pelo primeiro outro nome escrito em letras latinas, com uma letra trocada também
    const amostra = VERBETES.filter((n, i) => VERBETES.length <= 80 || i % Math.ceil(VERBETES.length / 80) === 0);
    const ruins = []; let n2 = 0;
    for (const n of amostra) {
      const nome = (n.nomes || []).find(x => normaliza(x).length >= 4 && !normaliza(n.titulo).includes(normaliza(x)));
      if (!nome) continue;
      n2++;
      const r = await buscaTopo(A.p, nome, 1440);
      if (!r.slice(0, 8).some(x => x.t === n.titulo)) ruins.push(n.id + ' por "' + nome + '"');
      // duas letras trocadas na palavra mais longa do nome, e o nome inteiro na busca (como alguém digitaria "Grande Dliúvio")
      const pals = normaliza(nome).split(' ');
      const k = pals.reduce((m, x, i) => x.length > pals[m].length ? i : m, 0);
      const w = pals[k];
      if (w.length >= 5) {
        const errado = pals.map((x, i) => i === k ? w.slice(0, 2) + w[3] + w[2] + w.slice(4) : x).join(' ');
        const r2 = await buscaTopo(A.p, errado, 1440);
        if (!r2.slice(0, 8).some(x => x.t === n.titulo)) ruins.push(n.id + ' por "' + errado + '"');
      }
    }
    ok(!ruins.length, 'a busca acha ' + n2 + ' verbete(s) pelo outro nome e com duas letras trocadas' + (ruins.length ? ' (' + ruins.slice(0, 5).join(', ') + ')' : ''));
    if (V0.id === 'hecate') {
      const r = await buscaTopo(A.p, 'macbeth', 1440);
      let achou = r.some(x => x.t === 'Hécate' && /no texto/.test(x.k + x.s));
      if (!achou) try { await A.p.waitForFunction(() => [...document.querySelectorAll('#busca-res .busca-op')].some(o => /Hécate/.test(o.textContent) && /achado no texto/.test(o.textContent)), null, { timeout: 5000 }); achou = true; } catch { /* segue */ }
      ok(achou, '"macbeth" (só no texto do verbete) acha Hécate pelo busca-texto.json, marcada "achado no texto"');
    }
    await A.p.fill('#busca', V0.titulo); await A.p.waitForTimeout(400);
    await A.p.press('#busca', 'Enter');
    ok(await prontoPonto(A.p, V0.id) && new RegExp('^#/p/' + V0.id).test(await A.p.evaluate(() => location.hash)), 'Enter no primeiro resultado abre a página do ponto');
    ok(!A.erros.length && !A.fora.length, 'busca: sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }

  // K4. a Estante e o Atlas com "Estudar este ponto"
  const EST = le('aprendiz/dados/estante.json');
  for (const largura of [390, 1280, 1440, 1920]) for (const tema of ['claro', 'escuro']) {
    const A = await abre('#/atlas?v=estante', { largura, tema });
    let pr = true; try { await A.p.waitForSelector('.at-est-col', { timeout: 15000 }); await A.p.waitForTimeout(400); } catch { pr = false; }
    const e = await A.p.evaluate(() => ({ cols: document.querySelectorAll('.at-est-col').length, itens: document.querySelectorAll('.at-est-i').length, linha: (() => { const c = [...document.querySelectorAll('.at-est-col')].map(x => x.getBoundingClientRect()); return c.length > 1 && Math.abs(c[0].top - c[1].top) < 2 && c[1].left > c[0].right - 2; })(), larg: (() => { const c = [...document.querySelectorAll('.at-est-col')].map(x => x.getBoundingClientRect()); return c.length ? (Math.max(...c.map(x => x.right)) - Math.min(...c.map(x => x.left))) / innerWidth : 0; })() }));
    const lat = await lateral(A.p);
    const prob = [];
    if (!pr) prob.push('não abriu');
    if (e.cols < Math.min(2, EST.prateleiras.filter(x => x.n).length) || e.itens < Math.min(30, EST.itens.length)) prob.push(e.cols + ' prateleiras, ' + e.itens + ' itens');
    if (largura >= 1280 && (!e.linha || e.larg < 0.6)) prob.push('no computador, as prateleiras não ficam em colunas lado a lado (' + Math.round(e.larg * 100) + '% da largura)');
    if (lat > 1) prob.push('rolagem lateral de ' + lat + ' px');
    if (A.erros.length) prob.push(A.erros[0]);
    if (A.fora.length) prob.push('pedidos a terceiros');
    ok(!prob.length, largura + ' px, ' + tema + ': a Estante abre (' + e.cols + ' prateleiras, ' + e.itens + ' itens)' + (largura >= 1280 ? ', em colunas lado a lado' : '') + (prob.length ? ' (' + prob.join('; ') + ')' : ''));
    if ((largura === 1440 && tema === 'claro') || (largura === 390 && tema === 'escuro')) await captura4(A.p, 'estante-' + largura + '-' + tema);
    if (largura === 1440 && tema === 'claro') {
      await A.p.fill('.at-est-busca', normaliza(V0.titulo)); await A.p.waitForTimeout(400);
      const ach = await A.p.evaluate(() => [...document.querySelectorAll('.at-est-i .at-est-t')].map(x => x.textContent));
      ok(ach.some(t => t.includes(V0.titulo)), 'Estante: filtrar por nome sem acento acha ' + V0.titulo);
      await A.p.click('.at-est-i'); 
      ok(await prontoPonto(A.p, V0.id) && (await ladoALado(A.p)).ok, 'Estante: o item abre a página do ponto, com a Estante ao lado');
    }
    await A.fecha();
  }
  for (const largura of [390, 1440]) {
    const A = await abre('#/atlas?no=' + V0.id, { largura });
    let tem = true; try { await A.p.waitForSelector('.at-card-no .at-estudar', { timeout: 15000 }); } catch { tem = false; }
    ok(tem && (await texto(A.p, '.at-card-no .at-estudar')) === 'Estudar este ponto', largura + ' px: o cartão do ponto no Atlas tem "Estudar este ponto"');
    if (tem) { await A.p.click('.at-card-no .at-estudar'); ok(await prontoPonto(A.p, V0.id) && new RegExp('^#/p/' + V0.id).test(await A.p.evaluate(() => location.hash)), largura + ' px: "Estudar este ponto" abre #/p/' + V0.id); }
    if (largura === 1440) await captura4(A.p, 'atlas-estudar-ponto-1440-claro');
    ok(!A.erros.length && !A.fora.length, largura + ' px: Atlas e ponto sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }

  // K5. Marcar como lido, Quero ver depois, nota; os cartões no Revisar com relógio falso pelos sete degraus
  const dia0 = new Date('2026-12-08T10:00:00');
  const CART = VB[V0.id].cartoes;
  const A = await abre('#/p/' + V0.id, { largura: 1440, hora: dia0 });
  await prontoPonto(A.p, V0.id);
  await A.p.click('#modo-ponto .pt-lido-topo');
  await A.p.waitForTimeout(400);
  const g1 = await A.p.evaluate(id => ({ lido: APRENDIZ.guarda.lido(id), ks: Object.keys(APRENDIZ.guarda.cartoes()).filter(k => k.startsWith('p.v-' + id + '-c')) }), V0.id);
  ok(g1.lido && g1.ks.length === CART.length, 'Marcar como lido grava a data e põe os ' + CART.length + ' cartões do verbete na revisão (' + g1.ks.length + ')');
  if (V1) { await vaiA(A.p, '#/p/' + V1.id); await prontoPonto(A.p, V1.id); await A.p.click('#modo-ponto .pt-depois-bt'); await A.p.waitForTimeout(300); }
  ok(!V1 || (await A.p.evaluate(() => APRENDIZ.guarda.depoisTudo())).includes(V1.id), '"Quero ver depois" guarda o ponto' + (V1 ? ' (' + V1.id + ')' : ''));
  await vaiA(A.p, '#/p/' + V0.id); await prontoPonto(A.p, V0.id);
  const b1 = await A.p.evaluate(() => { const b = document.querySelector('#modo-ponto .bl[data-bloco] .nota-bt'); return b ? b.closest('.bl').getAttribute('data-bloco') : null; });
  const NOTA = 'Uma nota minha neste ponto, para levar no arquivo.';
  if (b1) {
    await A.p.click('#modo-ponto .bl[data-bloco="' + b1 + '"] .nota-bt');
    await A.p.fill('#modo-ponto .bl[data-bloco="' + b1 + '"] textarea', NOTA);
    await A.p.click('#modo-ponto .bl[data-bloco="' + b1 + '"] .campo-pe .bt');
    await A.p.waitForTimeout(300);
  }
  ok(b1 && (await A.p.evaluate(id => APRENDIZ.guarda.notas({ p: id }).map(n => n.texto), V0.id)).includes(NOTA), 'uma nota no bloco ' + b1 + ' fica guardada com o ponto');
  let resp = 0;
  const dias = [1, 4, 11, 21, 32, 92, 272, 637];
  for (const d of dias) {
    await A.p.clock.setFixedTime(new Date(dia0.getTime() + d * 86400000));
    await A.p.goto('about:blank');
    await A.p.goto(APP + '/#/revisar');
    await pronto(A.p, 'revisar');
    if (d === 1) await captura4(A.p, 'revisar-cartao-verbete-1440-claro');
    for (let n = 0; n < 30; n++) {
      if (!(await A.p.$('.rv-cartao'))) break;
      if (await A.p.$('.rv-cartao .rv-virar')) { await A.p.click('.rv-cartao .rv-virar'); await A.p.waitForTimeout(80); }
      const bt = await A.p.$('.rv-cartao .rv-tres .bt.pri') || await A.p.$('.rv-cartao .rv-bts .bt.pri');
      if (!bt) break;
      await bt.click(); resp++;
      await A.p.waitForTimeout(80);
    }
  }
  const cs = await guarda(A.p, 'cartoes');
  const graus = CART.map(k => cs['p.' + k.id] && cs['p.' + k.id].d);
  ok(graus.length && graus.every(g => g === 6), 'com o relógio falso, depois de 7 "Lembrei", os cartões do verbete chegam ao último degrau (' + graus.join(',') + '; ' + resp + ' respostas)');
  // Caderno › Pontos
  await vaiA(A.p, '#/caderno?s=pontos');
  await pronto(A.p, 'caderno');
  const cad = await texto(A.p, '#modo-caderno');
  ok(cad.includes(V0.titulo) && /Lido em/.test(cad) && (!V1 || (/Quero ver depois/.test(cad) && cad.includes(V1.titulo))) && cad.includes(NOTA), 'Caderno › Pontos: o lido com a data, o "quero ver depois" e a nota do ponto');
  await captura4(A.p, 'caderno-pontos-1440-claro');
  // exportar, apagar e importar com os pontos
  await vaiA(A.p, '#/caderno?s=guardar');
  await pronto(A.p, 'caderno');
  const [dl] = await Promise.all([A.p.waitForEvent('download'), A.p.click('text=Exportar (arquivo)')]);
  const arq = path.join(TMP, 'caderno-pontos.json');
  await dl.saveAs(arq);
  const exp = JSON.parse(readFileSync(arq, 'utf8'));
  ok(exp.estado && exp.estado.pontos && exp.estado.pontos[V0.id] && exp.estado.pontos[V0.id].lido_em && (!V1 || (exp.estado.depois || []).includes(V1.id)) && Object.keys(exp.estado.cartoes || {}).some(k => k.startsWith('p.v-' + V0.id)) && exp.notas.notas.some(n => n.p === V0.id && n.texto === NOTA), 'o arquivo exportado leva os pontos lidos, o "quero ver depois", os cartões do verbete e as notas do ponto');
  await A.p.click('text=Apagar tudo deste aparelho');
  await A.p.click('text=Toque de novo para apagar');
  await A.p.waitForTimeout(300);
  ok(!(await guarda(A.p, 'lido', V0.id)) && !(await guarda(A.p, 'notas', { p: true })).length, 'apagar tudo leva os pontos e as notas deles');
  await A.p.setInputFiles('#cd-arquivo', arq);
  await A.p.click('text=Juntar com o que está aqui');
  await A.p.waitForTimeout(400);
  ok(!!(await guarda(A.p, 'lido', V0.id)) && (!V1 || (await guarda(A.p, 'depoisTudo')).includes(V1.id)) && (await guarda(A.p, 'notas', { p: V0.id })).some(n => n.texto === NOTA) && Object.keys(await guarda(A.p, 'cartoes')).filter(k => k.startsWith('p.v-' + V0.id)).length === CART.length, 'importar (juntar) devolve o ponto lido, o "quero ver depois", a nota e os cartões');
  ok(!A.erros.length && !A.fora.length, 'ler, revisar, Caderno e importar: sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
  await A.fecha();
  // o Caderno › Pontos e o Revisar com um ponto lido em todas as larguras
  const est4 = JSON.stringify({ v: 1, inicio: '2026-11-01', ui: {}, feitas: {}, cartoes: Object.fromEntries(CART.map(c => ['p.' + c.id, { d: 0, prox: '2026-12-09', erros: 0, ult: null }])), casa: {}, ultimo: null, sessoes: [], pontos: { [V0.id]: { lido_em: '2026-12-08T10:00:00', secoes: [] } }, depois: V1 ? [V1.id] : [] });
  for (const largura of [390, 1280, 1440, 1920]) for (const tema of ['claro', 'escuro']) {
    const ruins = [];
    for (const [rota, modo] of [['#/caderno?s=pontos', 'caderno'], ['#/revisar', 'revisar']]) {
      const B = await abre(rota, { largura, tema, estado: est4, hora: new Date('2026-12-09T10:00:00') });
      const pr = await pronto(B.p, modo);
      const t = await texto(B.p, '#modo-' + modo);
      const lat = await lateral(B.p);
      if (!pr || !t.includes(V0.titulo)) ruins.push(modo + ' sem ' + V0.titulo);
      if (lat > 1) ruins.push(modo + ': rolagem lateral de ' + lat + ' px');
      if (B.erros.length) ruins.push(modo + ': ' + B.erros[0]);
      if (B.fora.length) ruins.push(modo + ': pedidos a terceiros');
      if (largura === 390 && tema === 'escuro') await captura4(B.p, modo + '-pontos-390-escuro');
      await B.fecha();
    }
    ok(!ruins.length, largura + ' px, ' + tema + ': Caderno › Pontos e o Revisar com o cartão do verbete' + (ruins.length ? ' (' + ruins.join('; ') + ')' : ''));
  }
});

// =====================================================================================================================
// A revisão da experiência (entrar por um nome, ler, voltar): cada conserto tem a sua checagem aqui
if (faz('verbetes')) await seguro('verbetes-revisao', async () => {
  secao('K. (cont.) Revisão: a coluna do texto, as ligações, os cartões, o Voltar, o Caderno e a Estante');
  if (!V0 || !VB[V0.id]) return;
  const v0 = VB[V0.id];
  // 1. a coluna do texto não fica espremida: o índice só vai para a esquerda quando sobra lugar, e a margem fica abaixo
  //    da fita das seções (antes, em 1.280 e 1.440, o texto tinha 420 px e o "Onde e quando" sumia atrás da fita)
  for (const [largura, tema] of [[1280, 'claro'], [1440, 'escuro'], [1920, 'claro'], [1920, 'escuro']]) {
    const A = await abre('#/p/' + V0.id + '/' + v0.secoes[Math.min(2, v0.secoes.length - 1)].id, { largura, tema });
    await prontoPonto(A.p, V0.id);
    await A.p.waitForTimeout(1600);
    const m = await A.p.evaluate(() => {
      const r = s => { const e = document.querySelector('#modo-ponto ' + s); return e ? e.getBoundingClientRect() : null; };
      const tx = r('.pt-texto'), ind = r('.pt-indice'), mg = r('.pt-margem');
      const mg1 = document.querySelector('#modo-ponto .pt-margem > *');
      return { texto: Math.round(tx.width), esquerda: !!ind && ind.right <= tx.left + 1, fita: !!ind && ind.right > tx.left + 1 && ind.width > tx.width,
        indBaixo: ind ? Math.round(ind.bottom) : 0, mgTopo: mg1 ? Math.round(mg1.getBoundingClientRect().top) : 9999, mgVisivel: !!mg && mg.width > 100 };
    });
    const prob = [];
    if (m.texto < 520) prob.push('texto com ' + m.texto + ' px');
    if (largura >= 1920 && !m.esquerda) prob.push('em 1.920 o índice devia ficar à esquerda');
    if (m.fita && m.mgVisivel && m.mgTopo < m.indBaixo) prob.push('a margem começa atrás da fita das seções (' + m.mgTopo + ' < ' + m.indBaixo + ')');
    ok(!prob.length && !A.erros.length, largura + ' px, ' + tema + ': a coluna do texto do ponto tem ' + m.texto + ' px, ' + (m.esquerda ? 'índice à esquerda' : 'índice na fita de cima') + ', a margem à vista' + (prob.length ? ' (' + prob.join('; ') + ')' : '') + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  // 2. ligações: a seta fica na linha do nome; no meio do texto, uma embaixo da outra (não em duas colunas espremidas);
  //    3. o quadro "Cartões deste ponto" com o texto afastado da borda; 4. a setinha do "De onde vem" no canto
  for (const [largura, tema] of [[390, 'claro'], [1440, 'escuro']]) {
    const A = await abre('#/p/' + V0.id, { largura, tema });
    await prontoPonto(A.p, V0.id);
    const m = await A.p.evaluate(() => {
      const setas = [...document.querySelectorAll('#modo-ponto .pt-cx-o')].map(o => {
        const a = o.querySelector('.at-seta'), b = a && a.nextElementSibling;
        if (!a || !b) return 0;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        return Math.round((ra.top + ra.bottom) / 2 - rb.top);
      });
      const tx = document.querySelector('#modo-ponto .pt-texto').getBoundingClientRect().width;
      const fios = [...document.querySelectorAll('#modo-ponto .pt-texto .bl-fios .pt-cx')].map(e => Math.round(e.getBoundingClientRect().width));
      const c = document.querySelector('#modo-ponto .pt-cartoes'), c1 = c && c.querySelector('h2');
      const sm = document.querySelector('#modo-ponto .pt-de-onde > summary');
      return { setas, tx: Math.round(tx), fios, cart: c && c1 ? Math.round(c1.getBoundingClientRect().left - c.getBoundingClientRect().left) : 99,
        seta: sm ? getComputedStyle(sm, '::after').position : 'absolute' };
    });
    const ruins = m.setas.filter(d => d < -4 || d > 30);
    ok(!ruins.length, largura + ' px, ' + tema + ': nas ' + m.setas.length + ' ligações a seta fica na linha do nome do ponto' + (ruins.length ? ' (' + ruins.length + ' com a seta numa linha sozinha)' : ''));
    ok(m.fios.every(w => w >= m.tx * 0.9), largura + ' px, ' + tema + ': as ligações no meio do texto (' + m.fios.length + ') ocupam a coluna inteira' + (m.fios.length ? ' (' + m.fios.join(', ') + ' de ' + m.tx + ' px)' : ''));
    ok(m.cart >= 12, largura + ' px, ' + tema + ': o quadro dos cartões afasta o texto da borda (' + m.cart + ' px)');
    ok(m.seta === 'absolute', largura + ' px, ' + tema + ': a setinha do "De onde vem" fica no canto, não numa linha sozinha');
    await A.fecha();
  }
  // 4b. no celular, "Seções ▾" abre a folha com as seções numa lista de cima para baixo, todas à vista; tocar leva à seção
  for (const tema of ['claro', 'escuro']) {
    const A = await abre('#/p/' + V0.id, { largura: 390, tema });
    await prontoPonto(A.p, V0.id);
    await A.p.tap('#modo-ponto .pt-bt-s');
    await A.p.waitForTimeout(400);
    const m = await A.p.evaluate(() => {
      const ls = [...document.querySelectorAll('.sobretela .pt-ind-a')].map(a => a.getBoundingClientRect());
      return { n: ls.length, dentro: ls.every(r => r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1), coluna: ls.every((r, i) => !i || r.top >= ls[i - 1].bottom - 1) };
    });
    let foi = false;
    if (m.n > 1) {
      await A.p.tap('.sobretela .pt-ind-a >> nth=1');
      foi = await A.p.waitForFunction(s2 => location.hash.endsWith('/' + s2) && !document.querySelector('.sobretela'), v0.secoes[1].id, { timeout: 4000 }).then(() => true, () => false);
    }
    ok(m.n === v0.secoes.length && m.dentro && m.coluna && (m.n < 2 || foi) && !A.erros.length, '390 px, ' + tema + ': "Seções ▾" mostra as ' + m.n + ' seções numa lista, todas à vista, e tocar leva à seção' + (m.dentro ? '' : ' (alguma cortada)') + (m.coluna ? '' : ' (não estão uma embaixo da outra)') + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  // 5. o Voltar de outro ponto devolve ao mesmo lugar da página; um link novo abre no começo
  for (const [largura, tema] of [[390, 'escuro'], [1440, 'claro'], [1920, 'escuro']]) {
    const A = await abre('#/p/' + V0.id, { largura, tema });
    await prontoPonto(A.p, V0.id);
    await A.p.waitForTimeout(800);
    const alvo = await A.p.evaluate(() => {
      const l = document.querySelector('#pt-daqui a.pt-ponto-b');
      if (!l) return null;
      l.scrollIntoView({ block: 'center' });
      return l.getAttribute('href');
    });
    if (!alvo) { ok(true, largura + ' px: Voltar (sem ligação aberta no "Daqui para onde", nada a conferir)'); await A.fecha(); continue; }
    await A.p.waitForTimeout(700);
    const antes = await A.p.evaluate(() => Math.round(document.querySelector('#pt-daqui').getBoundingClientRect().top));
    await A.p.evaluate(() => document.querySelector('#pt-daqui a.pt-ponto-b').click());
    const outro = alvo.replace(/^#\/p\//, '');
    await prontoPonto(A.p, outro);
    await A.p.goBack();
    await prontoPonto(A.p, V0.id);
    await A.p.waitForTimeout(2300);
    const depois = await A.p.evaluate(() => { const d = document.querySelector('#pt-daqui'); return d ? Math.round(d.getBoundingClientRect().top) : 99999; });
    ok(Math.abs(depois - antes) <= 40, largura + ' px, ' + tema + ': de ' + V0.titulo + ' a outro ponto pelo "Daqui para onde" e Voltar: a página volta ao mesmo lugar (' + antes + ' → ' + depois + ' px)');
    // de lá, um link novo para o mesmo ponto abre no começo, não na posição guardada
    await A.p.evaluate(o => APRENDIZ.ir({ modo: 'p', partes: [o], q: {} }), outro);
    await prontoPonto(A.p, outro);
    await A.p.evaluate(i => APRENDIZ.ir({ modo: 'p', partes: [i], q: {} }), V0.id);
    await prontoPonto(A.p, V0.id);
    await A.p.waitForTimeout(500);
    const topo = await A.p.evaluate(() => { const h1 = document.querySelector('#modo-ponto h1'); const r = h1.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; });
    ok(topo && !A.erros.length, largura + ' px, ' + tema + ': aberto por um link novo, o ponto começa no topo' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  // 6. o Caderno diz onde está a nota (a seção do verbete, a sessão da unidade), nunca o código interno do trecho
  {
    const s0 = v0.secoes[0], b0 = (s0.blocos || []).find(b => b && b.t === 'texto') || s0.blocos[0];
    const chaveV = b0.id && /^[a-z0-9][a-z0-9-]*$/.test(b0.id) ? b0.id : s0.id + '-' + (s0.blocos.indexOf(b0) + 1);
    const u0 = UNIDADES[0], du = le('aprendiz/dados/u/' + u0.id + '.json'), su = du.sessoes[0], bu = su.blocos.findIndex(b => b && b.t === 'texto');
    const chaveU = su.blocos[bu].id && /^[a-z0-9][a-z0-9-]*$/.test(su.blocos[bu].id) ? su.blocos[bu].id : su.id + '-' + (bu + 1);
    for (const [largura, tema] of [[390, 'claro'], [1440, 'escuro']]) {
      const A = await abre('#/trilha', { largura, tema });
      await pronto(A.p, 'trilha');
      await A.p.evaluate(([p, cv, u, cu]) => {
        APRENDIZ.guarda.nota({ p, bloco: cv, texto: 'Nota no primeiro trecho.' });
        APRENDIZ.guarda.nota({ p, bloco: 'geral', texto: 'Nota sobre o ponto inteiro.' });
        APRENDIZ.guarda.nota({ u, bloco: cu, texto: 'Nota numa unidade.' });
      }, [V0.id, chaveV, u0.id, chaveU]);
      await vaiA(A.p, '#/caderno?s=pontos');
      await pronto(A.p, 'caderno');
      const achouV = await esperaTexto(A.p, '#modo-caderno', new RegExp('em ' + s0.titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      const tV = await texto(A.p, '#modo-caderno');
      const linkV = await A.p.evaluate(h => !!document.querySelector('#modo-caderno a[href="' + h + '"]'), '#/p/' + V0.id + '/' + s0.id);
      await vaiA(A.p, '#/caderno?s=notas');
      await pronto(A.p, 'caderno');
      const achouU = await esperaTexto(A.p, '#modo-caderno', /na sessão 1, /);
      const tU = await texto(A.p, '#modo-caderno');
      const jargao = /trecho [a-z0-9]+-?\d|trecho geral|trecho b\d/i;
      ok(achouV && linkV && /sobre o ponto inteiro/.test(tV) && achouU && !jargao.test(tV) && !jargao.test(tU) && !A.erros.length,
        largura + ' px, ' + tema + ': o Caderno diz "em ' + s0.titulo + '" (com o link), "sobre o ponto inteiro" e "na sessão 1, …", sem o código do trecho' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
      await A.fecha();
    }
  }
  // 7. a Estante e o "Daqui para onde" chamam o verbete completo de "página completa", como o filtro e a contagem
  {
    const A = await abre('#/atlas?v=estante', { largura: 1440 });
    await pronto(A.p, 'atlas');
    await A.p.waitForTimeout(500);
    const selos = await A.p.evaluate(() => [...document.querySelectorAll('.at-est-m .selo')].map(e => e.textContent.trim()));
    const completos = VERBETES.filter(n => n.verbete === 'completo').length;
    ok(!selos.includes('página') && (!completos || selos.includes('página completa')), 'a Estante marca o verbete completo como "página completa" (' + selos.filter(t => t === 'página completa').length + ' à vista)');
    await A.fecha();
  }
});

// =====================================================================================================================
if (faz('verbetes')) await seguro('verbetes-offline', async () => {
  secao('K. (cont.) Sem internet: o verbete aberto fica guardado; o nunca aberto mostra o resumo');
  const V0b = VERBETES.find(n => n.id === 'hecate') || VERBETES[0];
  const V1b = VERBETES.find(n => n.id === 'demeter' && n !== V0b) || VERBETES.find(n => n !== V0b);
  if (!V0b) return;
  const s3 = await inicia({ porta: 0 });
  const BASE3 = 'http://aprendiz.localhost:' + s3.porta, MOCH3 = 'http://localhost:' + s3.porta;
  for (const [nome, base, caminho, largura] of [['aprendiz.localhost', BASE3, '/', 390], ['mochilao/aprendiz', MOCH3, '/aprendiz', 1440]]) {
    const A = await abre('#/trilha', { largura, sw: true, base, caminho, semRede: true });
    await pronto(A.p, 'trilha');
    await A.p.evaluate(async () => { await navigator.serviceWorker.ready; });
    await A.p.reload();
    await pronto(A.p, 'trilha');
    ok(await A.p.evaluate(() => !!navigator.serviceWorker.controller), nome + ': a página fica sob o service worker');
    // abre o ponto com rede: o verbete vai para o cache próprio
    await vaiA(A.p, '#/p/' + V0b.id);
    await prontoPonto(A.p, V0b.id);
    let guardou = false;
    try { await A.p.waitForFunction(async id => { const c = await caches.open('aprendiz-verbetes'); return (await c.keys()).some(q => new URL(q.url).pathname.endsWith('/dados/v/' + id + '.json')); }, V0b.id, { timeout: 8000, polling: 300 }); guardou = true; } catch { /* conta abaixo */ }
    const ks = await A.p.evaluate(() => caches.keys());
    ok(guardou && ks.includes('aprendiz-casca-v9') && ks.includes('aprendiz-verbetes'), nome + ': casca v9, e o verbete aberto guardado no cache aprendiz-verbetes');
    ok(!!(await guarda(A.p, 'ponto', V0b.id)), nome + ': abrir o ponto o registra no aparelho (entra em "os pontos que abri")');
    // "Guardar a trilha inteira e os pontos que abri", pelo botão (no celular, pelo menu Mais)
    await vaiA(A.p, '#/trilha'); await pronto(A.p, 'trilha');
    if (largura >= 900) await A.p.click('#bt-guardar');
    else { await A.p.click('#bt-mais'); await A.p.click('.sob-item:has-text("Ler sem internet")'); }
    const btG = A.p.locator('button:has-text("Guardar a trilha inteira")');
    await btG.waitFor({ timeout: 8000 });
    const rotG = await btG.textContent();
    ok(/e os pontos que abri/.test(rotG), nome + ': o botão diz "' + rotG.trim() + '"');
    await btG.click();
    let fim = '';
    try { await A.p.waitForFunction(() => [...document.querySelectorAll('[role="status"]')].some(e => /^(Guardado|Não deu)/.test(e.textContent)), null, { timeout: 120000 }); } catch { /* conta abaixo */ }
    fim = await A.p.evaluate(() => ([...document.querySelectorAll('[role="status"]')].find(e => /^(Guardado|Não deu)/.test(e.textContent)) || {}).textContent || '');
    ok(/^Guardado/.test(fim), nome + ': ' + (fim || 'sem resposta do service worker'));
    const cx = await A.p.evaluate(async () => {
      const v = await caches.open('aprendiz-verbetes'), vs = (await v.keys()).map(q => new URL(q.url).pathname.replace(/.*\/dados\/v\//, '').replace('.json', ''));
      const im = await caches.open('aprendiz-img'), is = (await im.keys()).map(q => new URL(q.url).pathname);
      const d = await caches.open('aprendiz-dados'), ds = (await d.keys()).map(q => new URL(q.url).pathname);
      return { vs, is, est: ds.some(p => p.endsWith('/dados/estante.json')), unidades: ds.filter(p => /\/dados\/u\/u\d\d-/.test(p)).length };
    });
    const fotos0 = (VB[V0b.id].midias.imagens || []).map(i => i.arquivo + '-640.webp');
    const so1 = V1b ? (VB[V1b.id].midias.imagens || []).filter(i => !(VB[V0b.id].midias.imagens || []).some(j => j.id === i.id) && !(MIDIAS.imagens.find(m => m.id === i.id) || {}).pedido_por?.length).map(i => i.arquivo + '-640.webp') : [];
    ok(cx.vs.includes(V0b.id) && (!V1b || !cx.vs.includes(V1b.id)) && cx.est && cx.unidades === UNIDADES.length, nome + ': guardou o verbete aberto (e não os outros), a Estante e as ' + UNIDADES.length + ' unidades (verbetes: ' + cx.vs.join(', ') + ')');
    ok(fotos0.every(f => cx.is.some(p => p.endsWith('/' + f))) && so1.every(f => !cx.is.some(p => p.endsWith('/' + f))), nome + ': guardou as fotos do verbete aberto (' + fotos0.length + ') e não as de verbetes nunca abertos' + (so1.length ? ' (' + so1.length + ')' : ''));
    // sem rede
    await A.ctx.setOffline(true);
    await A.p.goto(base + caminho + '#/p/' + V0b.id);
    const ab = await prontoPonto(A.p, V0b.id);
    const t0 = await texto(A.p, '#modo-ponto');
    ok(ab && await conta(A.p, '#modo-ponto .pt-sec') === VB[V0b.id].secoes.length && !/abre com internet/.test(t0), nome + ', sem rede: o verbete aberto antes abre inteiro (' + VB[V0b.id].secoes.length + ' seções)');
    if (largura === 390) await captura4(A.p, 'sem-internet-' + V0b.id + '-390-claro');
    if (V1b) {
      await vaiA(A.p, '#/p/' + V1b.id);
      try { await A.p.waitForFunction(() => /abre com internet/.test((document.getElementById('modo-ponto') || {}).textContent || ''), null, { timeout: 12000 }); } catch { /* conta abaixo */ }
      const t1 = await texto(A.p, '#modo-ponto');
      const n1 = ATLAS.nos.find(n => n.id === V1b.id);
      ok(/abre com internet/.test(t1) && t1.includes(n1.titulo) && t1.includes(n1.resumo.slice(0, 40)), nome + ', sem rede: ' + V1b.id + ' (nunca aberto) mostra o resumo do atlas e "o resto abre com internet"');
      if (largura === 390) await captura4(A.p, 'sem-internet-' + V1b.id + '-nunca-aberto-390-claro');
    }
    await A.p.goto(base + caminho + '#/atlas?v=estante');
    let est = true; try { await A.p.waitForSelector('.at-est-i', { timeout: 15000 }); } catch { est = false; }
    ok(est, nome + ', sem rede: a Estante abre (estante.json guardado)');
    ok(!A.erros.length && !A.fora.length, nome + ': sem erro (fora as letras do Google, que sem rede não vêm) e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  await s3.fecha();
});

// =====================================================================================================================
// M. iPhone: o vídeo do Lucas (25/12/2026) mostrava a página andando de lado, a busca ampliando a página e saindo da
// tela, a faixa dos anos por cima do texto em toda tela e os nomes da barra de baixo cortados. O Chromium não repete o
// zoom do Safari nem o teclado: aqui se confere a causa (campos de 16 px ou mais), a largura (nada além da borda) e o
// desenho da busca com a janela encolhida como o teclado deixa.
/** o que passa da borda da tela (fora o que está dentro de uma caixa que rola ou corta e que cabe na tela) */
const foraDaBorda = p => p.evaluate(() => {
  const W = document.documentElement.clientWidth, out = [];
  for (const e of document.querySelectorAll('body *')) {
    if (e.closest('.pula, .so-leitor, [hidden]')) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || (r.left >= -1 && r.right <= W + 1)) continue;
    if (getComputedStyle(e).visibility === 'hidden') continue;
    let a = e.parentElement, dentro = false;
    while (a && a !== document.body) {
      if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)) { const ar = a.getBoundingClientRect(); if (ar.left >= -1 && ar.right <= W + 1) { dentro = true; break; } }
      a = a.parentElement;
    }
    if (!dentro) out.push((typeof e.className === 'string' && e.className ? e.className.split(' ')[0] : e.tagName.toLowerCase()) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  return out;
});
/** campos de escrever com letra menor que 16 px (o Safari amplia a página ao tocar neles) */
const camposPequenos = p => p.evaluate(() => [...document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]), textarea, select')]
  .map(e => [e.id || (typeof e.className === 'string' && e.className) || e.tagName.toLowerCase(), parseFloat(getComputedStyle(e).fontSize)]).filter(x => !(x[1] >= 16)).map(x => x[0] + ' ' + x[1] + 'px'));
const reguaAgora = p => p.evaluate(() => {
  const rg = document.getElementById('regua'), r = rg.getBoundingClientRect();
  return { vis: getComputedStyle(rg).display !== 'none' && r.height > 0, h: getComputedStyle(document.documentElement).getPropertyValue('--regua-h').trim(), base: document.documentElement.getAttribute('data-base') };
});
if (faz('iphone')) await seguro('iphone', async () => {
  secao('M. iPhone: nada anda de lado, campos de 16 px, a busca como tela própria e a faixa dos anos só onde filtra');
  const temNo = id => ATLAS.nos.some(n => n.id === id);
  const ROTAS = [['#/trilha', 'trilha'], ['#/atlas', 'atlas'], ['#/atlas?v=estante', 'atlas'], ['#/p/hecate', 'p'], ['#/p/boitata', 'p'], ['#/p/etruscos', 'p'], ['#/u/u01-mao-na-parede', 'unidade'],
    ['#/brincar', 'brincar'], ['#/brincar?j=acaso', 'brincar'], ['#/casa', 'casa'], ['#/revisar', 'revisar'], ['#/caderno', 'caderno'], ['#/sobre', 'sobre']]
    .filter(([r]) => !/^#\/p\//.test(r) || temNo(r.slice(4)));
  for (const tema of ['claro', 'escuro']) {
    const largos = [], borda = [], campos = [], regua = [], barra = [], erros = [];
    for (const [rota, modo] of ROTAS) {
      const A = await abre(rota, { largura: 390, tema, movel: true });
      if (modo === 'p') await prontoPonto(A.p, rota.slice(4)); else await pronto(A.p, modo);
      await A.p.waitForTimeout(250);
      const sw = await A.p.evaluate(() => document.documentElement.scrollWidth);
      if (sw !== 390) largos.push(rota + ' ' + sw);
      const fb = await foraDaBorda(A.p); if (fb.length) borda.push(rota + ': ' + fb.slice(0, 3).join(', '));
      const cp = await camposPequenos(A.p); if (cp.length) campos.push(rota + ': ' + cp.slice(0, 3).join(', '));
      const rg = await reguaAgora(A.p);
      const querRegua = modo === 'atlas';
      if (querRegua ? !(rg.vis && parseFloat(rg.h) > 0) : (rg.vis || rg.h !== '0px')) regua.push(rota + ' (à vista: ' + rg.vis + ', --regua-h ' + rg.h + ', base ' + rg.base + ')');
      const bx = await A.p.evaluate(() => [...document.querySelectorAll('#barra a > span:not(.conta)')].filter(s => { const r = s.getBoundingClientRect(); return s.scrollWidth > s.clientWidth + 1 || r.bottom > innerHeight + 0.5 || r.height < 12; }).map(s => s.textContent));
      if (bx.length) barra.push(rota + ': ' + bx.join(', '));
      if (A.erros.length || A.fora.length) erros.push(rota + ': ' + (A.erros[0] || A.fora[0]));
      await A.fecha();
    }
    const n = ROTAS.length;
    ok(!largos.length, '390 px, ' + tema + ': scrollWidth igual a 390 nas ' + n + ' rotas' + (largos.length ? ' (' + largos.join('; ') + ')' : ''));
    ok(!borda.length, '390 px, ' + tema + ': nenhum elemento passa da borda da tela (fora as fileiras que rolam de propósito)' + (borda.length ? ' (' + borda.slice(0, 3).join(' | ') + ')' : ''));
    ok(!campos.length, '390 px, ' + tema + ': todo campo de escrever tem letra de 16 px ou mais' + (campos.length ? ' (' + campos.slice(0, 3).join(' | ') + ')' : ''));
    ok(!regua.length, '390 px, ' + tema + ': a faixa dos anos aparece só no Atlas; no verbete, na unidade, no Revisar, no Caderno, na Lição de casa, no Brincar e no Sobre ela some e --regua-h é 0' + (regua.length ? ' (' + regua.slice(0, 3).join('; ') + ')' : ''));
    ok(!barra.length, '390 px, ' + tema + ': os nomes da barra de baixo aparecem inteiros' + (barra.length ? ' (' + barra.slice(0, 2).join('; ') + ')' : ''));
    ok(!erros.length, '390 px, ' + tema + ': sem erro e sem pedido a terceiros nas ' + n + ' rotas' + (erros.length ? ' (' + erros[0] + ')' : ''));
  }

  // a busca: tela própria de 0 a 390, do topo até embaixo; com a janela de 470 (o teclado), a lista termina acima dela
  {
    const A = await abre('#/p/hecate', { largura: 390, movel: true });
    await prontoPonto(A.p, 'hecate');
    await A.p.evaluate(() => window.scrollTo(0, 600));
    await A.p.waitForTimeout(300);
    const y0 = await A.p.evaluate(() => scrollY);
    await A.p.tap('#bt-busca');
    await A.p.waitForTimeout(300);
    await A.p.keyboard.type('Hec');
    try { await A.p.waitForFunction(() => document.querySelectorAll('#busca-res .busca-op').length >= 6, null, { timeout: 6000 }); } catch { /* conta abaixo */ }
    const m1 = await A.p.evaluate(() => {
      const c = document.querySelector('.busca-caixa').getBoundingClientRect(), f = document.getElementById('busca-fecha'), fr = f.getBoundingClientRect();
      return { c: [c.left, c.top, c.right, c.bottom].map(Math.round), fecha: getComputedStyle(f).display !== 'none' && fr.right <= 390 && f.textContent.trim() === 'Fechar', n: document.querySelectorAll('#busca-res .busca-op').length, foco: document.activeElement && document.activeElement.id, fs: parseFloat(getComputedStyle(document.getElementById('busca')).fontSize) };
    });
    ok(m1.c.join() === '0,0,390,844' && m1.fecha && m1.foco === 'busca' && m1.fs >= 16, 'tocar na lupa abre a busca de 0 a 390 e do topo até embaixo, com o foco no campo (' + m1.fs + ' px) e "Fechar" (' + m1.c.join(',') + ')');
    await captura(A.p, 'iphone-busca-390-claro');
    await A.p.setViewportSize({ width: 390, height: 470 });
    await A.p.waitForTimeout(400);
    const m2 = await A.p.evaluate(() => {
      const r = document.getElementById('busca-res'); r.scrollTop = r.scrollHeight;
      const ops = r.querySelectorAll('.busca-op'), ult = ops.length ? ops[ops.length - 1].getBoundingClientRect() : null;
      const pt = document.elementFromPoint(195, 462);
      return { vvh: getComputedStyle(document.documentElement).getPropertyValue('--vvh').trim(), res: Math.round(r.getBoundingClientRect().bottom), ult: ult ? Math.round(ult.bottom) : 9999, barra: getComputedStyle(document.getElementById('barra')).visibility, regua: getComputedStyle(document.getElementById('regua')).visibility, embaixo: !!(pt && pt.closest('.busca-caixa')) };
    });
    ok(m2.vvh === '470px' && m2.res <= 470 && m2.ult <= 470 && m2.barra === 'hidden' && m2.embaixo, 'com a janela em 470 de altura (como com o teclado), a lista e o último resultado terminam acima de 470 e a barra de baixo não aparece por cima (lista até ' + m2.res + ', último até ' + m2.ult + ', --vvh ' + m2.vvh + ')');
    await A.p.setViewportSize({ width: 390, height: 844 });
    await A.p.waitForTimeout(300);
    await A.p.tap('#busca-fecha');
    await A.p.waitForTimeout(300);
    const m3 = await A.p.evaluate(() => ({ aberta: document.documentElement.classList.contains('busca-aberta'), y: scrollY, vvh: document.documentElement.style.getPropertyValue('--vvh'), barra: getComputedStyle(document.getElementById('barra')).visibility, rota: location.hash }));
    ok(!m3.aberta && Math.abs(m3.y - y0) <= 1 && !m3.vvh && m3.barra === 'visible' && /^#\/p\/hecate/.test(m3.rota), '"Fechar" volta ao verbete no mesmo ponto da rolagem (' + Math.round(m3.y) + ' de ' + Math.round(y0) + ') e a barra de baixo volta');
    // a busca do celular é uma tela: o Voltar do navegador a fecha sem trocar a tela de baixo, e nada de trás é focável
    await A.p.tap('#bt-busca');
    await A.p.waitForTimeout(300);
    const m4 = await A.p.evaluate(() => ({ inerte: document.getElementById('conteudo').inert && document.getElementById('bt-mais').inert, papel: document.querySelector('.busca-caixa').getAttribute('role') }));
    await A.p.goBack();
    await A.p.waitForTimeout(600);
    const m5 = await A.p.evaluate(() => ({ aberta: document.documentElement.classList.contains('busca-aberta'), rota: location.hash, inerte: document.getElementById('conteudo').inert }));
    ok(m4.inerte && m4.papel === 'dialog' && !m5.aberta && !m5.inerte && /^#\/p\/hecate/.test(m5.rota), 'com a busca aberta o resto fica inerte, e o Voltar do navegador fecha a busca e fica no verbete (' + m5.rota + ')');
    // a folha do Mais, de borda a borda (antes abria com 300 px)
    await A.p.tap('#bt-mais');
    await A.p.waitForTimeout(300);
    const mais = await A.p.evaluate(() => { const r = document.querySelector('.sobretela.folha').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; });
    ok(mais[0] === 0 && mais[1] === 390, 'o menu dos três pontinhos abre como folha de 0 a 390 (' + mais.join('..') + ')');
    await A.p.keyboard.press('Escape');
    await A.p.waitForTimeout(200);
    // a fileira "Ver no mapa · Ver no tempo · Puxar o fio · Comparar com" quebra em duas linhas, sem rolar de lado
    await A.p.evaluate(() => window.scrollTo(0, 0));
    await A.p.waitForTimeout(200);
    const sai = await A.p.evaluate(() => [...document.querySelectorAll('#modo-ponto .pt-saidas > *')].map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), l: Math.round(r.left), r: Math.round(r.right), y: Math.round(r.top) }; }));
    const cmp = sai.find(x => /^Comparar com/.test(x.t));
    ok(cmp && cmp.l >= 0 && cmp.r <= 390 && cmp.y > sai[0].y, 'no verbete, "Comparar com…" aparece inteiro, numa segunda linha (' + (cmp ? cmp.l + '..' + cmp.r + ', linha em ' + cmp.y + ' e a primeira em ' + sai[0].y : 'sem o botão') + ')');
    await captura(A.p, 'iphone-verbete-390-claro');
    ok(!A.erros.length && !A.fora.length, 'busca, Mais e verbete no celular: sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  // a Legenda do Atlas abre na largura da coluna, logo abaixo do botão (não o cobre), rola com a página e fecha ao
  // tocar fora (presa à tela, ela cobria o próprio botão no celular deitado e ficava por cima ao rolar)
  for (const tema of ['claro', 'escuro']) {
    const A = await abre('#/atlas', { largura: 390, tema, movel: true });
    await pronto(A.p, 'atlas');
    await A.p.evaluate(() => { const d = document.querySelector('.at-leg'); if (d && !d.open) d.querySelector('summary').click(); });
    await A.p.waitForTimeout(300);
    const lg = await A.p.evaluate(() => {
      const c = document.querySelector('.at-leg-c'); if (!c) return null;
      const r = c.getBoundingClientRect(), s = document.querySelector('.at-leg > summary').getBoundingClientRect();
      return { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), sb: Math.round(s.bottom), pos: getComputedStyle(c).position };
    });
    ok(lg && lg.l >= 0 && lg.r <= 390 && lg.t >= lg.sb && lg.pos === 'absolute', '390 px, ' + tema + ': a Legenda do Atlas abre na largura da tela, abaixo do botão, e rola com a página (' + (lg ? lg.l + '..' + lg.r + ' × ' + lg.t + '..' + lg.b + ', botão até ' + lg.sb + ', ' + lg.pos : 'sem legenda') + ')');
    if (tema === 'escuro') await captura(A.p, 'iphone-atlas-legenda-390-escuro');
    const fora = await A.p.evaluate(() => { const c = document.querySelector('.at-leg-c').getBoundingClientRect(); return [6, Math.round(c.top + 20)]; });
    await A.p.touchscreen.tap(fora[0], fora[1]);
    await A.p.waitForTimeout(300);
    ok(await A.p.evaluate(() => !document.querySelector('.at-leg').open), '390 px, ' + tema + ': tocar fora da Legenda a fecha');
    await A.fecha();
  }
  // no computador, a faixa dos anos aparece na Trilha e no Atlas e some no resto
  {
    const ruins = [];
    for (const [rota, modo, quer] of [['#/trilha', 'trilha', true], ['#/atlas', 'atlas', true], ['#/revisar', 'revisar', false], ['#/caderno', 'caderno', false], ['#/casa', 'casa', false], ['#/sobre', 'sobre', false], ['#/brincar', 'brincar', false]]) {
      const A = await abre(rota, { largura: 1440 });
      await pronto(A.p, modo);
      const rg = await reguaAgora(A.p);
      if (quer ? !(rg.vis && parseFloat(rg.h) > 0) : (rg.vis || rg.h !== '0px')) ruins.push(rota + ' (à vista: ' + rg.vis + ', --regua-h ' + rg.h + ')');
      if (rota === '#/trilha') {
        await A.p.hover('.tr-caminho a[href="#/u/u30-durkheim"]');
        if (!(await esperaTexto(A.p, '.rg-un-t', /Unidade 30/))) ruins.push('passar na U30 não acendeu a régua');
      }
      await A.fecha();
    }
    ok(!ruins.length, '1.440 px: a faixa dos anos aparece na Trilha (a U30 acende o trecho) e no Atlas, e some no Revisar, no Caderno, na Lição de casa, no Sobre e no Brincar' + (ruins.length ? ' (' + ruins.join('; ') + ')' : ''));
  }
});

// =====================================================================================================================
if (faz('visor')) await seguro('visor', async () => {
  secao('N. Ver maior: o visor para fotos, peças, o "Olhe de perto", o mapa da margem e as fichas de filme e livro');
  const comV = id => ATLAS.nos.some(n => n.id === id && n.verbete);
  const PT = comV('hecate') ? 'hecate' : (ATLAS.nos.find(n => n.verbete) || {}).id;
  const U1 = porId['u01-mao-na-parede'] ? 'u01-mao-na-parede' : UNIDADES[0].id;
  const toca = async (A, sel, movel) => {
    await A.p.evaluate(s => { const e = document.querySelector(s); if (e) e.scrollIntoView({ block: 'center' }); }, sel);
    await A.p.waitForTimeout(250);
    if (movel) await A.p.tap(sel); else await A.p.click(sel);
  };
  const visorInfo = p => p.evaluate(() => {
    const d = document.querySelector('dialog.visor');
    if (!d) return { aberto: false, r: [], sw: 0, cw: 0, t: '' };
    const r = d.getBoundingClientRect(), pal = d.querySelector('.visor-palco');
    return { aberto: d.open, r: [r.left, r.top, r.right, r.bottom].map(Math.round), sw: pal.scrollWidth, cw: pal.clientWidth, t: (document.getElementById('visor-t') || {}).textContent || '', html: document.documentElement.classList.contains('visor-aberto') };
  });
  const tras = p => p.evaluate(() => ({ y: Math.round(scrollY), py: Math.round(document.getElementById('painel').scrollTop), hash: location.hash, painel: !document.getElementById('painel').hidden, aberto: !!(document.querySelector('dialog.visor') || {}).open, html: document.documentElement.classList.contains('visor-aberto'), hl: history.length }));

  // 1. a foto do verbete: no celular, a tela inteira; no computador, uma janela de até 1.200 no meio. A de 1280, inteira,
  //    com legenda e crédito. "Fechar", Esc e o Voltar do navegador fecham; o endereço e a rolagem ficam como estavam.
  for (const largura of [390, 1440]) for (const tema of ['claro', 'escuro']) {
    const movel = largura < 600;
    const A = await abre('#/p/' + PT, { largura, tema, movel });
    await prontoPonto(A.p, PT);
    await A.p.evaluate(() => { const b = document.querySelector('#modo-ponto .foto-abre'); if (b) b.scrollIntoView({ block: 'center' }); });
    await A.p.waitForTimeout(500);
    if (!ok(await conta(A.p, '#modo-ponto .foto-abre') > 0, largura + ' px, ' + tema + ': a foto do verbete é um botão de ver maior')) { await A.fecha(); continue; }
    const t0 = await tras(A.p);
    const ruins = [];
    let v1 = null, f1 = null;
    for (const modo of ['Fechar', 'Esc', 'Voltar']) {
      if (movel) await A.p.tap('#modo-ponto .foto-abre'); else await A.p.click('#modo-ponto .foto-abre');
      await A.p.waitForTimeout(700);
      const v = await visorInfo(A.p);
      const f = await A.p.evaluate(() => { const d = document.querySelector('dialog.visor'), i = d && d.querySelector('.visor-foto img'); return { src: i ? (i.currentSrc || i.src) : '', leg: !!(d && d.querySelector('.visor-foto figcaption .legenda')), cred: !!(d && d.querySelector('.visor-foto figcaption .credito a')), foco: document.activeElement && document.activeElement.classList.contains('visor-fecha') }; });
      if (!v1) { v1 = v; f1 = f; }
      if (!v.aberto || !v.html) ruins.push(modo + ': o visor não abriu');
      if (modo === 'Fechar' && largura === 1440 && tema === 'claro') await captura(A.p, 'visor-foto-1440-claro');
      if (modo === 'Fechar') await A.p.click('.visor-fecha');
      else if (modo === 'Esc') await A.p.keyboard.press('Escape');
      else await A.p.goBack();
      await A.p.waitForTimeout(800);
      const t = await tras(A.p);
      if (t.aberto || t.html) ruins.push(modo + ': o visor não fechou');
      if (!t.hash.startsWith('#/p/' + PT) || !t.painel) ruins.push(modo + ': saiu do verbete (' + t.hash + ')');
      if (Math.abs(t.y - t0.y) > 1 || Math.abs(t.py - t0.py) > 1) ruins.push(modo + ': a rolagem mudou (' + t.y + '/' + t.py + ' de ' + t0.y + '/' + t0.py + ')');
      // a entrada do visor fica como "adiante" depois do Voltar (o navegador guarda); abrir de novo a troca, não empilha
      if (t.hl > t0.hl + 1) ruins.push(modo + ': o histórico cresceu para ' + t.hl + ' entradas (eram ' + t0.hl + ')');
    }
    const lugarOk = movel ? v1.r.join() === '0,0,390,844' : (v1.r[2] - v1.r[0] <= 1200 && v1.r[2] - v1.r[0] >= 1000 && Math.abs(v1.r[0] - (1440 - v1.r[2])) <= 2 && v1.r[1] > 0);
    ok(v1.aberto && lugarOk && /-1280\.webp$/.test(f1.src) && f1.leg && f1.cred && f1.foco && v1.sw <= v1.cw, largura + ' px, ' + tema + ': tocar na foto abre o visor ' + (movel ? 'na tela inteira (0 a 390, do topo até embaixo)' : 'no meio, com até 1.200 de largura') + ', com a de 1280, legenda, crédito e o foco em "Fechar", sem rolar de lado (' + v1.r.join(',') + ', ' + (f1.src.split('/').pop() || 'sem imagem') + ')');
    ok(!ruins.length, largura + ' px, ' + tema + ': "Fechar", Esc e o Voltar do navegador fecham o visor; o endereço, a rolagem e o histórico ficam como estavam' + (ruins.length ? ' (' + ruins.slice(0, 3).join('; ') + ')' : ''));
    ok(!A.erros.length && !A.fora.length, largura + ' px, ' + tema + ': a foto no visor sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }
  // tocar na imagem do visor alterna entre inteira e o tamanho real (rola dentro do visor, não a página)
  {
    const A = await abre('#/p/' + PT, { largura: 1440 });
    await prontoPonto(A.p, PT);
    await toca(A, '#modo-ponto .foto-abre', false);
    await A.p.waitForTimeout(700);
    const w0 = await A.p.evaluate(() => Math.round(document.querySelector('dialog.visor .visor-foto img').getBoundingClientRect().width));
    await A.p.click('dialog.visor .visor-foto-q');
    await A.p.waitForTimeout(400);
    const r = await A.p.evaluate(() => { const d = document.querySelector('dialog.visor'), i = d.querySelector('.visor-foto img'), pal = d.querySelector('.visor-palco'); return { w: Math.round(i.getBoundingClientRect().width), nat: i.naturalWidth, rola: pal.scrollHeight > pal.clientHeight, pr: d.querySelector('.visor-foto-q').getAttribute('aria-pressed'), y: scrollY }; });
    ok(r.pr === 'true' && r.w === r.nat && r.w > w0 && r.rola && r.y === 0, 'no visor, tocar na foto passa para o tamanho real (' + w0 + ' → ' + r.w + ' px) e quem rola é o visor');
    await A.fecha();
  }

  // 2. a peça do verbete, a 1.440: vai para o visor (o mesmo nó) com mais de 1.000 de largura e volta para a coluna,
  //    redesenhada; com o visor aberto, o Esc fecha só ele e a página de trás não rola
  {
    const A = await abre('#/p/' + PT, { largura: 1440 });
    await prontoPonto(A.p, PT);
    const tem = await A.p.evaluate(() => {
      const b = [...document.querySelectorAll('#modo-ponto .bl-peca')].find(x => x.querySelector('.bl-peca-topo:not([hidden]) .vm-peca'));
      if (!b) return false;
      b.scrollIntoView({ block: 'center' }); window.__alvo = b.querySelector('.bl-peca-alvo'); window.__bt = b.querySelector('.vm-peca');
      return true;
    });
    if (ok(tem, '1.440 px: o verbete tem uma peça com "Ver maior"')) {
      try { await A.p.waitForFunction(() => window.__alvo && !window.__alvo.classList.contains('carregando') && window.__alvo.querySelector('svg'), null, { timeout: 8000 }); } catch { /* conta abaixo */ }
      const largSvg = () => A.p.evaluate(() => Math.max(0, ...[...window.__alvo.querySelectorAll('svg')].map(s => Math.round(s.getBoundingClientRect().width))));
      const w0 = await A.p.evaluate(() => Math.round(window.__alvo.getBoundingClientRect().width)), s0 = await largSvg();
      const t0 = await tras(A.p);
      await A.p.evaluate(() => window.__bt.click());
      await A.p.waitForTimeout(900);
      const v = await visorInfo(A.p);
      const dentro = await A.p.evaluate(() => ({ mesmo: !!document.querySelector('dialog.visor .visor-palco') && window.__alvo.parentNode === document.querySelector('dialog.visor .visor-palco'), w: Math.round(window.__alvo.getBoundingClientRect().width), lugar: document.querySelectorAll('#modo-ponto .visor-lugar').length, ids: [...document.querySelectorAll('[id]')].map(e => e.id).filter((x, i, l) => l.indexOf(x) !== i).length }));
      const s1 = await largSvg();
      ok(v.aberto && v.r[2] - v.r[0] <= 1200 && dentro.mesmo && dentro.w > 1000 && s1 > 1000 && dentro.lugar === 1 && !dentro.ids, '1.440 px: "Ver maior" leva a própria peça para o visor (' + (v.r[2] - v.r[0]) + ' de largura), onde ela se redesenha com ' + dentro.w + ' px (desenho de ' + s1 + '), deixando o lugar dela guardado na página, sem ids repetidos');
      await captura(A.p, 'visor-peca-1440-claro');
      await A.p.mouse.move(720, 450); await A.p.mouse.wheel(0, 900); await A.p.waitForTimeout(250);
      await A.p.mouse.move(40, 500); await A.p.mouse.wheel(0, 900); await A.p.waitForTimeout(250);
      const meio = await tras(A.p);
      await A.p.keyboard.press('Escape');
      await A.p.waitForTimeout(900);
      const t = await tras(A.p);
      const volta = await A.p.evaluate(() => ({ casa: !!window.__alvo.closest('#modo-ponto .bl-peca'), w: Math.round(window.__alvo.getBoundingClientRect().width), lugar: document.querySelectorAll('.visor-lugar').length, foco: document.activeElement === window.__bt }));
      const s2 = await largSvg();
      ok(meio.y === t0.y && meio.py === t0.py, 'com o visor aberto, a roda do mouse não rola a página de trás (painel em ' + meio.py + ', era ' + t0.py + ')');
      ok(!t.aberto && t.painel && t.hash.startsWith('#/p/' + PT) && volta.casa && Math.abs(volta.w - w0) <= 2 && Math.abs(s2 - s0) <= 2 && !volta.lugar && volta.foco, 'o Esc fecha só o visor: o painel do ponto continua e a peça volta ao bloco (o mesmo nó), redesenhada na largura da coluna (' + volta.w + ' px, desenho de ' + s2 + '; antes ' + w0 + '/' + s0 + '), com o foco no botão');
    }
    ok(!A.erros.length && !A.fora.length, '1.440 px: a peça no visor sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }

  // 3. o mapa pequeno da margem abre o mapa grande, com + e −, sem sair do verbete; "Abrir no Atlas" leva ao Atlas com o
  //    ponto aceso
  for (const largura of [390, 1440]) {
    const movel = largura < 600, tema = movel ? 'escuro' : 'claro';
    const A = await abre('#/p/' + PT, { largura, tema, movel });
    await prontoPonto(A.p, PT);
    await A.p.evaluate(() => { const m = document.querySelector('#modo-ponto .pt-mg-mapa-c'); if (m) m.scrollIntoView({ block: 'center' }); });
    try { await A.p.waitForFunction(() => document.querySelector('#modo-ponto .pt-mg-mapa .mm-palco svg'), null, { timeout: 8000 }); } catch { /* conta abaixo */ }
    await A.p.waitForTimeout(300);
    const pos = await A.p.evaluate(() => { const m = document.querySelector('#modo-ponto .pt-mg-mapa .mm-palco'); if (!m) return null; const r = m.getBoundingClientRect(); return [Math.round(r.left + r.width * 0.3), Math.round(r.top + r.height * 0.6)]; });
    const sinal = await conta(A.p, '#modo-ponto .pt-mg-mapa-c .vm-bt');
    if (!ok(pos && sinal === 1, largura + ' px: o mapa pequeno da margem tem o sinal de ampliar no canto')) { await A.fecha(); continue; }
    const h0 = await A.p.evaluate(() => location.hash);
    if (movel) await A.p.touchscreen.tap(pos[0], pos[1]); else await A.p.mouse.click(pos[0], pos[1]);
    await A.p.waitForTimeout(1200);
    const v = await visorInfo(A.p);
    const m = await A.p.evaluate(() => { const d = document.querySelector('dialog.visor'), mm = d && d.querySelector('.visor-mapa .mm'); return { zoom: d ? d.querySelectorAll('.visor-mapa .mm-ctrl button').length : 0, w: mm ? Math.round(mm.getBoundingClientRect().width) : 0, h: mm ? Math.round(mm.getBoundingClientRect().height) : 0, acoes: d ? [...d.querySelectorAll('.visor-pe .bt')].map(b => b.textContent.trim()) : [], hash: location.hash }; });
    ok(v.aberto && m.zoom === 2 && m.w >= (movel ? 340 : 1000) && m.h >= 260 && m.hash === h0 && v.sw <= v.cw && m.acoes.includes('Abrir no Atlas'), largura + ' px, ' + tema + ': tocar no mapa pequeno abre o mapa grande com + e − (' + m.w + ' × ' + m.h + '), e o endereço não muda para o Atlas (' + m.hash + ')');
    if (movel) await captura(A.p, 'visor-mapa-390-escuro');
    const zoom0 = await conta(A.p, 'dialog.visor .visor-mapa .mm-palco svg');
    if (movel) await A.p.tap('dialog.visor .mm-ctrl button'); else await A.p.click('dialog.visor .mm-ctrl button');
    await A.p.waitForTimeout(500);
    if (movel) await A.p.tap('dialog.visor .visor-pe .bt.pri'); else await A.p.click('dialog.visor .visor-pe .bt.pri');
    await A.p.waitForTimeout(1500);
    const at = await A.p.evaluate(() => ({ hash: location.hash, no: APRENDIZ.foco.no, aberto: !!(document.querySelector('dialog.visor') || {}).open, atlas: !!document.getElementById('modo-atlas') && !document.getElementById('modo-atlas').hidden }));
    ok(!at.aberto && /^#\/atlas/.test(at.hash) && /[?&]no=/.test(at.hash) && at.no === PT && at.atlas, largura + ' px: "Abrir no Atlas" fecha o visor e leva ao Atlas com o ponto aceso (' + at.hash + ')');
    await A.p.goBack();
    await A.p.waitForTimeout(1200);
    const vol = await tras(A.p);
    ok(vol.hash.startsWith('#/p/' + PT) && vol.painel && !vol.aberto, largura + ' px: do Atlas, o Voltar volta ao verbete (a entrada do visor não fica no caminho)');
    ok(!A.erros.length && !A.fora.length && zoom0 === 1, largura + ' px: o mapa grande sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }

  // 4. a cena da tocha (U1, sessão 4): "Ver maior"; no visor os botões dela respondem e o que mudou fica na página.
  //    "Olhe de perto" abre a imagem grande com os pontos numerados.
  for (const largura of [390, 1440]) {
    const movel = largura < 600;
    const A = await abre('#/u/' + U1 + '/s4', { largura, movel });
    await pronto(A.p, 'unidade');
    const temT = await conta(A.p, '.bl-p-tocha .bl-peca-topo .vm-peca');
    if (ok(temT === 1, largura + ' px: a cena da tocha tem "Ver maior"')) {
      await A.p.evaluate(() => { const a = document.querySelector('.bl-p-tocha .bl-peca-alvo'); a.scrollIntoView({ block: 'center' }); window.__alvo = a; });
      try { await A.p.waitForFunction(() => window.__alvo.querySelectorAll('button[aria-pressed="false"]').length > 0, null, { timeout: 8000 }); } catch { /* conta abaixo */ }
      await toca(A, '.bl-p-tocha .vm-peca', movel);
      await A.p.waitForTimeout(900);
      const alvoBt = await A.p.evaluate(() => { const b = [...document.querySelectorAll('dialog.visor .bl-peca-alvo button[aria-pressed="false"]')][0]; if (!b) return null; b.setAttribute('data-pw', '1'); b.scrollIntoView({ block: 'center' }); return b.textContent.trim(); });
      if (alvoBt) { if (movel) await A.p.tap('dialog.visor [data-pw="1"]'); else await A.p.click('dialog.visor [data-pw="1"]'); }
      await A.p.waitForTimeout(400);
      const dentro = await A.p.evaluate(() => { const b = document.querySelector('[data-pw="1"]'), pal = document.querySelector('dialog.visor .visor-palco'); return { pr: b && b.getAttribute('aria-pressed'), mesmo: window.__alvo.parentNode === pal, sw: pal.scrollWidth, cw: pal.clientWidth }; });
      if (largura === 1440) await captura(A.p, 'visor-tocha-1440-claro');
      if (movel) await A.p.tap('.visor-fecha'); else await A.p.click('.visor-fecha');
      await A.p.waitForTimeout(700);
      // a cena se redesenha na largura da sessão (os botões nascem de novo): procura pelo nome
      const fora = await A.p.evaluate(t => { const b = [...window.__alvo.querySelectorAll('button')].find(x => x.textContent.trim() === t); return { pr: b && b.getAttribute('aria-pressed'), casa: !!window.__alvo.closest('.bl-p-tocha') }; }, alvoBt);
      ok(alvoBt && dentro.mesmo && dentro.pr === 'true' && dentro.sw <= dentro.cw && fora.casa && fora.pr === 'true', largura + ' px: no visor, o botão "' + alvoBt + '" da tocha responde, e ao fechar a cena volta à sessão com a mesma escolha');
    }
    const np = (porId[U1] && (le('aprendiz/dados/u/' + U1 + '.json').sessoes.find(s => s.id === 's4') || { blocos: [] }).blocos.find(b => b.t === 'olhe') || {}).pontos;
    if (np && np.length) {
      await toca(A, '.bl-olhe .olhe-quadro .vm-bt', movel);
      await A.p.waitForTimeout(900);
      const o = await A.p.evaluate(() => { const d = document.querySelector('dialog.visor'), q = d && d.querySelector('.visor-palco > .olhe-quadro'), i = q && q.querySelector('img'); return { pts: q ? q.querySelectorAll('.olhe-pt').length : 0, src: i ? (i.currentSrc || i.src) : '', w: i ? Math.round(i.getBoundingClientRect().width) : 0, fala: !!(d && d.querySelector('.visor-palco > .olhe-fala')), bt: q ? getComputedStyle(q.querySelector('.vm-bt')).display : '' }; });
      const pt = await A.p.evaluate(() => { const b = document.querySelector('dialog.visor .olhe-pt:nth-of-type(2)') || document.querySelector('dialog.visor .olhe-pt'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
      if (movel) await A.p.touchscreen.tap(pt[0], pt[1]); else await A.p.mouse.click(pt[0], pt[1]);
      await A.p.waitForTimeout(300);
      const fala = await A.p.evaluate(() => document.querySelector('dialog.visor .olhe-fala').textContent);
      await A.p.keyboard.press('Escape');
      await A.p.waitForTimeout(700);
      const volta = await A.p.evaluate(() => !!document.querySelector('.bl-olhe .bl-foto > .olhe-quadro') && !!document.querySelector('.bl-olhe > .olhe-fala') && !document.querySelector('.visor-lugar'));
      ok(o.pts === np.length && /-1280\.webp$/.test(o.src) && o.w > (movel ? 300 : 560) && o.fala && o.bt === 'none' && /^\d\. /.test(fala.trim()) && volta, largura + ' px: "Olhe de perto" abre a imagem grande (' + o.w + ' px) com os ' + np.length + ' pontos, que respondem no visor, e volta ao lugar ao fechar');
    }
    ok(!A.erros.length && !A.fora.length, largura + ' px: a unidade com o visor sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }

  // 5. a ficha de filme da U1 (sessão 6): o cartaz abre a ficha grande; "Visto" marcado no visor aparece na da página
  for (const largura of [390, 1440]) {
    const movel = largura < 600;
    const A = await abre('#/u/' + U1 + '/s6', { largura, movel, tema: movel ? 'claro' : 'escuro' });
    await pronto(A.p, 'unidade');
    if (ok(await conta(A.p, '.midia-filme .midia-abre') > 0 && await conta(A.p, '.midia-livro .midia-abre') > 0, largura + ' px: o cartaz e a capa das fichas da sessão 6 abrem maior')) {
      await toca(A, '.midia-filme .midia-abre', movel);
      await A.p.waitForTimeout(800);
      const v = await visorInfo(A.p);
      const g = await conta(A.p, 'dialog.visor .midia-filme.grande');
      const vis = await A.p.evaluate(() => { const b = [...document.querySelectorAll('dialog.visor .estado-casa button')].find(x => x.textContent === 'Visto'); if (b) { b.setAttribute('data-pw', 'visto'); b.scrollIntoView({ block: 'center' }); } return !!b; });
      if (vis) { if (movel) await A.p.tap('dialog.visor [data-pw="visto"]'); else await A.p.click('dialog.visor [data-pw="visto"]'); }
      await A.p.waitForTimeout(300);
      if (movel) await A.p.tap('.visor-fecha'); else await A.p.click('.visor-fecha');
      await A.p.waitForTimeout(700);
      const pg = await A.p.evaluate(() => { const b = [...document.querySelector('.midia-filme').querySelectorAll('.estado-casa button')].find(x => x.textContent === 'Visto'); return b && b.getAttribute('aria-pressed'); });
      ok(v.aberto && g === 1 && vis && pg === 'true' && v.sw <= v.cw, largura + ' px: tocar no cartaz abre a ficha grande; "Visto" marcado no visor aparece na ficha da página ao fechar');
      await toca(A, '.midia-livro .midia-t-bt', movel);
      await A.p.waitForTimeout(700);
      ok(await conta(A.p, 'dialog.visor .midia-livro.grande') === 1, largura + ' px: o título do livro também abre a ficha grande');
      await A.p.keyboard.press('Escape');
      await A.p.waitForTimeout(500);
    }
    ok(!A.erros.length && !A.fora.length, largura + ' px: as fichas no visor sem erro e sem pedido a terceiros' + (A.erros.length ? ' (' + A.erros[0] + ')' : ''));
    await A.fecha();
  }

  // 6. em cada página aberta, toda foto e toda peça (menos a tabela das lentes e a que ficou vazia) têm o ver maior
  {
    const PAGS = UNIDADES.find(u => u.id === U1).sessoes.map(s => '#/u/' + U1 + '/' + s.id).concat(['#/p/' + PT, '#/p/boitata'].filter(r => comV(r.slice(4))));
    const u34 = UNIDADES.find(u => u.id === 'u34-boyer');
    if (u34) PAGS.push('#/u/u34-boyer/' + u34.sessoes[u34.sessoes.length - 1].id);
    const sem = [];
    let nf = 0, np = 0, ntl = 0;
    const errosP = [];
    for (const rota of PAGS) {
      const A = await abre(rota, { largura: 1440 });
      if (/^#\/p\//.test(rota)) await prontoPonto(A.p, rota.slice(4)); else await pronto(A.p, 'unidade');
      await A.p.evaluate(async () => { for (const e of document.querySelectorAll('section.modo:not([hidden]) .bl-peca-alvo')) { e.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 120)); } });
      try { await A.p.waitForFunction(() => !document.querySelector('section.modo:not([hidden]) .bl-peca-alvo.carregando'), null, { timeout: 6000 }); } catch { /* conta abaixo */ }
      await A.p.waitForTimeout(200);
      const r = await A.p.evaluate(() => {
        const raiz = document.getElementById('painel'), out = { f: 0, p: 0, tl: 0, sem: [] };
        for (const f of raiz.querySelectorAll('.bl-foto')) { out.f++; if (!f.querySelector(':scope > .foto-abre') && !f.querySelector(':scope > .olhe-quadro > .vm-bt')) out.sem.push('foto ' + ((f.querySelector('img') || {}).alt || '').slice(0, 30)); }
        for (const b of raiz.querySelectorAll('.bl-peca')) {
          const a = b.querySelector('.bl-peca-alvo'), nome = a && a.getAttribute('data-peca'), topo = b.querySelector(':scope > .bl-peca-topo');
          if (nome === 'tabela-lentes') { out.tl++; if (topo) out.sem.push('a tabela das lentes ganhou "Ver maior"'); continue; }
          if (a && a.classList.contains('vazia')) { if (topo && !topo.hidden) out.sem.push('peça vazia ' + nome + ' com "Ver maior"'); continue; }
          out.p++; if (!topo || topo.hidden || !topo.querySelector('.vm-peca')) out.sem.push('peça ' + nome);
        }
        return out;
      });
      nf += r.f; np += r.p; ntl += r.tl;
      for (const x of r.sem) sem.push(rota + ': ' + x);
      if (A.erros.length || A.fora.length) errosP.push(rota + ': ' + (A.erros[0] || A.fora[0]));
      await A.fecha();
    }
    ok(!sem.length && nf > 3 && np > 3 && (!u34 || ntl === 1), 'em ' + PAGS.length + ' páginas (as sessões da U1, o verbete, a última da U34), as ' + nf + ' fotos e as ' + np + ' peças têm o botão de ver maior; a tabela das lentes fica só com a tela cheia dela' + (sem.length ? ' (' + sem.slice(0, 3).join('; ') + ')' : ''));
    ok(!errosP.length, 'as páginas com o ver maior sem erro e sem pedido a terceiros' + (errosP.length ? ' (' + errosP[0] + ')' : ''));
  }
});

await nav.close();
await srv.fecha();
console.log('\n' + (oks + falhas) + ' checagens: ' + oks + ' ok, ' + falhas + ' falha(s).' + (CAPTURAS ? ' ' + nCap + ' capturas em docs/aprendiz/capturas/v3/ e ' + nCap4 + ' em v4/ e ' + nCap5 + ' em volta4/.' : ''));
if (falhas) { console.log('\nFalhas:\n- ' + lista.join('\n- ')); process.exit(1); }
console.log('TUDO OK');
