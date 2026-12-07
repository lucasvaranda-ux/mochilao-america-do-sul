// Cena "buda-muda" (U14, O Buda viaja): um trilho com as paradas da rota e, em cada parada, a FOTO de uma obra de museu
// com licença livre (id de imagem da unidade), com pontos de "olhe aqui" que mostram o que a ficha do museu diz que mudou:
// o manto, o cabelo, as mãos, a coroa. As paradas sem figura ("sinais": pegadas, roda, árvore, trono vazio) ficam em
// desenho nosso, porque são sinais, não um corpo. Parada sem foto vira só o cartão de texto: a peça NÃO desenha Buda nenhum.
// Ao lado, "o nome também muda": uma figura com o nome em cada língua. Um mapa pequeno acompanha a parada.
// Sobriedade: sem animação nas fotos, sem sobrepor uma foto à outra, sem "antes e depois" de rosto; a troca de parada
// troca a foto inteira. Todo texto chega pelos args, com fonte; a foto traz autor, licença e página, pela mídia.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "paradas": [                                        (2 a 8)
//       { "id": "sanchi", "lugar": "Sanchi", "no": "maurya-ashoka" (opcional), "lat": 23.48, "lon": 77.74 (opcionais),
//         "quando_txt": "…" (opcional),
//         "forma": "sinais", "sinais": ["pegadas", "roda", "arvore", "trono"],     (só esses quatro)
//         "o_que_mudou": "…", "fonte": "id" },
//       { "id": "gandara", "lugar": "Gandara", "forma": "figura", "img": "i-u14-buda-gandara",  (id de imagem da unidade)
//         "olhe": [ { "x": 0.5, "y": 0.6, "titulo": "O manto", "texto": "…" } ],  (1 a 4; x e y de 0 a 1)
//         "o_que_mudou": "…", "fonte": "id" } ],
//     "nomes": [ { "figura": "o bodisatva da compaixão",  (opcional)
//                  "formas": [ { "lingua": "sânscrito", "nome": "Avalokiteśvara", "fonte": "id" } ] } ]
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "paradas": [ { "id": "sanchi", "lugar": "Sanchi", "forma": "sinais", "sinais": ["roda"], "o_que_mudou": "…", "fonte": "s3" },
//     { "id": "gandara", "lugar": "Gandara", "forma": "figura", "img": "i-u14-buda-gandara",
//       "olhe": [ { "x": 0.5, "y": 0.6, "titulo": "O manto", "texto": "…" } ], "o_que_mudou": "…", "fonte": "s5" } ] }
// Sem duas paradas com lugar, a peça some. Nada anima nesta cena (com ou sem movimento reduzido).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var SINAIS = { pegadas: 'Pegadas', roda: 'Roda', arvore: 'Árvore', trono: 'Trono vazio' };

  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function imagemDe(dados, idI, U) {
    var u = dados && dados.unidade, ims = u && u.midias && u.midias.imagens;
    if (!idI || !Array.isArray(ims)) return null;
    for (var i = 0; i < ims.length; i++) if (ims[i] && ims[i].id === idI && U.idOk(ims[i].arquivo)) return ims[i];
    return null;
  }

  // os sinais, em desenho nosso (centrados em 0,0, cabem em 100 x 100)
  function desenhaSinal(s, nome) {
    var g = s('g', { class: 'pc-buda-sinal' });
    if (nome === 'pegadas') {
      [-18, 18].forEach(function (dx, k) {
        var y = k ? -8 : 8;
        g.appendChild(s('path', { d: 'M' + dx + ' ' + (y + 30) + 'c-11 0 -15 -12 -14 -28c1 -16 6 -26 14 -26s13 10 14 26c1 16 -3 28 -14 28z', class: 'pc-buda-traco' }));
        for (var d = 0; d < 5; d++) g.appendChild(s('circle', { cx: dx - 10 + d * 5, cy: y - 30 - (d === 0 || d === 4 ? 0 : 3), r: d === 0 ? 3.4 : 2.6, class: 'pc-buda-cheio' }));
      });
    } else if (nome === 'roda') {
      g.appendChild(s('circle', { cx: 0, cy: 0, r: 40, class: 'pc-buda-traco' }));
      g.appendChild(s('circle', { cx: 0, cy: 0, r: 8, class: 'pc-buda-traco' }));
      for (var r = 0; r < 8; r++) {
        var a = r * Math.PI / 4;
        g.appendChild(s('line', { x1: Math.cos(a) * 8, y1: Math.sin(a) * 8, x2: Math.cos(a) * 40, y2: Math.sin(a) * 40, class: 'pc-buda-traco' }));
      }
    } else if (nome === 'arvore') {
      g.appendChild(s('path', { d: 'M-5 44C-3 30 -3 16 -6 4M5 44C3 30 3 16 6 4M0 30C-6 22 -14 18 -20 16M0 24C6 16 12 12 18 10', class: 'pc-buda-traco' }));
      g.appendChild(s('path', { d: 'M-30 8C-44 8 -46 -12 -34 -16C-38 -32 -20 -42 -10 -34C-6 -48 14 -48 16 -34C28 -42 44 -30 36 -16C48 -10 42 10 30 8C24 16 -22 16 -30 8Z', class: 'pc-buda-folha' }));
      [[-18, -14], [2, -26], [20, -10], [-4, -4], [16, -26], [-22, -28]].forEach(function (f) {
        g.appendChild(s('path', { d: 'M' + f[0] + ' ' + (f[1] + 5) + 'C' + (f[0] - 5) + ' ' + f[1] + ' ' + (f[0] - 2) + ' ' + (f[1] - 5) + ' ' + f[0] + ' ' + (f[1] - 7) + 'C' + (f[0] + 2) + ' ' + (f[1] - 5) + ' ' + (f[0] + 5) + ' ' + f[1] + ' ' + f[0] + ' ' + (f[1] + 5) + 'Z', class: 'pc-buda-cheio pc-buda-folhinha' }));
      });
    } else if (nome === 'trono') {
      g.appendChild(s('path', { d: 'M-34 6H34V18H-34ZM-28 18V44M28 18V44M-26 6V-30C-26 -38 26 -38 26 -30V6', class: 'pc-buda-traco' }));
      g.appendChild(s('path', { d: 'M-40 44H40', class: 'pc-buda-traco' }));
      g.appendChild(s('path', { d: 'M-18 -6H18', class: 'pc-buda-traco pc-buda-fino' }));
    }
    return g;
  }

  APRENDIZ.peca('buda-muda', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ;
    var paradas = [];
    lista(args.paradas).slice(0, 8).forEach(function (p, i) {
      try {
        if (!p || !p.lugar) return;
        var lat = num(p.lat), lon = num(p.lon), geo = lat != null && lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
        var o = { id: U.idOk(p.id) ? p.id : 'p' + i, lugar: txt(p.lugar), no: p.no, lat: geo ? lat : null, lon: geo ? lon : null, quando: txt(p.quando_txt), mudou: txt(p.o_que_mudou), fonte: p.fonte, forma: 'texto', sinais: [], img: null, olhe: [] };
        if (p.forma === 'sinais') {
          o.sinais = lista(p.sinais).filter(function (x, k, l) { return SINAIS[x] && l.indexOf(x) === k; }).slice(0, 4);
          if (o.sinais.length) o.forma = 'sinais';
        } else if (p.forma === 'figura') {
          o.img = imagemDe(dados, p.img, U);
          if (o.img) {
            o.forma = 'figura';
            o.olhe = lista(p.olhe).filter(function (q) { return q && q.titulo && num(q.x) != null && num(q.y) != null; }).slice(0, 4)
              .map(function (q) { return { x: Math.max(0, Math.min(1, q.x)), y: Math.max(0, Math.min(1, q.y)), titulo: txt(q.titulo), texto: txt(q.texto) }; });
          }
        }
        paradas.push(o);
      } catch (e) {}
    });
    if (paradas.length < 2) return;
    var nomes = lista(args.nomes).filter(function (n) { return n && lista(n.formas).some(function (f) { return f && f.nome; }); }).slice(0, 3)
      .map(function (n) { return { figura: txt(n.figura), formas: lista(n.formas).filter(function (f) { return f && f.nome; }).slice(0, 8).map(function (f) { return { lingua: txt(f.lingua), nome: txt(f.nome), fonte: f.fonte }; }) }; });
    var reduz = !!U.reduz;
    var pi = 0, olho = -1, modo = '', mundo = null, colW = 0;

    var raiz = h('div', { class: 'pc-c pc-buda' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha uma parada da rota. Nas fotos, os números marcam o que a ficha do museu diz que mudou.'));
    var trilho = h('ol', { class: 'pc-buda-trilho', 'aria-label': 'Paradas da rota' });
    var mapa = h('div', { class: 'pc-buda-mapa' });
    var palco = h('div', { class: 'pc-buda-palco' });
    var olheL = h('ol', { class: 'pc-buda-olhe' });
    var ficha = h('div', { class: 'pc-buda-ficha', 'aria-live': 'polite' });
    var nomesCx = h('div', { class: 'pc-buda-nomes' });
    var esq = h('div', { class: 'pc-buda-esq' }, trilho);
    var meio = h('div', { class: 'pc-buda-meio' }, palco, olheL);
    var dir = h('div', { class: 'pc-buda-dir' }, ficha, nomesCx, mapa);
    raiz.appendChild(h('div', { class: 'pc-buda-g' }, esq, meio, dir));
    el.appendChild(raiz);

    // ---------- trilho ----------
    var bts = paradas.map(function (p, i) {
      var b = h('button', { type: 'button', class: 'pc-buda-par', 'aria-pressed': i === pi ? 'true' : 'false', onclick: function () { vai(i); } },
        h('span', { class: 'pc-buda-par-n num' }, String(i + 1)),
        h('span', { class: 'pc-buda-par-x' }, h('span', { class: 'pc-buda-par-l' }, p.lugar), p.quando ? h('span', { class: 'pc-buda-par-q' }, p.quando) : null,
          h('span', { class: 'pc-buda-par-f' }, p.forma === 'sinais' ? 'sinais' : p.forma === 'figura' ? 'foto de museu' : 'sem foto')));
      b.addEventListener('keydown', function (ev) {
        var k = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return;
        ev.preventDefault();
        var j = Math.max(0, Math.min(paradas.length - 1, i + k));
        vai(j); bts[j].focus();
      });
      trilho.appendChild(h('li', null, b));
      return b;
    });

    // ---------- palco: foto, sinais ou cartão ----------
    var foto = null;
    function credito(im) {
      var partes = [h('span', null, txt(im.autor) || 'autor desconhecido')];
      if (im.obra_data) partes.push(h('span', null, ', ' + txt(im.obra_data)));
      if (im.museu) partes.push(h('span', null, ' · ' + txt(im.museu)));
      partes.push(h('span', null, ' · '), U.link(txt(im.licenca) || 'licença', im.licenca_url));
      if (im.pagina) partes.push(h('span', null, ' · '), U.link(im.origem === 'commons' ? 'página no Commons' : 'página da obra', im.pagina));
      return h('span', { class: 'pc-buda-cred' }, partes);
    }
    function poePalco() {
      U.limpa(palco); U.limpa(olheL); foto = null; olho = -1;
      var p = paradas[pi];
      palco.setAttribute('data-forma', p.forma);
      if (p.forma === 'figura') {
        var im = p.img, w = +im.largura || 1280, hh = +im.altura || 1280;
        var img = h('img', { src: A.raiz + 'img/' + im.arquivo + '-640.webp', srcset: A.raiz + 'img/' + im.arquivo + '-640.webp 640w, ' + A.raiz + 'img/' + im.arquivo + '-1280.webp 1280w',
          sizes: '(min-width: 1000px) 560px, 100vw', width: String(w), height: String(hh), alt: txt(im.alt), decoding: 'async' });
        var quadro = h('div', { class: 'pc-buda-quadro' }, img);
        quadro.style.setProperty('aspect-ratio', w + ' / ' + hh);
        p.olhe.forEach(function (q, k) {
          var b = h('button', { type: 'button', class: 'pc-buda-pt', 'aria-pressed': 'false', 'aria-label': 'Olhe aqui ' + (k + 1) + ': ' + q.titulo, onclick: function () { olhe(k); } }, String(k + 1));
          b.style.setProperty('left', (q.x * 100).toFixed(2) + '%');
          b.style.setProperty('top', (q.y * 100).toFixed(2) + '%');
          quadro.appendChild(b);
          olheL.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-buda-li', 'aria-pressed': 'false', onclick: function () { olhe(k); } }, h('span', { class: 'pc-buda-li-n num' }, String(k + 1)), q.titulo)));
        });
        var fig = h('figure', { class: 'pc-buda-fig' }, quadro, h('figcaption', null, im.legenda ? h('span', { class: 'pc-buda-leg' }, txt(im.legenda)) : null, credito(im)));
        palco.appendChild(fig);
        foto = { quadro: quadro, fig: fig, ar: w / hh };
        medeFoto();
      } else if (p.forma === 'sinais') {
        var n = p.sinais.length, W = n * 120 + 20;
        var svg = s('svg', { viewBox: '0 0 ' + W + ' 160', class: 'pc-buda-sinais', role: 'img', 'aria-label': 'Desenho do Aprendiz com os sinais desta parada: ' + p.sinais.map(function (x) { return SINAIS[x].toLowerCase(); }).join(', ') + '. Sem figura.' });
        svg.style.setProperty('max-width', Math.min(520, n * 170 + 40) + 'px');   // um sinal só não ocupa o quadro inteiro
        p.sinais.forEach(function (nome, k) {
          var g = desenhaSinal(s, nome);
          g.setAttribute('transform', 'translate(' + (70 + k * 120) + ' 66)');
          svg.appendChild(g);
          svg.appendChild(s('text', { x: 70 + k * 120, y: 146, 'text-anchor': 'middle', class: 'pc-buda-sinal-t' }, SINAIS[nome]));
        });
        palco.appendChild(h('figure', { class: 'pc-buda-fig pc-buda-fig-s' }, h('div', { class: 'pc-buda-pedra' }, svg),
          h('figcaption', null, h('span', { class: 'pc-buda-cred' }, 'Desenho do Aprendiz: os sinais, não a pedra. Aqui não há figura.'))));
      } else {
        palco.appendChild(h('div', { class: 'pc-buda-semfoto' }, h('p', { class: 'pc-buda-semfoto-t' }, 'Sem foto livre para esta parada'), h('p', { class: 'pc-c-nota' }, 'O Aprendiz só mostra obra com licença livre e não desenha a figura. O que mudou está no texto.')));
      }
    }
    function medeFoto() {
      if (!foto) return;
      var cw = meio.getBoundingClientRect().width || colW || 320;
      var maxH = modo === 'estreito' ? 440 : 560;
      var w = Math.min(cw, maxH * foto.ar);
      foto.quadro.style.setProperty('width', Math.round(w) + 'px');
      foto.fig.style.setProperty('max-width', Math.max(Math.round(w), Math.min(cw, 420)) + 'px');
    }
    function olhe(k) {
      var p = paradas[pi], q = p.olhe[k];
      if (!q) return;
      olho = k;
      Array.prototype.forEach.call(palco.querySelectorAll('.pc-buda-pt'), function (b, j) { b.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
      Array.prototype.forEach.call(olheL.querySelectorAll('.pc-buda-li'), function (b, j) { b.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
      poeFicha();
    }

    // ---------- ficha ----------
    function poeFicha() {
      var p = paradas[pi];
      U.limpa(ficha);
      ficha.appendChild(h('p', { class: 'pc-c-k' }, 'Parada ' + (pi + 1) + ' de ' + paradas.length));
      ficha.appendChild(h('p', { class: 'pc-buda-lugar' }, p.lugar));
      if (p.quando) ficha.appendChild(h('p', { class: 'pc-buda-quando' }, p.quando));
      if (p.mudou) ficha.appendChild(h('div', { class: 'pc-buda-mudou' }, h('p', { class: 'pc-c-k' }, 'O que mudou'), h('p', null, p.mudou)));
      var f = fonteDe(dados, p.fonte);
      if (f) ficha.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      if (olho >= 0 && p.olhe[olho]) {
        var q = p.olhe[olho];
        ficha.appendChild(h('div', { class: 'pc-buda-fala' + (reduz ? '' : ' pc-c-sobe') }, h('p', { class: 'pc-c-k' }, 'Olhe aqui ' + (olho + 1)), h('p', { class: 'pc-buda-fala-t' }, q.titulo), q.texto ? h('p', null, q.texto) : null));
      } else if (p.olhe.length) ficha.appendChild(h('p', { class: 'pc-c-nota' }, 'Toque nos números da foto para olhar de perto.'));
      if (A.focar && U.idOk(p.no)) ficha.appendChild(h('button', { type: 'button', class: 'pc-buda-atlas', onclick: function () { try { A.focar({ no: p.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } catch (e) {} } }, 'Ver ' + p.lugar + ' no atlas'));
    }

    // ---------- o nome também muda ----------
    if (nomes.length) {
      nomesCx.appendChild(h('p', { class: 'pc-c-k' }, 'O nome também muda'));
      nomes.forEach(function (n) {
        var cadeia = h('ol', { class: 'pc-buda-cadeia' });
        n.formas.forEach(function (fm) { cadeia.appendChild(h('li', null, fm.lingua ? h('span', { class: 'pc-buda-ling' }, fm.lingua) : null, h('span', { class: 'pc-buda-nome', lang: '' }, fm.nome))); });
        nomesCx.appendChild(h('div', { class: 'pc-buda-fig-n' }, n.figura ? h('p', { class: 'pc-buda-figura' }, n.figura) : null, cadeia));
        var vistas = {}, fs = [];
        n.formas.forEach(function (fm) { if (fm.fonte && !vistas[fm.fonte]) { vistas[fm.fonte] = 1; var f = fonteDe(dados, fm.fonte); if (f) fs.push(f); } });
        fs.forEach(function (f) { nomesCx.appendChild(U.fonte(f.titulo || 'fonte', f.url)); });
      });
    }

    // ---------- mapa pequeno ----------
    var MP = null;
    function desenhaMapa() {
      U.limpa(mapa); MP = null;
      var geo = paradas.filter(function (p) { return p.lat != null; });
      if (!mundo || geo.length < 2 || modo === 'estreito') { mapa.hidden = true; return; }
      mapa.hidden = false;
      var w = Math.round(mapa.getBoundingClientRect().width) || 220, alt = Math.round(w * 0.72);
      var pr = geo.map(function (p) { return U.projeta(p.lat, p.lon, mundo.proj); });
      var x0 = Math.min.apply(null, pr.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pr.map(function (p) { return p[0]; }));
      var y0 = Math.min.apply(null, pr.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pr.map(function (p) { return p[1]; }));
      var lv = Math.max(60, (x1 - x0) * 1.3), av = Math.max(40, (y1 - y0) * 1.4), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
      var vb = [cx - lv / 2, cy - av / 2], k = lv / w;
      function px(lat, lon) { var p = U.projeta(lat, lon, mundo.proj); return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; }
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, class: 'pc-buda-mapa-svg', role: 'img', focusable: 'false', 'aria-label': 'Mapa pequeno com as paradas: ' + geo.map(function (p) { return p.lugar; }).join(', ') + '. Serve para situar, não para medir.' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-buda-mar' }));
      var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
      gm.appendChild(s('path', { d: mundo.terra, class: 'pc-buda-terra', 'vector-effect': 'non-scaling-stroke' }));
      svg.appendChild(gm);
      var pts = paradas.map(function (p) { return p.lat != null ? px(p.lat, p.lon) : null; });
      var d = '', primeira = true;
      pts.forEach(function (q) { if (q) { d += (primeira ? 'M' : 'L') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); primeira = false; } });
      svg.appendChild(s('path', { d: d, class: 'pc-buda-rota' }));
      var marcas = pts.map(function (q, i) {
        if (!q) return null;
        var c = s('circle', { cx: q[0], cy: q[1], r: 4.5, class: 'pc-buda-mpt' });
        c.addEventListener('click', function () { vai(i); });
        svg.appendChild(c);
        return c;
      });
      var rot = s('text', { class: 'pc-buda-mrot pc-c-halo' });
      svg.appendChild(rot);
      mapa.appendChild(svg);
      mapa.appendChild(h('p', { class: 'pc-c-nota' }, 'Serve para situar, não para medir.'));
      MP = { pts: pts, marcas: marcas, rot: rot, w: w };
    }
    function poeMapa() {
      if (!MP) return;
      MP.marcas.forEach(function (c, i) { if (c) c.setAttribute('data-estado', i === pi ? 'aqui' : 'outra'); });
      var q = MP.pts[pi];
      if (q) {
        MP.rot.textContent = paradas[pi].lugar;
        MP.rot.setAttribute('x', Math.max(4, Math.min(MP.w - 4, q[0])).toFixed(1));
        MP.rot.setAttribute('y', (q[1] - 9).toFixed(1));
        MP.rot.setAttribute('text-anchor', q[0] < 40 ? 'start' : q[0] > MP.w - 40 ? 'end' : 'middle');
      } else MP.rot.textContent = '';
    }

    // ---------- andar ----------
    function vai(i, quieto) {
      pi = Math.max(0, Math.min(paradas.length - 1, i));
      bts.forEach(function (b, j) { b.setAttribute('aria-pressed', j === pi ? 'true' : 'false'); b.setAttribute('aria-current', j === pi ? 'step' : 'false'); });
      poePalco(); poeFicha(); poeMapa();
      var b = bts[pi];
      if (modo === 'estreito' && b && b.scrollIntoView) try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      if (!quieto) U.anuncia('Parada ' + (pi + 1) + ': ' + paradas[pi].lugar + '.');
    }

    U.aoMedir(raiz, function (w) {
      var novo = w >= 1000 ? 'largo' : w >= 640 ? 'medio' : 'estreito';
      raiz.classList.toggle('pc-largo', novo === 'largo');
      raiz.classList.toggle('pc-buda-medio', novo === 'medio');
      colW = w;
      if (novo !== modo) { modo = novo; (modo === 'largo' ? esq : dir).appendChild(mapa); desenhaMapa(); poeMapa(); }
      medeFoto();
    });
    if (!modo) modo = 'estreito';
    vai(0, true);
    A.dados('mundo').then(function (m) { mundo = m; desenhaMapa(); poeMapa(); }, function () { mapa.hidden = true; });

    // gêmeo em texto
    raiz.appendChild(U.tabela('Ver as paradas em texto', ['Parada', 'Lugar', 'O que se vê', 'O que mudou'], paradas.map(function (p, i) {
      return [String(i + 1), p.lugar + (p.quando ? ', ' + p.quando : ''), p.forma === 'sinais' ? 'sinais: ' + p.sinais.map(function (x) { return SINAIS[x].toLowerCase(); }).join(', ') : p.forma === 'figura' ? (txt(p.img.legenda) || 'foto de museu') : 'sem foto', p.mudou];
    })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'Fotos de museus com licença livre; os sinais e o mapa são desenho do Aprendiz. A peça não desenha a figura do Buda.'));
  });
})();
