// Cena "caverna" (U5, A caverna de Platão): a caverna em corte. Um controle desliza a câmera:
// as sombras na parede, o fogo e a mureta, a subida, o sol lá fora e a volta, quando os outros riem.
// O desenho é NOSSO (uma ilustração, não uma reconstrução); o texto de cada parada, com a passagem da obra,
// chega pelos args, que a pesquisa preenche com fonte. Sem args, a câmera passeia pelo desenho com os nomes das paradas.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "obra": "A República, livro VII",           (opcional: aparece junto da passagem)
//     "etapas": [                                 (opcional; na ordem em que a pessoa passa; ids conhecidos abaixo)
//       { "id": "sombras" | "fogo" | "subida" | "sol" | "volta",
//         "texto": "o que o texto diz nesta parada, em palavras nossas",
//         "onde": "514a" }                        (a numeração de Stephanus, como a fonte dá)
//     ],
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo:
//   { "obra": "A República, livro VII", "etapas": [ { "id": "sombras", "texto": "Presos desde a infância…", "onde": "514a" } ], "fonte": "s2" }
// Movimento reduzido: a câmera pula de parada em parada, o fogo não tremula.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var PARADAS = {
    sombras: { rotulo: 'As sombras', cam: [430, 600, 920] },
    fogo: { rotulo: 'O fogo', cam: [960, 640, 1060] },
    subida: { rotulo: 'A subida', cam: [1540, 540, 940] },
    sol: { rotulo: 'O sol', cam: [2060, 300, 900] },
    volta: { rotulo: 'A volta', cam: [520, 630, 1000] }
  };
  var ORDEM = ['sombras', 'fogo', 'subida', 'sol', 'volta'];
  var MUNDO = [2400, 1000];
  var FOGO = [1262, 568];

  // o oco da caverna (o ar dentro da rocha), com o túnel que sobe até a boca
  var OCO = 'M70 830C40 650 58 450 128 372C320 298 720 300 1020 330C1262 352 1402 382 1502 452L1702 300L1822 300L1604 604C1568 684 1546 766 1528 836C1100 858 500 858 70 830Z';
  var SUPERFICIE = 'M0 190C200 150 420 120 640 118C900 116 1200 170 1420 236C1560 278 1640 300 1702 300L2400 300L2400 1000L0 1000Z';
  // objetos levados atrás da mureta (desenho em torno de 0,0) e onde a sombra de cada um cai na parede
  var OBJ = {
    vaso: 'M-7 -30L7 -30L5 -24C17 -18 19 0 12 16C8 24 4 28 0 30C-4 28 -8 24 -12 16C-19 0 -17 -18 -5 -24ZM-6 -21C-15 -22 -16 -10 -10 -6M6 -21C15 -22 16 -10 10 -6',
    cavalo: 'M-28 0C-26 -10 -14 -12 0 -12C10 -12 16 -14 20 -22L24 -30L28 -28L26 -18C30 -12 30 -8 28 -4L22 -6C18 0 14 2 10 2L10 18L6 18L4 4L-14 4L-16 18L-20 18L-20 4C-26 4 -30 2 -28 0ZM-28 -2C-34 2 -36 10 -34 16',
    estatua: 'M0 -34A7 7 0 1 1 0 -20A7 7 0 1 1 0 -34ZM-8 -18L8 -18L11 6L6 6L5 28L1 28L0 8L-1 28L-5 28L-6 6L-11 6Z'
  };
  var CARREGA = [
    { obj: 'vaso', x: 905, y: 600, sx: 190, sy: 520, k: 2.6 },
    { obj: 'estatua', x: 985, y: 596, sx: 120, sy: 640, k: 2.3 },
    { obj: 'cavalo', x: 1075, y: 604, sx: 250, sy: 680, k: 2.2 }
  ];

  function txt(v) { return v == null ? '' : String(v); }

  // figuras humanas (silhuetas simples, em torno do pé)
  function sentado(s, x, y, k, cls) {
    var g = s('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + k + ')', class: cls });
    g.appendChild(s('circle', { cx: -4, cy: -80, r: 11 }));
    g.appendChild(s('path', { d: 'M-8 -68C6 -66 16 -48 16 -22L16 0L-38 0L-38 -7L-24 -9L-22 -34C-16 -40 -12 -46 -12 -56Z' }));
    return g;
  }
  function empe(s, x, y, k, cls, vira) {
    var g = s('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + (vira ? -k : k) + ' ' + k + ')', class: cls });
    g.appendChild(s('circle', { cx: 0, cy: -104, r: 11 }));
    g.appendChild(s('path', { d: 'M-10 -90L10 -90C14 -70 14 -54 12 -44L8 -44L10 0L3 0L0 -40L-3 0L-10 0L-8 -44L-12 -44C-14 -54 -14 -70 -10 -90Z' }));
    return g;
  }

  APRENDIZ.peca('caverna', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, id = 'pc-cav-' + (++serie);
    var reduz = !!U.reduz;
    // paradas: as dos args, na ordem deles (só ids conhecidos); sem args, as cinco
    var etapas = [];
    (Array.isArray(args.etapas) ? args.etapas : []).forEach(function (e) {
      if (e && PARADAS[e.id] && !etapas.some(function (x) { return x.id === e.id; })) etapas.push({ id: e.id, texto: txt(e.texto), onde: txt(e.onde) });
    });
    var comTexto = etapas.length > 0;
    if (!comTexto) etapas = ORDEM.map(function (k) { return { id: k, texto: '', onde: '' }; });

    var raiz = h('div', { class: 'pc-c pc-cav' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, reduz ? 'Escolha uma parada: a câmera vai até ela.' : 'Deslize o controle ou escolha uma parada: a câmera anda pela caverna.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-cav-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    // ---------- o desenho inteiro (uma vez) ----------
    var svg = s('svg', { class: 'pc-cav-svg', role: 'img', 'aria-label': '' , preserveAspectRatio: 'xMidYMid slice' });
    var defs = s('defs');
    var gl = s('radialGradient', { id: id + '-luz', cx: FOGO[0], cy: FOGO[1], fx: FOGO[0], fy: FOGO[1], r: 1250, gradientUnits: 'userSpaceOnUse' });
    gl.appendChild(s('stop', { offset: '0', class: 'pc-cav-sl', 'stop-opacity': '0.8' }));
    gl.appendChild(s('stop', { offset: '0.35', class: 'pc-cav-sl', 'stop-opacity': '0.42' }));
    gl.appendChild(s('stop', { offset: '0.8', class: 'pc-cav-sl', 'stop-opacity': '0.2' }));
    gl.appendChild(s('stop', { offset: '1', class: 'pc-cav-sl', 'stop-opacity': '0.12' }));
    defs.appendChild(gl);
    // a parede do fundo recebe a luz: é nela que as sombras aparecem
    var gp = s('radialGradient', { id: id + '-tela', cx: 200, cy: 600, r: 260, gradientUnits: 'userSpaceOnUse' });
    gp.appendChild(s('stop', { offset: '0', class: 'pc-cav-sl', 'stop-opacity': '0.7' }));
    gp.appendChild(s('stop', { offset: '0.7', class: 'pc-cav-sl', 'stop-opacity': '0.35' }));
    gp.appendChild(s('stop', { offset: '1', class: 'pc-cav-sl', 'stop-opacity': '0' }));
    defs.appendChild(gp);
    var gsol = s('radialGradient', { id: id + '-sol' });
    gsol.appendChild(s('stop', { offset: '0', class: 'pc-cav-ss', 'stop-opacity': '0.9' }));
    gsol.appendChild(s('stop', { offset: '1', class: 'pc-cav-ss', 'stop-opacity': '0' }));
    defs.appendChild(gsol);
    defs.appendChild(s('clipPath', { id: id + '-oco' }, s('path', { d: OCO })));
    var fb = s('filter', { id: id + '-borra', x: '-30%', y: '-30%', width: '160%', height: '160%' }, s('feGaussianBlur', { stdDeviation: 4 }));
    defs.appendChild(fb);
    // hachura para a rocha (traço de caderno)
    var hach = s('pattern', { id: id + '-hach', width: 18, height: 18, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(35)' }, s('line', { x1: 0, y1: 0, x2: 0, y2: 18, class: 'pc-cav-hach' }));
    defs.appendChild(hach);
    svg.appendChild(defs);

    svg.appendChild(s('rect', { x: 0, y: 0, width: MUNDO[0], height: MUNDO[1], class: 'pc-cav-ceu' }));
    var sol = s('g', { class: 'pc-cav-solg' });
    sol.appendChild(s('circle', { cx: 2236, cy: 118, r: 150, fill: 'url(#' + id + '-sol)' }));
    for (var r = 0; r < 12; r++) {
      var a = r * Math.PI / 6;
      sol.appendChild(s('line', { x1: 2236 + Math.cos(a) * 62, y1: 118 + Math.sin(a) * 62, x2: 2236 + Math.cos(a) * 92, y2: 118 + Math.sin(a) * 92, class: 'pc-cav-raio' }));
    }
    sol.appendChild(s('circle', { cx: 2236, cy: 118, r: 46, class: 'pc-cav-sol' }));
    svg.appendChild(sol);
    // a rocha (com o oco recortado) e o chão de fora
    svg.appendChild(s('path', { d: SUPERFICIE, class: 'pc-cav-rocha' }));
    svg.appendChild(s('path', { d: SUPERFICIE, fill: 'url(#' + id + '-hach)', class: 'pc-cav-rocha-h' }));
    svg.appendChild(s('path', { d: 'M1702 300L2400 300L2400 324L1690 324Z', class: 'pc-cav-chao' }));
    // lá fora: árvores e um lago
    [[1960, 300, 1], [2120, 300, 1.25], [2330, 300, 0.9]].forEach(function (t) {
      var g = s('g', { transform: 'translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')', class: 'pc-cav-arvore' });
      g.appendChild(s('path', { d: 'M-4 0L-3 -60L3 -60L4 0Z', class: 'pc-cav-tronco' }));
      g.appendChild(s('path', { d: 'M0 -150C30 -150 46 -120 40 -94C56 -84 50 -52 26 -52L-26 -52C-50 -52 -56 -84 -40 -94C-46 -120 -30 -150 0 -150Z', class: 'pc-cav-copa' }));
      svg.appendChild(g);
    });
    svg.appendChild(s('ellipse', { cx: 2040, cy: 312, rx: 70, ry: 9, class: 'pc-cav-lago' }));
    // o oco
    svg.appendChild(s('path', { d: OCO, class: 'pc-cav-oco' }));
    var luzFogo = s('rect', { x: 0, y: 200, width: 1900, height: 700, fill: 'url(#' + id + '-luz)', 'clip-path': 'url(#' + id + '-oco)', class: 'pc-cav-brilho' });
    svg.appendChild(luzFogo);
    // a parede do fundo, onde as sombras caem
    svg.appendChild(s('ellipse', { cx: 200, cy: 600, rx: 260, ry: 250, fill: 'url(#' + id + '-tela)', 'clip-path': 'url(#' + id + '-oco)' }));
    svg.appendChild(s('path', { d: 'M78 820C54 650 70 470 132 384C190 360 260 350 330 344', class: 'pc-cav-parede' }));
    var sombras = s('g', { class: 'pc-cav-sombras', filter: 'url(#' + id + '-borra)', 'clip-path': 'url(#' + id + '-oco)' });
    var sombraEls = CARREGA.map(function (c) {
      var p = s('path', { d: OBJ[c.obj], transform: 'translate(' + c.sx + ' ' + c.sy + ') scale(' + c.k + ')' });
      sombras.appendChild(p);
      return p;
    });
    svg.appendChild(sombras);
    // os presos, de costas para a luz, acorrentados
    var presos = s('g', { class: 'pc-cav-presos' });
    [[360, 832, 1], [430, 836, 1.05], [500, 832, 0.98]].forEach(function (p) { presos.appendChild(sentado(s, p[0], p[1], p[2], 'pc-cav-gente')); });
    presos.appendChild(s('path', { d: 'M330 790L560 796M344 790L338 832M560 796L566 832', class: 'pc-cav-corrente' }));
    svg.appendChild(presos);
    var riso = s('g', { class: 'pc-cav-riso', 'aria-hidden': 'true' });
    // na volta os presos se viram: as cabeças espelhadas ficam em 880 - x
    [[524, 752], [454, 748], [384, 752]].forEach(function (p) {
      riso.appendChild(s('path', { d: 'M' + (p[0] + 14) + ' ' + (p[1] - 16) + 'q7 -7 14 0M' + (p[0] + 20) + ' ' + (p[1] - 30) + 'q7 -7 14 0', class: 'pc-cav-riso-l' }));
    });
    svg.appendChild(riso);
    // a mureta e quem passa atrás dela com os objetos
    var carregadores = s('g', { class: 'pc-cav-carregam' });
    CARREGA.forEach(function (c, k) {
      carregadores.appendChild(empe(s, c.x, 742, 0.9, 'pc-cav-gente', k % 2 === 1));
      carregadores.appendChild(s('line', { x1: c.x, y1: 676, x2: c.x, y2: c.y + 26, class: 'pc-cav-braco' }));
      carregadores.appendChild(s('path', { d: OBJ[c.obj], transform: 'translate(' + c.x + ' ' + c.y + ')', class: 'pc-cav-objeto' }));
    });
    svg.appendChild(carregadores);
    var mureta = s('g', { class: 'pc-cav-mureta' });
    mureta.appendChild(s('rect', { x: 850, y: 714, width: 270, height: 126, rx: 4, class: 'pc-cav-pedra' }));
    for (var m = 0; m < 3; m++) mureta.appendChild(s('line', { x1: 850, x2: 1120, y1: 742 + m * 32, y2: 742 + m * 32, class: 'pc-cav-junta' }));
    for (var m2 = 0; m2 < 4; m2++) for (var c2 = 0; c2 < 4; c2++) {
      var xx = 850 + 34 + c2 * 68 + (m2 % 2 ? 34 : 0);
      if (xx < 1118) mureta.appendChild(s('line', { x1: xx, x2: xx, y1: 714 + m2 * 32 + (m2 ? 0 : 0), y2: 742 + m2 * 32, class: 'pc-cav-junta' }));
    }
    svg.appendChild(mureta);
    // o fogo, numa saliência mais alta
    svg.appendChild(s('path', { d: 'M1136 842C1148 760 1168 664 1198 618C1250 600 1320 600 1372 618C1400 690 1410 780 1424 842Z', class: 'pc-cav-saliencia' }));
    var fogo = s('g', { class: 'pc-cav-fogo', transform: 'translate(' + FOGO[0] + ' ' + (FOGO[1] + 40) + ')' });
    var chamas = [
      s('path', { d: 'M0 -110C24 -70 44 -46 40 -12C38 8 20 18 0 18C-20 18 -38 8 -40 -12C-44 -46 -24 -70 0 -110Z', class: 'pc-cav-ch1' }),
      s('path', { d: 'M-22 -60C-8 -40 0 -26 -2 -4C-4 8 -12 14 -22 14C-32 14 -40 6 -40 -6C-40 -26 -30 -40 -22 -60Z', class: 'pc-cav-ch1' }),
      s('path', { d: 'M0 -58C12 -36 20 -22 18 -4C16 8 8 12 0 12C-8 12 -16 8 -18 -4C-20 -22 -12 -36 0 -58Z', class: 'pc-cav-ch2' })
    ];
    chamas.forEach(function (c) { fogo.appendChild(c); });
    fogo.appendChild(s('path', { d: 'M-46 18L46 6M-40 6L44 20', class: 'pc-cav-lenha' }));
    svg.appendChild(fogo);
    // a subida: o caminho e uns degraus marcados
    svg.appendChild(s('path', { d: 'M1500 834C1530 760 1548 690 1574 616L1652 452L1760 302', class: 'pc-cav-trilha' }));
    // quem é solto (em destaque): muda de lugar a cada parada
    var liberto = s('g', { class: 'pc-cav-liberto' });
    var libSentado = sentado(s, 0, 0, 1.05, 'pc-cav-lib');
    var libEmPe = empe(s, 0, 0, 1, 'pc-cav-lib', false);
    liberto.appendChild(libSentado); liberto.appendChild(libEmPe);
    svg.appendChild(liberto);
    var LIB = {
      sombras: { x: 568, y: 834, sentado: true, vira: false },
      fogo: { x: 700, y: 836, vira: true },
      subida: { x: 1556, y: 612, vira: true },
      sol: { x: 1880, y: 302, vira: true },
      volta: { x: 640, y: 836, vira: false }
    };
    quadro.appendChild(svg);

    // ---------- o painel ----------
    var faixa = h('input', { type: 'range', class: 'pc-c-range', min: 0, max: etapas.length - 1, step: reduz ? 1 : 0.01, value: 0, 'aria-label': 'Parada na caverna' });
    var bts = U.botoes(etapas.map(function (e) { return { id: e.id, rotulo: PARADAS[e.id].rotulo }; }), etapas[0].id, function (idE) {
      var k = 0; etapas.forEach(function (e, i) { if (e.id === idE) k = i; }); vaiA(k);
    }, 'Paradas');
    var verTudo = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { tudo(); } }, 'Ver a caverna inteira');
    var leg = h('div', { class: 'pc-cav-leg', 'aria-live': 'polite' });
    painel.appendChild(h('div', { class: 'pc-cav-faixa' }, faixa));
    painel.appendChild(bts);
    painel.appendChild(leg);
    painel.appendChild(h('div', { class: 'pc-c-ctl' }, verTudo));

    // ---------- câmera ----------
    var asp = 0.62, cam = PARADAS[etapas[0].id].cam.slice(), pos = 0, raf = 0, ult = -1;
    function poeCamera(c) {
      if (c[2] >= MUNDO[0] - 1) {
        // a caverna inteira: o mundo todo cabe no quadro (sobra faixa em cima e embaixo)
        svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
        svg.setAttribute('viewBox', '0 0 ' + MUNDO[0] + ' ' + MUNDO[1]);
        return;
      }
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      var larg = Math.min(MUNDO[0], c[2] * (asp > 0.8 && c[2] < MUNDO[0] ? 0.66 : 1)), alt = larg * asp;
      if (alt > MUNDO[1]) { alt = MUNDO[1]; larg = alt / asp; }
      var x = Math.max(0, Math.min(MUNDO[0] - larg, c[0] - larg / 2)), y = Math.max(0, Math.min(MUNDO[1] - alt, c[1] - alt / 2));
      svg.setAttribute('viewBox', x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + larg.toFixed(1) + ' ' + alt.toFixed(1));
    }
    function camDe(t) {
      var i = Math.max(0, Math.min(etapas.length - 1, Math.floor(t))), j = Math.min(etapas.length - 1, i + 1), f = t - i;
      f = f * f * (3 - 2 * f);
      var a = PARADAS[etapas[i].id].cam, b = PARADAS[etapas[j].id].cam;
      // ao passar longe, a câmera se afasta um pouco no meio do caminho (dá para ver onde se está)
      var longe = Math.abs(a[0] - b[0]) > 700 ? Math.sin(f * Math.PI) * 0.35 : 0;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, (a[2] + (b[2] - a[2]) * f) * (1 + longe)];
    }
    function poeLiberto(t) {
      var i = Math.round(t), e = etapas[Math.max(0, Math.min(etapas.length - 1, i))].id, L = LIB[e];
      liberto.setAttribute('transform', 'translate(' + L.x + ' ' + L.y + ')');
      libSentado.style.setProperty('display', L.sentado ? '' : 'none');
      libEmPe.style.setProperty('display', L.sentado ? 'none' : '');
      libEmPe.setAttribute('transform', 'scale(' + (L.vira ? -1 : 1) + ' 1)');
      riso.style.setProperty('opacity', e === 'volta' ? '1' : '0');
      if (e === 'volta') presos.setAttribute('transform', 'translate(880 0) scale(-1 1)'); else presos.removeAttribute('transform');
    }
    function legenda(i) {
      var e = etapas[i];
      U.limpa(leg);
      leg.appendChild(h('p', { class: 'pc-c-k' }, 'Parada ' + (i + 1) + ' de ' + etapas.length));
      leg.appendChild(h('p', { class: 'pc-cav-leg-t' }, PARADAS[e.id].rotulo));
      if (e.texto) leg.appendChild(h('p', { class: 'pc-cav-leg-x' }, e.texto));
      if (e.onde || (args.obra && e.texto)) leg.appendChild(h('p', { class: 'pc-cav-leg-o' }, [args.obra ? txt(args.obra) : '', e.onde].filter(Boolean).join(', ')));
      Array.prototype.forEach.call(bts.children, function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      faixa.setAttribute('aria-valuetext', PARADAS[e.id].rotulo);
      svg.setAttribute('aria-label', 'A caverna em corte, ' + PARADAS[e.id].rotulo.toLowerCase() + '. ' + DESCR[e.id]);
    }
    var DESCR = {
      sombras: 'Presos sentados de costas para a luz olham a parede do fundo, onde passam sombras de objetos.',
      fogo: 'Atrás dos presos, uma mureta; atrás dela, gente levando objetos acima da cabeça; mais atrás e mais alto, um fogo.',
      subida: 'Um dos presos, solto, sobe um caminho íngreme na direção da boca da caverna.',
      sol: 'Lá fora há árvores, um lago e o sol no céu.',
      volta: 'Ele volta e se senta de novo perto dos outros, que se viram para ele.'
    };
    function vai(t, semFaixa) {
      pos = Math.max(0, Math.min(etapas.length - 1, t));
      cam = camDe(pos);
      poeCamera(cam);
      poeLiberto(pos);
      var i = Math.round(pos);
      if (i !== ult) { ult = i; legenda(i); }
      if (!semFaixa) faixa.value = String(pos);
    }
    function anima(de, ate, ms) {
      cancelAnimationFrame(raf);
      if (reduz) { vai(ate); return; }
      var t0 = performance.now();
      function passo(t) {
        var f = Math.min(1, (t - t0) / ms);
        vai(de + (ate - de) * f);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else raf = 0;
      }
      raf = requestAnimationFrame(passo);
    }
    function vaiA(i) { anima(pos, i, Math.min(900, 420 + Math.abs(i - pos) * 160)); }
    function tudo() {
      cancelAnimationFrame(raf);
      Array.prototype.forEach.call(bts.children, function (b) { b.setAttribute('aria-pressed', 'false'); });
      var alvo = [1200, 500, MUNDO[0]];
      if (reduz) { poeCamera(alvo); return; }
      var c0 = cam.slice(), t0 = performance.now();
      function passo(t) {
        var f = Math.min(1, (t - t0) / 900); f = f * f * (3 - 2 * f);
        cam = [c0[0] + (alvo[0] - c0[0]) * f, c0[1] + (alvo[1] - c0[1]) * f, c0[2] + (alvo[2] - c0[2]) * f];
        poeCamera(cam);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else raf = 0;
      }
      raf = requestAnimationFrame(passo);
      svg.setAttribute('aria-label', 'A caverna inteira em corte: a parede com sombras, os presos, a mureta, o fogo, a subida e, lá fora, o sol.');
    }
    faixa.addEventListener('input', function () { cancelAnimationFrame(raf); vai(+faixa.value, true); });
    faixa.addEventListener('change', function () { if (!reduz) vaiA(Math.round(+faixa.value)); });

    // ---------- o fogo tremula (e as sombras com ele) ----------
    var visivel = true, laco = 0;
    function tremula(t) {
      laco = 0;
      if (!el.isConnected) return;
      var a = Math.sin(t * 0.013) * 0.5 + Math.sin(t * 0.031 + 2) * 0.3 + Math.sin(t * 0.057) * 0.2;
      chamas[0].setAttribute('transform', 'scale(' + (1 + a * 0.04).toFixed(3) + ' ' + (1 + a * 0.1).toFixed(3) + ')');
      chamas[1].setAttribute('transform', 'translate(' + (a * 3).toFixed(1) + ' 0) scale(1 ' + (1 - a * 0.12).toFixed(3) + ')');
      chamas[2].setAttribute('transform', 'scale(1 ' + (1 + a * 0.14).toFixed(3) + ')');
      sombraEls.forEach(function (p, k) {
        var c = CARREGA[k], dx = a * 6 * (k % 2 ? -1 : 1), kk = c.k * (1 + a * 0.03);
        p.setAttribute('transform', 'translate(' + (c.sx + dx).toFixed(1) + ' ' + (c.sy + a * 4).toFixed(1) + ') scale(' + kk.toFixed(3) + ')');
      });
      luzFogo.style.setProperty('opacity', (0.86 + a * 0.12).toFixed(3));
      if (visivel) laco = requestAnimationFrame(tremula);
    }
    if (!reduz) U.aoVer(raiz, function (dentro) { visivel = !!dentro; if (visivel && !laco) laco = requestAnimationFrame(tremula); }, { uma: false, margem: '60px 0px 60px 0px' });

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    U.aoMedir(quadro, function (w) {
      asp = w < 560 ? 0.95 : 0.6;
      svg.setAttribute('width', w); svg.setAttribute('height', Math.round(w * asp));
      poeCamera(cam);
    });
    vai(0);

    // gêmeo em texto e fonte
    if (comTexto) raiz.appendChild(U.tabela('Ver as paradas em texto', ['Parada', 'O texto', 'Onde'], etapas.map(function (e) { return [PARADAS[e.id].rotulo, e.texto, e.onde]; })));
    var f = fonteDe(dados, args.fonte);
    if (f) raiz.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'Ilustração do Aprendiz. Não é uma reconstrução: cada detalhe do texto está nas paradas, com a passagem.'));
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
