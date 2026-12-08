// Peça "linha-local": uma faixa do tempo. Serve a uma unidade (poucos nós) e ao Atlas (todos, em raias).
// args (bloco de unidade): { "nos": [ids de nó, 2 a 14], "de": ano?, "ate": ano?, "titulo": texto? }
//   Uma linha por nó (do mais antigo ao mais novo), na escala de "de" a "ate" (sem eles: do primeiro ao último nó).
// args opcionais (usados pelo Atlas e pelo Brincar): { "todos": true (todos os nós do atlas), "raias": true (uma raia
//   por domínio, com sub-raias para os rótulos não se encostarem), "escala": "auto" | "linear" | "log", "corte": ano
//   (a linha "ao mesmo tempo", que se arrasta), "linhas": máximo de sub-raias por raia, "gemeo": false (sem a tabela) }
// dados: { atlas } e, opcionais, as ligações com a página: estado(nó) -> 0 oculto, 1 apagado, 2 normal, 3 destaque;
//   sel() -> id escolhido; janela() -> [a, b] ou null; aoEscolher(id), aoRealcar(id ou null), aoCorte(ano).
//   Sem aoEscolher, tocar num nó leva ao Atlas com o nó em foco.
// Escala: "auto" é linear quando a janela é curta (até 12 vezes entre o "anos atrás" do começo e o do fim) e
// logarítmica (a mesma do robô) quando é longa. Os rótulos são sempre anos de verdade.
// Teclado: setas andam entre os nós (esquerda e direita no tempo, cima e baixo entre raias), Enter escolhe, Esc solta.
// Devolve { redesenha(), realca(id), corte(ano), parar() } para quem chama a peça direto (APRENDIZ.carregaPeca).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ;
  var CURTO = { fe: 'Fé', filosofia: 'Filosofia', arte: 'Arte', historia: 'História', letras: 'Letras', terra: 'Terra', lente: 'Lentes' };
  var CAND_LOG = [-200000, -100000, -50000, -30000, -20000, -10000, -5000, -3000, -2000, -1000, -500, 1, 500, 1000, 1500, 1700, 1800, 1900, 1950, 2000];

  APRENDIZ.peca('linha-local', function (el, dados, U, args) { return monta(el, dados || {}, U, args || {}); });

  /** escala do tempo para uma janela: f(ano) de 0 a 1, inv(v) -> ano */
  function escalaDe(a, b, modo, U, esc) {
    if (!(b > a)) b = a + 1;
    var ra = U.anosAtras(a), rb = Math.max(1, U.anosAtras(b));
    var log = modo === 'log' || (modo !== 'linear' && ra / rb > 12);
    if (log) {
      var xa = U.xTempo(a, esc), xb = U.xTempo(b, esc);
      if (xb - xa > 1e-6) return { log: true, a: a, b: b, f: function (y) { return (U.xTempo(y, esc) - xa) / (xb - xa); }, inv: function (v) { return U.anoDeX(xa + v * (xb - xa), esc); } };
    }
    return { log: false, a: a, b: b, f: function (y) { return (y - a) / (b - a); }, inv: function (v) { return Math.round(a + v * (b - a)); } };
  }
  function marcasDe(sc, px) {
    var out = [], ult = -1e9, i;
    if (sc.log) {
      for (i = 0; i < CAND_LOG.length; i++) {
        var c = CAND_LOG[i]; if (c < sc.a || c > sc.b) continue;
        var x = sc.f(c) * px; if (x - ult < 66) continue;
        out.push(c); ult = x;
      }
      return out;
    }
    var span = sc.b - sc.a, alvo = Math.max(2, Math.floor(px / 96)), cru = span / alvo;
    var p10 = Math.pow(10, Math.floor(Math.log(cru) / Math.LN10)), passo = p10;
    [1, 2, 5, 10].some(function (m) { if (p10 * m >= cru) { passo = p10 * m; return true; } return false; });
    passo = Math.max(1, passo);
    for (var v = Math.ceil(sc.a / passo) * passo; v <= sc.b; v += passo) out.push(v === 0 ? 1 : v);
    return out;
  }
  function rotuloAno(v, U) { return v === 1 ? 'ano 1' : U.ano(v); }
  var GD = {};
  function glifoD(U, dom) {
    if (GD[dom] == null) { var p = U.glifo(dom).querySelector('path'); GD[dom] = p ? p.getAttribute('d') : ''; }
    return GD[dom];
  }
  function largTexto(t, tam) { return String(t).length * tam * 0.56; }

  function monta(el, ctx, U, args) {
    var atlas = ctx.atlas;
    if (!atlas || !Array.isArray(atlas.nos)) return;
    var esc = atlas.escala || U.ESCALA;
    var porId = {};
    atlas.nos.forEach(function (n) { if (n && n.id) porId[n.id] = n; });
    var todos = !!args.todos, raias = !!(args.raias || todos);
    var base = [];
    try {
      base = todos ? atlas.nos.slice() : (Array.isArray(args.nos) ? args.nos : []).slice(0, 14).map(function (id) { return porId[id]; });
    } catch (e) { base = []; }
    base = base.filter(function (n) { return n && isFinite(n.inicio); });
    if (!todos && base.length < 1) return;
    var doms = (atlas.dominios || []).map(function (d) { return d.id; });
    var nomeDom = {};
    (atlas.dominios || []).forEach(function (d) { nomeDom[d.id] = d.nome; });
    var eras = atlas.eras || [];
    var estado = typeof ctx.estado === 'function' ? ctx.estado : function () { return 2; };
    var sel = typeof ctx.sel === 'function' ? ctx.sel : function () { return null; };
    var aoEscolher = typeof ctx.aoEscolher === 'function' ? ctx.aoEscolher : function (id) {
      if (!id) return;
      A.focar({ no: id }, 'tempo');
      A.ir(A.montaRota({ modo: 'atlas', q: {} }, A.foco));
    };
    var corteAno = isFinite(args.corte) ? +args.corte : null;

    U.limpa(el);
    var caixa = U.h('div', { class: 'll' + (raias ? ' ll-raias' : ' ll-linhas') });
    var palco = U.h('div', { class: 'll-palco', tabindex: '0', role: 'group' });
    var dica = U.h('div', { class: 'll-dica', hidden: true, 'aria-hidden': 'true' });
    if (args.titulo) caixa.appendChild(U.h('p', { class: 'pc-desc', text: String(args.titulo) }));
    caixa.appendChild(palco);
    palco.appendChild(dica);
    el.appendChild(caixa);
    if (!todos && args.gemeo !== false) {
      el.appendChild(U.tabela('Ver as datas', ['Quem', 'Domínio', 'Quando'], base.slice().sort(function (a, b) { return a.inicio - b.inicio; }).map(function (n) { return [n.titulo, nomeDom[n.dominio] || '', n.quando_txt || U.ano(n.inicio)]; })));
    }

    var W = 0, svg = null, nosDesenhados = [], porDesenho = {}, cursor = null, realceId = null, linhaCorte = null;

    function janela() {
      var j = typeof ctx.janela === 'function' ? ctx.janela() : null;
      if (j && isFinite(j[0]) && isFinite(j[1]) && j[1] > j[0]) return j;
      if (!todos) {
        var de = isFinite(args.de) ? +args.de : Math.min.apply(null, base.map(function (n) { return n.inicio; }));
        var ate = isFinite(args.ate) ? +args.ate : Math.max.apply(null, base.map(function (n) { return n.fim == null ? Math.min(U.HOJE, n.inicio + 1) : n.fim; }));
        if (ate <= de) { de -= 10; ate += 10; }
        var folga = (ate - de) * 0.04;
        return [Math.round(de - folga), Math.min(U.HOJE, Math.round(ate + folga))];
      }
      return [eras.length ? eras[0].inicio : -200000, U.HOJE];
    }

    function desenha() {
      if (!W) return;
      try {
        var j = janela();
        var sc = escalaDe(j[0], j[1], args.escala || 'auto', U, esc);
        var curta = W < 560;
        var G = raias ? (curta ? 0 : 100) : Math.min(180, Math.round(W * (curta ? 0.42 : 0.3)));
        var X0 = G + (raias ? 10 : 12), X1 = W - 14, PW = Math.max(40, X1 - X0);
        var px = function (ano) { return X0 + sc.f(ano) * PW; };
        var visiveis = base.filter(function (n) { return estado(n) > 0; });
        var dentro = visiveis.filter(function (n) { var f = n.fim == null ? U.HOJE : n.fim; return f >= sc.a && n.inicio <= sc.b; });
        nosDesenhados = []; porDesenho = {};
        var s = U.s, partes = [];
        var TOPO = raias ? 22 : 6, LH = raias ? 20 : 30, BASEH = 26;
        var y = TOPO;
        var grupos = [];
        if (raias) {
          var maxK = Math.max(1, Math.min(12, args.linhas || 6));
          doms.forEach(function (d) {
            if (!A.domLigado(d) && typeof ctx.estado === 'function') return;
            var itens = dentro.filter(function (n) { return n.dominio === d; }).map(function (n) { return item(n, px, sc, X0, X1); });
            itens.sort(function (a, b) { return a.x - b.x || b.prio - a.prio; });
            // os mais importantes (abertos, nas unidades, com ligações) escolhem lugar primeiro
            var ordem = itens.slice().sort(function (a, b) { return b.prio - a.prio || a.x - b.x; });
            var linhasOc = [], sobra = [];
            ordem.forEach(function (it) {
              var k = -1, r;
              for (r = 0; r < linhasOc.length && k < 0; r++) {
                var livre = linhasOc[r].every(function (o) { return it.oc1 + 6 <= o[0] || it.oc0 >= o[1] + 6; });
                if (livre) k = r;
              }
              if (k < 0 && linhasOc.length < maxK) { linhasOc.push([]); k = linhasOc.length - 1; }
              if (k < 0) { it.semRotulo = true; sobra.push(it); return; }
              linhasOc[k].push([it.oc0, it.oc1]);
              it.linha = k;
            });
            var fins = linhasOc;
            // quem não coube com rótulo vai para uma faixa de marcas no pé da raia (o nome aparece ao passar o mouse)
            if (sobra.length) { sobra.forEach(function (it) { it.linha = fins.length; it.mais = true; }); fins.push(0); }
            var linhas = Math.max(1, fins.length);
            grupos.push({ dom: d, itens: itens, y: y, h: linhas * LH + 10 });
            y += linhas * LH + 10;
          });
        } else {
          var itens2 = dentro.slice().sort(function (a, b) { return a.inicio - b.inicio; }).map(function (n) { return item(n, px, sc, X0, X1, true); });
          itens2.forEach(function (it, k) { it.linha = k; });
          grupos.push({ dom: null, itens: itens2, y: y, h: Math.max(1, itens2.length) * LH });
          y += Math.max(1, itens2.length) * LH;
        }
        var H = y + BASEH;
        svg = s('svg', { class: 'll-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' });

        // eras ao fundo
        if (raias) {
          eras.forEach(function (e, i) {
            var xa = Math.max(X0, px(e.inicio)), xb = Math.min(X1, px(e.fim));
            if (xb - xa < 1) return;
            partes.push(s('rect', { class: 'll-era', 'data-era': e.id, x: xa, y: 0, width: xb - xa, height: y + 2 }));
            var nome = e.nome;
            if (largTexto(nome, 11) + 10 > xb - xa) nome = String(nome).split(' ')[0];
            if (largTexto(nome, 11) + 8 <= xb - xa) partes.push(s('text', { class: 'll-era-t', x: xa + 5, y: 14 }, nome));
            if (i > 0 && xa > X0 + 1) partes.push(s('line', { class: 'll-era-l', x1: xa, x2: xa, y1: 0, y2: y }));
          });
        }
        // eixo
        var marcas = marcasDe(sc, PW);
        partes.push(s('line', { class: 'll-eixo', x1: X0, x2: X1, y1: y + 4, y2: y + 4 }));
        marcas.forEach(function (m) {
          var x = px(m);
          partes.push(s('line', { class: 'll-grade', x1: x, x2: x, y1: TOPO - 4, y2: y + 4 }));
          partes.push(s('text', { class: 'll-marca', x: x, y: y + 19, 'text-anchor': 'middle' }, rotuloAno(m, U)));
        });
        // raias e nós
        var escolhido = sel();
        var antesRaias = partes.length;
        grupos.forEach(function (g, gi) {
          if (raias) {
            partes.push(s('rect', { class: 'll-raia' + (gi % 2 ? ' ll-raia-b' : ''), x: 0, y: g.y, width: W, height: g.h }));
            if (G) {
              var gg = s('g', { class: 'll-rot-raia', 'data-dominio': g.dom });
              gg.appendChild(s('path', { class: 'mk mk-ab', d: glifoD(U, g.dom), transform: 'translate(8 ' + (g.y + 9) + ') scale(0.75)', 'fill-rule': 'evenodd' }));
              gg.appendChild(s('text', { x: 24, y: g.y + 19, class: 'll-raia-t' }, CURTO[g.dom] || nomeDom[g.dom] || g.dom));
              gg.appendChild(s('text', { x: 24, y: g.y + 33, class: 'll-raia-n' }, g.itens.length + (g.itens.length === 1 ? ' nó' : ' nós')));
              partes.push(gg);
            } else {
              partes.push(s('text', { x: W - 8, y: g.y + 12, class: 'll-raia-t ll-raia-dir', 'text-anchor': 'end', 'data-dominio': g.dom }, CURTO[g.dom] || g.dom));
            }
          }
          var nMais = g.itens.filter(function (it) { return it.mais; }).length;
          if (raias && nMais) {
            var ym = g.y + 5 + Math.max.apply(null, g.itens.map(function (it) { return it.linha; })) * LH + LH / 2;
            partes.push(s('line', { class: 'll-mais', x1: X0, x2: X1, y1: ym, y2: ym }));
            if (G) partes.push(s('text', { class: 'll-mais-t', x: G - 4, y: ym + 4, 'text-anchor': 'end' }, '+' + nMais + ' sem nome'));
          }
          g.itens.forEach(function (it) {
            try {
              var n = it.n, cy = g.y + (raias ? 5 : 0) + it.linha * LH + LH / 2;
              var est = estado(n);
              var cls = 'll-no' + (n.estado === 'aberto' ? '' : ' esq') + (est === 1 ? ' apagado' : '') + (est === 3 ? ' destaque' : '') + (n.id === escolhido ? ' sel' : '');
              var gn = s('g', { class: cls, 'data-id': n.id, 'data-dominio': n.dominio });
              if (!raias) {
                gn.appendChild(s('text', { class: 'll-nome', x: G, y: cy + 4, 'text-anchor': 'end' }, n.curto || n.titulo));
              }
              if (it.x1 - it.x > 3 && !it.mais) gn.appendChild(s('line', { class: 'll-barra' + (it.longa ? ' longa' : ''), x1: it.x, x2: it.x1, y1: cy + (raias ? 6 : 0), y2: cy + (raias ? 6 : 0) }));
              gn.appendChild(s('circle', { class: 'll-alvo', cx: it.x, cy: cy, r: it.mais ? 6 : 10 }));
              if (n.id === escolhido) gn.appendChild(s('circle', { class: 'll-anel', cx: it.x, cy: cy, r: 9.5 }));
              gn.appendChild(s('path', { class: 'mk' + (n.estado === 'aberto' ? ' mk-ab' : ' mk-esq'), d: glifoD(U, n.dominio), transform: 'translate(' + (it.x - 6.5) + ' ' + (cy - 6.5) + ') scale(0.8125)', 'fill-rule': 'evenodd' }));
              if (raias && !it.semRotulo) {
                gn.appendChild(s('text', { class: 'll-rot', x: it.esq ? it.x - 10 : it.x + 10, y: cy + 4, 'text-anchor': it.esq ? 'end' : 'start' }, (it.cortado ? '‹ ' : '') + (n.curto || n.titulo)));
              }
              partes.push(gn);
              var reg = { n: n, x: it.x, y: cy, dom: n.dominio, g: gn, raia: grupos.indexOf(g) };
              nosDesenhados.push(reg); porDesenho[n.id] = reg;
            } catch (e) { /* um nó estragado não derruba a linha */ }
          });
          if (raias && !g.itens.length) partes.push(s('text', { class: 'll-vazio', x: X0 + 6, y: g.y + 19 }, 'nada neste recorte'));
        });
        // corte
        linhaCorte = null;
        if (corteAno != null && raias) {
          // a linha fica por baixo dos nós (tocar num nó perto dela escolhe o nó); a etiqueta, por cima, é a alça
          var cl = s('g', { class: 'll-corte' });
          cl.appendChild(s('line', { class: 'll-corte-l', x1: 0, x2: 0, y1: TOPO - 6, y2: y + 4 }));
          cl.appendChild(s('rect', { class: 'll-corte-alvo', x: -5, y: TOPO - 6, width: 10, height: y - TOPO + 10 }));
          partes.splice(antesRaias, 0, cl);
          var cg = s('g', { class: 'll-corte ll-corte-et' });
          cg.appendChild(s('rect', { class: 'll-corte-fundo', x: -34, y: TOPO - 20, width: 68, height: 17, rx: 8.5 }));
          cg.appendChild(s('text', { class: 'll-corte-t', x: 0, y: TOPO - 8, 'text-anchor': 'middle' }, ''));
          partes.push(cg);
          linhaCorte = { g: cg, l: cl, px: px, inv: function (x) { return sc.inv((x - X0) / PW); }, X0: X0, X1: X1, sc: sc };
        }
        partes.forEach(function (p) { svg.appendChild(p); });
        var velho = palco.querySelector('svg');
        if (velho) palco.replaceChild(svg, velho); else palco.insertBefore(svg, dica);
        // nome longo na coluna da esquerda (no celular ela é estreita): a letra diminui e, se ainda não couber, o nome
        // vai em duas linhas, em vez de sair cortado pela borda
        if (!raias) Array.prototype.forEach.call(svg.querySelectorAll('.ll-nome'), function (t) {
          try {
            if (t.getComputedTextLength() <= G - 2) return;
            t.classList.add('ll-nome-p');
            if (t.getComputedTextLength() <= G - 2) return;
            var pal = String(t.textContent).split(' ');
            if (pal.length < 2) return;
            var meio = Math.ceil(pal.length / 2), y0 = +t.getAttribute('y');
            U.limpa(t);
            t.appendChild(s('tspan', { x: G, y: y0 - 6 }, pal.slice(0, meio).join(' ')));
            t.appendChild(s('tspan', { x: G, y: y0 + 7 }, pal.slice(meio).join(' ')));
          } catch (e) { /* segue com o nome inteiro */ }
        });
        palco.setAttribute('aria-label', (raias ? 'Linha do tempo por domínio' : 'Linha do tempo') + ', de ' + U.ano(sc.a) + ' a ' + (sc.b >= U.HOJE ? 'hoje' : U.ano(sc.b)) + ': ' + nosDesenhados.length + (nosDesenhados.length === 1 ? ' nó' : ' nós') + '. Setas andam entre eles, Enter escolhe.');
        if (linhaCorte) poeCorte(corteAno, true);
        if (cursor && porDesenho[cursor]) mostraCursor(); else cursor = null;
        if (realceId) realca(realceId);
      } catch (e) { if (window.console) console.warn('linha-local:', e && e.message); }
    }

    function item(n, px, sc, X0, X1, semRot) {
      var f = n.fim == null ? U.HOJE : n.fim;
      var xi = px(n.inicio), xf = px(Math.max(n.inicio, f));
      var cortado = xi < X0;
      var x = Math.max(X0, Math.min(X1, xi)), x1 = Math.max(x, Math.min(X1, xf));
      var texto = (cortado ? '‹ ' : '') + (n.curto || n.titulo);
      var lw = semRot ? 0 : largTexto(texto, 12);
      var esq = !semRot && x + 10 + lw > X1 && x - 10 - lw > X0;
      var longa = x1 - x > (X1 - X0) * 0.4;
      var oc0 = esq ? x - 12 - lw : x - 8, oc1 = esq ? x + 8 : x + 12 + lw;
      if (!longa && !esq) oc1 = Math.max(oc1, x1 + 4);
      var prio = (n.id === sel() ? 50 : 0) + (n.estado === 'aberto' ? 4 : 0) + Math.min(3, (n.unidades || []).length) + Math.min(3, n.n_conexoes || 0);
      return { n: n, x: x, x1: x1, oc0: oc0, oc1: oc1, esq: esq, cortado: cortado, longa: longa, prio: prio };
    }

    // ---------- corte "ao mesmo tempo" ----------
    function poeCorte(ano, quieto) {
      if (!linhaCorte) return;
      corteAno = ano;
      var x = Math.max(linhaCorte.X0, Math.min(linhaCorte.X1, linhaCorte.px(ano)));
      linhaCorte.g.setAttribute('transform', 'translate(' + x + ' 0)');
      linhaCorte.l.setAttribute('transform', 'translate(' + x + ' 0)');
      var t = linhaCorte.g.querySelector('.ll-corte-t');
      if (t) t.textContent = rotuloAno(ano, U);
      var fundo = linhaCorte.g.querySelector('.ll-corte-fundo');
      var lw = largTexto(rotuloAno(ano, U), 11) + 16;
      if (fundo) { fundo.setAttribute('x', -lw / 2); fundo.setAttribute('width', lw); }
      // o rótulo de era que fica debaixo da etiqueta do corte some (senão aparece cortado pela metade)
      try {
        var svgR = linhaCorte.g.ownerSVGElement, meia = lw / 2 + 4;
        if (svgR) Array.prototype.forEach.call(svgR.querySelectorAll('.ll-era-t'), function (et) { var a = +et.getAttribute('x'), b = a + largTexto(et.textContent, 11); et.classList.toggle('sob-corte', b > x - meia && a < x + meia); });
      } catch (e) { /* só o rótulo */ }
      nosDesenhados.forEach(function (r) {
        var f = r.n.fim == null ? U.HOJE : r.n.fim;
        r.g.classList.toggle('vivo', r.n.inicio <= ano && f >= ano);
      });
      if (!quieto && typeof ctx.aoCorte === 'function') ctx.aoCorte(ano);
    }
    var arrCorte = null;
    palco.addEventListener('pointerdown', function (ev) {
      if (!linhaCorte || !ev.target.closest || !ev.target.closest('.ll-corte')) return;
      arrCorte = ev.pointerId;
      try { palco.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ }
      ev.preventDefault();
    });
    palco.addEventListener('pointermove', function (ev) {
      if (arrCorte !== ev.pointerId || !linhaCorte) {
        if (arrCorte == null) passa(ev);
        return;
      }
      var r = svg.getBoundingClientRect();
      var x = (ev.clientX - r.left) * (W / r.width);
      poeCorte(bonito(linhaCorte.inv(Math.max(linhaCorte.X0, Math.min(linhaCorte.X1, x)))));
    });
    function solta(ev) { if (arrCorte === ev.pointerId) { arrCorte = null; U.anuncia('Ao mesmo tempo: ' + rotuloAno(corteAno, U)); } }
    palco.addEventListener('pointerup', solta);
    palco.addEventListener('pointercancel', solta);
    function bonito(ano) {
      var d = U.anosAtras(ano), p = d >= 20000 ? 1000 : d >= 5000 ? 100 : d >= 1500 ? 10 : d >= 300 ? 5 : 1;
      var r = Math.round(ano / p) * p;
      return r === 0 ? 1 : r;
    }

    // ---------- passar o mouse, tocar ----------
    var ultimoPasso = null;
    function passa(ev) {
      var g = ev.target && ev.target.closest ? ev.target.closest('.ll-no') : null;
      var id = g ? g.getAttribute('data-id') : null;
      if (id === ultimoPasso) { if (id) posDica(ev); return; }
      ultimoPasso = id;
      if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(id);
      if (id && porDesenho[id]) { mostraDica(porDesenho[id]); posDica(ev); } else dica.hidden = true;
    }
    palco.addEventListener('pointerleave', function () { ultimoPasso = null; dica.hidden = true; if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(null); });
    palco.addEventListener('click', function (ev) {
      var g = ev.target && ev.target.closest ? ev.target.closest('.ll-no') : null;
      if (!g) return;
      var id = g.getAttribute('data-id');
      cursor = id;
      aoEscolher(id);
    });
    function mostraDica(r) {
      var n = r.n;
      U.limpa(dica);
      dica.appendChild(U.h('strong', { text: n.titulo }));
      dica.appendChild(U.h('span', { text: (nomeDom[n.dominio] || '') + ' · ' + (n.quando_txt || U.ano(n.inicio)) }));
      if (n.estado !== 'aberto') dica.appendChild(U.h('span', { class: 'll-dica-esq', text: 'ainda por abrir' }));
      dica.hidden = false;
    }
    function posDica(ev) {
      var r = palco.getBoundingClientRect();
      var x = ev.clientX - r.left + palco.scrollLeft, yy = ev.clientY - r.top + palco.scrollTop;
      dica.style.setProperty('left', Math.min(Math.max(4, x + 14), palco.scrollWidth - 220) + 'px');
      dica.style.setProperty('top', (yy + 16) + 'px');
    }
    function posDicaNo(r) {
      dica.style.setProperty('left', Math.min(Math.max(4, r.x + 14), W - 220) + 'px');
      dica.style.setProperty('top', (r.y + 14) + 'px');
    }

    // ---------- teclado ----------
    function mostraCursor() {
      nosDesenhados.forEach(function (r) { r.g.classList.toggle('cursor', r.n.id === cursor); });
      var r = porDesenho[cursor];
      if (r) { mostraDica(r); posDicaNo(r); }
    }
    palco.addEventListener('keydown', function (ev) {
      var k = ev.key;
      if (k === 'Escape') { if (cursor || sel()) { ev.preventDefault(); cursor = null; dica.hidden = true; mostraCursor(); if (typeof ctx.aoEscolher === 'function') ctx.aoEscolher(null); } return; }
      if (k === 'Enter' || k === ' ') { if (cursor) { ev.preventDefault(); aoEscolher(cursor); } return; }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].indexOf(k) < 0) return;
      if (!nosDesenhados.length) return;
      ev.preventDefault();
      var atual = porDesenho[cursor] || porDesenho[sel()];
      var prox = null;
      if (!atual) prox = nosDesenhados.slice().sort(function (a, b) { return a.x - b.x; })[0];
      else if (k === 'Home' || k === 'End') {
        var mesma = nosDesenhados.filter(function (r) { return r.raia === atual.raia; }).sort(function (a, b) { return a.x - b.x; });
        prox = k === 'Home' ? mesma[0] : mesma[mesma.length - 1];
      } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
        var lado = nosDesenhados.filter(function (r) { return r.raia === atual.raia && r !== atual; }).sort(function (a, b) { return a.x - b.x || a.y - b.y; });
        var ordem = nosDesenhados.filter(function (r) { return r.raia === atual.raia; }).sort(function (a, b) { return a.x - b.x || a.y - b.y; });
        var i = ordem.indexOf(atual);
        prox = k === 'ArrowLeft' ? ordem[i - 1] : ordem[i + 1];
        if (!prox && lado.length) prox = null;
      } else {
        var alvoRaia = atual.raia + (k === 'ArrowDown' ? 1 : -1);
        var cand = nosDesenhados.filter(function (r) { return raias ? r.raia === alvoRaia : (k === 'ArrowDown' ? r.y > atual.y : r.y < atual.y); });
        if (!raias) cand.sort(function (a, b) { return Math.abs(a.y - atual.y) - Math.abs(b.y - atual.y); }), cand = cand.slice(0, 1);
        prox = cand.sort(function (a, b) { return Math.abs(a.x - atual.x) - Math.abs(b.x - atual.x); })[0];
      }
      if (!prox) return;
      cursor = prox.n.id;
      mostraCursor();
      var n = prox.n;
      U.anuncia(n.titulo + ', ' + (nomeDom[n.dominio] || '') + ', ' + (n.quando_txt || U.ano(n.inicio)) + (n.estado !== 'aberto' ? ', ainda por abrir' : ''));
      if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(n.id);
      try { prox.g.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* segue */ }
    });
    palco.addEventListener('blur', function () { dica.hidden = true; nosDesenhados.forEach(function (r) { r.g.classList.remove('cursor'); }); });

    function realca(id) {
      realceId = id;
      nosDesenhados.forEach(function (r) { r.g.classList.toggle('realce', !!id && r.n.id === id); });
    }

    var medidor = U.aoMedir(caixa, function (w) { W = w; desenha(); });
    return {
      redesenha: desenha,
      realca: realca,
      corte: function (ano) { if (isFinite(ano)) { corteAno = +ano; if (linhaCorte) poeCorte(corteAno, true); else desenha(); } },
      vivos: function (ano) {
        return base.filter(function (n) { var f = n.fim == null ? U.HOJE : n.fim; return estado(n) > 0 && n.inicio <= ano && f >= ano; });
      },
      parar: function () { medidor.parar(); }
    };
  }
})();
