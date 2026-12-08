// Cena "quase-comum" (U34, Com Boyer): a pessoa monta um conceito. Escolhe um tipo (pessoa, bicho, planta, objeto) e liga
// ou desliga as regras que valem para esse tipo ("tem corpo", "morre", "sabe só o que viu", "fica onde está"). Com nenhuma
// regra quebrada, com uma e com várias, a cena diz o que a teoria prevê (os textos de "faixas": comum e esquecido, quase
// comum e lembrado, confuso e esquecido). Exemplos prontos, com fonte, carregam o tipo e as regras quebradas de uma vez.
// A cena não mede fé nenhuma: diz "a teoria prevê", e os exemplos são só os que a fonte usa. A figura de cada tipo e
// as faíscas (uma por regra quebrada) são desenho do Aprendiz.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "tipos": [                                                    (1 a 6; o primeiro abre escolhido)
//       { "id": "pessoa", "nome": "Uma pessoa", "regras": [ { "id": "corpo", "texto": "tem corpo" } ] (1 a 6) } ],
//     "exemplos": [                                                 (opcional, até 6)
//       { "id": "espirito", "nome": "Um espírito", "tipo": "id de tipo", "quebra": ["ids de regra desse tipo"],
//         "texto": "o que a fonte diz dele", "no": "id de nó (opcional)", "fonte": "id" } ],
//     "faixas": { "zero": "texto", "uma": "texto", "muitas": "texto",
//                 "duas": "texto (opcional: com ele, duas regras têm faixa própria e 'muitas' vale a partir de três)" },
//     "fonte": "id"
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "tipos": [ { "id": "pessoa", "nome": "Uma pessoa", "regras": [ { "id": "corpo", "texto": "tem corpo" }, { "id": "morre", "texto": "morre" } ] } ],
//     "exemplos": [ { "id": "e1", "nome": "Exemplo", "tipo": "pessoa", "quebra": ["corpo"], "texto": "Exemplo.", "fonte": "s1" } ],
//     "faixas": { "zero": "Exemplo: comum.", "uma": "Exemplo: quase comum.", "muitas": "Exemplo: confuso." }, "fonte": "s1" }
// A figura reconhece pelo id os tipos pessoa, bicho, planta e objeto; outro id ganha um círculo. Exemplo sem fonte, com
// tipo que não existe ou com regra que não é do tipo não entra. Sem tipos, sem as três faixas ou sem fonte, a peça some.
// Movimento reduzido: nada anima; tudo é botão.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  // a figura de cada tipo (desenho do Aprendiz, só traço)
  function figuraDe(id, U) {
    var n = U.norm(id);
    if (/pessoa|gente|human|homem|mulher/.test(n)) return 'pessoa';
    if (/bicho|animal|fera|leao/.test(n)) return 'bicho';
    if (/planta|arvore|flor|erva/.test(n)) return 'planta';
    if (/objeto|coisa|pedra|estatua|artefato|imagem/.test(n)) return 'objeto';
    return 'outro';
  }
  var FIG = {
    pessoa: ['M49 30a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z', 'M60 44V80', 'M60 54L40 70', 'M60 54L80 70', 'M60 80L46 104', 'M60 80L74 104'],
    bicho: ['M30 62Q34 48 60 48Q84 48 88 58Q90 72 62 74Q34 76 30 62Z', 'M86 54Q92 40 100 42Q106 46 102 54Q98 60 90 60', 'M40 72L38 98', 'M52 74L52 98', 'M72 74L72 98', 'M82 70L86 96', 'M30 60Q20 56 18 70'],
    planta: ['M60 102V48', 'M60 76Q40 72 36 56Q54 54 60 72', 'M60 64Q78 58 84 42Q66 42 60 60', 'M60 50Q56 36 60 26Q64 36 60 50', 'M44 102H76L72 116H48Z'],
    objeto: ['M34 66L60 52L86 66V96L60 110L34 96Z', 'M34 66L60 80L86 66', 'M60 80V110'],
    outro: ['M30 60a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z']
  };
  var FAISCAS = [[22, 24], [98, 26], [16, 88], [104, 86], [60, 8], [36, 112], [86, 112]];

  APRENDIZ.peca('quase-comum', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ;
    var fx = args.faixas && typeof args.faixas === 'object' ? args.faixas : {};
    var faixas = { zero: txt(fx.zero), uma: txt(fx.uma), duas: txt(fx.duas), muitas: txt(fx.muitas) };
    if (!faixas.zero || !faixas.uma || !faixas.muitas || !args.fonte) return;
    var tipos = lista(args.tipos).filter(function (t) { return t && U.idOk(t.id) && txt(t.nome); }).slice(0, 6).map(function (t) {
      return { id: t.id, nome: txt(t.nome), fig: figuraDe(t.id, U),
        regras: lista(t.regras).filter(function (r) { return r && U.idOk(r.id) && txt(r.texto); }).slice(0, 6).map(function (r) { return { id: r.id, texto: txt(r.texto) }; }) };
    }).filter(function (t) { return t.regras.length; });
    if (!tipos.length) return;
    function tipoPor(id) { for (var i = 0; i < tipos.length; i++) if (tipos[i].id === id) return tipos[i]; return null; }
    var exemplos = lista(args.exemplos).filter(function (e) {
      var t = e && tipoPor(e.tipo);
      return t && txt(e.nome) && txt(e.texto) && e.fonte && lista(e.quebra).every(function (q) { return t.regras.some(function (r) { return r.id === q; }); });
    }).slice(0, 6).map(function (e, i) {
      return { id: U.idOk(e.id) ? e.id : 'e' + i, nome: txt(e.nome), tipo: e.tipo, quebra: lista(e.quebra).filter(function (q, j, l) { return l.indexOf(q) === j; }), texto: txt(e.texto), no: U.idOk(e.no) ? e.no : null, fonte: e.fonte };
    });
    var reduz = !!U.reduz;
    var dois = !!faixas.duas;

    // estado: o tipo, as regras quebradas, o exemplo carregado
    var tipo = tipos[0], quebradas = {}, exemplo = null;

    var raiz = h('div', { class: 'pc-c pc-qc' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Monte uma ideia: escolha o que ela é e quebre as regras que quiser. A cena diz o que a teoria prevê: se a ideia gruda na memória ou se é esquecida.'));
    var g = h('div', { class: 'pc-qc-g' });
    var colMonta = h('div', { class: 'pc-qc-monta' });
    var colVe = h('div', { class: 'pc-qc-ve' });
    g.appendChild(colMonta); g.appendChild(colVe);
    raiz.appendChild(g);
    var secEx = h('div', { class: 'pc-qc-ex' });
    raiz.appendChild(secEx);
    el.appendChild(raiz);

    function nQ() { return tipo.regras.filter(function (r) { return quebradas[r.id]; }).length; }
    function faixaDe(n) {
      if (n === 0) return { id: 'zero', texto: faixas.zero };
      if (n === 1) return { id: 'uma', texto: faixas.uma };
      if (n === 2 && dois) return { id: 'duas', texto: faixas.duas };
      return { id: 'muitas', texto: faixas.muitas };
    }
    var ZONAS = dois ? [['zero', 'nenhuma regra quebrada'], ['uma', 'uma'], ['duas', 'duas'], ['muitas', 'três ou mais']] : [['zero', 'nenhuma regra quebrada'], ['uma', 'uma'], ['muitas', 'duas ou mais']];

    // ---------- montar ----------
    function desenhaMonta() {
      U.limpa(colMonta);
      if (tipos.length > 1) {
        colMonta.appendChild(h('p', { class: 'pc-c-k' }, '1. O que é'));
        colMonta.appendChild(U.botoes(tipos.map(function (t) { return { id: t.id, rotulo: t.nome }; }), tipo.id, function (id) {
          var t = tipoPor(id); if (!t || t === tipo) return;
          tipo = t; quebradas = {}; exemplo = null;
          desenhaTudo(); U.anuncia(t.nome + '. Nenhuma regra quebrada.');
        }, 'O que é'));
      } else colMonta.appendChild(h('p', { class: 'pc-c-k' }, tipo.nome));
      colMonta.appendChild(h('p', { class: 'pc-c-k pc-qc-k2' }, (tipos.length > 1 ? '2. ' : '') + 'As regras de ' + tipo.nome.toLowerCase()));
      var ul = h('ul', { class: 'pc-qc-regras' });
      tipo.regras.forEach(function (r) {
        var q = !!quebradas[r.id];
        ul.appendChild(h('li', null, h('button', {
          type: 'button', class: 'pc-qc-regra', 'aria-pressed': q ? 'true' : 'false', 'data-regra': r.id,
          'aria-label': r.texto + ': ' + (q ? 'quebrada' : 'vale') + '. Tocar para ' + (q ? 'voltar a valer' : 'quebrar') + '.',
          onclick: function () {
            quebradas[r.id] = !quebradas[r.id]; exemplo = null;
            desenhaTudo(r.id);
            var f = faixaDe(nQ());
            U.anuncia(r.texto + (quebradas[r.id] ? ': quebrada. ' : ': vale. ') + 'A teoria prevê: ' + f.texto);
          }
        }, h('span', { class: 'pc-qc-caixa', 'aria-hidden': 'true' }, q ? '×' : ''), h('span', { class: 'pc-qc-regra-t' }, r.texto), h('span', { class: 'pc-qc-pilula' }, q ? 'quebrada' : 'vale'))));
      });
      colMonta.appendChild(ul);
      if (nQ()) colMonta.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { quebradas = {}; exemplo = null; desenhaTudo(); U.anuncia('Todas as regras valem de novo.'); } }, 'Todas valem de novo')));
    }

    // ---------- ver: a figura, as faíscas e o que a teoria prevê ----------
    function figura(n) {
      var svg = s('svg', { viewBox: '0 0 120 120', class: 'pc-qc-fig', role: 'img', 'aria-label': tipo.nome + ', com ' + n + (n === 1 ? ' regra quebrada' : ' regras quebradas') });
      svg.appendChild(s('rect', { x: 2, y: 2, width: 116, height: 116, rx: 18, class: 'pc-qc-fundo' }));
      var gF = s('g', { class: 'pc-qc-traco' + (n ? ' pc-qc-mexe' : '') });
      FIG[tipo.fig].forEach(function (d) { gF.appendChild(s('path', { d: d })); });
      svg.appendChild(gF);
      for (var i = 0; i < Math.min(n, FAISCAS.length); i++) {
        var p = FAISCAS[i];
        svg.appendChild(s('path', { class: 'pc-qc-faisca' + (reduz ? '' : ' pc-c-surge'), d: 'M' + p[0] + ' ' + (p[1] - 8) + 'L' + (p[0] + 2.4) + ' ' + (p[1] - 2.4) + 'L' + (p[0] + 8) + ' ' + p[1] + 'L' + (p[0] + 2.4) + ' ' + (p[1] + 2.4) + 'L' + p[0] + ' ' + (p[1] + 8) + 'L' + (p[0] - 2.4) + ' ' + (p[1] + 2.4) + 'L' + (p[0] - 8) + ' ' + p[1] + 'L' + (p[0] - 2.4) + ' ' + (p[1] - 2.4) + 'Z' }));
      }
      return svg;
    }
    function desenhaVe() {
      U.limpa(colVe);
      var n = nQ(), f = faixaDe(n);
      var qs = tipo.regras.filter(function (r) { return quebradas[r.id]; }).map(function (r) { return r.texto; });
      colVe.appendChild(h('div', { class: 'pc-qc-quadro' }, figura(n),
        h('div', { class: 'pc-qc-legenda' },
          h('p', { class: 'pc-qc-nome' }, exemplo ? exemplo.nome : tipo.nome),
          h('p', { class: 'pc-qc-quebras' }, n ? (n === 1 ? 'Uma regra quebrada: ' : n + ' regras quebradas: ') + qs.join(', ') + '.' : 'Nenhuma regra quebrada.'))));
      // a régua das faixas
      var regua = h('ol', { class: 'pc-qc-regua', 'aria-label': 'Faixas da teoria' });
      ZONAS.forEach(function (z) {
        var aqui = z[0] === f.id;
        regua.appendChild(h('li', { class: 'pc-qc-zona' + (aqui ? ' pc-qc-aqui' : ''), 'aria-current': aqui ? 'true' : null }, h('span', { class: 'pc-qc-zona-t' }, z[1]), aqui ? h('span', { class: 'pc-qc-seta', 'aria-hidden': 'true' }, '▲') : null));
      });
      colVe.appendChild(regua);
      colVe.appendChild(h('div', { class: 'pc-qc-preve' + (reduz ? '' : ' pc-c-sobe'), 'data-faixa': f.id },
        h('p', { class: 'pc-qc-preve-k' }, 'A teoria prevê'),
        h('p', { class: 'pc-qc-preve-t' }, f.texto)));
      if (exemplo) {
        var cx = h('div', { class: 'pc-qc-excx' });
        cx.appendChild(h('p', { class: 'pc-c-k' }, 'Exemplo da fonte'));
        cx.appendChild(h('p', { class: 'pc-qc-ex-t' }, exemplo.texto));
        var fe = fonteDe(dados, exemplo.fonte); if (fe) cx.appendChild(U.fonte(fe.titulo || 'fonte', fe.url));
        if (exemplo.no && A.focar && A.ir) cx.appendChild(h('button', { type: 'button', class: 'pc-qc-atlas', onclick: function () { try { A.focar({ no: exemplo.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } catch (e) {} } }, 'Ver ' + exemplo.nome.toLowerCase() + ' no atlas'));
        colVe.appendChild(cx);
      }
    }

    // ---------- exemplos prontos ----------
    function desenhaEx() {
      U.limpa(secEx);
      if (!exemplos.length) return;
      secEx.appendChild(h('p', { class: 'pc-c-k' }, 'Exemplos que a fonte usa'));
      var bts = h('div', { class: 'pc-qc-exbts', role: 'group', 'aria-label': 'Exemplos que a fonte usa' });
      exemplos.forEach(function (e) {
        bts.appendChild(h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': exemplo === e ? 'true' : 'false', onclick: function () {
          if (exemplo === e) { exemplo = null; desenhaTudo(); return; }
          tipo = tipoPor(e.tipo) || tipo; quebradas = {}; e.quebra.forEach(function (q) { quebradas[q] = true; }); exemplo = e;
          desenhaTudo();
          U.anuncia(e.nome + ': ' + nQ() + (nQ() === 1 ? ' regra quebrada. ' : ' regras quebradas. ') + 'A teoria prevê: ' + faixaDe(nQ()).texto);
        } }, e.nome));
      });
      secEx.appendChild(bts);
    }

    function desenhaTudo(foco) {
      desenhaMonta(); desenhaVe(); desenhaEx();
      if (foco) try { var b = colMonta.querySelector('[data-regra="' + foco + '"]'); if (b) b.focus({ preventScroll: true }); } catch (e) {}
    }
    desenhaTudo();

    var fG = fonteDe(dados, args.fonte);
    if (fG) raiz.appendChild(U.fonte(fG.titulo || 'fonte', fG.url));
    var linhas = [];
    ZONAS.forEach(function (z) { linhas.push(['Faixa: ' + z[1], '', faixas[z[0]]]); });
    exemplos.forEach(function (e) {
      var t = tipoPor(e.tipo);
      var qs = t.regras.filter(function (r) { return e.quebra.indexOf(r.id) >= 0; }).map(function (r) { return r.texto; });
      linhas.push([e.nome + ' (' + t.nome.toLowerCase() + ')', qs.length ? qs.join(', ') : 'nenhuma', e.texto]);
    });
    raiz.appendChild(U.tabela('Ver em texto', ['O quê', 'Regras quebradas', 'O que a teoria prevê ou a fonte diz'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A cena não mede nenhuma fé: mostra o que a teoria prevê sobre lembrar e contar. A figura e as faíscas são desenho do Aprendiz.'));

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 640); });
  });
})();
