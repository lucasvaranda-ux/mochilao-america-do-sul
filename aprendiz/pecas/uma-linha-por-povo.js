// Peça genérica "uma-linha-por-povo" (volta 4, o verbete de convergência): a tabela da convergência.
// Uma pergunta e, para cada povo, uma linha: o que o povo conta de si (a voz de dentro, uma afirmação "tradicao"),
// o que se parece, o que é diferente e se houve contato. Convergência não é prova: semelhança sem contato provado
// leva sempre o selo "leitura do Aprendiz" e a frase "sem contato provado".
//
// args (contrato do verbete, rascunho/aprendiz-v4/CONTRATO.md, 3.8):
//   { "pergunta": "texto",
//     "linhas": [ { "povo": "Mesopotâmia", "no": "id de ponto" (opcional), "afirma": "id de afirmação tradicao",
//                   "parecido": "texto" (opcional), "diferente": "texto" (opcional),
//                   "contato": "provado" | "leitura" | "nao-se-sabe", "conexao": "id de conexão" (com "provado") } ] }   (2 a 12)
// dados: { atlas, verbete } (o verbete com afirmacoes, fontes e, se houver, conexoes); numa unidade, { atlas, unidade }.
//
// No celular: um cartão por povo, com os rótulos em cada parte. No computador: a tabela inteira na largura, uma
// coluna para cada parte (as colunas "Parecido" e "Diferente" só aparecem se alguma linha as tiver).
// Em cima, a contagem por tipo de contato, que também filtra a tabela. O contato vem sempre com um desenho
// (linha cheia, tracejada ou pontilhada, como as ligações do atlas) e com o texto: a cor nunca anda sozinha.
// Com menos de 2 linhas, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var CONTATO = {
    provado: { rot: 'Contato provado', curto: 'contato provado', plural: 'com contato provado', traco: 'cheia' },
    leitura: { rot: 'Leitura do Aprendiz', curto: 'sem contato provado', plural: 'leituras do Aprendiz, sem contato provado', traco: 'tracejada' },
    'nao-se-sabe': { rot: 'Não se sabe', curto: 'não se sabe se houve contato', plural: 'em que não se sabe', traco: 'pontilhada' }
  };
  var ORDEM = ['provado', 'leitura', 'nao-se-sabe'];

  function txt(v) { return v == null ? '' : String(v); }
  function base(d) { return (d && (d.verbete || d.unidade)) || null; }
  function por(lista, id) {
    if (!id || !Array.isArray(lista)) return null;
    for (var i = 0; i < lista.length; i++) if (lista[i] && lista[i].id === id) return lista[i];
    return null;
  }
  var ROT_GRAU = { media: 'conferido em parte', baixa: 'de memória, sem fonte conferida' };
  function rotTipo(a) {
    if (a.tipo === 'tradicao') return 'A tradição conta';
    if (a.tipo === 'leitura') return 'Leitura';
    if (a.tipo === 'disputa') return 'Em discussão';
    return 'Fato';
  }
  function deOnde(U, d, a) {
    var h = U.h, v = base(d);
    var f = por(v && v.fontes, a.fonte);
    var quem = txt(a.de_quem);
    var partes = [h('span', { class: 'pc-v4-tipo' }, rotTipo(a) + (quem ? ' · ' + quem : ''))];
    if (a.certeza === 'media' || a.certeza === 'baixa') partes.push(h('span', { class: 'selo ' + a.certeza }, ROT_GRAU[a.certeza]));
    if (a.ressalva && a.certeza !== 'alta') partes.push(h('span', { class: 'ressalva' }, txt(a.ressalva)));
    if (f) partes.push(h('span', { class: 'pc-v4-fonte' }, 'Fonte: ', U.link(txt(f.titulo) || 'fonte', f.url)));
    return h('p', { class: 'pc-v4-de' }, partes);
  }
  function noDe(d, id) {
    var nos = d && d.atlas && d.atlas.nos;
    if (!id || !Array.isArray(nos)) return null;
    for (var i = 0; i < nos.length; i++) if (nos[i] && nos[i].id === id) return nos[i];
    return null;
  }
  function conexaoDe(d, id) {
    if (!id) return null;
    var v = base(d), c = por(v && v.conexoes, id);
    if (!c && d && d.conexoes) c = por(Array.isArray(d.conexoes) ? d.conexoes : d.conexoes.conexoes, id);
    return c;
  }
  function linkNo(U, n, rotulo) {
    return U.h('a', { class: 'pc-v4-no', href: '#/p/' + n.id, 'data-dominio': n.dominio || null, 'aria-label': 'Abrir o ponto ' + txt(n.titulo) },
      U.glifo(n.dominio || 'circulo'), U.h('span', null, rotulo || 'Abrir o ponto'));
  }
  /** o desenho do contato: dois pontos ligados por uma linha cheia, tracejada ou pontilhada */
  function iconeContato(U, tipo) {
    var s = U.s, tr = CONTATO[tipo].traco;
    return s('svg', { class: 'pc-ulp-ico pc-ulp-ico-' + tr, viewBox: '0 0 40 16', 'aria-hidden': 'true', focusable: 'false' },
      s('line', { x1: 7, y1: 8, x2: 33, y2: 8, class: 'pc-ulp-ico-l' }),
      s('circle', { cx: 5, cy: 8, r: 3.6, class: 'pc-ulp-ico-p' }),
      s('circle', { cx: 35, cy: 8, r: 3.6, class: 'pc-ulp-ico-p' }));
  }

  APRENDIZ.peca('uma-linha-por-povo', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, reduz = !!U.reduz;
    var v = base(dados);
    var linhas = [];
    (Array.isArray(args.linhas) ? args.linhas : []).slice(0, 12).forEach(function (l) {
      try {
        if (!l || typeof l !== 'object' || !txt(l.povo).trim()) return;
        var contato = CONTATO[l.contato] ? l.contato : 'nao-se-sabe';
        linhas.push({
          povo: txt(l.povo).trim(), no: noDe(dados, l.no), af: por(v && v.afirmacoes, l.afirma),
          parecido: txt(l.parecido).trim(), diferente: txt(l.diferente).trim(), contato: contato,
          con: contato === 'provado' ? conexaoDe(dados, l.conexao) : null
        });
      } catch (e) { /* uma linha estragada não derruba a tabela */ }
    });
    if (linhas.length < 2) return;
    var temPar = linhas.some(function (l) { return l.parecido; }), temDif = linhas.some(function (l) { return l.diferente; });
    var filtro = 'todas';

    var raiz = h('div', { class: 'pc-c pc-ulp' + (reduz ? ' pc-reduz' : '') + (temPar ? '' : ' pc-ulp-sem-par') + (temDif ? '' : ' pc-ulp-sem-dif') });
    if (txt(args.pergunta).trim()) raiz.appendChild(h('div', { class: 'pc-ulp-perg' }, h('p', { class: 'pc-c-k' }, 'A pergunta'), h('p', { class: 'pc-ulp-perg-t' }, txt(args.pergunta))));

    // a contagem por contato, que também filtra
    var conta = {}; ORDEM.forEach(function (k) { conta[k] = 0; });
    linhas.forEach(function (l) { conta[l.contato]++; });
    var botoes = [];
    var soma = h('div', { class: 'pc-ulp-soma', role: 'group', 'aria-label': 'Mostrar as linhas pelo tipo de contato' });
    function botao(k, rot) {
      var b = h('button', { type: 'button', class: 'pc-ulp-filtro', 'aria-pressed': k === filtro ? 'true' : 'false', 'data-contato': k, onclick: function () { filtra(k); } },
        k === 'todas' ? null : iconeContato(U, k), h('span', null, rot));
      botoes.push(b);
      soma.appendChild(b);
    }
    botao('todas', 'Todas (' + linhas.length + ')');
    ORDEM.forEach(function (k) { if (conta[k]) botao(k, conta[k] + ' ' + (conta[k] === 1 ? CONTATO[k].plural.replace('leituras', 'leitura') : CONTATO[k].plural)); });
    raiz.appendChild(soma);

    // a tabela (no celular, cartões)
    var tab = h('div', { class: 'pc-ulp-tab', role: 'table', 'aria-label': 'Uma linha por povo' + (args.pergunta ? ': ' + txt(args.pergunta) : '') });
    var colunas = [['povo', 'Povo'], ['conta', 'O que conta de si'], temPar ? ['par', 'Parecido'] : null, temDif ? ['dif', 'Diferente'] : null, ['contato', 'Contato']].filter(Boolean);
    tab.appendChild(h('div', { class: 'pc-ulp-cab', role: 'row' }, colunas.map(function (c) { return h('div', { class: 'pc-ulp-th pc-ulp-' + c[0], role: 'columnheader' }, c[1]); })));
    var els = linhas.map(function (l, i) {
      var celPovo = h('div', { class: 'pc-ulp-td pc-ulp-povo', role: 'rowheader' }, h('p', { class: 'pc-ulp-nome' }, l.povo));
      if (l.no) celPovo.appendChild(linkNo(U, l.no));
      var celConta = h('div', { class: 'pc-ulp-td pc-ulp-conta', role: 'cell' }, h('span', { class: 'pc-ulp-rot' }, 'O que conta de si'));
      if (l.af) {
        celConta.appendChild(h('p', { class: 'pc-ulp-voz' }, txt(l.af.texto)));
        try { celConta.appendChild(deOnde(U, dados, l.af)); } catch (e) { /* segue */ }
      } else celConta.appendChild(h('p', { class: 'pc-ulp-sem' }, 'A voz deste povo ainda não chegou.'));
      var cels = [celPovo, celConta];
      if (temPar) cels.push(h('div', { class: 'pc-ulp-td pc-ulp-par', role: 'cell' }, h('span', { class: 'pc-ulp-rot' }, 'Parecido'), l.parecido ? h('p', null, l.parecido) : h('p', { class: 'pc-ulp-sem' }, 'nada dito')));
      if (temDif) cels.push(h('div', { class: 'pc-ulp-td pc-ulp-dif', role: 'cell' }, h('span', { class: 'pc-ulp-rot' }, 'Diferente'), l.diferente ? h('p', null, l.diferente) : h('p', { class: 'pc-ulp-sem' }, 'nada dito')));
      var C = CONTATO[l.contato];
      var celCon = h('div', { class: 'pc-ulp-td pc-ulp-contato', role: 'cell' }, h('span', { class: 'pc-ulp-rot' }, 'Contato'),
        h('p', { class: 'pc-ulp-selo', 'data-contato': l.contato }, iconeContato(U, l.contato), h('span', null, C.rot)));
      if (l.contato === 'leitura') celCon.appendChild(h('p', { class: 'pc-ulp-nota' }, 'Sem contato provado: a semelhança é uma aproximação, não prova de origem comum.'));
      else if (l.contato === 'nao-se-sabe') celCon.appendChild(h('p', { class: 'pc-ulp-nota' }, 'Não se sabe se houve contato.'));
      else if (l.con) {
        var outro = null;
        [l.con.de, l.con.para].forEach(function (x) { if (!outro && x && (!l.no || x !== l.no.id)) outro = noDe(dados, x); });
        var p = h('p', { class: 'pc-ulp-nota' }, 'Ligação documentada: ', h('span', { class: 'pc-ulp-con' }, txt(l.con.titulo) || 'com fonte'));
        celCon.appendChild(p);
        if (l.con.fonte && l.con.fonte.url) celCon.appendChild(h('p', { class: 'pc-v4-de' }, h('span', { class: 'pc-v4-fonte' }, 'Fonte: ', U.link(txt(l.con.fonte.titulo) || 'fonte', l.con.fonte.url))));
        if (outro) celCon.appendChild(linkNo(U, outro, outro.curto || outro.titulo));
      }
      cels.push(celCon);
      var r = h('div', { class: 'pc-ulp-linha', role: 'row', 'data-contato': l.contato }, cels);
      if (!reduz) r.style.setProperty('--pc-ulp-atraso', Math.min(i, 10) * 70 + 'ms');
      tab.appendChild(r);
      return r;
    });
    raiz.appendChild(tab);
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'O desenho do contato segue as ligações do atlas: linha cheia para o contato provado, com fonte; tracejada para a leitura do Aprendiz; pontilhada quando não se sabe.'));
    el.appendChild(raiz);

    function filtra(k) {
      filtro = k;
      botoes.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-contato') === k ? 'true' : 'false'); });
      var n = 0;
      els.forEach(function (r) { var ok = k === 'todas' || r.getAttribute('data-contato') === k; r.hidden = !ok; if (ok) n++; });
      U.anuncia(k === 'todas' ? 'Todas as ' + n + ' linhas.' : n + (n === 1 ? ' linha: ' : ' linhas: ') + CONTATO[k].rot.toLowerCase() + '.');
    }

    if (!reduz) {
      raiz.classList.add('pc-ulp-antes');
      U.aoVer(raiz, function () { requestAnimationFrame(function () { raiz.classList.remove('pc-ulp-antes'); raiz.classList.add('pc-ulp-entra'); }); }, { margem: '-40px 0px -40px 0px' });
    }
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 720); });
  });
})();
