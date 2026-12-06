// Cena "correntes" (U8, O Atlântico negro): o Atlântico com as correntes. A pessoa solta um barco num porto
// de saída e vê onde ele chega; ao lado, o que viajou junto (uma palavra, um ritmo, um nome) e os números, com fonte.
// Sóbria: um traço, um barco pequeno, sem dramatizar. A peça NÃO inventa número, rota nem lugar:
// portos, chegadas, correntes, números e o que viajou chegam pelos args, que a pesquisa preenche com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "saidas": [                                   (1 a 6)
//       { "nome": "Luanda", "lat": -8.8, "lon": 13.2,
//         "chega": ["Rio de Janeiro", { "nome": "Salvador", "rota": [[-10, 0], [-12, -20]] }],   (nomes de "chegadas";
//                                                    sem "rota", o traço é um arco esquemático e a tela diz isso)
//         "texto": "uma frase sobre este porto (opcional)", "fonte": "id" } ],
//     "chegadas": [ { "nome": "Salvador", "lat": -12.97, "lon": -38.5 } ],
//     "correntes": [ { "nome": "…", "pontos": [[lat, lon], …], "fonte": "id" } ],   (opcional: linhas com a direção do fluxo)
//     "numeros": [ { "rotulo": "…", "valor": "…", "fonte": "id" } ],                (opcional; o valor é texto, como a fonte dá)
//     "viajam": [ { "tipo": "palavra" | "ritmo" | "nome", "texto": "…" } ],         (opcional; aparece quando o barco chega)
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo:
//   { "saidas": [ { "nome": "Luanda", "lat": -8.8, "lon": 13.2, "chega": ["Rio de Janeiro"] } ],
//     "chegadas": [ { "nome": "Rio de Janeiro", "lat": -22.9, "lon": -43.2 } ],
//     "numeros": [ { "rotulo": "…", "valor": "…", "fonte": "s2" } ], "viajam": [ { "tipo": "palavra", "texto": "…" } ] }
// Sem saídas e chegadas com coordenadas, a peça some. O mapa serve para situar, não para medir.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function lugar(x) {
    if (!x || !x.nome) return null;
    var lat = num(x.lat), lon = num(x.lon);
    if (lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    return { nome: txt(x.nome), lat: lat, lon: lon };
  }
  function rotaOk(r) { return Array.isArray(r) && r.length >= 1 && r.length <= 30 && r.every(function (p) { return Array.isArray(p) && num(p[0]) != null && num(p[1]) != null; }); }

  APRENDIZ.peca('correntes', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, id = 'pc-cor-' + (++serie);
    var chegadas = (Array.isArray(args.chegadas) ? args.chegadas : []).map(lugar).filter(Boolean).slice(0, 10);
    var porNome = {};
    chegadas.forEach(function (c) { porNome[U.norm(c.nome)] = c; });
    var saidas = [];
    (Array.isArray(args.saidas) ? args.saidas : []).slice(0, 6).forEach(function (x) {
      var l = lugar(x); if (!l) return;
      l.texto = txt(x.texto); l.fonte = x.fonte;
      l.vai = (Array.isArray(x.chega) ? x.chega : []).map(function (c) {
        var nome = typeof c === 'string' ? c : c && c.nome, alvo = porNome[U.norm(nome)];
        return alvo ? { alvo: alvo, rota: c && typeof c === 'object' && rotaOk(c.rota) ? c.rota : null } : null;
      }).filter(Boolean);
      saidas.push(l);
    });
    if (!saidas.length || !chegadas.length) return;
    var correntes = (Array.isArray(args.correntes) ? args.correntes : []).filter(function (c) { return c && rotaOk(c.pontos) && c.pontos.length >= 2; }).slice(0, 8);
    var numeros = (Array.isArray(args.numeros) ? args.numeros : []).filter(function (n) { return n && n.rotulo && n.valor != null && n.valor !== ''; }).slice(0, 6);
    var viajam = (Array.isArray(args.viajam) ? args.viajam : []).filter(function (v) { return v && v.texto; }).slice(0, 6);
    var reduz = !!U.reduz;

    var raiz = h('div', { class: 'pc-c pc-cor' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha um porto de saída e solte o barco: veja onde ele chega e o que viajou junto.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-cor-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    // ---------- painel ----------
    var btsSaida = h('div', { class: 'pc-cor-saidas', role: 'group', 'aria-label': 'Portos de saída' });
    saidas.forEach(function (sd, i) {
      btsSaida.appendChild(h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': 'false', onclick: function () { solta(i); } }, 'Soltar em ' + sd.nome));
    });
    var relato = h('div', { class: 'pc-cor-relato', 'aria-live': 'polite' });
    var junto = h('div', { class: 'pc-cor-junto' });
    painel.appendChild(btsSaida);
    painel.appendChild(relato);
    painel.appendChild(junto);
    if (numeros.length) {
      var dl = h('dl', { class: 'pc-cor-num' });
      numeros.forEach(function (n) {
        var f = fonteDe(dados, n.fonte);
        dl.appendChild(h('div', null, h('dt', null, txt(n.rotulo)), h('dd', null, h('span', { class: 'pc-cor-num-v num' }, txt(n.valor)), f ? h('span', { class: 'pc-cor-num-f' }, ' ', U.link(f.titulo || 'fonte', f.url)) : null)));
      });
      painel.appendChild(h('p', { class: 'pc-c-k pc-cor-num-k' }, 'Números'));
      painel.appendChild(dl);
    }

    // ---------- mapa ----------
    var mundo = null, falhou = false, larg = 0, M = null, raf = 0, atual = -1;
    function desenha() {
      U.limpa(quadro);
      M = null;
      if (falhou) { quadro.classList.add('pc-cor-semmapa'); return; }
      if (!mundo || !(larg > 40)) return;
      var w = larg, alt = Math.round(w * (w < 560 ? 1.05 : 0.68));
      var todos = saidas.concat(chegadas).map(function (l) { return [l.lat, l.lon]; });
      correntes.forEach(function (c) { c.pontos.forEach(function (p) { todos.push(p); }); });
      var pr = todos.map(function (p) { return U.projeta(p[0], p[1], mundo.proj); });
      var x0 = Math.min.apply(null, pr.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, pr.map(function (p) { return p[0]; }));
      var y0 = Math.min.apply(null, pr.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, pr.map(function (p) { return p[1]; }));
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lv = Math.max(60, (x1 - x0) * 1.3), av = Math.max(40, (y1 - y0) * 1.3);
      if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
      var vb = [cx - lv / 2, cy - av / 2, lv, av], k = lv / w;
      function px(lat, lon) { var p = U.projeta(lat, lon, mundo.proj); return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; }
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-cor-svg', role: 'img',
        'aria-label': 'Mapa do Atlântico com os portos de saída (' + saidas.map(function (x) { return x.nome; }).join(', ') + ') e de chegada (' + chegadas.map(function (x) { return x.nome; }).join(', ') + ')' + (correntes.length ? ', e as correntes marítimas' : '') + '. O mapa serve para situar, não para medir.' });
      var defs = s('defs');
      defs.appendChild(s('marker', { id: id + '-seta', viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M1 1L9 5L1 9', class: 'pc-cor-seta' })));
      svg.appendChild(defs);
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-cor-mar' }));
      var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
      gm.appendChild(s('path', { d: mundo.terra, class: 'pc-cor-terra', 'vector-effect': 'non-scaling-stroke' }));
      (mundo.rios || []).forEach(function (r) { gm.appendChild(s('path', { d: r.d, class: 'pc-cor-rio', 'vector-effect': 'non-scaling-stroke' })); });
      svg.appendChild(gm);
      // correntes: linhas suaves com o fluxo andando
      correntes.forEach(function (c) {
        var pts = c.pontos.map(function (p) { return px(p[0], p[1]); });
        var d = suave(pts);
        svg.appendChild(s('path', { d: d, class: 'pc-cor-corr', 'marker-end': 'url(#' + id + '-seta)' }));
        svg.appendChild(s('path', { d: d, class: 'pc-cor-fluxo' }));
        var meio = pts[Math.floor(pts.length / 2)];
        var cw = txt(c.nome).length * 6;
        if (c.nome) svg.appendChild(s('text', { x: Math.max(4, Math.min(w - cw - 4, meio[0] + 8)).toFixed(1), y: (meio[1] - 8).toFixed(1), class: 'pc-cor-crot pc-c-halo' }, txt(c.nome)));
      });
      // rotas (escondidas até o barco passar)
      var rotas = [];
      saidas.forEach(function (sd, i) {
        var a = px(sd.lat, sd.lon);
        rotas[i] = sd.vai.map(function (v) {
          var b = px(v.alvo.lat, v.alvo.lon), d, esq = false;
          if (v.rota) d = suave([a].concat(v.rota.map(function (p) { return px(p[0], p[1]); })).concat([b]));
          else {
            esq = true;
            var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, cv = l * 0.18;
            d = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + ((a[0] + b[0]) / 2 + dy / l * cv).toFixed(1) + ' ' + ((a[1] + b[1]) / 2 - dx / l * cv).toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
          }
          var p = s('path', { d: d, class: 'pc-cor-rota' + (esq ? ' esquema' : '') });
          svg.appendChild(p);
          return { el: p, esquema: esq, alvo: v.alvo };
        });
      });
      // portos
      var rotDe = [];
      function porto(l, tipo) {
        var p = px(l.lat, l.lon), g = s('g', { class: 'pc-cor-porto ' + tipo });
        g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: tipo === 'saida' ? 6.5 : 5.5, class: 'pc-cor-pt' }));
        var dir = tipo === 'saida', tw = l.nome.length * 7.4;
        // o rótulo vai para o outro lado quando não cabe no quadro
        if (dir && p[0] + 10 + tw > larg - 4) dir = false;
        else if (!dir && p[0] - 10 - tw < 4) dir = true;
        var t = s('text', { x: (p[0] + (dir ? 10 : -10)).toFixed(1), y: (p[1] + 4).toFixed(1), 'text-anchor': dir ? 'start' : 'end', class: 'pc-cor-prot pc-c-halo' }, l.nome);
        g.appendChild(t);
        svg.appendChild(g);
        rotDe.push({ l: l, g: g });
        return g;
      }
      var gSaidas = saidas.map(function (x) { return porto(x, 'saida'); });
      var gCheg = chegadas.map(function (x) { return porto(x, 'chegada'); });
      // o barco (um casco pequeno com um mastro)
      var barcos = [];
      function barco() {
        var g = s('g', { class: 'pc-cor-barco', 'aria-hidden': 'true' });
        g.appendChild(s('path', { d: 'M-9 0L9 0L6 5L-6 5Z', class: 'pc-cor-casco' }));
        g.appendChild(s('path', { d: 'M0 0L0 -12M0 -11L7 -3L0 -3', class: 'pc-cor-vela' }));
        g.style.setProperty('opacity', '0');
        svg.appendChild(g);
        return g;
      }
      for (var b = 0; b < 4; b++) barcos.push(barco());
      quadro.appendChild(svg);
      var temEsquema = rotas.some(function (r) { return r.some(function (x) { return x.esquema; }); });
      quadro.appendChild(h('p', { class: 'pc-c-nota pc-cor-mnota' }, 'O mapa serve para situar, não para medir.' + (temEsquema ? ' Rota tracejada: caminho esquemático, não a rota real.' : '')));
      M = { rotas: rotas, barcos: barcos, gSaidas: gSaidas, gCheg: gCheg };
      if (atual >= 0) mostraFeita(atual);
    }

    function suave(pts) {
      var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      return d;
    }

    // ---------- soltar o barco ----------
    function marcaBotoes(i) { Array.prototype.forEach.call(btsSaida.children, function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); }); }
    function conta(i, chegou) {
      var sd = saidas[i];
      U.limpa(relato);
      relato.appendChild(h('p', { class: 'pc-cor-rel-t' }, 'De ' + sd.nome));
      if (!sd.vai.length) relato.appendChild(h('p', { class: 'pc-cor-rel-x' }, 'A pesquisa ainda não diz onde chegavam os barcos que saíam daqui.'));
      else relato.appendChild(h('p', { class: 'pc-cor-rel-x' }, (chegou ? 'Destino: ' : 'A caminho: ') + sd.vai.map(function (v) { return v.alvo.nome; }).join(' e ') + '.'));
      if (sd.texto) relato.appendChild(h('p', { class: 'pc-cor-rel-n' }, sd.texto));
      var f = fonteDe(dados, sd.fonte);
      if (f) relato.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    }
    function mostraJunto(mostra) {
      U.limpa(junto);
      if (!viajam.length || !mostra) return;
      junto.appendChild(h('p', { class: 'pc-c-k' }, 'Viajou junto'));
      var ul = h('ul', { class: 'pc-cor-junto-l' });
      viajam.forEach(function (v, k) {
        var li = h('li', { class: reduz ? '' : 'pc-c-sobe' }, icone(v.tipo), h('span', { class: 'pc-cor-junto-t' }, h('span', { class: 'pc-cor-junto-k' }, rotTipo(v.tipo)), txt(v.texto)));
        if (!reduz) li.style.setProperty('animation-delay', (k * 160) + 'ms');
        ul.appendChild(li);
      });
      junto.appendChild(ul);
    }
    function rotTipo(t) { return t === 'palavra' ? 'Uma palavra' : t === 'ritmo' ? 'Um ritmo' : t === 'nome' ? 'Um nome' : 'Também'; }
    function icone(t) {
      var g = s('svg', { viewBox: '0 0 24 24', class: 'pc-cor-ico', 'aria-hidden': 'true' });
      if (t === 'palavra') g.appendChild(s('path', { d: 'M4 5h16v10H10l-5 4v-4H4z' }));
      else if (t === 'ritmo') { g.appendChild(s('ellipse', { cx: 12, cy: 7, rx: 7, ry: 3 })); g.appendChild(s('path', { d: 'M5 7v9c0 1.7 3.1 3 7 3s7-1.3 7-3V7' })); }
      else g.appendChild(s('path', { d: 'M3 12l8-8h8v8l-8 8zM15.5 8.5h.01' }));
      return g;
    }
    function mostraFeita(i) {
      if (!M) return;
      M.rotas.forEach(function (r, k) { r.forEach(function (x) { x.el.setAttribute('data-estado', k === i ? 'feita' : 'apagada'); }); });
      M.gSaidas.forEach(function (g, k) { g.setAttribute('data-estado', k === i ? 'aqui' : ''); });
      var alvos = (saidas[i].vai || []).map(function (v) { return v.alvo; });
      M.gCheg.forEach(function (g, k) { g.setAttribute('data-estado', alvos.indexOf(chegadas[k]) >= 0 ? 'chegou' : ''); });
      M.barcos.forEach(function (b, k) {
        var r = M.rotas[i][k];
        if (!r || !r.el.getTotalLength) { b.style.setProperty('opacity', '0'); return; }
        var L = r.el.getTotalLength(), q = r.el.getPointAtLength(L);
        b.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')');
        b.style.setProperty('opacity', '1');
      });
    }
    function solta(i) {
      cancelAnimationFrame(raf); raf = 0;
      atual = i; marcaBotoes(i); conta(i, false); mostraJunto(false);
      if (!M) { conta(i, true); mostraJunto(true); return; }
      var rs = M.rotas[i];
      if (reduz || !rs.length) { mostraFeita(i); conta(i, true); mostraJunto(true); return; }
      M.rotas.forEach(function (r, k) { r.forEach(function (x) { x.el.setAttribute('data-estado', k === i ? 'andando' : 'apagada'); }); });
      M.gSaidas.forEach(function (g, k) { g.setAttribute('data-estado', k === i ? 'aqui' : ''); });
      M.gCheg.forEach(function (g) { g.setAttribute('data-estado', ''); });
      var Ls = rs.map(function (r) { return r.el.getTotalLength(); });
      rs.forEach(function (r, k) { r.el.style.setProperty('stroke-dasharray', Ls[k].toFixed(1)); r.el.style.setProperty('stroke-dashoffset', Ls[k].toFixed(1)); });
      var t0 = performance.now(), dur = 2600;
      function passo(t) {
        var f = Math.min(1, (t - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        rs.forEach(function (r, k) {
          var q = r.el.getPointAtLength(Ls[k] * e), b = M.barcos[k];
          if (b) { b.setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ')'); b.style.setProperty('opacity', '1'); }
          r.el.style.setProperty('stroke-dashoffset', (Ls[k] * (1 - e)).toFixed(1));
        });
        M.barcos.forEach(function (b, k) { if (k >= rs.length) b.style.setProperty('opacity', '0'); });
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo);
        else { raf = 0; rs.forEach(function (r) { r.el.style.removeProperty('stroke-dasharray'); r.el.style.removeProperty('stroke-dashoffset'); }); mostraFeita(i); conta(i, true); mostraJunto(true); }
      }
      raf = requestAnimationFrame(passo);
    }

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenha(); });

    // gêmeo em texto e fonte
    raiz.appendChild(U.tabela('Ver portos e chegadas em texto', ['Saída', 'Chegada'], saidas.map(function (x) { return [x.nome, x.vai.map(function (v) { return v.alvo.nome; }).join(', ') || 'sem dado']; })));
    var fo = fonteDe(dados, args.fonte);
    if (fo) raiz.appendChild(U.fonte(fo.titulo || 'fonte', fo.url));

    return APRENDIZ.dados('mundo').then(function (m) { mundo = m; desenha(); }, function () { falhou = true; desenha(); });
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
