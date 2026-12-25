// Modo "atlas": o mesmo conjunto de nós visto de três jeitos, ligados pelo foco (APRENDIZ.foco).
//   Tempo: raias por domínio na escala logarítmica de "anos atrás", com o corte "ao mesmo tempo" que se arrasta.
//   Mapa: o mundo sem fronteiras, os nós como pontos (agrupados quando se encostam), as rotas animadas; a régua filtra.
//   Fios: a constelação (x = tempo, y = raia do domínio, calculados pelo robô); tocar num nó puxa o fio dele.
// No computador os três aparecem juntos, com o detalhe ao lado; passar o mouse num nó acende o mesmo nó nos outros.
// No celular, um segmentado Tempo · Mapa · Fios (o Tempo vira uma lista que desce no tempo).
// Estante (#/atlas?v=estante): o índice de tudo o que está aberto, por tipo, continente ou era, em colunas no computador,
// com filtros (só histórias, só deuses, só o que tem página completa, o que ainda não li); cada item abre a página do ponto.
// Filtro por tipo (tp=deus,historia...) e "só os principais" (pr=1|0; ligado por padrão quando o atlas tem muitos pontos:
// ficam os de página completa e os que a trilha usa, mais o ponto em foco, o fio e a unidade em destaque).
// Rota: #/atlas?v=tres|tempo|mapa|fios|estante&fio=<id de fio pronto>&tp=&pr=&ef=&ep= e o foco (no, u, anos, dom).
// Este modo nunca escreve no # direto: muda o foco com APRENDIZ.focar e a tela com APRENDIZ.ir.
// Peças usadas (carregadas sob demanda): mapa-mundo, rede, linha-local. Cada vista tem um gêmeo em texto.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;
  var EX = (function () { try { return /[?&]exemplo=1(&|$)/.test(window.location.search); } catch (e) { return false; } })();
  var VISTAS = ['tempo', 'mapa', 'fios'];
  var NOME_VISTA = { tres: 'Os três', tempo: 'Tempo', mapa: 'Mapa', fios: 'Fios', estante: 'Estante' };
  // as prateleiras (os moldes do verbete), com o nome curto do filtro
  var TP_CURTO = { cosmovisao: 'Cosmovisões', deus: 'Deuses', historia: 'Histórias', episodio: 'Episódios', pessoa: 'Pessoas', povo: 'Povos', convergencia: 'Temas' };
  var MUITOS = 600;     // a partir daqui, "só os principais" nasce ligado
  var Q_FICA = ['tp', 'pr', 'ef', 'ep'];   // o que a troca de vista não apaga do #
  var RECORTES = [['mundo', 'Mundo'], ['mediterraneo', 'Mediterrâneo'], ['crescente', 'Crescente fértil'], ['ganges', 'Ganges'], ['china', 'China'], ['atlantico', 'Atlântico'], ['brasil', 'Brasil']];
  var CURTO = { fe: 'Fé', filosofia: 'Filosofia', arte: 'Arte', historia: 'História', letras: 'Letras', terra: 'Terra', lente: 'Lentes' };
  var ST = null;

  // o de_quem de uma conexão vem com e sem artigo ("o Aprendiz", "Aprendiz, com a lente de Weber") e às vezes já começa
  // por "leitura": a frase sai sempre certa ("Leitura do Aprendiz", "Leitura de Muniz Sodré", nunca "Leitura de o")
  function leituraDe(t, na) {
    var s = String(t == null ? '' : t).trim().replace(/\.$/, '');
    if (!s) return '';
    var m = /^leitura\b\s*(.*)$/i.exec(s), a = /^(o|a|os|as)\s+(.*)$/.exec(s), resto;
    if (m) resto = m[1];
    else if (a) resto = 'd' + a[1] + ' ' + a[2];
    else if (/^Aprendiz\b/.test(s)) resto = 'do ' + s;
    else resto = 'de ' + s;
    return ((na ? 'Na leitura ' : 'Leitura ') + resto).trim() + (na ? '.' : '');
  }
  function G() { return A.guarda || null; }
  function ui(k, v) { try { var g = G(); if (!g || typeof g.ui !== 'function') return undefined; return arguments.length > 1 ? g.ui(k, v) : g.ui(k); } catch (e) { return undefined; } }
  function vaiPara(q) {
    var r = (ST && ST.rota && ST.rota.q) || {}, o = {};
    Q_FICA.forEach(function (k) { if (r[k] != null && r[k] !== '' && !Object.prototype.hasOwnProperty.call(q, k)) o[k] = r[k]; });
    Object.keys(q).forEach(function (k) { if (q[k] != null && q[k] !== '') o[k] = q[k]; });
    A.ir(A.montaRota({ modo: 'atlas', partes: [], q: o }, A.foco));
  }
  function vaiPonto(id) { if (U.idOk(id)) A.ir({ modo: 'p', partes: [id], q: {} }); }
  function vaiBrincar(q) { A.ir(A.montaRota({ modo: 'brincar', partes: [], q: q }, A.foco)); }

  // o estilo da Estante e dos filtros novos (css/c4.css), se a casca ainda não o ligou
  function garanteCss() {
    try { if (!document.querySelector('link[href$="/css/c4.css"]')) document.head.appendChild(h('link', { rel: 'stylesheet', href: A.raiz + 'css/c4.css' })); } catch (e) { /* segue sem */ }
  }

  APRENDIZ.modo('atlas', {
    montar: function (el, ctx) {
      garanteCss();
      if (ST) { pausa(); desliga(ST); }
      ST = { el: el, rota: ctx && ctx.rota ? ctx.rota : { modo: 'atlas', partes: [], q: {} }, ctrls: {}, montando: {}, ativo: true };
      carrega(ctx && ctx.atlas);
    },
    atualizar: function (el, ctx) {
      if (!ST || ST.el !== el || !ST.pronto) { this.montar(el, ctx); return; }
      ST.rota = ctx && ctx.rota ? ctx.rota : ST.rota;
      if (!ST.ativo) ativa();
      aplicaRota();
    },
    desmontar: function () { pausa(); }
  });

  // os vigias de tamanho e as peças de um atlas que vai ser refeito param antes: senão seguem medindo elementos que já
  // saíram da página (e liam o ST novo, ainda sem as alturas)
  function desliga(st) {
    if (!st) return;
    try { if (st.ro) st.ro.disconnect(); } catch (e) { /* segue */ }
    try { if (st.medidor) st.medidor.parar(); } catch (e) { /* segue */ }
    Object.keys(st.ctrls || {}).forEach(function (k) { try { if (st.ctrls[k] && st.ctrls[k].parar) st.ctrls[k].parar(); } catch (e) { /* segue */ } });
    try { if (st.legenda && st.legenda.fecha) st.legenda.fecha(); } catch (e) { /* segue */ }
    st.ro = null; st.medidor = null; st.ctrls = {}; st.montando = {}; st.legenda = null;
    st.gen = (st.gen || 0) + 1;
  }

  // ---------- carga ----------
  function carrega(atlas) {
    var el = ST.el;
    desliga(ST);
    U.limpa(el);
    el.appendChild(h('h1', { class: 'so-leitor', text: 'Atlas' }));
    el.appendChild(h('p', { class: 'at-carregando fraco', text: 'Abrindo o atlas…' }));
    var meu = ST, gen = ST.gen;
    Promise.all([
      atlas ? Promise.resolve(atlas) : A.dados('atlas'),
      A.dados('conexoes').catch(function () { return { conexoes: [], fios: [], tipos: null }; }),
      A.dados('mundo').catch(function () { return null; })
    ]).then(function (r) {
      if (ST !== meu || ST.gen !== gen) return;
      try { constroi(r[0], r[1] || {}, r[2]); ST.pronto = true; ativa(); aplicaRota(); }
      catch (e) { falhou(e); }
    }, function (e) { if (ST === meu && ST.gen === gen) falhou(e); });
  }
  function falhou(e) {
    if (window.console) console.warn('atlas:', e);
    var el = ST.el;
    U.limpa(el);
    el.appendChild(h('h1', { class: 'so-leitor', text: 'Atlas' }));
    el.appendChild(h('div', { class: 'erro-carga', role: 'alert' },
      h('p', { text: 'O atlas não carregou' + (e && e.status ? ' (erro ' + e.status + ')' : '') + '. Confira a internet e tente de novo.' }),
      h('button', { type: 'button', class: 'bt', onclick: function () { carrega(null); } }, 'Tentar de novo')));
  }

  // ---------- índices ----------
  function indexa(atlas, cx) {
    var ix = { porId: {}, dom: {}, era: {}, uni: {}, regiao: {}, cont: {}, adj: {}, exemplos: {} };
    (atlas.unidades || []).forEach(function (u) { if (u && u.id) { ix.uni[u.id] = u; if (u.exemplo) ix.exemplos[u.id] = true; } });
    (atlas.nos || []).forEach(function (n) { if (n && n.id) ix.porId[n.id] = n; });
    (atlas.dominios || []).forEach(function (d) { ix.dom[d.id] = d; });
    (atlas.eras || []).forEach(function (e) { ix.era[e.id] = e; });
    (atlas.regioes || []).forEach(function (r) { ix.regiao[r.id] = r; });
    (atlas.continentes || []).forEach(function (c) { ix.cont[c.id] = c; });
    ix.tipos = cx.tipos || atlas.tipos_conexao || {};
    ix.conexoes = (Array.isArray(cx.conexoes) ? cx.conexoes : []).filter(function (c) { return c && ix.porId[c.de] && ix.porId[c.para] && (EX || !ix.exemplos[c.grupo]); });
    ix.conexoes.forEach(function (c) { (ix.adj[c.de] = ix.adj[c.de] || []).push(c); (ix.adj[c.para] = ix.adj[c.para] || []).push(c); });
    ix.fios = (Array.isArray(cx.fios) ? cx.fios : []).filter(function (f) { return f && U.idOk(f.id) && Array.isArray(f.passos) && f.passos.length && (EX || !ix.exemplos[f.grupo]); });
    return ix;
  }
  function unidadesDe(n) { return (n.unidades || []).filter(function (id) { return ST.ix.uni[id] && (EX || !ST.ix.exemplos[id]); }).map(function (id) { return ST.ix.uni[id]; }); }

  // ---------- o que aparece ----------
  function fioAtual() {
    var id = ST.rota && ST.rota.q ? ST.rota.q.fio : null;
    if (!id) return null;
    for (var i = 0; i < ST.ix.fios.length; i++) if (ST.ix.fios[i].id === id) return ST.ix.fios[i];
    return null;
  }
  function estadoNo(n) {
    if (!n || !A.domLigado(n.dominio)) return 0;
    if (!A.noRecorte(n.inicio, n.fim)) return 0;
    var f = ST.fio;
    if (f) return ST.noFio[n.id] ? 3 : (filtrado(n) ? 0 : 1);
    var u = A.foco.unidade;
    if (u && ST.ix.uni[u]) return (n.unidades || []).indexOf(u) >= 0 ? 3 : (filtrado(n) ? 0 : 1);
    return filtrado(n) ? 0 : 2;
  }
  /** a prateleira de um ponto: o molde do verbete ou, sem verbete, o do tipo */
  function prateleira(n) { return n.molde || (ST.atlas.molde_do_tipo && ST.atlas.molde_do_tipo[n.tipo]) || null; }
  /** principal: tem página de estudo completa ou uma unidade da trilha passa por ele */
  function principal(n) { return n.verbete === 'completo' || !!(n.unidades && n.unidades.length); }
  /** escondido pelos filtros de tipo e de "só os principais"? (o ponto em foco nunca some) */
  function filtrado(n) {
    if (n.id === A.foco.no) return false;
    if (ST.tps && !ST.tps[prateleira(n)]) return true;
    if (ST.principais && !principal(n)) return true;
    return false;
  }
  function leFiltros() {
    var q = (ST.rota && ST.rota.q) || {}, ms = ST.atlas.moldes || {};
    var tps = String(q.tp || '').split(',').filter(function (t) { return Object.prototype.hasOwnProperty.call(ms, t); });
    ST.tps = null;
    if (tps.length && tps.length < Object.keys(ms).length) { ST.tps = {}; tps.forEach(function (t) { ST.tps[t] = true; }); }
    ST.principais = q.pr === '1' ? true : q.pr === '0' ? false : ST.atlas.nos.length > MUITOS;
    ST.noFio = {};
    if (ST.fio) ST.fio.passos.forEach(function (p) { if (p && p.no) ST.noFio[p.no] = true; });
  }
  function trocaTipo(t) {
    var ms = Object.keys(ST.atlas.moldes || {});
    var on = ST.tps ? Object.keys(ST.tps) : [];
    if (t === null) on = [];
    else { var i = on.indexOf(t); if (i >= 0) on.splice(i, 1); else on.push(t); }
    on = ms.filter(function (m) { return on.indexOf(m) >= 0; });
    var q = { v: ST.v, tp: on.length && on.length < ms.length ? on.join(',') : null };
    if (ST.fio) q.fio = ST.fio.id;
    vaiPara(q);
    U.anuncia(on.length && on.length < ms.length ? 'Só: ' + on.map(function (m) { return TP_CURTO[m] || m; }).join(', ') : 'Todos os tipos');
  }
  function trocaPrincipais() {
    var q = { v: ST.v, pr: ST.principais ? '0' : '1' };
    if (ST.fio) q.fio = ST.fio.id;
    vaiPara(q);
    U.anuncia(ST.principais ? 'Mostrando todos os pontos' : 'Só os principais: os de página completa e os da trilha');
  }

  // ---------- esqueleto da tela ----------
  function constroi(atlas, cx, mundo) {
    ST.atlas = atlas; ST.cx = cx; ST.mundo = mundo;
    ST.ix = indexa(atlas, cx);
    var c = ui('corte');
    ST.corte = isFinite(c) && c !== null ? +c : -500;
    ST.recorte = (function () { var r = ui('atlas_recorte'); return RECORTES.some(function (x) { return x[0] === r; }) ? r : 'mundo'; })();
    var el = ST.el;
    U.limpa(el);
    var raiz = h('div', { class: 'at', 'data-v': 'tres', 'data-lay': 'tres' });
    raiz.appendChild(h('h1', { class: 'so-leitor', text: 'Atlas: tempo, mapa e fios' }));

    // barra de ferramentas
    var seg = h('div', { class: 'at-seg', role: 'group', 'aria-label': 'Vista' });
    ['tres', 'tempo', 'mapa', 'fios', 'estante'].forEach(function (v) {
      seg.appendChild(h('button', { type: 'button', class: 'at-seg-b', 'data-v': v, 'aria-pressed': 'false', onclick: function () { trocaVista(v); } }, NOME_VISTA[v]));
    });
    var doms = h('div', { class: 'at-doms', role: 'group', 'aria-label': 'Domínios' });
    (atlas.dominios || []).forEach(function (d) {
      doms.appendChild(h('button', { type: 'button', class: 'chip at-dom', 'data-dominio': d.id, 'aria-pressed': 'true', title: d.descricao || d.nome, onclick: function () { trocaDominio(d.id); } }, U.glifo(d.id), h('span', { text: CURTO[d.id] || d.nome })));
    });
    doms.appendChild(h('button', { type: 'button', class: 'chip at-dom-todos', onclick: function () { A.focar({ dominios: [] }, 'atlas'); } }, 'Todos'));
    var uniChip = h('button', { type: 'button', class: 'chip at-uni', hidden: true, onclick: function () { A.focar({ unidade: null }, 'atlas'); } });
    var fiosBt = h('button', { type: 'button', class: 'bt at-fios-bt', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: function () { abreFios(this); } }, 'Fios prontos');
    var conta = h('p', { class: 'at-conta fraco pequeno', 'aria-live': 'off' });
    var legenda = legendaEl();
    var tps = h('div', { class: 'at-tps', role: 'group', 'aria-label': 'Tipos de ponto' });
    var ms = atlas.moldes || {};
    if (Object.keys(ms).length) {
      tps.appendChild(h('button', { type: 'button', class: 'chip at-tp-todos', 'aria-pressed': 'true', onclick: function () { trocaTipo(null); } }, 'Todos os tipos'));
      Object.keys(ms).forEach(function (m) {
        tps.appendChild(h('button', { type: 'button', class: 'chip at-tp', 'data-tp': m, 'aria-pressed': 'false', title: ms[m].prateleira || ms[m].nome, onclick: function () { trocaTipo(m); } }, TP_CURTO[m] || ms[m].prateleira || m));
      });
      tps.appendChild(h('button', { type: 'button', class: 'chip at-tp-pri', 'aria-pressed': 'false', title: 'Os pontos de página completa e os que a trilha usa', onclick: function () { trocaPrincipais(); } }, 'Só os principais'));
    }
    var barra = h('div', { class: 'at-barra' }, h('div', { class: 'at-barra-l' }, doms), h('div', { class: 'at-barra-r' }, uniChip, fiosBt, legenda), tps.firstChild ? tps : null, conta);
    raiz.appendChild(seg);
    raiz.appendChild(barra);

    // os painéis
    var pMapa = painel('mapa', 'Mapa', 'Onde: os nós no mundo, sem fronteiras. As rotas mostram o que viajou.');
    var rec = h('div', { class: 'at-rec', role: 'group', 'aria-label': 'Recorte do mapa' });
    RECORTES.forEach(function (r) {
      rec.appendChild(h('button', { type: 'button', class: 'at-rec-b', 'data-r': r[0], 'aria-pressed': r[0] === ST.recorte ? 'true' : 'false', onclick: function () { trocaRecorte(r[0]); } }, r[1]));
    });
    pMapa.cab.appendChild(rec);
    var pFios = painel('fios', 'Fios', 'A teia: cada linha é uma conexão. Toque num nó para puxar o fio dele.');
    var pTempo = painel('tempo', 'Tempo', 'Quando: uma raia por domínio. Arraste a linha do corte para ver o que vivia ao mesmo tempo.');
    ST.tempoSvg = h('div', { class: 'at-tempo-svg' });
    ST.tempoLista = h('div', { class: 'at-tempo-lista' });
    ST.tempoGemeo = h('details', { class: 'pc-tabela at-tempo-gemeo' }, h('summary', { text: 'Ver como lista' }));
    ST.tempoGemeo.addEventListener('toggle', function () { if (ST.tempoGemeo.open) pintaListaTempo(ST.tempoGemeoCorpo, false); });
    ST.tempoGemeoCorpo = h('div');
    ST.tempoGemeo.appendChild(ST.tempoGemeoCorpo);
    pTempo.corpo.appendChild(ST.tempoSvg);
    pTempo.corpo.appendChild(ST.tempoLista);
    pTempo.sec.appendChild(ST.tempoGemeo);
    var det = h('aside', { class: 'at-det', 'aria-label': 'Detalhe', tabindex: '-1' });
    ST.est = h('section', { class: 'at-est', 'aria-label': 'Estante: tudo o que está aberto' });
    var grade = h('div', { class: 'at-grade' }, pMapa.sec, pFios.sec, pTempo.sec, det, ST.est);
    raiz.appendChild(grade);
    el.appendChild(raiz);
    ST.raiz = raiz; ST.seg = seg; ST.doms = doms; ST.tpsEl = tps; ST.uniChip = uniChip; ST.fiosBt = fiosBt; ST.conta = conta; ST.det = det;
    ST.p = { mapa: pMapa, fios: pFios, tempo: pTempo };

    // altura dos quadros: redesenha quando muda
    var meu = ST;
    ST.alturas = {};
    if ('ResizeObserver' in window) {
      ST.ro = new ResizeObserver(function (es) {
        if (ST !== meu || !meu.alturas) return;
        es.forEach(function (e) {
          try {
            var v = e.target.getAttribute('data-corpo'), alt = Math.round(e.contentRect.height);
            if (!v || Math.abs(alt - (meu.alturas[v] || 0)) < 3) return;
            meu.alturas[v] = alt;
            var c2 = meu.ctrls[v];
            if (c2 && c2.redimensiona) c2.redimensiona(); else if (c2 && c2.redesenha) c2.redesenha();
          } catch (er) { /* segue */ }
        });
      });
      [pMapa, pFios].forEach(function (p) { ST.ro.observe(p.corpo); });
    }
    ST.medidor = U.aoMedir(raiz, function (w) {
      if (ST !== meu) return;
      var lay = w >= 1100 ? 'tres' : (w >= 760 ? 'dois' : 'um');
      if (lay !== ST.lay) { ST.lay = lay; raiz.setAttribute('data-lay', lay); aplicaRota(); }
    });
  }
  function painel(id, titulo, sobre) {
    var corpo = h('div', { class: 'at-corpo', 'data-corpo': id });
    var cab = h('div', { class: 'at-cab' }, h('h2', { class: 'at-tit' }, titulo), h('p', { class: 'at-sobre fraco pequeno', text: sobre }));
    var sec = h('section', { class: 'at-p at-' + id, 'aria-label': titulo }, cab, corpo);
    return { sec: sec, cab: cab, corpo: corpo };
  }
  function legendaEl() {
    var d = h('details', { class: 'at-leg' }, h('summary', { class: 'chip' }, 'Legenda'));
    var corpo = h('div', { class: 'at-leg-c' });
    var mk = function (cheio) {
      var svg = U.s('svg', { viewBox: '0 0 16 16', class: 'at-leg-mk', 'aria-hidden': 'true', 'data-dominio': 'filosofia' });
      var p = U.glifo('losango').querySelector('path');
      svg.appendChild(U.s('path', { class: 'mk ' + (cheio ? 'mk-ab' : 'mk-esq'), d: p ? p.getAttribute('d') : '', 'fill-rule': 'evenodd' }));
      return svg;
    };
    corpo.appendChild(h('p', { class: 'at-leg-l' }, mk(true), ' Cheio: o nó já tem texto e fonte.'));
    corpo.appendChild(h('p', { class: 'at-leg-l' }, mk(false), ' Vazado: ainda por abrir (de memória, sem fonte conferida).'));
    var tr = ST.atlas && ST.atlas.tracos ? ST.atlas.tracos : { cheia: 'linha cheia', 'cheia-dupla': 'linha cheia com seta dupla', pontilhada: 'linha pontilhada', tracejada: 'linha tracejada', 'tracejada-fina': 'linha tracejada fina' };
    var tipos = ST.ix ? ST.ix.tipos : {};
    Object.keys(tr).forEach(function (t) {
      var quais = Object.keys(tipos).filter(function (k) { return tipos[k].traco === t; }).map(function (k) { return tipos[k].nome; });
      corpo.appendChild(h('p', { class: 'at-leg-l' }, amostra(t), h('span', null, h('strong', { text: tr[t] }), quais.length ? ': ' + quais.join('; ') : '')));
    });
    corpo.appendChild(h('p', { class: 'at-leg-l fraco' }, 'Ligação marcada "leitura do Aprendiz" é uma aproximação nossa, não história documentada.'));
    d.appendChild(corpo);
    // aberta, ela fecha ao tocar fora dela e com Esc (o ouvinte só existe enquanto ela está aberta)
    var fora = null, esc = null;
    function solta() {
      if (fora) { document.removeEventListener('pointerdown', fora, true); fora = null; }
      if (esc) { document.removeEventListener('keydown', esc); esc = null; }
    }
    d.addEventListener('toggle', function () {
      try {
        solta();
        if (!d.open) return;
        fora = function (ev) { try { if (!d.isConnected) { solta(); return; } if (ev.target && !d.contains(ev.target)) d.open = false; } catch (e) { /* nada */ } };
        esc = function (ev) { try { if (ev.key === 'Escape' && d.open && !ev.defaultPrevented) { ev.preventDefault(); d.open = false; var sm = d.querySelector('summary'); if (sm) sm.focus({ preventScroll: true }); } } catch (e) { /* nada */ } };
        document.addEventListener('pointerdown', fora, true);
        document.addEventListener('keydown', esc);
      } catch (e) { /* nada */ }
    });
    d.fecha = function () { try { d.open = false; solta(); } catch (e) { /* nada */ } };
    ST.legenda = d;
    return d;
  }
  function amostra(traco) {
    var svg = U.s('svg', { viewBox: '0 0 40 12', class: 'at-amostra', 'aria-hidden': 'true' });
    svg.appendChild(U.s('path', { class: 'rd-l on t-' + traco, d: 'M3 6 L37 6' }));
    if (traco === 'cheia-dupla') { svg.appendChild(U.s('path', { class: 'at-amostra-s', d: 'M8 2 L3 6 L8 10 M32 2 L37 6 L32 10' })); }
    return svg;
  }

  // ---------- rota e vistas ----------
  function aplicaRota() {
    if (!ST || !ST.pronto || !ST.lay) return;
    // trocar de vista (ou de rota) fecha a Legenda
    if (ST.legenda && ST.legenda.open && ST.legenda.fecha) ST.legenda.fecha();
    var q = (ST.rota && ST.rota.q) || {};
    var v = q.v;
    if (ST.lay === 'um') {
      if (VISTAS.indexOf(v) < 0 && v !== 'estante') { var u = ui('atlas'); v = VISTAS.indexOf(u) >= 0 || u === 'estante' ? u : 'mapa'; }
    } else if (v !== 'tres' && v !== 'estante' && VISTAS.indexOf(v) < 0) v = 'tres';
    ST.v = v;
    ST.fio = fioAtual();
    leFiltros();
    ST.raiz.setAttribute('data-v', v);
    if (v === 'estante') pintaEstante();
    Array.prototype.forEach.call(ST.seg.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); });
    garanteVistas();
    Object.keys(ST.ctrls).forEach(function (k) { var c = ST.ctrls[k]; if (c && c.fio) c.fio(ST.fio ? ST.fio.id : null); });
    pintaTudo();
  }
  function trocaVista(v) {
    if (ST.lay === 'um' && v !== 'tres') ui('atlas', v);
    if (v === 'estante') { vaiPara({ v: v }); return; }
    var q = { v: v };
    if (ST.fio) q.fio = ST.fio.id;
    vaiPara(q);
  }
  function visivel(v) {
    if (ST.v === 'tres') return ST.lay !== 'um';
    return ST.v === v;
  }
  function garanteVistas() {
    VISTAS.forEach(function (v) {
      if (!visivel(v)) return;
      if (v === 'tempo') {
        if (ST.lay === 'um') return;
        if (!ST.ctrls.tempo && !ST.montando.tempo) monta('tempo', 'linha-local', ST.tempoSvg, { todos: true, raias: true, corte: ST.corte, linhas: 6, gemeo: false });
        return;
      }
      if (ST.ctrls[v] || ST.montando[v]) return;
      if (v === 'mapa') {
        if (!ST.mundo) { semMapa(); return; }
        monta('mapa', 'mapa-mundo', ST.p.mapa.corpo, { todos: true, zoom: true, recorte: ST.recorte, fio: ST.fio ? ST.fio.id : null });
      } else monta('fios', 'rede', ST.p.fios.corpo, { todos: true, fio: ST.fio ? ST.fio.id : null });
    });
  }
  function semMapa() {
    var c = ST.p.mapa.corpo;
    if (c.querySelector('.erro-carga')) return;
    U.limpa(c);
    c.appendChild(h('div', { class: 'erro-carga' }, h('p', { text: 'O desenho do mapa não carregou.' }), h('button', { type: 'button', class: 'bt', onclick: function () {
      A.dados('mundo').then(function (m) { ST.mundo = m; U.limpa(c); garanteVistas(); }, function () { /* segue o aviso */ });
    } }, 'Tentar de novo')));
  }
  function ligacoes(origem) {
    return {
      atlas: ST.atlas, conexoes: ST.cx, mundo: ST.mundo,
      estado: estadoNo,
      sel: function () { return A.foco.no; },
      janela: function () { return A.foco.anos; },
      aoEscolher: function (id) { escolhe(id, origem); },
      aoRealcar: function (id) { realcaOutros(id, origem); },
      aoCorte: function (ano) { mudaCorte(ano); },
      aoLista: function (ids, titulo) { mostraLista(ids, titulo); },
      altura: function () { var c = ST.p[origem] && ST.p[origem].corpo; var a = c ? Math.round(c.getBoundingClientRect().height) : 0; return a > 120 ? a : (ST.lay === 'um' ? Math.round(Math.min(window.innerHeight * 0.58, 560)) : 420); }
    };
  }
  function monta(v, peca, alvo, args) {
    ST.montando[v] = true;
    var meu = ST, gen = ST.gen;
    function velho() { return ST !== meu || ST.gen !== gen; }
    A.carregaPeca(peca).then(function (fn) {
      if (velho()) return null;
      U.limpa(alvo);
      return fn(alvo, ligacoes(v), U, args);
    }).then(function (ctrl) {
      if (velho()) { try { if (ctrl && ctrl.parar) ctrl.parar(); } catch (e) { /* segue */ } return; }
      ST.montando[v] = false;
      if (ctrl) ST.ctrls[v] = ctrl;
      else if (!alvo.firstChild) alvo.appendChild(h('p', { class: 'fraco', text: 'Nada para mostrar aqui ainda.' }));
    }, function (e) {
      if (velho()) return;
      ST.montando[v] = false;
      if (window.console) console.warn('atlas, ' + peca + ':', e && e.message);
      U.limpa(alvo);
      alvo.appendChild(h('div', { class: 'erro-carga' }, h('p', { text: 'Esta vista não abriu.' }), h('button', { type: 'button', class: 'bt', onclick: function () { U.limpa(alvo); garanteVistas(); } }, 'Tentar de novo')));
    });
  }

  // ---------- foco ----------
  function escolhe(id, origem) {
    if (id && !ST.ix.porId[id]) return;
    A.focar({ no: id || null }, origem || 'atlas');
    if (id && ST.lay === 'um' && origem !== 'tempo' && origem !== 'detalhe') {
      setTimeout(function () { try { ST.det.scrollIntoView({ block: 'nearest', behavior: U.reduz ? 'auto' : 'smooth' }); } catch (e) { /* segue */ } }, 60);
    }
  }
  function realcaOutros(id, origem) {
    Object.keys(ST.ctrls).forEach(function (k) { if (k !== origem && ST.ctrls[k] && ST.ctrls[k].realca) try { ST.ctrls[k].realca(id); } catch (e) { /* segue */ } });
  }
  function aoFoco(ev) {
    if (!ST || !ST.pronto || !ST.ativo) return;
    var d = ev && ev.detail;
    if (!d || d.origem !== 'lista') ST.listaPonto = null;
    if (d && d.antes && d.foco && d.antes.no !== d.foco.no && d.foco.no && ST.lay === 'um' && ST.v === 'fios' && ST.ctrls.fios && ST.ctrls.fios.enquadra) {
      var viz = (ST.ix.adj[d.foco.no] || []).map(function (c) { return c.de === d.foco.no ? c.para : c.de; });
      ST.ctrls.fios.enquadra([d.foco.no].concat(viz));
    }
    // o mapa vai até o nó escolhido quando ele está fora do quadro (no celular, o mundo não cabe inteiro)
    if (d && d.foco && d.foco.no && (!d.antes || d.antes.no !== d.foco.no) && ST.ctrls.mapa && ST.ctrls.mapa.mostra) { try { ST.ctrls.mapa.mostra(d.foco.no); } catch (e) { /* segue */ } }
    agenda();
  }
  function aoGuarda(ev) {
    var o = ev && ev.detail && ev.detail.o_que;
    if (ST && ST.pronto && ST.v === 'estante' && (!o || /pontos|depois|importa|apaga/.test(o))) try { pintaColunas(); } catch (e) { /* segue */ }
  }
  var quadro = 0;
  function agenda() { if (quadro) return; quadro = requestAnimationFrame(function () { quadro = 0; pintaTudo(); }); }
  /** as rotas animadas do mapa param quando o atlas sai da tela e voltam quando ele volta */
  function animacoes(acao) {
    try { if (ST && ST.el && ST.el.getAnimations) ST.el.getAnimations({ subtree: true }).forEach(function (a) { a[acao](); }); } catch (e) { /* segue */ }
  }
  function ativa() {
    if (!ST) return;
    ST.ativo = true;
    window.addEventListener('aprendiz:foco', aoFoco);
    window.addEventListener('aprendiz:guarda', aoGuarda);
    animacoes('play');
    // o foco pode ter mudado com o atlas fora da tela (o "Ver no atlas" de uma cena): o mapa vai até o nó
    requestAnimationFrame(function () { try { if (ST && ST.ctrls.mapa && ST.ctrls.mapa.mostra && A.foco.no) ST.ctrls.mapa.mostra(A.foco.no); } catch (e) { /* segue */ } });
  }
  function pausa() {
    if (!ST) return;
    ST.ativo = false;
    try { if (ST.legenda && ST.legenda.fecha) ST.legenda.fecha(); } catch (e) { /* segue */ }
    window.removeEventListener('aprendiz:foco', aoFoco);
    window.removeEventListener('aprendiz:guarda', aoGuarda);
    animacoes('pause');
  }

  function trocaDominio(d) {
    var todos = (ST.atlas.dominios || []).map(function (x) { return x.id; });
    var on = A.foco.dominios.length ? A.foco.dominios.slice() : todos.slice();
    var i = on.indexOf(d);
    if (i >= 0) { if (on.length === 1) { U.anuncia('Fica pelo menos um domínio ligado.'); return; } on.splice(i, 1); }
    else on.push(d);
    on = todos.filter(function (x) { return on.indexOf(x) >= 0; });
    A.focar({ dominios: on.length === todos.length ? [] : on }, 'atlas');
    U.anuncia((i >= 0 ? 'Desligado: ' : 'Ligado: ') + (ST.ix.dom[d] ? ST.ix.dom[d].nome : d));
  }
  function trocaRecorte(r) {
    ST.recorte = r;
    ui('atlas_recorte', r);
    Array.prototype.forEach.call(ST.p.mapa.cab.querySelectorAll('.at-rec-b'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r') === r ? 'true' : 'false'); });
    if (ST.ctrls.mapa && ST.ctrls.mapa.recorte) ST.ctrls.mapa.recorte(r);
  }
  function mudaCorte(ano) {
    if (!isFinite(ano)) return;
    ST.corte = Math.round(ano);
    if (ST.corteTimer) clearTimeout(ST.corteTimer);
    ST.corteTimer = setTimeout(function () { ui('corte', ST.corte); }, 400);
    if (!A.foco.no && !ST.fio) pintaDetalhe();
  }

  // ---------- pintar ----------
  function pintaTudo() {
    if (!ST || !ST.pronto) return;
    try {
      var f = A.foco;
      Array.prototype.forEach.call(ST.doms.querySelectorAll('.at-dom'), function (b) { b.setAttribute('aria-pressed', A.domLigado(b.getAttribute('data-dominio')) ? 'true' : 'false'); });
      var todosB = ST.doms.querySelector('.at-dom-todos');
      if (todosB) todosB.disabled = !f.dominios.length;
      var u = f.unidade && ST.ix.uni[f.unidade];
      ST.uniChip.hidden = !u;
      if (u) { U.limpa(ST.uniChip); ST.uniChip.appendChild(document.createTextNode('Unidade: ' + (u.curto || u.titulo) + ' ')); ST.uniChip.appendChild(h('span', { 'aria-hidden': 'true', text: '×' })); ST.uniChip.setAttribute('aria-label', 'Tirar o destaque da unidade ' + u.titulo); }
      ST.fiosBt.textContent = 'Fios prontos' + (ST.ix.fios.length ? ' (' + ST.ix.fios.length + ')' : '');
      ST.fiosBt.disabled = !ST.ix.fios.length;
      var est = {}, vis = ST.atlas.nos.filter(function (n) { var e = estadoNo(n); est[n.id] = e; return e > 0; });
      var ab = vis.filter(function (n) { return n.estado === 'aberto'; }).length;
      var ligs = ST.ix.conexoes.filter(function (c) { return est[c.de] > 0 && est[c.para] > 0; }).length;
      Array.prototype.forEach.call(ST.tpsEl.querySelectorAll('.at-tp'), function (b) { b.setAttribute('aria-pressed', ST.tps && ST.tps[b.getAttribute('data-tp')] ? 'true' : 'false'); });
      var tt = ST.tpsEl.querySelector('.at-tp-todos'); if (tt) tt.setAttribute('aria-pressed', ST.tps ? 'false' : 'true');
      var pr = ST.tpsEl.querySelector('.at-tp-pri'); if (pr) pr.setAttribute('aria-pressed', ST.principais ? 'true' : 'false');
      ST.conta.textContent = vis.length + (vis.length === 1 ? ' nó' : ' nós') + (ST.principais ? ' principais (de ' + ST.atlas.nos.length + ')' : '') + (f.anos ? ' entre ' + U.ano(f.anos[0]) + ' e ' + (f.anos[1] >= U.HOJE ? 'hoje' : U.ano(f.anos[1])) : '') + ' · ' + (ab ? ab + (ab === 1 ? ' aberto' : ' abertos') : 'nenhum aberto ainda') + ' · ' + ligs + (ligs === 1 ? ' ligação' : ' ligações');
      Object.keys(ST.ctrls).forEach(function (k) { if (visivel(k) && ST.ctrls[k] && ST.ctrls[k].redesenha) try { ST.ctrls[k].redesenha(); } catch (e) { /* segue */ } });
      if (ST.lay === 'um' && ST.v === 'tempo') pintaListaTempo(ST.tempoLista, true);
      if (ST.tempoGemeo.open) pintaListaTempo(ST.tempoGemeoCorpo, false);
      pintaDetalhe();
    } catch (e) { if (window.console) console.warn('atlas:', e); }
  }

  // ---------- detalhe ----------
  function pintaDetalhe() {
    var det = ST.det;
    U.limpa(det);
    var n = A.foco.no && ST.ix.porId[A.foco.no];
    det.hidden = ST.lay === 'um' && ST.v === 'tempo';
    try {
      if (ST.fio) det.appendChild(cartaoFio(ST.fio));
      if (ST.listaPonto && !n) { det.appendChild(cartaoLista(ST.listaPonto.ids, ST.listaPonto.titulo)); return; }
      if (n) det.appendChild(cartaoNo(n, false));
      else if (!ST.fio) det.appendChild(cartaoInicio());
    } catch (e) { det.appendChild(h('p', { class: 'fraco', text: 'O detalhe não abriu.' })); }
  }
  function mostraLista(ids, titulo) {
    ST.listaPonto = { ids: ids, titulo: titulo };
    if (A.foco.no) A.focar({ no: null }, 'lista');
    pintaDetalhe();
    if (ST.lay === 'um') setTimeout(function () { try { ST.det.scrollIntoView({ block: 'nearest', behavior: U.reduz ? 'auto' : 'smooth' }); } catch (e) { /* segue */ } }, 60);
  }
  function cartaoLista(ids, titulo) {
    var c = h('div', { class: 'at-card' });
    c.appendChild(h('h2', { class: 'at-card-t', text: titulo }));
    c.appendChild(h('p', { class: 'fraco pequeno', text: ids.length + ' nós neste ponto do mapa' }));
    var ul = h('ul', { class: 'at-nos' });
    ids.map(function (id) { return ST.ix.porId[id]; }).filter(Boolean).sort(function (a, b) { return a.inicio - b.inicio; }).forEach(function (m) { ul.appendChild(h('li', null, botaoNo(m, 'mapa'))); });
    c.appendChild(ul);
    return c;
  }
  function botaoNo(n, origem, extra) {
    return h('button', { type: 'button', class: 'at-no-b' + (n.estado === 'aberto' ? '' : ' esq'), 'data-dominio': n.dominio, onclick: function () { escolhe(n.id, origem || 'detalhe'); } },
      U.glifo(n.dominio), h('span', { class: 'at-no-t', text: n.titulo }), h('span', { class: 'at-no-q fraco', text: extra || (n.quando_txt || U.ano(n.inicio)) }));
  }
  function selosGrau(certeza, ressalva, base) {
    var w = h('div', { class: 'at-selos' });
    var g = ST.atlas.graus || {};
    if (base === 'leitura') w.appendChild(h('span', { class: 'selo leitura', text: 'leitura do Aprendiz' }));
    if (certeza === 'media') w.appendChild(h('span', { class: 'selo media', text: (g.media && g.media.rotulo) || 'conferido em parte' }));
    if (certeza === 'baixa') w.appendChild(h('span', { class: 'selo baixa', text: (g.baixa && g.baixa.rotulo) || 'de memória, sem fonte conferida' }));
    var out = h('div', null, w);
    if (ressalva && certeza !== 'alta') out.appendChild(h('p', { class: 'ressalva', text: ressalva }));
    return w.firstChild ? out : (ressalva && certeza !== 'alta' ? out : null);
  }

  function cartaoNo(n, inline) {
    var d = ST.ix.dom[n.dominio] || {};
    var era = ST.ix.era[n.era];
    var c = h('article', { class: 'at-card at-card-no' + (inline ? ' inline' : ''), 'data-dominio': n.dominio, 'data-era': n.era || '' });
    var tipos = ST.atlas.tipos_no || {};
    c.appendChild(h('div', { class: 'at-card-topo' },
      h('span', { class: 'dom' }, U.glifo(n.dominio), d.nome || n.dominio),
      h('span', { class: 'fraco pequeno', text: (tipos[n.tipo] || n.tipo || '') + (era ? ' · ' + era.nome : '') }),
      inline ? null : h('button', { type: 'button', class: 'at-x', 'aria-label': 'Fechar o detalhe', onclick: function () { escolhe(null, 'detalhe'); } }, '×')));
    c.appendChild(h(inline ? 'h3' : 'h2', { class: 'at-card-t', text: n.titulo }));
    c.appendChild(h('p', { class: 'at-card-q' }, h('span', { class: 'num', text: n.quando_txt || U.ano(n.inicio) }), n.lugar ? ' · ' + n.lugar : ''));
    if (n.estado !== 'aberto') c.appendChild(h('p', { class: 'at-esq' }, h('span', { class: 'selo baixa', text: 'ainda por abrir' }), ' ', h('span', { class: 'ressalva', text: n.ressalva || 'De memória, sem fonte conferida.' })));
    if (n.resumo) c.appendChild(h('p', { class: 'at-card-r', text: n.resumo }));
    if (n.estado === 'aberto') {
      var sg = selosGrau(n.certeza, n.ressalva);
      if (sg) c.appendChild(sg);
      if (Array.isArray(n.fontes) && n.fontes.length) {
        var fl = h('ul', { class: 'at-fontes pequeno' });
        n.fontes.forEach(function (f) { try { fl.appendChild(h('li', null, U.link(f.titulo, f.url))); } catch (e) { /* segue */ } });
        c.appendChild(h('div', null, h('h4', { class: 'at-h4', text: 'Fontes' }), fl));
      }
    }
    if (Array.isArray(n.perguntas) && n.perguntas.length) {
      var pg = {};
      (ST.atlas.perguntas || []).forEach(function (p) { pg[p.id] = p.texto; });
      var pl = h('p', { class: 'at-perg' });
      n.perguntas.forEach(function (p) { if (pg[p]) pl.appendChild(h('span', { class: 'chip at-perg-c', text: pg[p] })); });
      if (pl.firstChild) c.appendChild(pl);
    }

    // ações: estudar o ponto (a página dele) vem primeiro
    var ac = h('div', { class: 'at-acoes' });
    var us = unidadesDe(n);
    var abrivel = us.filter(function (u) { return u.estado !== 'planejada'; })[0];
    var tam = n.verbete && ST.atlas.tamanhos_verbete ? ST.atlas.tamanhos_verbete[n.verbete] : null;
    ac.appendChild(h('a', { href: '#/p/' + n.id, class: 'bt pri at-estudar', onclick: function (ev) { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); vaiPonto(n.id); } }, n.verbete ? 'Estudar este ponto' : 'Abrir o ponto'));
    if (abrivel) ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { A.ir(A.montaRota({ modo: 'u', partes: [abrivel.id], q: {} }, A.foco)); } }, 'Abrir a unidade'));
    if (ST.lay === 'um' || ST.v !== 'tres') {
      VISTAS.forEach(function (v) { if (v !== ST.v) ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { trocaVista(v); } }, 'Ver no ' + (v === 'tempo' ? 'tempo' : v === 'mapa' ? 'mapa' : 'fio'))); });
    }
    ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { vaiBrincar({ j: 'dois', a: n.id }); } }, 'Comparar com…'));
    ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { vaiBrincar({ j: 'ano', ano: String(n.inicio) }); } }, 'Naquele ano'));
    if ((ST.ix.adj[n.id] || []).length || us.length) ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { vaiBrincar({ j: 'surpresa', a: n.id }); } }, 'Me surpreenda daqui'));
    c.appendChild(ac);
    c.appendChild(h('p', { class: 'at-vb' }, tam ? 'Tem página de estudo: ' + tam.nome + (tam.minutos ? ', ' + tam.minutos + ' minutos' : '') + '.' : 'Ainda sem página de estudo: o ponto abre com o resumo, a fonte e as ligações.'));

    // unidades
    if (us.length) {
      var ul = h('ul', { class: 'at-unis' });
      us.forEach(function (u) {
        var pronta = u.estado !== 'planejada';
        ul.appendChild(h('li', null, pronta
          ? h('button', { type: 'button', class: 'at-uni-b', onclick: function () { A.ir(A.montaRota({ modo: 'u', partes: [u.id], q: {} }, A.foco)); } }, h('span', { class: 'num fraco', text: u.exemplo ? 'ex.' : 'U' + u.n }), ' ', u.titulo)
          : h('span', { class: 'at-uni-p' }, h('span', { class: 'num fraco', text: 'U' + u.n }), ' ', u.titulo, h('span', { class: 'fraco pequeno', text: ' · em preparação' }))));
      });
      c.appendChild(h('div', null, h('h4', { class: 'at-h4', text: us.length === 1 ? 'Na unidade' : 'Nas unidades' }), ul));
    }

    // ligações
    var ligs = ST.ix.adj[n.id] || [];
    var sl = h('div', { class: 'at-ligs' }, h('h4', { class: 'at-h4', text: ligs.length ? (ligs.length === 1 ? 'Liga com 1' : 'Liga com ' + ligs.length) : 'Ligações' }));
    if (!ligs.length) sl.appendChild(h('p', { class: 'fraco pequeno', text: 'Ainda sem ligações escritas no atlas. Se você vê uma, guarde em Brincar › Dois mundos.' }));
    else {
      var ol = h('ul', { class: 'at-lig-l' });
      ligs.forEach(function (cx) { try { ol.appendChild(itemLigacao(cx, n.id)); } catch (e) { /* segue */ } });
      sl.appendChild(ol);
    }
    c.appendChild(sl);

    // na mesma época, em outro lugar
    var cont = n.continente, fim = n.fim == null ? U.HOJE : n.fim;
    var outros = ST.atlas.nos.filter(function (m) {
      if (m === n || m.continente === cont || m.continente === 'mundo') return false;
      var mf = m.fim == null ? U.HOJE : m.fim;
      return m.inicio <= fim && mf >= n.inicio;
    }).sort(function (a, b) {
      var sa = (a.fim == null ? U.HOJE : a.fim) - a.inicio, sb = (b.fim == null ? U.HOJE : b.fim) - b.inicio;
      return sa - sb || Math.abs(a.inicio - n.inicio) - Math.abs(b.inicio - n.inicio);
    }).slice(0, 5);
    if (outros.length) {
      var ou = h('ul', { class: 'at-nos' });
      outros.forEach(function (m) { ou.appendChild(h('li', null, botaoNo(m, 'detalhe', (m.lugar ? m.lugar.split(',')[0] + ' · ' : '') + (m.quando_txt || U.ano(m.inicio))))); });
      c.appendChild(h('div', null, h('h4', { class: 'at-h4', text: 'Na mesma época, em outro lugar' }), ou));
    }
    return c;
  }
  function itemLigacao(cx, aqui) {
    var outro = ST.ix.porId[cx.de === aqui ? cx.para : cx.de];
    var tipo = ST.ix.tipos[cx.tipo] || {};
    var seta = cx.dirigida ? (cx.de === aqui ? '→' : '←') : '↔';
    var li = h('li', { class: 'at-lig', 'data-dominio': outro.dominio });
    li.appendChild(h('p', { class: 'at-lig-tipo' }, amostra(tipo.traco || 'cheia'), h('span', { text: tipo.nome || cx.tipo })));
    li.appendChild(h('p', { class: 'at-lig-o' }, h('span', { class: 'at-seta', 'aria-hidden': 'true', text: seta }), botaoNo(outro, 'detalhe')));
    if (cx.titulo) li.appendChild(h('p', { class: 'at-lig-tit', text: cx.titulo }));
    if (cx.texto) li.appendChild(h('p', { class: 'at-lig-tx', text: cx.texto }));
    if (cx.de_quem) li.appendChild(h('p', { class: 'fraco pequeno', text: leituraDe(cx.de_quem, true) }));
    var sg = selosGrau(cx.certeza, cx.ressalva, cx.base);
    if (sg) li.appendChild(sg);
    if (cx.fonte && cx.fonte.titulo) li.appendChild(U.fonte(cx.fonte.titulo, cx.fonte.url));
    return li;
  }
  function cartaoFio(f) {
    var c = h('article', { class: 'at-card at-card-fio' });
    var i = -1;
    f.passos.forEach(function (p, k) { if (i < 0 && p.no === A.foco.no) i = k; });
    c.appendChild(h('div', { class: 'at-card-topo' }, h('span', { class: 'dom', text: 'Fio pronto' }), h('button', { type: 'button', class: 'at-x', 'aria-label': 'Fechar o fio', onclick: function () { var q = { v: ST.v }; vaiPara(q); } }, '×')));
    c.appendChild(h('h2', { class: 'at-card-t', text: f.titulo }));
    if (f.pergunta) c.appendChild(h('p', { class: 'at-card-r', text: f.pergunta }));
    var ol = h('ol', { class: 'at-fio-l' });
    f.passos.forEach(function (p, k) {
      var n = ST.ix.porId[p.no];
      if (!n) return;
      var li = h('li', { class: 'at-fio-p' + (k === i ? ' atual' : ''), 'aria-current': k === i ? 'step' : null }, botaoNo(n, 'detalhe'));
      if (p.ponte) li.appendChild(h('p', { class: 'at-fio-ponte', text: p.ponte }));
      ol.appendChild(li);
    });
    c.appendChild(ol);
    var nav = h('div', { class: 'at-acoes' });
    var ant = h('button', { type: 'button', class: 'bt', disabled: i <= 0, onclick: function () { escolhe(f.passos[Math.max(0, i - 1)].no, 'fios'); U.anuncia('Passo ' + Math.max(1, i) + ' de ' + f.passos.length); } }, '‹ Anterior');
    var prox = h('button', { type: 'button', class: 'bt pri', disabled: i >= f.passos.length - 1, onclick: function () { escolhe(f.passos[Math.min(f.passos.length - 1, i + 1)].no, 'fios'); U.anuncia('Passo ' + (i + 2) + ' de ' + f.passos.length); } }, i < 0 ? 'Começar' : 'Próximo ›');
    if (i < 0) prox.disabled = false;
    nav.appendChild(ant); nav.appendChild(prox);
    nav.appendChild(h('span', { class: 'fraco pequeno num', text: i >= 0 ? 'passo ' + (i + 1) + ' de ' + f.passos.length : f.passos.length + ' passos' }));
    c.appendChild(nav);
    return c;
  }
  function cartaoInicio() {
    var c = h('div', { class: 'at-card at-card-ini' });
    c.appendChild(h('h2', { class: 'at-card-t', text: 'Como ler o atlas' }));
    c.appendChild(h('p', { class: 'pequeno', text: 'Cada marca é um nó: uma pessoa, uma tradição, uma obra, um lugar. A forma diz o domínio. Cheia quer dizer que o nó já tem texto e fonte; vazada, que ainda está por abrir.' }));
    c.appendChild(h('p', { class: 'pequeno', text: 'Toque num nó para puxar o fio dele: as ligações acendem no mapa, na teia e no tempo. A régua dos anos recorta as três vistas juntas.' }));
    // ao mesmo tempo
    var ano = ST.corte;
    var vivos = ST.atlas.nos.filter(function (n) { var f = n.fim == null ? U.HOJE : n.fim; return estadoNo(n) > 0 && n.inicio <= ano && f >= ano; });
    var sec = h('section', { class: 'at-corte' });
    sec.appendChild(h('h3', { class: 'at-h3' }, 'Ao mesmo tempo: ', h('span', { class: 'num', text: ano === 1 ? 'ano 1' : U.ano(ano) })));
    sec.appendChild(h('p', { class: 'fraco pequeno', text: ST.lay === 'um' ? 'Mude o ano no alto da lista do Tempo.' : 'Arraste a linha do corte na vista Tempo.' }));
    if (!vivos.length) sec.appendChild(h('p', { class: 'fraco', text: 'Nada vivo neste ano dentro do recorte.' }));
    (ST.atlas.dominios || []).forEach(function (d) {
      var l = vivos.filter(function (n) { return n.dominio === d.id; }).sort(function (a, b) { return ((a.fim == null ? U.HOJE : a.fim) - a.inicio) - ((b.fim == null ? U.HOJE : b.fim) - b.inicio); });
      if (!l.length) return;
      var dl = h('div', { class: 'at-corte-d', 'data-dominio': d.id });
      dl.appendChild(h('p', { class: 'dom' }, U.glifo(d.id), (CURTO[d.id] || d.nome) + ' · ' + l.length));
      var ul = h('ul', { class: 'at-nos' });
      l.slice(0, 6).forEach(function (n) { ul.appendChild(h('li', null, botaoNo(n, 'detalhe', n.lugar ? n.lugar.split(',')[0] : ''))); });
      if (l.length > 6) ul.appendChild(h('li', { class: 'fraco pequeno', text: 'e mais ' + (l.length - 6) }));
      dl.appendChild(ul);
      sec.appendChild(dl);
    });
    sec.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { vaiBrincar({ j: 'ano', ano: String(ano) }); } }, 'Abrir em Naquele ano'));
    c.appendChild(sec);
    if (ST.ix.fios.length) {
      var fs = h('section', null, h('h3', { class: 'at-h3', text: 'Fios prontos' }));
      var ul = h('ul', { class: 'at-fios-l' });
      ST.ix.fios.forEach(function (f) { ul.appendChild(h('li', null, h('button', { type: 'button', class: 'at-fio-b', onclick: function () { abreFio(f); } }, h('strong', { text: f.titulo }), h('span', { class: 'fraco pequeno', text: (f.pergunta || '') + ' · ' + f.passos.length + ' passos' })))); });
      fs.appendChild(ul);
      c.appendChild(fs);
    }
    return c;
  }

  // ---------- fios prontos ----------
  function abreFio(f) {
    if (f.passos[0] && ST.ix.porId[f.passos[0].no]) A.focar({ no: f.passos[0].no }, 'fios');
    vaiPara({ v: ST.v, fio: f.id });
    U.anuncia('Fio pronto: ' + f.titulo + ', ' + f.passos.length + ' passos');
  }
  function abreFios(bt) {
    var monta = function (el, fecha) {
      el.appendChild(h('p', { class: 'sob-tit', text: 'Fios prontos' }));
      ST.ix.fios.forEach(function (f) {
        el.appendChild(h('button', { type: 'button', class: 'sob-item at-sob-fio', 'aria-current': ST.fio && ST.fio.id === f.id ? 'true' : null, onclick: function () { fecha(); abreFio(f); } },
          h('strong', { text: f.titulo }), h('span', { class: 'fraco pequeno', text: (f.pergunta || '') + ' · ' + f.passos.length + ' passos' })));
      });
      if (ST.fio) el.appendChild(h('button', { type: 'button', class: 'sob-item', onclick: function () { fecha(); vaiPara({ v: ST.v }); } }, 'Fechar o fio aberto'));
    };
    if (typeof A.sobretela === 'function') { A.sobretela(bt, monta, { rotulo: 'Fios prontos', largura: '340px' }); return; }
    // sem a casca: uma lista simples logo abaixo do botão
    var velho = ST.raiz.querySelector('.at-pop');
    if (velho) { velho.remove(); bt.setAttribute('aria-expanded', 'false'); return; }
    var pop = h('div', { class: 'at-pop', role: 'dialog', 'aria-label': 'Fios prontos' });
    monta(pop, function () { pop.remove(); bt.setAttribute('aria-expanded', 'false'); });
    bt.parentNode.appendChild(pop);
    bt.setAttribute('aria-expanded', 'true');
  }

  // ---------- a Estante (#/atlas?v=estante) ----------
  // dados/estante.json (aprendiz/CONTRATO.md, 13.6): um item por ponto aberto, já na ordem prateleira, continente, início.
  // Se o arquivo faltar, a estante sai do próprio atlas. Os filtros vão no # (ef, ep); o texto de filtrar fica só na tela.
  var FILTROS_EST = [['tudo', 'Tudo'], ['historia', 'Só histórias'], ['deus', 'Só deuses'], ['completo', 'Só o que tem página completa'], ['nao-li', 'O que ainda não li'], ['depois', 'Quero ver depois']];
  var POR_EST = [['p', 'Tipo'], ['c', 'Continente'], ['e', 'Era']];
  var LIM_EST = 8;
  function estanteDoAtlas() {
    var a = ST.atlas, ms = Object.keys(a.moldes || {}), cont = (a.continentes || []).map(function (c) { return c.id; });
    var itens = a.nos.filter(function (n) { return n && n.estado === 'aberto'; }).map(function (n) {
      return { id: n.id, t: n.titulo, p: prateleira(n), m: n.molde || null, vb: n.verbete || null, tp: n.tipo, d: n.dominio, c: n.continente, r: n.regiao, e: n.era, a: n.inicio, q: n.quando_txt, u: (n.unidades || []).length };
    });
    itens.sort(function (x, y) { return ms.indexOf(x.p) - ms.indexOf(y.p) || cont.indexOf(x.c) - cont.indexOf(y.c) || x.a - y.a || (x.id < y.id ? -1 : 1); });
    function conta(lista, campo) { return (lista || []).map(function (o) { return { id: o.id, nome: o.prateleira || o.nome, n: itens.filter(function (i) { return i[campo] === o.id; }).length }; }); }
    return {
      v: 1, itens: itens,
      prateleiras: conta(ms.map(function (m) { var o = a.moldes[m]; return { id: m, prateleira: o.prateleira, nome: o.nome }; }), 'p'),
      continentes: conta(a.continentes, 'c'), eras: conta(a.eras, 'e')
    };
  }
  function carregaEstante() {
    if (ST.estDados) return Promise.resolve(ST.estDados);
    if (ST.estPedindo) return ST.estPedindo;
    var meu = ST;
    ST.estPedindo = A.dados('estante').then(function (d) { return d && Array.isArray(d.itens) ? d : null; }, function () { return null; }).then(function (d) {
      if (ST !== meu) return null;
      if (!d) d = estanteDoAtlas();
      else d = { v: d.v, itens: d.itens.filter(function (i) { return i && ST.ix.porId[i.id]; }), prateleiras: d.prateleiras || [], continentes: d.continentes || [], eras: d.eras || [] };
      ST.estDados = d; ST.estPedindo = null;
      return d;
    });
    return ST.estPedindo;
  }
  function lidosEDepois() {
    var g = G(), lidos = {}, depois = {};
    try { if (g && typeof g.pontos === 'function') { var p = g.pontos() || {}; Object.keys(p).forEach(function (k) { if (p[k] && p[k].lido_em) lidos[k] = p[k].lido_em; }); } } catch (e) { /* segue */ }
    try { if (g && typeof g.depoisTudo === 'function') (g.depoisTudo() || []).forEach(function (k) { depois[k] = true; }); } catch (e) { /* segue */ }
    return { lidos: lidos, depois: depois };
  }
  function pintaEstante() {
    var el = ST.est;
    if (!el) return;
    if (!ST.estDados) {
      if (!el.querySelector('.at-est-carregando')) { U.limpa(el); ST.estCtl = null; el.appendChild(h('p', { class: 'fraco at-est-carregando', text: 'Abrindo a estante…' })); }
      carregaEstante().then(function () { if (ST && ST.v === 'estante') pintaEstante(); });
      return;
    }
    var q = (ST.rota && ST.rota.q) || {};
    var filtro = FILTROS_EST.some(function (f) { return f[0] === q.ef; }) ? q.ef : 'tudo';
    var por = POR_EST.some(function (f) { return f[0] === q.ep; }) ? q.ep : 'p';
    if (!ST.estCtl) {
      U.limpa(el);
      var fs = h('div', { class: 'at-est-filtros', role: 'group', 'aria-label': 'Mostrar' });
      FILTROS_EST.forEach(function (f) {
        fs.appendChild(h('button', { type: 'button', class: 'chip at-est-f', 'data-f': f[0], 'aria-pressed': 'false', onclick: function () { vaiPara({ v: 'estante', ef: f[0] === 'tudo' ? null : f[0] }); } }, f[1]));
      });
      var ps = h('div', { class: 'at-est-por', role: 'group', 'aria-label': 'Organizar por' });
      POR_EST.forEach(function (f) {
        ps.appendChild(h('button', { type: 'button', class: 'at-seg-b', 'data-p': f[0], 'aria-pressed': 'false', onclick: function () { vaiPara({ v: 'estante', ep: f[0] === 'p' ? null : f[0] }); } }, f[1]));
      });
      var busca = h('input', { type: 'search', class: 'at-est-busca', placeholder: 'Filtrar por nome', 'aria-label': 'Filtrar a estante por nome', maxlength: '60' });
      busca.value = ST.estTermo || '';
      var espera = null;
      busca.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(function () { ST.estTermo = busca.value; pintaColunas(); }, 120); });
      ST.estCtl = { fs: fs, ps: ps, busca: busca, conta: h('p', { class: 'at-est-conta fraco pequeno', 'aria-live': 'polite' }), cols: h('div', { class: 'at-est-cols' }) };
      el.appendChild(h('h2', { class: 'so-leitor', text: 'Estante' }));
      el.appendChild(h('div', { class: 'at-est-ctl' }, fs, h('span', { class: 'fraco pequeno' }, 'Organizar por'), ps, busca));
      el.appendChild(ST.estCtl.conta);
      el.appendChild(ST.estCtl.cols);
    }
    Array.prototype.forEach.call(ST.estCtl.fs.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === filtro ? 'true' : 'false'); });
    Array.prototype.forEach.call(ST.estCtl.ps.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-p') === por ? 'true' : 'false'); });
    ST.estFiltro = filtro; ST.estPor = por;
    pintaColunas();
  }
  function pintaColunas() {
    var d = ST.estDados, c = ST.estCtl;
    if (!d || !c) return;
    var filtro = ST.estFiltro || 'tudo', por = ST.estPor || 'p';
    var ld = lidosEDepois();
    var termo = U.norm(ST.estTermo || '').replace(/[^a-z0-9 ]+/g, ' ').trim();
    var itens = d.itens.filter(function (i) {
      if (filtro === 'historia' && i.p !== 'historia') return false;
      if (filtro === 'deus' && i.p !== 'deus') return false;
      if (filtro === 'completo' && i.vb !== 'completo') return false;
      if (filtro === 'nao-li' && ld.lidos[i.id]) return false;
      if (filtro === 'depois' && !ld.depois[i.id]) return false;
      if (termo) {
        var n = ST.ix.porId[i.id], alvo = U.norm([i.t].concat(n && n.nomes ? n.nomes : []).join(' ')).replace(/[^a-z0-9 ]+/g, ' ');
        if (alvo.indexOf(termo) < 0) return false;
      }
      return true;
    });
    var completos = itens.filter(function (i) { return i.vb === 'completo'; }).length, curtos = itens.filter(function (i) { return i.vb === 'curto'; }).length;
    c.conta.textContent = itens.length + (itens.length === 1 ? ' ponto' : ' pontos') + ' · ' + completos + ' com página completa · ' + curtos + ' com página curta' + (Object.keys(ld.lidos).length ? ' · você leu ' + Object.keys(ld.lidos).length : '');
    var cols = c.cols;
    U.limpa(cols);
    if (!itens.length) { cols.appendChild(h('p', { class: 'at-est-vazio fraco', text: filtro === 'depois' ? 'A lista "quero ver depois" está vazia. Na página de um ponto, toque em "Quero ver depois".' : 'Nada com este filtro.' })); return; }
    var prim = por === 'p' ? d.prateleiras : por === 'c' ? d.continentes : d.eras;
    var campo1 = por, campo2 = por === 'p' ? 'c' : 'p';
    var nomes2 = {};
    (campo2 === 'c' ? d.continentes : d.prateleiras).forEach(function (o) { nomes2[o.id] = o.nome; });
    var ordem2 = (campo2 === 'c' ? d.continentes : d.prateleiras).map(function (o) { return o.id; });
    var regioes = {}; (ST.atlas.regioes || []).forEach(function (r) { regioes[r.id] = r.nome; });
    ST.estAbertos = ST.estAbertos || {};
    (prim || []).forEach(function (g) {
      try {
        var lista = itens.filter(function (i) { return i[campo1] === g.id; });
        if (!lista.length) return;
        var col = h('section', { class: 'at-est-col', 'data-col': g.id, 'aria-label': g.nome });
        var nc = lista.filter(function (i) { return i.vb; }).length;
        col.appendChild(h('h3', null, h('span', { text: g.nome }), h('span', { class: 'num', text: String(lista.length) })));
        col.appendChild(h('p', { class: 'at-est-sub fraco pequeno', text: nc ? nc + (nc === 1 ? ' com página de estudo' : ' com página de estudo') : 'ainda sem páginas de estudo' }));
        var sub = {};
        lista.forEach(function (i) { (sub[i[campo2]] = sub[i[campo2]] || []).push(i); });
        Object.keys(sub).sort(function (a, b) { return ordem2.indexOf(a) - ordem2.indexOf(b); }).forEach(function (k) {
          var lim = ST.lay === 'um' ? 3 : LIM_EST;
          var l = sub[k], chave = por + ':' + g.id + ':' + k, aberto = !!termo || ST.estAbertos[chave];
          if (por !== 'p') l.sort(function (x, y) { return x.a - y.a || (x.t < y.t ? -1 : 1); });
          var gl = h('div', { class: 'at-est-g' }, h('p', { class: 'at-est-gt', text: (nomes2[k] || 'Outros') + ' · ' + l.length }));
          var ul = h('ul', { class: 'at-est-l' });
          (aberto ? l : l.slice(0, lim)).forEach(function (i) { try { ul.appendChild(h('li', null, itemEstante(i, ld, regioes))); } catch (e) { /* segue */ } });
          gl.appendChild(ul);
          if (!aberto && l.length > lim) gl.appendChild(h('button', { type: 'button', class: 'link-bt pequeno at-est-mais', onclick: function () { ST.estAbertos[chave] = true; pintaColunas(); } }, 'Mostrar mais ' + (l.length - lim)));
          col.appendChild(gl);
        });
        cols.appendChild(col);
      } catch (e) { if (window.console) console.warn('estante:', e); }
    });
  }
  function itemEstante(i, ld, regioes) {
    var m = h('span', { class: 'at-est-m' });
    if (i.vb) m.appendChild(h('span', { class: 'selo', text: i.vb === 'completo' ? 'página completa' : 'página curta' }));
    if (ld.lidos[i.id]) m.appendChild(h('span', { class: 'selo at-est-lido', text: 'lido ✓' }));
    else if (ld.depois[i.id]) m.appendChild(h('span', { class: 'selo leitura', text: 'depois' }));
    var onde = regioes[i.r] || '';
    return h('a', { href: '#/p/' + i.id, class: 'at-est-i', 'data-dominio': i.d, title: i.q || null,
      onclick: function (ev) { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); vaiPonto(i.id); } },
      U.glifo(i.d), h('span', { class: 'at-est-t', text: i.t }), m.firstChild ? m : null,
      h('span', { class: 'at-est-q num', text: [isFinite(i.a) ? U.ano(i.a) : '', onde].filter(Boolean).join(' · ') }));
  }

  // ---------- a lista do Tempo (celular e gêmeo em texto) ----------
  function bonito(ano) {
    var d = U.anosAtras(ano), p = d >= 100000 ? 5000 : d >= 20000 ? 1000 : d >= 5000 ? 500 : d >= 2000 ? 100 : d >= 600 ? 50 : d >= 150 ? 10 : d >= 40 ? 5 : 1;
    var r = Math.round(ano / p) * p;
    return r === 0 ? 1 : r;
  }
  function pintaListaTempo(alvo, interativa) {
    U.limpa(alvo);
    var eras = ST.atlas.eras || [];
    var esc = ST.atlas.escala || U.ESCALA;
    var nos = ST.atlas.nos.filter(function (n) { return estadoNo(n) > 0; }).sort(function (a, b) { return a.inicio - b.inicio || (a.titulo < b.titulo ? -1 : 1); });
    var ano = ST.corte;
    var sel = A.foco.no;
    if (interativa) {
      var X0 = U.xTempo(eras.length ? eras[0].inicio : -200000, esc);
      var tDe = function (y) { return (U.xTempo(y, esc) - X0) / (1 - X0); };
      var faixa = h('input', { type: 'range', min: '0', max: '1000', step: '1', class: 'at-tl-range', value: String(Math.round(tDe(ano) * 1000)), 'aria-label': 'Ano do corte "ao mesmo tempo"' });
      var saida = h('output', { class: 'num at-tl-ano', text: ano === 1 ? 'ano 1' : U.ano(ano) });
      var nviv = nos.filter(function (n) { var f = n.fim == null ? U.HOJE : n.fim; return n.inicio <= ano && f >= ano; }).length;
      var contaV = h('span', { class: 'fraco pequeno', text: nviv + (nviv === 1 ? ' vivo' : ' vivos') });
      faixa.addEventListener('input', function () {
        var t = +faixa.value / 1000;
        var y = t >= 0.9985 ? U.HOJE : bonito(U.anoDeX(X0 + t * (1 - X0), esc));
        saida.textContent = y === 1 ? 'ano 1' : U.ano(y);
        faixa.setAttribute('aria-valuetext', saida.textContent);
      });
      faixa.addEventListener('change', function () {
        var t = +faixa.value / 1000;
        mudaCorte(t >= 0.9985 ? U.HOJE : bonito(U.anoDeX(X0 + t * (1 - X0), esc)));
        pintaListaTempo(alvo, true);
        var linha = alvo.querySelector('.at-tl-cortel');
        if (linha) try { linha.scrollIntoView({ block: 'center', behavior: U.reduz ? 'auto' : 'smooth' }); } catch (e) { /* segue */ }
      });
      alvo.appendChild(h('div', { class: 'at-tl-corte' }, h('label', { class: 'pequeno' }, 'Ao mesmo tempo em ', saida), faixa, contaV,
        h('button', { type: 'button', class: 'chip', onclick: function () { var l = alvo.querySelector('.at-tl-cortel'); if (l) try { l.scrollIntoView({ block: 'center', behavior: U.reduz ? 'auto' : 'smooth' }); } catch (e) { /* segue */ } } }, 'Ir ao corte')));
    }
    if (!nos.length) { alvo.appendChild(h('p', { class: 'fraco', text: 'Nenhum nó neste recorte. Solte a régua dos anos ou ligue mais domínios.' })); return; }
    var corteFeito = !interativa;
    eras.forEach(function (e, i) {
      var l = nos.filter(function (n) { return (i === 0 || n.inicio >= e.inicio) && (i === eras.length - 1 || n.inicio < e.fim); });
      if (!l.length) return;
      var sec = h('section', { class: 'at-tl-era', 'data-era': e.id });
      sec.appendChild(h('h3', { class: 'at-tl-h' }, h('span', { text: e.nome }), h('span', { class: 'fraco pequeno num', text: U.ano(e.inicio) + ' a ' + (e.fim >= U.HOJE ? 'hoje' : U.ano(e.fim)) + ' · ' + l.length })));
      var ol = h('ol', { class: 'at-tl-l' });
      l.forEach(function (n) {
        try {
          if (!corteFeito && n.inicio > ano) { corteFeito = true; ol.appendChild(h('li', { class: 'at-tl-cortel', 'aria-label': 'Corte em ' + U.ano(ano) }, h('span', { text: 'corte · ' + (ano === 1 ? 'ano 1' : U.ano(ano)) }))); }
          var f = n.fim == null ? U.HOJE : n.fim, vivo = interativa && n.inicio <= ano && f >= ano;
          var est = estadoNo(n);
          var li = h('li', { class: 'at-tl-it' + (vivo ? ' vivo' : '') + (n.id === sel ? ' sel' : '') + (est === 1 ? ' apagado' : '') + (est === 3 ? ' destaque' : ''), 'data-id': n.id, 'data-dominio': n.dominio });
          li.appendChild(h('button', { type: 'button', class: 'at-tl-b' + (n.estado === 'aberto' ? '' : ' esq'), 'aria-expanded': interativa ? (n.id === sel ? 'true' : 'false') : null, onclick: function () { escolhe(n.id === sel && interativa ? null : n.id, 'tempo'); } },
            h('span', { class: 'at-tl-ano num', text: n.quando_txt || U.ano(n.inicio) }),
            h('span', { class: 'at-tl-tit' }, U.glifo(n.dominio), h('span', { text: n.titulo })),
            h('span', { class: 'at-tl-dom fraco pequeno', text: (CURTO[n.dominio] || '') + (n.estado === 'aberto' ? '' : ' · por abrir') })));
          if (interativa && n.id === sel) li.appendChild(cartaoNo(n, true));
          ol.appendChild(li);
        } catch (er) { /* segue */ }
      });
      sec.appendChild(ol);
      alvo.appendChild(sec);
    });
    if (interativa && sel) {
      var it = alvo.querySelector('.at-tl-it.sel');
      if (it && ST.ultimoSelLista !== sel) { ST.ultimoSelLista = sel; setTimeout(function () { try { it.scrollIntoView({ block: 'nearest', behavior: 'auto' }); } catch (e) { /* segue */ } }, 30); }
    }
  }
})();
