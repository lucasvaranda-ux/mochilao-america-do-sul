// Peça genérica "quem-e-quem" (volta 4, o verbete): os personagens de uma história, com uma linha cada.
// Cada linha diz quem é e o que quer, sem contar o fim. A peça só arruma o que chega pelos args.
//
// args (contrato do verbete, rascunho/aprendiz-v4/CONTRATO.md, 3.8):
//   { "pessoas": [ { "nome": "Deméter", "outros_nomes": ["Ceres"] (opcional), "linha": "até 140 letras",
//                    "no": "id de ponto" (opcional), "afirma": "id de afirmação do verbete" (opcional) } ] }   (2 a 16)
// dados: { atlas, verbete } (numa unidade, { atlas, unidade }).
//
// No celular: uma lista, um personagem por linha, com a inicial, o nome, os outros nomes e a linha.
// No computador: um elenco em grade, várias colunas na largura toda. Com 8 personagens ou mais, um campo
// "Procurar um nome" filtra pelo nome e pelos outros nomes (sem acento e sem caixa).
// Quem tem ponto no atlas ganha o link "Abrir o ponto", com o glifo e a cor do domínio dele.
// Quem tem afirmação mostra de onde vem ("A tradição conta · Teogonia"), com o selo do grau quando não é alta.
// Movimento reduzido: o elenco não entra animado. Com menos de 2 personagens, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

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
  function linkNo(U, n, rotulo) {
    return U.h('a', { class: 'pc-v4-no', href: '#/p/' + n.id, 'data-dominio': n.dominio || null, 'aria-label': 'Abrir o ponto ' + txt(n.titulo) },
      U.glifo(n.dominio || 'circulo'), U.h('span', null, rotulo || 'Abrir o ponto'));
  }
  /** a inicial (a primeira letra de verdade do nome, também em grego ou em outra escrita) */
  function inicial(nome) {
    var m = /[\p{L}\p{N}]/u.exec(String(nome));
    return m ? m[0].toLocaleUpperCase('pt-BR') : '?';
  }

  APRENDIZ.peca('quem-e-quem', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, reduz = !!U.reduz;
    var v = base(dados);
    var gente = [];
    (Array.isArray(args.pessoas) ? args.pessoas : []).slice(0, 16).forEach(function (p) {
      try {
        if (!p || typeof p !== 'object' || !txt(p.nome).trim()) return;
        var outros = (Array.isArray(p.outros_nomes) ? p.outros_nomes : []).filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, 8);
        gente.push({ nome: txt(p.nome).trim(), outros: outros, linha: txt(p.linha).trim(), no: noDe(dados, p.no), af: por(v && v.afirmacoes, p.afirma) });
      } catch (e) { /* um personagem estragado não derruba o elenco */ }
    });
    if (gente.length < 2) return;

    var raiz = h('div', { class: 'pc-c pc-qq' + (reduz ? ' pc-reduz' : '') });
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, gente.length + ' personagens, com uma linha cada: quem é e o que quer.'));

    var busca = null, conta = null;
    if (gente.length >= 8) {
      var idB = 'pc-qq-b-' + Math.random().toString(36).slice(2, 8);
      busca = h('input', { type: 'search', id: idB, class: 'pc-qq-campo', autocomplete: 'off', spellcheck: 'false', placeholder: 'Ex.: ' + gente[Math.min(2, gente.length - 1)].nome });
      conta = h('span', { class: 'pc-qq-conta', role: 'status' });
      raiz.appendChild(h('div', { class: 'pc-qq-busca' }, h('label', { for: idB }, 'Procurar um nome'), busca, conta));
    }

    var lista = h('ul', { class: 'pc-qq-lista', 'aria-label': 'Quem é quem' });
    var itens = gente.map(function (g, i) {
      var corpo = h('div', { class: 'pc-qq-corpo' }, h('p', { class: 'pc-qq-nome' }, g.nome));
      if (g.outros.length) corpo.appendChild(h('p', { class: 'pc-qq-outros' }, h('span', { class: 'so-leitor' }, 'Outros nomes: '), g.outros.join(' · ')));
      if (g.linha) corpo.appendChild(h('p', { class: 'pc-qq-linha' }, g.linha));
      if (g.af) { try { corpo.appendChild(deOnde(U, dados, g.af)); } catch (e) { /* segue sem a linha */ } }
      if (g.no) corpo.appendChild(linkNo(U, g.no));
      var mono = h('span', { class: 'pc-qq-mono', 'aria-hidden': 'true', 'data-dominio': g.no && g.no.dominio ? g.no.dominio : null }, inicial(g.nome));
      if (g.no && g.no.dominio) mono.appendChild(U.glifo(g.no.dominio));
      var li = h('li', { class: 'pc-qq-p' + (g.no ? ' pc-qq-com-no' : '') }, mono, corpo);
      if (!reduz) li.style.setProperty('--pc-qq-atraso', Math.min(i, 10) * 50 + 'ms');
      lista.appendChild(li);
      return { li: li, chave: U.norm([g.nome].concat(g.outros).join(' ')) };
    });
    raiz.appendChild(lista);
    var nada = h('p', { class: 'pc-qq-nada', hidden: true }, 'Ninguém com esse nome nesta história.');
    raiz.appendChild(nada);
    el.appendChild(raiz);

    function filtra() {
      var q = U.norm(busca ? busca.value : '');
      var n = 0;
      itens.forEach(function (it) { var ok = !q || it.chave.indexOf(q) >= 0; it.li.hidden = !ok; if (ok) n++; });
      nada.hidden = n > 0;
      if (conta) conta.textContent = q ? n + ' de ' + itens.length : '';
    }
    if (busca) {
      busca.addEventListener('input', filtra);
      busca.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && busca.value) { ev.preventDefault(); busca.value = ''; filtra(); } });
    }

    if (!reduz) {
      raiz.classList.add('pc-qq-antes');
      U.aoVer(raiz, function () { requestAnimationFrame(function () { raiz.classList.remove('pc-qq-antes'); raiz.classList.add('pc-qq-entra'); }); }, { margem: '-40px 0px -40px 0px' });
    }
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 560); });
  });
})();
