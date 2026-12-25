// Peça "mapa-mundo": o mundo desenhado (aprendiz/mapa/mundo.json, Natural Earth 1:110m, Equal Earth, sem fronteiras),
// com os nós como pontos, as rotas animadas e, se pedido, os arcos das conexões de um nó.
// args (bloco de unidade): { "nos": [ids de nó], "conexoes": [ids de conexão com rota],
//   "recorte": "mundo" | "mediterraneo" | "crescente" | "ganges" | "china" | "atlantico" | "brasil" | "auto" }
//   (sem recorte, ou "auto": enquadra os nós pedidos)
// args opcionais (Atlas e Brincar): { "todos": true (todos os nós do atlas), "zoom": true, "rotas": true (todas as
//   rotas do atlas), "caminho": [ids de nó] (uma viagem em destaque), "destino": id (o ponto de chegada, sempre aceso),
//   "fio": id de fio pronto, "gemeo": false,
//   "rotulos": "auto" | "nenhum" }
// dados: { atlas, conexoes?, mundo? (sem eles, carrega) } e, opcionais: estado(nó) -> 0 oculto, 1 apagado, 2 normal,
//   3 destaque; sel() -> id escolhido (desenha os arcos dele); aoEscolher(id ou null), aoRealcar(id ou null),
//   aoLista(ids, titulo) (um ponto com vários nós; sem ela, a peça abre uma lista própria), altura() -> px.
// Pontos perto demais viram um grupo com o número; tocar aproxima ou abre a lista. O mapa serve para situar, não para medir.
// Teclado: setas andam para o nó mais perto naquela direção, Enter escolhe, + e - aproximam, 0 volta ao recorte, Esc solta.
// Devolve { redesenha(), realca(id), recorte(nome), enquadra(ids), caminho(ids), fio(id), parar() }.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ;

  var RECORTES = {
    mediterraneo: [[28, -10], [47, 42]],
    crescente: [[23, 26], [40, 60]],
    ganges: [[15, 64], [35, 93]],
    china: [[17, 94], [44, 126]],
    atlantico: [[-37, -60], [18, 22]],
    brasil: [[-34, -75], [6, -33]]
  };
  var NOME_RECORTE = { mundo: 'Mundo', mediterraneo: 'Mediterrâneo', crescente: 'Crescente fértil', ganges: 'Ganges', china: 'China', atlantico: 'Atlântico', brasil: 'Brasil' };
  var serie = 0;

  APRENDIZ.peca('mapa-mundo', function (el, dados, U, args) {
    dados = dados || {};
    args = args || {};
    if (!dados.atlas || !Array.isArray(dados.atlas.nos)) return;
    var pm = dados.mundo ? Promise.resolve(dados.mundo) : A.dados('mundo');
    var pc = dados.conexoes ? Promise.resolve(dados.conexoes) : A.dados('conexoes').catch(function () { return { conexoes: [], fios: [] }; });
    return Promise.all([pm, pc]).then(function (r) { return monta(el, dados, U, args, r[0], r[1] || {}); });
  });

  function exemploLigado() { try { return /[?&]exemplo=1\b/.test(window.location.search); } catch (e) { return false; } }
  var GD = {};
  function glifoD(U, dom) {
    if (GD[dom] == null) { var p = U.glifo(dom).querySelector('path'); GD[dom] = p ? p.getAttribute('d') : ''; }
    return GD[dom];
  }
  function largTexto(t, tam) { return String(t).length * tam * 0.56; }
  function lugarCurto(n) { return String(n.lugar || n.curto || n.titulo || '').split(',')[0].trim(); }
  /** caminho suave por pontos (Catmull-Rom em Bézier) */
  function suave(pts) {
    if (pts.length < 2) return '';
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    if (pts.length === 2) {
      var dx = pts[1][0] - pts[0][0], dy = pts[1][1] - pts[0][1], l = Math.hypot(dx, dy) || 1;
      var mx = (pts[0][0] + pts[1][0]) / 2 - dy / l * l * 0.18, my = (pts[0][1] + pts[1][1]) / 2 + dx / l * l * 0.18;
      return d + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + pts[1][0].toFixed(1) + ' ' + pts[1][1].toFixed(1);
    }
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ' C' + c1[0].toFixed(1) + ' ' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  function monta(el, ctx, U, args, mundo, cx) {
    if (!mundo || !mundo.proj || typeof mundo.terra !== 'string') return;
    var atlas = ctx.atlas, mostraEx = exemploLigado();
    var exemplos = {};
    (atlas.unidades || []).forEach(function (u) { if (u && u.exemplo) exemplos[u.id] = true; });
    var porId = {}, nomeDom = {};
    atlas.nos.forEach(function (n) { if (n && n.id) porId[n.id] = n; });
    (atlas.dominios || []).forEach(function (d) { nomeDom[d.id] = d.nome; });
    var nomeRegiao = {}, contRegiao = {}, nomeCont = {};
    (atlas.regioes || []).forEach(function (r) { nomeRegiao[r.id] = r.nome; contRegiao[r.id] = r.continente; });
    (atlas.continentes || []).forEach(function (c) { nomeCont[c.id] = c.nome; });
    var tipos = cx.tipos || atlas.tipos_conexao || {};
    var conexoes = (Array.isArray(cx.conexoes) ? cx.conexoes : []).filter(function (c) { return c && porId[c.de] && porId[c.para] && (mostraEx || !exemplos[c.grupo]); });
    var porConexao = {};
    conexoes.forEach(function (c) { porConexao[c.id] = c; });
    var fios = (Array.isArray(cx.fios) ? cx.fios : []).filter(function (f) { return f && Array.isArray(f.passos) && (mostraEx || !exemplos[f.grupo]); });
    var adj = {};
    conexoes.forEach(function (c) { (adj[c.de] = adj[c.de] || []).push(c); (adj[c.para] = adj[c.para] || []).push(c); });
    var proj = mundo.proj;
    var BASE = {};
    function base(n) {
      if (!BASE[n.id]) { if (!isFinite(n.lat) || !isFinite(n.lon)) return null; BASE[n.id] = U.projeta(n.lat, n.lon, proj); }
      return BASE[n.id];
    }
    var todos = !!args.todos, zoomOk = todos || !!args.zoom;
    var estado = typeof ctx.estado === 'function' ? ctx.estado : function () { return 2; };
    var sel = typeof ctx.sel === 'function' ? ctx.sel : function () { return null; };
    var aoEscolher = typeof ctx.aoEscolher === 'function' ? ctx.aoEscolher : function (id) {
      if (!id) return;
      A.focar({ no: id }, 'mapa');
      A.ir(A.montaRota({ modo: 'atlas', q: { v: 'mapa' } }, A.foco));
    };
    var caminho = Array.isArray(args.caminho) ? args.caminho.filter(function (id) { return porId[id]; }) : null;
    var destino = porId[args.destino] ? args.destino : null;
    var fio = null;
    if (args.fio) fios.forEach(function (f) { if (f.id === args.fio) fio = f; });
    var pedidos = todos ? atlas.nos : (Array.isArray(args.nos) ? args.nos : []).map(function (id) { return porId[id]; }).filter(Boolean);
    if (caminho) caminho.forEach(function (id) { if (pedidos.indexOf(porId[id]) < 0) pedidos = pedidos.concat([porId[id]]); });
    var rotasPedidas = (Array.isArray(args.conexoes) ? args.conexoes : []).map(function (id) { return porConexao[id]; }).filter(function (c) { return c && Array.isArray(c.rota) && c.rota.length > 1; });
    if (!todos && !pedidos.length && !rotasPedidas.length) return;
    serie += 1;

    // o recorte inicial (em coordenadas do mapa)
    var Y0 = mundo.recorte && isFinite(mundo.recorte.y0) ? mundo.recorte.y0 : 0, Y1 = mundo.recorte && isFinite(mundo.recorte.y1) ? mundo.recorte.y1 : proj.altura;
    function caixaDe(ll) {
      var pts = [];
      for (var i = 0; i <= 4; i++) for (var k = 0; k <= 4; k++) pts.push(U.projeta(ll[0][0] + (ll[1][0] - ll[0][0]) * i / 4, ll[0][1] + (ll[1][1] - ll[0][1]) * k / 4, proj));
      return [Math.min.apply(null, pts.map(function (p) { return p[0]; })), Math.min.apply(null, pts.map(function (p) { return p[1]; })), Math.max.apply(null, pts.map(function (p) { return p[0]; })), Math.max.apply(null, pts.map(function (p) { return p[1]; }))];
    }
    function caixaDosNos(lista) {
      var ps = lista.map(base).filter(Boolean);
      rotasPedidas.forEach(function (c) { c.rota.forEach(function (p) { if (isFinite(p[0]) && isFinite(p[1])) ps.push(U.projeta(p[0], p[1], proj)); }); });
      if (!ps.length) return null;
      var c = [Math.min.apply(null, ps.map(function (p) { return p[0]; })), Math.min.apply(null, ps.map(function (p) { return p[1]; })), Math.max.apply(null, ps.map(function (p) { return p[0]; })), Math.max.apply(null, ps.map(function (p) { return p[1]; }))];
      // nunca perto demais (um ponto só mostraria uma praia) e sempre mais largo que alto, como o mundo
      var w = Math.max(230, (c[2] - c[0]) * 1.4), h = Math.max(110, (c[3] - c[1]) * 1.4), mx = (c[0] + c[2]) / 2, my = (c[1] + c[3]) / 2;
      if (w < h * 1.7) w = h * 1.7;
      return [mx - w / 2, my - h / 2, mx + w / 2, my + h / 2];
    }
    var MUNDO = [0, Y0, proj.largura || 1000, Y1];
    function caixaRecorte(nome) {
      if (nome === 'mundo') return W && W < 560 ? caixaDe([[-40, -30], [62, 80]]) : MUNDO;
      if (RECORTES[nome]) return caixaDe(RECORTES[nome]);
      return (!todos && caixaDosNos(pedidos)) || MUNDO;
    }
    var recorteAtual = args.recorte && (RECORTES[args.recorte] || args.recorte === 'mundo') ? args.recorte : (todos ? 'mundo' : 'auto');
    var caixaInicial = caixaRecorte(recorteAtual);

    U.limpa(el);
    // as rotas correm por CSS (.mm-mexe .mm-rota, em c.css): a animação morre junto com o elemento quando o mapa se
    // redesenha. Antes era um animate() infinito por rota, que ficava vivo depois de a rota sair da página: cada quadro
    // de arrasto deixava 49 rotas presas na memória, e o site inteiro ficava lento.
    var caixa = U.h('div', { class: 'mm' + (zoomOk ? ' mm-zoom' : '') + (U.reduz ? '' : ' mm-mexe') });
    var palco = U.h('div', { class: 'mm-palco', tabindex: '0', role: 'group' });
    var dica = U.h('div', { class: 'mm-dica', hidden: true, 'aria-hidden': 'true' });
    var lista = U.h('div', { class: 'mm-lista', hidden: true, role: 'dialog', 'aria-label': 'Nós neste ponto' });
    palco.appendChild(dica);
    caixa.appendChild(palco);
    caixa.appendChild(lista);
    if (zoomOk) {
      caixa.appendChild(U.h('div', { class: 'mm-ctrl', role: 'group', 'aria-label': 'Aproximar' },
        U.h('button', { type: 'button', class: 'rd-bt', 'aria-label': 'Aproximar', title: 'Aproximar (+)', onclick: function () { zoomEm(1.6); } }, '+'),
        U.h('button', { type: 'button', class: 'rd-bt', 'aria-label': 'Afastar', title: 'Afastar (-)', onclick: function () { zoomEm(1 / 1.6); } }, '−')));
    }
    el.appendChild(caixa);
    var gemeo = null;
    if (args.gemeo !== false) {
      gemeo = U.h('details', { class: 'pc-tabela mm-gemeo' }, U.h('summary', { text: 'Ver como lista por região' }));
      gemeo.addEventListener('toggle', function () { if (gemeo.open) pintaGemeo(); });
      el.appendChild(gemeo);
    }

    var W = 0, H = 0, vista = null, svg = null, camadas = null, desenhados = [], porDesenho = {}, grupos = [], cursor = null, realceId = null, antes = {}, visiveisIds = [];
    var kMin = 0.2, kMax = 20, mexeu = false, arcosDe = null;

    function vistaDe(c) {
      var bw = Math.max(1, c[2] - c[0]), bh = Math.max(1, c[3] - c[1]);
      var k = Math.min(W / bw, H / bh);
      return { k: k, x: (c[0] + c[2]) / 2 - W / (2 * k), y: (c[1] + c[3]) / 2 - H / (2 * k) };
    }
    function vistaBoa(v) { return !!v && isFinite(v.k) && v.k > 0 && isFinite(v.x) && isFinite(v.y); }
    function enquadraCaixa(c) {
      vista = vistaDe(c);
      limita();
    }
    function limita() {
      if (!(W > 0 && H > 0)) return;
      kMin = Math.min(W / (MUNDO[2] - MUNDO[0]), H / (MUNDO[3] - MUNDO[1])) * 0.92;
      if (!(isFinite(kMin) && kMin > 0)) kMin = 0.2;
      kMax = kMin * 18;
      // uma conta que deu errado (NaN, infinito) nunca fica guardada na vista: volta ao recorte. Antes, um NaN de um
      // gesto ficava preso, e o mapa desenhava todos os pontos num canto até a pessoa tocar num recorte.
      if (!vistaBoa(vista)) {
        try { vista = vistaDe(caixaRecorte(recorteAtual)); } catch (e) { vista = null; }
        if (!vistaBoa(vista)) vista = { k: kMin, x: MUNDO[0], y: MUNDO[1] };
        mexeu = false;
      }
      vista.k = Math.max(kMin, Math.min(kMax, vista.k));
      var vw = W / vista.k, vh = H / vista.k;
      var mx = MUNDO[0] - vw * 0.25, Mx = MUNDO[2] + vw * 0.25 - vw, my = MUNDO[1] - vh * 0.25, My = MUNDO[3] + vh * 0.25 - vh;
      if (Mx < mx) vista.x = (MUNDO[0] + MUNDO[2]) / 2 - vw / 2; else vista.x = Math.max(mx, Math.min(Mx, vista.x));
      if (My < my) vista.y = (MUNDO[1] + MUNDO[3]) / 2 - vh / 2; else vista.y = Math.max(my, Math.min(My, vista.y));
    }
    function tela(b) { return [(b[0] - vista.x) * vista.k, (b[1] - vista.y) * vista.k]; }
    // o nó em foco fora do quadro (no celular o "mundo" é um recorte do Atlântico à Ásia ocidental): leva o quadro até ele,
    // no mesmo zoom. Não mexe quando o nó já aparece.
    function mostraNo(id) {
      try {
        var n = id && porId[id], b = n && base(n);
        if (!b || !vista || !W) return false;
        var t = tela(b), m = 28;
        if (t[0] >= m && t[0] <= W - m && t[1] >= m && t[1] <= H - m) return false;
        vista.x = b[0] - W / (2 * vista.k); vista.y = b[1] - H / (2 * vista.k);
        limita();
        return true;
      } catch (e) { return false; }
    }
    function deTela(x, y) { return [vista.x + x / vista.k, vista.y + y / vista.k]; }

    // o svg nasce uma vez; ao mudar de tamanho (girar a tela, a régua, o painel) só as medidas mudam
    function criaSvg() {
      var s = U.s;
      if (svg && camadas && svg.parentNode === palco) {
        svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        camadas.mar.setAttribute('width', W); camadas.mar.setAttribute('height', H);
        return;
      }
      svg = s('svg', { class: 'mm-svg', width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' });
      var mar = s('rect', { class: 'mm-mar', x: 0, y: 0, width: W, height: H });
      var terra = s('g', { class: 'mm-terra-g' });
      terra.appendChild(s('path', { class: 'mm-terra', d: mundo.terra }));
      (mundo.rios || []).forEach(function (r) { try { if (r && typeof r.d === 'string') terra.appendChild(s('path', { class: 'mm-rio', d: r.d }, s('title', null, r.nome || ''))); } catch (e) { /* segue */ } });
      camadas = { mar: mar, terra: terra, rotas: s('g', { class: 'mm-rotas' }), arcos: s('g', { class: 'mm-arcos' }), pontos: s('g', { class: 'mm-pontos' }), rotulos: s('g', { class: 'mm-rotulos' }) };
      [mar, terra, camadas.rotas, camadas.arcos, camadas.pontos, camadas.rotulos].forEach(function (c) { svg.appendChild(c); });
      var velho = palco.querySelector('svg');
      if (velho) palco.replaceChild(svg, velho); else palco.insertBefore(svg, dica);
    }

    function prio(n, escolhido, viz) {
      return (n.id === escolhido ? 1000 : 0) + (viz[n.id] ? 200 : 0) + (estado(n) === 3 ? 60 : 0) + (n.estado === 'aberto' ? 20 : 0) + Math.min(9, (n.unidades || []).length * 3) + Math.min(9, n.n_conexoes || 0) - (n.fim == null ? 0 : 0);
    }

    function desenha() {
      if (!W || !vista) return;
      try {
        if (!vistaBoa(vista)) limita();
        if (!vistaBoa(vista)) return;
        var s = U.s;
        // a fase do tracejado segue o relógio: a rota não pula para o começo a cada quadro de arrasto
        var agora = (window.performance && performance.now) ? performance.now() : Date.now();
        var faseRota = '-' + Math.round(agora % 1400) + 'ms', faseTrilha = '-' + Math.round(agora % 1200) + 'ms';
        // os arcos do nó escolhido se desenham só quando ele muda (não a cada quadro de arrasto ou de roda)
        var animaArcos = sel() !== arcosDe;
        arcosDe = sel();
        camadas.terra.setAttribute('transform', 'translate(' + (-vista.x * vista.k).toFixed(2) + ' ' + (-vista.y * vista.k).toFixed(2) + ') scale(' + vista.k.toFixed(4) + ')');
        [camadas.rotas, camadas.arcos, camadas.pontos, camadas.rotulos].forEach(U.limpa);
        var escolhido = sel();
        var viz = {};
        if (escolhido) (adj[escolhido] || []).forEach(function (c) { viz[c.de === escolhido ? c.para : c.de] = c; });
        var trilha = caminho || (fio ? fio.passos.map(function (p) { return p.no; }).filter(function (id) { return porId[id]; }) : null);
        var naTrilha = {};
        if (trilha) trilha.forEach(function (id, i) { if (!(id in naTrilha)) naTrilha[id] = i; });
        var foco = !!escolhido || !!trilha;

        // rotas
        var rotas = rotasPedidas.slice();
        if (todos || args.rotas) conexoes.forEach(function (c) { if (Array.isArray(c.rota) && c.rota.length > 1 && rotas.indexOf(c) < 0) rotas.push(c); });
        rotas.forEach(function (c) {
          try {
            if (estado(porId[c.de]) === 0 && estado(porId[c.para]) === 0) return;
            var pts = c.rota.filter(function (p) { return isFinite(p[0]) && isFinite(p[1]); }).map(function (p) { return tela(U.projeta(p[0], p[1], proj)); });
            var on = escolhido && (c.de === escolhido || c.para === escolhido);
            var path = s('path', { class: 'mm-rota' + (on ? ' on' : (foco ? ' off' : '')), d: suave(pts), 'data-dominio': porId[c.de].dominio }, s('title', null, c.titulo || ''));
            path.style.setProperty('animation-delay', faseRota);
            camadas.rotas.appendChild(path);
          } catch (e) { /* segue */ }
        });
        atlas.nos.forEach(function (n) {
          if (!Array.isArray(n.rota) || n.rota.length < 2 || pedidos.indexOf(n) < 0 || estado(n) === 0) return;
          try {
            var pts = n.rota.filter(function (p) { return isFinite(p[0]) && isFinite(p[1]); }).map(function (p) { return tela(U.projeta(p[0], p[1], proj)); });
            var path = s('path', { class: 'mm-rota' + (n.id === escolhido ? ' on' : (foco ? ' off' : '')), d: suave(pts), 'data-dominio': n.dominio }, s('title', null, n.titulo));
            path.style.setProperty('animation-delay', faseRota);
            camadas.rotas.appendChild(path);
          } catch (e) { /* segue */ }
        });
        // caminho ou fio
        if (trilha && trilha.length > 1) {
          var pc = trilha.map(function (id) { var b = base(porId[id]); return b ? tela(b) : null; }).filter(Boolean);
          var pth = s('path', { class: 'mm-trilha', d: suave(pc) });
          pth.style.setProperty('animation-delay', faseTrilha);
          camadas.arcos.appendChild(pth);
        }
        // arcos do nó escolhido
        if (escolhido && porId[escolhido] && base(porId[escolhido])) {
          var p0 = tela(base(porId[escolhido]));
          (adj[escolhido] || []).forEach(function (c) {
            try {
              var o = porId[c.de === escolhido ? c.para : c.de], bo = base(o);
              if (!bo) return;
              var traco = (tipos[c.tipo] || {}).traco || 'cheia';
              var pts = Array.isArray(c.rota) && c.rota.length > 1 ? c.rota.map(function (p) { return tela(U.projeta(p[0], p[1], proj)); }) : [p0, tela(bo)];
              if (pts.length === 2 && Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) < 3) return;
              var path = s('path', { class: 'mm-arco t-' + traco + (c.base === 'leitura' ? ' leit' : ''), d: suave(pts) }, s('title', null, (c.titulo || '') + ' (' + ((tipos[c.tipo] || {}).nome || c.tipo) + ')'));
              camadas.arcos.appendChild(path);
              if (animaArcos && !U.reduz && path.animate && path.getTotalLength && (traco === 'cheia' || traco === 'cheia-dupla')) {
                var len = path.getTotalLength();
                path.style.setProperty('stroke-dasharray', len + ' ' + len);
                var an = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 800, easing: 'ease-out' });
                an.onfinish = function () { path.style.removeProperty('stroke-dasharray'); };
              }
            } catch (e) { /* segue */ }
          });
        }

        // pontos: quem se destaca fica sozinho; o resto se agrupa
        var visiveis = pedidos.filter(function (n) { return n && estado(n) > 0 && base(n); });
        desenhados = []; porDesenho = {}; grupos = [];
        var soltos = [], juntaveis = [];
        visiveis.forEach(function (n) {
          var p = tela(base(n));
          var r = { n: n, x: p[0], y: p[1] };
          porDesenho[n.id] = r;
          if (p[0] < -30 || p[0] > W + 30 || p[1] < -30 || p[1] > H + 30) { r.fora = true; return; }
          desenhados.push(r);
          if (n.id === escolhido || viz[n.id] || n.id in naTrilha || n.id === destino || pedidos.length <= 14) soltos.push(r); else juntaveis.push(r);
        });
        juntaveis.sort(function (a, b) { return prio(b.n, escolhido, viz) - prio(a.n, escolhido, viz); });
        function raioDe(k) { return 8 + Math.min(9, Math.sqrt(k) * 2.2); }
        juntaveis.forEach(function (r) {
          var g = null;
          for (var i = 0; i < grupos.length; i++) if (Math.hypot(grupos[i].x - r.x, grupos[i].y - r.y) < raioDe(grupos[i].itens.length + 1) + 9) { g = grupos[i]; break; }
          if (!g) { g = { x: r.x, y: r.y, itens: [] }; grupos.push(g); }
          g.itens.push(r); r.grupo = g;
        });
        // grupos que ainda se encostam viram um só
        for (var vez = 0; vez < 3; vez++) {
          var juntou = false;
          for (var a = 0; a < grupos.length; a++) for (var b = a + 1; b < grupos.length; b++) {
            var ga = grupos[a], gb = grupos[b];
            if (!ga.itens.length || !gb.itens.length) continue;
            var ra = ga.itens.length > 1 ? raioDe(ga.itens.length) : 7, rb = gb.itens.length > 1 ? raioDe(gb.itens.length) : 7;
            if (Math.hypot(ga.x - gb.x, ga.y - gb.y) < ra + rb + 3) {
              var na = ga.itens.length, nb = gb.itens.length;
              ga.x = (ga.x * na + gb.x * nb) / (na + nb); ga.y = (ga.y * na + gb.y * nb) / (na + nb);
              gb.itens.forEach(function (r) { r.grupo = ga; ga.itens.push(r); });
              gb.itens = []; juntou = true;
            }
          }
          grupos = grupos.filter(function (g) { return g.itens.length; });
          if (!juntou) break;
        }
        // pontos soltos que caíram um em cima do outro: afasta um pouco, em volta (o mapa serve para situar)
        soltos.forEach(function (r, i) {
          for (var vez = 0; vez < 6; vez++) {
            var bate = false;
            for (var k = 0; k < i; k++) if (Math.hypot(soltos[k].x - r.x, soltos[k].y - r.y) < 13) { bate = true; break; }
            if (!bate) break;
            var ang = (i * 2.4 + vez * 1.1);
            r.x += Math.cos(ang) * 14; r.y += Math.sin(ang) * 14;
          }
        });
        var vis = {};
        var caixas = zoomOk ? [[W - 54, 0, W, 96]] : [];
        grupos.forEach(function (g) {
          if (g.itens.length === 1) { soltos.push(g.itens[0]); g.itens[0].grupo = null; return; }
          var doms = {};
          g.itens.forEach(function (r) { doms[r.n.dominio] = true; });
          var umDom = Object.keys(doms).length === 1 ? Object.keys(doms)[0] : null;
          var rr = raioDe(g.itens.length);
          var algumApagado = g.itens.every(function (r) { return estado(r.n) === 1; });
          var novo = !g.itens.some(function (r) { return antes[r.n.id]; });
          var gg = s('g', { class: 'mm-grupo' + (algumApagado || (foco && !trilha) ? ' off' : '') + (novo ? ' novo' : ''), 'data-ids': g.itens.map(function (r) { return r.n.id; }).join(','), 'data-dominio': umDom || '' });
          gg.appendChild(s('circle', { class: 'mm-grupo-c' + (umDom ? ' um' : ''), cx: g.x, cy: g.y, r: rr }));
          gg.appendChild(s('text', { class: 'mm-grupo-t', x: g.x, y: g.y + 4, 'text-anchor': 'middle' }, String(g.itens.length)));
          camadas.pontos.appendChild(gg);
          g.el = gg; g.r = rr;
          if (!(foco && gg.classList.contains('off'))) caixas.push([g.x - rr, g.y - rr, g.x + rr, g.y + rr]);
          g.itens.forEach(function (r) { vis[r.n.id] = true; });
        });
        soltos.sort(function (a, b) { return prio(a.n, escolhido, viz) - prio(b.n, escolhido, viz); });
        soltos.forEach(function (r) {
          try {
            var n = r.n, est = estado(n), ligado = !foco || n.id === escolhido || viz[n.id] || n.id in naTrilha || n.id === destino;
            var cls = 'mm-no' + (n.estado === 'aberto' ? '' : ' esq') + (est === 1 ? ' apagado' : '') + (est === 3 ? ' destaque' : '') + (n.id === escolhido ? ' sel' : '') + (foco && !ligado ? ' off' : '') + (antes[n.id] ? '' : ' novo');
            var g = s('g', { class: cls, 'data-id': n.id, 'data-dominio': n.dominio });
            g.appendChild(s('circle', { class: 'mm-alvo', cx: r.x, cy: r.y, r: 12 }));
            if (n.id === escolhido || (n.id === destino && !(n.id in naTrilha))) g.appendChild(s('circle', { class: 'mm-anel' + (n.id === destino ? ' rd-destino' : ''), cx: r.x, cy: r.y, r: 11 }));
            var tam = n.id === escolhido ? 16 : 13;
            g.appendChild(s('path', { class: 'mk' + (n.estado === 'aberto' ? ' mk-ab' : ' mk-esq'), d: glifoD(U, n.dominio), transform: 'translate(' + (r.x - tam / 2) + ' ' + (r.y - tam / 2) + ') scale(' + (tam / 16) + ')', 'fill-rule': 'evenodd' }));
            if (n.id in naTrilha) {
              g.appendChild(s('circle', { class: 'rd-num-f', cx: r.x + 9, cy: r.y - 9, r: 7.5 }));
              g.appendChild(s('text', { class: 'rd-num', x: r.x + 9, y: r.y - 5.5, 'text-anchor': 'middle' }, String(naTrilha[n.id] + 1)));
            }
            r.g = g;
            camadas.pontos.appendChild(g);
            if (!(foco && !ligado)) caixas.push([r.x - 7, r.y - 7, r.x + 7, r.y + 7]);
            vis[n.id] = true;
          } catch (e) { /* segue */ }
        });
        antes = vis;
        visiveisIds = visiveis.map(function (n) { return n.id; });

        // rótulos
        if (args.rotulos !== 'nenhum') {
          var cand = soltos.map(function (r) { var forte = r.n.id === escolhido || !!viz[r.n.id] || r.n.id === destino || r.n.id in naTrilha; return { x: r.x, y: r.y, txt: r.n.curto || r.n.titulo, p: prio(r.n, escolhido, viz) + (forte ? 300 : 5), off: r.g && r.g.classList.contains('off'), forte: forte, id: r.n.id, raio: 8 }; });
          grupos.forEach(function (g) {
            if (!g.el) return;
            var topo = g.itens[0].n;
            cand.push({ x: g.x, y: g.y, txt: lugarCurto(topo), p: prio(topo, escolhido, viz), off: g.el.classList.contains('off'), grupo: true, raio: g.r + 2 });
          });
          cand.sort(function (a, b) { return b.p - a.p; });
          cand.forEach(function (c) {
            if (foco && c.off) return;
            var tam = c.forte ? 13 : 11.5, lw = largTexto(c.txt, tam), lh = tam + 2;
            var ops = [[c.x + c.raio + 3, c.y - lh / 2, 'start'], [c.x - c.raio - 3 - lw, c.y - lh / 2, 'end'], [c.x - lw / 2, c.y - c.raio - lh - 1, 'middle'], [c.x - lw / 2, c.y + c.raio + 1, 'middle']];
            for (var i = 0; i < ops.length; i++) {
              var o = ops[i], bx = [o[0] - 4, o[1], o[0] + lw + 4, o[1] + lh];
              if (bx[0] < 2 || bx[2] > W - 2 || bx[1] < 2 || bx[3] > H - 2) continue;
              var bate = false;
              for (var k = 0; k < caixas.length && !bate; k++) { var q = caixas[k]; if (bx[0] < q[2] && bx[2] > q[0] && bx[1] < q[3] && bx[3] > q[1]) bate = true; }
              if (bate) continue;
              caixas.push(bx);
              var tx = o[2] === 'start' ? o[0] : o[2] === 'end' ? o[0] + lw : o[0] + lw / 2;
              camadas.rotulos.appendChild(s('text', { class: 'mm-rot' + (c.off ? ' off' : '') + (c.grupo ? ' grupo' : '') + (c.forte ? ' forte' : ''), x: tx, y: o[1] + tam - 1, 'text-anchor': o[2], 'font-size': tam, 'data-id': c.id || '' }, c.txt));
              break;
            }
          });
        }
        palco.setAttribute('aria-label', 'Mapa' + (recorteAtual && NOME_RECORTE[recorteAtual] ? ' (' + NOME_RECORTE[recorteAtual] + ')' : '') + ': ' + visiveis.length + (visiveis.length === 1 ? ' nó' : ' nós') + (grupos.filter(function (g) { return g.el; }).length ? ', alguns agrupados por lugar' : '') + '. Setas andam entre os pontos, Enter escolhe' + (zoomOk ? ', mais e menos aproximam' : '') + '.');
        if (cursor && porDesenho[cursor]) marcaCursor(); else cursor = null;
        if (realceId) realca(realceId);
        if (gemeo && gemeo.open) pintaGemeo();
      } catch (e) { if (window.console) console.warn('mapa-mundo:', e && e.message); }
    }

    function pintaGemeo() {
      try {
        var ul = gemeo.querySelector('.mm-gemeo-l') || gemeo.appendChild(U.h('div', { class: 'mm-gemeo-l' }));
        U.limpa(ul);
        var porCont = {};
        visiveisIds.forEach(function (id) {
          var n = porId[id], c = contRegiao[n.regiao] || 'mundo';
          ((porCont[c] = porCont[c] || {})[n.regiao] = porCont[c][n.regiao] || []).push(n);
        });
        var conts = Object.keys(porCont).sort(function (a, b) { return String(nomeCont[a]).localeCompare(String(nomeCont[b]), 'pt'); });
        if (!conts.length) { ul.appendChild(U.h('p', { class: 'fraco', text: 'Nenhum nó neste recorte.' })); return; }
        conts.forEach(function (c) {
          ul.appendChild(U.h('h4', { class: 'mm-gemeo-c', text: nomeCont[c] || c }));
          Object.keys(porCont[c]).forEach(function (r) {
            var nos = porCont[c][r].sort(function (a, b) { return a.inicio - b.inicio; });
            var lst = U.h('ul');
            nos.forEach(function (n) {
              lst.appendChild(U.h('li', null, U.h('button', { type: 'button', class: 'mm-gemeo-b', 'data-dominio': n.dominio, onclick: function () { aoEscolher(n.id); } }, U.glifo(n.dominio), ' ' + n.titulo), U.h('span', { class: 'fraco', text: ' · ' + (n.lugar || '') + ' · ' + (n.quando_txt || U.ano(n.inicio)) + (n.estado !== 'aberto' ? ' · ainda por abrir' : '') })));
            });
            ul.appendChild(U.h('p', { class: 'mm-gemeo-r', text: (nomeRegiao[r] || r) + ' (' + nos.length + ')' }));
            ul.appendChild(lst);
          });
        });
      } catch (e) { /* segue */ }
    }

    // ---------- zoom, arrasto, toque ----------
    var quadro = 0;
    function agenda() { if (quadro) return; quadro = requestAnimationFrame(function () { quadro = 0; desenha(); }); }
    function zoomEm(f, px, py) {
      if (!zoomOk || !vista || !isFinite(f) || f <= 0) return;
      mexeu = true;
      if (px == null) { px = W / 2; py = H / 2; }
      var b = deTela(px, py);
      vista.k *= f; limita();
      var b2 = deTela(px, py);
      vista.x += b[0] - b2[0]; vista.y += b[1] - b2[1]; limita();
      fechaLista();
      agenda();
    }
    if (zoomOk) {
      palco.addEventListener('wheel', function (ev) {
        ev.preventDefault();
        var r = palco.getBoundingClientRect();
        zoomEm(Math.exp(-ev.deltaY * (ev.deltaMode ? 0.05 : 0.0016)), ev.clientX - r.left, ev.clientY - r.top);
      }, { passive: false });
    }
    // Gestos. toques: os ponteiros na tela, pelo id ([x, y, tipo]). arr: o gesto em curso, um arrasto
    // ({ id, x, y, vx, vy, moveu }) ou uma pinça ({ pinca, k, ids, mx, my, moveu }).
    // Quando sai um dedo da pinça, o arrasto recomeça do dedo que ficou (antes o arrasto seguia com os números da
    // pinça, que não tinha x nem y: a vista virava NaN, e no iPhone isso acontecia quase toda vez que se tirava um dedo
    // antes do outro). Um terceiro dedo não muda nada; quando ele sai, a pinça segue.
    var toques = {}, arr = null;
    function idDe(ev) { return String(ev.pointerId); }
    function comecaArrasto(id, moveu) {
      var t = toques[id];
      arr = t && vistaBoa(vista) ? { id: id, x: t[0], y: t[1], vx: vista.x, vy: vista.y, moveu: !!moveu } : null;
    }
    function comecaPinca(a, b) {
      var pa = toques[a], pb = toques[b];
      if (!pa || !pb || !vistaBoa(vista)) { arr = null; return; }
      arr = { pinca: Math.max(10, Math.hypot(pa[0] - pb[0], pa[1] - pb[1])), k: vista.k, ids: [a, b], mx: null, my: null, moveu: true };
    }
    palco.addEventListener('pointerdown', function (ev) {
      if (ev.button && ev.button !== 0) return;
      try {
        var id = idDe(ev);
        // um dedo que desce como o primeiro (isPrimary) quer dizer que não há outro do mesmo tipo na tela: o que ficou
        // guardado é um toque perdido (o iPhone pode mandar o fim dele para um ponto que já saiu da página)
        if (ev.isPrimary) Object.keys(toques).forEach(function (k) { if (toques[k][2] === ev.pointerType) delete toques[k]; });
        toques[id] = [ev.clientX, ev.clientY, ev.pointerType];
        // no toque, o palco fica com o dedo desde o começo: o ponto em que ele desceu é redesenhado a cada quadro, e
        // os eventos seguintes não podem ir para um elemento que saiu da página
        if (zoomOk && ev.pointerType !== 'mouse') { try { palco.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ } }
        var ids = Object.keys(toques);
        if (ids.length === 1) comecaArrasto(id, false);
        else if (zoomOk && (!arr || !arr.pinca)) comecaPinca(ids[0], ids[1]);
        else if (arr) arr.moveu = true;
      } catch (e) { arr = null; }
    });
    palco.addEventListener('pointermove', function (ev) {
      var id = idDe(ev);
      if (!(id in toques)) { passa(ev); return; }
      // o botão do mouse foi solto fora do palco antes de o arrasto começar (o pointerup não chegou): solta aqui
      if (ev.pointerType === 'mouse' && !(ev.buttons & 1)) { delete toques[id]; if (arr && !arr.pinca && arr.id === id) arr = null; passa(ev); return; }
      toques[id] = [ev.clientX, ev.clientY, ev.pointerType];
      if (!arr || !vista) return;
      try {
        if (arr.pinca) {
          var a = toques[arr.ids[0]], b = toques[arr.ids[1]];
          if (!a || !b) return;
          var d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = palco.getBoundingClientRect();
          var mx = (a[0] + b[0]) / 2 - r.left, my = (a[1] + b[1]) / 2 - r.top;
          // os dois dedos andando juntos também levam o mapa
          if (arr.mx != null && vistaBoa(vista)) { vista.x -= (mx - arr.mx) / vista.k; vista.y -= (my - arr.my) / vista.k; }
          arr.mx = mx; arr.my = my;
          zoomEm(arr.k * d / arr.pinca / vista.k, mx, my);
          return;
        }
        if (!zoomOk || arr.id !== id) return;
        if (!isFinite(arr.x) || !isFinite(arr.vx)) { comecaArrasto(id, true); return; }
        var dx = ev.clientX - arr.x, dy = ev.clientY - arr.y;
        if (!arr.moveu && Math.hypot(dx, dy) < 5) return;
        if (!arr.moveu) {
          if (ev.pointerType === 'mouse') { try { palco.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ } }
          fechaLista(); dica.hidden = true; ultimo = null;
        }
        arr.moveu = true; mexeu = true;
        vista.x = arr.vx - dx / vista.k; vista.y = arr.vy - dy / vista.k;
        limita(); agenda();
      } catch (e) { arr = null; }
    });
    function fim(ev) {
      var id = idDe(ev);
      if (!(id in toques)) return;
      var tinha = arr;
      delete toques[id];
      var ids = Object.keys(toques);
      if (!ids.length) { arr = null; if (tinha && !tinha.moveu && ev.type === 'pointerup') toca(ev); return; }
      if (!tinha) return;
      if (tinha.pinca) {
        if (tinha.ids.indexOf(id) < 0) return;
        if (ids.length >= 2 && zoomOk) comecaPinca(ids[0], ids[1]); else comecaArrasto(ids[0], true);
      } else if (tinha.id === id) comecaArrasto(ids[0], true);
    }
    palco.addEventListener('pointerup', fim);
    palco.addEventListener('pointercancel', fim);
    palco.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') { dica.hidden = true; ultimo = null; if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(null); } });

    function alvoDo(ev) {
      var a = document.elementFromPoint(ev.clientX, ev.clientY) || ev.target;
      return a && a.closest ? a.closest('.mm-no, .mm-grupo, .mm-rot') : null;
    }
    function toca(ev) {
      var g = alvoDo(ev);
      if (!g) { fechaLista(); if (todos && typeof ctx.aoEscolher === 'function' && sel()) ctx.aoEscolher(null); return; }
      if (g.classList.contains('mm-rot') && !g.getAttribute('data-id')) return;
      if (g.classList.contains('mm-grupo')) { abreGrupo(g.getAttribute('data-ids').split(','), ev); return; }
      var id = g.getAttribute('data-id');
      if (id) { cursor = id; fechaLista(); aoEscolher(id); }
    }
    function abreGrupo(ids, ev) {
      var nos = ids.map(function (id) { return porId[id]; }).filter(Boolean);
      var bs = nos.map(base).filter(Boolean);
      var x0 = Math.min.apply(null, bs.map(function (b) { return b[0]; })), x1 = Math.max.apply(null, bs.map(function (b) { return b[0]; }));
      var y0 = Math.min.apply(null, bs.map(function (b) { return b[1]; })), y1 = Math.max.apply(null, bs.map(function (b) { return b[1]; }));
      var espalhado = (x1 - x0) * vista.k > 3 || (y1 - y0) * vista.k > 3;
      if (zoomOk && espalhado && vista.k < kMax * 0.98) {
        var w = Math.max(x1 - x0, 6), h = Math.max(y1 - y0, 4), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        var k = Math.min(kMax, Math.max(vista.k * 1.8, Math.min(W / (w * 2.2), H / (h * 2.2))));
        vista = { k: k, x: mx - W / (2 * k), y: my - H / (2 * k) }; mexeu = true; limita(); agenda();
        U.anuncia('Aproximado: ' + nos.length + ' nós');
        return;
      }
      var titulo = lugarCurto(nos[0]) + (nos.length > 1 ? ' e arredores' : '');
      if (typeof ctx.aoLista === 'function') { ctx.aoLista(ids, titulo); return; }
      U.limpa(lista);
      lista.appendChild(U.h('p', { class: 'mm-lista-t', text: titulo + ': ' + nos.length }));
      var ul = U.h('ul');
      nos.sort(function (a, b) { return a.inicio - b.inicio; }).forEach(function (n) {
        ul.appendChild(U.h('li', null, U.h('button', { type: 'button', 'data-dominio': n.dominio, onclick: function () { fechaLista(); aoEscolher(n.id); } }, U.glifo(n.dominio), U.h('span', { text: n.titulo }), U.h('span', { class: 'fraco', text: n.quando_txt || U.ano(n.inicio) }))));
      });
      lista.appendChild(ul);
      lista.appendChild(U.h('button', { type: 'button', class: 'mm-lista-x', 'aria-label': 'Fechar a lista', onclick: fechaLista }, '×'));
      var r = palco.getBoundingClientRect();
      var px = ev ? ev.clientX - r.left : W / 2, py = ev ? ev.clientY - r.top : H / 2;
      lista.style.setProperty('left', Math.max(6, Math.min(W - 270, px - 20)) + 'px');
      lista.style.setProperty('top', Math.max(6, Math.min(H - 60, py + 14)) + 'px');
      lista.hidden = false;
      var b1 = lista.querySelector('li button'); if (b1) b1.focus();
    }
    function fechaLista() { if (!lista.hidden) { lista.hidden = true; } }
    lista.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); fechaLista(); palco.focus(); } });

    var ultimo = null;
    function passa(ev) {
      if (ev.pointerType !== 'mouse') return;
      var g = alvoDo(ev);
      var id = g && g.getAttribute('data-id');
      if (g && g.classList.contains('mm-grupo')) {
        if (ultimo === g) { posDica(ev.clientX, ev.clientY); return; }
        ultimo = g;
        var ids = g.getAttribute('data-ids').split(',');
        U.limpa(dica);
        dica.appendChild(U.h('strong', { text: lugarCurto(porId[ids[0]]) + (ids.length > 1 ? ' e arredores' : '') }));
        dica.appendChild(U.h('span', { text: ids.length + ' nós · toque para ver' }));
        dica.hidden = false; posDica(ev.clientX, ev.clientY);
        if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(null);
        return;
      }
      if (id === ultimo) { if (id) posDica(ev.clientX, ev.clientY); return; }
      ultimo = id;
      if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(id || null);
      if (id && porId[id]) { mostraDica(porId[id]); posDica(ev.clientX, ev.clientY); } else dica.hidden = true;
    }
    function mostraDica(n) {
      U.limpa(dica);
      dica.appendChild(U.h('strong', { text: n.titulo }));
      dica.appendChild(U.h('span', { text: (n.lugar || '') + ' · ' + (n.quando_txt || U.ano(n.inicio)) }));
      dica.appendChild(U.h('span', { class: 'fraco', text: nomeDom[n.dominio] || '' }));
      if (n.estado !== 'aberto') dica.appendChild(U.h('span', { class: 'rd-dica-esq', text: 'ainda por abrir' }));
      dica.hidden = false;
    }
    function posDica(cxp, cyp) {
      var r = palco.getBoundingClientRect();
      dica.style.setProperty('left', Math.max(4, Math.min(W - 230, cxp - r.left + 14)) + 'px');
      dica.style.setProperty('top', Math.max(4, Math.min(H - 70, cyp - r.top + 14)) + 'px');
    }

    // ---------- teclado ----------
    function marcaCursor() {
      desenhados.forEach(function (r) { if (r.g) r.g.classList.toggle('cursor', r.n.id === cursor); });
      grupos.forEach(function (g) { if (g.el) g.el.classList.toggle('cursor', g.itens.some(function (r) { return r.n.id === cursor; })); });
      var r = porDesenho[cursor];
      if (r && !r.fora) { mostraDica(r.n); dica.style.setProperty('left', Math.max(4, Math.min(W - 230, r.x + 14)) + 'px'); dica.style.setProperty('top', Math.max(4, Math.min(H - 70, r.y + 14)) + 'px'); }
    }
    palco.addEventListener('keydown', function (ev) {
      var k = ev.key;
      if (k === '+' || k === '=') { ev.preventDefault(); zoomEm(1.6); return; }
      if (k === '-' || k === '_') { ev.preventDefault(); zoomEm(1 / 1.6); return; }
      if (k === '0') { ev.preventDefault(); mexeu = false; enquadraCaixa(caixaRecorte(recorteAtual)); agenda(); return; }
      if (k === 'Escape') { fechaLista(); if (cursor || sel()) { ev.preventDefault(); cursor = null; dica.hidden = true; marcaCursor(); if (typeof ctx.aoEscolher === 'function') ctx.aoEscolher(null); } return; }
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
          if (ao <= 0.3 && !(Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && r.n.id > atual.n.id && (dir[0] > 0 || dir[1] > 0))) return;
          var custo = Math.max(0.5, ao) + Math.abs(dx * dir[1] - dy * dir[0]) * 2.2;
          if (custo < melhor) { melhor = custo; prox = r; }
        });
      }
      if (!prox) return;
      cursor = prox.n.id;
      marcaCursor();
      var n = prox.n;
      U.anuncia(n.titulo + ', ' + (n.lugar || '') + ', ' + (n.quando_txt || U.ano(n.inicio)) + (n.estado !== 'aberto' ? ', ainda por abrir' : ''));
      if (typeof ctx.aoRealcar === 'function') ctx.aoRealcar(n.id);
    });
    palco.addEventListener('blur', function (ev) { if (!lista.contains(ev.relatedTarget)) { dica.hidden = true; } });

    function realca(id) {
      realceId = id;
      desenhados.forEach(function (r) { if (r.g) r.g.classList.toggle('realce', !!id && r.n.id === id); });
      grupos.forEach(function (g) { if (g.el) g.el.classList.toggle('realce', !!id && g.itens.some(function (r) { return r.n.id === id; })); });
    }

    function alturaPedida() {
      var a = NaN;
      try { a = +ctx.altura(); } catch (e) { /* segue */ }
      return isFinite(a) ? Math.max(180, Math.round(a)) : (H || 360);
    }
    var medidor = U.aoMedir(caixa, function (w) {
      try {
        var primeira = !W;
        W = w;
        if (primeira || !mexeu) caixaInicial = caixaRecorte(recorteAtual);
        var bw = caixaInicial[2] - caixaInicial[0], bh = caixaInicial[3] - caixaInicial[1];
        H = typeof ctx.altura === 'function' ? alturaPedida() : Math.round(Math.max(200, Math.min(560, W * bh / bw)));
        if (!isFinite(H) || H <= 0) H = 360;
        criaSvg();
        if (primeira || !vistaBoa(vista) || !mexeu) { enquadraCaixa(caixaInicial); mostraNo(sel()); } else limita();
        desenha();
      } catch (e) { if (window.console) console.warn('mapa-mundo:', e && e.message); }
    });
    return {
      redesenha: agenda,
      realca: realca,
      mostra: function (id) { if (mostraNo(id)) agenda(); },
      recorte: function (nome) { recorteAtual = nome; mexeu = false; caixaInicial = caixaRecorte(nome); if (W) { enquadraCaixa(caixaInicial); agenda(); } },
      enquadra: function (ids) {
        var c = caixaDosNos((ids || []).map(function (id) { return porId[id]; }).filter(Boolean));
        if (c && W) { enquadraCaixa(c); agenda(); }
      },
      caminho: function (ids) { caminho = Array.isArray(ids) ? ids.filter(function (id) { return porId[id]; }) : null; if (caminho) caminho.forEach(function (id) { if (pedidos.indexOf(porId[id]) < 0) pedidos = pedidos.concat([porId[id]]); }); agenda(); },
      fio: function (id) { fio = null; fios.forEach(function (f) { if (f.id === id) fio = f; }); agenda(); },
      redimensiona: function () {
        if (!W) return;
        try {
          if (typeof ctx.altura === 'function') H = alturaPedida();
          criaSvg();
          if (!mexeu) { caixaInicial = caixaRecorte(recorteAtual); enquadraCaixa(caixaInicial); mostraNo(sel()); } else limita();
          desenha();
        } catch (e) { if (window.console) console.warn('mapa-mundo:', e && e.message); }
      },
      parar: function () { medidor.parar(); if (quadro) cancelAnimationFrame(quadro); quadro = 0; toques = {}; arr = null; }
    };
  }
})();
