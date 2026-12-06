// Cena "cinco-vozes" (U4, Cinco vozes, nenhuma carta): uma régua de anos com uma faixa por voz.
// Arrastar o cursor acende quem estava vivo (ou ativo) naquele ano; datas incertas saem esfumadas e,
// perto das pontas, a faixa diz "talvez". Se os nós do atlas têm lugar, um mapa em tira mostra onde cada voz estava.
// A peça NÃO inventa data: o começo e o fim de cada faixa chegam pelos args, que a pesquisa preenche com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "de": -800, "ate": -200,                  (a régua, anos com sinal; negativo = a.C.)
//     "ano": -500,                              (opcional: onde o cursor começa)
//     "faixas": [                               (2 a 8)
//       { "no": "budismo",                      (id de nó do atlas: dá o lugar no mapa; opcional)
//         "nome": "o Buda",                     (rótulo; obrigatório)
//         "inicio": -480, "fim": -400,          (anos com sinal; obrigatórios)
//         "incerto": true,                      (opcional: pontas esfumadas e "talvez")
//         "margem": 40,                         (opcional: quantos anos de incerteza em cada ponta)
//         "quando_txt": "c. 480 a 400 a.C.",    (opcional: a data como a fonte escreve)
//         "lugar": "Bodh Gaya", "lat": 24.7, "lon": 85 }   (opcionais: senão vêm do nó do atlas)
//     ],
//     "mapa": true,                             (opcional; false tira o mapa)
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo:
//   { "de": -800, "ate": -200, "faixas": [ { "no": "confucio", "nome": "Confúcio", "inicio": -551, "fim": -479 },
//     { "no": "heraclito", "nome": "Heráclito", "inicio": -535, "fim": -475, "incerto": true } ], "fonte": "s1" }
// Sem faixas válidas (2 ou mais), a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : (typeof v === 'string' && /^-?\d{1,6}$/.test(v) ? +v : null); }

  APRENDIZ.peca('cinco-vozes', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, id = 'pc-cinco-' + (++serie);
    var de = num(args.de), ate = num(args.ate);
    var porNo = {};
    try { (dados && dados.atlas && dados.atlas.nos || []).forEach(function (n) { porNo[n.id] = n; }); } catch (e) {}
    var faixas = [];
    (Array.isArray(args.faixas) ? args.faixas : []).slice(0, 8).forEach(function (f) {
      try {
        var i = num(f.inicio), fi = num(f.fim);
        if (!f || !f.nome || i == null || fi == null) return;
        if (fi < i) { var t = i; i = fi; fi = t; }
        var n = U.idOk(f.no) ? porNo[f.no] : null;
        var lat = num(f.lat), lon = num(f.lon);
        if ((lat == null || lon == null) && n && isFinite(n.lat) && isFinite(n.lon)) { lat = n.lat; lon = n.lon; }
        var m = num(f.margem);
        faixas.push({ nome: txt(f.nome), inicio: i, fim: fi, incerto: !!f.incerto, margem: m != null && m > 0 ? m : null,
          quando: txt(f.quando_txt), lugar: txt(f.lugar || (n && n.lugar) || ''), lat: lat, lon: lon, no: n ? n.id : null, dom: n ? n.dominio : null });
      } catch (e) {}
    });
    if (faixas.length < 2) return;
    if (de == null) de = Math.min.apply(null, faixas.map(function (f) { return f.inicio; }));
    if (ate == null) ate = Math.max.apply(null, faixas.map(function (f) { return f.fim; }));
    if (ate <= de) return;
    var reduz = !!U.reduz;
    var ano = num(args.ano);
    if (ano == null || ano < de || ano > ate) ano = Math.round((de + ate) / 2 / 10) * 10;

    var raiz = h('div', { class: 'pc-c pc-cinco' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, 'Arraste pela régua: acendem as vozes daquele ano. Ponta esfumada é data incerta.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-cinco-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    var caixaRegua = h('div', { class: 'pc-cinco-regua' });
    var caixaMapa = h('div', { class: 'pc-cinco-mapa' });
    quadro.appendChild(caixaRegua);
    quadro.appendChild(caixaMapa);

    // painel: o ano, o controle e quem está aceso
    var anoEl = h('p', { class: 'pc-cinco-ano num' });
    var atrasEl = h('p', { class: 'pc-cinco-atras' });
    var faixaRange = h('input', { type: 'range', class: 'pc-c-range', min: de, max: ate, step: 1, value: ano, 'aria-label': 'Ano', 'aria-valuetext': U.ano(ano) });
    var menos = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': '10 anos antes', onclick: function () { poe(ano - 10, true); } }, '‹');
    var mais = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': '10 anos depois', onclick: function () { poe(ano + 10, true); } }, '›');
    var tocar = reduz ? null : h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { passeio(); } }, '▶ Passar os anos');
    var lista = h('ul', { class: 'pc-cinco-lista' });
    var vivo = h('p', { class: 'so-leitor', 'aria-live': 'polite' });
    painel.appendChild(anoEl);
    painel.appendChild(atrasEl);
    painel.appendChild(h('div', { class: 'pc-cinco-ctl' }, menos, faixaRange, mais));
    if (tocar) painel.appendChild(h('div', { class: 'pc-c-ctl' }, tocar));
    painel.appendChild(lista);
    painel.appendChild(vivo);

    function estado(f, a) {
      if (a < f.inicio || a > f.fim) return 'fora';
      if (!f.incerto) return 'aceso';
      var m = f.margem != null ? f.margem : (f.fim - f.inicio) * 0.18;
      return (a - f.inicio < m || f.fim - a < m) ? 'talvez' : 'aceso';
    }

    // ---------- a régua ----------
    var R = null; // { svg, x, cursor, barras, rotulos, w }
    function desenhaRegua(w) {
      U.limpa(caixaRegua);
      var estreito = w < 560;
      var esq = estreito ? 12 : Math.min(190, Math.max(130, w * 0.22)), dir = 18, topo = 34, lin = estreito ? 50 : 44;
      var alt = topo + faixas.length * lin + 16;
      var x = U.escala(de, ate, esq, w - dir);
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-cinco-svg', role: 'img',
        'aria-label': 'Régua de ' + U.ano(de) + ' a ' + U.ano(ate) + ' com ' + faixas.length + ' faixas: ' + faixas.map(function (f) { return f.nome + (f.quando ? ', ' + f.quando : ''); }).join('; ') + '.' });
      var defs = s('defs');
      svg.appendChild(defs);
      // marcas a cada século (ou meio século, se a régua for curta)
      var passo = (ate - de) > 400 ? 100 : 50;
      var g0 = Math.ceil(de / passo) * passo;
      for (var a = g0; a <= ate; a += passo) {
        var xx = x(a);
        svg.appendChild(s('line', { x1: xx, x2: xx, y1: topo - 6, y2: alt - 10, class: 'pc-cinco-grade' }));
        var anc = xx > w - dir - 30 ? 'end' : (xx < esq + 20 && estreito ? 'start' : 'middle');
        if (!estreito || ((a - g0) / passo) % 2 === 0) svg.appendChild(s('text', { x: anc === 'end' ? Math.min(xx + 6, w - 2) : xx, y: topo - 12, 'text-anchor': anc, class: 'pc-cinco-eixo' }, U.ano(a)));
      }
      var barras = [], rotulos = [];
      faixas.forEach(function (f, k) {
        var y = topo + k * lin, by = estreito ? y + 24 : y + 13;
        var x0 = x(Math.max(de, f.inicio)), x1 = x(Math.min(ate, f.fim)), larg = Math.max(4, x1 - x0);
        var g = s('g', { class: 'pc-cinco-f' });
        var alvoMask = null;
        if (f.incerto) {
          var m = f.margem != null ? f.margem / Math.max(1, f.fim - f.inicio) : 0.18;
          m = Math.max(0.06, Math.min(0.45, m));
          var gr = s('linearGradient', { id: id + '-g' + k, x1: 0, x2: 1, y1: 0, y2: 0 });
          [[0, 0.12], [m, 1], [1 - m, 1], [1, 0.12]].forEach(function (p) { gr.appendChild(s('stop', { offset: p[0], 'stop-opacity': p[1], class: 'pc-cinco-st' })); });
          var mk = s('mask', { id: id + '-m' + k, maskContentUnits: 'objectBoundingBox', class: 'pc-cinco-mask' }, s('rect', { x: 0, y: 0, width: 1, height: 1, fill: 'url(#' + id + '-g' + k + ')' }));
          defs.appendChild(gr); defs.appendChild(mk);
          alvoMask = 'url(#' + id + '-m' + k + ')';
        }
        var gb = s('g', { mask: alvoMask });
        gb.appendChild(s('rect', { x: x0, y: by, width: larg, height: 14, rx: 7, class: 'pc-cinco-base' }));
        var luz = s('rect', { x: x0, y: by, width: larg, height: 14, rx: 7, class: 'pc-cinco-luz' });
        gb.appendChild(luz);
        g.appendChild(gb);
        if (f.incerto) g.appendChild(s('rect', { x: x0 - 1, y: by - 1, width: larg + 2, height: 16, rx: 8, class: 'pc-cinco-tracejado' }));
        var rx = estreito ? 0 : esq - 12, ry = estreito ? y + 15 : y + 24;
        var rot = s('text', { x: estreito ? 0 : rx, y: ry, 'text-anchor': estreito ? 'start' : 'end', class: 'pc-cinco-nome' }, f.nome);
        g.appendChild(rot);
        svg.appendChild(g);
        barras.push(g); rotulos.push(rot);
      });
      var cursor = s('g', { class: 'pc-cinco-cursor' });
      cursor.appendChild(s('line', { x1: 0, x2: 0, y1: topo - 2, y2: alt - 6, class: 'pc-cinco-cur-l' }));
      cursor.appendChild(s('circle', { cx: 0, cy: topo - 2, r: 6, class: 'pc-cinco-cur-p' }));
      svg.appendChild(cursor);
      caixaRegua.appendChild(svg);
      R = { svg: svg, x: x, cursor: cursor, barras: barras, w: w, esq: esq, dir: dir };
      // arrastar na régua
      function deX(ev) {
        var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        var ctm = svg.getScreenCTM(); if (!ctm) return null;
        var p = pt.matrixTransform(ctm.inverse());
        return de + (Math.max(esq, Math.min(w - dir, p.x)) - esq) / (w - dir - esq) * (ate - de);
      }
      var arrastando = false;
      svg.addEventListener('pointerdown', function (ev) { var a = deX(ev); if (a == null) return; arrastando = true; para(); poe(Math.round(a), false); });
      svg.addEventListener('pointermove', function (ev) { if (!arrastando && !(ev.pointerType === 'mouse' && ev.buttons)) return; var a = deX(ev); if (a != null) poe(Math.round(a), false); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { svg.addEventListener(t, function () { if (arrastando) { arrastando = false; fala(); } }); });
      pinta();
    }

    // ---------- o mapa em tira ----------
    var M = null;
    var comMapa = args.mapa !== false && faixas.filter(function (f) { return f.lat != null && f.lon != null; }).length >= 2;
    function desenhaMapa(w, mundo) {
      U.limpa(caixaMapa);
      if (!mundo || !mundo.terra || !(w > 40)) return;
      var pts = faixas.map(function (f) { return f.lat != null && f.lon != null ? U.projeta(f.lat, f.lon, mundo.proj) : null; });
      var vx = pts.filter(Boolean).map(function (p) { return p[0]; }), vy = pts.filter(Boolean).map(function (p) { return p[1]; });
      var x0 = Math.min.apply(null, vx), x1 = Math.max.apply(null, vx), y0 = Math.min.apply(null, vy), y1 = Math.max.apply(null, vy);
      var largV = Math.max(60, x1 - x0) * 1.25, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var prop = w < 560 ? 0.55 : 0.36;
      var altV = Math.max((y1 - y0) * 1.6, largV * prop);
      largV = Math.max(largV, altV / prop);
      var vb = [cx - largV / 2, cy - altV / 2, largV, altV];
      var alt = Math.round(w * altV / largV);
      var k = largV / w; // unidades do mapa por pixel
      function px(p) { return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; }
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-cinco-msvg', role: 'img',
        'aria-label': 'Mapa: ' + faixas.filter(function (f) { return f.lugar; }).map(function (f) { return f.nome + ' em ' + f.lugar; }).join('; ') + '. O mapa serve para situar, não para medir.' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-cinco-mar' }));
      var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
      gm.appendChild(s('path', { d: mundo.terra, class: 'pc-cinco-terra', 'vector-effect': 'non-scaling-stroke' }));
      (mundo.rios || []).forEach(function (r) { gm.appendChild(s('path', { d: r.d, class: 'pc-cinco-rio', 'vector-effect': 'non-scaling-stroke' })); });
      svg.appendChild(gm);
      var pontos = [], caixas = [];
      // rótulos sem se encostar: de cima para baixo, cada um procura um lugar livre (à direita, à esquerda, abaixo)
      var ordem = faixas.map(function (f, i) { return i; }).filter(function (i) { return pts[i]; }).sort(function (a, b) { return pts[a][1] - pts[b][1]; });
      var rot = {};
      ordem.forEach(function (i) {
        var p = px(pts[i]), lw = faixas[i].nome.length * 6.9 + 6, lh = 16;
        var tent = [[p[0] + 9, p[1] - 11, 'start'], [p[0] - 9 - lw, p[1] - 11, 'end'], [p[0] + 9, p[1] + 6, 'start'], [p[0] - 9 - lw, p[1] + 6, 'end'], [p[0] + 9, p[1] - 28, 'start'], [p[0] + 9, p[1] + 23, 'start']];
        var esc = tent[0];
        for (var t2 = 0; t2 < tent.length; t2++) {
          var c = tent[t2], cx0 = Math.max(2, Math.min(w - lw - 2, c[0]));
          var bate = caixas.some(function (b) { return cx0 < b[0] + b[2] && cx0 + lw > b[0] && c[1] < b[1] + b[3] && c[1] + lh > b[1]; });
          if (!bate) { esc = [cx0, c[1], c[2]]; break; }
        }
        var bx = Math.max(2, Math.min(w - lw - 2, esc[0]));
        caixas.push([bx, esc[1], lw, lh]);
        rot[i] = [bx, esc[1] + 12];
      });
      faixas.forEach(function (f, i) {
        var p0 = pts[i]; if (!p0) { pontos.push(null); return; }
        var p = px(p0);
        var g = s('g', { class: 'pc-cinco-pt' });
        g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 12, class: 'pc-cinco-aura' }));
        g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, class: 'pc-cinco-ponto' }));
        g.appendChild(s('text', { x: rot[i][0].toFixed(1), y: rot[i][1].toFixed(1), class: 'pc-cinco-mrot pc-c-halo' }, f.nome));
        svg.appendChild(g);
        pontos.push(g);
      });
      caixaMapa.appendChild(svg);
      caixaMapa.appendChild(h('p', { class: 'pc-c-nota' }, 'O mapa serve para situar, não para medir.'));
      M = { pontos: pontos };
      pinta();
    }

    // ---------- pintar o ano ----------
    function pinta() {
      var est = faixas.map(function (f) { return estado(f, ano); });
      if (R) {
        var xx = R.x(ano);
        R.cursor.setAttribute('transform', 'translate(' + xx.toFixed(1) + ' 0)');
        R.barras.forEach(function (g, k) { g.setAttribute('data-estado', est[k]); });
      }
      if (M) M.pontos.forEach(function (g, k) { if (g) g.setAttribute('data-estado', est[k]); });
      anoEl.textContent = U.ano(ano);
      atrasEl.textContent = U.atras(ano);
      faixaRange.value = String(ano);
      faixaRange.setAttribute('aria-valuetext', U.ano(ano));
      U.limpa(lista);
      var ordem = faixas.map(function (f, k) { return k; }).sort(function (a, b) {
        var p = { aceso: 0, talvez: 1, fora: 2 };
        return p[est[a]] - p[est[b]] || a - b;
      });
      ordem.forEach(function (k) {
        var f = faixas[k], e = est[k];
        lista.appendChild(h('li', { 'data-estado': e },
          h('span', { class: 'pc-cinco-marca', 'aria-hidden': 'true' }),
          h('span', { class: 'pc-cinco-li-n' }, f.nome),
          h('span', { class: 'pc-cinco-li-e' }, e === 'aceso' ? 'neste ano' : e === 'talvez' ? 'talvez: data incerta' : (ano < f.inicio ? 'ainda não' : 'já não')),
          f.quando || f.lugar ? h('span', { class: 'pc-cinco-li-q' }, [f.quando, f.lugar].filter(Boolean).join(' · ')) : null));
      });
    }
    function fala() {
      var ac = faixas.filter(function (f) { return estado(f, ano) !== 'fora'; }).map(function (f) { return f.nome + (estado(f, ano) === 'talvez' ? ' (talvez)' : ''); });
      vivo.textContent = U.ano(ano) + ': ' + (ac.length ? ac.join(', ') : 'nenhuma das vozes') + '.';
    }
    function poe(a, falar) {
      ano = Math.max(de, Math.min(ate, Math.round(a)));
      pinta();
      if (falar) fala();
    }
    faixaRange.addEventListener('input', function () { para(); poe(+faixaRange.value, false); });
    faixaRange.addEventListener('change', function () { fala(); });

    var raf = 0;
    function para() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function passeio() {
      para();
      var t0 = performance.now(), dur = 6000, a0 = de;
      function passo(t) {
        var f = Math.min(1, (t - t0) / dur);
        poe(a0 + (ate - a0) * f, false);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else { raf = 0; fala(); }
      }
      raf = requestAnimationFrame(passo);
    }

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    var mundoP = comMapa ? APRENDIZ.dados('mundo').catch(function () { return null; }) : Promise.resolve(null);
    var ultimoMundo = null;
    U.aoMedir(quadro, function (w) {
      if (w < 40) return;
      try { desenhaRegua(w - 2); } catch (e) { if (window.console) console.warn('cinco-vozes:', e); }
      if (ultimoMundo) try { desenhaMapa(w - 2, ultimoMundo); } catch (e) {}
    });
    pinta();

    // gêmeo em texto e fonte
    raiz.appendChild(U.tabela('Ver as datas em texto', ['Voz', 'Começo', 'Fim', 'Como a fonte diz', 'Onde'], faixas.map(function (f) {
      return [f.nome, U.ano(f.inicio), U.ano(f.fim), f.quando + (f.incerto ? (f.quando ? ' ' : '') + '(incerta)' : ''), f.lugar];
    })));
    var fo = fonteDe(dados, args.fonte);
    if (fo) raiz.appendChild(U.fonte(fo.titulo || 'fonte', fo.url));

    return mundoP.then(function (mundo) {
      if (!mundo) return;
      ultimoMundo = mundo;
      try { desenhaMapa(Math.round(quadro.getBoundingClientRect().width) - 2, mundo); } catch (e) {}
    });
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
