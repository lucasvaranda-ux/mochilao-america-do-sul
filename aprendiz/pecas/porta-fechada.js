// Cena "porta-fechada" (U11, O segredo): uma casa em corte com três soleiras em fila: a rua (o que qualquer um via),
// o pátio (o que a tradição diz de si em público) e a sala (o que só o iniciado recebe). A pessoa escolhe a tradição
// numa fileira de abas e anda para dentro; cada porta abre com o texto e a fonte. A última porta NÃO abre: mostra o
// "guardado" e, se houver, o "motivo" na voz da tradição. "E do lado de dentro?" vira a casa e mostra "de_dentro".
// A casa é DESENHO DO APRENDIZ: uma casa qualquer, só portas, nenhum símbolo de tradição nenhuma.
// A peça não inventa nada: todo texto chega pelos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "tradicoes": [                                   (1 a 6; tradição sem "guardado.texto" fica de fora)
//       { "id": "eleusis", "nome": "Mistérios de Elêusis", "no": "eleusis" (opcional), "quando_txt": "…" (opcional),
//         "soleiras": [                                (0 a 2; uma "rua" e uma "patio", nessa ordem na casa)
//           { "onde": "rua" | "patio", "rotulo": "O que todos viam", "texto": "…", "fonte": "id" } ],
//         "guardado": { "texto": "…", "fonte": "id" },          (obrigatório)
//         "motivo": { "texto": "por que se guarda", "fonte": "id" },   (opcional; "na voz de dentro" só com fonte de dentro ou primária)
//         "de_dentro": { "texto": "…", "fonte": "id" } }        (opcional: liga o botão "E do lado de dentro?")
//     ],
//     "id": "porta"                                    (opcional: guarda em "<unidade>.<id>" a que portas a pessoa chegou)
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "tradicoes": [ { "id": "eleusis", "nome": "Elêusis", "no": "eleusis",
//       "soleiras": [ { "onde": "rua", "rotulo": "A procissão", "texto": "…", "fonte": "s1" } ],
//       "guardado": { "texto": "…", "fonte": "s3" } } ], "id": "porta" }
// Sem nenhuma tradição com "guardado", a peça some. Movimento reduzido: nasce diante da porta fechada, sem animação.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var W = 960, H = 470, CHAO = 400;
  // portais (a porta 1 entre a rua e o pátio; a porta 2 entre o pátio e a sala)
  var P1 = 300, P2 = 628, PL = 74, PA = 150;
  // onde a pessoa fica em cada parada
  var POS = { rua: 162, patio: 470, sala: 552 };
  var NOMES = { rua: 'A rua', patio: 'O pátio', sala: 'A sala' };
  var KICK = { rua: 'O que qualquer um via', patio: 'O que a tradição diz de si', sala: 'O que só o iniciado recebe' };

  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function bloco(b) { return b && typeof b === 'object' && b.texto ? { texto: txt(b.texto), fonte: b.fonte } : null; }
  function limpaTrad(t, i) {
    if (!t || typeof t !== 'object' || !t.nome) return null;
    var guardado = bloco(t.guardado);
    if (!guardado) return null;
    var rua = null, patio = null;
    lista(t.soleiras).forEach(function (s) {
      try {
        if (!s || !(s.texto || s.rotulo)) return;
        var o = { onde: s.onde, rotulo: txt(s.rotulo), texto: txt(s.texto), fonte: s.fonte };
        if (s.onde === 'rua' && !rua) rua = o;
        else if (s.onde === 'patio' && !patio) patio = o;
      } catch (e) {}
    });
    var paradas = [];
    if (rua) paradas.push(rua);
    if (patio) paradas.push(patio);
    paradas.push({ onde: 'sala', guardado: guardado, motivo: bloco(t.motivo) });
    return { id: txt(t.id) || ('t' + i), nome: txt(t.nome), no: t.no, quando: txt(t.quando_txt), paradas: paradas, dentro: bloco(t.de_dentro) };
  }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('porta-fechada', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ, uid = 'pc-porta-' + (++serie);
    var trads = [];
    lista(args.tradicoes).slice(0, 6).forEach(function (t, i) { try { var x = limpaTrad(t, i); if (x) trads.push(x); } catch (e) {} });
    if (!trads.length) return;
    var reduz = !!U.reduz;
    var G = A.guarda, un = dados && dados.unidade;
    var chave = U.idOk(args.id) && un && U.idOk(un.id) ? un.id + '.' + args.id : null;
    var vistas = {};
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) trads.forEach(function (t) { if (salvo.indexOf(t.nome) >= 0) vistas[t.id] = 1; });
    } catch (e) {}
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try {
        var nomes = trads.filter(function (t) { return vistas[t.id]; }).map(function (t) { return t.nome; });
        if (nomes.length) G.resposta(chave, 'Cheguei à porta de: ' + nomes.join('; ') + '.');
      } catch (e) {}
    }

    // estado
    var ti = 0, passo = 0, invertido = false, largo = null;
    function T() { return trads[ti]; }
    function ultimo() { return T().paradas.length - 1; }

    var raiz = h('div', { class: 'pc-c pc-porta' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, trads.length > 1
      ? 'Escolha uma tradição e ande para dentro, porta por porta. A última não abre.'
      : 'Ande para dentro, porta por porta. A última não abre.'));
    var abas = h('div', { class: 'pc-porta-abas', role: 'group', 'aria-label': 'Tradições' });
    var corpo = h('div', { class: 'pc-porta-corpo' });
    raiz.appendChild(h('div', { class: 'pc-porta-g' }, abas, corpo));
    el.appendChild(raiz);

    // ---------- abas ----------
    var btAbas = trads.map(function (t, i) {
      var b = h('button', { type: 'button', class: 'pc-porta-aba', 'aria-pressed': i === ti ? 'true' : 'false', onclick: function () { escolhe(i); } },
        h('span', { class: 'pc-porta-aba-n' }, t.nome),
        t.quando ? h('span', { class: 'pc-porta-aba-q' }, t.quando) : null,
        h('span', { class: 'pc-porta-aba-v', 'aria-hidden': 'true' }));
      abas.appendChild(b);
      return b;
    });
    function marcaAbas() {
      btAbas.forEach(function (b, i) {
        b.setAttribute('aria-pressed', i === ti ? 'true' : 'false');
        var v = !!vistas[trads[i].id];
        b.classList.toggle('pc-porta-vista', v);
        b.setAttribute('aria-label', trads[i].nome + (v ? ', você já chegou à porta' : ''));
      });
    }

    // ---------- textos de cada parada ----------
    function linhaFonte(idF) {
      var f = fonteDe(dados, idF);
      return f ? U.fonte(f.titulo || 'fonte', f.url) : null;
    }
    // o rótulo diz de onde vem a voz, pelo tipo da fonte: só a fonte de dentro (ou o texto antigo da própria tradição) fala "de dentro"
    function vozDe(idF) {
      var f = fonteDe(dados, idF), tp = f && f.tipo;
      return tp === 'de-dentro' || tp === 'primaria' ? 'Por que se guarda, na voz de dentro' : 'Por que se guarda, segundo quem estudou de fora';
    }
    function conteudo(p, k, n) {
      var c = [];
      c.push(h('p', { class: 'pc-c-k' }, 'Soleira ' + (k + 1) + ' de ' + n + ' · ' + NOMES[p.onde]));
      if (p.onde === 'sala') {
        c.push(h('p', { class: 'pc-porta-rot' }, 'Porta fechada'));
        c.push(h('p', { class: 'pc-porta-tx' }, p.guardado.texto));
        c.push(linhaFonte(p.guardado.fonte));
        c.push(h('p', { class: 'pc-porta-para' }, 'O Aprendiz para na soleira.'));
        if (p.motivo) {
          c.push(h('div', { class: 'pc-porta-motivo' },
            h('p', { class: 'pc-c-k' }, vozDe(p.motivo.fonte)),
            h('p', { class: 'pc-porta-tx' }, p.motivo.texto), linhaFonte(p.motivo.fonte)));
        }
      } else {
        if (!p.rotulo) c.push(h('p', { class: 'pc-porta-sub' }, KICK[p.onde]));   // com rótulo próprio (ex.: "O que um historiador escreveu"), a frase fixa contradiria
        if (p.rotulo) c.push(h('p', { class: 'pc-porta-rot' }, p.rotulo));
        if (p.texto) c.push(h('p', { class: 'pc-porta-tx' }, p.texto));
        c.push(linhaFonte(p.fonte));
      }
      return c;
    }
    function textoDentro() {
      var d = T().dentro;
      return [h('p', { class: 'pc-c-k' }, 'De dentro, olhando para fora'), h('p', { class: 'pc-porta-tx' }, d.texto), linhaFonte(d.fonte)];
    }

    // ---------- a casa em corte (computador) ----------
    var casa = null;
    function desenhaCasa() {
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pc-porta-svg', role: 'img', focusable: 'false' });
      var defs = s('defs');
      defs.appendChild(s('pattern', { id: uid + '-lad', width: 36, height: 18, patternUnits: 'userSpaceOnUse' },
        s('path', { d: 'M0 0.5H36M0 9.5H36M18 0V9M0 9V18M36 9V18', class: 'pc-porta-junta' })));
      defs.appendChild(s('pattern', { id: uid + '-chao', width: 40, height: 40, patternUnits: 'userSpaceOnUse', patternTransform: 'skewX(-30)' },
        s('path', { d: 'M0 0.5H40M0.5 0V40', class: 'pc-porta-junta' })));
      var gl = s('linearGradient', { id: uid + '-luz', x1: 0, y1: 0, x2: 0, y2: 1 });
      gl.appendChild(s('stop', { offset: '0', class: 'pc-porta-st', 'stop-opacity': '0' }));
      gl.appendChild(s('stop', { offset: '1', class: 'pc-porta-st', 'stop-opacity': '0.85' }));
      defs.appendChild(gl);
      svg.appendChild(defs);

      var g = s('g', { class: 'pc-porta-cena' });
      // céu e chão
      g.appendChild(s('rect', { x: 0, y: 0, width: W, height: CHAO, class: 'pc-porta-ceu' }));
      g.appendChild(s('path', { d: 'M40 92h90M70 104h110M760 50h80', class: 'pc-porta-nuvem' }));
      g.appendChild(s('rect', { x: 0, y: CHAO, width: W, height: H - CHAO, class: 'pc-porta-terra' }));
      for (var k = 0; k < 6; k++) g.appendChild(s('path', { d: 'M' + (14 + k * 42) + ' ' + (CHAO + 14 + (k % 2) * 10) + 'h24', class: 'pc-porta-pedra' }));
      g.appendChild(s('rect', { x: P1 + 52, y: CHAO, width: P2 - P1 - 112, height: 22, fill: 'url(#' + uid + '-chao)', class: 'pc-porta-ladrilho' }));
      g.appendChild(s('line', { x1: 0, x2: W, y1: CHAO, y2: CHAO, class: 'pc-porta-linha' }));
      // a rua: um poste
      g.appendChild(s('path', { d: 'M58 ' + CHAO + 'V236M58 236q0 -14 16 -14h12', class: 'pc-porta-poste' }));
      g.appendChild(s('path', { d: 'M80 222h18l-3 16h-12z', class: 'pc-porta-lampiao' }));
      // o pátio: o muro do fundo (baixo, sem teto: o céu entra), um vaso e um banco
      g.appendChild(s('rect', { x: P1 + 50, y: 282, width: P2 - P1 - 110, height: CHAO - 282, fill: 'url(#' + uid + '-lad)', class: 'pc-porta-fundo' }));
      g.appendChild(s('rect', { x: P1 + 50, y: 282, width: P2 - P1 - 110, height: CHAO - 282, class: 'pc-porta-fundo-l' }));
      g.appendChild(s('rect', { x: P1 + 46, y: 274, width: P2 - P1 - 102, height: 10, rx: 2, class: 'pc-porta-capa' }));
      g.appendChild(s('path', { d: 'M' + (P1 + 104) + ' ' + CHAO + 'l-7 -32h40l-7 32z', class: 'pc-porta-vaso' }));
      g.appendChild(s('path', { d: 'M' + (P1 + 117) + ' ' + (CHAO - 32) + 'c-16 -28 -6 -54 4 -66M' + (P1 + 120) + ' ' + (CHAO - 32) + 'c10 -24 24 -34 32 -38M' + (P1 + 119) + ' ' + (CHAO - 32) + 'c-2 -20 -18 -32 -30 -34', class: 'pc-porta-planta' }));
      g.appendChild(s('path', { d: 'M' + (P1 + 168) + ' ' + (CHAO - 30) + 'h64M' + (P1 + 174) + ' ' + (CHAO - 30) + 'v30M' + (P1 + 226) + ' ' + (CHAO - 30) + 'v30', class: 'pc-porta-banco' }));
      // a sala: um corpo fechado, com telhado; janela de venezianas fechadas. Nada de dentro é desenhado.
      var X0 = P2 - 58, X1 = W - 26, TOPO = 196;
      g.appendChild(s('rect', { x: X0, y: TOPO, width: X1 - X0, height: CHAO - TOPO, class: 'pc-porta-sala' }));
      g.appendChild(s('rect', { x: X0, y: TOPO, width: X1 - X0, height: CHAO - TOPO, class: 'pc-porta-sala-l' }));
      g.appendChild(s('path', { d: 'M' + (X0 - 22) + ' ' + (TOPO + 4) + 'L' + ((X0 + X1) / 2) + ' 86L' + (X1 + 22) + ' ' + (TOPO + 4) + 'Z', class: 'pc-porta-telhado' }));
      for (var tl = 1; tl < 5; tl++) {
        var yy = 86 + (TOPO + 4 - 86) * tl / 5, meia = ((X1 - X0) / 2 + 22) * tl / 5;
        g.appendChild(s('line', { x1: (X0 + X1) / 2 - meia, x2: (X0 + X1) / 2 + meia, y1: yy, y2: yy, class: 'pc-porta-telha' }));
      }
      g.appendChild(s('rect', { x: X0 - 6, y: TOPO - 2, width: X1 - X0 + 12, height: 10, class: 'pc-porta-capa' }));
      var jx = X1 - 120, jy = 236;
      g.appendChild(s('rect', { x: jx, y: jy, width: 64, height: 78, class: 'pc-porta-janela' }));
      for (var v = 1; v < 7; v++) g.appendChild(s('line', { x1: jx + 4, x2: jx + 60, y1: jy + v * 11, y2: jy + v * 11, class: 'pc-porta-veneziana' }));
      g.appendChild(s('line', { x1: jx + 32, x2: jx + 32, y1: jy, y2: jy + 78, class: 'pc-porta-veneziana' }));
      // o muro com o portão, entre a rua e o pátio
      g.appendChild(s('rect', { x: P1 - 52, y: 214, width: 104, height: CHAO - 214, fill: 'url(#' + uid + '-lad)', class: 'pc-porta-muro' }));
      g.appendChild(s('rect', { x: P1 - 52, y: 214, width: 104, height: CHAO - 214, class: 'pc-porta-muro-l' }));
      g.appendChild(s('rect', { x: P1 - 58, y: 204, width: 116, height: 12, rx: 2, class: 'pc-porta-capa' }));

      // os dois portais: batente, folha (que abre) e a luz do outro lado
      var portais = [P1, P2].map(function (px, j) {
        var x0 = px - PL / 2, y0 = CHAO - PA;
        var pg = s('g', { class: 'pc-porta-portal' + (j === 1 ? ' pc-porta-ultima' : '') });
        pg.appendChild(s('path', { d: 'M' + (x0 - 6) + ' ' + CHAO + 'V' + (y0 + 26) + 'Q' + px + ' ' + (y0 - 22) + ' ' + (x0 + PL + 6) + ' ' + (y0 + 26) + 'V' + CHAO + 'Z', class: 'pc-porta-batente' }));
        var vao = 'M' + x0 + ' ' + CHAO + 'V' + (y0 + 28) + 'Q' + px + ' ' + (y0 - 10) + ' ' + (x0 + PL) + ' ' + (y0 + 28) + 'V' + CHAO + 'Z';
        pg.appendChild(s('path', { d: vao, class: 'pc-porta-vao' }));
        pg.appendChild(s('clipPath', { id: uid + '-vao' + j }, s('path', { d: vao })));
        var folha = s('g', { class: 'pc-porta-folha', 'clip-path': 'url(#' + uid + '-vao' + j + ')' });
        var fl = s('g', { class: 'pc-porta-folha-g' });
        fl.style.setProperty('transform-origin', x0 + 'px ' + CHAO + 'px');
        fl.appendChild(s('rect', { x: x0, y: y0 - 12, width: PL, height: PA + 12, class: 'pc-porta-madeira' }));
        fl.appendChild(s('path', { d: 'M' + (x0 + 12) + ' ' + (y0 + 30) + 'h' + (PL - 24) + 'v' + 46 + 'h-' + (PL - 24) + 'zM' + (x0 + 12) + ' ' + (y0 + 90) + 'h' + (PL - 24) + 'v' + 46 + 'h-' + (PL - 24) + 'z', class: 'pc-porta-almofada' }));
        fl.appendChild(s('circle', { cx: x0 + PL - 12, cy: y0 + 86, r: 3.4, class: 'pc-porta-puxador' }));
        folha.appendChild(fl);
        pg.appendChild(folha);
        if (j === 1) {
          // só um fio de luz por baixo da porta: a sala não é desenhada
          pg.appendChild(s('rect', { x: x0 + 4, y: CHAO - 4, width: PL - 8, height: 4, class: 'pc-porta-fresta' }));
          pg.appendChild(s('rect', { x: x0 - 10, y: CHAO - 40, width: PL + 20, height: 40, fill: 'url(#' + uid + '-luz)', class: 'pc-porta-brilho' }));
        }
        g.appendChild(pg);
        return { g: pg, folha: fl };
      });

      // quem anda (silhueta simples)
      var gente = s('g', { class: 'pc-porta-gente' });
      var corpo2 = s('g', { class: 'pc-porta-gente-c' });
      corpo2.appendChild(s('circle', { cx: 0, cy: -104, r: 11 }));
      corpo2.appendChild(s('path', { d: 'M-10 -90L10 -90C14 -70 14 -54 12 -44L8 -44L10 0L3 0L0 -40L-3 0L-10 0L-8 -44L-12 -44C-14 -54 -14 -70 -10 -90Z' }));
      gente.appendChild(corpo2);
      g.appendChild(gente);
      svg.appendChild(g);

      // rótulos (fora do grupo que vira, para não espelhar as letras)
      var rot = s('g', { class: 'pc-porta-rotulos' });
      svg.appendChild(rot);
      casa = { svg: svg, cena: g, portais: portais, gente: gente, rot: rot };
      return svg;
    }
    function rotulos() {
      if (!casa) return;
      U.limpa(casa.rot);
      var t = T(), presentes = {};
      t.paradas.forEach(function (p) { presentes[p.onde] = p; });
      [['rua', 140], ['patio', (P1 + P2) / 2 - 4], ['sala', (P2 + W) / 2 - 12]].forEach(function (z) {
        var x = invertido ? W - z[1] : z[1];
        var ativo = !!presentes[z[0]];
        casa.rot.appendChild(s('text', { x: x, y: CHAO + 50, 'text-anchor': 'middle', class: 'pc-porta-zona' + (ativo ? '' : ' pc-porta-zona-x') }, NOMES[z[0]]));
      });
    }
    function poeCasa() {
      if (!casa) return;
      var t = T(), p = t.paradas[passo], n = t.paradas.length;
      // portas: a 1 abre quando a pessoa passa da rua (ou se a tradição começa no pátio); a 2 nunca abre
      var abre1 = invertido || p.onde !== 'rua';
      casa.portais[0].g.classList.toggle('pc-porta-aberta', abre1);
      casa.portais[1].g.classList.toggle('pc-porta-chegou', p.onde === 'sala' && !invertido);
      var x = invertido ? P2 + 92 : POS[p.onde];
      casa.gente.style.setProperty('transform', 'translate(' + x + 'px, ' + CHAO + 'px)');
      casa.cena.classList.toggle('pc-porta-virada', invertido);
      casa.cena.style.setProperty('transform-origin', (W / 2) + 'px 0px');
      rotulos();
      casa.svg.setAttribute('aria-label', invertido
        ? 'A mesma casa vista do lado de dentro: da sala, olhando para a porta e, além dela, o pátio e a rua.'
        : 'Uma casa em corte: a rua, o pátio sem teto e a sala com telhado. Você está ' + (p.onde === 'rua' ? 'na rua, diante da primeira porta, fechada.' : p.onde === 'patio' ? 'no pátio; a primeira porta ficou aberta atrás de você.' : 'diante da porta da sala, que está fechada; só passa um fio de luz por baixo dela.') + ' Parada ' + (passo + 1) + ' de ' + n + '.');
    }

    // ---------- portas pequenas (cartões do celular) ----------
    function portinha(onde, aberta) {
      var svg = s('svg', { viewBox: '0 0 120 64', class: 'pc-porta-mini', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('rect', { x: 0, y: 56, width: 120, height: 8, class: 'pc-porta-terra' }));
      svg.appendChild(s('path', { d: 'M38 56V20Q60 2 82 20V56Z', class: 'pc-porta-batente' }));
      svg.appendChild(s('path', { d: 'M42 56V22Q60 7 78 22V56Z', class: onde === 'sala' ? 'pc-porta-vao' : 'pc-porta-vao pc-porta-vao-claro' }));
      if (!aberta) {
        svg.appendChild(s('path', { d: 'M42 56V22Q60 7 78 22V56Z', class: 'pc-porta-madeira' }));
        svg.appendChild(s('circle', { cx: 72, cy: 38, r: 2, class: 'pc-porta-puxador' }));
      } else {
        svg.appendChild(s('path', { d: 'M42 56V22L50 18V60Z', class: 'pc-porta-madeira' }));
      }
      if (onde === 'sala') svg.appendChild(s('rect', { x: 45, y: 54, width: 30, height: 2, class: 'pc-porta-fresta' }));
      return svg;
    }

    // ---------- montar ----------
    var painel = null, cartoes = [], btDentro = null, navs = null;
    function botoesPasso() {
      var t = T(), n = t.paradas.length;
      var ant = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { vai(passo - 1); } }, '‹ Voltar');
      var prox = h('button', { type: 'button', class: 'pc-c-bt pc-porta-pri', onclick: function () { vai(passo + 1); } }, 'Passar a soleira ›');
      if (passo <= 0) ant.disabled = true;
      if (passo >= n - 1) { prox.disabled = true; prox.textContent = 'A porta não abre'; }
      var caixa = h('div', { class: 'pc-c-ctl pc-porta-nav' }, ant, prox);
      if (t.dentro && passo >= n - 1) {
        btDentro = h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': invertido ? 'true' : 'false', onclick: function () { invertido = !invertido; desenha(); U.anuncia(invertido ? 'De dentro, olhando para fora.' : 'De volta à soleira.'); } },
          invertido ? 'Voltar para a soleira' : 'E do lado de dentro, olhando para fora?');
        caixa.appendChild(btDentro);
      }
      return caixa;
    }
    function poeAtlas() {
      var t = T();
      if (!painel || !A.focar || !U.idOk(t.no)) return;
      painel.appendChild(h('button', { type: 'button', class: 'pc-porta-atlas', onclick: function () { try { A.focar({ no: t.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } catch (e) {} } }, 'Ver ' + t.nome + ' no atlas'));
    }
    function desenha() {
      try {
        var t = T(), n = t.paradas.length;
        U.limpa(corpo); casa = null; cartoes = [];
        if (largo) {
          var quadro = h('div', { class: 'pc-c-quadro pc-porta-q' }, desenhaCasa());
          painel = h('div', { class: 'pc-porta-painel', 'aria-live': 'polite' });
          var p = t.paradas[passo];
          (invertido ? textoDentro() : conteudo(p, passo, n)).forEach(function (x) { if (x) painel.appendChild(x); });
          painel.appendChild(botoesPasso());
          poeAtlas();
          corpo.appendChild(h('div', { class: 'pc-porta-lado' }, quadro, painel));
          poeCasa();
          // tocar numa zona da casa anda até lá (só até onde há parada)
          casa.svg.addEventListener('click', function (ev) {
            if (invertido) return;
            try {
              var r = casa.svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W;
              var onde = x < P1 ? 'rua' : x < P2 ? 'patio' : 'sala', k = -1;
              t.paradas.forEach(function (pp, i) { if (pp.onde === onde) k = i; });
              if (k < 0 && onde === 'patio') t.paradas.forEach(function (pp, i) { if (pp.onde === 'sala') k = i; });
              if (k >= 0) vai(k);
            } catch (e) {}
          });
        } else {
          var pilha = h('ol', { class: 'pc-porta-pilha' });
          t.paradas.forEach(function (pp, k) {
            try {
              var aberto = k <= passo;
              var li = h('li', { class: 'pc-porta-cartao' + (aberto ? ' pc-porta-aberto' : '') + (pp.onde === 'sala' ? ' pc-porta-c-sala' : '') + (reduz || !aberto || k !== passo ? '' : ' pc-c-sobe') });
              li.appendChild(h('div', { class: 'pc-porta-cab' }, portinha(pp.onde, pp.onde !== 'sala' && k < passo),
                h('div', null, h('p', { class: 'pc-porta-nome' }, NOMES[pp.onde]), pp.onde !== 'sala' && pp.rotulo && !aberto ? h('p', { class: 'pc-porta-sub' }, pp.rotulo) : null)));
              if (aberto) conteudo(pp, k, n).forEach(function (x) { if (x) li.appendChild(x); });
              if (k === passo && k < n - 1) li.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt pc-porta-pri', onclick: function () { vai(passo + 1, true); } }, 'Passar a soleira ›')));
              if (k === n - 1 && aberto && t.dentro) {
                li.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', 'aria-expanded': invertido ? 'true' : 'false', onclick: function () { invertido = !invertido; desenha(); } }, invertido ? 'Fechar o lado de dentro' : 'E do lado de dentro, olhando para fora?')));
                if (invertido) {
                  var dd = h('div', { class: 'pc-porta-dentro' + (reduz ? '' : ' pc-c-sobe') });
                  var mini = portinha('sala', false); mini.classList.add('pc-porta-mini-virada');
                  dd.appendChild(mini);
                  textoDentro().forEach(function (x) { if (x) dd.appendChild(x); });
                  li.appendChild(dd);
                }
              }
              pilha.appendChild(li);
              cartoes.push(li);
            } catch (e) {}
          });
          corpo.appendChild(pilha);
          if (passo > 0 && !reduz) corpo.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { invertido = false; vai(0); } }, 'Voltar para a rua')));
        }
        marcaAbas();
      } catch (e) { if (window.console) console.warn('porta-fechada:', e); }
    }
    function vai(k, rolar) {
      var n = T().paradas.length;
      k = Math.max(0, Math.min(n - 1, k));
      if (k !== passo) invertido = false;
      passo = k;
      if (passo === n - 1 && !vistas[T().id]) { vistas[T().id] = 1; grava(); }
      if (largo && casa) {
        // só troca o que mudou: a casa anima sozinha
        U.limpa(painel);
        conteudo(T().paradas[passo], passo, n).forEach(function (x) { if (x) painel.appendChild(x); });
        painel.appendChild(botoesPasso());
        poeAtlas();
        poeCasa();
        marcaAbas();
      } else {
        desenha();
        if (rolar && cartoes[passo] && cartoes[passo].scrollIntoView && !reduz) try { cartoes[passo].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      }
      U.anuncia(NOMES[T().paradas[passo].onde] + (T().paradas[passo].onde === 'sala' ? ': a porta não abre.' : '.'));
    }
    function escolhe(i) {
      ti = i; invertido = false;
      passo = reduz ? ultimo() : 0;
      if (reduz && !vistas[T().id]) { vistas[T().id] = 1; grava(); }
      desenha();
    }

    passo = reduz ? ultimo() : 0;
    U.aoMedir(raiz, function (w) {
      var l = w >= 560;
      raiz.classList.toggle('pc-largo', l);
      raiz.classList.toggle('pc-porta-lado2', w >= 820);
      raiz.classList.toggle('pc-porta-tres', w >= 1000);
      if (l !== largo) { largo = l; desenha(); }
    });
    if (largo === null) { largo = false; desenha(); }

    // gêmeo em texto
    var linhas = [];
    trads.forEach(function (t) {
      t.paradas.forEach(function (p) {
        if (p.onde === 'sala') {
          linhas.push([t.nome, 'A sala (porta fechada)', p.guardado.texto + (p.motivo ? ' Por que se guarda: ' + p.motivo.texto : '')]);
        } else linhas.push([t.nome, NOMES[p.onde] + (p.rotulo ? ': ' + p.rotulo : ''), p.texto]);
      });
      if (t.dentro) linhas.push([t.nome, 'De dentro, olhando para fora', t.dentro.texto]);
    });
    raiz.appendChild(U.tabela('Ver em texto, porta por porta', ['Tradição', 'Soleira', 'O que se sabe'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'Desenho do Aprendiz: uma casa qualquer, só portas, sem símbolo de tradição nenhuma. Descreve-se a porta, não a sala.'));
  });
})();
