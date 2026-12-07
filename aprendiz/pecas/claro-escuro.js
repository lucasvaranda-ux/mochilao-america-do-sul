// Cena "claro-escuro" (U21, Barroco e Minas). Duas abas.
// A luz: uma mesa em esquema (uma esfera, um pano e uma mão: desenho do Aprendiz, não copia quadro nenhum) com uma
// lâmpada que a pessoa arrasta. Um botão troca entre "luz por igual" e "luz de teatro" (um foco só, o resto no escuro);
// o texto de cada modo vem dos args.
// A viagem: a mesma fachada em esquema em duas a cinco paradas (Roma, Lisboa, Salvador, Minas...). Em cada parada, o que
// a fonte diz que mudou acende no desenho por camadas (os "tracos"). A fachada é esquema do Aprendiz, não uma igreja real.
// A peça NÃO inventa lugar, data nem mudança: tudo chega pelos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "modos": [                                   (os dois ids, "igual" e "teatro"; sem os dois, não há a aba da luz)
//       { "id": "igual", "titulo": "…", "texto": "…" },
//       { "id": "teatro", "titulo": "…", "texto": "…" } ],
//     "viagem": [                                  (2 a 5 paradas, na ordem da viagem; parada sem "fonte" ou sem "o_que_mudou" não entra)
//       { "lugar": "Roma", "no": "barroco", "lat": 41.9, "lon": 12.5, "quando_txt": "…",
//         "forma": "pedra-reta",                   (opcional: "pedra-reta", a fachada plana (padrão), ou "pedra-curva")
//         "tracos": ["frontao", "colunas"],        (frontao | colunas | volutas | parede-curva | torres-redondas |
//                                                  pedra-sabao | madeira-dourada | portada-esculpida)
//         "o_que_mudou": "…", "fonte": "id de fonte da unidade" } ],
//     "fonte": "id de fonte da unidade"            (a fonte dos textos da luz; opcional)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "modos": [ { "id": "igual", "titulo": "Exemplo", "texto": "Exemplo: a luz por igual." },
//                { "id": "teatro", "titulo": "Exemplo", "texto": "Exemplo: um foco só." } ],
//     "viagem": [ { "lugar": "Roma", "quando_txt": "exemplo", "tracos": ["frontao", "colunas"], "o_que_mudou": "Exemplo.", "fonte": "s2" },
//                 { "lugar": "Minas", "quando_txt": "exemplo", "tracos": ["torres-redondas", "pedra-sabao"], "o_que_mudou": "Exemplo.", "fonte": "s9" } ],
//     "fonte": "s1" }
// Sem a aba da luz e sem duas paradas válidas, a peça não desenha nada (a casca a esconde). lat e lon podem vir; a peça
// não desenha mapa (a rota fica no mapa-mundo da sessão).
// Celular: abas; na viagem, uma fachada por vez, passando para o lado. Computador: a cena da luz à esquerda e o texto
// ao lado; na viagem, as fachadas em fila, lado a lado. Movimento reduzido: nada anima; os controles viram botões de passo.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var TRACOS = {
    frontao: 'frontão', colunas: 'colunas', volutas: 'volutas', 'parede-curva': 'parede curva', 'torres-redondas': 'torres redondas',
    'pedra-sabao': 'pedra-sabão', 'madeira-dourada': 'madeira dourada', 'portada-esculpida': 'portada esculpida'
  };
  var ORDEM_T = Object.keys(TRACOS);
  var W = 600, H = 400, MESA = 288, FRENTE = 348, ESF = { x: 250, y: 254, r: 68 };
  var AREA = { x0: 30, x1: 570, y0: 28, y1: 262 };
  var POS = [
    { id: 'esq', rotulo: 'Da esquerda', x: 92, y: 110 },
    { id: 'alto', rotulo: 'Do alto', x: 262, y: 46 },
    { id: 'dir', rotulo: 'Da direita', x: 430, y: 92 },
    { id: 'rasante', rotulo: 'Rasante', x: 44, y: 254 }
  ];

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 700); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function f1(n) { return (Math.round(n * 10) / 10).toString(); }

  APRENDIZ.peca('claro-escuro', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, uid = 'pc-ce-' + (++serie), reduz = !!U.reduz;

    // ---------- os dados ----------
    var modos = {};
    try {
      (Array.isArray(args.modos) ? args.modos : []).forEach(function (m) {
        try {
          if (!m || (m.id !== 'igual' && m.id !== 'teatro') || modos[m.id]) return;
          var t = limpaT(m.texto, 900);
          if (!t) return;
          modos[m.id] = { id: m.id, titulo: limpaT(m.titulo, 80) || (m.id === 'igual' ? 'Luz por igual' : 'Luz de teatro'), texto: t };
        } catch (e) { /* um modo estragado não derruba a cena */ }
      });
    } catch (e) { modos = {}; }
    var temLuz = !!(modos.igual && modos.teatro);

    var paradas = [];
    try {
      (Array.isArray(args.viagem) ? args.viagem : []).slice(0, 5).forEach(function (p) {
        try {
          if (!p || typeof p !== 'object') return;
          var lugar = limpaT(p.lugar, 60), mudou = limpaT(p.o_que_mudou, 700);
          if (!lugar || !mudou || typeof p.fonte !== 'string' || !p.fonte) return;
          var tr = (Array.isArray(p.tracos) ? p.tracos : []).filter(function (t, i, l) { return TRACOS[t] && l.indexOf(t) === i; });
          tr.sort(function (a, b) { return ORDEM_T.indexOf(a) - ORDEM_T.indexOf(b); });
          paradas.push({ lugar: lugar, quando: limpaT(p.quando_txt, 60), forma: p.forma === 'pedra-curva' ? 'pedra-curva' : 'pedra-reta', tracos: tr, mudou: mudou, fonte: p.fonte, no: U.idOk(p.no) ? p.no : null });
        } catch (e) { /* idem */ }
      });
    } catch (e) { paradas = []; }
    var temViagem = paradas.length >= 2;
    if (!temLuz && !temViagem) return;
    paradas.forEach(function (p, i) {
      var antes = i ? paradas[i - 1] : null;
      p.novos = antes ? p.tracos.filter(function (t) { return antes.tracos.indexOf(t) < 0; }) : [];
      if (antes && p.forma !== antes.forma) p.novaForma = true;
    });
    var porNo = {};
    try { ((dados && dados.atlas && dados.atlas.nos) || []).forEach(function (n) { if (n && n.id) porNo[n.id] = n; }); } catch (e) {}

    var raiz = h('div', { class: 'pc-c pc-ce' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    el.appendChild(raiz);

    // ---------- abas ----------
    var abas = [], paineis = [];
    var lista = h('div', { class: 'pc-ce-abas', role: 'tablist', 'aria-label': 'Partes da cena' });
    function abaNova(id, rotulo) {
      var b = h('button', { type: 'button', role: 'tab', id: uid + '-aba-' + id, 'aria-controls': uid + '-p-' + id, 'aria-selected': 'false', tabindex: '-1', class: 'pc-ce-aba' }, rotulo);
      var p = h('div', { role: 'tabpanel', id: uid + '-p-' + id, 'aria-labelledby': uid + '-aba-' + id, class: 'pc-ce-painel', hidden: true });
      b.addEventListener('click', function () { abre(abas.indexOf(b)); });
      b.addEventListener('keydown', function (ev) {
        var i = abas.indexOf(b), n = abas.length;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); var j = (i + (ev.key === 'ArrowRight' ? 1 : n - 1)) % n; abre(j); abas[j].focus(); }
      });
      abas.push(b); paineis.push(p); lista.appendChild(b);
      return p;
    }
    var pLuz = temLuz ? abaNova('luz', 'A luz') : null;
    var pViagem = temViagem ? abaNova('viagem', 'A viagem') : null;
    if (abas.length > 1) raiz.appendChild(lista);
    paineis.forEach(function (p) { raiz.appendChild(p); });
    var abertas = {};
    function abre(i) {
      abas.forEach(function (b, k) { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.setAttribute('tabindex', k === i ? '0' : '-1'); });
      paineis.forEach(function (p, k) { p.hidden = k !== i; });
      var p = paineis[i];
      if (p === pViagem && !abertas.viagem) { abertas.viagem = true; try { acendeTudo(); } catch (e) {} }
    }

    // ================= A LUZ =================
    var luzApi = null;
    if (pLuz) {
      try { luzApi = montaLuz(pLuz); } catch (e) { if (window.console) console.warn('claro-escuro, luz:', e && e.message); }
    }
    function montaLuz(painelLuz) {
      var grade = h('div', { class: 'pc-c-g' });
      grade.appendChild(h('p', { class: 'pc-c-instr' }, 'Arraste a lâmpada (ou toque onde quer a luz, ou use os botões). Depois troque o modo: luz por igual ou luz de teatro.'));
      var quadro = h('div', { class: 'pc-c-quadro pc-ce-q' });
      var painel = h('div', { class: 'pc-c-painel' });
      grade.appendChild(quadro); grade.appendChild(painel);
      painelLuz.appendChild(grade);

      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pc-ce-svg', role: 'img', 'data-modo': 'teatro',
        'aria-label': 'Desenho do Aprendiz: uma mesa com uma esfera, um pano dobrado e uma mão que aponta, iluminados por uma lâmpada que se pode mover.' });
      var defs = s('defs');
      // esfera: gradiente radial cujo foco segue a lâmpada
      var gEsf = s('radialGradient', { id: uid + '-esf', cx: '0.5', cy: '0.5', r: '0.62', fx: '0.35', fy: '0.3' },
        s('stop', { offset: '0', class: 'pc-ce-st1' }), s('stop', { offset: '0.38', class: 'pc-ce-st2' }),
        s('stop', { offset: '0.78', class: 'pc-ce-st3' }), s('stop', { offset: '1', class: 'pc-ce-st4' }));
      defs.appendChild(gEsf);
      // objetos com luz de um lado (pano, mão, manga): gradiente linear que aponta para a lâmpada
      function linear(nome) {
        var g = s('linearGradient', { id: uid + '-' + nome, x1: '0', y1: '0', x2: '1', y2: '0' },
          s('stop', { offset: '0', class: 'pc-ce-' + nome + '-0' }), s('stop', { offset: '0.55', class: 'pc-ce-' + nome + '-1' }), s('stop', { offset: '1', class: 'pc-ce-' + nome + '-2' }));
        defs.appendChild(g);
        return g;
      }
      var gPano = linear('pano'), gMao = linear('mao'), gManga = linear('manga');
      // o halo da lâmpada e o escuro do teatro (os dois centrados na lâmpada)
      var gHalo = s('radialGradient', { id: uid + '-halo', gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 120 },
        s('stop', { offset: '0', class: 'pc-ce-halo-0' }), s('stop', { offset: '1', class: 'pc-ce-halo-1' }));
      var gBreu = s('radialGradient', { id: uid + '-breu', gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 360 },
        s('stop', { offset: '0', class: 'pc-ce-breu-0' }), s('stop', { offset: '0.45', class: 'pc-ce-breu-1' }),
        s('stop', { offset: '0.8', class: 'pc-ce-breu-2' }), s('stop', { offset: '1', class: 'pc-ce-breu-3' }));
      defs.appendChild(gHalo); defs.appendChild(gBreu);
      svg.appendChild(defs);

      // parede e mesa
      svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-ce-parede' }));
      // o tampo da mesa (de MESA a FRENTE) e a frente dela, mais escura
      svg.appendChild(s('path', { d: 'M0 ' + MESA + 'L' + W + ' ' + MESA + 'L' + W + ' ' + FRENTE + 'L0 ' + FRENTE + 'Z', class: 'pc-ce-mesa' }));
      svg.appendChild(s('path', { d: 'M0 ' + FRENTE + 'L' + W + ' ' + FRENTE + 'L' + W + ' ' + H + 'L0 ' + H + 'Z', class: 'pc-ce-mesa-f' }));
      svg.appendChild(s('path', { d: 'M0 ' + MESA + 'L' + W + ' ' + MESA, class: 'pc-ce-borda' }));
      svg.appendChild(s('path', { d: 'M0 ' + FRENTE + 'L' + W + ' ' + FRENTE, class: 'pc-ce-borda' }));
      svg.appendChild(s('path', { d: 'M0 ' + (FRENTE + 26) + 'L' + W + ' ' + (FRENTE + 26), class: 'pc-ce-veio' }));
      // sombras projetadas da esfera, ajustadas pela lâmpada
      var chao = ESF.y + ESF.r;
      var sombraE1 = s('ellipse', { cx: ESF.x, cy: chao - 2, rx: ESF.r, ry: 11, class: 'pc-ce-sombra pc-ce-sombra-l' });
      var sombraE2 = s('ellipse', { cx: ESF.x, cy: chao - 2, rx: ESF.r * 0.6, ry: 6, class: 'pc-ce-sombra' });
      svg.appendChild(sombraE1); svg.appendChild(sombraE2);
      // o pano: dobrado sobre o tampo e caindo pela frente da mesa
      var pano = s('g', { class: 'pc-ce-pano-g' });
      pano.appendChild(s('path', { d: 'M404 ' + FRENTE + 'C406 334 414 320 432 314C452 308 470 316 490 311C514 305 540 309 562 315C580 320 594 328 600 332L600 392C588 396 576 390 564 393C548 397 534 389 518 392C500 396 486 388 468 391C450 395 436 388 420 391C414 392 410 390 408 388C407 374 405 360 404 ' + FRENTE + 'Z', fill: 'url(#' + uid + '-pano)', class: 'pc-ce-pano' }));
      pano.appendChild(s('path', { d: 'M450 312C454 326 456 338 456 ' + FRENTE + 'C458 362 460 376 462 390M520 308C526 322 530 336 530 ' + FRENTE + 'C534 362 536 376 536 391M580 324C584 334 586 342 586 ' + FRENTE + 'C588 362 590 376 590 394', class: 'pc-ce-dobra' }));
      pano.appendChild(s('path', { d: 'M404 ' + FRENTE + 'C470 352 540 352 600 ' + (FRENTE - 2), class: 'pc-ce-dobra pc-ce-pano-borda' }));
      svg.appendChild(pano);
      // a esfera
      var esfera = s('circle', { cx: ESF.x, cy: ESF.y, r: ESF.r, fill: 'url(#' + uid + '-esf)', class: 'pc-ce-esfera' });
      svg.appendChild(esfera);
      // a mão que aponta (vem da direita, acima da mesa): manga, punho e mão
      var mao = s('g', { class: 'pc-ce-mao-g' });
      mao.appendChild(s('path', { d: 'M600 136L512 146C500 162 498 192 510 214L600 226Z', fill: 'url(#' + uid + '-manga)', class: 'pc-ce-manga' }));
      mao.appendChild(s('path', { d: 'M512 146C504 162 502 194 512 214', class: 'pc-ce-dobra' }));
      mao.appendChild(s('path', { d: 'M514 150C500 148 486 150 474 156L408 160C398 161 394 170 404 173L452 176C446 182 446 188 452 191C446 195 446 202 454 205C452 210 456 216 466 216C482 220 500 216 512 210Z', fill: 'url(#' + uid + '-mao)', class: 'pc-ce-mao' }));
      mao.appendChild(s('path', { d: 'M452 176C466 176 478 178 486 182M452 191C466 190 478 191 486 194M454 205C466 204 476 204 484 206', class: 'pc-ce-dedos' }));
      svg.appendChild(mao);
      // o escuro do teatro (por cima de tudo, com o buraco de luz na lâmpada)
      var breu = s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#' + uid + '-breu)', class: 'pc-ce-breu' });
      svg.appendChild(breu);
      // a lâmpada: halo, candeia e chama; a área de toque é maior que o desenho
      var halo = s('circle', { cx: 0, cy: 0, r: 120, fill: 'url(#' + uid + '-halo)', class: 'pc-ce-halo' });
      svg.appendChild(halo);
      var lamp = s('g', { class: 'pc-ce-lamp', tabindex: '0', role: 'button', 'aria-label': 'Lâmpada: arraste, ou use as setas do teclado para mover a luz.' });
      lamp.appendChild(s('circle', { cx: 0, cy: 0, r: 40, class: 'pc-ce-lamp-toque' }));
      lamp.appendChild(s('path', { d: 'M-18 10C-14 18 14 18 18 10L22 6L-22 6Z', class: 'pc-ce-candeia' }));
      lamp.appendChild(s('path', { d: 'M18 8C26 6 30 12 26 16', class: 'pc-ce-alca' }));
      lamp.appendChild(s('path', { d: 'M0 4C-7 -2 -6 -12 0 -22C6 -12 7 -2 0 4Z', class: 'pc-ce-chama' }));
      lamp.appendChild(s('path', { d: 'M0 2C-3 -2 -2 -7 0 -11C2 -7 3 -2 0 2Z', class: 'pc-ce-chama-in' }));
      svg.appendChild(lamp);
      quadro.appendChild(svg);
      quadro.appendChild(h('p', { class: 'pc-c-nota pc-ce-qnota' }, 'Desenho do Aprendiz: a esfera, o pano e a mão não copiam quadro nenhum.'));

      // ---------- painel ----------
      var modo = 'teatro';
      var btsModo = U.botoes([{ id: 'igual', rotulo: modos.igual.titulo }, { id: 'teatro', rotulo: modos.teatro.titulo }], modo, function (m) { poeModo(m); }, 'Modo da luz');
      btsModo.classList.add('pc-ce-modos');
      painel.appendChild(h('p', { class: 'pc-c-k' }, 'O modo da luz'));
      painel.appendChild(btsModo);
      var texto = h('div', { class: 'pc-ce-texto', 'aria-live': 'polite' });
      painel.appendChild(texto);
      painel.appendChild(h('p', { class: 'pc-c-k pc-ce-k2' }, 'De onde vem a luz'));
      var btsPos = h('div', { class: 'pc-ce-pos', role: 'group', 'aria-label': 'Pôr a lâmpada' });
      POS.forEach(function (p) {
        btsPos.appendChild(h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { leva(p.x, p.y, true); } }, p.rotulo));
      });
      painel.appendChild(btsPos);
      var onde = h('p', { class: 'pc-ce-onde', 'aria-live': 'polite' });
      painel.appendChild(onde);
      var fo = fonteDe(dados, args.fonte);
      if (fo) painel.appendChild(U.fonte(fo.titulo || 'fonte', fo.url));

      function poeModo(m) {
        modo = m;
        svg.setAttribute('data-modo', m);
        U.limpa(texto);
        var md = modos[m];
        var b = h('div', { class: reduz ? '' : 'pc-c-sobe' }, h('p', { class: 'pc-ce-mtit' }, md.titulo), h('p', { class: 'pc-ce-mtx' }, md.texto));
        texto.appendChild(b);
      }

      // ---------- a conta da luz ----------
      var lx = POS[0].x, ly = POS[0].y, raf = 0;
      function dirDe(ox, oy) { var dx = lx - ox, dy = ly - oy, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
      function aponta(g, ox, oy) {
        var u = dirDe(ox, oy);
        g.setAttribute('x1', f1(0.5 - u[0] * 0.5)); g.setAttribute('y1', f1(0.5 - u[1] * 0.5));
        g.setAttribute('x2', f1(0.5 + u[0] * 0.5)); g.setAttribute('y2', f1(0.5 + u[1] * 0.5));
      }
      function prende(x, y) {
        x = Math.max(AREA.x0, Math.min(AREA.x1, x)); y = Math.max(AREA.y0, Math.min(AREA.y1, y));
        var dx = x - ESF.x, dy = y - ESF.y, d = Math.hypot(dx, dy), min = ESF.r + 30;
        if (d < min) { var k = min / (d || 1); x = ESF.x + (d ? dx : 0) * k; y = ESF.y + (d ? dy : -1) * k; }
        return [Math.max(AREA.x0, Math.min(AREA.x1, x)), Math.max(AREA.y0, Math.min(AREA.y1, y))];
      }
      function desenhaLuz() {
        var u = dirDe(ESF.x, ESF.y);
        gEsf.setAttribute('fx', f1(0.5 + u[0] * 0.3)); gEsf.setAttribute('fy', f1(0.5 + u[1] * 0.3));
        gEsf.setAttribute('cx', f1(0.5 + u[0] * 0.1)); gEsf.setAttribute('cy', f1(0.5 + u[1] * 0.1));
        aponta(gPano, 500, 346); aponta(gMao, 470, 185); aponta(gManga, 555, 182);
        // a sombra cai do outro lado, mais comprida quando a luz está baixa
        var alt = Math.max(28, ESF.y + ESF.r - ly), dx = lx - ESF.x, k = Math.min(2.4, Math.abs(dx) / alt);
        var desl = Math.max(-230, Math.min(230, -dx / alt * ESF.r * 1.05));
        var rx = ESF.r * (0.8 + k * 0.55);
        sombraE1.setAttribute('cx', f1(ESF.x + desl)); sombraE1.setAttribute('rx', f1(rx));
        sombraE2.setAttribute('cx', f1(ESF.x + desl * 0.45)); sombraE2.setAttribute('rx', f1(rx * 0.55));
        halo.setAttribute('cx', f1(lx)); halo.setAttribute('cy', f1(ly));
        gHalo.setAttribute('cx', f1(lx)); gHalo.setAttribute('cy', f1(ly));
        gBreu.setAttribute('cx', f1(lx)); gBreu.setAttribute('cy', f1(ly));
        lamp.setAttribute('transform', 'translate(' + f1(lx) + ' ' + f1(ly) + ')');
        var lado = lx < ESF.x - 60 ? 'da esquerda' : lx > ESF.x + 60 ? 'da direita' : 'de frente';
        var altura = ly < 110 ? 'do alto' : ly > 225 ? 'de baixo, quase rasante' : 'a meia altura';
        onde.textContent = 'A luz vem ' + lado + ', ' + altura + '.';
      }
      function leva(x, y, animado) {
        var p = prende(x, y);
        cancelAnimationFrame(raf); raf = 0;
        if (!animado || reduz) { lx = p[0]; ly = p[1]; desenhaLuz(); return; }
        var x0 = lx, y0 = ly, t0 = performance.now(), dur = 520;
        function passo(t) {
          var f = Math.min(1, (t - t0) / dur), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
          lx = x0 + (p[0] - x0) * e; ly = y0 + (p[1] - y0) * e; desenhaLuz();
          if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else raf = 0;
        }
        raf = requestAnimationFrame(passo);
      }
      function noSvg(ev) {
        var m = svg.getScreenCTM();
        if (!m) return null;
        var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        var q = pt.matrixTransform(m.inverse());
        return [q.x, q.y];
      }
      // arrastar a lâmpada (mouse, caneta e dedo: só a lâmpada prende o toque; o resto deixa a página rolar)
      var arrasto = null;
      lamp.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        try { lamp.setPointerCapture(ev.pointerId); } catch (e) {}
        arrasto = ev.pointerId; lamp.classList.add('pc-ce-pega');
      });
      lamp.addEventListener('pointermove', function (ev) {
        if (arrasto !== ev.pointerId) return;
        var q = noSvg(ev); if (!q) return;
        var p = prende(q[0], q[1]); lx = p[0]; ly = p[1]; desenhaLuz();
      });
      function solta(ev) { if (arrasto !== ev.pointerId) return; arrasto = null; lamp.classList.remove('pc-ce-pega'); U.anuncia(onde.textContent); }
      lamp.addEventListener('pointerup', solta);
      lamp.addEventListener('pointercancel', solta);
      // tocar em outro ponto da cena leva a lâmpada até lá
      svg.addEventListener('click', function (ev) {
        if (ev.target && lamp.contains(ev.target)) return;
        var q = noSvg(ev); if (q) leva(q[0], q[1], true);
      });
      lamp.addEventListener('keydown', function (ev) {
        var p = ev.shiftKey ? 60 : 20, mx = 0, my = 0;
        if (ev.key === 'ArrowLeft') mx = -p; else if (ev.key === 'ArrowRight') mx = p;
        else if (ev.key === 'ArrowUp') my = -p; else if (ev.key === 'ArrowDown') my = p;
        else return;
        ev.preventDefault(); leva(lx + mx, ly + my, false); U.anuncia(onde.textContent);
      });

      poeModo('teatro');
      desenhaLuz();
      if (!reduz) {
        // ao chegar na tela, a luz entra devagar, de um lado para o outro
        U.aoVer(quadro, function () { lx = POS[3].x; ly = POS[3].y; desenhaLuz(); setTimeout(function () { leva(POS[0].x, POS[0].y, true); }, 280); });
      }
      return { svg: svg };
    }

    // ================= A VIAGEM =================
    var cartoes = [], fila = null, rotaBts = [], atual = 0, contador = null, btAnt = null, btProx = null;
    if (pViagem) {
      try { montaViagem(pViagem); } catch (e) { if (window.console) console.warn('claro-escuro, viagem:', e && e.message); }
    }
    function montaViagem(pv) {
      pv.appendChild(h('p', { class: 'pc-c-instr' }, 'A mesma fachada em ' + paradas.length + ' paradas. Em cada uma, acende o que a fonte diz que mudou ali.'));
      var rota = h('ol', { class: 'pc-ce-rota', 'aria-label': 'As paradas da viagem' });
      paradas.forEach(function (p, i) {
        var b = h('button', { type: 'button', class: 'pc-ce-rota-bt', 'aria-pressed': i === 0 ? 'true' : 'false', onclick: function () { vai(i, true); } },
          h('span', { class: 'pc-ce-rota-n' }, String(i + 1)), h('span', null, p.lugar));
        rotaBts.push(b);
        rota.appendChild(h('li', null, b));
      });
      pv.appendChild(rota);
      fila = h('div', { class: 'pc-ce-fila', 'data-n': String(paradas.length) });
      fila.style.setProperty('--pc-ce-n', String(paradas.length));
      paradas.forEach(function (p, i) {
        try { cartoes.push(cartao(p, i)); } catch (e) { /* um cartão estragado não derruba a fila */ }
      });
      cartoes.forEach(function (c) { fila.appendChild(c.el); });
      pv.appendChild(fila);
      btAnt = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': 'Parada anterior', onclick: function () { vai(atual - 1, true); } }, '‹');
      btProx = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico', 'aria-label': 'Próxima parada', onclick: function () { vai(atual + 1, true); } }, '›');
      contador = h('span', { class: 'pc-ce-cont num', 'aria-live': 'polite' });
      pv.appendChild(h('div', { class: 'pc-ce-nav' }, btAnt, contador, btProx));
      pv.appendChild(h('p', { class: 'pc-c-nota' }, 'As fachadas são esquema do Aprendiz: mostram o que a fonte diz que mudou em cada lugar, não o desenho de uma igreja. Traço marcado "novo aqui" é o que não estava na parada anterior.'));
      pv.appendChild(U.tabela('Ver a viagem em texto', ['Parada', 'Quando', 'O que a fachada tem', 'O que mudou'],
        paradas.map(function (p) { return [p.lugar, p.quando, p.tracos.map(function (t) { return TRACOS[t]; }).join(', '), p.mudou]; })));
      marca(0);
      // no celular, a fila rola de lado: a parada que encosta no meio vira a atual
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          if (!raiz.classList.contains('pc-largo')) es.forEach(function (e) {
            if (e.isIntersecting && e.intersectionRatio > 0.6) { var i = +e.target.getAttribute('data-i'); if (i !== atual) { marca(i); acende(i); } }
          });
        }, { root: fila, threshold: [0.6] });
        cartoes.forEach(function (c) { io.observe(c.el); });
      }
    }
    function marca(i) {
      atual = Math.max(0, Math.min(cartoes.length - 1, i));
      rotaBts.forEach(function (b, k) { b.setAttribute('aria-pressed', k === atual ? 'true' : 'false'); });
      cartoes.forEach(function (c, k) { c.el.setAttribute('data-estado', k === atual ? 'aqui' : ''); });
      if (contador) contador.textContent = (atual + 1) + ' de ' + cartoes.length;
      if (btAnt) btAnt.disabled = atual === 0;
      if (btProx) btProx.disabled = atual === cartoes.length - 1;
    }
    function vai(i, acender) {
      if (i < 0 || i >= cartoes.length) return;
      marca(i);
      var c = cartoes[i];
      if (!raiz.classList.contains('pc-largo') && fila) {
        try { fila.scrollTo({ left: c.el.offsetLeft - fila.offsetLeft - (fila.clientWidth - c.el.offsetWidth) / 2, behavior: reduz ? 'auto' : 'smooth' }); } catch (e) {}
      }
      if (acender) acende(i);
      U.anuncia('Parada ' + (i + 1) + ': ' + paradas[i].lugar);
    }
    function acende(i) {
      var c = cartoes[i]; if (!c || reduz) return;
      c.novos.forEach(function (g, k) {
        g.classList.remove('pc-ce-acende');
        void g.getBoundingClientRect();
        g.style.setProperty('animation-delay', (k * 260 + 120) + 'ms');
        g.classList.add('pc-ce-acende');
      });
    }
    function acendeTudo() { if (reduz) return; cartoes.forEach(function (c, i) { setTimeout(function () { acende(i); }, raiz.classList.contains('pc-largo') ? i * 420 : 0); }); }

    function cartao(p, i) {
      var art = h('article', { class: 'pc-ce-card', 'data-i': String(i), 'aria-label': 'Parada ' + (i + 1) + ' de ' + paradas.length + ': ' + p.lugar });
      var tem = {};
      p.tracos.forEach(function (t) { tem[t] = true; });
      var svg = s('svg', { viewBox: '0 0 200 232', class: 'pc-ce-fach', role: 'img',
        'aria-label': 'Fachada em esquema' + (p.forma === 'pedra-curva' ? ', de frente que ondula' : '') + (p.tracos.length ? ', com ' + p.tracos.map(function (t) { return TRACOS[t]; }).join(', ') : '') + '.' });
      var novos = [], cams = [];
      function camada(t, filhos) {
        var g = s('g', { class: 'pc-ce-cam' + (p.novos.indexOf(t) >= 0 ? ' pc-ce-novo' : ''), 'data-t': t });
        filhos.forEach(function (f) { f.setAttribute('pathLength', '1'); g.appendChild(f); });
        if (p.novos.indexOf(t) >= 0) novos.push(g);
        cams.push(g);
        return g;
      }
      var curva = p.forma === 'pedra-curva';
      svg.appendChild(s('path', { d: 'M6 216H194', class: 'pc-ce-chao' }));
      // torres (atrás do corpo)
      if (tem['torres-redondas']) {
        svg.appendChild(camada('torres-redondas', [
          s('path', { d: 'M18 216V78A16 16 0 0 1 50 78V216Z', class: 'pc-ce-torre' }),
          s('path', { d: 'M150 216V78A16 16 0 0 1 182 78V216Z', class: 'pc-ce-torre' }),
          s('path', { d: 'M18 78A16 5 0 0 0 50 78M150 78A16 5 0 0 0 182 78M26 216V84M174 216V84', class: 'pc-ce-torre-l' }),
          s('path', { d: 'M28 112V102A6 6 0 0 1 40 102V112ZM160 112V102A6 6 0 0 1 172 102V112Z', class: 'pc-ce-vao' })
        ]));
      }
      // o corpo da fachada (sempre)
      var corpo = curva ? 'M50 216V100C66 88 84 84 100 90C116 96 134 94 150 100V216Z' : 'M50 216V96H150V216Z';
      svg.appendChild(s('path', { d: corpo, class: 'pc-ce-corpo' + (p.novaForma ? ' pc-ce-novo-c' : '') }));
      svg.appendChild(s('path', { d: curva ? 'M46 100C64 86 84 82 100 88C116 94 136 92 154 100' : 'M46 96H154', class: 'pc-ce-cornija' }));
      // frontão: sobre as volutas, se houver; senão, sobre o corpo
      var temV = !!tem.volutas;
      if (temV) {
        svg.appendChild(camada('volutas', [
          s('path', { d: 'M72 96V66H128V96', class: 'pc-ce-atico' }),
          s('path', { d: 'M52 96C52 84 62 78 72 76C64 80 62 88 68 90C72 91 74 87 71 85', class: 'pc-ce-voluta' }),
          s('path', { d: 'M148 96C148 84 138 78 128 76C136 80 138 88 132 90C128 91 126 87 129 85', class: 'pc-ce-voluta' })
        ]));
      }
      if (tem.frontao) {
        svg.appendChild(camada('frontao', [
          s('path', { d: temV ? 'M66 66L100 42L134 66Z' : 'M46 96L100 60L154 96Z', class: 'pc-ce-frontao' }),
          s('path', { d: temV ? 'M80 62L100 49L120 62' : 'M70 90L100 71L130 90', class: 'pc-ce-frontao-l' })
        ]));
      }
      if (tem['parede-curva']) {
        svg.appendChild(camada('parede-curva', [
          s('path', { d: 'M46 98C62 86 82 84 100 90C118 96 138 96 154 98', class: 'pc-ce-onda' }),
          s('path', { d: 'M62 214C58 170 60 130 64 98M138 214C142 170 140 130 136 98', class: 'pc-ce-onda-l' })
        ]));
      }
      if (tem.colunas) {
        var cs = [];
        [58, 72, 122, 136].forEach(function (x) {
          cs.push(s('path', { d: 'M' + x + ' 212V102H' + (x + 6) + 'V212Z', class: 'pc-ce-coluna' }));
          cs.push(s('path', { d: 'M' + (x - 2) + ' 102H' + (x + 8) + 'M' + (x - 2) + ' 212H' + (x + 8), class: 'pc-ce-coluna-l' }));
        });
        svg.appendChild(camada('colunas', cs));
      }
      // óculo e porta (sempre)
      svg.appendChild(s('circle', { cx: 100, cy: 122, r: 8, class: 'pc-ce-oculo' }));
      svg.appendChild(s('path', { d: 'M88 216V180A12 12 0 0 1 112 180V216Z', class: 'pc-ce-porta' }));
      if (tem['madeira-dourada']) {
        svg.appendChild(camada('madeira-dourada', [
          s('path', { d: 'M92 216V182A8 8 0 0 1 108 182V216', class: 'pc-ce-ouro' }),
          s('path', { d: 'M96 214V188M100 214V184M104 214V188M93 198H107', class: 'pc-ce-ouro-l' })
        ]));
      }
      if (tem['pedra-sabao']) {
        svg.appendChild(camada('pedra-sabao', [
          s('path', { d: 'M82 216V178A18 18 0 0 1 118 178V216', class: 'pc-ce-sabao' }),
          s('circle', { cx: 100, cy: 122, r: 12, class: 'pc-ce-sabao' })
        ]));
      }
      if (tem['portada-esculpida']) {
        svg.appendChild(camada('portada-esculpida', [
          s('path', { d: 'M100 144C110 144 116 150 116 156C116 162 110 166 100 166C90 166 84 162 84 156C84 150 90 144 100 144Z', class: 'pc-ce-medalha' }),
          s('path', { d: 'M84 156C76 156 72 162 76 166C79 169 83 166 81 163M116 156C124 156 128 162 124 166C121 169 117 166 119 163M100 144C100 138 104 136 106 138', class: 'pc-ce-ornato' })
        ]));
      }
      art.appendChild(h('div', { class: 'pc-ce-fach-q' }, svg));
      var corpoT = h('div', { class: 'pc-ce-card-t' });
      corpoT.appendChild(h('p', { class: 'pc-ce-lugar' }, h('span', { class: 'pc-ce-num num' }, String(i + 1)), p.lugar, p.quando ? h('span', { class: 'pc-ce-quando' }, ' · ' + p.quando) : null));
      if (p.tracos.length || p.novaForma) {
        var ul = h('ul', { class: 'pc-ce-tracos', 'aria-label': 'O que esta fachada tem' });
        if (p.novaForma) ul.appendChild(h('li', { class: 'pc-ce-tr pc-ce-tr-novo' }, curva ? 'frente que ondula' : 'frente plana', h('span', { class: 'pc-ce-tr-k' }, 'novo aqui')));
        p.tracos.forEach(function (t) {
          var nv = p.novos.indexOf(t) >= 0;
          var li = h('li', { class: 'pc-ce-tr' + (nv ? ' pc-ce-tr-novo' : ''), tabindex: '0', 'data-t': t }, TRACOS[t], nv ? h('span', { class: 'pc-ce-tr-k' }, 'novo aqui') : null);
          // passar ou focar o rótulo realça a camada no desenho
          function liga(on) { var g = svg.querySelector('[data-t="' + t + '"]'); if (g) g.classList.toggle('pc-ce-realce', on); }
          li.addEventListener('mouseenter', function () { liga(true); }); li.addEventListener('mouseleave', function () { liga(false); });
          li.addEventListener('focus', function () { liga(true); }); li.addEventListener('blur', function () { liga(false); });
          ul.appendChild(li);
        });
        corpoT.appendChild(ul);
      }
      corpoT.appendChild(h('p', { class: 'pc-ce-mudou' }, p.mudou));
      var f = fonteDe(dados, p.fonte);
      if (f) corpoT.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      if (p.no && porNo[p.no] && A.focar) corpoT.appendChild(h('button', { type: 'button', class: 'pc-ce-atlas', onclick: function () { try { A.focar({ no: p.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } catch (e) {} } }, 'Ver no atlas: ' + (porNo[p.no].curto || porNo[p.no].titulo)));
      art.appendChild(corpoT);
      art.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('a,button')) return; if (raiz.classList.contains('pc-largo')) { marca(i); acende(i); } });
      // a primeira parada desenha a fachada inteira; as outras acendem só o que mudou
      return { el: art, novos: i === 0 ? cams : novos };
    }

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    abre(0);
  });
})();
