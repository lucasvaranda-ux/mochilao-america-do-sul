// Cena "tocha" (U1, A mão na parede): uma parede de caverna no escuro. O dedo (ou o mouse) é a tocha:
// só aparece o pedaço iluminado, a chama treme e o bisão de muitas pernas parece se mexer.
// A parede, o bisão, o cavalo e as mãos em negativo são DESENHO NOSSO, à maneira das pinturas de caverna:
// não copiam uma parede real e não afirmam nada (sem número, sem data). O que é afirmação chega pelos args.
//
// args (todos opcionais; sem nenhum, a cena aparece sem legenda e sem fonte):
//   {
//     "titulo":  "texto curto acima da parede",
//     "legenda": "texto curto abaixo da parede (o que a pesquisa quer dizer sobre ela)",
//     "fonte":   "id de uma fonte da unidade (fontes[].id)",
//     "figuras": ["bisao", "cavalo", "maos"]   (quais desenhos entram; padrão: os três)
//   }
// Exemplo:
//   { "legenda": "Desenho do Aprendiz à maneira das pinturas de caverna.", "fonte": "s3" }
//
// Teclado: os botões "Luz no bisão", "No cavalo", "Nas mãos" e "A parede inteira" levam a tocha.
// Movimento reduzido: a chama não treme, a tocha não vagueia, as pernas ficam todas à vista (paradas).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  // ---------- os desenhos (coordenadas locais de cada figura) ----------
  // bisão de perfil, virado para a esquerda, caixa 320 x 200
  var BISAO = {
    caixa: [320, 230],
    corpo: 'M16 150C12 134 18 112 34 96C42 88 50 84 60 80C70 58 86 26 112 16C138 8 166 24 190 44C206 56 232 62 262 64C282 66 296 74 302 92C306 108 302 122 292 130C270 134 244 136 222 140C196 144 170 156 150 166C134 174 120 178 104 180C84 182 60 178 42 172C30 168 20 160 16 150Z',
    contorno: 'M16 150C12 134 18 112 34 96C42 88 50 84 60 80C70 58 86 26 112 16C138 8 166 24 190 44C206 56 232 62 262 64C282 66 296 74 302 92C306 108 302 122 292 130C276 133 262 134 250 135M196 145C178 152 164 160 150 166C134 174 120 178 104 180C84 182 60 178 42 172C30 168 20 160 16 150',
    barba: 'M44 172C40 186 46 198 58 204C62 194 68 186 76 180',
    chifre: 'M60 82C50 74 48 62 54 52',
    orelha: 'M66 90C72 86 78 88 78 94',
    olho: [38, 118, 3.2],
    pelos: ['M70 88C74 76 80 68 88 60', 'M80 100C86 86 94 76 104 68', 'M92 112C98 98 106 88 118 80', 'M104 124C110 110 120 100 132 94', 'M120 22C132 16 146 18 156 24'],
    sombra: 'M60 80C70 58 86 26 112 16C138 8 166 24 190 44C170 60 150 90 138 130C120 150 96 160 74 150C62 130 58 104 60 80Z',
    cauda: 'M302 98C312 112 314 132 308 150M308 150L302 160M308 150L314 158',
    // três jogos de pernas: parados, para a frente, para trás (o truque de pintar o bicho em movimento)
    pernas: [
      ['M110 178L104 224', 'M140 168L146 224', 'M262 136L266 222', 'M290 130L300 220'],
      ['M110 178L90 220', 'M140 168L128 223', 'M262 136L248 220', 'M290 130L282 221'],
      ['M110 178L124 222', 'M140 168L160 220', 'M262 136L282 219', 'M290 130L314 214']
    ]
  };
  // cabeça de cavalo de perfil, virada para a esquerda, caixa 220 x 170
  var CAVALO = {
    caixa: [220, 170],
    cabeca: 'M20 121C13 109 17 96 30 92C50 85 70 63 92 40C100 31 112 25 124 25C150 28 176 52 196 92C204 112 208 136 206 160L114 160C108 140 100 128 82 126C62 132 40 132 20 121Z',
    contorno: 'M20 121C13 109 17 96 30 92C50 85 70 63 92 40C100 31 112 25 124 25M20 121C40 132 62 132 82 126C100 122 108 138 114 160',
    crina: ['M128 26L140 12', 'M140 32L154 18', 'M152 40L168 28', 'M163 50L180 40', 'M172 62L190 54', 'M180 76L198 70', 'M187 90L205 86', 'M192 106L210 104'],
    crinaLinha: 'M124 25C150 28 176 52 196 92C204 112 208 136 206 160',
    orelha: 'M116 28L121 8L131 27',
    olho: [80, 62, 3],
    narina: 'M28 101C32 98 36 99 37 103',
    boca: 'M19 114L35 112',
    focinho: 'M18 112C16 102 22 94 32 93C40 98 42 110 36 120C28 124 21 120 18 112Z'
  };
  // mão aberta (para o negativo: o que fica é a parede, o pigmento sopra em volta), caixa 100 x 130
  var MAO = {
    caixa: [100, 130],
    palma: 'M30 70C30 58 40 52 50 52C62 52 72 58 72 72C72 92 66 112 52 118C38 118 30 100 30 70Z',
    dedos: [[34, 64, 20, 36], [44, 56, 40, 14], [55, 55, 58, 10], [65, 60, 74, 18], [70, 76, 90, 56]]
  };

  function caixaDe(fig) { return fig.caixa; }

  APRENDIZ.peca('tocha', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, id = 'pc-tocha-' + (++serie);
    var quer = Array.isArray(args.figuras) && args.figuras.length ? args.figuras : ['bisao', 'cavalo', 'maos'];
    var tem = { bisao: quer.indexOf('bisao') >= 0, cavalo: quer.indexOf('cavalo') >= 0, maos: quer.indexOf('maos') >= 0 };
    if (!tem.bisao && !tem.cavalo && !tem.maos) tem = { bisao: true, cavalo: true, maos: true };
    var reduz = !!U.reduz;

    var raiz = h('div', { class: 'pc-c pc-tocha' + (reduz ? ' pc-reduz' : '') });
    try { var era = eraDaUnidade(dados); if (era) raiz.setAttribute('data-era', era); } catch (e) {}
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, String(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, reduz
      ? 'Escolha onde pôr a luz. A chama fica parada.'
      : 'Passe o dedo ou o mouse pela parede: ele é a tocha. Toque para deixar a luz num lugar.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-tocha-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    var ctl = h('div', { class: 'pc-c-ctl' });
    var desc = h('p', { class: 'pc-desc' });
    painel.appendChild(ctl); painel.appendChild(desc);
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    // estado da tocha (em coordenadas do viewBox)
    var est = { x: 0, y: 0, alvoX: 0, alvoY: 0, r: 150, alvoR: 150, livre: true, t0: performance.now(), ult: 0, toque: 0 };
    var lay = null, svg = null, luz = null, brilho = null, chama = null, pernas = [], vivo = true, visivel = true, raf = 0;

    function figurasNoLayout(largo) {
      // posição e escala de cada figura no viewBox do layout
      if (largo) return {
        vb: [1000, 540],
        bisao: { x: 70, y: 120, k: 1.32 }, cavalo: { x: 640, y: 60, k: 1.25 },
        maos: [{ x: 600, y: 330, k: 1, rot: -12 }, { x: 735, y: 350, k: 0.9, rot: 10 }, { x: 850, y: 300, k: 0.8, rot: -4 }]
      };
      return {
        vb: [600, 690],
        bisao: { x: 22, y: 26, k: 1.72 }, cavalo: { x: 318, y: 452, k: 1.2 },
        maos: [{ x: 40, y: 452, k: 1.05, rot: -10 }, { x: 165, y: 510, k: 0.92, rot: 12 }]
      };
    }
    function centro(p, fig) { var c = caixaDe(fig); return [p.x + c[0] * p.k / 2, p.y + c[1] * p.k / 2]; }

    function poeFigura(g, p, rot, fig) {
      var c = caixaDe(fig), t = 'translate(' + p.x + ' ' + p.y + ') scale(' + p.k + ')';
      if (rot) t += ' rotate(' + rot + ' ' + c[0] / 2 + ' ' + c[1] / 2 + ')';
      g.setAttribute('transform', t);
      return g;
    }

    function desenhaBisao(p) {
      var g = poeFigura(s('g', { class: 'pc-tocha-bisao' }), p, 0, BISAO);
      g.appendChild(s('path', { d: BISAO.corpo, class: 'pc-tocha-ocre' }));
      g.appendChild(s('path', { d: BISAO.sombra, class: 'pc-tocha-fumo' }));
      pernas = [];
      BISAO.pernas.forEach(function (jogo, k) {
        var gp = s('g', { class: 'pc-tocha-pernas' });
        jogo.forEach(function (d) { gp.appendChild(s('path', { d: d, class: 'pc-tocha-carvao' })); });
        gp.style.setProperty('opacity', reduz ? (k === 0 ? '0.95' : '0.55') : '0.6');
        pernas.push(gp); g.appendChild(gp);
      });
      g.appendChild(s('path', { d: BISAO.contorno, class: 'pc-tocha-carvao pc-tocha-grosso' }));
      g.appendChild(s('path', { d: BISAO.barba, class: 'pc-tocha-carvao pc-tocha-cheio' }));
      g.appendChild(s('path', { d: BISAO.chifre, class: 'pc-tocha-carvao pc-tocha-grosso' }));
      g.appendChild(s('path', { d: BISAO.orelha, class: 'pc-tocha-carvao' }));
      g.appendChild(s('path', { d: BISAO.cauda, class: 'pc-tocha-carvao' }));
      BISAO.pelos.forEach(function (d) { g.appendChild(s('path', { d: d, class: 'pc-tocha-carvao pc-tocha-fino' })); });
      g.appendChild(s('circle', { cx: BISAO.olho[0], cy: BISAO.olho[1], r: BISAO.olho[2], class: 'pc-tocha-ponto' }));
      return g;
    }
    function desenhaCavalo(p) {
      var g = poeFigura(s('g', { class: 'pc-tocha-cavalo' }), p, 0, CAVALO);
      g.appendChild(s('path', { d: CAVALO.cabeca, class: 'pc-tocha-fumo' }));
      g.appendChild(s('path', { d: CAVALO.focinho, class: 'pc-tocha-escuro' }));
      g.appendChild(s('path', { d: CAVALO.contorno, class: 'pc-tocha-carvao pc-tocha-grosso' }));
      g.appendChild(s('path', { d: CAVALO.crinaLinha, class: 'pc-tocha-carvao' }));
      CAVALO.crina.forEach(function (d) { g.appendChild(s('path', { d: d, class: 'pc-tocha-carvao pc-tocha-crina' })); });
      g.appendChild(s('path', { d: CAVALO.orelha, class: 'pc-tocha-carvao' }));
      g.appendChild(s('path', { d: CAVALO.narina, class: 'pc-tocha-carvao pc-tocha-fino' }));
      g.appendChild(s('path', { d: CAVALO.boca, class: 'pc-tocha-carvao pc-tocha-fino' }));
      g.appendChild(s('circle', { cx: CAVALO.olho[0], cy: CAVALO.olho[1], r: CAVALO.olho[2], class: 'pc-tocha-ponto' }));
      return g;
    }
    function desenhaMao(p, k) {
      var g = poeFigura(s('g', { class: 'pc-tocha-mao' }), p, p.rot || 0, MAO);
      // o sopro de pigmento em volta (gradiente) e a mão por cima, da cor da parede: a mão "em negativo"
      g.appendChild(s('ellipse', { cx: 52, cy: 72, rx: 58, ry: 66, fill: 'url(#' + id + '-sopro)' }));
      g.appendChild(s('path', { d: MAO.palma, class: 'pc-tocha-pele' }));
      MAO.dedos.forEach(function (dd) {
        g.appendChild(s('line', { x1: dd[0], y1: dd[1], x2: dd[2], y2: dd[3], class: 'pc-tocha-dedo' }));
      });
      g.setAttribute('data-mao', String(k));
      return g;
    }

    function desenha(w) {
      try {
        var largo = w >= 600;
        lay = figurasNoLayout(largo);
        var W = lay.vb[0], H = lay.vb[1];
        U.limpa(quadro);
        var nomes = [];
        if (tem.bisao) nomes.push('um bisão desenhado com várias pernas');
        if (tem.cavalo) nomes.push('uma cabeça de cavalo');
        if (tem.maos) nomes.push('mãos em negativo, contornadas por pigmento soprado');
        svg = s('svg', {
          viewBox: '0 0 ' + W + ' ' + H, width: w, height: Math.round(w * H / W), class: 'pc-tocha-svg',
          role: 'img', 'aria-label': 'Desenho de uma parede de caverna no escuro, com ' + nomes.join(', ') + '. Só aparece o que a tocha ilumina.'
        });
        var defs = s('defs');
        // luz: gradiente radial usado como máscara (o que é transparente fica no escuro)
        var gl = s('radialGradient', { id: id + '-luz' });
        gl.appendChild(s('stop', { offset: '0', class: 'pc-tocha-s', 'stop-opacity': '1' }));
        gl.appendChild(s('stop', { offset: '0.5', class: 'pc-tocha-s', 'stop-opacity': '0.88' }));
        gl.appendChild(s('stop', { offset: '0.78', class: 'pc-tocha-s', 'stop-opacity': '0.35' }));
        gl.appendChild(s('stop', { offset: '1', class: 'pc-tocha-s', 'stop-opacity': '0' }));
        defs.appendChild(gl);
        var gb = s('radialGradient', { id: id + '-quente' });
        gb.appendChild(s('stop', { offset: '0', class: 'pc-tocha-q1', 'stop-opacity': '0.34' }));
        gb.appendChild(s('stop', { offset: '1', class: 'pc-tocha-q1', 'stop-opacity': '0' }));
        defs.appendChild(gb);
        var gs = s('radialGradient', { id: id + '-sopro' });
        gs.appendChild(s('stop', { offset: '0.35', class: 'pc-tocha-so', 'stop-opacity': '0.85' }));
        gs.appendChild(s('stop', { offset: '0.7', class: 'pc-tocha-so', 'stop-opacity': '0.45' }));
        gs.appendChild(s('stop', { offset: '1', class: 'pc-tocha-so', 'stop-opacity': '0' }));
        defs.appendChild(gs);
        // textura da rocha: ruído fixo, calculado uma vez (sem semente aleatória: igual em todo aparelho)
        var ft = s('filter', { id: id + '-grao', x: 0, y: 0, width: '100%', height: '100%', 'color-interpolation-filters': 'sRGB' });
        ft.appendChild(s('feTurbulence', { type: 'fractalNoise', baseFrequency: largo ? '0.011 0.018' : '0.016 0.024', numOctaves: 3, seed: 7, result: 'r' }));
        ft.appendChild(s('feColorMatrix', { in: 'r', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.25', result: 'a' }));
        ft.appendChild(s('feFlood', { class: 'pc-tocha-flood', result: 'c' }));
        ft.appendChild(s('feComposite', { in: 'c', in2: 'a', operator: 'in' }));
        defs.appendChild(ft);
        var m = s('mask', { id: id + '-m', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H, class: 'pc-tocha-mask' });
        luz = s('circle', { cx: 0, cy: 0, r: est.r, fill: 'url(#' + id + '-luz)' });
        m.appendChild(luz);
        defs.appendChild(m);
        svg.appendChild(defs);

        svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-tocha-breu' }));
        var parede = s('g', { mask: 'url(#' + id + '-m)' });
        parede.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-tocha-rocha' }));
        parede.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, filter: 'url(#' + id + '-grao)', class: 'pc-tocha-grao' }));
        // relevo e rachaduras da rocha (só traço, sem significado)
        var veios = largo
          ? ['M0 120C140 96 260 130 380 110S640 70 760 96 940 140 1000 128', 'M0 430C120 410 230 450 360 436S600 400 720 420 900 470 1000 452', 'M520 0C510 80 540 140 520 210', 'M300 540C320 470 300 420 330 380', 'M880 0C870 60 900 120 880 170']
          : ['M0 60C120 40 260 80 380 60S540 40 600 54', 'M0 400C130 380 260 420 380 404S520 390 600 410', 'M0 700C140 680 300 720 600 690', 'M420 0C410 60 440 120 420 180', 'M250 760C260 700 240 660 270 620'];
        veios.forEach(function (d) { parede.appendChild(s('path', { d: d, class: 'pc-tocha-veio' })); });
        var fig = s('g', { class: 'pc-tocha-pint' });
        if (tem.maos) lay.maos.forEach(function (p, k) { fig.appendChild(desenhaMao(p, k)); });
        if (tem.bisao) fig.appendChild(desenhaBisao(lay.bisao));
        if (tem.cavalo) fig.appendChild(desenhaCavalo(lay.cavalo));
        parede.appendChild(fig);
        brilho = s('circle', { cx: 0, cy: 0, r: est.r, fill: 'url(#' + id + '-quente)', class: 'pc-tocha-brilho' });
        parede.appendChild(brilho);
        svg.appendChild(parede);
        // a chama (desenho) acompanha a tocha
        chama = s('g', { class: 'pc-tocha-chama', 'aria-hidden': 'true' });
        chama.appendChild(s('path', { d: 'M0 -40C6 -30 15 -20 15 -4C15 9 8 18 0 18C-8 18 -15 9 -15 -4C-15 -14 -9 -20 -6 -28C-4 -22 -2 -20 0 -40Z', class: 'pc-tocha-fogo1' }));
        chama.appendChild(s('path', { d: 'M0 -18C5 -10 8 -4 8 4C8 10 4 14 0 14C-4 14 -8 10 -8 4C-8 -2 -4 -8 0 -18Z', class: 'pc-tocha-fogo2' }));
        chama.insertBefore(s('circle', { cx: 0, cy: 2, r: 30, class: 'pc-tocha-aura' }), chama.firstChild);
        svg.appendChild(chama);
        quadro.appendChild(svg);

        // primeira posição: perto do bisão (ou da primeira figura que houver), com raio que mostra boa parte dele
        var c0 = alvos()[0];
        var s0 = est.posto ? (alvos()[passoAtual] || c0) : c0;
        est.x = est.alvoX = s0.x; est.y = est.alvoY = s0.y; est.r = est.alvoR = s0.r; est.posto = true;
        ligaPonteiro();
        pinta(performance.now());
      } catch (e) { if (window.console) console.warn('tocha:', e); }
    }

    function alvos() {
      var L = [], W = lay.vb[0], H = lay.vb[1];
      function raio(p, fig) { return Math.max(fig.caixa[0], fig.caixa[1]) * p.k * 0.66; }
      if (tem.bisao) { var cb = centro(lay.bisao, BISAO); L.push({ id: 'bisao', rotulo: 'Luz no bisão', x: cb[0], y: cb[1] + BISAO.caixa[1] * lay.bisao.k * 0.2, r: raio(lay.bisao, BISAO) }); }
      if (tem.cavalo) { var cc = centro(lay.cavalo, CAVALO); L.push({ id: 'cavalo', rotulo: 'No cavalo', x: cc[0] - 10, y: cc[1] + CAVALO.caixa[1] * lay.cavalo.k * 0.25, r: raio(lay.cavalo, CAVALO) * 1.05 }); }
      if (tem.maos) {
        var m0 = centro(lay.maos[0], MAO), m1 = centro(lay.maos[lay.maos.length - 1], MAO);
        L.push({ id: 'maos', rotulo: 'Nas mãos', x: (m0[0] + m1[0]) / 2, y: (m0[1] + m1[1]) / 2 + 30, r: Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) / 2 + MAO.caixa[1] * 0.9 });
      }
      L.push({ id: 'tudo', rotulo: 'A parede inteira', x: W / 2, y: H / 2, r: Math.hypot(W, H) * 0.75 });
      return L;
    }

    var passoAtual = 0, botoes = null;
    function poeBotoes() {
      U.limpa(ctl);
      var L = alvos();
      // redesenhar (girar o celular, abrir maior no visor) mantém a escolha de antes
      botoes = U.botoes(L.map(function (a) { return { id: a.id, rotulo: a.rotulo }; }), (L[passoAtual] || L[0]).id, function (idA) {
        var k = 0; L.forEach(function (a, i) { if (a.id === idA) k = i; });
        vaiPara(k);
      }, 'Onde pôr a luz');
      ctl.appendChild(botoes);
    }
    function vaiPara(k) {
      var L = alvos(), a = L[k]; if (!a) return;
      passoAtual = k; est.livre = false; est.toque = performance.now();
      est.alvoX = a.x; est.alvoY = a.y; est.alvoR = a.r;
      if (reduz) { est.x = a.x; est.y = a.y; est.r = a.r; pinta(performance.now()); }
      else garanteLaco();
      U.anuncia(a.id === 'tudo' ? 'A parede inteira iluminada.' : a.rotulo + '.');
    }

    function noViewBox(ev) {
      var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      var ctm = svg.getScreenCTM(); if (!ctm) return null;
      var p = pt.matrixTransform(ctm.inverse());
      return [Math.max(0, Math.min(lay.vb[0], p.x)), Math.max(0, Math.min(lay.vb[1], p.y))];
    }
    function ligaPonteiro() {
      function move(ev, fixo) {
        var p = noViewBox(ev); if (!p) return;
        est.alvoX = p[0]; est.alvoY = p[1]; est.livre = false; est.toque = performance.now();
        var base = Math.min(lay.vb[0], lay.vb[1]);
        est.alvoR = base * (fixo ? 0.34 : 0.3);
        if (botoes) Array.prototype.forEach.call(botoes.children, function (b) { b.setAttribute('aria-pressed', 'false'); });
        if (reduz) { est.x = est.alvoX; est.y = est.alvoY; est.r = est.alvoR; pinta(performance.now()); } else garanteLaco();
      }
      svg.addEventListener('pointermove', function (ev) { if (ev.pointerType === 'mouse' || ev.buttons) move(ev, false); });
      svg.addEventListener('pointerdown', function (ev) { move(ev, true); });
    }

    // ---------- o laço da chama ----------
    var ruido = 0;
    function pinta(t) {
      if (!luz) return;
      var tremor = 1;
      if (!reduz) {
        ruido += (Math.random() - 0.5) * 0.05; ruido *= 0.9;
        tremor = 1 + 0.035 * Math.sin(t * 0.0117) + 0.025 * Math.sin(t * 0.031 + 1.3) + ruido;
      }
      var r = est.r * tremor;
      luz.setAttribute('cx', est.x.toFixed(1)); luz.setAttribute('cy', est.y.toFixed(1)); luz.setAttribute('r', r.toFixed(1));
      brilho.setAttribute('cx', est.x.toFixed(1)); brilho.setAttribute('cy', est.y.toFixed(1)); brilho.setAttribute('r', (r * 0.9).toFixed(1));
      var ver = est.r < Math.hypot(lay.vb[0], lay.vb[1]) * 0.6;
      chama.setAttribute('transform', 'translate(' + est.x.toFixed(1) + ' ' + est.y.toFixed(1) + ') scale(' + (lay.vb[0] > 700 ? 1 : 1.3) + ' ' + ((lay.vb[0] > 700 ? 1 : 1.3) * (reduz ? 1 : (0.94 + 0.12 * (tremor - 0.94)))).toFixed(3) + ')');
      chama.style.setProperty('opacity', ver ? '1' : '0');
      if (!reduz && pernas.length === 3) {
        // a luz que treme passa pelos três jogos de pernas: o bicho parece andar
        var fase = t * 0.0042 + (tremor - 1) * 6;
        pernas.forEach(function (gp, k) {
          var c = Math.cos(fase - k * 2.094);
          gp.style.setProperty('opacity', (0.22 + 0.78 * Math.max(0, c) * Math.max(0, c)).toFixed(2));
        });
      }
    }
    function laco(t) {
      raf = 0;
      if (!vivo || !el.isConnected) { vivo = false; return; }
      // a tocha anda até o alvo (com atraso, como quem segura o fogo)
      if (est.livre && t - est.toque > 2500) {
        var c0 = alvos()[0], dt = (t - est.t0) / 1000;
        est.alvoX = c0.x + Math.sin(dt * 0.37) * lay.vb[0] * 0.12;
        est.alvoY = c0.y + Math.sin(dt * 0.53 + 1) * lay.vb[1] * 0.06;
      }
      est.x += (est.alvoX - est.x) * 0.14; est.y += (est.alvoY - est.y) * 0.14; est.r += (est.alvoR - est.r) * 0.1;
      est.ult = t;
      pinta(t);
      if (visivel) raf = requestAnimationFrame(laco);
    }
    function garanteLaco() { if (!reduz && !raf && visivel && vivo) raf = requestAnimationFrame(laco); }

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    U.aoMedir(quadro, function (w) { desenha(w); poeBotoes(); garanteLaco(); });
    U.aoVer(raiz, function (dentro) { visivel = !!dentro; if (visivel) garanteLaco(); }, { uma: false, margem: '80px 0px 80px 0px' });

    // legenda e fonte (só o que veio nos args)
    if (args.legenda) desc.textContent = String(args.legenda);
    else desc.remove();
    var f = fonteDe(dados, args.fonte);
    if (f) painel.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    painel.appendChild(h('p', { class: 'pc-c-nota' }, 'O desenho é do Aprendiz, à maneira das pinturas de caverna. Não é cópia de uma parede real.'));
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function eraDaUnidade(dados) {
    var u = dados && dados.unidade, a = dados && dados.atlas;
    if (!u || !a || !Array.isArray(a.unidades)) return null;
    for (var i = 0; i < a.unidades.length; i++) if (a.unidades[i].id === u.id) return a.unidades[i].era || null;
    return null;
  }
})();
