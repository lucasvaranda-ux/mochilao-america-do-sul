// Cena "livro-viaja" (U13, Bagdá e Córdoba): uma estante com lombadas. A pessoa puxa um livro e ele viaja por um mapa
// em tira; em cada parada a lombada troca de escrita (o nome da língua e, se a fonte der, o título naquela língua),
// aparece quem traduziu e quando, e uma régua embaixo soma os anos de viagem. "Tocar a viagem" e "Passo a passo".
// Diferente da "palavra-viaja": aqui a unidade é a obra e o tradutor, não a forma da palavra.
// A peça não inventa nada: obras, paradas, línguas, títulos, nomes e anos chegam pelos args, com fonte.
// O mapa é o de aprendiz/mapa/mundo.json e serve para situar, não para medir (dito na tela).
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "obras": [                                          (1 a 5)
//       { "obra": "Almagesto", "autor": "Ptolomeu" (opcional), "no": "geo-alexandria" (opcional),
//         "paradas": [                                    (2 a 7, da mais antiga para a mais nova)
//           { "lingua": "grego", "escrita": "grega" | "siriaca" | "arabe" | "hebraica" | "latina" | "outra",
//             "titulo_na_lingua": "…" (opcional, em Unicode; árabe e hebraico com dir="auto"),
//             "quem": "…" (opcional), "lugar": "Alexandria", "lat": 31.2, "lon": 29.9 (opcionais: sem eles, só na lista),
//             "ano": 150 (opcional: sem ele, a parada fica fora da conta; sem o ano da primeira parada, a régua não aparece), "quando_txt": "c. 150" (opcional) } ],
//         "nota": "…" (opcional), "fonte": "id" } ]
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "obras": [ { "obra": "Almagesto", "autor": "Ptolomeu", "paradas": [
//       { "lingua": "grego", "escrita": "grega", "lugar": "Alexandria", "lat": 31.2, "lon": 29.9, "ano": 150 },
//       { "lingua": "árabe", "escrita": "arabe", "lugar": "Bagdá", "lat": 33.34, "lon": 44.4, "ano": 830 } ], "fonte": "s4" } ] }
// Sem obra com duas paradas, a peça some. Movimento reduzido: nasce na última parada, com a viagem inteira desenhada.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var ESCRITAS = { grega: 'escrita grega', siriaca: 'escrita siríaca', arabe: 'escrita árabe', hebraica: 'escrita hebraica', latina: 'escrita latina', outra: 'outra escrita' };
  var CORES = ['filosofia', 'historia', 'letras', 'terra', 'lente'];

  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function limpaObra(o) {
    if (!o || !o.obra) return null;
    var ps = [];
    lista(o.paradas).slice(0, 7).forEach(function (p) {
      try {
        if (!p || !(p.lugar || p.lingua)) return;
        var lat = num(p.lat), lon = num(p.lon);
        var geo = lat != null && lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
        ps.push({
          lingua: txt(p.lingua), escrita: ESCRITAS[p.escrita] ? p.escrita : 'outra', titulo: txt(p.titulo_na_lingua),
          quem: txt(p.quem), lugar: txt(p.lugar), lat: geo ? lat : null, lon: geo ? lon : null, ano: num(p.ano), quando: txt(p.quando_txt)
        });
      } catch (e) {}
    });
    if (ps.length < 2) return null;
    return { obra: txt(o.obra), autor: txt(o.autor), no: o.no, nota: txt(o.nota), fonte: o.fonte, paradas: ps };
  }
  function quando(p, U) { return p.quando || (p.ano != null ? U.ano(p.ano) : ''); }

  APRENDIZ.peca('livro-viaja', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ, uid = 'pc-livro-' + (++serie);
    var obras = [];
    lista(args.obras).slice(0, 5).forEach(function (o) { try { var x = limpaObra(o); if (x) obras.push(x); } catch (e) {} });
    if (!obras.length) return;
    var reduz = !!U.reduz;

    var oi = 0, pi = 0, alvo = 0, pos = 0, raf = 0, tocando = false, larg = 0, modo = '', mundo = null, semMapa = false;
    function O() { return obras[oi]; }

    var raiz = h('div', { class: 'pc-c pc-livro' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, obras.length > 1 ? 'Puxe um livro da estante e siga a viagem: em cada parada, a lombada troca de escrita.' : 'Siga a viagem do livro: em cada parada, a lombada troca de escrita.'));
    var estante = h('div', { class: 'pc-livro-estante', role: 'group', 'aria-label': 'Estante' });
    var mapaCx = h('div', { class: 'pc-livro-mapa' });
    var regua = h('div', { class: 'pc-livro-regua' });
    var ctl = h('div', { class: 'pc-c-ctl pc-livro-ctl' });
    var ficha = h('div', { class: 'pc-livro-ficha', 'aria-live': 'polite' });
    var paradasL = h('ol', { class: 'pc-livro-paradas' });
    var meio = h('div', { class: 'pc-livro-meio' }, mapaCx, regua, ctl);
    var lado = h('div', { class: 'pc-livro-lado' }, ficha, paradasL);
    var g = h('div', { class: 'pc-livro-g' }, estante, meio, lado);
    raiz.appendChild(g);
    el.appendChild(raiz);

    // ---------- estante ----------
    var lombadas = obras.map(function (o, i) {
      var b = h('button', { type: 'button', class: 'pc-livro-lomb pc-livro-c' + (i % CORES.length), 'aria-pressed': i === oi ? 'true' : 'false', onclick: function () { puxa(i); } },
        h('span', { class: 'pc-livro-lomb-t' }, o.obra), o.autor ? h('span', { class: 'pc-livro-lomb-a' }, o.autor) : null);
      estante.appendChild(b);
      return b;
    });
    estante.appendChild(h('span', { class: 'pc-livro-tabua', 'aria-hidden': 'true' }));

    // ---------- controles ----------
    var btToca = null;
    if (!reduz) btToca = h('button', { type: 'button', class: 'pc-c-bt pc-livro-pri', 'aria-pressed': 'false', onclick: function () { if (tocando) para(); else toca(); } }, 'Tocar a viagem');
    var btAnt = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { para(); vai(alvo - 1); } }, '‹ Parada anterior');
    var btProx = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { para(); vai(alvo + 1); } }, 'Próxima parada ›');   // alvo, não pi: um toque no meio da viagem vai à parada seguinte, não repete a mesma
    if (btToca) ctl.appendChild(btToca);
    ctl.appendChild(btAnt); ctl.appendChild(btProx);

    // ---------- mapa ----------
    var M = null; // { svg, pontos: [[x,y]|null], pernas: [{el, L, de, ate}], livro, cx (rolagem) }
    function desenhaMapa() {
      U.limpa(mapaCx); M = null;
      var o = O(), geo = o.paradas.filter(function (p) { return p.lat != null; });
      if (semMapa || !mundo || geo.length < 1 || !(larg > 40)) { mapaCx.classList.toggle('pc-livro-semmapa', !!(semMapa || geo.length < 1)); if (geo.length < 1 && mundo) mapaCx.appendChild(h('p', { class: 'pc-c-nota' }, 'Esta obra não tem lugares com coordenadas: a viagem fica só na lista.')); return; }
      mapaCx.classList.remove('pc-livro-semmapa');
      mapaCx.classList.toggle('pc-livro-mapa-rola', modo === 'estreito');
      var estreito = modo === 'estreito';
      var pr = geo.map(function (p) { return U.projeta(p.lat, p.lon, mundo.proj); });
      var x0 = Math.min.apply(null, pr.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pr.map(function (p) { return p[0]; }));
      var y0 = Math.min.apply(null, pr.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pr.map(function (p) { return p[1]; }));
      var lv = Math.max(70, (x1 - x0) * 1.35), av = Math.max(44, (y1 - y0) * 1.6), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var alt, w;
      if (estreito) { alt = 230; w = Math.round(Math.min(Math.max(larg, alt * lv / av), larg * 2.4)); }
      else { w = larg; alt = Math.round(Math.max(240, Math.min(w * 0.62, 520))); }
      if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
      var vb = [cx - lv / 2, cy - av / 2], k = lv / w;
      function px(lat, lon) { var p = U.projeta(lat, lon, mundo.proj); return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; }
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-livro-svg', role: 'img', focusable: 'false' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-livro-mar' }));
      var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
      gm.appendChild(s('path', { d: mundo.terra, class: 'pc-livro-terra', 'vector-effect': 'non-scaling-stroke' }));
      lista(mundo.rios).forEach(function (r) { gm.appendChild(s('path', { d: r.d, class: 'pc-livro-rio', 'vector-effect': 'non-scaling-stroke' })); });
      svg.appendChild(gm);
      // pontos (na ordem das paradas; parada sem lugar repete o ponto anterior)
      var pontos = [], ult = null;
      o.paradas.forEach(function (p) { if (p.lat != null) ult = px(p.lat, p.lon); pontos.push(ult); });
      // pernas: um arco por troca de lugar
      var gp = s('g', { class: 'pc-livro-pernas' });
      var pernas = [];
      for (var i = 1; i < pontos.length; i++) {
        var a = pontos[i - 1], b = pontos[i];
        if (!a || !b || (Math.abs(a[0] - b[0]) < 0.5 && Math.abs(a[1] - b[1]) < 0.5)) { pernas.push(null); continue; }
        var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), cv = l * 0.2 * (i % 2 ? 1 : -1);
        var d = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + ((a[0] + b[0]) / 2 + dy / l * cv).toFixed(1) + ' ' + ((a[1] + b[1]) / 2 - dx / l * cv).toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
        gp.appendChild(s('path', { d: d, class: 'pc-livro-perna-f' }));
        var pe = s('path', { d: d, class: 'pc-livro-perna' });
        gp.appendChild(pe);
        pernas.push({ el: pe, L: 0 });
      }
      svg.appendChild(gp);
      // marcas dos lugares (um rótulo por lugar)
      var gpt = s('g', { class: 'pc-livro-pts' }), feitos = {}, caixas = [];
      // rótulo sem encostar em outro: tenta em cima, embaixo, à direita e à esquerda do ponto (largura estimada pelo texto)
      function lugarRotulo(q, t) {
        var lw = Math.max(24, t.length * 7), op = [
          { x: q[0], y: q[1] - 12, a: 'middle' }, { x: q[0], y: q[1] + 22, a: 'middle' },
          { x: q[0] + 11, y: q[1] + 5, a: 'start' }, { x: q[0] - 11, y: q[1] + 5, a: 'end' }];
        function caixa(o) { var x0 = o.a === 'middle' ? o.x - lw / 2 : o.a === 'start' ? o.x : o.x - lw; return [x0, o.y - 12, x0 + lw, o.y + 3]; }
        function cabe(c) { return c[0] >= 2 && c[2] <= w - 2 && c[1] >= 2 && caixas.every(function (b) { return c[2] < b[0] || c[0] > b[2] || c[3] < b[1] || c[1] > b[3]; }); }
        for (var k = 0; k < op.length; k++) { var c = caixa(op[k]); if (cabe(c)) { caixas.push(c); return op[k]; } }
        var o = { x: q[0], y: q[1] > 34 ? q[1] - 12 : q[1] + 22, a: q[0] < 50 ? 'start' : q[0] > w - 50 ? 'end' : 'middle' };
        caixas.push(caixa(o)); return o;
      }
      var marcas = [];
      o.paradas.forEach(function (p, j) {
        if (p.lat == null) { marcas.push(null); return; }
        var q = pontos[j], chaveL = Math.round(q[0]) + ',' + Math.round(q[1]);
        var gg = s('g', { class: 'pc-livro-pt', 'data-i': j });
        gg.appendChild(s('circle', { cx: q[0], cy: q[1], r: 6, class: 'pc-livro-pt-c' }));
        if (!feitos[chaveL]) {
          feitos[chaveL] = 1;
          var lr = lugarRotulo(q, p.lugar);
          gg.appendChild(s('text', { x: lr.x, y: lr.y, 'text-anchor': lr.a, class: 'pc-livro-pt-t pc-c-halo' }, p.lugar));
        }
        gg.addEventListener('click', function () { para(); vai(j); });
        gpt.appendChild(gg);
        marcas.push(gg);
      });
      svg.appendChild(gpt);
      // o livro que viaja
      var livro = s('g', { class: 'pc-livro-marca' });
      livro.appendChild(s('rect', { x: -9, y: -12, width: 18, height: 24, rx: 2, class: 'pc-livro-marca-c' }));
      livro.appendChild(s('path', { d: 'M-5 -12V12', class: 'pc-livro-marca-l' }));
      svg.appendChild(livro);
      mapaCx.appendChild(h('div', { class: 'pc-livro-tira' + (estreito ? ' pc-livro-rola' : '') }, svg));
      mapaCx.appendChild(h('p', { class: 'pc-c-nota pc-livro-mapa-n' }, 'O mapa serve para situar, não para medir.' + (o.paradas.some(function (p) { return p.lat == null; }) ? ' Parada sem lugar fica só na lista.' : '')));
      pernas.forEach(function (pe) { if (pe) { try { pe.L = pe.el.getTotalLength(); pe.el.style.setProperty('stroke-dasharray', pe.L.toFixed(1)); } catch (e) { pe.L = 0; } } });
      M = { svg: svg, pontos: pontos, pernas: pernas, livro: livro, marcas: marcas, w: w };
    }
    function poeMapa(t) {
      if (!M) return;
      var i = Math.floor(t), f = t - i;
      M.pernas.forEach(function (pe, j) {
        if (!pe) return;
        // a perna j vai da parada j à j+1
        var fr = j < i ? 1 : j === i ? f : 0;
        pe.el.style.setProperty('stroke-dashoffset', (pe.L * (1 - fr)).toFixed(1));
      });
      var q = null, pe2 = M.pernas[i];
      if (pe2 && f > 0 && pe2.L) { try { var p = pe2.el.getPointAtLength(pe2.L * f); q = [p.x, p.y]; } catch (e) {} }
      if (!q) q = M.pontos[Math.min(M.pontos.length - 1, Math.round(t))] || M.pontos.filter(Boolean)[0];
      if (q) M.livro.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')');
      var atual = Math.round(t);
      M.marcas.forEach(function (m, j) { if (m) m.setAttribute('data-estado', j === atual ? 'aqui' : j < atual ? 'foi' : 'falta'); });
      // na tira do celular, a rolagem acompanha o livro
      if (modo === 'estreito' && q) {
        var cx = M.svg.parentNode;
        if (cx && cx.scrollWidth > cx.clientWidth + 2) {
          var alvoX = q[0] - cx.clientWidth / 2;
          if (Math.abs(cx.scrollLeft - alvoX) > cx.clientWidth * 0.3) cx.scrollLeft = Math.max(0, alvoX);
        }
      }
    }

    // ---------- régua dos anos ----------
    var R = null;
    function desenhaRegua() {
      U.limpa(regua); R = null;
      var o = O(), comAno = o.paradas.map(function (p, j) { return { p: p, j: j }; }).filter(function (x) { return x.p.ano != null; });
      if (comAno.length < 2) { regua.appendChild(h('p', { class: 'pc-c-nota' }, 'Poucas datas nesta obra: a régua não soma os anos.')); return; }
      // sem o ano do começo, a régua mentiria: começaria na primeira data que a fonte dá, não onde o livro nasceu
      if (o.paradas[0].ano == null) { regua.appendChild(h('p', { class: 'pc-c-nota' }, 'A fonte não dá o ano da primeira parada: a régua não soma esta viagem.')); return; }
      var a0 = Math.min.apply(null, comAno.map(function (x) { return x.p.ano; })), a1 = Math.max.apply(null, comAno.map(function (x) { return x.p.ano; }));
      if (a1 === a0) a1 = a0 + 1;
      var w = Math.max(240, Math.min(larg || 600, 900)), m = 26;
      var esc = U.escala(a0, a1, m, w - m);
      var svg = s('svg', { viewBox: '0 0 ' + w + ' 64', class: 'pc-livro-regua-svg', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('line', { x1: m, x2: w - m, y1: 22, y2: 22, class: 'pc-livro-r-base' }));
      var cheia = s('line', { x1: m, x2: m, y1: 22, y2: 22, class: 'pc-livro-r-cheia' });
      svg.appendChild(cheia);
      var marcas = [], ultX = -99;
      comAno.forEach(function (x) {
        var X = esc(x.p.ano);
        var gg = s('g', { class: 'pc-livro-r-m', 'data-j': x.j });
        gg.appendChild(s('circle', { cx: X, cy: 22, r: 5 }));
        if (X - ultX > 46) { gg.appendChild(s('text', { x: X, y: 48, 'text-anchor': 'middle', class: 'pc-livro-r-t' }, U.ano(x.p.ano))); ultX = X; }
        svg.appendChild(gg);
        marcas.push({ g: gg, j: x.j, X: X });
      });
      var soma = h('p', { class: 'pc-livro-soma' });
      regua.appendChild(soma);
      regua.appendChild(svg);
      R = { cheia: cheia, marcas: marcas, soma: soma, esc: esc, m: m };
    }
    function poeRegua(i) {
      if (!R) return;
      // a conta vai do ano da primeira parada (a régua só existe com ele) até a última data alcançada;
      // parada sem ano não entra na conta e a cena diz isso, em vez de somar zero
      var o = O(), a0 = o.paradas[0].ano, ultimoAno = null, xMax = R.m;
      for (var j = 0; j <= i; j++) {
        var p = o.paradas[j];
        if (p.ano != null) { ultimoAno = p.ano; xMax = Math.max(xMax, R.esc(p.ano)); }
      }
      var semAno = o.paradas[i].ano == null, anos = ultimoAno != null && a0 != null ? ultimoAno - a0 : 0;
      R.cheia.setAttribute('x2', xMax.toFixed(1));
      R.marcas.forEach(function (mk) { mk.g.setAttribute('data-estado', mk.j === i ? 'aqui' : mk.j < i ? 'foi' : 'falta'); });
      U.limpa(R.soma);
      if (i === 0) R.soma.appendChild(document.createTextNode('A viagem começa aqui.'));
      else if (semAno && !anos) R.soma.appendChild(document.createTextNode('A fonte não dá o ano desta parada.'));
      else {
        R.soma.appendChild(h('span', { class: 'pc-livro-soma-n num' }, U.int(anos) + (Math.abs(anos) === 1 ? ' ano' : ' anos')));
        R.soma.appendChild(document.createTextNode(semAno ? ' de viagem até a última data (' + U.ano(ultimoAno) + ')' : ' de viagem até aqui'));
        if (semAno) R.soma.appendChild(h('span', { class: 'pc-livro-soma-x' }, '; a fonte não dá o ano desta parada'));
      }
    }

    // ---------- ficha e lista ----------
    function lombadaGrande(p) {
      return h('div', { class: 'pc-livro-capa pc-livro-e-' + p.escrita + (reduz ? '' : ' pc-livro-vira') },
        h('span', { class: 'pc-livro-capa-l' }, p.lingua || ESCRITAS[p.escrita]),
        p.titulo ? h('span', { class: 'pc-livro-capa-t', dir: 'auto', lang: '' }, p.titulo) : h('span', { class: 'pc-livro-capa-t pc-livro-capa-sem' }, O().obra),
        h('span', { class: 'pc-livro-capa-e' }, ESCRITAS[p.escrita]));
    }
    function poeFicha(i) {
      var o = O(), p = o.paradas[i];
      U.limpa(ficha);
      ficha.appendChild(h('p', { class: 'pc-c-k' }, 'Parada ' + (i + 1) + ' de ' + o.paradas.length + (p.lugar ? ' · ' + p.lugar : '')));
      ficha.appendChild(lombadaGrande(p));
      var dl = h('dl', { class: 'pc-livro-dl' });
      if (p.quem) dl.appendChild(h('div', null, h('dt', null, i === 0 ? 'Quem' : 'Quem traduziu'), h('dd', null, p.quem)));
      if (quando(p, U)) dl.appendChild(h('div', null, h('dt', null, 'Quando'), h('dd', null, quando(p, U))));
      if (p.lugar) dl.appendChild(h('div', null, h('dt', null, 'Onde'), h('dd', null, p.lugar + (p.lat == null ? ' (sem lugar no mapa)' : ''))));
      if (dl.firstChild) ficha.appendChild(dl);
    }
    function poeLista(i) {
      Array.prototype.forEach.call(paradasL.children, function (li, j) {
        li.setAttribute('data-estado', j === i ? 'aqui' : j < i ? 'foi' : 'falta');
        var b = li.querySelector('button'); if (b) b.setAttribute('aria-current', j === i ? 'step' : 'false');
      });
    }
    function montaLista() {
      U.limpa(paradasL);
      O().paradas.forEach(function (p, j) {
        paradasL.appendChild(h('li', { class: 'pc-livro-par' }, h('button', { type: 'button', class: 'pc-livro-par-b', onclick: function () { para(); vai(j); } },
          h('span', { class: 'pc-livro-par-n num' }, String(j + 1)),
          h('span', { class: 'pc-livro-par-x' },
            h('span', { class: 'pc-livro-par-l' }, (p.lugar || '') + (quando(p, U) ? ' · ' + quando(p, U) : '')),
            h('span', { class: 'pc-livro-par-e' }, [p.lingua, p.quem].filter(Boolean).join(' · ')),
            p.titulo ? h('span', { class: 'pc-livro-par-t', dir: 'auto' }, p.titulo) : null))));
      });
      var o = O(), f = fonteDe(dados, o.fonte);
      var pe = h('div', { class: 'pc-livro-pe' });
      if (o.nota) pe.appendChild(h('p', { class: 'pc-livro-nota' }, o.nota));
      if (f) pe.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      if (A.focar && U.idOk(o.no)) pe.appendChild(h('button', { type: 'button', class: 'pc-livro-atlas', onclick: function () { try { A.focar({ no: o.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } catch (e) {} } }, 'Ver no atlas'));
      var velho = lado.querySelector('.pc-livro-pe'); if (velho) velho.remove();
      if (pe.firstChild) lado.appendChild(pe);
    }

    // ---------- andar ----------
    function poe(t, anunciar) {
      pos = t;
      var i = Math.round(t);
      poeMapa(t);
      var p = O().paradas[i];
      if (i !== pi) {
        pi = i;
        poeFicha(i); poeLista(i); poeRegua(i);
        btAnt.disabled = i <= 0; btProx.disabled = i >= O().paradas.length - 1;
        if (M) M.svg.setAttribute('aria-label', 'Mapa da viagem de ' + O().obra + ': ' + O().paradas.map(function (x) { return x.lugar; }).filter(Boolean).join(', ') + '. O livro está em ' + (p.lugar || 'lugar sem mapa') + '. O mapa serve para situar, não para medir.');
      }
      if (anunciar) U.anuncia('Parada ' + (i + 1) + ': ' + [p.lugar, p.lingua, quando(p, U)].filter(Boolean).join(', ') + '.');
    }
    function vai(j) {
      j = Math.max(0, Math.min(O().paradas.length - 1, j));
      alvo = j;
      if (reduz || !M) { poe(j, true); return; }
      cancelAnimationFrame(raf);
      var de = pos, t0 = performance.now(), ms = Math.min(1600, 500 + Math.abs(j - de) * 600);
      function passo(t) {
        var f = Math.min(1, (t - t0) / ms); f = f * f * (3 - 2 * f);
        poe(de + (j - de) * f, f >= 1);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else raf = 0;
      }
      raf = requestAnimationFrame(passo);
    }
    var tTimer = 0;
    function toca() {
      if (reduz) return;
      tocando = true;
      if (btToca) { btToca.setAttribute('aria-pressed', 'true'); btToca.textContent = 'Parar'; }
      if (pi >= O().paradas.length - 1) { pos = 0; poe(0, true); }
      (function proximo() {
        if (!tocando) return;
        if (pi >= O().paradas.length - 1) { para(); return; }
        vai(pi + 1);
        tTimer = setTimeout(proximo, 2300);
      })();
    }
    function para() {
      tocando = false; clearTimeout(tTimer);
      if (btToca) { btToca.setAttribute('aria-pressed', 'false'); btToca.textContent = 'Tocar a viagem'; }
    }
    function puxa(i) {
      para(); cancelAnimationFrame(raf);
      oi = i;
      lombadas.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      monta();
      if (!reduz) setTimeout(function () { if (oi === i) toca(); }, 350);
    }
    function monta() {
      try {
        var ultimo = O().paradas.length - 1;
        pi = -1;
        desenhaMapa(); desenhaRegua(); montaLista();
        alvo = reduz ? ultimo : 0;
        poe(alvo, false);
      } catch (e) { if (window.console) console.warn('livro-viaja:', e); }
    }

    U.aoMedir(raiz, function (w) {
      var novo = w >= 1000 ? 'largo' : w >= 640 ? 'medio' : 'estreito';
      raiz.classList.toggle('pc-largo', novo === 'largo');
      raiz.classList.toggle('pc-livro-medio', novo === 'medio');
      // a largura do mapa: a coluna do meio
      var lm = mapaCx.getBoundingClientRect().width || w;
      if (novo !== modo || Math.abs(lm - larg) > 4) {
        modo = novo; larg = Math.round(lm);
        para(); cancelAnimationFrame(raf);
        var t = Math.round(pos);
        desenhaMapa(); desenhaRegua(); pi = -1; poe(t, false);
      }
    });
    larg = larg || Math.round(mapaCx.getBoundingClientRect().width) || 360;
    monta();
    A.dados('mundo').then(function (m) {
      mundo = m;
      var t = Math.round(pos);
      larg = Math.round(mapaCx.getBoundingClientRect().width) || larg;
      desenhaMapa(); pi = -1; poe(t, false);
    }, function () { semMapa = true; desenhaMapa(); });

    // gêmeo em texto
    var linhas = [];
    obras.forEach(function (o) { o.paradas.forEach(function (p, j) { linhas.push([o.obra, String(j + 1), p.lugar, p.lingua + (p.titulo ? ': ' + p.titulo : ''), p.quem, quando(p, U)]); }); });
    raiz.appendChild(U.tabela('Ver as viagens em texto', ['Obra', 'Parada', 'Onde', 'Língua', 'Quem', 'Quando'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A estante e o livro são desenho do Aprendiz. Línguas, títulos, nomes e anos vêm das fontes de cada obra.'));
  });
})();
