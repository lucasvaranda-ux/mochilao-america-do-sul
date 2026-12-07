// Cena "seita-a-imperio" (U17, De seita a império): o Mediterrâneo num recorte próprio, uma régua de anos
// (de 30 a 400 d.C., pelos args) e pontos que acendem no ano em que a fonte atesta uma comunidade naquele lugar.
// O gesto desta cena: andar na régua e ver o FUNDO DO MAPA MUDAR DE ESTADO, nas faixas dadas pelos args
// ("fases": à margem, tolerada, oficial), sempre com o nome escrito. Marcos na régua abrem um cartão.
// Sem contador de fiéis: estimativas, se a pesquisa trouxer, aparecem como texto em "O que se estima", com autor.
// A peça NÃO inventa lugar, data, marco nem número. O mapa serve para situar, não para medir (dito na tela).
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "de": 30, "ate": 400, "ano": 50,                 (a régua e o ano em que a cena abre; anos com sinal)
//     "lugares": [                                     (de 3 a 30; lugar sem lat, lon, desde ou fonte não entra)
//       { "nome": "Antioquia", "lat": 36.2, "lon": 36.16,
//         "desde": 40,                                 (o ano do testemunho mais antigo, não o da chegada)
//         "quando_txt": "c. 40", "nota": "uma frase", "fonte": "id de fonte da unidade" } ],
//     "marcos": [                                      (até 12; opcional)
//       { "ano": 313, "quando_txt": "313", "titulo": "…", "texto": "…", "fonte": "id" } ],
//     "fases": [                                       (opcional; faixas da régua que mudam o fundo do mapa, até 5)
//       { "de": 30, "ate": 311, "nome": "À margem", "texto": "…" } ],
//     "estimativas": [ { "ano": 300, "valor": "texto como a fonte dá", "de_quem": "autor", "fonte": "id" } ]   (opcional)
//   }
// Exemplo (só de forma; lugares, anos e textos não conferidos):
//   { "de": 30, "ate": 400, "ano": 50,
//     "lugares": [ { "nome": "Exemplo: uma cidade", "lat": 36.2, "lon": 36.16, "desde": 40, "quando_txt": "exemplo", "nota": "Exemplo.", "fonte": "s2" } ],
//     "marcos": [ { "ano": 313, "quando_txt": "exemplo", "titulo": "Exemplo: um marco", "texto": "Exemplo.", "fonte": "s8" } ],
//     "fases": [ { "de": 30, "ate": 311, "nome": "Exemplo: à margem" }, { "de": 311, "ate": 400, "nome": "Exemplo: tolerada" } ] }
// Com menos de 3 lugares válidos, a peça não desenha nada; sem o mapa (mundo.json), fica a régua com os textos.
// Celular: mapa em cima, régua com botões de marco (anterior, próximo), cartão embaixo. Computador: mapa largo à
// esquerda, coluna dos marcos à direita, régua na largura inteira. Teclado na régua: ← →, Page Up/Down, Home, End.
// Movimento reduzido: sem "Tocar"; os botões de marco levam de um ponto ao outro sem animação.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('seita-a-imperio', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, uid = 'pc-sei-' + (++serie), reduz = !!U.reduz;

    // ---------- os dados ----------
    var lugares = [], marcos = [], fases = [], estimativas = [];
    try {
      (Array.isArray(args.lugares) ? args.lugares : []).forEach(function (x) {
        try {
          if (!x || typeof x !== 'object') return;
          var lat = num(x.lat), lon = num(x.lon), desde = num(x.desde), nome = limpaT(x.nome, 60);
          if (!nome || lat == null || lon == null || desde == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return;
          if (typeof x.fonte !== 'string' || !x.fonte) return;
          lugares.push({ nome: nome, lat: lat, lon: lon, desde: Math.round(desde), quando: limpaT(x.quando_txt, 60), nota: limpaT(x.nota, 400), fonte: x.fonte });
        } catch (e) { /* um lugar estragado não derruba o mapa */ }
      });
      (Array.isArray(args.marcos) ? args.marcos : []).forEach(function (x) {
        try {
          if (!x || num(x.ano) == null || !limpaT(x.titulo)) return;
          marcos.push({ ano: Math.round(x.ano), quando: limpaT(x.quando_txt, 60), titulo: limpaT(x.titulo, 120), texto: limpaT(x.texto, 600), fonte: typeof x.fonte === 'string' ? x.fonte : null });
        } catch (e) {}
      });
      (Array.isArray(args.fases) ? args.fases : []).forEach(function (x) {
        try {
          if (!x || num(x.de) == null || num(x.ate) == null || x.ate <= x.de || !limpaT(x.nome)) return;
          fases.push({ de: Math.round(x.de), ate: Math.round(x.ate), nome: limpaT(x.nome, 40), texto: limpaT(x.texto, 400) });
        } catch (e) {}
      });
      (Array.isArray(args.estimativas) ? args.estimativas : []).forEach(function (x) {
        try {
          if (!x || !limpaT(x.valor) || !limpaT(x.de_quem)) return;
          estimativas.push({ ano: num(x.ano), valor: limpaT(x.valor, 200), de_quem: limpaT(x.de_quem, 120), fonte: typeof x.fonte === 'string' ? x.fonte : null });
        } catch (e) {}
      });
    } catch (e) { lugares = []; }
    lugares = lugares.slice(0, 30).sort(function (a, b) { return a.desde - b.desde; });
    marcos = marcos.slice(0, 12).sort(function (a, b) { return a.ano - b.ano; });
    fases = fases.slice(0, 5).sort(function (a, b) { return a.de - b.de; });
    estimativas = estimativas.slice(0, 8);
    if (lugares.length < 3) return;

    var de = num(args.de), ate = num(args.ate);
    var anos = lugares.map(function (l) { return l.desde; }).concat(marcos.map(function (m) { return m.ano; }));
    if (de == null) de = Math.min.apply(null, anos);
    if (ate == null) ate = Math.max.apply(null, anos);
    de = Math.round(de); ate = Math.round(ate);
    if (!(ate > de)) { ate = de + 1; }
    var ano = num(args.ano) != null ? Math.round(args.ano) : de;
    ano = Math.max(de, Math.min(ate, ano));

    function faseDe(a) {
      for (var i = 0; i < fases.length; i++) if (a >= fases[i].de && (a < fases[i].ate || (i === fases.length - 1 && a <= fases[i].ate))) return i;
      return -1;
    }
    function rotAno(a) { return a < 0 ? U.ano(a) : 'ano ' + a; }
    function nAno(a) { return a < 0 ? U.ano(a) : String(a); }

    // ---------- a estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-sei' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Ande na régua dos anos. Os pontos acendem no ano do testemunho mais antigo de uma comunidade naquele lugar; o fundo do mapa muda com a situação da fé.'));
    var grade = h('div', { class: 'pc-sei-g' });
    var cMapa = h('div', { class: 'pc-sei-mapa' });
    var cLado = h('div', { class: 'pc-sei-lado' });
    var cRegua = h('div', { class: 'pc-sei-regua' });
    var cBaixo = h('div', { class: 'pc-sei-baixo' });
    grade.appendChild(cMapa); grade.appendChild(cLado); grade.appendChild(cRegua); grade.appendChild(cBaixo);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    var quadro = h('div', { class: 'pc-sei-q' });
    var selo = h('p', { class: 'pc-sei-selo' }, h('span', { class: 'pc-sei-selo-a num' }), h('span', { class: 'pc-sei-selo-f' }));
    cMapa.appendChild(quadro);
    cMapa.appendChild(selo);
    cMapa.appendChild(h('p', { class: 'pc-c-nota pc-sei-mnota' }, 'O mapa serve para situar, não para medir. O ponto marca o testemunho mais antigo, não a chegada.'));

    var caixaFase = h('div', { class: 'pc-sei-fase', 'aria-live': 'polite' });
    var cartao = h('div', { class: 'pc-sei-cartao', 'aria-live': 'polite' });
    var listaM = h('ol', { class: 'pc-sei-marcos' });
    var chips = h('div', { class: 'pc-sei-lug' });

    // ---------- a régua (um controle deslizante desenhado) ----------
    var regua = h('div', { class: 'pc-sei-rq', role: 'slider', tabindex: '0', 'aria-label': 'Ano na régua', 'aria-valuemin': String(de), 'aria-valuemax': String(ate) });
    var btToca = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { if (raf) para(); else toca(); } }, 'Tocar');
    var btAnt = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { pulaMarco(-1); } }, h('span', { 'aria-hidden': 'true' }, '‹ '), 'Marco anterior');
    var btProx = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { pulaMarco(1); } }, 'Próximo marco', h('span', { 'aria-hidden': 'true' }, ' ›'));
    if (reduz) btToca.hidden = true;
    if (!marcos.length) { btAnt.hidden = true; btProx.hidden = true; }
    cRegua.appendChild(regua);
    cRegua.appendChild(h('div', { class: 'pc-c-ctl pc-sei-ctl' }, btToca, btAnt, btProx));

    // ---------- estado ----------
    var largo = false, selL = -1, selM = -1, ultMarco = -1, raf = 0;
    function marcoAte(a) { var k = -1; marcos.forEach(function (m, i) { if (m.ano <= a) k = i; }); return k; }

    // ---------- o mapa ----------
    var mundo = null, falhou = false, larg = 0, M = null;
    function desenhaMapa() {
      U.limpa(quadro); M = null;
      quadro.classList.toggle('pc-sei-semmapa', falhou);
      if (falhou || !mundo || !(larg > 40)) return;
      try {
        var w = larg, alt;
        // recorte: o Mediterrâneo, alargado até caber todos os lugares
        var lat0 = 28, lat1 = 47, lon0 = -8, lon1 = 42;
        lugares.forEach(function (l) { lat0 = Math.min(lat0, l.lat - 2); lat1 = Math.max(lat1, l.lat + 2); lon0 = Math.min(lon0, l.lon - 3); lon1 = Math.max(lon1, l.lon + 3); });
        var cantos = [[lat0, lon0], [lat0, lon1], [lat1, lon0], [lat1, lon1], [lat0, (lon0 + lon1) / 2], [lat1, (lon0 + lon1) / 2]].map(function (p) { return U.projeta(p[0], p[1], mundo.proj); });
        var x0 = Math.min.apply(null, cantos.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, cantos.map(function (p) { return p[0]; }));
        var y0 = Math.min.apply(null, cantos.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, cantos.map(function (p) { return p[1]; }));
        var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lv = x1 - x0, av = y1 - y0;
        // a altura acompanha o recorte (sem sobrar deserto), dentro de uns limites
        alt = Math.round(w * Math.max(largo ? 0.5 : 0.56, Math.min(largo ? 0.72 : 0.86, av / lv)));
        if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
        var vb = [cx - lv / 2, cy - av / 2, lv, av], k = lv / w;
        var px = function (lat, lon) { var p = U.projeta(lat, lon, mundo.proj); return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; };
        var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-sei-svg', role: 'img', 'aria-label': '' });
        svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-sei-mar' }));
        var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
        gm.appendChild(s('path', { d: mundo.terra, class: 'pc-sei-terra', 'vector-effect': 'non-scaling-stroke' }));
        (mundo.rios || []).forEach(function (r) { try { gm.appendChild(s('path', { d: r.d, class: 'pc-sei-rio', 'vector-effect': 'non-scaling-stroke' })); } catch (e) {} });
        svg.appendChild(gm);
        var gp = s('g', { class: 'pc-sei-pts' });
        var pts = lugares.map(function (l, i) {
          var p = px(l.lat, l.lon), g = s('g', { class: 'pc-sei-pt', transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')' });
          g.appendChild(s('circle', { r: 16, class: 'pc-sei-alvo' }));
          g.appendChild(s('circle', { r: 6, class: 'pc-sei-onda' }));
          g.appendChild(s('circle', { r: 2.2, class: 'pc-sei-fantasma' }));
          g.appendChild(s('circle', { r: largo ? 5.5 : 4.8, class: 'pc-sei-bola' }));
          g.addEventListener('click', function () { if (l.desde <= ano) escolheLugar(i); });
          gp.appendChild(g);
          return { g: g, x: p[0], y: p[1] };
        });
        svg.appendChild(gp);
        var gr = s('g', { class: 'pc-sei-rots' });
        svg.appendChild(gr);
        quadro.appendChild(svg);
        M = { svg: svg, pts: pts, gr: gr, w: w, h: alt };
        pintaMapa();
      } catch (e) { if (window.console) console.warn('seita-a-imperio:', e && e.message); }
    }
    function pintaMapa() {
      if (!M) return;
      var f = faseDe(ano), acesos = [];
      quadro.setAttribute('data-fase', String(Math.max(0, f)));
      U.limpa(M.gr);
      var caixas = [];
      function cabe(b) { return b.x0 >= 2 && b.x1 <= M.w - 2 && b.y0 >= 2 && b.y1 <= M.h - 2 && !caixas.some(function (c) { return !(b.x1 < c.x0 || b.x0 > c.x1 || b.y1 < c.y0 || b.y0 > c.y1); }); }
      // pontos primeiro (e as caixas deles, para os rótulos não taparem)
      M.pts.forEach(function (p, i) {
        var l = lugares[i], on = l.desde <= ano;
        p.g.setAttribute('data-estado', on ? (i === selL ? 'sel' : 'aceso') : 'apagado');
        if (on) { acesos.push(l.nome); caixas.push({ x0: p.x - 6, x1: p.x + 6, y0: p.y - 6, y1: p.y + 6 }); }
      });
      // rótulos: o escolhido sempre, os outros se couberem (os mais antigos primeiro)
      var ordem = M.pts.map(function (p, i) { return i; }).filter(function (i) { return lugares[i].desde <= ano; });
      ordem.sort(function (a, b) { return (b === selL) - (a === selL) || lugares[a].desde - lugares[b].desde; });
      ordem.forEach(function (i) {
        var p = M.pts[i], nome = lugares[i].nome, tw = nome.length * 6.7 + 4, th = 14;
        var tenta = [[p.x + 9, p.y - 7, 'start'], [p.x - 9 - tw, p.y - 7, 'end'], [p.x - tw / 2, p.y - 22, 'middle'], [p.x - tw / 2, p.y + 9, 'middle']];
        for (var t = 0; t < tenta.length; t++) {
          var b = { x0: tenta[t][0], x1: tenta[t][0] + tw, y0: tenta[t][1], y1: tenta[t][1] + th };
          if (cabe(b) || (i === selL && t === tenta.length - 1)) {
            caixas.push(b);
            var tx = tenta[t][2] === 'start' ? b.x0 : tenta[t][2] === 'end' ? b.x1 : (b.x0 + b.x1) / 2;
            M.gr.appendChild(s('text', { x: tx.toFixed(1), y: (b.y0 + 11).toFixed(1), 'text-anchor': tenta[t][2], class: 'pc-sei-rot pc-c-halo' + (i === selL ? ' pc-c-forte' : '') }, nome));
            break;
          }
        }
      });
      M.svg.setAttribute('aria-label', 'Mapa do Mediterrâneo em ' + rotAno(ano) + (f >= 0 ? ', fase: ' + fases[f].nome : '') + '. ' + (acesos.length ? 'Lugares com testemunho até aqui: ' + acesos.join(', ') + '.' : 'Nenhum lugar aceso ainda.') + ' O mapa serve para situar, não para medir.');
    }

    // ---------- a régua ----------
    var RG = null;
    function desenhaRegua() {
      U.limpa(regua); RG = null;
      var w = Math.round(regua.getBoundingClientRect().width);
      if (!(w > 60)) return;
      var H = 96, m0 = 16, m1 = 16, eixo = 52;
      var X = function (a) { return m0 + (a - de) / (ate - de) * (w - m0 - m1); };
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, class: 'pc-sei-rsvg', 'aria-hidden': 'true', focusable: 'false' });
      // faixas das fases, com o nome dentro quando cabe
      fases.forEach(function (f, i) {
        var a = X(Math.max(de, f.de)), b = X(Math.min(ate, f.ate));
        if (b <= a) return;
        svg.appendChild(s('rect', { x: a.toFixed(1), y: eixo + 6, width: (b - a).toFixed(1), height: 16, class: 'pc-sei-faixa pc-sei-faixa-' + Math.min(i, 4) }));
        if (b - a > f.nome.length * 6.4 + 8) svg.appendChild(s('text', { x: ((a + b) / 2).toFixed(1), y: eixo + 18, 'text-anchor': 'middle', class: 'pc-sei-frot' }, f.nome));
      });
      svg.appendChild(s('line', { x1: m0, x2: w - m1, y1: eixo, y2: eixo, class: 'pc-sei-eixo' }));
      // marcas de 50 em 50 anos
      var passo = (ate - de) > 600 ? 100 : (ate - de) > 160 ? 50 : 10;
      for (var a = Math.ceil(de / passo) * passo; a <= ate; a += passo) {
        svg.appendChild(s('line', { x1: X(a).toFixed(1), x2: X(a).toFixed(1), y1: eixo - 4, y2: eixo + 4, class: 'pc-sei-tick' }));
        if (w > 500 || a % (passo * 2) === 0) svg.appendChild(s('text', { x: X(a).toFixed(1), y: H - 4, 'text-anchor': 'middle', class: 'pc-sei-trot num' }, a < 0 ? U.ano(a) : String(a)));
      }
      // o testemunho de cada lugar: um tracinho no eixo
      lugares.forEach(function (l) { if (l.desde >= de && l.desde <= ate) svg.appendChild(s('line', { x1: X(l.desde).toFixed(1), x2: X(l.desde).toFixed(1), y1: eixo - 3, y2: eixo + 3, class: 'pc-sei-dl' })); });
      // marcos: losangos acima do eixo, o ano em cima, em duas fileiras; o rótulo que não cabe fica só no cartão
      var fim = [-99, -99];
      var mEls = marcos.map(function (m, i) {
        var x = X(Math.max(de, Math.min(ate, m.ano)));
        var g = s('g', { class: 'pc-sei-m' });
        g.appendChild(s('path', { d: 'M' + x.toFixed(1) + ' ' + (eixo - 15) + 'l6 6l-6 6l-6 -6z', class: 'pc-sei-mlos' }));
        var rot = String(m.quando && m.quando.length <= 7 ? m.quando : m.ano), tw = rot.length * 6.6 + 6;
        var lin = x - tw / 2 > fim[1] ? 1 : x - tw / 2 > fim[0] ? 0 : -1;
        if (lin >= 0) {
          fim[lin] = x + tw / 2;
          g.appendChild(s('text', { x: Math.max(tw / 2, Math.min(w - tw / 2, x)).toFixed(1), y: lin === 1 ? 26 : 12, 'text-anchor': 'middle', class: 'pc-sei-mrot num' }, rot));
        }
        svg.appendChild(g);
        return { g: g, x: x };
      });
      var cur = s('g', { class: 'pc-sei-cur' });
      cur.appendChild(s('line', { x1: 0, x2: 0, y1: 4, y2: eixo + 24, class: 'pc-sei-curl' }));
      cur.appendChild(s('circle', { cx: 0, cy: eixo, r: 9, class: 'pc-sei-curb' }));
      svg.appendChild(cur);
      regua.appendChild(svg);
      RG = { X: X, w: w, m0: m0, m1: m1, cur: cur, mEls: mEls };
      pintaRegua();
    }
    function pintaRegua() {
      regua.setAttribute('aria-valuenow', String(ano));
      var f = faseDe(ano);
      regua.setAttribute('aria-valuetext', rotAno(ano) + (f >= 0 ? ', ' + fases[f].nome : ''));
      if (!RG) return;
      RG.cur.setAttribute('transform', 'translate(' + RG.X(ano).toFixed(1) + ' 0)');
      RG.mEls.forEach(function (e, i) { e.g.setAttribute('data-estado', i === selM ? 'sel' : marcos[i].ano <= ano ? 'passou' : ''); });
    }
    function anoDoX(x) {
      if (!RG) return ano;
      var b = regua.getBoundingClientRect(), t = (x - b.left - RG.m0) / (RG.w - RG.m0 - RG.m1);
      return Math.round(de + Math.max(0, Math.min(1, t)) * (ate - de));
    }
    var arrasta = false;
    regua.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0) return;
      para();
      // perto de um marco (na faixa de cima): escolhe o marco
      if (RG) {
        var b = regua.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
        if (y < 44) for (var i = 0; i < RG.mEls.length; i++) if (Math.abs(RG.mEls[i].x - x) < 14) { escolheMarco(i); return; }
      }
      arrasta = true;
      try { regua.setPointerCapture(ev.pointerId); } catch (e) {}
      vaiAno(anoDoX(ev.clientX));
    });
    regua.addEventListener('pointermove', function (ev) { if (arrasta) vaiAno(anoDoX(ev.clientX)); });
    regua.addEventListener('pointerup', function () { arrasta = false; });
    regua.addEventListener('pointercancel', function () { arrasta = false; });
    regua.addEventListener('keydown', function (ev) {
      var k = ev.key, a = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') a = ano + 1;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') a = ano - 1;
      else if (k === 'PageUp') a = ano + 10;
      else if (k === 'PageDown') a = ano - 10;
      else if (k === 'Home') a = de;
      else if (k === 'End') a = ate;
      if (a == null) return;
      ev.preventDefault(); para(); vaiAno(a);
    });

    // ---------- mudar de ano ----------
    function vaiAno(a, deMarco) {
      a = Math.max(de, Math.min(ate, Math.round(a)));
      var faseAntes = faseDe(ano);
      ano = a;
      if (!deMarco) {
        var m = marcoAte(ano);
        if (m !== ultMarco) { ultMarco = m; selM = m; if (selL < 0 || lugares[selL].desde > ano) { selL = -1; poeCartao(); } }
        if (selL >= 0 && lugares[selL].desde > ano) { selL = -1; poeCartao(); }
      }
      selo.firstChild.textContent = rotAno(ano);
      var f = faseDe(ano);
      selo.lastChild.textContent = f >= 0 ? fases[f].nome : '';
      selo.lastChild.hidden = f < 0;
      if (f !== faseAntes || !caixaFase.firstChild) poeFase(f);
      pintaMapa(); pintaRegua(); poeChips();
    }
    function escolheMarco(i) {
      para();
      selM = i; selL = -1; ultMarco = i;
      vaiAno(marcos[i].ano, true);
      poeCartao();
      U.anuncia(marcos[i].titulo);
    }
    function pulaMarco(d) {
      if (!marcos.length) return;
      var i;
      if (d > 0) { i = 0; while (i < marcos.length && marcos[i].ano <= ano && !(selM < 0 && marcos[i].ano === ano)) i++; if (selM >= 0 && marcos[selM].ano === ano) i = selM + 1; }
      else { i = marcos.length - 1; while (i >= 0 && marcos[i].ano >= ano) i--; if (selM >= 0 && marcos[selM].ano === ano) i = selM - 1; }
      if (i < 0 || i >= marcos.length) return;
      if (reduz) { escolheMarco(i); return; }
      // anda até o marco (curto)
      para();
      var a0 = ano, a1 = marcos[i].ano, t0 = performance.now(), dur = Math.min(900, 300 + Math.abs(a1 - a0) * 4);
      raf = requestAnimationFrame(function passo(t) {
        var f = Math.min(1, (t - t0) / dur); f = f * f * (3 - 2 * f);
        vaiAno(a0 + (a1 - a0) * f, true);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else { raf = 0; escolheMarco(i); }
      });
    }
    function escolheLugar(i) {
      para();
      selL = i; selM = -1;
      pintaMapa(); pintaRegua(); poeChips(); poeCartao();
      U.anuncia(lugares[i].nome);
    }
    function toca() {
      if (reduz) return;
      if (ano >= ate) vaiAno(de);
      var a0 = ano, t0 = performance.now(), vel = (ate - de) / 14000;
      btToca.textContent = 'Pausar';
      raf = requestAnimationFrame(function passo(t) {
        var a = a0 + (t - t0) * vel;
        vaiAno(a);
        if (a < ate && el.isConnected) raf = requestAnimationFrame(passo); else para();
      });
    }
    function para() { if (raf) cancelAnimationFrame(raf); raf = 0; btToca.textContent = 'Tocar'; }

    // ---------- textos ----------
    function poeFase(f) {
      U.limpa(caixaFase);
      if (!fases.length) { caixaFase.hidden = true; return; }
      caixaFase.hidden = false;
      if (f < 0) { caixaFase.appendChild(h('p', { class: 'pc-sei-fn' }, 'Fora das faixas da régua')); return; }
      caixaFase.setAttribute('data-fase', String(Math.min(f, 4)));
      caixaFase.appendChild(h('p', { class: 'pc-c-k' }, 'Situação ' + (f + 1) + ' de ' + fases.length + ' · de ' + nAno(fases[f].de) + ' a ' + nAno(fases[f].ate)));
      caixaFase.appendChild(h('p', { class: 'pc-sei-fn' }, fases[f].nome));
      if (fases[f].texto) caixaFase.appendChild(h('p', { class: 'pc-sei-fx' }, fases[f].texto));
    }
    function poeCartao() {
      U.limpa(cartao);
      if (selL >= 0) {
        var l = lugares[selL], f = fonteDe(dados, l.fonte);
        cartao.appendChild(h('p', { class: 'pc-c-k' }, 'Lugar'));
        cartao.appendChild(h('p', { class: 'pc-sei-ct' }, l.nome));
        cartao.appendChild(h('p', { class: 'pc-sei-cq' }, 'Testemunho mais antigo: ' + (l.quando || rotAno(l.desde))));
        if (l.nota) cartao.appendChild(h('p', { class: 'pc-sei-cx' }, l.nota));
        if (f) cartao.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      } else if (selM >= 0) {
        var m = marcos[selM], fm = fonteDe(dados, m.fonte);
        cartao.appendChild(h('p', { class: 'pc-c-k' }, 'Marco ' + (selM + 1) + ' de ' + marcos.length + ' · ' + (m.quando || rotAno(m.ano))));
        cartao.appendChild(h('p', { class: 'pc-sei-ct' }, m.titulo));
        if (m.texto) cartao.appendChild(h('p', { class: 'pc-sei-cx' }, m.texto));
        if (fm) cartao.appendChild(U.fonte(fm.titulo || 'fonte', fm.url));
      } else {
        cartao.appendChild(h('p', { class: 'pc-sei-cv' }, marcos.length ? 'Escolha um marco ou toque num ponto aceso do mapa.' : 'Toque num ponto aceso do mapa.'));
      }
      Array.prototype.forEach.call(listaM.children, function (li, i) { var b = li.firstChild; if (b) b.setAttribute('aria-pressed', i === selM && selL < 0 ? 'true' : 'false'); });
    }
    function poeChips() {
      U.limpa(chips);
      var on = lugares.map(function (l, i) { return i; }).filter(function (i) { return lugares[i].desde <= ano; });
      chips.appendChild(h('p', { class: 'pc-c-k' }, 'Lugares com testemunho até ' + rotAno(ano) + ': ' + on.length + ' de ' + lugares.length + ' da lista'));
      var cx = h('div', { class: 'pc-sei-chips' });
      on.forEach(function (i) {
        cx.appendChild(h('button', { type: 'button', class: 'chip pc-sei-chip', 'aria-pressed': i === selL ? 'true' : 'false', onclick: function () { escolheLugar(i); } }, lugares[i].nome, h('span', { class: 'pc-sei-chip-a num' }, lugares[i].quando || String(lugares[i].desde))));
      });
      if (!on.length) cx.appendChild(h('p', { class: 'fraco pequeno' }, 'Nenhum ainda: ande na régua.'));
      chips.appendChild(cx);
    }
    marcos.forEach(function (m, i) {
      try {
        listaM.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-sei-mbt', 'aria-pressed': 'false', onclick: function () { escolheMarco(i); } },
          h('span', { class: 'pc-sei-mbt-a num' }, m.quando || rotAno(m.ano)), h('span', { class: 'pc-sei-mbt-t' }, m.titulo))));
      } catch (e) {}
    });

    // o que se estima (texto, com autor)
    var est = null;
    if (estimativas.length) {
      est = h('div', { class: 'pc-sei-est' }, h('p', { class: 'pc-c-k' }, 'O que se estima'));
      var ul = h('ul', null);
      estimativas.forEach(function (e) {
        var f = fonteDe(dados, e.fonte);
        ul.appendChild(h('li', null, (e.ano != null ? 'Por volta de ' + nAno(e.ano) + ': ' : '') + e.valor + ', segundo ' + e.de_quem + '.', f ? h('span', { class: 'pc-sei-estf' }, ' ', U.link(f.titulo || 'fonte', f.url)) : null));
      });
      est.appendChild(ul);
    }

    // ---------- arrumar conforme a largura ----------
    function arruma() {
      U.limpa(cLado); U.limpa(cBaixo);
      if (largo) {
        cLado.appendChild(caixaFase);
        if (marcos.length) cLado.appendChild(h('p', { class: 'pc-c-k pc-sei-mk' }, 'Marcos'));
        if (marcos.length) cLado.appendChild(listaM);
        cLado.appendChild(cartao);
        cBaixo.appendChild(chips);
        if (est) cBaixo.appendChild(est);
      } else {
        cBaixo.appendChild(cartao);
        cBaixo.appendChild(caixaFase);
        cBaixo.appendChild(chips);
        if (est) cBaixo.appendChild(est);
      }
      cLado.hidden = !largo;
    }

    U.aoMedir(raiz, function (w) {
      var antes = largo;
      largo = w >= 820;
      raiz.classList.toggle('pc-largo', largo);
      if (antes !== largo || !cBaixo.firstChild) { arruma(); desenhaMapa(); }
      desenhaRegua();
    });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenhaMapa(); });
    U.aoMedir(regua, function () { desenhaRegua(); });
    ultMarco = marcoAte(ano); selM = ultMarco;
    vaiAno(ano, true);
    poeFase(faseDe(ano));
    poeCartao();

    // gêmeo em texto e nota
    raiz.appendChild(U.tabela('Ver os lugares e os marcos em texto', ['Ano', 'Lugar ou marco', 'O que a fonte diz'],
      lugares.map(function (l) { return { a: l.desde, l: [l.quando || String(l.desde), l.nome, l.nota] }; })
        .concat(marcos.map(function (m) { return { a: m.ano, l: [m.quando || String(m.ano), 'Marco: ' + m.titulo, m.texto] }; }))
        .sort(function (a, b) { return a.a - b.a; }).map(function (x) { return x.l; })));

    return APRENDIZ.dados('mundo').then(function (m) { mundo = m; desenhaMapa(); }, function () { falhou = true; desenhaMapa(); });
  });
})();
