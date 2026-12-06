// Peça genérica "arvore": uma família (de línguas, de escolas, de mestres) que cresce da raiz para os ramos.
// No computador, a árvore deita da esquerda para a direita; no celular (ou se não couber), vira uma lista em degraus.
// Tocar num nome acende o caminho até a raiz; nome ligado a um nó do atlas ganha "Ver no atlas".
// A peça só desenha o que chega pelos args; não inventa parentesco.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "raiz": {                                    (obrigatório)
//       "nome": "indo-europeu",
//       "nota": "uma frase (opcional)",
//       "no": "indo-europeu",                      (opcional: id de nó do atlas)
//       "filhos": [ { "nome": "itálico", "filhos": [ { "nome": "latim", "no": "latim-romances", "filhos": [ … ] } ] } ]
//     },                                           (até 6 níveis e 80 nomes)
//     "destaque": ["latim", "português"],          (opcional: nomes que já começam acesos, como um caminho)
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo:
//   { "raiz": { "nome": "protoindo-europeu", "filhos": [ { "nome": "itálico", "filhos": [ { "nome": "latim", "no": "latim-romances" } ] },
//     { "nome": "indo-iraniano", "filhos": [ { "nome": "sânscrito", "no": "sanscrito-panini" } ] } ] }, "fonte": "s4" }
// Sem raiz com nome, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }

  APRENDIZ.peca('arvore', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ;
    if (!args.raiz || !args.raiz.nome) return;
    var porNo = {};
    try { (dados && dados.atlas && dados.atlas.nos || []).forEach(function (n) { porNo[n.id] = n; }); } catch (e) {}
    // copia limpa da árvore, com limites
    var conta = 0, todos = [];
    function copia(x, pai, prof) {
      if (!x || !x.nome || conta >= 80 || prof > 5) return null;
      conta++;
      var n = { nome: txt(x.nome), nota: txt(x.nota), no: U.idOk(x.no) && porNo[x.no] ? x.no : null, pai: pai, prof: prof, filhos: [], i: todos.length };
      todos.push(n);
      (Array.isArray(x.filhos) ? x.filhos : []).forEach(function (f) { var c = copia(f, n, prof + 1); if (c) n.filhos.push(c); });
      return n;
    }
    var raizA = copia(args.raiz, null, 0);
    if (!raizA) return;
    var reduz = !!U.reduz;
    var dest = Array.isArray(args.destaque) ? args.destaque.map(function (t) { return U.norm(t); }) : [];

    var raiz = h('div', { class: 'pc-c pc-arv' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Toque num nome: acende o caminho até a raiz.'));
    var quadro = h('div', { class: 'pc-c-quadro pc-arv-q' });
    var det = h('div', { class: 'pc-arv-det', 'aria-live': 'polite' });
    raiz.appendChild(quadro);
    raiz.appendChild(det);
    el.appendChild(raiz);

    // medir o texto com a fonte de verdade
    var ctx = null;
    try { ctx = document.createElement('canvas').getContext('2d'); } catch (e) {}
    function larg(t, tam, peso) {
      if (!ctx) return t.length * tam * 0.56;
      ctx.font = (peso || 600) + ' ' + tam + 'px ' + getComputedStyle(raiz).fontFamily;
      return ctx.measureText(t).width;
    }

    var escolhido = null, entrou = false, els = [];
    function caminho(n) { var c = []; while (n) { c.push(n); n = n.pai; } return c; }

    function desenha(w) {
      U.limpa(quadro);
      els = [];
      if (!(w > 40)) return;
      var FS = 13.5, PAD = 12, ALT = 30;
      todos.forEach(function (n) { n.w = Math.ceil(larg(n.nome, FS, 600)) + PAD * 2 + (n.no ? 14 : 0); });
      var maxProf = 0; todos.forEach(function (n) { if (n.prof > maxProf) maxProf = n.prof; });
      var colW = []; for (var d = 0; d <= maxProf; d++) colW.push(0);
      todos.forEach(function (n) { if (n.w > colW[n.prof]) colW[n.prof] = n.w; });
      var gap = 46, totalW = colW.reduce(function (a, b) { return a + b; }, 0) + gap * maxProf + 24;
      var deitada = w >= 640 && totalW <= w;
      var svg, altura;
      if (deitada) {
        // árvore deitada: x pela profundidade, y pela ordem das folhas
        var folha = 0, LIN = 40;
        (function pos(n) {
          if (!n.filhos.length) { n.y = 20 + folha * LIN + ALT / 2; folha++; }
          else { n.filhos.forEach(pos); n.y = (n.filhos[0].y + n.filhos[n.filhos.length - 1].y) / 2; }
        })(raizA);
        var sobra = (w - totalW) / Math.max(1, maxProf);
        var x0 = [12]; for (var k = 1; k <= maxProf; k++) x0.push(x0[k - 1] + colW[k - 1] + gap + Math.min(80, sobra));
        todos.forEach(function (n) { n.x = x0[n.prof]; });
        altura = 20 + folha * LIN + 10;
      } else {
        // lista em degraus: uma linha por nome, recuo pela profundidade
        var LINH = 42, IND = Math.min(26, Math.max(16, (w - 160) / Math.max(1, maxProf) / 2)), lin = 0;
        (function pos(n) { n.x = 8 + n.prof * IND; n.y = 14 + lin * LINH + ALT / 2; lin++; n.filhos.forEach(pos); })(raizA);
        todos.forEach(function (n) { n.w = Math.min(n.w, w - n.x - 8); });
        altura = 14 + lin * LINH + 4;
      }
      svg = s('svg', { viewBox: '0 0 ' + w + ' ' + altura, width: w, height: altura, class: 'pc-arv-svg', role: 'img',
        'aria-label': 'Árvore: ' + raizA.nome + ', com ' + (todos.length - 1) + ' ramos. A lista completa está em "Ver em lista".' });
      var gl = s('g', { class: 'pc-arv-ligas' }), gn = s('g', { class: 'pc-arv-nomes' });
      svg.appendChild(gl); svg.appendChild(gn);
      todos.forEach(function (n) {
        if (n.pai) {
          var p = n.pai, d;
          if (deitada) {
            var xa = p.x + p.w, xb = n.x, m = (xa + xb) / 2;
            d = 'M' + xa + ' ' + p.y + 'C' + m + ' ' + p.y + ' ' + m + ' ' + n.y + ' ' + xb + ' ' + n.y;
          } else {
            var xv = p.x + 10;
            d = 'M' + xv + ' ' + (p.y + ALT / 2) + 'V' + (n.y - 6) + 'Q' + xv + ' ' + n.y + ' ' + (xv + 6) + ' ' + n.y + 'H' + n.x;
          }
          var l = s('path', { d: d, class: 'pc-arv-liga', pathLength: 1 });
          if (!reduz && !entrou) { l.style.setProperty('--pc-atraso', (n.prof * 160) + 'ms'); l.classList.add('pc-arv-cresce'); }
          gl.appendChild(l);
          n.liga = l;
        }
        var g = s('g', { class: 'pc-arv-no', transform: 'translate(' + n.x + ' ' + (n.y - ALT / 2) + ')', tabindex: '0', role: 'button', 'aria-label': n.nome + (n.pai ? ', ramo de ' + n.pai.nome : ', a raiz') });
        g.appendChild(s('rect', { x: 0, y: 0, width: n.w, height: ALT, rx: ALT / 2, class: 'pc-arv-pilula' }));
        if (n.no) g.appendChild(s('circle', { cx: n.w - 13, cy: ALT / 2, r: 3.5, class: 'pc-arv-ponto' }));
        g.appendChild(s('text', { x: PAD, y: ALT / 2 + 4.6, class: 'pc-arv-t' }, n.nome));
        if (!reduz && !entrou) { g.style.setProperty('--pc-atraso', (n.prof * 160 + 80) + 'ms'); g.classList.add('pc-arv-surge'); }
        g.addEventListener('click', function () { escolhe(n); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); escolhe(n); } });
        gn.appendChild(g);
        n.g = g;
      });
      quadro.appendChild(svg);
      entrou = true;
      pinta();
    }
    function pinta() {
      var cam = escolhido ? caminho(escolhido) : [];
      var marcados = cam.length ? cam : todos.filter(function (n) { return dest.indexOf(U.norm(n.nome)) >= 0; });
      // um destaque pelos args acende também os pais
      if (!cam.length && marcados.length) { var mais = []; marcados.forEach(function (n) { caminho(n).forEach(function (c) { if (mais.indexOf(c) < 0) mais.push(c); }); }); marcados = mais; }
      todos.forEach(function (n) {
        var aceso = marcados.indexOf(n) >= 0;
        if (n.g) { n.g.setAttribute('data-estado', aceso ? 'aceso' : marcados.length ? 'apagado' : ''); n.g.setAttribute('aria-pressed', n === escolhido ? 'true' : 'false'); }
        if (n.liga) n.liga.setAttribute('data-estado', aceso && n.pai && marcados.indexOf(n.pai) >= 0 ? 'aceso' : marcados.length ? 'apagado' : '');
      });
    }
    function escolhe(n) {
      escolhido = escolhido === n ? null : n;
      pinta();
      U.limpa(det);
      if (!escolhido) return;
      var cam = caminho(n).reverse().map(function (c) { return c.nome; }).join(' → ');
      det.appendChild(h('p', { class: 'pc-arv-det-t' }, n.nome));
      det.appendChild(h('p', { class: 'pc-arv-det-c' }, cam));
      if (n.nota) det.appendChild(h('p', { class: 'pc-arv-det-n' }, n.nota));
      if (n.no) {
        var no = porNo[n.no];
        det.appendChild(h('p', { class: 'pc-arv-det-n' }, U.glifo(no.dominio), ' ', txt(no.titulo), no.quando_txt ? ' · ' + txt(no.quando_txt) : ''));
        det.appendChild(h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { try { A.focar({ no: n.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } catch (e) {} } }, 'Ver no atlas'));
      }
    }

    U.aoMedir(quadro, function (w) { desenha(w - 2); });
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (raiz.isConnected) desenha(Math.round(quadro.getBoundingClientRect().width) - 2); }); } catch (e) {}

    // gêmeo em texto: a árvore como lista
    function ul(n) {
      var li = h('li', null, n.nome + (n.nota ? ': ' + n.nota : ''));
      if (n.filhos.length) { var sub = h('ul'); n.filhos.forEach(function (f) { sub.appendChild(ul(f)); }); li.appendChild(sub); }
      return li;
    }
    raiz.appendChild(h('details', { class: 'pc-tabela pc-arv-lista' }, h('summary', null, 'Ver em lista'), h('ul', null, ul(raizA))));
    var f = fonteDe(dados, args.fonte);
    if (f) raiz.appendChild(U.fonte(f.titulo || 'fonte', f.url));
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
