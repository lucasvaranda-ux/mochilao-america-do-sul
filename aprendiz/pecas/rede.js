// Peça "rede": a constelação (os nós ligados pelas conexões). Serve a uma unidade (um pedaço da teia) e ao Atlas (a teia toda).
// args (bloco de unidade): { "no": id do nó, "passos": 1 } (o nó e os vizinhos até 1 ou 2 ligações de distância)
// args opcionais (Atlas e Brincar): { "todos": true (a teia inteira, com zoom), "caminho": [ids de nó] (um caminho em
//   destaque, na ordem), "ate": n (mostra o caminho só até o passo n), "fio": id de fio pronto, "zoom": true, "gemeo": false }
// dados: { atlas, conexoes? (sem elas, carrega APRENDIZ.dados('conexoes')) } e, opcionais: estado(nó) -> 0 oculto,
//   1 apagado, 2 normal, 3 destaque; sel() -> id escolhido (puxa o fio dele); janela() -> [a, b] ou null;
//   aoEscolher(id ou null), aoRealcar(id ou null), altura() -> px (altura do quadro; sem ela, cresce com a largura).
// Posição: x = tempo (a escala logarítmica de "anos atrás" do robô; numa janela curta, linear), y = raia do domínio
// (o y que o robô calculou, com sub-raias). Traço por tipo de conexão: cheia, cheia com seta dupla, pontilhada,
// tracejada, tracejada fina. Nó cheio = aberto (com texto e fonte); vazado = ainda por abrir.
// Teclado: setas andam para o nó mais perto naquela direção, Enter escolhe, + e - aproximam, 0 enquadra, Esc solta.
// Devolve { redesenha(), realca(id), enquadra(ids), caminho(ids, ate), parar() } para quem chama a peça direto.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ;
  var CURTO = { fe: 'Fé', filosofia: 'Filosofia', arte: 'Arte', historia: 'História', letras: 'Letras', terra: 'Terra', lente: 'Lentes' };
  var serie = 0;

  APRENDIZ.peca('rede', function (el, dados, U, args) {
    dados = dados || {};
    args = args || {};
    if (!dados.atlas || !Array.isArray(dados.atlas.nos)) return;
    var pc = dados.conexoes ? Promise.resolve(dados.conexoes) : A.dados('conexoes').catch(function () { return { conexoes: [], fios: [] }; });
    return pc.then(function (cx) { return monta(el, dados, U, args, cx || {}); });
  });

  function exemploLigado() { try { return /[?&]exemplo=1\b/.test(window.location.search); } catch (e) { return false; } }
  var GD = {};
  function glifoD(U, dom) {
    if (GD[dom] == null) { var p = U.glifo(dom).querySelector('path'); GD[dom] = p ? p.getAttribute('d') : ''; }
    return GD[dom];
  }
  function escalaDe(a, b, U, esc) {
    if (!(b > a)) b = a + 1;
    var ra = U.anosAtras(a), rb = Math.max(1, U.anosAtras(b));
    if (ra / rb > 12) {
      var xa = U.xTempo(a, esc), xb = U.xTempo(b, esc);
      if (xb - xa > 1e-6) return function (y) { return (U.xTempo(y, esc) - xa) / (xb - xa); };
    }
    return function (y) { return (y - a) / (b - a); };
  }
  function largTexto(t, tam) { return String(t).length * tam * 0.56; }

  function monta(el, ctx, U, args, cx) {
    var atlas = ctx.atlas, esc = atlas.escala || U.ESCALA, mostraEx = exemploLigado();
    var exemplos = {};
    (atlas.unidades || []).forEach(function (u) { if (u && u.exemplo) exemplos[u.id] = true; });
    var porId = {}, nomeDom = {}, ordemDom = {};
    atlas.nos.forEach(function (n) { if (n && n.id) porId[n.id] = n; });
    (atlas.dominios || []).forEach(function (d, i) { nomeDom[d.id] = d.nome; ordemDom[d.id] = i; });
    var L = Math.max(1, (atlas.dominios || []).length);
    var tipos = cx.tipos || atlas.tipos_conexao || {};
    var conexoes = (Array.isArray(cx.conexoes) ? cx.conexoes : []).filter(function (c) {
      return c && porId[c.de] && porId[c.para] && (mostraEx || !exemplos[c.grupo]);
    });
    var fios = (Array.isArray(cx.fios) ? cx.fios : []).filter(function (f) { return f && Array.isArray(f.passos) && (mostraEx || !exemplos[f.grupo]); });
    var adj = {};
    conexoes.forEach(function (c) { (adj[c.de] = adj[c.de] || []).push(c); (adj[c.para] = adj[c.para] || []).push(c); });
    function ligacao(a, b) {
      var l = adj[a] || [];
      for (var i = 0; i < l.length; i++) if ((l[i].de === a && l[i].para === b) || (l[i].de === b && l[i].para === a)) return l[i];
      return null;
    }
    var todos = !!args.todos;
    var estado = typeof ctx.estado === 'function' ? ctx.estado : function () { return 2; };
    var sel = typeof ctx.sel === 'function' ? ctx.sel : function () { return args.no || null; };
    var aoEscolher = typeof ctx.aoEscolher === 'function' ? ctx.aoEscolher : function (id) {
      if (!id) return;
      A.focar({ no: id }, 'fios');
      A.ir(A.montaRota({ modo: 'atlas', q: { v: 'fios' } }, A.foco));
    };
    var caminho = Array.isArray(args.caminho) ? args.caminho.filter(function (id) { return porId[id]; }) : null;
    var ate = isFinite(args.ate) ? +args.ate : null;
    var fio = null;
    if (args.fio) fios.forEach(function (f) { if (f.id === args.fio) fio = f; });

    // o conjunto de nós desta peça
    function conjunto() {
      if (todos) return atlas.nos;
      if (caminho) {
        // o caminho até o passo "ate" e, desde o começo, o destino
        var vis = caminho.slice(0, ate == null ? caminho.length : ate + 1);
        if (caminho.length && vis.indexOf(caminho[caminho.length - 1]) < 0) vis.push(caminho[caminho.length - 1]);
        return vis.map(function (id) { return porId[id]; });
      }
      if (fio) return fio.passos.map(function (p) { return porId[p.no]; }).filter(Boolean);
      var raiz = porId[args.no];
      if (!raiz) return [];
      var passos = Math.max(1, Math.min(2, +args.passos || 1)), vistos = {}, fila = [raiz.id], prox;
      vistos[raiz.id] = 0;
      for (var p = 0; p < passos; p++) {
        prox = [];
        fila.forEach(function (id) { (adj[id] || []).forEach(function (c) { var o = c.de === id ? c.para : c.de; if (!(o in vistos)) { vistos[o] = p + 1; prox.push(o); } }); });
        fila = prox;
      }
      var ids = Object.keys(vistos);
      return ids.length > 1 ? ids.map(function (id) { return porId[id]; }) : [];
    }
    var nos0 = conjunto();
    if (!todos && nos0.length < 2) return;
    serie += 1;
    var uid = 'rd' + serie;

    U.limpa(el);
    var caixa = U.h('div', { class: 'rd' + (todos ? ' rd-todos' : '') });
    var palco = U.h('div', { class: 'rd-palco', tabindex: '0', role: 'group' });
    var dica = U.h('div', { class: 'rd-dica', hidden: true, 'aria-hidden': 'true' });
    var zoomOk = todos || !!args.zoom;
    var ctrl = null;
    if (zoomOk) {
      ctrl = U.h('div', { class: 'rd-ctrl', role: 'group', 'aria-label': 'Aproximar' },
        U.h('button', { type: 'button', class: 'rd-bt', 'aria-label': 'Aproximar', title: 'Aproximar (+)', onclick: function () { zoomEm(1.6); } }, '+'),
        U.h('button', { type: 'button', class: 'rd-bt', 'aria-label': 'Afastar', title: 'Afastar (-)', onclick: function () { zoomEm(1 / 1.6); } }, '−'),
        U.h('button', { type: 'button', class: 'rd-bt rd-bt-t', title: 'Ver a teia inteira (0)', onclick: function () { vista = { x: 0, y: 0, z: 1 }; desenha(); } }, 'Tudo'));
    }
    palco.appendChild(dica);
    caixa.appendChild(palco);
    if (ctrl) caixa.appendChild(ctrl);
    el.appendChild(caixa);
    var gemeo = null;
    if (args.gemeo !== false) { gemeo = U.h('details', { class: 'pc-tabela rd-gemeo' }, U.h('summary', { text: todos ? 'Ver as ligações em texto' : 'Ver as ligações' })); el.appendChild(gemeo); }

    var W = 0, H = 0, vista = { x: 0, y: 0, z: 1 }, desenhados = [], porDesenho = {}, cursor = null, realceId = null, selAntes = null;
    var PADL = 26, PADR = 26, PADT = 24, PADB = 16;

    // coordenadas de base (0 a 1) de cada nó
    function bases(nos) {
      var j = typeof ctx.janela === 'function' ? ctx.janela() : null;
      var a, b, f, out = {};
      if (todos) {
        if (j) { a = j[0]; b = j[1]; } else { a = (atlas.eras && atlas.eras[0]) ? atlas.eras[0].inicio : -200000; b = U.HOJE; }
        f = escalaDe(a, b, U, esc);
        nos.forEach(function (n) { if (n && Array.isArray(n.xy)) out[n.id] = [f(n.inicio), n.xy[1]]; });
        return out;
      }
      a = Math.min.apply(null, nos.map(function (n) { return n.inicio; }));
      b = Math.max.apply(null, nos.map(function (n) { return n.inicio; }));
      if (b - a < 2) { a -= 5; b += 5; }
      f = escalaDe(a, b, U, esc);
      var presentes = [];
      nos.forEach(function (n) { var i = ordemDom[n.dominio]; if (presentes.indexOf(i) < 0) presentes.push(i); });
      presentes.sort(function (x, y) { return x - y; });
      nos.forEach(function (n) {
        var i = ordemDom[n.dominio], c = (i + 0.5) / L, o = (Array.isArray(n.xy) ? n.xy[1] : c) - c;
        out[n.id] = [f(n.inicio), (presentes.indexOf(i) + 0.5 + o * L * 0.7) / presentes.length];
      });
      return out;
    }
    function tela(b) { return [PADL + (b[0] - vista.x) * vista.z * (W - PADL - PADR), PADT + (b[1] - vista.y) * vista.z * (H - PADT - PADB)]; }
    function deTela(x, y) { return [vista.x + (x - PADL) / (vista.z * (W - PADL - PADR)), vista.y + (y - PADT) / (vista.z * (H - PADT - PADB))]; }

    function curva(p, q) {
      var dx = q[0] - p[0], dy = q[1] - p[1];
      if (Math.abs(dx) < 24) {
        var lado = 26 + Math.abs(dy) * 0.2;
        return 'M' + p[0] + ' ' + p[1] + ' C' + (p[0] + lado) + ' ' + (p[1] + dy * 0.2) + ' ' + (q[0] + lado) + ' ' + (q[1] - dy * 0.2) + ' ' + q[0] + ' ' + q[1];
      }
      var mx = p[0] + dx / 2;
      return 'M' + p[0] + ' ' + p[1] + ' C' + mx + ' ' + p[1] + ' ' + mx + ' ' + q[1] + ' ' + q[0] + ' ' + q[1];
    }

    function desenha() {
      if (!W) return;
      try {
        var s = U.s;
        if (todos) PADL = W > 520 ? 98 : 40;
        H = typeof ctx.altura === 'function' ? Math.max(200, ctx.altura()) : Math.round(Math.max(220, Math.min(todos ? 640 : 460, W * (todos ? 0.62 : 0.5))));
        var nos = conjunto().filter(function (n) { return n && estado(n) > 0; });
        var bs = bases(nos);
        var j = todos && typeof ctx.janela === 'function' ? ctx.janela() : null;
        if (j) nos = nos.filter(function (n) { return n.inicio >= j[0] && n.inicio <= j[1]; });
        var escolhido = sel();
        var naCaminho = {}, ordemCaminho = {};
        var trilha = caminho ? caminho.slice(0, ate == null ? caminho.length : ate + 1) : (fio ? fio.passos.map(function (p) { return p.no; }) : null);
        if (trilha) trilha.forEach(function (id, i) { naCaminho[id] = true; if (!(id in ordemCaminho)) ordemCaminho[id] = i; });
        var vizinhos = {};
        if (escolhido) (adj[escolhido] || []).forEach(function (c) { vizinhos[c.de === escolhido ? c.para : c.de] = c; });
        var foco = !!(escolhido && porId[escolhido]) || !!trilha;

        var svg = s('svg', { class: 'rd-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' });
        var defs = s('defs');
        ['', '-on'].forEach(function (suf) {
          var m = s('marker', { id: uid + 'a' + suf, viewBox: '0 0 10 10', refX: '9', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' });
          m.appendChild(s('path', { d: 'M0 1 L10 5 L0 9 z', class: 'rd-seta' + suf }));
          defs.appendChild(m);
        });
        svg.appendChild(defs);
        var clip = s('clipPath', { id: uid + 'c' }, s('rect', { x: 0, y: 0, width: W, height: H }));
        defs.appendChild(clip);

        // raias e eras ao fundo
        var fundo = s('g', { class: 'rd-fundo' });
        var presentes = {};
        nos.forEach(function (n) { presentes[n.dominio] = true; });
        if (todos) {
          (atlas.dominios || []).forEach(function (d, i) {
            var y0 = tela([0, i / L])[1], y1 = tela([0, (i + 1) / L])[1];
            if (y1 < 0 || y0 > H) return;
            fundo.appendChild(s('rect', { class: 'rd-raia' + (i % 2 ? ' rd-raia-b' : ''), x: 0, y: y0, width: W, height: y1 - y0 }));
          });
          var ja = typeof ctx.janela === 'function' ? ctx.janela() : null;
          var ea = ja ? ja[0] : ((atlas.eras && atlas.eras[0]) ? atlas.eras[0].inicio : -200000), eb = ja ? ja[1] : U.HOJE;
          var fe = escalaDe(ea, eb, U, esc);
          (atlas.eras || []).forEach(function (e, i) {
            if (e.fim <= ea || e.inicio >= eb) return;
            var x0 = tela([fe(Math.max(ea, e.inicio)), 0])[0], x1 = tela([fe(Math.min(eb, e.fim)), 0])[0];
            if (x1 < 0 || x0 > W) return;
            if (i > 0 && e.inicio > ea) fundo.appendChild(s('line', { class: 'rd-era-l', x1: x0, x2: x0, y1: 0, y2: H }));
            var vx0 = Math.max(4, x0 + 4), larg = Math.min(x1, zoomOk ? W - 60 : W) - vx0 - 4;
            var nome = e.nome;
            if (largTexto(nome, 11) > larg) nome = String(nome).split(' ')[0];
            if (largTexto(nome, 11) <= larg) fundo.appendChild(s('text', { class: 'rd-era-t', x: vx0, y: 14 }, nome));
          });
        }
        svg.appendChild(fundo);

        // posições na tela
        desenhados = []; porDesenho = {};
        nos.forEach(function (n) {
          var b = bs[n.id]; if (!b) return;
          var p = tela(b);
          if (p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 40) { porDesenho[n.id] = { n: n, x: p[0], y: p[1], fora: true }; return; }
          var r = { n: n, x: p[0], y: p[1] };
          desenhados.push(r); porDesenho[n.id] = r;
        });
        if (!todos) {
          // afasta quem caiu em cima de outro
          desenhados.sort(function (a, b) { return a.x - b.x; });
          for (var i = 0; i < desenhados.length; i++) for (var k = 0; k < i; k++) {
            var a1 = desenhados[i], b1 = desenhados[k];
            if (Math.abs(a1.x - b1.x) < 16 && Math.abs(a1.y - b1.y) < 16) a1.y = Math.min(H - PADB, b1.y + 18);
          }
        }

        // linhas
        var linhas = s('g', { class: 'rd-linhas', 'clip-path': 'url(#' + uid + 'c)' });
        var lista = [];
        conexoes.forEach(function (c) {
          var p = porDesenho[c.de], q = porDesenho[c.para];
          if (!p || !q) return;
          if (p.fora && q.fora) return;
          var on = foco && ((escolhido && (c.de === escolhido || c.para === escolhido)) || (trilha && naCaminho[c.de] && naCaminho[c.para] && Math.abs(ordemCaminho[c.de] - ordemCaminho[c.para]) === 1));
          lista.push({ c: c, p: p, q: q, on: on });
        });
        if (trilha) {
          for (var t = 1; t < trilha.length; t++) {
            if (ligacao(trilha[t - 1], trilha[t])) continue;
            var p2 = porDesenho[trilha[t - 1]], q2 = porDesenho[trilha[t]];
            if (p2 && q2) lista.push({ c: null, p: p2, q: q2, on: true, ponte: true });
          }
        }
        lista.sort(function (a, b) { return (a.on ? 1 : 0) - (b.on ? 1 : 0); });
        lista.forEach(function (l) {
          try {
            var tipo = l.c ? (tipos[l.c.tipo] || {}) : {};
            var traco = l.ponte ? 'ponte' : (tipo.traco || 'cheia');
            var cls = 'rd-l t-' + traco + (l.c && l.c.base === 'leitura' ? ' leit' : '') + (l.on ? ' on' : (foco ? ' off' : ''));
            var path = s('path', { class: cls, d: curva([l.p.x, l.p.y], [l.q.x, l.q.y]), 'data-c': l.c ? l.c.id : '' });
            if (l.c && (l.c.dirigida || traco === 'cheia-dupla')) path.setAttribute('marker-end', 'url(#' + uid + 'a' + (l.on ? '-on' : '') + ')');
            if (l.c && traco === 'cheia-dupla') path.setAttribute('marker-start', 'url(#' + uid + 'a' + (l.on ? '-on' : '') + ')');
            linhas.appendChild(path);
            if (l.on && !U.reduz && selAntes !== (escolhido || '') + (trilha ? trilha.join() : '') && path.animate && path.getTotalLength) {
              var len = path.getTotalLength();
              if (traco === 'cheia' || traco === 'cheia-dupla') {
                path.style.setProperty('stroke-dasharray', len + ' ' + len);
                var an = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 700, easing: 'ease-out' });
                an.onfinish = function () { path.style.removeProperty('stroke-dasharray'); };
              } else path.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
            }
          } catch (e) { /* uma linha estragada não derruba a teia */ }
        });
        svg.appendChild(linhas);
        selAntes = (escolhido || '') + (trilha ? trilha.join() : '');

        // nós: o tamanho acompanha o espaço entre as sub-raias (aproximar aumenta)
        var base = todos ? Math.max(6, Math.min(12, (H - PADT - PADB) * vista.z / ((atlas.dominios || []).length * 8) * 1.25)) : 12;
        var gn = s('g', { class: 'rd-nos' });
        desenhados.forEach(function (r) {
          try {
            var n = r.n, est = estado(n);
            var destino = !!(caminho && caminho.length && n.id === caminho[caminho.length - 1]);
            var ligado = !foco || n.id === escolhido || vizinhos[n.id] || naCaminho[n.id] || destino;
            var cls = 'rd-no' + (n.estado === 'aberto' ? '' : ' esq') + (est === 1 ? ' apagado' : '') + (est === 3 ? ' destaque' : '') + (n.id === escolhido ? ' sel' : '') + (foco && !ligado ? ' off' : '') + (foco && ligado ? ' on' : '');
            var g = s('g', { class: cls, 'data-id': n.id, 'data-dominio': n.dominio });
            g.appendChild(s('circle', { class: 'rd-alvo', cx: r.x, cy: r.y, r: 12 }));
            if (n.id === escolhido || (destino && !naCaminho[n.id])) g.appendChild(s('circle', { class: 'rd-anel' + (destino && !naCaminho[n.id] ? ' rd-destino' : ''), cx: r.x, cy: r.y, r: 11 }));
            var tam = foco && ligado ? 15 : base;
            g.appendChild(s('path', { class: 'mk' + (n.estado === 'aberto' ? ' mk-ab' : ' mk-esq'), d: glifoD(U, n.dominio), transform: 'translate(' + (r.x - tam / 2) + ' ' + (r.y - tam / 2) + ') scale(' + (tam / 16) + ')', 'fill-rule': 'evenodd' }));
            if (trilha && n.id in ordemCaminho) {
              g.appendChild(s('circle', { class: 'rd-num-f', cx: r.x + 9, cy: r.y - 9, r: 7.5 }));
              g.appendChild(s('text', { class: 'rd-num', x: r.x + 9, y: r.y - 5.5, 'text-anchor': 'middle' }, String(ordemCaminho[n.id] + 1)));
            }
            r.g = g;
            gn.appendChild(g);
          } catch (e) { /* segue */ }
        });
        svg.appendChild(gn);

        // rótulos sem se encostar
        var rot = s('g', { class: 'rd-rotulos' });
        // com um fio puxado, os nós apagados não tiram o lugar dos rótulos acesos
        var caixas = desenhados.filter(function (r) { return !(r.g && r.g.classList.contains('off')); }).map(function (r) { return [r.x - base / 2 - 1, r.y - base / 2 - 1, r.x + base / 2 + 1, r.y + base / 2 + 1]; });
        if (zoomOk) caixas.push([W - 54, 0, W, 136]);
        if (todos) (atlas.dominios || []).forEach(function (d, i) {
          var yc = tela([0, (i + 0.5) / L])[1];
          caixas.push([0, yc - 11, largTexto(CURTO[d.id] || d.nome, 11.5) + 34, yc + 11]);
        });
        Array.prototype.forEach.call(fundo.querySelectorAll('.rd-era-t'), function (t) { var x = +t.getAttribute('x'); caixas.push([x - 2, 2, x + largTexto(t.textContent, 11) + 4, 18]); });
        function livre(bx) {
          if (bx[0] < 2 || bx[2] > W - 2 || bx[1] < 2 || bx[3] > H - 2) return false;
          for (var i = 0; i < caixas.length; i++) { var c = caixas[i]; if (bx[0] < c[2] && bx[2] > c[0] && bx[1] < c[3] && bx[3] > c[1]) return false; }
          return true;
        }
        var ordem = desenhados.slice().sort(function (a, b) { return prio(b) - prio(a); });
        function prio(r) {
          var n = r.n;
          return (n.id === escolhido ? 100 : 0) + (naCaminho[n.id] || (caminho && n.id === caminho[caminho.length - 1]) ? 60 : 0) + (vizinhos[n.id] ? 50 : 0) + (estado(n) === 3 ? 20 : 0) + (n.estado === 'aberto' ? 8 : 0) + Math.min(6, (n.unidades || []).length * 2) + Math.min(6, n.n_conexoes || 0) - (foco && !(n.id === escolhido || vizinhos[n.id] || naCaminho[n.id]) ? 40 : 0);
        }
        ordem.forEach(function (r) {
          if (foco && r.g && r.g.classList.contains('off')) return;
          var n = r.n, txt = n.curto || n.titulo, tam = (n.id === escolhido || naCaminho[n.id] || vizinhos[n.id] || (caminho && n.id === caminho[caminho.length - 1])) ? 13 : 11.5;
          var lw = largTexto(txt, tam), lh = tam + 2;
          var opcoes = [[r.x + 10, r.y - lh / 2, 'start'], [r.x - 10 - lw, r.y - lh / 2, 'end'], [r.x - lw / 2, r.y - 10 - lh, 'middle'], [r.x - lw / 2, r.y + 10, 'middle']];
          for (var i = 0; i < opcoes.length; i++) {
            var o = opcoes[i], bx = [o[0] - 2, o[1], o[0] + lw + 2, o[1] + lh];
            if (!livre(bx)) continue;
            caixas.push(bx);
            var tx = o[2] === 'start' ? o[0] : o[2] === 'end' ? o[0] + lw : o[0] + lw / 2;
            var cls = 'rd-rot' + (r.g && r.g.classList.contains('off') ? ' off' : '') + (n.estado === 'aberto' ? '' : ' esq') + (tam > 12 ? ' forte' : '');
            rot.appendChild(s('text', { class: cls, x: tx, y: o[1] + tam - 1, 'text-anchor': o[2], 'font-size': tam, 'data-id': n.id }, txt));
            break;
          }
        });
        svg.appendChild(rot);

        // nomes das raias por cima, na margem esquerda
        if (todos) {
          var nomes = s('g', { class: 'rd-nomes' });
          (atlas.dominios || []).forEach(function (d, i) {
            var yc = tela([0, (i + 0.5) / L])[1];
            if (yc < 8 || yc > H - 4) return;
            var gg = s('g', { 'data-dominio': d.id, class: 'rd-nome' });
            var txt = CURTO[d.id] || d.nome, lw = largTexto(txt, 11.5) + 26;
            gg.appendChild(s('rect', { class: 'rd-nome-f', x: 4, y: yc - 10, width: lw, height: 20, rx: 10 }));
            gg.appendChild(s('path', { class: 'mk mk-ab', d: glifoD(U, d.id), transform: 'translate(9 ' + (yc - 6) + ') scale(0.75)', 'fill-rule': 'evenodd' }));
            gg.appendChild(s('text', { class: 'rd-nome-t', x: 24, y: yc + 4 }, txt));
            nomes.appendChild(gg);
          });
          svg.appendChild(nomes);
        }

        var velho = palco.querySelector('svg');
        if (velho) palco.replaceChild(svg, velho); else palco.insertBefore(svg, dica);
        palco.setAttribute('aria-label', (todos ? 'Teia de conexões' : 'Pedaço da teia de conexões') + ': ' + desenhados.length + (desenhados.length === 1 ? ' nó' : ' nós') + ' e ' + lista.filter(function (l) { return !l.ponte; }).length + ' ligações à vista. Setas andam entre os nós, Enter escolhe' + (zoomOk ? ', mais e menos aproximam' : '') + '.');
        if (cursor && porDesenho[cursor] && !porDesenho[cursor].fora) marcaCursor(); else cursor = null;
        if (realceId) realca(realceId);
        pintaGemeo(lista);
      } catch (e) { if (window.console) console.warn('rede:', e && e.message); }
    }

    function pintaGemeo(lista) {
      if (!gemeo) return;
      try {
        var ul = gemeo.querySelector('ul') || gemeo.appendChild(U.h('ul', { class: 'rd-gemeo-l' }));
        U.limpa(ul);
        var vistos = {};
        var itens = lista.filter(function (l) { return l.c && !vistos[l.c.id] && (vistos[l.c.id] = true); });
        if (!itens.length) { ul.appendChild(U.h('li', { class: 'fraco', text: 'Nenhuma ligação à vista neste recorte.' })); return; }
        itens.slice(0, 200).forEach(function (l) {
          var c = l.c, tipo = tipos[c.tipo] || {};
          ul.appendChild(U.h('li', null,
            U.h('strong', { text: porId[c.de].titulo }), ' ' + (c.dirigida ? '→' : '↔') + ' ', U.h('strong', { text: porId[c.para].titulo }),
            ': ' + (tipo.nome || c.tipo) + (c.base === 'leitura' ? ' (leitura do Aprendiz)' : '') + '. ' + (c.titulo || '')));
        });
      } catch (e) { /* segue */ }
    }

    // ---------- zoom e arrasto ----------
    function limita() {
      vista.z = Math.max(1, Math.min(10, vista.z));
      var m = 1 - 1 / vista.z;
      vista.x = Math.max(-0.02, Math.min(m + 0.02, vista.x));
      vista.y = Math.max(-0.02, Math.min(m + 0.02, vista.y));
      if (vista.z === 1) { vista.x = 0; vista.y = 0; }
    }
    function zoomEm(f, px, py) {
      if (!zoomOk) return;
      if (px == null) { px = W / 2; py = H / 2; }
      var b = deTela(px, py);
      vista.z *= f; limita();
      var b2 = deTela(px, py);
      vista.x += b[0] - b2[0]; vista.y += b[1] - b2[1]; limita();
      agenda();
    }
    var quadro = 0;
    function agenda() { if (quadro) return; quadro = requestAnimationFrame(function () { quadro = 0; desenha(); }); }
    function enquadra(ids) {
      if (!zoomOk) return;
      var bs = bases(conjunto().filter(Boolean)), xs = [], ys = [];
      (ids || []).forEach(function (id) { if (bs[id]) { xs.push(bs[id][0]); ys.push(bs[id][1]); } });
      if (!xs.length) { vista = { x: 0, y: 0, z: 1 }; agenda(); return; }
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var w = Math.max(0.12, (x1 - x0) * 1.3), h = Math.max(0.2, (y1 - y0) * 1.3);
      vista.z = Math.max(1, Math.min(6, Math.min(1 / w, 1 / h)));
      vista.x = (x0 + x1) / 2 - 0.5 / vista.z; vista.y = (y0 + y1) / 2 - 0.5 / vista.z;
      limita(); agenda();
    }
    if (zoomOk) {
      palco.addEventListener('wheel', function (ev) {
        ev.preventDefault();
        var r = palco.getBoundingClientRect();
        zoomEm(Math.exp(-ev.deltaY * (ev.deltaMode ? 0.05 : 0.0016)), ev.clientX - r.left, ev.clientY - r.top);
      }, { passive: false });
    }
    var toques = {}, arr = null;
    palco.addEventListener('pointerdown', function (ev) {
      if (ev.button && ev.button !== 0) return;
      toques[ev.pointerId] = [ev.clientX, ev.clientY];
      var ids = Object.keys(toques);
      if (ids.length === 1) arr = { x: ev.clientX, y: ev.clientY, vx: vista.x, vy: vista.y, moveu: false };
      else if (ids.length === 2 && zoomOk) {
        var a = toques[ids[0]], b = toques[ids[1]];
        arr = { pinca: Math.hypot(a[0] - b[0], a[1] - b[1]), z: vista.z, moveu: true };
      }
    });
    palco.addEventListener('pointermove', function (ev) {
      if (!(ev.pointerId in toques)) { passa(ev); return; }
      toques[ev.pointerId] = [ev.clientX, ev.clientY];
      if (!arr) return;
      var ids = Object.keys(toques);
      if (arr.pinca && ids.length === 2) {
        var a = toques[ids[0]], b = toques[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        var r = palco.getBoundingClientRect();
        var cxp = (a[0] + b[0]) / 2 - r.left, cyp = (a[1] + b[1]) / 2 - r.top;
        var alvo = arr.z * d / Math.max(10, arr.pinca);
        zoomEm(alvo / vista.z, cxp, cyp);
        return;
      }
      if (!zoomOk || vista.z <= 1) return;
      var dx = ev.clientX - arr.x, dy = ev.clientY - arr.y;
      if (!arr.moveu && Math.hypot(dx, dy) < 5) return;
      if (!arr.moveu) { try { palco.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ } }
      arr.moveu = true;
      vista.x = arr.vx - dx / (vista.z * (W - PADL - PADR));
      vista.y = arr.vy - dy / (vista.z * (H - PADT - PADB));
      limita(); agenda();
    });
    function fim(ev) {
      var tinha = arr;
      delete toques[ev.pointerId];
      if (Object.keys(toques).length === 0) {
        arr = null;
        if (tinha && !tinha.moveu && ev.type === 'pointerup') toca(ev);
      }
    }
    palco.addEventListener('pointerup', fim);
    palco.addEventListener('pointercancel', fim);
    palco.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') { dica.hidden = true; ultimoPasso = null; if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(null); } });

    function noDoEvento(ev) {
      var alvo = document.elementFromPoint(ev.clientX, ev.clientY) || ev.target;
      var g = alvo && alvo.closest ? alvo.closest('.rd-no, .rd-rot') : null;
      return g ? g.getAttribute('data-id') : null;
    }
    function toca(ev) {
      var id = noDoEvento(ev);
      if (id) { cursor = id; aoEscolher(id); }
      else if (todos && typeof ctx.aoEscolher === 'function' && sel()) ctx.aoEscolher(null);
    }
    var ultimoPasso = null;
    function passa(ev) {
      if (ev.pointerType !== 'mouse') return;
      var id = noDoEvento(ev);
      if (id === ultimoPasso) { if (id) posDica(ev.clientX, ev.clientY); return; }
      ultimoPasso = id;
      if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(id);
      if (id && porDesenho[id]) { mostraDica(porDesenho[id].n); posDica(ev.clientX, ev.clientY); } else dica.hidden = true;
    }
    function mostraDica(n) {
      U.limpa(dica);
      dica.appendChild(U.h('strong', { text: n.titulo }));
      dica.appendChild(U.h('span', { text: (nomeDom[n.dominio] || '') + ' · ' + (n.quando_txt || U.ano(n.inicio)) }));
      var k = (adj[n.id] || []).length;
      dica.appendChild(U.h('span', { class: 'fraco', text: k ? (k === 1 ? 'liga com 1' : 'liga com ' + k) : 'ainda sem ligações' }));
      if (n.estado !== 'aberto') dica.appendChild(U.h('span', { class: 'rd-dica-esq', text: 'ainda por abrir' }));
      dica.hidden = false;
    }
    function posDica(cxp, cyp) {
      var r = palco.getBoundingClientRect();
      var x = cxp - r.left, y = cyp - r.top;
      dica.style.setProperty('left', Math.max(4, Math.min(W - 230, x + 14)) + 'px');
      dica.style.setProperty('top', Math.max(4, Math.min(H - 70, y + 14)) + 'px');
    }

    // ---------- teclado ----------
    function marcaCursor() {
      desenhados.forEach(function (r) { if (r.g) r.g.classList.toggle('cursor', r.n.id === cursor); });
      var r = porDesenho[cursor];
      if (r && !r.fora) { mostraDica(r.n); dica.style.setProperty('left', Math.max(4, Math.min(W - 230, r.x + 14)) + 'px'); dica.style.setProperty('top', Math.max(4, Math.min(H - 70, r.y + 14)) + 'px'); }
    }
    palco.addEventListener('keydown', function (ev) {
      var k = ev.key;
      if (k === '+' || k === '=') { ev.preventDefault(); zoomEm(1.6); return; }
      if (k === '-' || k === '_') { ev.preventDefault(); zoomEm(1 / 1.6); return; }
      if (k === '0') { ev.preventDefault(); vista = { x: 0, y: 0, z: 1 }; desenha(); return; }
      if (k === 'Escape') { if (cursor || sel()) { ev.preventDefault(); cursor = null; dica.hidden = true; marcaCursor(); if (typeof ctx.aoEscolher === 'function') ctx.aoEscolher(null); } return; }
      if (k === 'Enter' || k === ' ') { if (cursor) { ev.preventDefault(); aoEscolher(cursor); } return; }
      var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if (!dir || !desenhados.length) return;
      ev.preventDefault();
      var atual = porDesenho[cursor] || porDesenho[sel()];
      var prox = null;
      if (!atual || atual.fora) prox = desenhados.slice().sort(function (a, b) { return a.x - b.x; })[0];
      else {
        var melhor = 1e9;
        desenhados.forEach(function (r) {
          if (r === atual) return;
          var dx = r.x - atual.x, dy = r.y - atual.y, ao = dx * dir[0] + dy * dir[1];
          if (ao <= 0.5) return;
          var lado = Math.abs(dx * dir[1] - dy * dir[0]);
          var custo = ao + lado * 2.2;
          if (custo < melhor) { melhor = custo; prox = r; }
        });
      }
      if (!prox) return;
      cursor = prox.n.id;
      marcaCursor();
      var n = prox.n, kk = (adj[n.id] || []).length;
      U.anuncia(n.titulo + ', ' + (nomeDom[n.dominio] || '') + ', ' + (n.quando_txt || U.ano(n.inicio)) + ', ' + (kk ? 'liga com ' + kk : 'sem ligações') + (n.estado !== 'aberto' ? ', ainda por abrir' : ''));
      if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(n.id);
    });
    palco.addEventListener('blur', function () { dica.hidden = true; desenhados.forEach(function (r) { if (r.g) r.g.classList.remove('cursor'); }); });

    function realca(id) {
      realceId = id;
      desenhados.forEach(function (r) { if (r.g) r.g.classList.toggle('realce', !!id && r.n.id === id); });
    }

    var medidor = U.aoMedir(caixa, function (w) { W = w; desenha(); });
    return {
      redesenha: function () { agenda(); },
      realca: realca,
      enquadra: enquadra,
      caminho: function (ids, n) { caminho = Array.isArray(ids) ? ids.filter(function (id) { return porId[id]; }) : null; ate = isFinite(n) ? +n : null; agenda(); },
      fio: function (id) { fio = null; fios.forEach(function (f) { if (f.id === id) fio = f; }); agenda(); },
      parar: function () { medidor.parar(); if (quadro) cancelAnimationFrame(quadro); }
    };
  }
})();
