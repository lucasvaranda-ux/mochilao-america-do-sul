// Aprendiz: a casca viva. Rotas no # (o # vence o guardado), foco compartilhado, navegação
// (barra de baixo no celular, destinos no topo no computador), tema Sistema · Claro · Escuro,
// busca local, sobretelas presas ao botão, cronômetro de 30 minutos (5 / 15 / 10) e o service worker.
// Contrato em aprendiz/CONTRATO.md (seções 4 a 7). Texto na página só por textContent (U.h).
(function (g) {
  'use strict';
  var A = g.APRENDIZ;
  if (!A) return;
  var U = A.util, h = U.h, doc = document, html = doc.documentElement;

  var MQ_COMP = g.matchMedia('(min-width: 900px)');
  var MQ_LADO = g.matchMedia('(min-width: 1100px)');
  var MQ_ESCURO = g.matchMedia('(prefers-color-scheme: dark)');
  var ROTULO = { trilha: 'Trilha', atlas: 'Atlas', brincar: 'Brincar', casa: 'Lição de casa', revisar: 'Revisar', caderno: 'Caderno', sobre: 'Sobre', u: 'Unidade' };
  var EXEMPLO = /[?&]exemplo=1(&|$)/.test(g.location.search);

  var ATLAS = null;
  var est = { rota: null, base: 'trilha', baseRota: { modo: 'trilha', partes: [], q: {} }, podeVoltar: false, montados: {}, ativos: {}, primeira: true };
  var conteudo, painel;

  // guarda pode faltar (arquivo não carregou): tudo segue, só não guarda
  var NADA = { ok: function () { return false; }, ui: function () { return undefined; }, ultimo: function () { return null; }, cartoes: function () { return {}; }, sessao: function () {}, feitas: function () { return {}; } };
  function G() { return A.guarda || NADA; }

  // ---------- utilidades da casca ----------
  function ehComputador() { return MQ_COMP.matches; }
  function ladoALado() { return MQ_LADO.matches; }
  function noCampo(el) { el = el || doc.activeElement; return !!(el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)); }
  function focaveis(el) {
    return Array.prototype.filter.call(el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.hidden && x.offsetParent !== null; });
  }
  function erroCarga(el, texto, tentar) {
    U.limpa(el);
    el.appendChild(h('div', { class: 'erro-carga', role: 'alert' },
      h('p', null, texto),
      tentar ? h('button', { type: 'button', class: 'bt', onclick: tentar }, 'Tentar de novo') : null));
  }

  // ---------- tema ----------
  function temaGuardado() { var t = G().ui('tema'); return t === 'claro' || t === 'escuro' ? t : 'sistema'; }
  function temaResolvido() { var t = temaGuardado(); return t === 'sistema' ? (MQ_ESCURO.matches ? 'escuro' : 'claro') : t; }
  var temaAntes = null;
  function aplicaTema() {
    try {
      var t = temaGuardado();
      if (t === 'claro') html.setAttribute('data-theme', 'light');
      else if (t === 'escuro') html.setAttribute('data-theme', 'dark');
      else html.removeAttribute('data-theme');
      var r = temaResolvido();
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', getComputedStyle(html).getPropertyValue('--fundo').trim() || (r === 'escuro' ? '#0d1016' : '#f7f2e8'));
      var bt = doc.getElementById('bt-tema');
      if (bt) bt.setAttribute('aria-label', 'Tema: ' + (t === 'sistema' ? 'o do sistema' : t));
      if (r !== temaAntes) { temaAntes = r; A.emite('aprendiz:tema', { tema: r }); }
    } catch (e) { /* o tema não é essencial */ }
  }
  function menuTema(bt) {
    sobretela(bt, function (el, fecha) {
      el.appendChild(h('p', { class: 'sob-tit' }, 'Tema'));
      var atual = temaGuardado();
      [['sistema', 'O do sistema'], ['claro', 'Claro (papel)'], ['escuro', 'Escuro (noite)']].forEach(function (o) {
        el.appendChild(h('button', {
          type: 'button', class: 'sob-item', role: 'menuitemradio', 'aria-checked': o[0] === atual ? 'true' : 'false',
          onclick: function () { G().ui('tema', o[0]); aplicaTema(); fecha(); }
        }, o[1]));
      });
    }, { rotulo: 'Tema', role: 'menu' });
  }

  // ---------- sobretela presa ao botão (no celular, folha de baixo) ----------
  var SOB = null;
  function fechaSobretela(semFoco) {
    if (!SOB) return;
    var s = SOB; SOB = null;
    try { s.el.remove(); s.veu.remove(); } catch (e) { /* nada */ }
    doc.removeEventListener('keydown', s.tecla, true);
    g.removeEventListener('resize', s.pos);
    if (s.botao) { s.botao.setAttribute('aria-expanded', 'false'); if (!semFoco && s.botao.isConnected) try { s.botao.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
    if (s.aoFechar) try { s.aoFechar(); } catch (e) { /* nada */ }
  }
  /** abre uma sobretela presa ao botão: montar(el, fecha). opcoes: { rotulo, role, largura, aoFechar, folha } */
  function sobretela(botao, montar, opcoes) {
    opcoes = opcoes || {};
    if (SOB && SOB.botao === botao) { fechaSobretela(); return null; }
    fechaSobretela(true);
    var folha = opcoes.folha === true || (opcoes.folha !== false && !ehComputador());
    var el = h('div', { class: 'sobretela' + (folha ? ' folha' : ''), role: opcoes.role || 'dialog', 'aria-label': opcoes.rotulo || 'Opções', tabindex: '-1' });
    var veu = h('div', { class: 'sobretela-veu' + (folha ? ' folha' : '') });
    veu.addEventListener('click', function () { fechaSobretela(); });
    if (folha) el.appendChild(h('div', { class: 'folha-pega', 'aria-hidden': 'true' }));
    doc.body.appendChild(veu); doc.body.appendChild(el);
    try { montar(el, function () { fechaSobretela(); }); } catch (e) { el.appendChild(h('p', { class: 'fraco' }, 'Não deu para abrir isto agora.')); }
    function pos() {
      if (folha || !botao) return;
      var r = botao.getBoundingClientRect(), w = el.offsetWidth, vw = doc.documentElement.clientWidth;
      var esq = Math.max(8, Math.min(r.right - w, vw - w - 8));
      if (opcoes.alinha === 'esquerda') esq = Math.max(8, Math.min(r.left, vw - w - 8));
      el.style.setProperty('top', Math.round(r.bottom + 8) + 'px');
      el.style.setProperty('left', Math.round(esq) + 'px');
      el.style.setProperty('max-height', Math.max(200, g.innerHeight - r.bottom - 24) + 'px');
    }
    if (opcoes.largura) el.style.setProperty('width', opcoes.largura);
    pos();
    function tecla(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fechaSobretela(); return; }
      if (ev.key === 'Tab') {
        var l = focaveis(el); if (!l.length) return;
        if (ev.shiftKey && doc.activeElement === l[0]) { ev.preventDefault(); l[l.length - 1].focus(); }
        else if (!ev.shiftKey && doc.activeElement === l[l.length - 1]) { ev.preventDefault(); l[0].focus(); }
      }
    }
    doc.addEventListener('keydown', tecla, true);
    g.addEventListener('resize', pos);
    if (botao) botao.setAttribute('aria-expanded', 'true');
    SOB = { el: el, veu: veu, botao: botao, tecla: tecla, pos: pos, aoFechar: opcoes.aoFechar };
    var f = focaveis(el);
    try { (f[0] || el).focus({ preventScroll: true }); } catch (e) { /* nada */ }
    return el;
  }

  // ---------- rotas ----------
  /** escreve o # de uma rota com o foco (sem repetir a unidade da própria rota) */
  function montaHash(r, foco) {
    var f = foco || A.foco;
    if (r.modo === 'u' && f.unidade && f.unidade === r.partes[0]) f = { no: f.no, unidade: null, anos: f.anos, dominios: f.dominios };
    return A.montaRota({ modo: r.modo, partes: r.partes, q: r.q }, f);
  }
  // A.ir passa por aqui: trocar de tela mantém o foco (se o destino não diz outro)
  g.addEventListener('aprendiz:ir', function (ev) {
    try {
      ev.preventDefault();
      var alvo = ev.detail && ev.detail.rota ? String(ev.detail.rota) : '#/trilha';
      var r = A.lerRota(alvo);
      var hash = /[?&](no|u|anos|dom)=/.test(alvo) ? alvo : montaHash(r, A.foco);
      if (g.location.hash === hash) trata();
      else g.location.hash = hash;
    } catch (e) { /* sem cancelar, o base.js troca o # sozinho */ }
  });
  // o foco mudou em algum modo: reescreve o # sem entrar no histórico
  g.addEventListener('aprendiz:foco', function (ev) {
    try {
      if (!est.rota || (ev.detail && ev.detail.origem === 'rota')) return;
      var hash = montaHash(est.rota, A.foco);
      if (hash !== g.location.hash) g.history.replaceState(g.history.state, '', hash);
    } catch (e) { /* nada */ }
  });
  g.addEventListener('hashchange', function () { trata(); });

  function trata() {
    if (!ATLAS) return;
    var r = A.lerRota();
    var f = r.foco;
    if (r.modo === 'u' && r.partes[0]) f = { no: f.no, unidade: r.partes[0], anos: f.anos, dominios: f.dominios };
    A.focar(f, 'rota');
    mostra(r);
  }

  function secao(nome, onde) {
    var s = doc.getElementById('modo-' + nome);
    if (!s) { s = h('section', { id: 'modo-' + nome, class: 'modo', 'data-modo': nome, 'aria-label': ROTULO[nome === 'unidade' ? 'u' : nome] || nome }); onde.appendChild(s); }
    else if (s.parentNode !== onde) onde.appendChild(s);
    return s;
  }
  function desmonta(nome) {
    var s = doc.getElementById('modo-' + nome);
    if (s) s.hidden = true;
    if (!est.ativos[nome]) return;
    est.ativos[nome] = false;
    var def = A.modos[nome];
    if (def && def.desmontar) try { def.desmontar(s); } catch (e) { /* nada */ }
  }
  function ctxDe(r) { return { atlas: ATLAS, rota: r, foco: A.foco }; }
  /** mostra o modo `nome` dentro de `onde`, com a rota r */
  function abreModo(nome, onde, r) {
    Array.prototype.forEach.call(onde.querySelectorAll(':scope > section.modo'), function (s) {
      if (s.getAttribute('data-modo') !== nome) desmonta(s.getAttribute('data-modo'));
    });
    var vazia = onde.querySelector(':scope > .carregando-app');
    if (vazia) vazia.remove();
    var s = secao(nome, onde);
    s.hidden = false;
    var pronto = A.modos[nome] ? Promise.resolve(A.modos[nome]) : A.carregaModo(nome);
    return pronto.then(function (def) {
      if (s.hidden) return;
      var ctx = ctxDe(r);
      try {
        if (!est.montados[nome]) { est.montados[nome] = true; est.ativos[nome] = true; U.limpa(s); def.montar(s, ctx); }
        else if (def.atualizar) { est.ativos[nome] = true; def.atualizar(s, ctx); }
        else {
          if (est.ativos[nome] && def.desmontar) try { def.desmontar(s); } catch (e) { /* nada */ }
          est.ativos[nome] = true; U.limpa(s); def.montar(s, ctx);
        }
      } catch (e) {
        if (g.console) console.warn('modo ' + nome + ':', e);
        erroCarga(s, 'Esta tela teve um problema ao abrir.', function () { est.montados[nome] = false; abreModo(nome, onde, r); });
      }
    }, function () {
      erroCarga(s, 'Esta parte do Aprendiz ainda não está pronta ou não carregou.', function () { abreModo(nome, onde, r); });
    });
  }

  function mostra(r) {
    var antes = est.rota;
    var ehU = r.modo === 'u';
    if (ehU && !r.partes[0]) { g.location.replace('#/trilha'); return; }
    est.rota = r;
    html.setAttribute('data-modo', r.modo);
    fechaSobretela(true);
    fechaBusca();
    if (ehU) {
      if (antes && antes.modo !== 'u') est.podeVoltar = true;
      else if (!antes) est.podeVoltar = false;
      painel.hidden = false;
      html.classList.add('com-painel');
      abreModo('unidade', painel, r);
      if (ladoALado()) abreBase();
      marcaDestinos(est.base);
      if (!antes || antes.modo !== 'u') {
        if (!ladoALado()) g.scrollTo(0, 0);
        painel.scrollTop = 0;
      }
    } else {
      est.base = r.modo; est.baseRota = r; est.podeVoltar = false;
      if (!painel.hidden) { desmonta('unidade'); painel.hidden = true; }
      html.classList.remove('com-painel', 'painel-cheio');
      abreModo(r.modo, conteudo, r);
      marcaDestinos(r.modo);
      if (antes && antes.modo !== r.modo) g.scrollTo(0, 0);
    }
    if (!ehU) doc.title = (ROTULO[r.modo] || 'Aprendiz') + ' · Aprendiz';
    try { G().ultimo(g.location.hash); } catch (e) { /* nada */ }
    A.emite('aprendiz:modo', { modo: r.modo, antes: antes ? antes.modo : null });
    // foco para leitores de tela (não na primeira carga)
    if (!est.primeira && (!antes || antes.modo !== r.modo || ehU)) {
      setTimeout(function () {
        var alvo = ehU ? painel : conteudo;
        var t = alvo.querySelector('section.modo:not([hidden]) h1');
        if (t) { if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
      }, 120);
    }
    est.primeira = false;
  }
  function abreBase() {
    var s = doc.getElementById('modo-' + est.base);
    if (s && !s.hidden && est.ativos[est.base]) return;
    abreModo(est.base, conteudo, est.baseRota);
  }
  function marcaDestinos(modo) {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-destino]'), function (a) {
      if (a.getAttribute('data-destino') === modo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  /** fecha a unidade aberta: Voltar do navegador se ela foi aberta de dentro do app */
  function fechaUnidade() {
    if (est.podeVoltar && g.history.length > 1) { g.history.back(); return; }
    g.location.replace(montaHash(est.baseRota, A.foco));
  }
  function telaCheia(liga) {
    if (liga == null) liga = !html.classList.contains('painel-cheio');
    html.classList.toggle('painel-cheio', !!liga);
    try { G().ui('tela_cheia', !!liga); } catch (e) { /* nada */ }
    if (!liga && ladoALado() && est.rota && est.rota.modo === 'u') abreBase();
    return !!liga;
  }
  /** troca a rota sem recarregar o modo (ex.: a sessão dentro da unidade) */
  function troca(r) {
    try {
      est.rota = { modo: r.modo, partes: (r.partes || []).slice(), q: r.q || {} , foco: A.foco };
      var hash = montaHash(est.rota, A.foco);
      if (hash !== g.location.hash) g.history.replaceState(g.history.state, '', hash);
      G().ultimo(hash);
    } catch (e) { /* nada */ }
  }
  MQ_LADO.addEventListener('change', function () {
    try { if (est.rota && est.rota.modo === 'u' && ladoALado()) abreBase(); } catch (e) { /* nada */ }
  });

  // ---------- contagem da revisão (selo no destino) ----------
  function atualizaContas() {
    try {
      var R = A.revisao;
      if (!R || !A.guarda) return;
      var teto = G().ui('teto') || R.TETO;
      var f = R.fila(G().cartoes(), U.hoje(), { teto: teto });
      Array.prototype.forEach.call(doc.querySelectorAll('[data-conta="revisar"]'), function (c) {
        c.hidden = !f.fila.length;
        c.textContent = f.fila.length ? String(f.fila.length) : '';
        c.setAttribute('aria-label', f.fila.length + (f.fila.length === 1 ? ' cartão para hoje' : ' cartões para hoje'));
      });
    } catch (e) { /* nada */ }
  }
  g.addEventListener('aprendiz:guarda', function (ev) {
    var o = ev.detail && ev.detail.o_que;
    if (o === 'cartoes' || o === 'importa' || o === 'apaga' || o === 'ui') atualizaContas();
    if (o === 'importa' || o === 'apaga') aplicaTema();
  });

  // ---------- busca ----------
  var BUSCA = { itens: null, sel: -1, res: [] };
  var ORDEM_K = { unidade: 0, no: 1, fio: 2, filme: 3, livro: 3, video: 3 };
  var ROT_K = { unidade: 'Unidade', no: 'Atlas', fio: 'Fio', filme: 'Filme', livro: 'Livro', video: 'Vídeo' };
  function anoDaBusca(q) {
    var m = /^(-?\d{1,6})\s*(a\.?\s*c\.?)?$/i.exec(q.trim());
    if (!m) return null;
    var n = +m[1];
    if (m[2]) n = -Math.abs(n);
    if (n === 0 || n > U.HOJE || n < -250000) return null;
    return n;
  }
  function procura(q) {
    var t = U.norm(q).replace(/[^a-z0-9 ]+/g, ' ').trim();
    if (!t || !BUSCA.itens) return [];
    var pal = t.split(' ').filter(Boolean);
    var out = [];
    BUSCA.itens.forEach(function (it) {
      try {
        if (it.k === 'unidade' || it.k === 'filme' || it.k === 'livro' || it.k === 'video') {
          if (!EXEMPLO && /^(u00-|[flv]-u00-)/.test(it.id)) return;
        }
        if (it.k === 'fio' && !EXEMPLO && /u00/.test(it.id)) return;
        var n = it.n || '';
        if (!pal.every(function (p) { return n.indexOf(p) >= 0; })) return;
        var ti = U.norm(it.t), nota = 3;
        if (ti === t) nota = 0; else if (ti.indexOf(t) === 0) nota = 1; else if (ti.indexOf(t) >= 0) nota = 2;
        out.push({ it: it, nota: nota * 10 + (ORDEM_K[it.k] || 0) });
      } catch (e) { /* item estragado fica de fora */ }
    });
    out.sort(function (a, b) { return a.nota - b.nota || (a.it.t < b.it.t ? -1 : 1); });
    return out.slice(0, 12).map(function (x) { return x.it; });
  }
  function caixaBusca() { return doc.getElementById('busca-res'); }
  function fechaBusca() {
    var c = caixaBusca(), i = doc.getElementById('busca');
    if (c) { c.hidden = true; U.limpa(c); }
    if (i) { i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); }
    html.classList.remove('busca-aberta');
    var b = doc.getElementById('bt-busca'); if (b) b.setAttribute('aria-expanded', 'false');
  }
  function desenhaBusca() {
    var i = doc.getElementById('busca'), c = caixaBusca();
    if (!i || !c) return;
    var q = i.value;
    BUSCA.q = q;
    U.limpa(c);
    BUSCA.res = [];
    BUSCA.sel = -1;
    if (!q.trim()) { c.hidden = true; i.setAttribute('aria-expanded', 'false'); return; }
    if (!BUSCA.itens) { c.appendChild(h('p', { class: 'busca-vazio' }, 'Carregando a busca…')); c.hidden = false; return; }
    var ano = anoDaBusca(q);
    if (ano != null) BUSCA.res.push({ k: 'ano', id: String(ano), t: 'Naquele ano: ' + U.ano(ano), s: 'Ver quem estava vivo e o que se fazia em ' + U.ano(ano) });
    BUSCA.res = BUSCA.res.concat(procura(q));
    if (!BUSCA.res.length) c.appendChild(h('p', { class: 'busca-vazio' }, 'Nada com "' + q.trim().slice(0, 40) + '". Tente outro nome, um lugar ou um ano.'));
    BUSCA.res.forEach(function (it, j) {
      var op = h('div', {
        class: 'busca-op', role: 'option', id: 'busca-op-' + j, 'aria-selected': 'false', 'data-dominio': it.d || null,
        onmousedown: function (ev) { ev.preventDefault(); },
        onclick: function () { escolhe(it); }
      },
        it.d ? U.glifo(it.d) : h('span', { class: 'busca-k-ic', 'aria-hidden': 'true' }),
        h('span', { class: 'busca-op-t' }, h('span', { class: 'busca-op-tit' }, it.t), h('span', { class: 'busca-op-s' }, it.s || '')),
        h('span', { class: 'busca-k' }, it.k === 'ano' ? 'Ano' : ROT_K[it.k] || ''));
      c.appendChild(op);
    });
    c.hidden = false;
    i.setAttribute('aria-expanded', 'true');
  }
  function marcaSel(j) {
    var c = caixaBusca(), i = doc.getElementById('busca');
    var ops = c ? c.querySelectorAll('.busca-op') : [];
    if (!ops.length) return;
    BUSCA.sel = (j + ops.length) % ops.length;
    Array.prototype.forEach.call(ops, function (o, k) { o.setAttribute('aria-selected', k === BUSCA.sel ? 'true' : 'false'); });
    i.setAttribute('aria-activedescendant', 'busca-op-' + BUSCA.sel);
    try { ops[BUSCA.sel].scrollIntoView({ block: 'nearest' }); } catch (e) { /* nada */ }
  }
  function escolhe(it) {
    var i = doc.getElementById('busca');
    if (i) { i.value = ''; i.blur(); }
    fechaBusca();
    try {
      if (it.k === 'ano') { A.ir('#/brincar?j=ano&ano=' + encodeURIComponent(it.id)); return; }
      if (it.k === 'unidade') { A.ir('#/u/' + it.id); return; }
      if (it.k === 'no') { A.focar({ no: it.id }, 'busca'); A.ir({ modo: 'atlas', q: {} }); return; }
      if (it.k === 'fio') { A.ir({ modo: 'atlas', q: { v: 'fios', fio: it.id } }); return; }
      if (it.k === 'filme' || it.k === 'livro') { A.ir({ modo: 'casa', q: { item: it.id } }); return; }
      if (it.k === 'video') {
        A.dados('midias').then(function (m) {
          var v = (m.videos || []).filter(function (x) { return x.id === it.id; })[0];
          var u = v && v.pedido_por && v.pedido_por[0];
          if (u) A.ir('#/u/' + u); else A.ir('trilha');
        }, function () { A.ir('trilha'); });
      }
    } catch (e) { /* nada */ }
  }
  function carregaBusca() {
    if (BUSCA.itens || BUSCA.pedindo) return;
    BUSCA.pedindo = true;
    A.dados('busca').then(function (b) { BUSCA.itens = (b && b.itens) || []; BUSCA.pedindo = false; desenhaBusca(); },
      function () { BUSCA.pedindo = false; var c = caixaBusca(); if (c && !c.hidden) { U.limpa(c); c.appendChild(h('p', { class: 'busca-vazio' }, 'A busca não carregou. Tente de novo daqui a pouco.')); } });
  }
  function ligaBusca() {
    var i = doc.getElementById('busca'), bt = doc.getElementById('bt-busca');
    if (!i) return;
    var espera = null;
    i.addEventListener('focus', function () { carregaBusca(); if (i.value.trim()) desenhaBusca(); });
    i.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(desenhaBusca, 120); });
    i.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); marcaSel(BUSCA.sel + 1); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcaSel(BUSCA.sel - 1); }
      else if (ev.key === 'Enter') {
        ev.preventDefault();
        if (BUSCA.q !== i.value) { clearTimeout(espera); desenhaBusca(); }
        var it = BUSCA.res[BUSCA.sel >= 0 ? BUSCA.sel : 0];
        if (it) escolhe(it);
      }
      else if (ev.key === 'Escape') { ev.preventDefault(); i.value = ''; fechaBusca(); i.blur(); }
    });
    i.addEventListener('blur', function () { setTimeout(function () { if (doc.activeElement !== i) { var c = caixaBusca(); if (c) c.hidden = true; i.setAttribute('aria-expanded', 'false'); if (!i.value) html.classList.remove('busca-aberta'); } }, 150); });
    if (bt) bt.addEventListener('click', function () {
      var abre = !html.classList.contains('busca-aberta');
      html.classList.toggle('busca-aberta', abre);
      bt.setAttribute('aria-expanded', abre ? 'true' : 'false');
      if (abre) { carregaBusca(); i.focus(); } else fechaBusca();
    });
  }

  // ---------- cronômetro de 30 minutos (aquecer 5, núcleo 15, fixar 10) ----------
  var FASES = [{ nome: 'Aquecer', min: 5, dica: 'os cartões do dia' }, { nome: 'Núcleo', min: 15, dica: 'a sessão da unidade' }, { nome: 'Fixar', min: 10, dica: 'debate e cartões novos' }];
  var CRON = { inicio: null, timer: null, fase: -1 };
  function faseDe(seg) {
    var acc = 0;
    for (var i = 0; i < FASES.length; i++) { acc += FASES[i].min * 60; if (seg < acc) return { i: i, resta: acc - seg }; }
    return null;
  }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function desenhaCron() {
    var el = doc.getElementById('cron');
    if (!el) return;
    if (!CRON.inicio) { el.hidden = true; U.limpa(el); html.classList.remove('cron-ligado'); return; }
    var seg = (Date.now() - CRON.inicio) / 1000, f = faseDe(seg);
    if (!f) { paraCron(true, 'Fim dos 30 minutos. Bom estudo.'); return; }
    if (f.i !== CRON.fase) {
      if (CRON.fase >= 0) U.anuncia('Cronômetro: agora ' + FASES[f.i].nome.toLowerCase() + ', ' + FASES[f.i].dica + '.');
      CRON.fase = f.i;
    }
    var total = 30 * 60, p = Math.min(1, seg / total), R = 9, C = 2 * Math.PI * R;
    U.limpa(el);
    el.hidden = false;
    html.classList.add('cron-ligado');
    el.setAttribute('data-fase', String(f.i));
    el.appendChild(h('button', {
      type: 'button', class: 'cron-bt', 'aria-label': 'Cronômetro: ' + FASES[f.i].nome + ', faltam ' + mmss(f.resta) + ' nesta parte. Abrir opções.',
      'aria-haspopup': 'true', 'aria-expanded': 'false',
      onclick: function () { menuCron(this); }
    },
      U.s('svg', { class: 'cron-anel', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
        U.s('circle', { cx: 12, cy: 12, r: R, class: 'cron-fundo' }),
        U.s('circle', { cx: 12, cy: 12, r: R, class: 'cron-feito', 'stroke-dasharray': (C * p).toFixed(2) + ' ' + C.toFixed(2), transform: 'rotate(-90 12 12)' })),
      h('span', { class: 'cron-fase' }, FASES[f.i].nome),
      h('span', { class: 'cron-tempo num' }, mmss(f.resta))));
  }
  function iniciaCron() {
    if (CRON.inicio) return;
    CRON.inicio = Date.now(); CRON.fase = -1;
    try { G().ui('cron_inicio', CRON.inicio); } catch (e) { /* nada */ }
    clearInterval(CRON.timer);
    CRON.timer = setInterval(desenhaCron, 1000);
    desenhaCron();
    U.anuncia('Cronômetro ligado: 5 minutos para aquecer, 15 de núcleo e 10 para fixar.');
  }
  function paraCron(grava, aviso) {
    if (!CRON.inicio) return;
    var min = Math.round((Date.now() - CRON.inicio) / 60000);
    if (grava && min >= 1) try { G().sessao(Math.min(min, 30)); } catch (e) { /* nada */ }
    CRON.inicio = null; CRON.fase = -1;
    clearInterval(CRON.timer); CRON.timer = null;
    try { G().ui('cron_inicio', null); } catch (e) { /* nada */ }
    desenhaCron();
    U.anuncia(aviso || 'Cronômetro parado.');
    A.emite('aprendiz:cronometro', { ligado: false, minutos: min });
  }
  function menuCron(bt) {
    sobretela(bt, function (el, fecha) {
      var seg = (Date.now() - CRON.inicio) / 1000, f = faseDe(seg);
      el.appendChild(h('p', { class: 'sob-tit' }, 'Sessão de 30 minutos'));
      var ol = h('ol', { class: 'cron-lista' });
      FASES.forEach(function (x, i) { ol.appendChild(h('li', { class: f && f.i === i ? 'agora' : '' }, h('strong', null, x.nome + ' · ' + x.min + ' min'), h('span', { class: 'fraco' }, ' ' + x.dica))); });
      el.appendChild(ol);
      el.appendChild(h('button', { type: 'button', class: 'bt pri', onclick: function () { fecha(); paraCron(true, 'Cronômetro parado. Os minutos ficaram guardados.'); } }, 'Parar e guardar ' + Math.max(1, Math.round(seg / 60)) + ' min'));
      el.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { fecha(); paraCron(false); } }, 'Parar sem guardar'));
    }, { rotulo: 'Cronômetro' });
  }
  function retomaCron() {
    try {
      var i = G().ui('cron_inicio');
      if (typeof i === 'number' && Date.now() - i < 30 * 60 * 1000 && Date.now() >= i) { CRON.inicio = i; CRON.timer = setInterval(desenhaCron, 1000); desenhaCron(); }
      else if (i != null) G().ui('cron_inicio', null);
    } catch (e) { /* nada */ }
  }

  // ---------- guardar sem internet ----------
  function ehApp() { return /^aprendiz([.-]|$)/.test(g.location.hostname); }
  function registraSw() {
    try {
      if (!('serviceWorker' in navigator)) return;
      if (!g.isSecureContext) return;   // https, localhost e *.localhost (o navegador só aceita service worker nesses)
      navigator.serviceWorker.register('/aprendiz/sw.js', { scope: ehApp() ? '/' : '/aprendiz' }).catch(function () { /* sem cópia no aparelho: o site segue */ });
    } catch (e) { /* nada */ }
  }
  function listaParaGuardar() {
    var r = A.raiz, l = [r + 'dados/atlas.json', r + 'dados/conexoes.json', r + 'dados/midias.json', r + 'dados/busca.json', r + 'dados/lentes.json', r + 'mapa/mundo.json'];
    (ATLAS && ATLAS.unidades || []).forEach(function (u) { if (u.versao && (!u.exemplo || EXEMPLO)) l.push(r + 'dados/u/' + u.id + '.json'); });
    return l;
  }
  function menuGuardar(bt) {
    sobretela(bt, function (el, fecha) {
      el.appendChild(h('p', { class: 'sob-tit' }, 'Ler sem internet'));
      var sw = 'serviceWorker' in navigator ? navigator.serviceWorker.controller : null;
      el.appendChild(h('p', { class: 'pequeno' }, sw
        ? 'Este aparelho já guarda o app e o que você abre. Para levar todas as unidades prontas, guarde a trilha inteira.'
        : 'Este navegador ainda não guardou o app. Abra de novo com internet, ou instale na tela de início.'));
      var est2 = h('p', { class: 'pequeno fraco', role: 'status' });
      el.appendChild(h('button', {
        type: 'button', class: 'bt pri', disabled: sw ? null : true,
        onclick: function () {
          try {
            var lista = listaParaGuardar();
            var canal = new MessageChannel();
            canal.port1.onmessage = function (ev) {
              var d = ev.data || {};
              est2.textContent = d.erro ? 'Não deu para guardar tudo: ' + String(d.erro).slice(0, 80) : 'Guardado: ' + (d.n || 0) + ' de ' + (d.total || lista.length) + ' arquivos.';
            };
            navigator.serviceWorker.controller.postMessage({ tipo: 'guardar', urls: lista }, [canal.port2]);
            est2.textContent = 'Guardando ' + lista.length + ' arquivos…';
          } catch (e) { est2.textContent = 'Não deu para guardar agora.'; }
        }
      }, 'Guardar a trilha inteira'));
      el.appendChild(est2);
      el.appendChild(h('p', { class: 'pequeno fraco' }, 'Vídeos nunca ficam guardados: precisam de internet. As letras do Google também não: sem rede, entram as do aparelho.'));
    }, { rotulo: 'Ler sem internet', largura: '340px' });
  }

  // ---------- menu "Mais" ----------
  function menuMais(bt) {
    sobretela(bt, function (el, fecha) {
      function item(rotulo, fn, extra) { el.appendChild(h('button', { type: 'button', class: 'sob-item', role: 'menuitem', onclick: function () { fecha(); fn(); } }, rotulo, extra ? h('span', { class: 'fraco pequeno' }, ' ' + extra) : null)); }
      item('Lição de casa', function () { A.ir('casa'); }, 'filmes e livros');
      item('Caderno', function () { A.ir('caderno'); }, 'notas, exportar e importar');
      if (CRON.inicio) item('Parar o cronômetro', function () { paraCron(true); });
      else item('Começar 30 minutos com cronômetro', function () { iniciaCron(); }, '5 · 15 · 10');
      item('Ler sem internet', function () { menuGuardar(bt); }, 'guardar a trilha');
      item('Sobre o Aprendiz', function () { A.ir('sobre'); }, 'como ele confere, o que falta');
      el.appendChild(h('div', { class: 'sob-sep', role: 'separator' }));
      el.appendChild(h('p', { class: 'sob-tit' }, 'Tema'));
      var atual = temaGuardado();
      el.appendChild(U.botoes([{ id: 'sistema', rotulo: 'Sistema' }, { id: 'claro', rotulo: 'Claro' }, { id: 'escuro', rotulo: 'Escuro' }], atual, function (t) { G().ui('tema', t); aplicaTema(); }, 'Tema'));
    }, { rotulo: 'Mais', role: 'menu', largura: '300px' });
  }

  // ---------- teclado ----------
  var gAgora = 0;
  doc.addEventListener('keydown', function (ev) {
    try {
      if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        if (SOB) { fechaSobretela(); return; }
        if (html.classList.contains('busca-aberta')) { fechaBusca(); return; }
        if (!noCampo() && est.rota && est.rota.modo === 'u') { fechaUnidade(); }
        return;
      }
      if (noCampo()) return;
      if (ev.key === '/') {
        ev.preventDefault();
        var i = doc.getElementById('busca');
        if (!ehComputador()) { html.classList.add('busca-aberta'); }
        carregaBusca();
        if (i) i.focus();
        return;
      }
      if (ev.key === 'g') { gAgora = Date.now(); return; }
      if (Date.now() - gAgora < 1200) {
        var mapa = { t: 'trilha', a: 'atlas', b: 'brincar', l: 'casa', r: 'revisar', c: 'caderno', s: 'sobre' };
        if (mapa[ev.key]) { ev.preventDefault(); gAgora = 0; A.ir(mapa[ev.key]); }
      }
    } catch (e) { /* nada */ }
  });

  // ---------- régua (peça da frente C) ----------
  function montaRegua() {
    var el = doc.getElementById('regua');
    if (!el || el.getAttribute('data-montada')) return;
    el.setAttribute('data-montada', '1');
    A.montaPeca(el, 'regua', {}, { atlas: ATLAS }).then(function () { mede(); });
    function mede() {
      var hgt = el.classList.contains('vazia') ? 0 : Math.round(el.getBoundingClientRect().height);
      html.style.setProperty('--regua-h', hgt + 'px');
    }
    try { if ('ResizeObserver' in g) new ResizeObserver(mede).observe(el); } catch (e) { /* nada */ }
    mede();
  }

  // ---------- partida ----------
  function carregaAtlas() {
    A.dados('atlas').then(function (a) {
      ATLAS = a;
      html.classList.add('ja-dados');
      A.emite('aprendiz:dados', { atlas: a });
      montaRegua();
      atualizaContas();
      if (!g.location.hash || g.location.hash === '#') {
        g.history.replaceState(g.history.state, '', '#/trilha');
      }
      trata();
    }, function (e) {
      erroCarga(conteudo, 'O mapa do Aprendiz não carregou' + (e && e.status ? ' (erro ' + e.status + ')' : '') + '. Confira a internet e tente de novo.', function () {
        U.limpa(conteudo); conteudo.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo o Aprendiz…')); carregaAtlas();
      });
    });
  }
  function liga() {
    conteudo = doc.getElementById('conteudo');
    painel = doc.getElementById('painel');
    if (!conteudo || !painel) return;
    aplicaTema();
    MQ_ESCURO.addEventListener('change', aplicaTema);
    if (G().ui('tela_cheia') === true) html.classList.add('painel-cheio');
    // links de navegação passam por A.ir (o foco vai junto)
    doc.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('[data-ir]') : null;
      if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
      ev.preventDefault();
      A.ir(a.getAttribute('data-ir'));
    });
    var bt;
    if ((bt = doc.getElementById('bt-tema'))) bt.addEventListener('click', function () { menuTema(this); });
    if ((bt = doc.getElementById('bt-guardar'))) bt.addEventListener('click', function () { menuGuardar(this); });
    if ((bt = doc.getElementById('bt-mais'))) bt.addEventListener('click', function () { menuMais(this); });
    ligaBusca();
    retomaCron();
    registraSw();
    carregaAtlas();
    // virou o dia com a página aberta: recontar a revisão
    setInterval(atualizaContas, 5 * 60 * 1000);
  }

  // o que os modos podem usar
  A.app = {
    exemplo: EXEMPLO,
    atlas: function () { return ATLAS; },
    rota: function () { return est.rota; },
    base: function () { return est.base; },
    troca: troca,
    fechaUnidade: fechaUnidade,
    telaCheia: telaCheia,
    ehComputador: ehComputador,
    ladoALado: ladoALado,
    sobretela: sobretela,
    fechaSobretela: fechaSobretela,
    tema: temaResolvido,
    /** as unidades que aparecem para a pessoa (a de exemplo só com ?exemplo=1), na ordem da trilha */
    unidades: function () {
      var l = (ATLAS && ATLAS.unidades) || [];
      return l.filter(function (u) { return !u.exemplo || EXEMPLO; }).sort(function (a, b) { return (a.exemplo ? 1 : 0) - (b.exemplo ? 1 : 0) || a.n - b.n; });
    },
    /** um nó do atlas pelo id */
    no: (function () {
      var ix = null;
      return function (id) {
        if (!ATLAS) return null;
        if (!ix) { ix = {}; (ATLAS.nos || []).forEach(function (n) { ix[n.id] = n; }); }
        return Object.prototype.hasOwnProperty.call(ix, id) ? ix[id] : null;
      };
    })(),
    dominio: function (id) { return ((ATLAS && ATLAS.dominios) || []).filter(function (d) { return d.id === id; })[0] || null; },
    titulo: function (t) { doc.title = (t ? t + ' · ' : '') + 'Aprendiz'; },
    contas: atualizaContas
  };
  A.sobretela = sobretela;
  A.fechaSobretela = fechaSobretela;
  A.cronometro = { inicia: iniciaCron, para: paraCron, ativo: function () { return !!CRON.inicio; }, FASES: FASES };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', liga); else liga();
})(window);
