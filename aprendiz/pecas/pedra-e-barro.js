// Cena "pedra-e-barro" (U18, Catedrais e Mali): duas metades na mesma régua de anos (1100 a 1400, pelos args).
// À esquerda, uma parede que a pessoa levanta, em corte de meia nave: arco redondo, depois ogiva, depois arcobotante;
// a cada etapa a parede afina, a janela cresce e uma seta mostra para onde vai o peso; o vitral enche a janela de cor.
// À direita, o Sahel: a caravana cruza, a mesquita de barro ganha as estacas, o manuscrito é copiado, a palavra passa
// do griô ao menino, o ouro. Um cursor único anda nas duas metades: "ao mesmo tempo". Os desenhos são esquema do
// Aprendiz; as etapas, os anos e os textos vêm dos args. A cena NÃO diz que um lado influenciou o outro.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "de": 1100, "ate": 1400,                                   (a régua; sem eles, os anos das etapas)
//     "esquerda": { "titulo": "…", "etapas": [                   (de 2 a 6; etapa sem ano, forma conhecida, título ou fonte não entra)
//       { "ano": 1144, "quando_txt": "…", "forma": "arco-redondo" | "ogiva" | "arcobotante" | "vitral",
//         "titulo": "…", "texto": "…", "no": "romanico-gotico", "fonte": "id de fonte da unidade" } ] },
//     "direita": { "titulo": "…", "etapas": [                    (de 2 a 6)
//       { "ano": 1324, "quando_txt": "…", "forma": "caravana" | "mesquita-barro" | "manuscrito" | "griot" | "ouro",
//         "titulo": "…", "texto": "…", "no": "mansa-musa", "fonte": "id" } ] }
//   }
// Exemplo (só de forma; anos e textos não conferidos):
//   { "de": 1100, "ate": 1400,
//     "esquerda": { "titulo": "Exemplo: a pedra", "etapas": [ { "ano": 1120, "forma": "arco-redondo", "titulo": "Exemplo", "texto": "Exemplo.", "fonte": "s1" },
//                                                            { "ano": 1144, "forma": "ogiva", "titulo": "Exemplo", "texto": "Exemplo.", "fonte": "s1" } ] },
//     "direita": { "titulo": "Exemplo: o barro", "etapas": [ { "ano": 1235, "forma": "griot", "titulo": "Exemplo", "texto": "Exemplo.", "fonte": "s6" },
//                                                          { "ano": 1324, "forma": "caravana", "titulo": "Exemplo", "texto": "Exemplo.", "fonte": "s8" } ] } }
// Com menos de 2 etapas válidas de cada lado, a peça não desenha nada (a casca a esconde).
// Celular: as metades viram duas abas, a régua comum em cima e o aviso "ao mesmo tempo, do outro lado". Computador: lado
// a lado, a régua embaixo das duas. Teclado na régua: ← →, Page Up/Down, Home, End. Movimento reduzido: sem "Tocar",
// a parede e o Sahel mudam sem animação.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;
  var FORMAS = {
    esquerda: { 'arco-redondo': 'Arco redondo', ogiva: 'Ogiva', arcobotante: 'Arcobotante', vitral: 'Vitral' },
    direita: { caravana: 'Caravana', 'mesquita-barro': 'Mesquita de barro', manuscrito: 'Manuscrito', griot: 'Griô', ouro: 'Ouro' }
  };
  var NIVEL = { 'arco-redondo': 0, ogiva: 1, arcobotante: 2 };

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  // ---------- a parede (corte de meia nave, viewBox 400 x 320, chão em 300, eixo da nave em x 70) ----------
  // três níveis de estrutura; cada um com abóbada, parede, janela (vão), telhado, nave lateral e a seta do peso
  var PAREDE = [
    { // arco redondo: parede grossa, janela pequena, o peso desce dentro da parede
      abobada: 'M70 98A80 80 0 0 1 150 178L136 178A66 66 0 0 0 70 112Z',
      parede: 'M150 150H208V300H150Z', telhado: 'M62 70L216 146L216 156L62 82Z',
      vao: [150, 214, 186, 256], lateral: 'M208 222L344 262L344 270L208 232Z',
      peso: 'M126 128Q172 150 196 186L196 288', rotPeso: [116, 150]
    },
    { // ogiva: abóbada quebrada e com nervura, parede mais fina, contraforte colado, janela maior
      abobada: 'M70 48A103.5 103.5 0 0 1 156 150L143 150A90.5 90.5 0 0 0 70 61.2Z', nervura: 'M70 54.6A97 97 0 0 1 149.5 150',
      parede: 'M156 122H188V300H156Z', telhado: 'M62 20L196 116L196 126L62 32Z',
      vao: [156, 168, 180, 252], lateral: 'M188 212L344 260L344 268L188 222Z', contraforte: 'M188 176L220 196V300H188Z',
      peso: 'M124 86Q166 114 176 150Q190 180 204 212L204 288', rotPeso: [108, 104]
    },
    { // arcobotante: parede fina, janela enorme, o peso sai pelo arco voador até o pilar de fora
      abobada: 'M70 26A98.1 98.1 0 0 1 164 124L152 124A86.1 86.1 0 0 0 70 38Z', nervura: 'M70 32.1A92 92 0 0 1 157.9 124',
      parede: 'M164 100H180V300H164Z', telhado: 'M62 0L188 94L188 104L62 12Z',
      vao: [164, 130, 176, 256], lateral: 'M180 214L344 262L344 270L180 224Z',
      pilar: 'M292 150H322V300H292Z', pinaculo: 'M292 150L307 112L322 150Z',
      voadores: ['M180 120Q236 110 292 156L292 170Q238 128 180 134Z', 'M180 172Q236 166 292 200L292 210Q238 182 180 184Z'],
      peso: 'M136 62Q166 90 178 122Q236 124 286 160Q306 176 307 210L307 288', rotPeso: [122, 76]
    }
  ];

  APRENDIZ.peca('pedra-e-barro', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, uid = 'pc-peb-' + (++serie), reduz = !!U.reduz;

    // ---------- as etapas ----------
    function etapas(lado) {
      var out = [], sec = args[lado];
      try {
        (sec && Array.isArray(sec.etapas) ? sec.etapas : []).forEach(function (x) {
          try {
            if (!x || num(x.ano) == null || !FORMAS[lado][x.forma] || !limpaT(x.titulo) || typeof x.fonte !== 'string' || !x.fonte) return;
            out.push({ ano: Math.round(x.ano), quando: limpaT(x.quando_txt, 40), forma: x.forma, titulo: limpaT(x.titulo, 120), texto: limpaT(x.texto, 600), no: U.idOk(x.no) ? x.no : null, fonte: x.fonte });
          } catch (e) {}
        });
      } catch (e) {}
      return out.sort(function (a, b) { return a.ano - b.ano; }).slice(0, 6);
    }
    var L = { esquerda: { et: etapas('esquerda') }, direita: { et: etapas('direita') } };
    if (L.esquerda.et.length < 2 || L.direita.et.length < 2) return;
    L.esquerda.titulo = limpaT(args.esquerda.titulo, 80) || 'A parede';
    L.direita.titulo = limpaT(args.direita.titulo, 80) || 'O Sahel';
    var todas = L.esquerda.et.concat(L.direita.et).map(function (e) { return e.ano; });
    var de = num(args.de), ate = num(args.ate);
    de = Math.round(de != null ? de : Math.min.apply(null, todas));
    ate = Math.round(ate != null ? ate : Math.max.apply(null, todas));
    if (!(ate > de)) ate = de + 1;
    var ano = Math.max(de, Math.min(ate, Math.min.apply(null, todas)));
    var porNo = {};
    try { (dados && dados.atlas && dados.atlas.nos || []).forEach(function (n) { porNo[n.id] = n; }); } catch (e) {}
    function etapaEm(lado, a) { var k = -1; L[lado].et.forEach(function (e, i) { if (e.ano <= a) k = i; }); return k; }
    function nAno(a) { return a < 0 ? U.ano(a) : String(a); }

    // ---------- estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-peb' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Ande na régua: a parede sobe de um lado e o Sahel muda do outro, nos mesmos anos. A régua junta os dois no tempo; não diz que um conhecia o outro.'));
    var grade = h('div', { class: 'pc-peb-g' });
    var abas = h('div', { class: 'pc-peb-abas', role: 'tablist', 'aria-label': 'As duas metades' });
    var cRegua = h('div', { class: 'pc-peb-regua' });
    var lados = h('div', { class: 'pc-peb-lados' });
    var aviso = h('div', { class: 'pc-peb-aviso', 'aria-live': 'polite' });
    grade.appendChild(abas); grade.appendChild(cRegua); grade.appendChild(lados); grade.appendChild(aviso);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    var aba = 'esquerda', largo = false;
    ['esquerda', 'direita'].forEach(function (lado) {
      var b = h('button', { type: 'button', role: 'tab', id: uid + '-t-' + lado, 'aria-controls': uid + '-p-' + lado, class: 'pc-peb-aba pc-peb-aba-' + lado },
        h('span', { class: 'pc-peb-marca', 'aria-hidden': 'true' }), L[lado].titulo);
      b.addEventListener('click', function () { aba = lado; pintaAbas(); });
      b.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); aba = aba === 'esquerda' ? 'direita' : 'esquerda'; pintaAbas(); try { L[aba].aba.focus(); } catch (e) {} } });
      L[lado].aba = b; abas.appendChild(b);
      var sec = h('section', { class: 'pc-peb-lado pc-peb-' + lado, id: uid + '-p-' + lado, role: 'tabpanel', 'aria-labelledby': uid + '-t-' + lado });
      sec.appendChild(h('p', { class: 'pc-peb-lt' }, h('span', { class: 'pc-peb-marca', 'aria-hidden': 'true' }), L[lado].titulo));
      var q = h('div', { class: 'pc-peb-q' }), t = h('div', { class: 'pc-peb-txt', 'aria-live': 'polite' });
      var lista = h('ol', { class: 'pc-peb-etapas' });
      L[lado].et.forEach(function (e, i) {
        lista.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-peb-ebt', 'aria-pressed': 'false', onclick: function () { para(); vaiAno(e.ano); U.anuncia(e.titulo); } },
          h('span', { class: 'pc-peb-ebt-a num' }, e.quando || nAno(e.ano)), h('span', { class: 'pc-peb-ebt-t' }, e.titulo))));
      });
      sec.appendChild(h('div', { class: 'pc-peb-corpo' }, q, h('div', { class: 'pc-peb-col' }, t, h('p', { class: 'pc-c-k pc-peb-ek' }, 'As etapas deste lado'), lista)));
      lados.appendChild(sec);
      L[lado].sec = sec; L[lado].q = q; L[lado].txt = t; L[lado].lista = lista;
    });
    function pintaAbas() {
      ['esquerda', 'direita'].forEach(function (lado) {
        var on = largo || aba === lado;
        L[lado].aba.setAttribute('aria-selected', aba === lado ? 'true' : 'false');
        L[lado].aba.setAttribute('tabindex', aba === lado ? '0' : '-1');
        L[lado].sec.hidden = !on;
      });
      poeAviso();
    }

    // ---------- a parede (SVG) ----------
    var E = (function () {
      var svg = s('svg', { viewBox: '0 0 400 320', class: 'pc-peb-svg pc-peb-svg-e', role: 'img', 'aria-label': '' });
      var defs = s('defs');
      defs.appendChild(s('marker', { id: uid + '-pe', viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M1 1L9 5L1 9z', class: 'pc-peb-pontae' })));
      svg.appendChild(defs);
      svg.appendChild(s('rect', { x: 0, y: 0, width: 400, height: 320, class: 'pc-peb-ar' }));
      svg.appendChild(s('rect', { x: 0, y: 300, width: 400, height: 20, class: 'pc-peb-chao' }));
      svg.appendChild(s('line', { x1: 70, x2: 70, y1: 0, y2: 300, class: 'pc-peb-eixo' }));
      svg.appendChild(s('text', { x: 14, y: 314, class: 'pc-peb-rot' }, 'dentro'));
      svg.appendChild(s('text', { x: 386, y: 314, 'text-anchor': 'end', class: 'pc-peb-rot' }, 'fora'));
      var niveis = PAREDE.map(function (P, k) {
        var g = s('g', { class: 'pc-peb-nivel' });
        g.appendChild(s('path', { d: P.lateral, class: 'pc-peb-pedra pc-peb-tel' }));
        g.appendChild(s('path', { d: 'M334 266H352V300H334Z', class: 'pc-peb-pedra' }));
        g.appendChild(s('path', { d: P.telhado, class: 'pc-peb-tel' }));
        g.appendChild(s('path', { d: P.abobada, class: 'pc-peb-pedra' }));
        if (P.nervura) g.appendChild(s('path', { d: P.nervura, class: 'pc-peb-nerv' }));
        g.appendChild(s('path', { d: P.parede, class: 'pc-peb-pedra' }));
        if (P.contraforte) g.appendChild(s('path', { d: P.contraforte, class: 'pc-peb-pedra' }));
        if (P.pilar) { g.appendChild(s('path', { d: P.pilar, class: 'pc-peb-pedra' })); g.appendChild(s('path', { d: P.pinaculo, class: 'pc-peb-pedra' })); }
        (P.voadores || []).forEach(function (d) { g.appendChild(s('path', { d: d, class: 'pc-peb-pedra' })); });
        var v = P.vao;
        g.appendChild(s('rect', { x: v[0], y: v[1], width: v[2] - v[0], height: v[3] - v[1], class: 'pc-peb-vao' }));
        g.appendChild(s('line', { x1: v[2], x2: v[2], y1: v[1], y2: v[3], class: 'pc-peb-vidro' }));
        // o vitral (cor e luz entrando)
        var vit = s('g', { class: 'pc-peb-vitral' });
        vit.appendChild(s('path', { d: 'M' + v[0] + ' ' + v[1] + 'L' + (v[0] - 120) + ' 300H' + (v[0] - 36) + 'L' + v[0] + ' ' + v[3] + 'Z', class: 'pc-peb-raio' }));
        var faixas = 4, alt = (v[3] - v[1]) / faixas;
        for (var f = 0; f < faixas; f++) vit.appendChild(s('rect', { x: v[0], y: (v[1] + f * alt).toFixed(1), width: v[2] - v[0], height: alt.toFixed(1), class: 'pc-peb-cor pc-peb-cor-' + f }));
        for (var c = 0; c < 3; c++) vit.appendChild(s('ellipse', { cx: v[0] - 92 + c * 18, cy: 300, rx: 9, ry: 3, class: 'pc-peb-mancha pc-peb-cor-' + c }));
        g.appendChild(vit);
        g.appendChild(s('path', { d: P.peso, class: 'pc-peb-peso', 'marker-end': 'url(#' + uid + '-pe)' }));
        g.appendChild(s('text', { x: P.rotPeso[0], y: P.rotPeso[1], 'text-anchor': 'end', class: 'pc-peb-rot pc-peb-rotpeso' }, 'o peso'));
        if (k === 2) g.appendChild(s('text', { x: 238, y: 106, 'text-anchor': 'middle', class: 'pc-peb-rot' }, 'arcobotante'));
        if (k === 1) g.appendChild(s('text', { x: 226, y: 190, class: 'pc-peb-rot' }, 'contraforte'));
        g.appendChild(s('text', { x: (v[0] - 6), y: (v[1] + v[3]) / 2 + 4, 'text-anchor': 'end', class: 'pc-peb-rot pc-peb-rotjan' }, 'janela'));
        svg.appendChild(g);
        return { g: g, vit: vit };
      });
      return { svg: svg, niveis: niveis };
    })();
    L.esquerda.q.appendChild(E.svg);

    // ---------- o Sahel (SVG) ----------
    function camelo(x) {
      var g = s('g', { class: 'pc-peb-camelo', transform: 'translate(' + x + ' 190)' });
      g.appendChild(s('path', { d: 'M-9 -10L-10 0M-4 -10L-4 0M5 -10L6 0M9 -10L10 0', class: 'pc-peb-perna' }));
      g.appendChild(s('ellipse', { cx: 0, cy: -15, rx: 13, ry: 6.5, class: 'pc-peb-silh' }));
      g.appendChild(s('path', { d: 'M-6 -19Q-2 -30 5 -19Z', class: 'pc-peb-silh' }));
      g.appendChild(s('path', { d: 'M10 -16Q17 -20 17 -30', class: 'pc-peb-pescoco' }));
      g.appendChild(s('ellipse', { cx: 20, cy: -31, rx: 5, ry: 2.8, class: 'pc-peb-silh' }));
      g.appendChild(s('rect', { x: -12, y: -24, width: 8, height: 7, rx: 1.5, class: 'pc-peb-fardo' }));
      return g;
    }
    var D = (function () {
      var svg = s('svg', { viewBox: '0 0 400 320', class: 'pc-peb-svg pc-peb-svg-d', role: 'img', 'aria-label': '' });
      svg.appendChild(s('rect', { x: 0, y: 0, width: 400, height: 320, class: 'pc-peb-ceu' }));
      svg.appendChild(s('circle', { cx: 56, cy: 46, r: 16, class: 'pc-peb-sol' }));
      svg.appendChild(s('rect', { x: 0, y: 188, width: 400, height: 132, class: 'pc-peb-areia' }));
      svg.appendChild(s('path', { d: 'M0 192Q60 168 130 188T260 182T400 186V198H0Z', class: 'pc-peb-duna' }));
      var it = {};
      // a caravana, no horizonte
      var gc = s('g', { class: 'pc-peb-item pc-peb-it-caravana' }), anda = s('g', { class: 'pc-peb-anda' });
      [34, 84, 134, 184].forEach(function (x) { anda.appendChild(camelo(x)); });
      gc.appendChild(anda);
      gc.appendChild(s('text', { x: 110, y: 150, 'text-anchor': 'middle', class: 'pc-peb-rot' }, 'caravana'));
      it.caravana = gc;
      // a mesquita de barro, com as estacas
      var gm = s('g', { class: 'pc-peb-item pc-peb-it-mesquita-barro' });
      gm.appendChild(s('path', { d: 'M238 246V160H252V118Q262 96 272 118V160H276V150Q280 142 284 150V160H292V150Q296 142 300 150V160H306V104Q316 78 326 104V160H332V150Q336 142 340 150V160H348V150Q352 142 356 150V160H360V118Q370 96 380 118V160H388V246Z', class: 'pc-peb-barro' }));
      gm.appendChild(s('path', { d: 'M304 246V224Q313 210 322 224V246Z', class: 'pc-peb-porta' }));
      var est = s('g', { class: 'pc-peb-estacas' }), ke = 0;
      [[256, 268, [124, 146, 170, 194, 218]], [310, 322, [110, 134, 158, 182, 206]], [364, 376, [124, 146, 170, 194, 218]]].forEach(function (t) {
        t[2].forEach(function (y) {
          [t[0], t[1]].forEach(function (x) {
            var l = s('line', { x1: x, y1: y, x2: x + (x === t[0] ? -6 : 6), y2: y + 1.5, class: 'pc-peb-estaca' });
            l.style.setProperty('animation-delay', (0.5 + ke * 0.05).toFixed(2) + 's'); ke++;
            est.appendChild(l);
          });
        });
      });
      gm.appendChild(est);
      gm.appendChild(s('text', { x: 313, y: 260, 'text-anchor': 'middle', class: 'pc-peb-rot' }, 'mesquita de barro'));
      it['mesquita-barro'] = gm;
      // o ouro (pepitas e uma balança)
      var go = s('g', { class: 'pc-peb-item pc-peb-it-ouro' });
      go.appendChild(s('path', { d: 'M376 300V268M360 270H392M360 270L355 284H365ZM392 270L387 284H397Z', class: 'pc-peb-balanca' }));
      [[336, 296, 4.2], [345, 293, 5], [354, 297, 4], [341, 288, 3.4], [350, 285, 3.6]].forEach(function (p) { go.appendChild(s('circle', { cx: p[0], cy: p[1], r: p[2], class: 'pc-peb-ouro' })); });
      [[343, 283], [356, 290]].forEach(function (p, k) { var b = s('path', { d: 'M' + p[0] + ' ' + (p[1] - 4) + 'L' + (p[0] + 1) + ' ' + (p[1] - 1) + 'L' + (p[0] + 4) + ' ' + p[1] + 'L' + (p[0] + 1) + ' ' + (p[1] + 1) + 'L' + p[0] + ' ' + (p[1] + 4) + 'L' + (p[0] - 1) + ' ' + (p[1] + 1) + 'L' + (p[0] - 4) + ' ' + p[1] + 'L' + (p[0] - 1) + ' ' + (p[1] - 1) + 'Z', class: 'pc-peb-brilho' }); b.style.setProperty('animation-delay', (k * 0.7) + 's'); go.appendChild(b); });
      go.appendChild(s('text', { x: 366, y: 316, 'text-anchor': 'middle', class: 'pc-peb-rot' }, 'ouro'));
      it.ouro = go;
      // o manuscrito, num suporte, sendo copiado
      var gs = s('g', { class: 'pc-peb-item pc-peb-it-manuscrito' });
      gs.appendChild(s('path', { d: 'M40 304L96 262M96 304L40 262', class: 'pc-peb-suporte' }));
      gs.appendChild(s('path', { d: 'M34 262L68 254V228L34 236Z', class: 'pc-peb-pagina' }));
      gs.appendChild(s('path', { d: 'M68 254L102 262V236L68 228Z', class: 'pc-peb-pagina' }));
      for (var i = 0; i < 4; i++) {
        var a = s('path', { d: 'M64 ' + (236 + i * 5.5) + 'L38 ' + (243 + i * 5.5), class: 'pc-peb-linha' }), b2 = s('path', { d: 'M98 ' + (243 + i * 5.5) + 'L72 ' + (236 + i * 5.5), class: 'pc-peb-linha' });
        a.style.setProperty('animation-delay', (0.3 + i * 0.25) + 's'); b2.style.setProperty('animation-delay', (1.3 + i * 0.25) + 's');
        gs.appendChild(a); gs.appendChild(b2);
      }
      gs.appendChild(s('path', { d: 'M114 214L98 244', class: 'pc-peb-pena' }));
      gs.appendChild(s('text', { x: 68, y: 316, 'text-anchor': 'middle', class: 'pc-peb-rot' }, 'manuscrito'));
      it.manuscrito = gs;
      // o griô e o menino (só silhuetas)
      var gg = s('g', { class: 'pc-peb-item pc-peb-it-griot' });
      gg.appendChild(s('circle', { cx: 174, cy: 236, r: 9, class: 'pc-peb-silh' }));
      gg.appendChild(s('path', { d: 'M162 250Q174 242 186 250L190 278L204 284V296H156Z', class: 'pc-peb-silh' }));
      gg.appendChild(s('path', { d: 'M196 266L214 222M199 267L216 224', class: 'pc-peb-corda' }));
      gg.appendChild(s('circle', { cx: 199, cy: 274, r: 10, class: 'pc-peb-cabaca' }));
      gg.appendChild(s('circle', { cx: 240, cy: 254, r: 7, class: 'pc-peb-silh' }));
      gg.appendChild(s('path', { d: 'M232 264Q240 259 248 264L251 292H228Z', class: 'pc-peb-silh' }));
      ['M212 240Q217 246 212 252', 'M218 236Q225 246 218 256', 'M224 232Q233 246 224 260'].forEach(function (d, k) {
        var p = s('path', { d: d, class: 'pc-peb-fala' }); p.style.setProperty('animation-delay', (k * 0.35) + 's'); gg.appendChild(p);
      });
      gg.appendChild(s('text', { x: 200, y: 316, 'text-anchor': 'middle', class: 'pc-peb-rot' }, 'o griô e o menino'));
      it.griot = gg;
      ['caravana', 'mesquita-barro', 'ouro', 'manuscrito', 'griot'].forEach(function (k) { svg.appendChild(it[k]); });
      return { svg: svg, it: it };
    })();
    L.direita.q.appendChild(D.svg);

    // ---------- pintar um ano nas duas metades ----------
    function pinta() {
      try {
        // esquerda: o nível da estrutura é o da forma mais alta já alcançada; o vitral vale por cima
        var ke = etapaEm('esquerda', ano), nivel = -1, vit = false, primeiro = -1;
        L.esquerda.et.forEach(function (e, i) {
          if (NIVEL[e.forma] != null && primeiro < 0) primeiro = NIVEL[e.forma];
          if (i <= ke) { if (NIVEL[e.forma] != null) nivel = Math.max(nivel, NIVEL[e.forma]); if (e.forma === 'vitral') vit = true; }
        });
        if (primeiro < 0) primeiro = 1;
        var antes = nivel < 0 && !vit;
        if (nivel < 0) nivel = primeiro;
        E.niveis.forEach(function (n, k) {
          n.g.classList.toggle('on', k === nivel && !antes);
          n.g.classList.toggle('antes', k === nivel && antes);
          n.vit.classList.toggle('on', k === nivel && vit);
        });
        E.svg.setAttribute('aria-label', 'Corte de meia nave, ' + (antes ? 'ainda em esboço: nenhuma etapa deste lado até ' + nAno(ano) : ['parede grossa com arco redondo e janela pequena; o peso desce dentro da parede', 'abóbada em ogiva com nervura, parede mais fina, contraforte; o peso desce pelo contraforte', 'parede fina com janela alta; o peso sai pelo arcobotante até o pilar de fora'][nivel] + (vit ? '; a janela tem vitral e a luz entra colorida' : '')) + '. Esquema do Aprendiz.');
        // direita: aparece o que já chegou; o da vez fica em destaque
        var kd = etapaEm('direita', ano), vistos = {}, agora = kd >= 0 ? L.direita.et[kd].forma : null;
        L.direita.et.forEach(function (e, i) { if (i <= kd) vistos[e.forma] = 1; });
        Object.keys(D.it).forEach(function (k) {
          D.it[k].classList.toggle('previsto', L.direita.et.some(function (e) { return e.forma === k; }));
          D.it[k].classList.toggle('chegou', !!vistos[k]);
          D.it[k].classList.toggle('agora', k === agora);
        });
        var nomes = Object.keys(vistos).map(function (k) { return FORMAS.direita[k].toLowerCase(); });
        D.svg.setAttribute('aria-label', 'O Sahel em ' + nAno(ano) + ': ' + (nomes.length ? nomes.join(', ') : 'só a areia, nenhuma etapa deste lado ainda') + '. Esquema do Aprendiz.');
        ['esquerda', 'direita'].forEach(function (lado) { poeTexto(lado, lado === 'esquerda' ? ke : kd); });
        poeAviso();
      } catch (e) { if (window.console) console.warn('pedra-e-barro:', e && e.message); }
    }
    function poeTexto(lado, k) {
      var t = L[lado].txt, et = L[lado].et;
      if (t.getAttribute('data-k') === String(k)) return;
      t.setAttribute('data-k', String(k));
      U.limpa(t);
      if (k < 0) {
        t.appendChild(h('p', { class: 'pc-c-k' }, 'Antes de ' + (et[0].quando || nAno(et[0].ano))));
        t.appendChild(h('p', { class: 'pc-peb-x fraco' }, 'Nenhuma etapa deste lado ainda. Ande na régua.'));
      } else {
        var e = et[k], f = fonteDe(dados, e.fonte);
        t.appendChild(h('p', { class: 'pc-c-k' }, (e.quando || nAno(e.ano)) + ' · ' + FORMAS[lado][e.forma] + ' · etapa ' + (k + 1) + ' de ' + et.length));
        t.appendChild(h('p', { class: 'pc-peb-tt' }, e.titulo));
        if (e.texto) t.appendChild(h('p', { class: 'pc-peb-x' }, e.texto));
        if (f) t.appendChild(U.fonte(f.titulo || 'fonte', f.url));
        if (e.no && porNo[e.no]) t.appendChild(h('button', { type: 'button', class: 'pc-c-bt pc-peb-atlas', onclick: function () { try { A.focar({ no: e.no }, 'unidade'); A.ir({ modo: 'atlas' }); } catch (x) {} } }, 'Ver no atlas: ' + (porNo[e.no].curto || porNo[e.no].titulo)));
      }
      Array.prototype.forEach.call(L[lado].lista.children, function (li, i) { li.firstChild.setAttribute('aria-pressed', i === k ? 'true' : 'false'); li.classList.toggle('pc-peb-passou', i <= k); });
    }
    function poeAviso() {
      U.limpa(aviso);
      aviso.hidden = largo;
      if (largo) return;
      var outro = aba === 'esquerda' ? 'direita' : 'esquerda', k = etapaEm(outro, ano);
      var linha = h('p', { class: 'pc-peb-av' }, h('span', { class: 'pc-c-k' }, 'Ao mesmo tempo, do outro lado'),
        h('span', { class: 'pc-peb-av-t' }, k >= 0 ? (L[outro].et[k].quando || nAno(L[outro].et[k].ano)) + ': ' + L[outro].et[k].titulo : 'nenhuma etapa até ' + nAno(ano) + '.'));
      aviso.appendChild(linha);
      aviso.appendChild(h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { aba = outro; pintaAbas(); try { L[outro].aba.focus({ preventScroll: true }); } catch (e) {} } }, 'Ver: ' + L[outro].titulo));
    }

    // ---------- a régua comum ----------
    var regua = h('div', { class: 'pc-peb-rq', role: 'slider', tabindex: '0', 'aria-label': 'Ano nas duas metades', 'aria-valuemin': String(de), 'aria-valuemax': String(ate) });
    var btToca = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { if (raf) para(); else toca(); } }, 'Tocar');
    var btAnt = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { pula(-1); } }, h('span', { 'aria-hidden': 'true' }, '‹ '), 'Etapa anterior');
    var btProx = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { pula(1); } }, 'Próxima etapa', h('span', { 'aria-hidden': 'true' }, ' ›'));
    if (reduz) btToca.hidden = true;
    cRegua.appendChild(regua);
    cRegua.appendChild(h('p', { class: 'pc-peb-leg' }, h('span', { class: 'pc-peb-leg-e' }, h('span', { class: 'pc-peb-marca', 'aria-hidden': 'true' }), 'em cima: ' + L.esquerda.titulo), h('span', { class: 'pc-peb-leg-d' }, h('span', { class: 'pc-peb-marca', 'aria-hidden': 'true' }), 'embaixo: ' + L.direita.titulo)));
    cRegua.appendChild(h('div', { class: 'pc-c-ctl pc-peb-ctl' }, btToca, btAnt, btProx));
    var RG = null, raf = 0;
    function desenhaRegua() {
      U.limpa(regua); RG = null;
      var w = Math.round(regua.getBoundingClientRect().width);
      if (!(w > 60)) return;
      var H = 104, m = 18, eixo = 52;
      var X = function (a) { return m + (a - de) / (ate - de) * (w - 2 * m); };
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, class: 'pc-peb-rsvg', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('line', { x1: m, x2: w - m, y1: eixo, y2: eixo, class: 'pc-peb-reixo' }));
      var passo = (ate - de) > 400 || w < 520 ? 100 : 50;
      // onde caem as etapas: o ano do eixo que cairia em cima de uma delas fica de fora (as etapas dizem o próprio ano)
      var xsEt = [];
      ['esquerda', 'direita'].forEach(function (lado) { (L[lado].et || []).forEach(function (e) { xsEt.push(X(Math.max(de, Math.min(ate, e.ano)))); }); });
      for (var a = Math.ceil(de / passo) * passo; a <= ate; a += passo) {
        // o ano das marcas fica em cima do próprio eixo (as etapas ficam acima e abaixo dele)
        var xa = X(a), meia = String(nAno(a)).length * 3.4 + 4;
        if (xsEt.some(function (x) { return Math.abs(x - xa) < meia + 6; })) continue;
        svg.appendChild(s('text', { x: xa.toFixed(1), y: eixo + 3.5, 'text-anchor': 'middle', class: 'pc-peb-rano num pc-c-halo' }, nAno(a)));
      }
      // as etapas: as da esquerda em cima (triângulo), as da direita embaixo (círculo); rótulo em duas fileiras
      var marcas = [];
      ['esquerda', 'direita'].forEach(function (lado) {
        var cima = lado === 'esquerda', fim = [-99, -99];
        L[lado].et.forEach(function (e) {
          var x = X(Math.max(de, Math.min(ate, e.ano))), g = s('g', { class: 'pc-peb-rm pc-peb-rm-' + lado });
          if (cima) g.appendChild(s('path', { d: 'M' + x.toFixed(1) + ' ' + (eixo - 13) + 'l6 9h-12z', class: 'pc-peb-rmf' }));
          else g.appendChild(s('circle', { cx: x.toFixed(1), cy: eixo + 9, r: 4.5, class: 'pc-peb-rmf' }));
          var rot = e.quando && e.quando.length <= 7 ? e.quando : String(e.ano), tw = rot.length * 6.6 + 6;
          var lin = x - tw / 2 > fim[0] ? 0 : x - tw / 2 > fim[1] ? 1 : -1;
          if (lin >= 0) { fim[lin] = x + tw / 2; g.appendChild(s('text', { x: Math.max(tw / 2, Math.min(w - tw / 2, x)).toFixed(1), y: cima ? (lin === 0 ? 30 : 16) : (lin === 0 ? 80 : 94), 'text-anchor': 'middle', class: 'pc-peb-rrot num' }, rot)); }
          svg.appendChild(g);
          marcas.push({ g: g, e: e });
        });
      });
      var cur = s('g', { class: 'pc-peb-cur' });
      cur.appendChild(s('line', { x1: 0, x2: 0, y1: 4, y2: H - 4, class: 'pc-peb-curl' }));
      cur.appendChild(s('circle', { cx: 0, cy: eixo, r: 8, class: 'pc-peb-curb' }));
      svg.appendChild(cur);
      regua.appendChild(svg);
      RG = { X: X, w: w, m: m, cur: cur, marcas: marcas };
      pintaRegua();
    }
    function pintaRegua() {
      regua.setAttribute('aria-valuenow', String(ano));
      var ke = etapaEm('esquerda', ano), kd = etapaEm('direita', ano);
      regua.setAttribute('aria-valuetext', nAno(ano) + '. ' + L.esquerda.titulo + ': ' + (ke >= 0 ? L.esquerda.et[ke].titulo : 'nada ainda') + '. ' + L.direita.titulo + ': ' + (kd >= 0 ? L.direita.et[kd].titulo : 'nada ainda') + '.');
      anoEl.textContent = nAno(ano);
      if (!RG) return;
      RG.cur.setAttribute('transform', 'translate(' + RG.X(ano).toFixed(1) + ' 0)');
      RG.marcas.forEach(function (m) { m.g.setAttribute('data-estado', m.e.ano <= ano ? 'passou' : ''); });
    }
    var anoEl = h('span', { class: 'pc-peb-ano num' });
    cRegua.insertBefore(h('p', { class: 'pc-peb-anop' }, h('span', { class: 'pc-c-k' }, 'Ao mesmo tempo'), anoEl), regua);
    function anoDoX(x) {
      if (!RG) return ano;
      var b = regua.getBoundingClientRect(), t = (x - b.left - RG.m) / (RG.w - 2 * RG.m);
      return Math.round(de + Math.max(0, Math.min(1, t)) * (ate - de));
    }
    var arrasta = false;
    regua.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0) return;
      para(); arrasta = true;
      try { regua.setPointerCapture(ev.pointerId); } catch (e) {}
      // perto de uma etapa: encaixa nela
      var a = anoDoX(ev.clientX);
      if (RG) { var b = regua.getBoundingClientRect(), x = ev.clientX - b.left; RG.marcas.forEach(function (m) { if (Math.abs(RG.X(m.e.ano) - x) < 10) a = m.e.ano; }); }
      vaiAno(a);
    });
    regua.addEventListener('pointermove', function (ev) { if (arrasta) vaiAno(anoDoX(ev.clientX)); });
    regua.addEventListener('pointerup', function () { arrasta = false; });
    regua.addEventListener('pointercancel', function () { arrasta = false; });
    regua.addEventListener('keydown', function (ev) {
      var k = ev.key, a = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') a = ano + 1;
      else if (k === 'ArrowLeft' || k === 'ArrowDown') a = ano - 1;
      else if (k === 'PageUp') a = ano + 10;
      else if (k === 'PageDown') a = ano - 10;
      else if (k === 'Home') a = de;
      else if (k === 'End') a = ate;
      if (a == null) return;
      ev.preventDefault(); para(); vaiAno(a);
    });
    function vaiAno(a) { ano = Math.max(de, Math.min(ate, Math.round(a))); pinta(); pintaRegua(); }
    function pula(d) {
      para();
      var anos = todas.slice().sort(function (a, b) { return a - b; }).filter(function (a, i, l) { return l.indexOf(a) === i; });
      var alvo = null;
      if (d > 0) { for (var i = 0; i < anos.length; i++) if (anos[i] > ano) { alvo = anos[i]; break; } }
      else { for (var j = anos.length - 1; j >= 0; j--) if (anos[j] < ano) { alvo = anos[j]; break; } }
      if (alvo == null) return;
      vaiAno(alvo);
      var ke = etapaEm('esquerda', ano), kd = etapaEm('direita', ano), qual = [];
      if (ke >= 0 && L.esquerda.et[ke].ano === ano) qual.push(L.esquerda.et[ke].titulo);
      if (kd >= 0 && L.direita.et[kd].ano === ano) qual.push(L.direita.et[kd].titulo);
      U.anuncia(nAno(ano) + ': ' + qual.join('; '));
    }
    function toca() {
      if (reduz) return;
      if (ano >= ate) vaiAno(de);
      var a0 = ano, t0 = performance.now(), vel = (ate - de) / 14000;
      btToca.textContent = 'Pausar';
      raf = requestAnimationFrame(function passo(t) {
        var a = a0 + (t - t0) * vel;
        vaiAno(a);
        if (a < ate && el.isConnected) raf = requestAnimationFrame(passo); else para();
      });
    }
    function para() { if (raf) cancelAnimationFrame(raf); raf = 0; btToca.textContent = 'Tocar'; }

    // ---------- larguras ----------
    U.aoMedir(raiz, function (w) {
      var antes = largo;
      largo = w >= 860;
      raiz.classList.toggle('pc-largo', largo);
      raiz.classList.toggle('pc-peb-folga', w >= 1100);
      if (antes !== largo || !RG) pintaAbas();
    });
    U.aoMedir(regua, function () { desenhaRegua(); });
    pintaAbas();
    pinta();
    pintaRegua();

    // gêmeo em texto e nota
    raiz.appendChild(U.tabela('Ver as etapas dos dois lados em texto', ['Ano', 'Lado', 'Etapa', 'O texto'],
      L.esquerda.et.map(function (e) { return { a: e.ano, l: [e.quando || nAno(e.ano), L.esquerda.titulo, e.titulo, e.texto] }; })
        .concat(L.direita.et.map(function (e) { return { a: e.ano, l: [e.quando || nAno(e.ano), L.direita.titulo, e.titulo, e.texto] }; }))
        .sort(function (a, b) { return a.a - b.a; }).map(function (x) { return x.l; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A parede em corte e o Sahel são esquemas do Aprendiz, não reconstruções. A régua põe os dois lados nos mesmos anos; não diz que um lado conhecia o outro.'));
  });
})();
