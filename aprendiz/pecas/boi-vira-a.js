// Cena "boi-vira-a" (U2, O barro que guarda a voz): a cabeça de boi gira, perde os olhos e vira A.
// Uma régua passa pelas etapas; tocar numa etapa leva o desenho até ela. Se a pesquisa trouxer outras letras,
// a pessoa digita um nome e vê cada letra voltar no tempo.
// A peça NÃO inventa letra, data nem sentido: nomes, datas, sentidos e quais formas existem chegam pelos args.
// Os desenhos de base (forma) são esquemas nossos, simplificados; não copiam uma inscrição.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "etapas": [                           (da mais antiga para a de hoje; 2 a 8)
//       { "id": "proto",                    (id simples; usado em "letras")
//         "escrita": "protossinaítica",     (nome da escrita ou da etapa; obrigatório)
//         "quando_txt": "c. 1850 a.C.",     (texto da data, como a fonte diz)
//         "sentido": "cabeça de boi",       (o que o sinal desenhava, se a fonte diz)
//         "nome": "ʾalp",                   (nome do sinal, se a fonte diz)
//         "forma": "boi" | "boi-linear" | "alef" | "alfa" | "a",   (esquema de base desenhado pela peça)
//         "giro": 90,                       (opcional: graus no sentido do relógio; a pesquisa confere com a fonte)
//         "traco": "M10 90 L50 10 L90 90",  (opcional: o desenho da fonte, num quadro de 0 a 100, no lugar da forma)
//         "glifo": "𐤀" }                    (opcional: o caractere Unicode da etapa)
//     ],
//     "letras": {                           (opcional; sem ele, não há o campo do nome)
//       "A": ["proto", "fenicia", "grega", "latina"],          (ids ou nomes ("escrita") de etapas, da mais antiga para a de hoje)
//       "B": [{ "etapa": "fenicia", "glifo": "𐤁", "traco": "M…", "nome": "bet", "sentido": "casa" }, …]
//     },
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo mínimo:
//   { "etapas": [ { "id": "boi", "escrita": "pictograma", "forma": "boi" }, { "id": "latina", "escrita": "latim", "forma": "a" } ], "fonte": "s2" }
// Sem etapas (ou com menos de 2), a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var N = 18; // pontos por traço (para a mudança de forma)

  // ---------- os esquemas de base (cabeça "em pé": focinho para baixo, chifres para cima) ----------
  // quatro traços sempre: rosto (de um chifre ao outro passando pelo focinho), testa, chifre esquerdo, chifre direito.
  // girar 180 graus põe o focinho em cima: o rosto vira a ponta do A, a testa vira a barra, os chifres viram as pernas.
  var FORMAS = {
    boi: { giro: 0, olhos: 1, escala: 1,
      tracos: [
        [[32, 40], [29, 52], [31, 64], [38, 75], [50, 82], [62, 75], [69, 64], [71, 52], [68, 40]],
        [[32, 40], [41, 36.5], [50, 35.5], [59, 36.5], [68, 40]],
        [[32, 40], [22, 36], [15, 27], [14, 17], [19, 9]],
        [[68, 40], [78, 36], [85, 27], [86, 17], [81, 9]]
      ] },
    'boi-linear': { giro: 0, olhos: 0.75, escala: 1,
      tracos: [
        [[34, 40], [36, 54], [42, 68], [50, 79], [58, 68], [64, 54], [66, 40]],
        [[34, 40], [50, 39], [66, 40]],
        [[34, 40], [25, 35], [19, 26], [19, 14]],
        [[66, 40], [75, 35], [81, 26], [81, 14]]
      ] },
    alef: { giro: 90, olhos: 0, escala: 0.98,
      tracos: [
        [[36, 42], [50, 80], [64, 42]],
        [[36, 42], [64, 42]],
        [[36, 42], [31.8, 30.6], [27.6, 19.2]],
        [[64, 42], [68.2, 30.6], [72.4, 19.2]]
      ] },
    alfa: { giro: 162, olhos: 0, escala: 0.98,
      tracos: [
        [[36, 42], [50, 80], [64, 42]],
        [[36, 42], [64, 42]],
        [[36, 42], [31.5, 29.7], [26.9, 17.3]],
        [[64, 42], [68.5, 29.7], [73.1, 17.3]]
      ] },
    a: { giro: 180, olhos: 0, escala: 1,
      tracos: [
        [[36, 42], [50, 80], [64, 42]],
        [[36, 42], [64, 42]],
        [[36, 42], [30.8, 27.8], [25.5, 13.5]],
        [[64, 42], [69.2, 27.8], [74.5, 13.5]]
      ] }
  };
  var OLHOS = [[41, 54], [59, 54]];
  var CENTRO = [50, 48];

  // reamostra uma linha quebrada em n pontos igualmente espaçados
  function reamostra(pts, n) {
    var seg = [], tot = 0, i;
    for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
    var out = [], k = 0, acc = 0;
    for (i = 0; i < n; i++) {
      var alvo = tot * i / (n - 1);
      while (k < seg.length - 1 && acc + seg[k] < alvo) { acc += seg[k]; k++; }
      var f = seg[k] ? (alvo - acc) / seg[k] : 0;
      f = Math.max(0, Math.min(1, f));
      out.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]);
    }
    return out;
  }
  var PRONTAS = {};
  Object.keys(FORMAS).forEach(function (k) { PRONTAS[k] = FORMAS[k].tracos.map(function (t) { return reamostra(t, N); }); });

  function gira(p, ang, esc) {
    var a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var x = (p[0] - CENTRO[0]) * esc, y = (p[1] - CENTRO[1]) * esc;
    return [CENTRO[0] + x * c - y * s, CENTRO[1] + x * s + y * c];
  }
  // caminho suave (Catmull-Rom) por pontos
  function caminho(pts) {
    var d = 'M' + pts[0][0].toFixed(2) + ' ' + pts[0][1].toFixed(2);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(2) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(2) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(2) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(2) + ' ' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2);
    }
    return d;
  }
  function txt(v) { return v == null ? '' : String(v); }
  function trOk(d) { return typeof d === 'string' && d.length <= 2000 && /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/.test(d); }

  APRENDIZ.peca('boi-vira-a', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var etapas = (Array.isArray(args.etapas) ? args.etapas : []).filter(function (e) { return e && typeof e === 'object' && e.escrita; }).slice(0, 8);
    if (etapas.length < 2) return; // sem etapas não há o que mostrar: a peça some
    var reduz = !!U.reduz;
    var porId = {}, porNome = {};
    etapas.forEach(function (e, i) { e._i = i; if (U.idOk(e.id)) porId[e.id] = e; porNome[U.norm(e.escrita)] = e; });
    // geometria de cada etapa (forma de base, com o giro da pesquisa se houver)
    var geo = etapas.map(function (e) {
      var f = FORMAS[e.forma];
      if (!f) return null;
      return { pts: PRONTAS[e.forma], giro: isFinite(e.giro) ? +e.giro : f.giro, olhos: f.olhos, esc: f.escala };
    });

    var raiz = h('div', { class: 'pc-c pc-boi' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, reduz
      ? 'Escolha uma etapa: o desenho muda de uma vez.'
      : 'Arraste a régua ou toque numa etapa: o desenho gira e muda de forma.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-boi-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    // ---------- o desenho grande ----------
    var palco = s('svg', { viewBox: '0 0 100 100', class: 'pc-boi-palco', role: 'img', 'aria-label': '' });
    var gSombra = s('g', { class: 'pc-boi-luz', transform: 'translate(0.7 0.7)' });
    var gTraco = s('g', { class: 'pc-boi-traco' });
    var linhasS = [], linhasT = [];
    for (var k = 0; k < 4; k++) {
      linhasS.push(gSombra.appendChild(s('path', { d: '' })));
      linhasT.push(gTraco.appendChild(s('path', { d: '' })));
    }
    var olhos = OLHOS.map(function () { return gTraco.appendChild(s('circle', { r: 2.6, class: 'pc-boi-olho' })); });
    var proprio = s('path', { d: '', class: 'pc-boi-proprio' });
    palco.appendChild(gSombra); palco.appendChild(gTraco); palco.appendChild(proprio);
    var rot = h('div', { class: 'pc-boi-rot', 'aria-live': 'polite' });
    var faixa = h('div', { class: 'pc-boi-faixa', role: 'group', 'aria-label': 'Etapas' });
    quadro.appendChild(h('div', { class: 'pc-boi-palco-cx' }, palco));
    quadro.appendChild(rot);
    quadro.appendChild(faixa);

    // régua
    var regua = h('input', { type: 'range', class: 'pc-c-range pc-boi-regua', min: 0, max: etapas.length - 1, step: reduz ? 1 : 0.01, value: 0, 'aria-label': 'Etapa', 'aria-valuetext': '' });
    var tocar = reduz ? null : h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { toca(); } }, '▶ Tocar do começo');
    painel.appendChild(h('div', { class: 'pc-boi-regua-cx' }, h('span', { class: 'pc-c-k' }, 'Antes'), regua, h('span', { class: 'pc-c-k' }, 'Hoje')));
    if (tocar) painel.appendChild(h('div', { class: 'pc-c-ctl' }, tocar));

    var miniaturas = [];
    etapas.forEach(function (e, i) {
      var mini = s('svg', { viewBox: '0 0 100 100', class: 'pc-boi-mini', 'aria-hidden': 'true' });
      desenhaFixo(mini, e, geo[i]);
      var b = h('button', { type: 'button', class: 'pc-boi-et', 'aria-pressed': i === 0 ? 'true' : 'false', onclick: function () { vaiA(i); } },
        mini, h('span', { class: 'pc-boi-et-n' }, txt(e.escrita)), e.quando_txt ? h('span', { class: 'pc-boi-et-q' }, txt(e.quando_txt)) : null);
      miniaturas.push(b); faixa.appendChild(b);
    });

    function desenhaFixo(svgEl, e, g) {
      try {
        var gg = s('g', { class: 'pc-boi-traco' });
        if (trOk(e.traco)) gg.appendChild(s('path', { d: e.traco }));
        else if (g) g.pts.forEach(function (t) { gg.appendChild(s('path', { d: caminho(t.map(function (p) { return gira(p, g.giro, g.esc); })) })); });
        else if (e.glifo) gg.appendChild(s('text', { x: 50, y: 66, 'text-anchor': 'middle', class: 'pc-boi-glifo' }, txt(e.glifo).slice(0, 4)));
        if (g && !trOk(e.traco) && g.olhos > 0) OLHOS.forEach(function (o) { var p = gira(o, g.giro, g.esc); gg.appendChild(s('circle', { cx: p[0], cy: p[1], r: 2.6, class: 'pc-boi-olho', 'fill-opacity': g.olhos })); });
        svgEl.appendChild(gg);
      } catch (x) {}
    }

    // ---------- mudar de forma ----------
    var pos = 0, raf = 0;
    function mistura(t) {
      var i = Math.max(0, Math.min(etapas.length - 1, Math.floor(t))), j = Math.min(etapas.length - 1, i + 1), f = t - i;
      if (i === etapas.length - 1) f = 0;
      // suaviza dentro de cada passo
      f = f * f * (3 - 2 * f);
      var a = geo[i], b = geo[j];
      var eA = etapas[i], eB = etapas[j];
      var proprioA = trOk(eA.traco), proprioB = trOk(eB.traco);
      if (!a || !b || proprioA || proprioB) {
        // etapa sem esquema de base (ou com o desenho da fonte): mostra a mais perto, sem mistura
        var perto = f < 0.5 ? i : j, g = geo[perto], e = etapas[perto];
        if (trOk(e.traco)) { proprio.setAttribute('d', e.traco); gTraco.style.setProperty('opacity', '0'); gSombra.style.setProperty('opacity', '0'); }
        else if (g) { proprio.setAttribute('d', ''); poe(g.pts, g.giro, g.esc, g.olhos); gTraco.style.setProperty('opacity', '1'); gSombra.style.setProperty('opacity', '1'); }
        else { proprio.setAttribute('d', ''); gTraco.style.setProperty('opacity', '0'); gSombra.style.setProperty('opacity', '0'); }
        return;
      }
      proprio.setAttribute('d', '');
      gTraco.style.setProperty('opacity', '1'); gSombra.style.setProperty('opacity', '1');
      var pts = a.pts.map(function (tr, k) { return tr.map(function (p, n) { var q = b.pts[k][n]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }); });
      poe(pts, a.giro + (b.giro - a.giro) * f, a.esc + (b.esc - a.esc) * f, a.olhos + (b.olhos - a.olhos) * f);
    }
    function poe(pts, giro, esc, ol) {
      pts.forEach(function (tr, k) {
        var d = caminho(tr.map(function (p) { return gira(p, giro, esc); }));
        linhasT[k].setAttribute('d', d); linhasS[k].setAttribute('d', d);
      });
      OLHOS.forEach(function (o, k) {
        var p = gira(o, giro, esc);
        olhos[k].setAttribute('cx', p[0].toFixed(2)); olhos[k].setAttribute('cy', p[1].toFixed(2));
        olhos[k].setAttribute('fill-opacity', Math.max(0, ol).toFixed(2));
        olhos[k].setAttribute('r', (2.6 * Math.max(0.2, ol)).toFixed(2));
      });
    }
    function rotulo(i) {
      var e = etapas[i];
      U.limpa(rot);
      rot.appendChild(h('p', { class: 'pc-boi-rot-n' }, txt(e.escrita)));
      var linha = [e.quando_txt, e.nome ? 'nome: ' + e.nome : '', e.sentido ? 'desenhava: ' + e.sentido : ''].filter(Boolean).join(' · ');
      if (linha) rot.appendChild(h('p', { class: 'pc-boi-rot-q' }, linha));
      miniaturas.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      regua.setAttribute('aria-valuetext', txt(e.escrita) + (e.quando_txt ? ', ' + e.quando_txt : ''));
      palco.setAttribute('aria-label', 'Etapa ' + (i + 1) + ' de ' + etapas.length + ': ' + txt(e.escrita) + (e.sentido ? ', um desenho de ' + e.sentido : '') + '.');
    }
    var ultRot = -1;
    function vai(t, semRegua) {
      pos = Math.max(0, Math.min(etapas.length - 1, t));
      mistura(pos);
      var i = Math.round(pos);
      if (i !== ultRot) { ultRot = i; rotulo(i); }
      if (!semRegua) regua.value = String(pos);
    }
    function anima(de, ate, ms, fim) {
      cancelAnimationFrame(raf);
      if (reduz || ms <= 0) { vai(ate); if (fim) fim(); return; }
      var t0 = performance.now();
      function passo(t) {
        var f = Math.min(1, (t - t0) / ms);
        vai(de + (ate - de) * f);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else if (fim) fim();
      }
      raf = requestAnimationFrame(passo);
    }
    function vaiA(i) { anima(pos, i, Math.min(900, 380 + Math.abs(i - pos) * 260)); }
    function toca() {
      var i = 0;
      vai(0);
      function prox() { if (i >= etapas.length - 1) return; anima(i, i + 1, 900, function () { i++; setTimeout(prox, 420); }); }
      setTimeout(prox, 300);
    }
    regua.addEventListener('input', function () { cancelAnimationFrame(raf); vai(+regua.value, true); });
    regua.addEventListener('change', function () { if (!reduz) vaiA(Math.round(+regua.value)); });

    vai(0);

    // ---------- o nome que volta no tempo ----------
    var letras = args.letras && typeof args.letras === 'object' ? args.letras : null;
    var chaves = letras ? Object.keys(letras).filter(function (k) { return /^[A-Z]$/.test(k) && Array.isArray(letras[k]); }) : [];
    if (chaves.length >= 2) {
      var campo = h('input', { type: 'text', class: 'pc-boi-campo', maxlength: 14, autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Um nome', placeholder: 'Digite um nome' });
      var saida = h('div', { class: 'pc-boi-nome', 'aria-live': 'polite' });
      painel.appendChild(h('div', { class: 'pc-boi-nome-cx' },
        h('p', { class: 'pc-c-k' }, 'O seu nome, de volta no tempo'),
        h('p', { class: 'pc-c-nota' }, 'Só aparecem as letras que a pesquisa conferiu (' + chaves.join(', ') + ').'),
        campo, saida));
      campo.addEventListener('input', function () { mostraNome(campo.value); });
      var ehTofu = medidorTofu();
      function itemDe(L, x) {
        if (typeof x === 'string') { var e = porId[x] || porNome[U.norm(x)]; return e ? { etapa: e, forma: geo[e._i], traco: e.traco, glifo: e.glifo, nome: e.nome, sentido: e.sentido } : null; }
        if (x && typeof x === 'object') { var e2 = porId[x.etapa] || porNome[U.norm(x.etapa)] || null; return { etapa: e2, forma: null, traco: x.traco, glifo: x.glifo, nome: x.nome, sentido: x.sentido }; }
        return null;
      }
      function mostraNome(v) {
        U.limpa(saida);
        var t = U.norm(v).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10);
        if (!t) return;
        t.split('').forEach(function (L) {
          try {
            var col = h('div', { class: 'pc-boi-col' }, h('span', { class: 'pc-boi-hoje' }, L));
            var lista = (letras[L] || []).map(function (x) { return itemDe(L, x); }).filter(Boolean).reverse();
            if (!lista.length) col.appendChild(h('span', { class: 'pc-boi-sem' }, 'sem dados'));
            lista.forEach(function (it) {
              var cx = h('span', { class: 'pc-boi-passo' });
              var mini = s('svg', { viewBox: '0 0 100 100', class: 'pc-boi-mini', 'aria-hidden': 'true' });
              if (trOk(it.traco)) mini.appendChild(s('g', { class: 'pc-boi-traco' }, s('path', { d: it.traco })));
              else if (it.glifo && !ehTofu(it.glifo)) mini.appendChild(s('text', { x: 50, y: 68, 'text-anchor': 'middle', class: 'pc-boi-glifo' }, txt(it.glifo).slice(0, 4)));
              else if (it.etapa && it.forma) desenhaFixo(mini, it.etapa, it.forma);
              else mini = null;
              if (mini) cx.appendChild(mini);
              var leg = [it.etapa ? it.etapa.escrita : '', it.nome, it.sentido ? '"' + it.sentido + '"' : ''].filter(Boolean).join(' · ');
              cx.appendChild(h('span', { class: 'pc-boi-passo-t' }, leg || '?'));
              col.appendChild(cx);
            });
            saida.appendChild(col);
          } catch (e) {}
        });
      }
    }

    // gêmeo em texto e fonte
    raiz.appendChild(U.tabela('Ver as etapas em texto', ['Etapa', 'Quando', 'Desenhava', 'Nome'], etapas.map(function (e) { return [txt(e.escrita), txt(e.quando_txt), txt(e.sentido), txt(e.nome)]; })));
    var f = fonteDe(dados, args.fonte);
    if (f) raiz.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'Os desenhos são esquemas do Aprendiz, simplificados a partir das etapas da pesquisa.'));

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
  });

  // um caractere sem fonte no aparelho vira um "tofu" do mesmo tamanho que um caractere que não existe
  function medidorTofu() {
    var c = null, ref = null;
    try { c = document.createElement('canvas').getContext('2d'); } catch (e) { c = null; }
    return function (g) {
      if (!c) return false;
      try {
        c.font = '40px "Noto Sans Phoenician", "Segoe UI Historic", "Noto Sans", serif';
        if (ref == null) ref = c.measureText('\u{10FFFD}').width;
        var w = c.measureText(String(g)).width;
        return Math.abs(w - ref) < 0.5;
      } catch (e) { return false; }
    };
  }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
