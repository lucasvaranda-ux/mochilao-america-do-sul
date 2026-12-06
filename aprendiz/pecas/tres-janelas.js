// Cena "tres-janelas" (U6, Do ouro à janela): o mesmo cômodo desenhado de três jeitos. Três botões:
// ícone (as linhas se abrem para quem olha, fundo de ouro), perspectiva (tudo foge para um ponto, que a pessoa arrasta)
// e rolo (as linhas correm paralelas, sem um ponto de vista só). As linhas de fuga aparecem e somem.
// O cômodo é um desenho NOSSO, um esquema de geometria; o nome e o texto de cada modo chegam pelos args.
//
// args (todos opcionais; sem eles, os três modos aparecem só com o desenho e os nomes curtos):
//   {
//     "titulo": "texto curto",
//     "modos": [                                  (na ordem dos botões; ids conhecidos abaixo)
//       { "id": "icone" | "perspectiva" | "rolo",
//         "titulo": "nome do modo, como a pesquisa quer",
//         "texto": "uma ou duas frases sobre o modo" }
//     ],
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo:
//   { "modos": [ { "id": "icone", "titulo": "Ícone", "texto": "…" }, { "id": "perspectiva", "titulo": "Perspectiva", "texto": "…" },
//               { "id": "rolo", "titulo": "Rolo chinês", "texto": "…" } ] }
// Teclado: no modo perspectiva, o ponto de fuga recebe foco e anda com as setas.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var W = 600, H = 420;
  var NOME = { icone: 'Ícone', perspectiva: 'Perspectiva', rolo: 'Rolo' };
  var DESCR = {
    icone: 'O cômodo com as linhas abrindo para trás: o fundo fica maior que a frente, e a parede do fundo é dourada e lisa.',
    perspectiva: 'O cômodo com as linhas fugindo para um ponto só: o fundo encolhe, o piso de ladrilhos se aperta até o horizonte.',
    rolo: 'O cômodo com as linhas de profundidade paralelas, em diagonal: nada encolhe com a distância.'
  };

  // ---------- o cômodo em 3D (x de -1 a 1, y do chão para cima, z da frente para o fundo) ----------
  var Z = 2.4, ALT = 1.3;
  function modelo() {
    var M = { pisos: [], linhas: [], faces: [] };
    // ladrilhos do piso (xadrez)
    var nx = 5, nz = 6;
    for (var i = 0; i < nx; i++) for (var k = 0; k < nz; k++) {
      var x0 = -1 + 2 * i / nx, x1 = -1 + 2 * (i + 1) / nx, z0 = Z * k / nz, z1 = Z * (k + 1) / nz;
      M.pisos.push({ pts: [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], esc: (i + k) % 2 === 0 });
    }
    // paredes e teto
    M.faces.push({ cls: 'fundo', pts: [[-1, 0, Z], [1, 0, Z], [1, ALT, Z], [-1, ALT, Z]] });
    M.faces.push({ cls: 'lado', pts: [[-1, 0, 0], [-1, 0, Z], [-1, ALT, Z], [-1, ALT, 0]] });
    M.faces.push({ cls: 'lado', pts: [[1, 0, 0], [1, 0, Z], [1, ALT, Z], [1, ALT, 0]] });
    M.faces.push({ cls: 'teto', pts: [[-1, ALT, 0], [1, ALT, 0], [1, ALT, Z], [-1, ALT, Z]] });
    // janela no fundo
    M.faces.push({ cls: 'janela', pts: [[-0.36, 0.56, Z], [0.36, 0.56, Z], [0.36, 1.06, Z], [-0.36, 1.06, Z]] });
    M.linhas.push({ cls: 'caixilho', pts: [[0, 0.56, Z], [0, 1.06, Z]] });
    M.linhas.push({ cls: 'caixilho', pts: [[-0.36, 0.81, Z], [0.36, 0.81, Z]] });
    // mesa (tampo e pernas)
    var mx0 = -0.46, mx1 = 0.46, mz0 = 0.85, mz1 = 1.45, my = 0.52;
    [[mx0, mz0], [mx1, mz0], [mx1, mz1], [mx0, mz1]].forEach(function (p) { M.linhas.push({ cls: 'perna', pts: [[p[0], 0, p[1]], [p[0], my, p[1]]] }); });
    M.faces.push({ cls: 'mesa', pts: [[mx0, my, mz0], [mx1, my, mz0], [mx1, my, mz1], [mx0, my, mz1]] });
    M.faces.push({ cls: 'mesa-borda', pts: [[mx0, my, mz0], [mx1, my, mz0], [mx1, my - 0.06, mz0], [mx0, my - 0.06, mz0]] });
    // um livro sobre a mesa
    var lx0 = -0.25, lx1 = 0.05, lz0 = 1.0, lz1 = 1.22, ly = my + 0.06;
    M.faces.push({ cls: 'livro', pts: [[lx0, ly, lz0], [lx1, ly, lz0], [lx1, ly, lz1], [lx0, ly, lz1]] });
    M.faces.push({ cls: 'livro-l', pts: [[lx0, my, lz0], [lx1, my, lz0], [lx1, ly, lz0], [lx0, ly, lz0]] });
    // linhas que vão para o fundo (as que mostram o jeito de cada modo)
    M.fuga = [[-1, 0], [1, 0], [-1, ALT], [1, ALT], [mx0, my], [mx1, my]].map(function (p) { return [[p[0], p[1], 0], [p[0], p[1], Z * 1.0]]; });
    return M;
  }
  var MODELO = modelo();

  // ---------- as três projeções ----------
  function projPersp(V) {
    var cx = 300, base = 392, S = 232, d = 1.7;
    return function (p) {
      var u0 = cx + p[0] * S, v0 = base - p[1] * S, f = d / (d + p[2]);
      return [V[0] + (u0 - V[0]) * f, V[1] + (v0 - V[1]) * f];
    };
  }
  function projIcone() {
    var cx = 300, base = 336, S = 150, A = [300, 232], k = 0.22;
    return function (p) {
      var u0 = cx + p[0] * S, v0 = base - p[1] * S, f = 1 + k * p[2];
      return [A[0] + (u0 - A[0]) * f, A[1] + (v0 - A[1]) * f];
    };
  }
  function projRolo() {
    var cx = 232, base = 368, S = 166, ox = 0.38, oy = -0.27;
    return function (p) { return [cx + p[0] * S + p[2] * ox * S, base - p[1] * S + p[2] * oy * S]; };
  }
  var V0 = [300, 202];

  function txt(v) { return v == null ? '' : String(v); }

  APRENDIZ.peca('tres-janelas', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var reduz = !!U.reduz;
    var modos = [];
    (Array.isArray(args.modos) ? args.modos : []).forEach(function (m) {
      if (m && NOME[m.id] && !modos.some(function (x) { return x.id === m.id; })) modos.push({ id: m.id, titulo: txt(m.titulo) || NOME[m.id], texto: txt(m.texto) });
    });
    if (!modos.length) modos = ['icone', 'perspectiva', 'rolo'].map(function (k) { return { id: k, titulo: NOME[k], texto: '' }; });

    var raiz = h('div', { class: 'pc-c pc-jan' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var grade = h('div', { class: 'pc-c-g' });
    grade.appendChild(h('p', { class: 'pc-c-instr' }, 'O mesmo cômodo, três jeitos de desenhar. Troque o jeito e veja as linhas de fuga.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-jan-q' });
    var painel = h('div', { class: 'pc-c-painel' });
    grade.appendChild(quadro); grade.appendChild(painel);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pc-jan-svg', role: 'img', 'aria-label': '' });
    var gCena = s('g', { class: 'pc-jan-cena' });
    var gFuga = s('g', { class: 'pc-jan-fuga' });
    var gPonto = s('g', { class: 'pc-jan-ponto', tabindex: '0', role: 'button', 'aria-label': 'Ponto de fuga. Arraste, ou use as setas para mover.' });
    gPonto.appendChild(s('circle', { r: 24, class: 'pc-jan-ponto-alvo' }));
    gPonto.appendChild(s('circle', { r: 7, class: 'pc-jan-ponto-p' }));
    gPonto.appendChild(s('circle', { r: 13, class: 'pc-jan-ponto-a' }));
    var horizonte = s('line', { x1: 0, x2: W, class: 'pc-jan-horiz' });
    svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-jan-moldura' }));
    svg.appendChild(gCena); svg.appendChild(horizonte); svg.appendChild(gFuga); svg.appendChild(gPonto);
    quadro.appendChild(svg);

    // elementos (criados uma vez; o redesenho só troca os pontos)
    var els = { pisos: [], faces: [], linhas: [], fuga: [] };
    // camadas: paredes e janela atrás, o piso, depois a mesa e o livro na frente
    var gFundo = gCena.appendChild(s('g')), gPiso = gCena.appendChild(s('g')), gMovel = gCena.appendChild(s('g'));
    var ATRAS = { fundo: 1, lado: 1, teto: 1, janela: 1, caixilho: 1 };
    MODELO.pisos.forEach(function (f) { els.pisos.push(gPiso.appendChild(s('polygon', { class: 'pc-jan-piso' + (f.esc ? ' esc' : '') }))); });
    MODELO.faces.forEach(function (f) { els.faces.push((ATRAS[f.cls] ? gFundo : gMovel).appendChild(s('polygon', { class: 'pc-jan-' + f.cls }))); });
    MODELO.linhas.forEach(function (f) { els.linhas.push((ATRAS[f.cls] ? gFundo : gMovel).appendChild(s('polyline', { class: 'pc-jan-' + f.cls }))); });
    // as pernas da mesa vêm antes do tampo
    Array.prototype.slice.call(gMovel.querySelectorAll('.pc-jan-perna')).forEach(function (p) { gMovel.insertBefore(p, gMovel.firstChild); });
    MODELO.fuga.forEach(function () { els.fuga.push(gFuga.appendChild(s('line', { class: 'pc-jan-fl' }))); });

    var V = V0.slice(), modo = modos[0].id, linhas = true, raf = 0;
    function projDe(m) { return m === 'perspectiva' ? projPersp(V) : m === 'icone' ? projIcone() : projRolo(); }
    function mistura(fa, fb, f) { return function (p) { var a = fa(p), b = fb(p); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }; }
    function pts(lista, P) { return lista.map(function (p) { var q = P(p); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); }
    function desenha(P, m) {
      MODELO.pisos.forEach(function (f, i) { els.pisos[i].setAttribute('points', pts(f.pts, P)); });
      MODELO.faces.forEach(function (f, i) { els.faces[i].setAttribute('points', pts(f.pts, P)); });
      MODELO.linhas.forEach(function (f, i) { els.linhas[i].setAttribute('points', pts(f.pts, P)); });
      // linhas de fuga: estendidas para mostrar para onde vão
      MODELO.fuga.forEach(function (f, i) {
        var a = P(f[0]), b = P(f[1]), dx = b[0] - a[0], dy = b[1] - a[1], ext;
        if (m === 'perspectiva') { ext = [V[0], V[1]]; }
        else if (m === 'icone') { ext = [a[0] - dx * 1.6, a[1] - dy * 1.6]; b = [b[0], b[1]]; }
        else { ext = [b[0] + dx * 0.35, b[1] + dy * 0.35]; }
        var l = els.fuga[i];
        if (m === 'icone') { l.setAttribute('x1', ext[0].toFixed(1)); l.setAttribute('y1', ext[1].toFixed(1)); l.setAttribute('x2', b[0].toFixed(1)); l.setAttribute('y2', b[1].toFixed(1)); }
        else { l.setAttribute('x1', a[0].toFixed(1)); l.setAttribute('y1', a[1].toFixed(1)); l.setAttribute('x2', ext[0].toFixed(1)); l.setAttribute('y2', ext[1].toFixed(1)); }
      });
    }
    function poePonto() {
      gPonto.setAttribute('transform', 'translate(' + V[0].toFixed(1) + ' ' + V[1].toFixed(1) + ')');
      horizonte.setAttribute('y1', V[1].toFixed(1)); horizonte.setAttribute('y2', V[1].toFixed(1));
    }
    function marca(m) {
      raiz.setAttribute('data-modo', m);
      svg.setAttribute('aria-label', DESCR[m] + (m === 'perspectiva' ? ' O ponto de fuga está ' + ondeV() + '.' : ''));
      var mo = modos.filter(function (x) { return x.id === m; })[0];
      U.limpa(legenda);
      legenda.appendChild(h('p', { class: 'pc-jan-leg-t' }, mo.titulo));
      if (mo.texto) legenda.appendChild(h('p', { class: 'pc-jan-leg-x' }, mo.texto));
      reset.hidden = m !== 'perspectiva';
      dica.hidden = m !== 'perspectiva';
    }
    function ondeV() {
      var hz = V[0] < 240 ? 'à esquerda' : V[0] > 360 ? 'à direita' : 'no meio';
      var vt = V[1] < 160 ? ', alto' : V[1] > 260 ? ', baixo' : '';
      return hz + vt;
    }
    function troca(m) {
      if (m === modo) return;
      var de = modo; modo = m;
      cancelAnimationFrame(raf);
      marca(m);
      if (reduz) { desenha(projDe(m), m); poePonto(); return; }
      var fa = projDe(de), fb = projDe(m), t0 = performance.now();
      raiz.setAttribute('data-trocando', '1');
      function passo(t) {
        var f = Math.min(1, (t - t0) / 750); f = f * f * (3 - 2 * f);
        desenha(mistura(fa, fb, f), m);
        if (f < 1 && el.isConnected) raf = requestAnimationFrame(passo); else { raf = 0; raiz.removeAttribute('data-trocando'); }
      }
      raf = requestAnimationFrame(passo);
    }

    // ---------- painel ----------
    var bts = U.botoes(modos.map(function (m) { return { id: m.id, rotulo: m.titulo }; }), modo, troca, 'Jeito de desenhar');
    var bLinhas = h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': 'true', onclick: function () {
      linhas = !linhas; bLinhas.setAttribute('aria-pressed', linhas ? 'true' : 'false'); raiz.classList.toggle('pc-jan-sem-linhas', !linhas);
    } }, 'Linhas de fuga');
    var reset = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { V = V0.slice(); poePonto(); desenha(projDe(modo), modo); marca(modo); } }, 'Ponto de fuga no meio');
    var dica = h('p', { class: 'pc-c-nota' }, 'Arraste o ponto de fuga: a sala inteira se entorta. No teclado, use as setas com o ponto em foco.');
    var legenda = h('div', { class: 'pc-jan-leg', 'aria-live': 'polite' });
    painel.appendChild(bts);
    painel.appendChild(legenda);
    painel.appendChild(h('div', { class: 'pc-c-ctl' }, bLinhas, reset));
    painel.appendChild(dica);

    // ---------- arrastar o ponto de fuga ----------
    function noSvg(ev) {
      var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      var ctm = svg.getScreenCTM(); if (!ctm) return null;
      var p = pt.matrixTransform(ctm.inverse());
      return [Math.max(40, Math.min(W - 40, p.x)), Math.max(60, Math.min(H - 60, p.y))];
    }
    var pega = false;
    gPonto.addEventListener('pointerdown', function (ev) { if (modo !== 'perspectiva') return; pega = true; try { gPonto.setPointerCapture(ev.pointerId); } catch (e) {} ev.preventDefault(); });
    gPonto.addEventListener('pointermove', function (ev) {
      if (!pega) return;
      var p = noSvg(ev); if (!p) return;
      V = p; poePonto(); desenha(projDe('perspectiva'), 'perspectiva');
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { gPonto.addEventListener(t, function () { if (pega) { pega = false; marca(modo); } }); });
    gPonto.addEventListener('keydown', function (ev) {
      if (modo !== 'perspectiva') return;
      var d = ev.shiftKey ? 30 : 10, m = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[ev.key];
      if (!m) return;
      ev.preventDefault();
      V = [Math.max(40, Math.min(W - 40, V[0] + m[0])), Math.max(60, Math.min(H - 60, V[1] + m[1]))];
      poePonto(); desenha(projDe('perspectiva'), 'perspectiva'); marca(modo);
    });

    poePonto();
    desenha(projDe(modo), modo);
    marca(modo);
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });

    raiz.appendChild(U.tabela('Ver os três jeitos em texto', ['Jeito', 'O que o desenho faz', 'O texto'], modos.map(function (m) { return [m.titulo, DESCR[m.id], m.texto]; })));
    var f = fonteDe(dados, args.fonte);
    if (f) raiz.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'Esquema do Aprendiz: a mesma geometria desenhada de três jeitos. Não copia uma obra.'));
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
