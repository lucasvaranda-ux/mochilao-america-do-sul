// Aprendiz sem internet. Filho do estudos/sw.js, com quatro caches:
//   casca  (aprendiz-casca-<versão>): a página, os estilos, os scripts, os modos, as peças, os ícones e o mapa.
//          Cópia na hora e atualiza por trás. Troca inteira quando a VERSAO sobe.
//   dados  (aprendiz-dados): atlas, conexões, mídias, busca, filmes, lentes (volta 3) e cada unidade. Rede primeiro; sem rede, a cópia.
//   verbetes (aprendiz-verbetes): dados/v/<id>.json, a página de estudo de cada ponto (volta 4). Rede primeiro; sem rede,
//          a cópia. O verbete aberto fica guardado; "Guardar" leva só os pontos que a pessoa abriu, leu ou quer ver
//          depois (os 1.030 de uma vez pesariam demais). Verbete nunca aberto, sem rede: a página mostra o resumo do atlas.
//   imagens (aprendiz-img): fotos das unidades e dos verbetes e cartazes do Whatch. Cópia primeiro (o nome não muda).
// No endereço do app (aprendiz.madeinbr.app) o escopo é "/"; em outro endereço, "/aprendiz".
// Diferente do Estudos, aqui um 404 é só erro: a página mostra "Tentar de novo".
// Ao mudar a lista de arquivos da casca ou a lógica deste arquivo, subir a VERSAO.
var VERSAO = 'v4';
var CASCA = 'aprendiz-casca-' + VERSAO;
var DADOS = 'aprendiz-dados';
var VERBETES = 'aprendiz-verbetes';
var IMG = 'aprendiz-img';
var RAIZ = new URL(self.registration.scope).pathname === '/';
var APP = RAIZ ? '/' : '/aprendiz';
var R = '/aprendiz/';
var MODOS = ['trilha', 'unidade', 'casa', 'revisar', 'caderno', 'sobre', 'atlas', 'brincar', 'ponto'];
var PECAS = ['arvore', 'boi-vira-a', 'caverna', 'cinco-vozes', 'correntes', 'dois-lados', 'lentes', 'linha-local', 'mapa-mundo',
  'palavra-viaja', 'passo-a-passo', 'potencia', 'rede', 'regua', 'tocha', 'tres-janelas', 'tres-raizes',
  'porta-fechada', 'regra-do-dia', 'livro-viaja', 'buda-muda', 'tres-respostas', 'o-que-depende', 'seita-a-imperio', 'pedra-e-barro',
  'prensa', 'troca-1492', 'claro-escuro', 'lampioes', 'fazer-nacao', 'devorar', 'tres-roupas', 'exilios', 'roda',
  'frase-inteira', 'elos', 'efervescencia', 'limiar', 'piscadela', 'conta-da-vaca', 'quase-comum', 'tabela-lentes',
  'cinco-cenas', 'quem-e-quem', 'uma-linha-por-povo', 'linha-do-episodio'];
var CASCA_ARQS = [APP, R + 'aprendiz.css', R + 'css/b.css', R + 'css/c.css', R + 'css/d.css', R + 'css/d2.css', R + 'css/d3.css', R + 'css/d4.css', R + 'css/d5.css', R + 'css/d6.css', R + 'css/b3.css',
  R + 'css/c4.css', R + 'css/d7.css', R + 'css/b4.css',
  R + 'base.js', R + 'guarda.js', R + 'revisao.js', R + 'app.js', R + 'mapa/mundo.json',
  R + 'manifest.webmanifest', R + 'manifest-app.webmanifest', R + 'icone.svg', R + 'icone-180.png', R + 'icone-192.png', R + 'icone-512.png', R + 'icone-mask-512.png']
  .concat(MODOS.map(function (m) { return R + 'modos/' + m + '.js'; }))
  .concat(PECAS.map(function (p) { return R + 'pecas/' + p + '.js'; }));
// o que vem junto com a trilha inteira, além do que a página pede
// (a Estante e a busca no texto, da volta 4, também: são pequenas e servem sem rede)
var DADOS_FIXOS = [R + 'dados/atlas.json', R + 'dados/conexoes.json', R + 'dados/midias.json', R + 'dados/busca.json', R + 'dados/filmes-onde.json', R + 'dados/lentes.json',
  R + 'dados/estante.json', R + 'dados/busca-texto.json'];
var RE_VERBETE = /\/dados\/v\/([a-z0-9][a-z0-9-]*)\.json$/;

function ehDado(p) { return p.indexOf(R + 'dados/') === 0; }
function ehVerbete(p) { return p.indexOf(R + 'dados/v/') === 0; }
function ehImg(p) { return p.indexOf(R + 'img/') === 0 || /^\/telas\/cartazes\/[0-9a-f]{16}\.(webp|jpg|jpeg|png)$/.test(p); }
function cacheDe(p) { return ehVerbete(p) ? VERBETES : ehDado(p) ? DADOS : ehImg(p) ? IMG : CASCA; }

// na instalação: a casca e os dados do atlas (a página pode ter pedido o atlas antes de o service worker existir;
// sem isto, a primeira carga não abria sem internet). As unidades entram quando são abertas ou com "Guardar".
function preenche(nome, lista) {
  return caches.open(nome).then(function (c) {
    return Promise.all(lista.map(function (u) {
      return fetch(u, { cache: 'reload' }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {});
    }));
  });
}
self.addEventListener('install', function (ev) {
  ev.waitUntil(Promise.all([preenche(CASCA, CASCA_ARQS), preenche(DADOS, DADOS_FIXOS)]).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('aprendiz-casca-') === 0 && k !== CASCA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function rede(req, guardaEm, chave) {
  return fetch(req).then(function (r) {
    if (r && r.ok && guardaEm) { var copia = r.clone(); caches.open(guardaEm).then(function (c) { return c.put(chave || req, copia); }).catch(function () {}); }
    return r;
  });
}

// ---------- "Guardar para ler sem internet" ----------
// A página manda { tipo: 'guardar', urls: [...] } com uma porta (MessageChannel) e recebe { n, total, erro }.
// Além do que veio na lista, guarda a casca, os filmes, as fotos das unidades (640 px) e os cartazes,
// e apaga as unidades e as fotos que saíram do atlas.
function caminhoOk(u) {
  try { var x = new URL(u, self.location.origin); return x.origin === self.location.origin && (x.pathname.indexOf(R) === 0 || ehImg(x.pathname)) ? x.pathname : null; }
  catch (e) { return null; }
}
function baixa(p) {
  return fetch(p, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + p);
    var copia = r.clone();
    return caches.open(cacheDe(p)).then(function (c) { return c.put(p, copia); }).then(function () { return r; });
  });
}
function guardar(urls) {
  var lista = [], visto = {}, n = 0, erros = [];
  function poe(p) { if (p && !visto[p]) { visto[p] = 1; lista.push(p); } }
  (Array.isArray(urls) ? urls : []).slice(0, 1500).forEach(function (u) { poe(caminhoOk(String(u))); });
  DADOS_FIXOS.forEach(poe);
  CASCA_ARQS.forEach(poe);
  function um(p) { return baixa(p).then(function (r) { n++; return r; }, function (e) { erros.push(e && e.message || String(e)); return null; }); }
  var unidades = lista.filter(function (p) { return /\/dados\/u\/[a-z0-9-]+\.json$/.test(p); });
  // os verbetes que vieram na lista (os pontos que a pessoa abriu) e os que já estão guardados: só as fotos deles
  // entram (e ficam), não as dos 1.030
  var verbetes = {};
  lista.forEach(function (p) { var m = RE_VERBETE.exec(p); if (m) verbetes[m[1]] = 1; });
  function fotoFica(im) {
    if (!im) return false;
    if ((im.pedido_por || []).length || !Array.isArray(im.pedido_por_verbete)) return true;
    return im.pedido_por_verbete.some(function (v) { return verbetes[v]; });
  }
  return caches.open(VERBETES).then(function (c) { return c.keys(); }).then(function (ks) {
    ks.forEach(function (k) { var m = RE_VERBETE.exec(new URL(k.url).pathname); if (m) verbetes[m[1]] = 1; });
  }).catch(function () { /* sem verbetes guardados */ }).then(function () { return Promise.all(lista.map(function (p) {
    // fotos que as mídias pedem e cartazes dos filmes saem dos próprios arquivos
    if (p === R + 'dados/midias.json') return um(p).then(function (r) { return r ? r.json().then(function (m) { return (m.imagens || []).map(function (im) { return fotoFica(im) && /^[a-z0-9][a-z0-9-]*$/.test(im.arquivo || '') ? R + 'img/' + im.arquivo + '-640.webp' : null; }); }) : []; }).catch(function () { return []; });
    if (p === R + 'dados/filmes-onde.json') return um(p).then(function (r) { return r ? r.json().then(function (d) { var it = (d && d.itens) || {}; return Object.keys(it).map(function (k) { var c = it[k] && (it[k].cartaz || it[k].local); return typeof c === 'string' && ehImg(c) ? c : null; }); }) : []; }).catch(function () { return []; });
    return um(p).then(function () { return []; });
  })); }).then(function (grupos) {
    var imgs = [], vi = {};
    grupos.forEach(function (g) { (g || []).forEach(function (p) { if (p && !vi[p]) { vi[p] = 1; imgs.push(p); } }); });
    // de pouco em pouco, para não pedir tudo de uma vez
    var fila = imgs.slice();
    function proxima() { var p = fila.shift(); if (!p) return Promise.resolve(); return caches.match(p, { cacheName: IMG }).then(function (c) { return c ? (n++, null) : um(p); }).then(proxima); }
    return Promise.all([proxima(), proxima(), proxima(), proxima()]).then(function () {
      return limpa(unidades, imgs);
    }).then(function () { return { n: n, total: lista.length + imgs.length, erro: erros.length ? erros.length + ' falharam (' + erros[0] + ')' : null }; });
  });
}
// apaga do aparelho as unidades e as fotos de 640 px que não estão mais na lista (as de 1280 e os cartazes vistos ficam até a VERSAO mudar)
function limpa(unidades, imgs) {
  if (!unidades.length) return Promise.resolve();
  var ficaU = {}, ficaI = {};
  unidades.forEach(function (p) { ficaU[p] = 1; });
  imgs.forEach(function (p) { ficaI[p] = 1; });
  return Promise.all([
    caches.open(DADOS).then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { var p = new URL(k.url).pathname; return /\/dados\/u\/[a-z0-9-]+\.json$/.test(p) && !ficaU[p] ? c.delete(k) : null; })); }); }),
    imgs.length ? caches.open(IMG).then(function (c) { return c.keys().then(function (ks) { return Promise.all(ks.map(function (k) { var p = new URL(k.url).pathname; return /-640\.webp$/.test(p) && p.indexOf(R + 'img/') === 0 && !ficaI[p] ? c.delete(k) : null; })); }); }) : null
  ]);
}

self.addEventListener('message', function (ev) {
  var d = ev.data || {}, porta = ev.ports && ev.ports[0];
  function responde(x) { try { if (porta) porta.postMessage(x); } catch (e) { /* a página fechou */ } }
  if (d.tipo === 'guardar') {
    ev.waitUntil(guardar(d.urls).then(responde, function (e) { responde({ n: 0, total: 0, erro: e && e.message || 'erro' }); }));
  } else if (d.tipo === 'estado') {
    // quantos arquivos este aparelho guarda, por cache
    ev.waitUntil(Promise.all([CASCA, DADOS, IMG, VERBETES].map(function (k) { return caches.open(k).then(function (c) { return c.keys(); }).then(function (ks) { return ks.length; }); }))
      .then(function (q) { responde({ versao: VERSAO, casca: q[0], dados: q[1], imagens: q[2], verbetes: q[3] }); }, function () { responde({ versao: VERSAO }); }));
  } else if (d.tipo === 'esquece') {
    ev.waitUntil(Promise.all([caches.delete(DADOS), caches.delete(IMG), caches.delete(VERBETES)]).then(function () { responde({ ok: true }); }));
  }
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== location.origin) return;          // fontes do Google e o YouTube: o navegador decide (nunca ficam guardados)
  var p = u.pathname;

  // páginas: as rotas são "#", então é sempre o mesmo arquivo. Primeiro a rede; sem rede, a casca guardada.
  if (req.mode === 'navigate') {
    var ehApp = p === APP || p === '/aprendiz' || p === '/aprendiz.html' || (RAIZ && (p === '/' || p === '/index.html'));
    if (!ehApp) return;
    ev.respondWith(rede(req, CASCA, APP).catch(function () {
      return caches.match(APP, { cacheName: CASCA }).then(function (c) { return c || Response.error(); });
    }));
    return;
  }

  // dados: primeiro a rede (pega a unidade nova); com erro ou sem rede, a cópia do aparelho; sem cópia, o erro de verdade
  // (o verbete vai para o cache próprio: o que se abre fica guardado; sem cópia e sem rede, erro de rede, e a página
  // mostra o resumo do ponto pelo atlas)
  if (ehDado(p)) {
    var chave = u.origin + p, onde = ehVerbete(p) ? VERBETES : DADOS;
    ev.respondWith(rede(req, onde, chave).then(function (r) {
      if (r.ok) return r;
      return caches.match(chave, { cacheName: onde }).then(function (c) { return c || r; });
    }).catch(function () {
      return caches.match(chave, { cacheName: onde }).then(function (c) { return c || Response.error(); });
    }));
    return;
  }

  // fotos e cartazes: a cópia primeiro; sem cópia, a rede (e guarda). Sem rede, a foto de 1280 cai na de 640 guardada.
  if (ehImg(p)) {
    var k = u.origin + p;
    ev.respondWith(caches.match(k, { cacheName: IMG }).then(function (c) {
      if (c) return c;
      return rede(req, IMG, k).catch(function () {
        var menor = /-1280\.webp$/.test(p) ? u.origin + p.replace(/-1280\.webp$/, '-640.webp') : null;
        return (menor ? caches.match(menor, { cacheName: IMG }) : Promise.resolve(null)).then(function (m) { return m || Response.error(); });
      });
    }));
    return;
  }

  // o resto do app (estilos, scripts, modos, peças, ícones, mapa): a cópia na hora, e atualiza por trás
  if (CASCA_ARQS.indexOf(p) >= 0) {
    ev.respondWith(caches.match(p, { cacheName: CASCA }).then(function (c) {
      var nova = rede(req, CASCA, p).catch(function () { return c || Response.error(); });
      return c || nova;
    }));
  }
});
