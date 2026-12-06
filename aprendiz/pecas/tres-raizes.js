// Cena "tres-raizes" (U9, Umbanda: uma fé brasileira e as suas muitas explicações): uma árvore com raízes e fios.
// Tocar numa raiz (ou num fio que chega pelo lado) acende o que ela trouxe, com a fonte.
// A árvore é DESENHO NOSSO; o nome de cada raiz e o que ela trouxe chegam pelos args, que a pesquisa preenche com fonte.
// A peça não desenha pontos riscados nem nenhum sinal da tradição (esperam a leitura de alguém de terreiro).
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "tronco": "rótulo do tronco (opcional)",
//     "raizes": [                                      (1 a 4; da esquerda para a direita)
//       { "id": "congo-angola",                        (id simples)
//         "nome": "…",                                 (obrigatório)
//         "trouxe": ["…", "…"],                        (frases curtas; obrigatório)
//         "fonte": "id de uma fonte da unidade" } ],
//     "fios": [                                        (0 a 2; chegam pelos lados, esquerdo e direito)
//       { "de": "…", "trouxe": ["…"], "fonte": "id" } ]
//   }
// Exemplo:
//   { "raizes": [ { "id": "congo-angola", "nome": "…", "trouxe": ["…"], "fonte": "s3" } ], "fios": [ { "de": "…", "trouxe": ["…"], "fonte": "s5" } ] }
// Sem raízes válidas, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var W = 600, H = 540, CHAO = 300, TX = 300;
  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return (Array.isArray(v) ? v : []).filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 8).map(String); }

  // pontas das raízes conforme quantas são
  function pontas(n) {
    if (n === 1) return [[300, 500]];
    if (n === 2) return [[160, 470], [440, 470]];
    if (n === 3) return [[104, 462], [300, 510], [496, 462]];
    return [[80, 440], [220, 505], [380, 505], [520, 440]];
  }
  function raizD(p, i, n) {
    // do fim da raiz até o pé do tronco (a seiva corre nesse sentido)
    var x = p[0], y = p[1], mx = (x + TX) / 2, dir = x < TX ? -1 : x > TX ? 1 : 0;
    if (!dir) return 'M' + x + ' ' + y + 'C' + (x - 24) + ' ' + (y - 70) + ' ' + (x + 26) + ' ' + (CHAO + 90) + ' ' + TX + ' ' + (CHAO + 4);
    return 'M' + x + ' ' + y + 'C' + (x - dir * 10) + ' ' + (y - 70) + ' ' + (mx + dir * 20) + ' ' + (CHAO + 30) + ' ' + (TX + dir * 14) + ' ' + (CHAO + 4);
  }

  APRENDIZ.peca('tres-raizes', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var raizes = (Array.isArray(args.raizes) ? args.raizes : []).filter(function (r) { return r && r.nome && lista(r.trouxe).length; }).slice(0, 4)
      .map(function (r) { return { tipo: 'raiz', nome: txt(r.nome), trouxe: lista(r.trouxe), fonte: r.fonte }; });
    if (!raizes.length) return;
    var fios = (Array.isArray(args.fios) ? args.fios : []).filter(function (f) { return f && f.de && lista(f.trouxe).length; }).slice(0, 2)
      .map(function (f) { return { tipo: 'fio', nome: txt(f.de), trouxe: lista(f.trouxe), fonte: f.fonte }; });
    var reduz = !!U.reduz;
    var itens = raizes.concat(fios);

    var raiz = h('div', { class: 'pc-c pc-rz' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, 'Toque numa raiz' + (fios.length ? ' ou num fio' : '') + ': acende o que ela trouxe.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-rz-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pc-rz-svg', role: 'img',
      'aria-label': 'Uma árvore' + (args.tronco ? ', ' + txt(args.tronco) + ',' : '') + ' com ' + raizes.length + (raizes.length === 1 ? ' raiz' : ' raízes') + ' (' + raizes.map(function (r) { return r.nome; }).join(', ') + ')' + (fios.length ? ' e ' + fios.length + (fios.length === 1 ? ' fio' : ' fios') + ' que chegam pelo lado (' + fios.map(function (f) { return f.nome; }).join(', ') + ')' : '') + '.' });
    // céu e chão
    svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: CHAO, class: 'pc-rz-ceu' }));
    svg.appendChild(s('rect', { x: 0, y: CHAO, width: W, height: H - CHAO, class: 'pc-rz-terra' }));
    for (var k = 0; k < 7; k++) svg.appendChild(s('path', { d: 'M' + (20 + k * 86) + ' ' + (CHAO + 40 + (k % 3) * 60) + 'l18 0', class: 'pc-rz-grao' }));
    svg.appendChild(s('line', { x1: 0, x2: W, y1: CHAO, y2: CHAO, class: 'pc-rz-linha-chao' }));
    // copa: nuvens de folhas (o que foi trazido acende aqui como folhas)
    var copa = s('g', { class: 'pc-rz-copa' });
    var NUVENS = [[300, 112, 80], [226, 146, 56], [374, 146, 56], [256, 84, 52], [346, 82, 52], [300, 170, 50], [196, 182, 34], [404, 182, 34]];
    // os círculos com contorno embaixo e sem contorno em cima: fica só o contorno de fora
    NUVENS.forEach(function (c) { copa.appendChild(s('circle', { cx: c[0], cy: c[1], r: c[2], class: 'pc-rz-nuvem-l' })); });
    NUVENS.forEach(function (c) { copa.appendChild(s('circle', { cx: c[0], cy: c[1], r: c[2], class: 'pc-rz-nuvem' })); });
    svg.appendChild(copa);
    // tronco
    svg.appendChild(s('path', { d: 'M282 302C286 260 288 222 280 186C276 170 268 160 258 152M318 302C314 260 312 222 320 186C324 170 332 160 342 152M298 210C300 190 302 176 300 160', class: 'pc-rz-tronco-l' }));
    svg.appendChild(s('path', { d: 'M282 302C286 260 288 222 280 186L320 186C312 222 314 260 318 302Z', class: 'pc-rz-tronco' }));
    if (args.tronco) svg.appendChild(s('text', { x: TX + 30, y: 272, 'text-anchor': 'start', class: 'pc-rz-tronco-t pc-c-halo' }, txt(args.tronco)));
    var folhas = s('g', { class: 'pc-rz-folhas' });
    svg.appendChild(folhas);

    // raízes
    var desenhos = [];
    var P = pontas(raizes.length);
    raizes.forEach(function (r, i) {
      var d = raizD(P[i], i, raizes.length);
      var g = s('g', { class: 'pc-rz-item', 'data-i': i, tabindex: '-1' });
      g.appendChild(s('path', { d: d, class: 'pc-rz-raiz-f' }));
      g.appendChild(s('path', { d: d, class: 'pc-rz-raiz' }));
      g.appendChild(s('path', { d: d, class: 'pc-rz-seiva' }));
      // raizinhas
      var x = P[i][0], y = P[i][1];
      g.appendChild(s('path', { d: 'M' + x + ' ' + y + 'l-14 18M' + x + ' ' + y + 'l12 20M' + (x + (TX - x) * 0.3) + ' ' + (y - 40) + 'l' + (x < TX ? -22 : 22) + ' 6', class: 'pc-rz-raizinha' }));
      g.appendChild(s('path', { d: d, class: 'pc-rz-toque' }));
      var anc = x < 200 ? 'start' : x > 400 ? 'end' : 'middle';
      var tx = anc === 'start' ? Math.max(12, x - 30) : anc === 'end' ? Math.min(W - 12, x + 30) : x;
      g.appendChild(s('text', { x: tx, y: Math.min(H - 10, y + 32), 'text-anchor': anc, class: 'pc-rz-nome pc-c-halo' }, r.nome));
      svg.appendChild(g);
      desenhos.push(g);
    });
    // fios que chegam pelos lados
    fios.forEach(function (f, j) {
      var esq = j === 0, y0 = esq ? 236 : 206, yt = esq ? 244 : 214;
      var d = esq
        ? 'M8 ' + y0 + 'C70 ' + (y0 - 40) + ' 130 ' + (y0 + 34) + ' 190 ' + (y0 - 6) + 'S260 ' + (yt + 10) + ' ' + (TX - 14) + ' ' + yt
        : 'M592 ' + y0 + 'C530 ' + (y0 - 40) + ' 470 ' + (y0 + 34) + ' 410 ' + (y0 - 6) + 'S340 ' + (yt + 10) + ' ' + (TX + 14) + ' ' + yt;
      var g = s('g', { class: 'pc-rz-item pc-rz-fio-g', 'data-i': raizes.length + j, tabindex: '-1' });
      g.appendChild(s('path', { d: d, class: 'pc-rz-fio' }));
      g.appendChild(s('path', { d: d, class: 'pc-rz-seiva' }));
      g.appendChild(s('path', { d: d, class: 'pc-rz-toque' }));
      g.appendChild(s('text', { x: esq ? 12 : W - 12, y: y0 - 18, 'text-anchor': esq ? 'start' : 'end', class: 'pc-rz-nome pc-c-halo' }, f.nome));
      svg.appendChild(g);
      desenhos.push(g);
    });
    quadro.appendChild(svg);

    // ---------- painel ----------
    var bts = U.botoes(itens.map(function (it, i) { return { id: String(i), rotulo: (it.tipo === 'fio' ? 'Fio: ' : '') + it.nome }; }), null, function (v) { escolhe(+v); }, 'Raízes e fios');
    var leg = h('div', { class: 'pc-rz-leg', 'aria-live': 'polite' });
    var todas = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { escolhe(-1); } }, 'Acender tudo');
    painel.appendChild(bts);
    painel.appendChild(leg);
    painel.appendChild(h('div', { class: 'pc-c-ctl' }, todas));

    function folhasDe(lst) {
      U.limpa(folhas);
      // uma folha por coisa trazida, espalhadas pela copa (posições fixas, sem sorteio)
      var POS = [[300, 92], [246, 128], [356, 124], [210, 168], [392, 166], [300, 150], [268, 60], [334, 58], [300, 196], [240, 196], [362, 196], [300, 32]];
      lst.forEach(function (it, k) {
        if (k >= POS.length) return;
        var p = POS[k];
        var f = s('path', { d: 'M' + p[0] + ' ' + (p[1] + 9) + 'C' + (p[0] - 12) + ' ' + (p[1] + 2) + ' ' + (p[0] - 10) + ' ' + (p[1] - 10) + ' ' + p[0] + ' ' + (p[1] - 12) + 'C' + (p[0] + 10) + ' ' + (p[1] - 10) + ' ' + (p[0] + 12) + ' ' + (p[1] + 2) + ' ' + p[0] + ' ' + (p[1] + 9) + 'Z', class: 'pc-rz-folha' + (reduz ? '' : ' pc-c-surge') });
        if (!reduz) f.style.setProperty('animation-delay', (k * 90) + 'ms');
        folhas.appendChild(f);
      });
    }
    function escolhe(i) {
      desenhos.forEach(function (g, k) { g.setAttribute('data-estado', i < 0 ? 'aceso' : k === i ? 'aceso' : 'apagado'); });
      Array.prototype.forEach.call(bts.children, function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      U.limpa(leg);
      var mostra = i < 0 ? itens : [itens[i]];
      var todasTrouxe = [];
      mostra.forEach(function (it) {
        var bloco = h('div', { class: 'pc-rz-bloco' + (reduz ? '' : ' pc-c-sobe') });
        bloco.appendChild(h('p', { class: 'pc-rz-leg-t' }, (it.tipo === 'fio' ? 'Fio que chega: ' : '') + it.nome));
        var ul = h('ul', { class: 'pc-rz-leg-l' });
        it.trouxe.forEach(function (t) { ul.appendChild(h('li', null, t)); todasTrouxe.push(t); });
        bloco.appendChild(ul);
        var f = fonteDe(dados, it.fonte);
        if (f) bloco.appendChild(U.fonte(f.titulo || 'fonte', f.url));
        leg.appendChild(bloco);
      });
      folhasDe(todasTrouxe);
    }
    desenhos.forEach(function (g, i) {
      g.addEventListener('click', function () { escolhe(i); });
    });

    // estado inicial: nada aceso, o convite
    leg.appendChild(h('p', { class: 'pc-c-nota' }, 'Nada aceso ainda. Escolha uma raiz' + (fios.length ? ' ou um fio' : '') + '.'));

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    U.aoMedir(quadro, function (w) { svg.style.setProperty('--pc-rz-fs', (Math.max(13, 13 * W / Math.max(200, w))).toFixed(1) + 'px'); });

    raiz.appendChild(U.tabela('Ver em texto o que cada uma trouxe', ['Raiz ou fio', 'O que trouxe'], itens.map(function (it) { return [(it.tipo === 'fio' ? 'Fio: ' : 'Raiz: ') + it.nome, it.trouxe.join('; ')]; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A árvore é um desenho do Aprendiz para organizar as explicações; não é um símbolo da tradição.'));
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
