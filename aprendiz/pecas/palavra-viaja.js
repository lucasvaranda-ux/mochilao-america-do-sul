// Cena "palavra-viaja" (U7, A língua que ninguém decidiu): uma palavra anda no mapa e muda de forma a cada parada.
// A pessoa escolhe a palavra; a viagem pode ser tocada inteira ou passo a passo.
// A peça NÃO inventa etimologia: cada forma, língua, lugar e data chegam pelos args, que a pesquisa preenche
// só com palavras de etimologia conferida (dicionário etimológico), uma fonte por palavra.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "palavras": [                                      (1 a 8)
//       { "palavra": "noite",                            (a palavra de hoje; obrigatória)
//         "paradas": [                                   (2 a 8, da mais antiga para a de hoje)
//           { "forma": "nocte",                          (obrigatória)
//             "lingua": "latim",
//             "lugar": "Roma", "lat": 41.9, "lon": 12.5, (sem lat e lon, a parada fica só na lista)
//             "quando_txt": "séc. I a.C." } ],
//         "nota": "uma frase sobre a viagem (opcional)",
//         "fonte": "id de uma fonte da unidade" }
//     ]
//   }
// Exemplo:
//   { "palavras": [ { "palavra": "noite", "paradas": [ { "forma": "nocte", "lingua": "latim", "lugar": "Roma", "lat": 41.9, "lon": 12.5 },
//     { "forma": "noite", "lingua": "português", "lugar": "Lisboa", "lat": 38.7, "lon": -9.1 } ], "fonte": "s3" } ] }
// Sem nenhuma palavra com 2 paradas, a peça some. O mapa serve para situar, não para medir.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }

  APRENDIZ.peca('palavra-viaja', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var palavras = [];
    (Array.isArray(args.palavras) ? args.palavras : []).slice(0, 8).forEach(function (p) {
      try {
        if (!p || !p.palavra || !Array.isArray(p.paradas)) return;
        var par = p.paradas.filter(function (x) { return x && x.forma; }).slice(0, 8).map(function (x) {
          var lat = num(x.lat), lon = num(x.lon);
          return { forma: txt(x.forma), lingua: txt(x.lingua), lugar: txt(x.lugar), quando: txt(x.quando_txt), lat: lat, lon: lon, temPonto: lat != null && lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 };
        });
        if (par.length >= 2) palavras.push({ palavra: txt(p.palavra), paradas: par, nota: txt(p.nota), fonte: p.fonte });
      } catch (e) {}
    });
    if (!palavras.length) return;
    var reduz = !!U.reduz;

    var raiz = h('div', { class: 'pc-c pc-pal' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, palavras.length > 1 ? 'Escolha uma palavra e acompanhe a viagem: a cada parada ela muda de forma.' : 'Acompanhe a viagem: a cada parada a palavra muda de forma.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-pal-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    var escolha = palavras.length > 1 ? U.botoes(palavras.map(function (p, i) { return { id: String(i), rotulo: p.palavra }; }), '0', function (v) { abre(+v); }, 'Palavra') : null;
    var cadeia = h('ol', { class: 'pc-pal-cadeia' });
    var nota = h('p', { class: 'pc-pal-nota' });
    var fonteCx = h('div');
    var ant = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': 'Parada anterior', onclick: function () { vaiPara(atual - 1); } }, '‹');
    var prox = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': 'Próxima parada', onclick: function () { vaiPara(atual + 1); } }, '›');
    var viajar = reduz ? null : h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { viagem(); } }, '▶ Viajar');
    var vivo = h('p', { class: 'so-leitor', 'aria-live': 'polite' });
    if (escolha) painel.appendChild(escolha);
    painel.appendChild(h('div', { class: 'pc-c-ctl pc-pal-ctl' }, ant, prox, viajar));
    painel.appendChild(cadeia);
    painel.appendChild(nota);
    painel.appendChild(fonteCx);
    painel.appendChild(vivo);

    var mundo = null, mundoFalhou = false, P = null, atual = 0, raf = 0, pal = palavras[0], larg = 0;

    // ---------- o mapa da palavra ----------
    function desenhaMapa() {
      U.limpa(quadro);
      P = null;
      var com = pal.paradas.filter(function (x) { return x.temPonto; });
      // sem mapa (falhou ou a palavra tem menos de 2 lugares): o quadro some e fica só a lista
      if (mundoFalhou || com.length < 2) { quadro.classList.add('pc-pal-semmapa'); return; }
      quadro.classList.remove('pc-pal-semmapa');
      if (!mundo || !(larg > 40)) return;
      quadro.classList.remove('pc-pal-semmapa');
      var w = larg, alt = Math.round(w * (w < 560 ? 0.82 : 0.6));
      var pts = pal.paradas.map(function (x) { return x.temPonto ? U.projeta(x.lat, x.lon, mundo.proj) : null; });
      var vx = pts.filter(Boolean).map(function (p) { return p[0]; }), vy = pts.filter(Boolean).map(function (p) { return p[1]; });
      var x0 = Math.min.apply(null, vx), x1 = Math.max.apply(null, vx), y0 = Math.min.apply(null, vy), y1 = Math.max.apply(null, vy);
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var lv = Math.max(40, (x1 - x0) * 1.5), av = Math.max(28, (y1 - y0) * 1.6);
      if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
      var vb = [cx - lv / 2, cy - av / 2, lv, av], k = lv / w;
      function px(p) { return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; }
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-pal-svg', role: 'img',
        'aria-label': 'Mapa da viagem de "' + pal.palavra + '": ' + pal.paradas.map(function (x) { return x.forma + (x.lugar ? ' em ' + x.lugar : ''); }).join(', depois ') + '. O mapa serve para situar, não para medir.' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-pal-mar' }));
      var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
      gm.appendChild(s('path', { d: mundo.terra, class: 'pc-pal-terra', 'vector-effect': 'non-scaling-stroke' }));
      (mundo.rios || []).forEach(function (r) { gm.appendChild(s('path', { d: r.d, class: 'pc-pal-rio', 'vector-effect': 'non-scaling-stroke' })); });
      svg.appendChild(gm);
      // as pernas da viagem (arco entre paradas seguidas que têm ponto)
      var pp = pts.map(function (p) { return p ? px(p) : null; });
      var pernas = [], gp = s('g', { class: 'pc-pal-pernas' });
      var ultimo = null;
      pal.paradas.forEach(function (x, i) {
        if (!pp[i]) { pernas.push(null); return; }
        if (ultimo == null) { ultimo = i; pernas.push(null); return; }
        var a = pp[ultimo], b = pp[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
        var d;
        if (l < 2) d = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'l0.01 0';
        else {
          var curva = Math.min(80, l * 0.22), mx = (a[0] + b[0]) / 2 - dy / l * curva, my = (a[1] + b[1]) / 2 + dx / l * curva;
          d = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
        }
        var fundo = s('path', { d: d, class: 'pc-pal-perna-f' });
        var linha = s('path', { d: d, class: 'pc-pal-perna' });
        gp.appendChild(fundo); gp.appendChild(linha);
        pernas.push({ de: ultimo, el: linha });
        ultimo = i;
      });
      svg.appendChild(gp);
      // as paradas, com rótulos que não se encostam
      var caixas = [], gpar = s('g', { class: 'pc-pal-paradas' }), pontos = [];
      pal.paradas.forEach(function (x, i) {
        var p = pp[i];
        if (!p) { pontos.push(null); return; }
        var lw = Math.max(x.forma.length * 9.6, x.lingua.length * 6.6) + 10, lh = 34;
        var tent = [[p[0] + 12, p[1] - 30], [p[0] - 12 - lw, p[1] - 30], [p[0] + 12, p[1] + 6], [p[0] - 12 - lw, p[1] + 6], [p[0] - lw / 2, p[1] - 50], [p[0] - lw / 2, p[1] + 16]];
        var esc = null;
        for (var t2 = 0; t2 < tent.length && !esc; t2++) {
          var c = tent[t2], bx = Math.max(4, Math.min(w - lw - 4, c[0])), by = Math.max(4, Math.min(alt - lh - 4, c[1]));
          var bate = caixas.some(function (b) { return bx < b[0] + b[2] && bx + lw > b[0] && by < b[1] + b[3] && by + lh > b[1]; });
          if (!bate) esc = [bx, by];
        }
        if (!esc) esc = [Math.max(4, Math.min(w - lw - 4, tent[0][0])), Math.max(4, Math.min(alt - lh - 4, tent[0][1] + caixas.length * 8))];
        caixas.push([esc[0], esc[1], lw, lh]);
        var g = s('g', { class: 'pc-pal-par', 'data-i': i });
        g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 6, class: 'pc-pal-ponto' }));
        g.appendChild(s('text', { x: esc[0].toFixed(1), y: (esc[1] + 15).toFixed(1), class: 'pc-pal-forma pc-c-halo' }, x.forma));
        if (x.lingua) g.appendChild(s('text', { x: esc[0].toFixed(1), y: (esc[1] + 30).toFixed(1), class: 'pc-pal-lingua pc-c-halo' }, x.lingua));
        gpar.appendChild(g);
        pontos.push(g);
      });
      svg.appendChild(gpar);
      // o viajante: a forma atual, andando
      var viajante = s('g', { class: 'pc-pal-viaj', 'aria-hidden': 'true' });
      viajante.appendChild(s('circle', { r: 11, class: 'pc-pal-viaj-a' }));
      viajante.appendChild(s('circle', { r: 6, class: 'pc-pal-viaj-p' }));
      svg.appendChild(viajante);
      quadro.appendChild(svg);
      quadro.appendChild(h('p', { class: 'pc-c-nota pc-pal-mnota' }, 'O mapa serve para situar, não para medir.'));
      P = { svg: svg, pp: pp, pernas: pernas, pontos: pontos, viajante: viajante };
    }

    // ---------- a lista (a cadeia de formas) ----------
    function desenhaCadeia() {
      U.limpa(cadeia);
      pal.paradas.forEach(function (x, i) {
        var li = h('li', { 'data-i': i },
          h('button', { type: 'button', class: 'pc-pal-elo', onclick: function () { vaiPara(i); } },
            h('span', { class: 'pc-pal-elo-f' }, x.forma),
            h('span', { class: 'pc-pal-elo-l' }, [x.lingua, x.lugar, x.quando].filter(Boolean).join(' · '))));
        cadeia.appendChild(li);
      });
      nota.textContent = pal.nota || '';
      nota.hidden = !pal.nota;
      U.limpa(fonteCx);
      var f = fonteDe(dados, pal.fonte);
      if (f) fonteCx.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    }

    // ---------- andar ----------
    function marca(i, parcial) {
      Array.prototype.forEach.call(cadeia.children, function (li, k) { li.setAttribute('data-estado', k < i ? 'antes' : k === i ? 'aqui' : 'depois'); });
      if (P) {
        P.pontos.forEach(function (g, k) { if (g) g.setAttribute('data-estado', k < i ? 'antes' : k === i ? 'aqui' : 'depois'); });
        P.pernas.forEach(function (pe, k) { if (pe) pe.el.setAttribute('data-estado', k <= i ? 'feita' : 'falta'); });
        if (!parcial) { var p = ondeNoMapa(i); if (p) P.viajante.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')'); }
      }
      ant.disabled = i <= 0; prox.disabled = i >= pal.paradas.length - 1;
    }
    function ondeNoMapa(i) {
      if (!P) return null;
      for (var k = i; k >= 0; k--) if (P.pp[k]) return P.pp[k];
      for (var j = i; j < P.pp.length; j++) if (P.pp[j]) return P.pp[j];
      return null;
    }
    function fala(i) {
      var x = pal.paradas[i];
      vivo.textContent = x.forma + (x.lingua ? ', ' + x.lingua : '') + (x.lugar ? ', em ' + x.lugar : '') + (x.quando ? ', ' + x.quando : '') + '.';
    }
    function vaiPara(i, fim) {
      i = Math.max(0, Math.min(pal.paradas.length - 1, i));
      cancelAnimationFrame(raf); raf = 0;
      var de = atual; atual = i;
      var perna = P && i === de + 1 ? P.pernas[i] : null;
      if (reduz || !perna || !perna.el.getTotalLength) { marca(i); fala(i); if (fim) fim(); return; }
      var L = perna.el.getTotalLength(), t0 = performance.now(), dur = Math.min(900, 380 + L * 1.4);
      marca(de, true);
      perna.el.setAttribute('data-estado', 'andando');
      perna.el.style.setProperty('stroke-dasharray', L.toFixed(1));
      function passo(t) {
        var f = Math.min(1, (t - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        var q = perna.el.getPointAtLength(L * e);
        P.viajante.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')');
        perna.el.style.setProperty('stroke-dashoffset', (L * (1 - e)).toFixed(1));
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo);
        else { raf = 0; perna.el.style.removeProperty('stroke-dasharray'); perna.el.style.removeProperty('stroke-dashoffset'); marca(i); fala(i); if (fim) fim(); }
      }
      raf = requestAnimationFrame(passo);
    }
    function viagem() {
      cancelAnimationFrame(raf); raf = 0;
      atual = 0; marca(0); fala(0);
      var i = 0;
      function seg() { if (i >= pal.paradas.length - 1 || !el.isConnected) return; i++; setTimeout(function () { vaiPara(i, seg); }, 450); }
      seg();
    }
    function abre(k) {
      pal = palavras[k] || palavras[0];
      atual = 0;
      cancelAnimationFrame(raf); raf = 0;
      desenhaMapa();
      desenhaCadeia();
      marca(0);
    }

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenhaMapa(); marca(atual); });
    desenhaCadeia();
    marca(0);

    // gêmeo em texto
    raiz.appendChild(U.tabela('Ver todas as viagens em texto', ['Palavra', 'Paradas'], palavras.map(function (p) {
      return [p.palavra, p.paradas.map(function (x) { return x.forma + (x.lingua ? ' (' + x.lingua + (x.lugar ? ', ' + x.lugar : '') + ')' : ''); }).join(' → ')];
    })));

    return APRENDIZ.dados('mundo').then(function (m) { mundo = m; desenhaMapa(); marca(atual); }, function () { mundo = null; mundoFalhou = true; desenhaMapa(); });
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
