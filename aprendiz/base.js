// Aprendiz: utilidades comuns, carregadores sob demanda (dados, peças, modos, scripts),
// o foco compartilhado entre os modos e a leitura e escrita da rota no endereço (#).
// Contrato completo em aprendiz/CONTRATO.md. Este arquivo não desenha nada e não mexe na página:
// quem monta a casca é aprendiz/app.js. Texto vindo dos dados entra sempre por textContent.
(function (g) {
  'use strict';
  var HOJE = 2026;
  var NS = 'http://www.w3.org/2000/svg';
  var RAIZ = '/aprendiz/';

  // ---------- criar elementos ----------
  function poe(e, filhos) {
    for (var i = 0; i < filhos.length; i++) {
      var k = filhos[i];
      if (k == null || k === false) continue;
      if (Array.isArray(k)) { poe(e, k); continue; }
      e.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k);
    }
    return e;
  }
  function cria(e, attrs, filhos) {
    if (attrs) for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.setAttribute('class', v);
      else if (k === 'text') e.textContent = v;
      else if (k === 'style' && typeof v === 'object') { for (var p in v) e.style.setProperty(p, v[p]); }
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    return poe(e, filhos);
  }
  /** elemento HTML: h('p', { class: 'x' }, 'texto', outroElemento) */
  function h(tag, attrs) { return cria(document.createElement(tag), attrs, Array.prototype.slice.call(arguments, 2)); }
  /** elemento SVG: s('circle', { cx: 1, cy: 2, r: 3 }) */
  function s(tag, attrs) { return cria(document.createElementNS(NS, tag), attrs, Array.prototype.slice.call(arguments, 2)); }
  /** esvazia um elemento sem passar por HTML */
  function limpa(el) { while (el && el.firstChild) el.removeChild(el.firstChild); return el; }

  function urlOk(u) { return typeof u === 'string' && /^https:\/\/[^\s<>"']+$/.test(u); }
  /** link para fora (só https); sem endereço válido devolve só o texto */
  function link(texto, url) {
    return urlOk(url) ? h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, texto) : document.createTextNode(texto);
  }
  function idOk(id) { return typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id); }
  function ytOk(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id); }

  // ---------- números e tempo ----------
  function int(n) { return Math.round(n).toLocaleString('pt-BR'); }
  function dec(n, casas) { return n.toLocaleString('pt-BR', { maximumFractionDigits: casas == null ? 1 : casas }); }
  function compacto(n) {
    var a = Math.abs(n);
    if (a >= 1e9) return dec(n / 1e9, 1) + (a >= 2e9 ? ' bilhões' : ' bilhão');
    if (a >= 1e6) return dec(n / 1e6, 1) + (a >= 2e6 ? ' milhões' : ' milhão');
    if (a >= 1e4) return dec(n / 1e3, 0) + ' mil';
    return int(n);
  }
  /** ano com sinal -> texto: -428 "428 a.C."; 1500 "1500"; -40000 "40 mil a.C." */
  function ano(n) {
    if (n == null || isNaN(n)) return '';
    if (n <= -10000) return dec(-n / 1000, 1) + ' mil a.C.';
    if (n < 0) return String(Math.round(-n)) + ' a.C.';
    return String(Math.round(n));
  }
  /** quantos anos atrás (não existe ano zero) */
  function anosAtras(n) { return HOJE - n - (n < 0 ? 1 : 0); }
  function atras(n) {
    if (n == null || isNaN(n)) return '';
    var d = anosAtras(n);
    if (d <= 0) return 'agora';
    if (d >= 1e6) return dec(d / 1e6, 1) + (d >= 2e6 ? ' milhões de anos atrás' : ' milhão de anos atrás');
    if (d >= 20000) return dec(d / 1000, 0) + ' mil anos atrás';
    return int(d) + (d === 1 ? ' ano atrás' : ' anos atrás');
  }
  /** a mesma escala do robô (scripts/aprendiz-atlas.mjs): ano -> x de 0 (o mais antigo) a 1 (agora) */
  var ESCALA = { hoje: HOJE, min: 30, max: 250000 };
  function xTempo(n, esc) {
    esc = esc || ESCALA;
    var d = esc.hoje - n - (n < 0 ? 1 : 0);
    d = Math.min(esc.max, Math.max(esc.min, d));
    return (Math.log(esc.max) - Math.log(d)) / (Math.log(esc.max) - Math.log(esc.min));
  }
  /** o inverso: x -> ano (arredondado) */
  function anoDeX(x, esc) {
    esc = esc || ESCALA;
    var d = Math.exp(Math.log(esc.max) - Math.min(1, Math.max(0, x)) * (Math.log(esc.max) - Math.log(esc.min)));
    var a = esc.hoje - d;
    return Math.round(a <= 0 ? a - 1 : a);
  }
  /** a era (objeto de atlas.eras) de um ano */
  function eraDe(n, eras) {
    if (!eras || !eras.length) return null;
    for (var i = 0; i < eras.length; i++) if (n >= eras[i].inicio && n < eras[i].fim) return eras[i];
    return n < eras[0].inicio ? eras[0] : eras[eras.length - 1];
  }
  /** data local AAAA-MM-DD (sem hora: não quebra com fuso nem horário de verão) */
  function hoje(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // ---------- mapa (mesma projeção de scripts/aprendiz-mapa.mjs) ----------
  var A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  function equalEarth(lon, lat) {
    var lam = lon * Math.PI / 180, phi = lat * Math.PI / 180;
    var l = Math.asin(M * Math.sin(phi)), l2 = l * l, l6 = l2 * l2 * l2;
    return [lam * Math.cos(l) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))), l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2))];
  }
  var XMAX = equalEarth(180, 0)[0], YMAX = equalEarth(0, 90)[1];
  var PROJ = { largura: 1000, k: 500 / XMAX, cx: 500, cy: YMAX * (500 / XMAX) };
  /** [lat, lon] -> [x, y] no viewBox de aprendiz/mapa/mundo.json (passe mundo.proj; sem ele, usa o padrão) */
  function projeta(lat, lon, proj) {
    proj = proj || PROJ;
    var p = equalEarth(lon, lat);
    return [proj.cx + proj.k * p[0], proj.cy - proj.k * p[1]];
  }

  // ---------- busca e sorteio ----------
  /** minúsculas, sem acento: para busca */
  function norm(t) { return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  /** sorteio reproduzível: semente (texto ou número) -> função que devolve de 0 a 1 */
  function sorteio(semente) {
    var a = 0, t = String(semente == null ? '' : semente);
    for (var i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 2654435761) >>> 0;
    a = a || 0x9e3779b9;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var r = Math.imul(a ^ (a >>> 15), 1 | a);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- visual ----------
  var reduz = !!(g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /** glifo de um domínio (pelo id do domínio ou pelo nome do glifo), como <svg class="glifo"> */
  var GLIFOS = {
    chama: 'M8 1.5c1.9 2.6 4.6 4.9 4.6 8.2A4.6 4.6 0 0 1 3.4 9.7C3.4 7.5 4.9 6 6 4.6c.3 1.5 1 2.4 1.9 2.9C8.3 5.6 8.3 3.6 8 1.5z',
    circulo: 'M8 2.2a5.8 5.8 0 1 1 0 11.6A5.8 5.8 0 0 1 8 2.2zm0 2.3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
    losango: 'M8 1.2 14.8 8 8 14.8 1.2 8z',
    quadrado: 'M2.6 2.6h10.8v10.8H2.6z',
    folha: 'M13.8 2.2C7 2.2 2.2 5.6 2.2 11.6c0 1 .2 1.6.4 2.2 1-3.6 3.4-6 6.6-7.6-2.6 2-4.4 4.4-5.4 7.6.6.1 1.2.2 1.8.2 5.6 0 8.2-4.6 8.2-11.8z',
    triangulo: 'M8 1.8 14.8 13.8H1.2z',
    hexagono: 'M8 1.2 13.9 4.6v6.8L8 14.8 2.1 11.4V4.6z'
  };
  var DOM_GLIFO = { fe: 'chama', filosofia: 'circulo', arte: 'losango', historia: 'quadrado', letras: 'folha', terra: 'triangulo', lente: 'hexagono' };
  function glifo(nome, titulo) {
    var d = GLIFOS[nome] || GLIFOS[DOM_GLIFO[nome]] || GLIFOS.circulo;
    var el = s('svg', { class: 'glifo', viewBox: '0 0 16 16', 'aria-hidden': titulo ? null : 'true', role: titulo ? 'img' : null, focusable: 'false' }, s('path', { d: d, 'fill-rule': 'evenodd' }));
    if (titulo) el.insertBefore(s('title', null, titulo), el.firstChild);
    return el;
  }
  /** valor de uma variável de cor no elemento: cor(el, 'acento') */
  function cor(el, nome) { return getComputedStyle(el).getPropertyValue('--' + nome).trim(); }
  /** chama fn(true/false) quando el entra/sai da tela. opcoes: { uma: true (padrão), margem } */
  function aoVer(el, fn, opcoes) {
    opcoes = opcoes || {};
    var uma = opcoes.uma !== false;
    if (!('IntersectionObserver' in g)) { fn(true); return { parar: function () {} }; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { fn(true, e); if (uma) io.disconnect(); }
        else if (!uma) fn(false, e);
      });
    }, { rootMargin: opcoes.margem || '200px 0px 200px 0px', threshold: opcoes.limiar || 0 });
    io.observe(el);
    return { parar: function () { io.disconnect(); } };
  }
  /** largura útil de um elemento (para desenhar o SVG no tamanho certo e refazer ao girar a tela) */
  function aoMedir(el, fn) {
    var ult = 0, ro = null;
    function mede() { var w = Math.round(el.getBoundingClientRect().width); if (w && Math.abs(w - ult) > 2) { ult = w; fn(w); } }
    if ('ResizeObserver' in g) { ro = new ResizeObserver(mede); ro.observe(el); } else g.addEventListener('resize', mede);
    mede();
    return { parar: function () { if (ro) ro.disconnect(); else g.removeEventListener('resize', mede); } };
  }
  /** "Ver os números": tabela recolhida, para quem não vê o desenho ou quer o dado */
  function tabela(titulo, colunas, linhas) {
    var t = h('table', null,
      h('thead', null, h('tr', null, colunas.map(function (c) { return h('th', { scope: 'col' }, c); }))),
      h('tbody', null, linhas.map(function (l) { return h('tr', null, l.map(function (c) { return h('td', null, c == null ? '' : c); })); })));
    return h('details', { class: 'pc-tabela' }, h('summary', null, titulo || 'Ver os números'), t);
  }
  function fonte(texto, url) { return h('p', { class: 'pc-fonte' }, 'Fonte: ', link(texto, url)); }
  /** botões de escolha única. opcoes: [{ id, rotulo }] */
  function botoes(opcoes, valor, aoMudar, rotulo) {
    var caixa = h('div', { class: 'pc-botoes', role: 'group', 'aria-label': rotulo || 'Escolha' });
    opcoes.forEach(function (o) {
      caixa.appendChild(h('button', {
        type: 'button', 'aria-pressed': o.id === valor ? 'true' : 'false',
        onclick: function () {
          Array.prototype.forEach.call(caixa.children, function (b) { b.setAttribute('aria-pressed', 'false'); });
          this.setAttribute('aria-pressed', 'true'); aoMudar(o.id);
        }
      }, o.rotulo));
    });
    return caixa;
  }
  function escala(d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); }; }
  function escalaLog(d0, d1, r0, r1) { var a = Math.log(d0), b = Math.log(d1); return function (v) { return r0 + (Math.log(v) - a) / (b - a) * (r1 - r0); }; }
  /** avisa leitores de tela (região aria-live #ao-vivo da casca, se existir) */
  function anuncia(texto) {
    var el = document.getElementById('ao-vivo'); if (!el) return;
    el.textContent = ''; setTimeout(function () { el.textContent = texto; }, 30);
  }

  // ---------- eventos ----------
  function emite(nome, detalhe, cancelavel) {
    var ev;
    try { ev = new CustomEvent(nome, { detail: detalhe, cancelable: !!cancelavel }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent(nome, false, !!cancelavel, detalhe); }
    return g.dispatchEvent(ev);
  }

  // ---------- carregar scripts, dados, peças e modos ----------
  var scripts = {};
  /** injeta <script src> do próprio site uma vez; devolve Promise */
  function carregaScript(src) {
    if (scripts[src]) return scripts[src];
    scripts[src] = new Promise(function (ok, falha) {
      var el = document.createElement('script');
      el.src = src; el.async = true;
      el.onload = function () { ok(); };
      el.onerror = function () { delete scripts[src]; falha(new Error('não carregou ' + src)); };
      document.head.appendChild(el);
    });
    return scripts[src];
  }

  var cacheDados = {};
  var NOMES_DADOS = { atlas: 'dados/atlas.json', conexoes: 'dados/conexoes.json', midias: 'dados/midias.json', busca: 'dados/busca.json', 'busca-texto': 'dados/busca-texto.json', estante: 'dados/estante.json', 'filmes-onde': 'dados/filmes-onde.json', mundo: 'mapa/mundo.json', lentes: 'dados/lentes.json' };
  /** dados('atlas' | 'conexoes' | 'midias' | 'busca' | 'busca-texto' | 'estante' | 'filmes-onde' | 'mundo' | 'lentes'
      | 'u/<id da unidade>' | 'v/<id do ponto>') -> Promise do JSON. 'v/<id>' é o verbete do ponto (só existe quando o nó
      tem `verbete`). Fica na memória; se falhar, sai da memória (o próximo pedido tenta de novo). */
  function dados(nome) {
    var caminho = NOMES_DADOS[nome];
    if (!caminho) {
      var m = /^([uv])\/([a-z0-9][a-z0-9-]*)$/.exec(String(nome));
      if (!m) return Promise.reject(new Error('dado desconhecido: ' + nome));
      caminho = 'dados/' + m[1] + '/' + m[2] + '.json';
    }
    if (cacheDados[nome]) return cacheDados[nome];
    cacheDados[nome] = fetch(api.raiz + caminho, { credentials: 'same-origin' }).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status + ' em ' + caminho); e.status = r.status; throw e; }
      return r.json();
    }).catch(function (e) { delete cacheDados[nome]; throw e; });
    return cacheDados[nome];
  }

  var pecas = {};
  function nomeOk(n) { return typeof n === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(n); }
  /** registra uma peça: APRENDIZ.peca('nome', function (el, dados, U, args) { ... }) */
  function peca(nome, fn) { if (nomeOk(nome) && typeof fn === 'function') pecas[nome] = fn; }
  /** garante que a peça está registrada (carrega aprendiz/pecas/<nome>.js se preciso) */
  function carregaPeca(nome) {
    if (!nomeOk(nome)) return Promise.reject(new Error('nome de peça inválido'));
    if (pecas[nome]) return Promise.resolve(pecas[nome]);
    return carregaScript(api.raiz + 'pecas/' + nome + '.js').then(function () {
      if (!pecas[nome]) throw new Error('o arquivo da peça ' + nome + ' não a registrou');
      return pecas[nome];
    });
  }
  /** monta uma peça dentro de el. dados = { atlas, unidade, ... } (contexto); args = o "args" do bloco.
      Nunca lança: em erro, ou se a peça deixar el vazio, el ganha a classe "vazia" e some. */
  function montaPeca(el, nome, args, ctx) {
    el.classList.add('peca', 'carregando');
    el.setAttribute('data-peca', nome);
    return carregaPeca(nome).then(function (fn) {
      return fn(el, ctx || {}, util, args || {});
    }).then(function () {
      el.classList.remove('carregando');
      if (!el.firstChild) el.classList.add('vazia');
    }, function (e) {
      el.classList.remove('carregando'); el.classList.add('vazia');
      if (g.console) console.warn('peça ' + nome + ':', e && e.message ? e.message : e);
    });
  }
  /** monta a peça só quando ela chega perto da tela */
  function vigiaPeca(el, nome, args, ctx) {
    el.classList.add('peca', 'carregando');
    return new Promise(function (ok) { aoVer(el, function () { montaPeca(el, nome, args, ctx).then(ok); }); });
  }

  var modos = {};
  /** registra um modo: APRENDIZ.modo('atlas', { montar: function (el, ctx) {}, atualizar: function (el, ctx) {}, desmontar: function (el) {} }) */
  function modo(nome, def) { if (nomeOk(nome) && def && typeof def.montar === 'function') { modos[nome] = def; emite('aprendiz:modo-registrado', { modo: nome }); } }
  /** garante que o modo está registrado (carrega aprendiz/modos/<nome>.js se preciso) */
  function carregaModo(nome) {
    if (!nomeOk(nome)) return Promise.reject(new Error('nome de modo inválido'));
    if (modos[nome]) return Promise.resolve(modos[nome]);
    return carregaScript(api.raiz + 'modos/' + nome + '.js').then(function () {
      if (!modos[nome]) throw new Error('o arquivo do modo ' + nome + ' não o registrou');
      return modos[nome];
    });
  }

  // ---------- foco compartilhado ----------
  function focoVazio() { return { no: null, unidade: null, anos: null, dominios: [] }; }
  function limpaFoco(f) {
    var o = focoVazio();
    if (!f || typeof f !== 'object') return o;
    if (idOk(f.no)) o.no = f.no;
    if (idOk(f.unidade)) o.unidade = f.unidade;
    if (Array.isArray(f.anos) && f.anos.length === 2 && isFinite(f.anos[0]) && isFinite(f.anos[1])) {
      var a = Math.round(+f.anos[0]), b = Math.round(+f.anos[1]);
      o.anos = a <= b ? [a, b] : [b, a];
    }
    if (Array.isArray(f.dominios)) o.dominios = f.dominios.filter(idOk).filter(function (d, i, l) { return l.indexOf(d) === i; });
    return o;
  }
  function mesmoFoco(a, b) {
    return a.no === b.no && a.unidade === b.unidade && String(a.anos) === String(b.anos) && a.dominios.join() === b.dominios.join();
  }
  /** muda o foco (só os campos passados) e emite "aprendiz:foco" com { foco, antes, origem } se algo mudou */
  function focar(parte, origem) {
    var antes = api.foco, novo = {};
    for (var k in antes) novo[k] = antes[k];
    if (parte) for (var p in parte) if (Object.prototype.hasOwnProperty.call(parte, p) && p in novo) novo[p] = parte[p];
    novo = limpaFoco(novo);
    if (mesmoFoco(antes, novo)) return false;
    api.foco = novo;
    emite('aprendiz:foco', { foco: novo, antes: antes, origem: origem || '' });
    return true;
  }
  /** o ano cabe no recorte do foco? (sem recorte: sempre) */
  function noRecorte(inicio, fim, foco) {
    foco = foco || api.foco;
    if (!foco.anos) return true;
    var f = fim == null ? HOJE : fim;
    return f >= foco.anos[0] && inicio <= foco.anos[1];
  }
  /** o domínio está ligado no foco? (lista vazia: todos) */
  function domLigado(dominio, foco) { foco = foco || api.foco; return !foco.dominios.length || foco.dominios.indexOf(dominio) >= 0; }

  // ---------- rotas no # ----------
  // Forma: #/<modo>[/<parte>...][?chave=valor&...]
  //   #/trilha  #/atlas?v=tempo|mapa|fios|estante  #/u/<id>[/<sessão>]  #/p/<id do ponto>[/<seção>]
  //   #/brincar?j=acaso|dois|ano|surpresa|linha  #/casa  #/revisar  #/caderno  #/sobre
  // O foco vai na mesma consulta: no=<id>  u=<id>  anos=<a>..<b>  dom=<id>,<id>
  var MODOS = ['trilha', 'atlas', 'u', 'p', 'brincar', 'casa', 'revisar', 'caderno', 'sobre'];
  function lerRota(hash) {
    var t = String(hash == null ? g.location.hash : hash).replace(/^#\/?/, '');
    var i = t.indexOf('?'), cam = i >= 0 ? t.slice(0, i) : t, qs = i >= 0 ? t.slice(i + 1) : '';
    var partes = cam.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return ''; } }).filter(idOk);
    var modoR = partes.length && MODOS.indexOf(partes[0]) >= 0 ? partes.shift() : 'trilha';
    var q = {};
    qs.split('&').forEach(function (par) {
      if (!par) return;
      var j = par.indexOf('='), k = j >= 0 ? par.slice(0, j) : par, v = j >= 0 ? par.slice(j + 1) : '';
      try { k = decodeURIComponent(k); v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { return; }
      if (/^[a-z][a-z0-9_]{0,15}$/.test(k) && k !== '__proto__' && v.length <= 200) q[k] = v;
    });
    return { modo: modoR, partes: partes, q: q, foco: focoDaConsulta(q) };
  }
  function focoDaConsulta(q) {
    var f = { no: q.no || null, unidade: q.u || null, anos: null, dominios: q.dom ? q.dom.split(',') : [] };
    var m = /^(-?\d{1,6})\.\.(-?\d{1,6})$/.exec(q.anos || '');
    if (m) f.anos = [+m[1], +m[2]];
    return limpaFoco(f);
  }
  /** monta o # de uma rota: montaRota({ modo, partes, q }, foco) -> "#/atlas?v=mapa&no=platao" */
  function montaRota(r, foco) {
    r = r || {};
    var cam = [r.modo || 'trilha'].concat((r.partes || []).filter(idOk));
    var q = {}, k;
    for (k in (r.q || {})) if (Object.prototype.hasOwnProperty.call(r.q, k) && r.q[k] != null && r.q[k] !== '') q[k] = String(r.q[k]);
    if (foco) {
      delete q.no; delete q.u; delete q.anos; delete q.dom;
      if (foco.no) q.no = foco.no;
      if (foco.unidade) q.u = foco.unidade;
      if (foco.anos) q.anos = foco.anos[0] + '..' + foco.anos[1];
      if (foco.dominios && foco.dominios.length) q.dom = foco.dominios.join(',');
    }
    var qs = Object.keys(q).map(function (c) { return encodeURIComponent(c) + '=' + encodeURIComponent(q[c]).replace(/%2C/g, ',').replace(/%2E/g, '.'); }).join('&');
    return '#/' + cam.map(encodeURIComponent).join('/') + (qs ? '?' + qs : '');
  }
  /** pede para ir a uma rota ("#/atlas?v=mapa", "atlas", ou { modo, partes, q }).
      Emite "aprendiz:ir" (cancelável) com { rota }; se ninguém cancelar, troca o # do endereço. */
  function ir(rota) {
    var alvo = typeof rota === 'string' ? (rota.charAt(0) === '#' ? rota : '#/' + rota.replace(/^\/+/, '')) : montaRota(rota, null);
    if (emite('aprendiz:ir', { rota: alvo }, true)) {
      if (g.location.hash !== alvo) g.location.hash = alvo;
    }
    return alvo;
  }

  var util = {
    h: h, s: s, limpa: limpa, link: link, urlOk: urlOk, idOk: idOk, ytOk: ytOk,
    int: int, dec: dec, compacto: compacto, ano: ano, atras: atras, anosAtras: anosAtras, xTempo: xTempo, anoDeX: anoDeX, eraDe: eraDe, hoje: hoje,
    projeta: projeta, norm: norm, sorteio: sorteio, glifo: glifo, cor: cor, reduz: reduz, aoVer: aoVer, aoMedir: aoMedir,
    tabela: tabela, fonte: fonte, botoes: botoes, escala: escala, escalaLog: escalaLog, anuncia: anuncia,
    HOJE: HOJE, ESCALA: ESCALA, PROJ: PROJ
  };

  var api = {
    v: 1,
    HOJE: HOJE,
    raiz: RAIZ,
    util: util,
    // peças
    pecas: pecas, peca: peca, carregaPeca: carregaPeca, montaPeca: montaPeca, vigiaPeca: vigiaPeca,
    // modos
    modos: modos, modo: modo, carregaModo: carregaModo,
    // dados e scripts
    dados: dados, carregaScript: carregaScript,
    // foco
    foco: focoVazio(), focar: focar, limpaFoco: limpaFoco, noRecorte: noRecorte, domLigado: domLigado,
    // rotas
    ir: ir, lerRota: lerRota, montaRota: montaRota, focoDaConsulta: focoDaConsulta,
    emite: emite
  };
  g.APRENDIZ = api;
})(window);
