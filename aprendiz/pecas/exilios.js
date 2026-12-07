// Cena "exilios" (U26, O século das guerras): um mapa do Atlântico Norte e do Sul com um cursor de anos (1933 a 1945).
// Cada pessoa é uma linha que sai de uma cidade e avança parada por parada conforme o ano; ao tocar na linha (ou no nome
// da lista), a ficha diz onde ela estava naquele ano e o que escreveu no caminho. Linhas que param (quem não chegou)
// terminam num ponto com o nome do lugar, sem enfeite. Um filtro "quem veio para o Brasil", com a linha de texto que os
// args trouxerem ("nota_brasil"). Sóbria: traço fino, sem ícone de mala, sem barco.
// A peça NÃO inventa lugar, ano nem obra: as paradas chegam pelos args, com fonte. O mapa serve para situar, não para medir.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "de": 1933, "ate": 1945, "ano": 1940,        (o cursor; "ano" é onde ele começa)
//     "pessoas": [                                 (2 a 10; pessoa sem "fonte" ou com menos de 2 paradas válidas não entra)
//       { "nome": "Hannah Arendt", "no": "arendt",
//         "paradas": [                             (2 a 7, em ordem; parada sem lat/lon/ano não entra)
//           { "lugar": "Berlim", "lat": 52.52, "lon": 13.4, "ano": 1933, "quando_txt": "…", "texto": "…" } ],
//         "escreveu": [ { "obra": "…", "ano": 1951 } ],
//         "chegou": true,                          (false: a linha termina num ponto, no último lugar)
//         "brasil": false,                         (true: entra no filtro "quem veio para o Brasil")
//         "fonte": "id de fonte da unidade" } ],
//     "nota_brasil": { "texto": "…", "fonte": "id" }   (opcional: aparece com o filtro do Brasil ligado)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "de": 1933, "ate": 1945, "ano": 1940,
//     "pessoas": [ { "nome": "Exemplo A", "paradas": [ { "lugar": "Berlim", "lat": 52.52, "lon": 13.4, "ano": 1933, "texto": "Exemplo." },
//                                                     { "lugar": "Nova York", "lat": 40.7, "lon": -74.0, "ano": 1941, "texto": "Exemplo." } ],
//                    "escreveu": [ { "obra": "Exemplo", "ano": 1951 } ], "chegou": true, "brasil": false, "fonte": "s2" },
//                  { "nome": "Exemplo B", "paradas": [ … ], "chegou": false, "fonte": "s8" } ] }
// Com menos de duas pessoas válidas, a peça não desenha nada (a casca a esconde).
// Celular: a lista das pessoas; ao escolher uma, o mapa mostra só a linha dela e as paradas em lista. Computador: todas as
// linhas no mapa largo, a lista ao lado, o cursor na largura inteira. Movimento reduzido: sem "Tocar os anos"; só passos.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }

  APRENDIZ.peca('exilios', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, reduz = !!U.reduz;

    // ---------- os dados ----------
    var pessoas = [];
    (Array.isArray(args.pessoas) ? args.pessoas : []).slice(0, 10).forEach(function (p, k) {
      try {
        if (!p || typeof p !== 'object' || typeof p.fonte !== 'string' || !p.fonte) return;
        var nome = limpaT(p.nome, 60); if (!nome) return;
        var par = [];
        (Array.isArray(p.paradas) ? p.paradas : []).slice(0, 7).forEach(function (q) {
          try {
            var lat = num(q && q.lat), lon = num(q && q.lon), ano = num(q && q.ano), lugar = limpaT(q && q.lugar, 50);
            if (lat == null || lon == null || ano == null || !lugar || Math.abs(lat) > 90 || Math.abs(lon) > 180) return;
            par.push({ lugar: lugar, lat: lat, lon: lon, ano: Math.round(ano), quando: limpaT(q.quando_txt, 60), texto: limpaT(q.texto, 400) });
          } catch (e) { /* uma parada estragada não apaga a linha */ }
        });
        if (par.length < 2) return;
        var esc = (Array.isArray(p.escreveu) ? p.escreveu : []).filter(function (o) { return o && limpaT(o.obra); }).slice(0, 8)
          .map(function (o) { return { obra: limpaT(o.obra, 120), ano: num(o.ano) != null ? Math.round(o.ano) : null }; });
        pessoas.push({ i: pessoas.length, nome: nome, no: U.idOk(p.no) ? p.no : null, par: par, esc: esc, chegou: p.chegou !== false, brasil: p.brasil === true, fonte: p.fonte });
      } catch (e) {}
    });
    if (pessoas.length < 2) return;
    var anosTodos = [];
    pessoas.forEach(function (p) { p.par.forEach(function (q) { anosTodos.push(q.ano); }); });
    var de = num(args.de) != null ? Math.round(args.de) : Math.min.apply(null, anosTodos);
    var ate = num(args.ate) != null ? Math.round(args.ate) : Math.max.apply(null, anosTodos);
    if (ate <= de) ate = de + 1;
    var ano = num(args.ano) != null ? Math.max(de, Math.min(ate, Math.round(args.ano))) : de;
    var temBrasil = pessoas.some(function (p) { return p.brasil; });
    var notaBr = args.nota_brasil && limpaT(args.nota_brasil.texto) && typeof args.nota_brasil.fonte === 'string' ? { texto: limpaT(args.nota_brasil.texto, 500), fonte: args.nota_brasil.fonte } : null;
    var porNo = {};
    try { ((dados && dados.atlas && dados.atlas.nos) || []).forEach(function (n) { if (n && n.id) porNo[n.id] = n; }); } catch (e) {}

    var raiz = h('div', { class: 'pc-c pc-exi' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Ande nos anos e veja até onde cada pessoa tinha chegado. Toque numa linha, ou num nome, para ler a ficha.'));
    el.appendChild(raiz);

    var sel = -1, soBrasil = false;
    function visiveis() { return pessoas.filter(function (p) { return !soBrasil || p.brasil; }); }
    function onde(p, a) { var k = -1; p.par.forEach(function (q, j) { if (q.ano <= a) k = j; }); return k; }   // última parada alcançada (-1: ainda não saiu)
    // O que a lista diz num ano. A cena só sabe das paradas que a fonte dá: entre duas paradas, ela não diz onde a
    // pessoa estava (diz qual foi a última parada e de quando); antes da primeira, diz quando a linha começa.
    function estadoDe(p, a) {
      var k = onde(p, a), q = k >= 0 ? p.par[k] : null, fim = k === p.par.length - 1;
      if (k < 0) return 'Em ' + a + ': a linha começa em ' + p.par[0].ano + ', em ' + p.par[0].lugar;
      if (fim) return 'Em ' + a + ': ' + (p.chegou ? 'chegou a ' : 'a linha para em ') + q.lugar + (q.ano < a ? ' (' + q.ano + ')' : '');
      if (q.ano === a) return 'Em ' + a + ': ' + q.lugar;
      return 'Até ' + a + ': última parada em ' + q.lugar + ' (' + q.ano + ')';
    }

    var grade = h('div', { class: 'pc-exi-g' });
    var lado = h('div', { class: 'pc-exi-lado' });
    var quadro = h('div', { class: 'pc-c-quadro pc-exi-q' });
    grade.appendChild(lado); grade.appendChild(quadro);
    raiz.appendChild(grade);

    // ---------- a lista e a ficha ----------
    var filtro = null, notaEl = h('div', { class: 'pc-exi-nbr', 'aria-live': 'polite' });
    if (temBrasil) {
      filtro = h('button', { type: 'button', class: 'pc-c-bt pc-exi-filtro', 'aria-pressed': 'false', onclick: function () {
        soBrasil = !soBrasil; filtro.setAttribute('aria-pressed', soBrasil ? 'true' : 'false');
        if (sel >= 0 && soBrasil && !pessoas[sel].brasil) sel = -1;
        desenhaTudo();
      } }, 'Só quem veio para o Brasil');
      lado.appendChild(filtro);
      lado.appendChild(notaEl);
    }
    var ul = h('ul', { class: 'pc-exi-pessoas', 'aria-label': 'As pessoas' });
    lado.appendChild(ul);
    var ficha = h('div', { class: 'pc-exi-ficha', 'aria-live': 'polite' });
    lado.appendChild(ficha);

    function desenhaLista() {
      U.limpa(ul);
      visiveis().forEach(function (p) {
        ul.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-exi-p-bt', 'aria-pressed': p.i === sel ? 'true' : 'false', onclick: function () { escolhe(p.i === sel ? -1 : p.i); } },
          h('span', { class: 'pc-exi-p-n' }, h('span', { class: 'pc-exi-p-traco' + (p.chegou ? '' : ' para'), 'aria-hidden': 'true' }), p.nome),
          h('span', { class: 'pc-exi-p-e' }, estadoDe(p, ano)))));
      });
    }
    function desenhaFicha() {
      U.limpa(ficha);
      if (soBrasil && notaEl) {
        U.limpa(notaEl);
        if (notaBr) { var fn = fonteDe(dados, notaBr.fonte); notaEl.appendChild(h('p', { class: 'pc-exi-nbr-t' }, notaBr.texto)); if (fn) notaEl.appendChild(U.fonte(fn.titulo || 'fonte', fn.url)); }
      } else if (notaEl) U.limpa(notaEl);
      if (sel < 0) { ficha.appendChild(h('p', { class: 'pc-c-nota' }, 'Escolha uma pessoa para ver as paradas dela.')); return; }
      var p = pessoas[sel], k = onde(p, ano);
      var cx = h('div', { class: 'pc-exi-f' + (reduz ? '' : ' pc-c-sobe') });
      cx.appendChild(h('p', { class: 'pc-exi-f-n' }, p.nome));
      if (k < 0) cx.appendChild(h('p', { class: 'pc-exi-f-agora' }, 'Em ' + ano + ', a linha ainda não começou: a primeira parada é ' + p.par[0].lugar + ' (' + (p.par[0].quando || p.par[0].ano) + ').'));
      else {
        var q = p.par[k], exato = q.ano === ano || k === p.par.length - 1;
        cx.appendChild(h('p', { class: 'pc-exi-f-agora' }, (exato ? 'Em ' + ano + ': ' : 'Até ' + ano + ', a última parada é ') + q.lugar + ' (' + (q.quando || q.ano) + ').'));
        if (q.texto) cx.appendChild(h('p', { class: 'pc-exi-f-x' }, q.texto));
      }
      var ol = h('ol', { class: 'pc-exi-par' });
      p.par.forEach(function (q, j) {
        var est = j < k ? 'passou' : j === k ? 'aqui' : 'depois';
        ol.appendChild(h('li', { 'data-estado': est }, h('span', { class: 'pc-exi-par-a num' }, String(q.ano)), h('span', { class: 'pc-exi-par-l' }, q.lugar + (j === p.par.length - 1 && !p.chegou ? ' (a linha para aqui)' : ''))));
      });
      cx.appendChild(ol);
      if (p.esc.length) {
        cx.appendChild(h('p', { class: 'pc-c-k' }, 'Escreveu no caminho'));
        var ue = h('ul', { class: 'pc-exi-esc' });
        p.esc.forEach(function (o) {
          var depois = o.ano != null && o.ano > ano;
          ue.appendChild(h('li', { 'data-estado': depois ? 'depois' : 'ja' }, o.obra + (o.ano != null ? ' (' + o.ano + ')' : ''), depois ? h('span', { class: 'pc-exi-esc-k' }, ' depois de ' + ano) : null));
        });
        cx.appendChild(ue);
      }
      var f = fonteDe(dados, p.fonte);
      if (f) cx.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      if (p.no && porNo[p.no] && A.focar) cx.appendChild(h('button', { type: 'button', class: 'pc-exi-atlas', onclick: function () { try { A.focar({ no: p.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } catch (e) {} } }, 'Ver no atlas: ' + (porNo[p.no].curto || porNo[p.no].titulo)));
      ficha.appendChild(cx);
    }

    // ---------- o cursor dos anos ----------
    var cursor = h('div', { class: 'pc-exi-cursor' });
    var rotAno = h('p', { class: 'pc-exi-ano num', 'aria-hidden': 'true' }, String(ano));
    var range = h('input', { type: 'range', class: 'pc-c-range pc-exi-range', min: String(de), max: String(ate), step: '1', value: String(ano), 'aria-label': 'Ano', 'aria-valuetext': String(ano) });
    var btAnt = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': 'Ano anterior', onclick: function () { para(); poeAno(ano - 1); } }, '‹');
    var btProx = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': 'Ano seguinte', onclick: function () { para(); poeAno(ano + 1); } }, '›');
    var btToca = reduz ? null : h('button', { type: 'button', class: 'pc-c-bt pc-exi-toca', onclick: function () { if (tocando) para(); else toca(); } }, 'Tocar os anos');
    var marcasAno = h('div', { class: 'pc-exi-marcas', 'aria-hidden': 'true' }, h('span', null, String(de)), h('span', null, String(ate)));
    cursor.appendChild(h('div', { class: 'pc-exi-cur-l' }, rotAno, h('div', { class: 'pc-exi-cur-r' }, range, marcasAno)));
    cursor.appendChild(h('div', { class: 'pc-c-ctl pc-exi-cur-bts' }, btAnt, btProx, btToca));
    grade.appendChild(cursor);
    range.addEventListener('input', function () { para(); poeAno(+range.value); });
    var tocando = 0;
    function toca() {
      if (ano >= ate) poeAno(de);
      btToca.textContent = 'Parar';
      tocando = setInterval(function () { if (!el.isConnected || ano >= ate) { para(); return; } poeAno(ano + 1); }, 900);
    }
    function para() { if (tocando) { clearInterval(tocando); tocando = 0; } if (btToca) btToca.textContent = 'Tocar os anos'; }
    function poeAno(a) {
      a = Math.max(de, Math.min(ate, Math.round(a)));
      if (a === ano && range.value === String(a)) return;
      ano = a; range.value = String(a); range.setAttribute('aria-valuetext', String(a)); rotAno.textContent = String(a);
      btAnt.disabled = ano <= de; btProx.disabled = ano >= ate;
      desenhaLista(); desenhaFicha(); desenhaLinhas(true);
    }

    // ---------- o mapa ----------
    var mundo = null, falhou = false, larg = 0, M = null, antes = {};
    function desenhaMapa() {
      U.limpa(quadro); M = null;
      if (falhou) { quadro.classList.add('pc-exi-semmapa'); quadro.appendChild(h('p', { class: 'pc-c-nota pc-exi-mnota' }, 'O mapa não carregou; a lista ao lado tem todas as paradas.')); return; }
      if (!mundo || !(larg > 40)) return;
      var w = larg, alt = Math.round(w * (w < 560 ? 0.95 : 0.62));
      // no celular, com uma pessoa escolhida, o mapa enquadra só a linha dela
      var pts = [], zoom = !raiz.classList.contains('pc-largo') && sel >= 0;
      (zoom ? [pessoas[sel]] : pessoas).forEach(function (p) { p.par.forEach(function (q) { pts.push(U.projeta(q.lat, q.lon, mundo.proj)); }); });
      var x0 = Math.min.apply(null, pts.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pts.map(function (p) { return p[0]; }));
      var y0 = Math.min.apply(null, pts.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pts.map(function (p) { return p[1]; }));
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lv = Math.max(zoom ? 170 : 60, (x1 - x0) * (zoom ? 1.5 : 1.18)), av = Math.max(40, (y1 - y0) * (zoom ? 1.6 : 1.22));
      if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
      var vb = [cx - lv / 2, cy - av / 2], k = lv / w;
      function px(lat, lon) { var p = U.projeta(lat, lon, mundo.proj); return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; }
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-exi-svg', role: 'img',
        'aria-label': 'Mapa do Atlântico com as linhas de ' + pessoas.length + ' pessoas, da Europa para as Américas e outros lugares. O mapa serve para situar, não para medir; a lista tem as paradas em texto.' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-exi-mar' }));
      var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
      gm.appendChild(s('path', { d: mundo.terra, class: 'pc-exi-terra', 'vector-effect': 'non-scaling-stroke' }));
      svg.appendChild(gm);
      var camadaL = s('g', { class: 'pc-exi-linhas' });
      var camadaR = s('g', { class: 'pc-exi-rotulos' });
      svg.appendChild(camadaL); svg.appendChild(camadaR);
      quadro.appendChild(svg);
      quadro.appendChild(h('p', { class: 'pc-c-nota pc-exi-mnota' }, 'O mapa serve para situar, não para medir. Cada linha liga as paradas de uma pessoa num traço de esquema, na ordem que a fonte dá; não é o caminho exato.'));
      M = { svg: svg, L: camadaL, R: camadaR, px: px, w: w, alt: alt, zoom: zoom };
      desenhaLinhas(false);
    }
    function arco(a, b) {
      // uma curva leve entre duas paradas (para as linhas que saem do mesmo lugar não se cobrirem)
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, c = Math.min(40, l * 0.12);
      return 'Q' + ((a[0] + b[0]) / 2 + dy / l * c).toFixed(1) + ' ' + ((a[1] + b[1]) / 2 - dx / l * c).toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    }
    function desenhaLinhas(animar) {
      if (!M) return;
      U.limpa(M.L); U.limpa(M.R);
      var lista = visiveis(), largo = raiz.classList.contains('pc-largo');
      if (!largo && sel >= 0) lista = lista.filter(function (p) { return p.i === sel; });
      var ocupados = [], rotulos = [];
      // as não escolhidas embaixo, a escolhida por cima
      lista.slice().sort(function (p, q) { return (p.i === sel) - (q.i === sel); }).forEach(function (p) {
        var k = onde(p, ano), xy = p.par.map(function (q) { return M.px(q.lat, q.lon); }), eSel = p.i === sel;
        var g = s('g', { class: 'pc-exi-pessoa' + (eSel ? ' sel' : '') + (sel >= 0 && !eSel ? ' apaga' : ''), 'data-i': String(p.i) });
        // o caminho que falta (só da escolhida), bem apagado
        if (eSel && k < p.par.length - 1) {
          var df = 'M' + xy[Math.max(0, k)][0].toFixed(1) + ' ' + xy[Math.max(0, k)][1].toFixed(1);
          for (var j = Math.max(0, k) + 1; j < xy.length; j++) df += arco(xy[j - 1], xy[j]);
          g.appendChild(s('path', { d: df, class: 'pc-exi-falta' }));
        }
        if (k >= 1) {
          var d = 'M' + xy[0][0].toFixed(1) + ' ' + xy[0][1].toFixed(1);
          for (var jj = 1; jj <= k; jj++) d += arco(xy[jj - 1], xy[jj]);
          g.appendChild(s('path', { d: d, class: 'pc-exi-toque' }));
          var linha = s('path', { d: d, class: 'pc-exi-linha' });
          g.appendChild(linha);
          // o trecho novo se desenha quando o ano avança
          if (animar && !reduz && antes[p.i] != null && k > antes[p.i]) {
            try { var L = linha.getTotalLength(); linha.style.setProperty('stroke-dasharray', L.toFixed(1)); linha.style.setProperty('--pc-exi-l', L.toFixed(1)); linha.classList.add('pc-exi-cresce'); } catch (e) {}
          }
        }
        // paradas da escolhida
        if (eSel) p.par.forEach(function (q, j) {
          g.appendChild(s('circle', { cx: xy[j][0].toFixed(1), cy: xy[j][1].toFixed(1), r: 3.5, class: 'pc-exi-par-pt' + (j <= k ? ' feita' : '') }));
        });
        // onde está agora
        var at = xy[Math.max(0, k)], fim = k === p.par.length - 1, parou = fim && !p.chegou;
        if (parou) {
          g.appendChild(s('path', { d: 'M' + (at[0] - 6).toFixed(1) + ' ' + at[1].toFixed(1) + 'H' + (at[0] + 6).toFixed(1), class: 'pc-exi-fim' }));
          g.appendChild(s('circle', { cx: at[0].toFixed(1), cy: at[1].toFixed(1), r: 4, class: 'pc-exi-ponto parou' }));
        } else g.appendChild(s('circle', { cx: at[0].toFixed(1), cy: at[1].toFixed(1), r: k < 0 ? 3.5 : 5, class: 'pc-exi-ponto' + (k < 0 ? ' antes' : '') }));
        g.addEventListener('click', function () { escolhe(p.i === sel ? -1 : p.i); });
        M.L.appendChild(g);
        // rótulo: no computador, o de todas (sem se encostarem); no celular, só o da escolhida ou o lugar onde a linha parou
        if (largo || eSel || parou) rotulos.push({ txt: parou ? p.nome + ', ' + p.par[k].lugar : p.nome, at: at, sel: eSel });
        antes[p.i] = k;
      });
      // os rótulos: o da escolhida primeiro; os outros descem uma linha ou somem se encostarem
      rotulos.sort(function (p, q) { return q.sel - p.sel; }).forEach(function (r) {
        var tw = r.txt.length * 6.6, dirOk = r.at[0] + 10 + tw < M.w - 4, tx = dirOk ? r.at[0] + 9 : r.at[0] - 9;
        function bate(c) { return ocupados.some(function (o) { return c[0] < o[0] + o[2] && c[0] + c[2] > o[0] && c[1] < o[1] + o[3] && c[1] + c[3] > o[1]; }); }
        var opcoes = [r.at[1] - 7, r.at[1] + 16, r.at[1] - 25, r.at[1] + 33];
        for (var j = 0; j < opcoes.length; j++) {
          // a caixa leva uma folga de 2 px em volta, para dois nomes não se encostarem
          var c = [(dirOk ? tx : tx - tw) - 2, opcoes[j] - 13, tw + 4, 17];
          if (!bate(c) || (r.sel && j === opcoes.length - 1)) {
            ocupados.push(c);
            M.R.appendChild(s('text', { x: tx.toFixed(1), y: opcoes[j].toFixed(1), 'text-anchor': dirOk ? 'start' : 'end', class: 'pc-exi-rot pc-c-halo' + (r.sel ? ' sel' : '') }, r.txt));
            break;
          }
        }
      });
      if (sel >= 0) {
        var ps = pessoas[sel], ks = onde(ps, ano);
        // nome dos lugares da escolhida, para quem quer ler o mapa
        ps.par.forEach(function (q, j) {
          if (j === ks && !(j === ps.par.length - 1 && !ps.chegou)) return;
          var xy = M.px(q.lat, q.lon), lw = q.lugar.length * 6, dirOk = xy[0] + 8 + lw < M.w;
          var c = [dirOk ? xy[0] + 7 : xy[0] - 7 - lw, xy[1] + 3, lw, 12];
          if (ocupados.some(function (o) { return c[0] < o[0] + o[2] && c[0] + c[2] > o[0] && c[1] < o[1] + o[3] && c[1] + c[3] > o[1]; })) return;
          ocupados.push(c);
          M.R.appendChild(s('text', { x: (xy[0] + (dirOk ? 7 : -7)).toFixed(1), y: (xy[1] + 13).toFixed(1), 'text-anchor': dirOk ? 'start' : 'end', class: 'pc-exi-lugar pc-c-halo' + (j > ks ? ' depois' : '') }, q.lugar));
        });
      }
    }

    // no celular o enquadramento depende da pessoa escolhida: se ele muda, o mapa se refaz
    function refaz() { if (M && !raiz.classList.contains('pc-largo') && (M.zoom || sel >= 0)) desenhaMapa(); else desenhaLinhas(false); }
    function escolhe(i) { sel = i; desenhaLista(); desenhaFicha(); refaz(); if (i >= 0) U.anuncia(pessoas[i].nome); }
    function desenhaTudo() { desenhaLista(); desenhaFicha(); refaz(); }

    raiz.appendChild(U.tabela('Ver todas as paradas em texto', ['Pessoa', 'Paradas', 'Chegou?'], pessoas.map(function (p) {
      return [p.nome, p.par.map(function (q) { return q.lugar + ' (' + q.ano + ')'; }).join(' → '), p.chegou ? 'sim' : 'não: a linha para em ' + p.par[p.par.length - 1].lugar];
    })));
    btAnt.disabled = ano <= de; btProx.disabled = ano >= ate;
    desenhaTudo();
    U.aoMedir(raiz, function (w) { var l = w >= 860; if (l !== raiz.classList.contains('pc-largo')) { raiz.classList.toggle('pc-largo', l); if (M) desenhaMapa(); } });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenhaMapa(); });
    return APRENDIZ.dados('mundo').then(function (m) { mundo = m; desenhaMapa(); }, function () { falhou = true; desenhaMapa(); });
  });
})();
