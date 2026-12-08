// Banco de prova das quatro peças genéricas do verbete (volta 4, frente D): cinco-cenas, quem-e-quem,
// uma-linha-por-povo e linha-do-episodio.
// aprendiz/pecas/teste.html carrega este arquivo depois de banco3.js e antes de banco.js: os exemplos entram na lista
// do banco2.js (APRENDIZ_BANCO2.ex e .ordem), que banco.js junta aos outros, e ficam também em APRENDIZ_BANCO5.
//
// Dentro de um verbete a peça recebe dados = { atlas, verbete }. banco.js só passa { atlas, unidade }; por isso este
// arquivo embrulha APRENDIZ.montaPeca e, para estas quatro peças, põe no contexto um VERBETE DE EXEMPLO (abaixo),
// com seções, blocos, afirmações, fontes, conexões e as imagens das moedas de Deméter e Perséfone (mídias publicadas
// da U11 e da U31, com o crédito delas, lidas de midias.json).
// Os textos, datas, nomes de fonte e graus abaixo são EXEMPLOS de forma, todos começando por "Exemplo:": não são
// conteúdo conferido e nunca vão para um verbete. O enredo segue, de longe, o Hino a Deméter e os nomes de Hécate e
// Deméter dos verbetes de exemplo do contrato; o episódio e a convergência são só para ver o desenho.
//
// Consulta, além da de banco.js:
//   var=<variação>   outros args de exemplo (cinco-cenas: sem-img, curta; quem-e-quem: dois, dezesseis;
//                    uma-linha-por-povo: sem-colunas, doze; linha-do-episodio: curto, longo)
//   col=<px>         põe a peça numa coluna dessa largura (o meio do verbete no computador tem perto de 720 px)
//   v=<id do ponto>  o verbete de verdade: dados/v/<id>.json (depois da costura) ou, só na máquina de quem escreve,
//                    rascunho/aprendiz-v4/verbetes/<id>.json com as mídias e conexões do lote. Usa os args do primeiro
//                    bloco desta peça no verbete; se o verbete não usa a peça, avisa e não monta.
(function () {
  'use strict';
  var A = window.APRENDIZ;
  if (!A) return;
  var U = A.util, h = U.h;
  var PECAS = ['cinco-cenas', 'quem-e-quem', 'uma-linha-por-povo', 'linha-do-episodio'];
  var IMAGENS = ['i-u11-persefone-moeda', 'i-u11-demeter-moeda', 'i-u31-demeter-hexas'];

  function af(id, tipo, texto, fonte, certeza, de_quem, extra) {
    var a = { id: id, tipo: tipo, texto: texto, fonte: fonte, certeza: certeza || 'alta', ressalva: certeza && certeza !== 'alta' ? 'Exemplo: a ressalva diz o que ficou de fora.' : '', de_quem: de_quem || '', conferido_em: '2026-12-08' };
    if (extra) for (var k in extra) a[k] = extra[k];
    return a;
  }
  function bloco(id, texto, afirma) { return { t: 'texto', id: id, texto: texto, afirma: afirma }; }

  // ---------- o verbete de exemplo ----------
  var VERBETE = {
    v: 1, no: 'exemplo-do-banco', exemplo: true, molde: 'historia', tamanho: 'completo',
    secoes: [
      { id: 'cinco-cenas', titulo: 'A história em cinco cenas', blocos: [
        bloco('b1', ['Exemplo: Perséfone colhe flores num campo, com as amigas. Quando estende a mão para um narciso, a terra se abre e Hades a leva no carro de ouro para baixo da terra.'], ['f1']),
        bloco('b2', ['Exemplo: Deméter ouve o grito da filha e corre o mundo por nove dias, com uma tocha em cada mão, sem comer nem se lavar. No décimo dia, Hécate vem ao encontro dela, também com uma tocha, e as duas vão perguntar a Hélio, o sol, que tudo vê.'], ['f2', 'f3']),
        bloco('b3', ['Exemplo: Hélio conta que foi Zeus quem deu a filha a Hades. Com raiva, Deméter deixa o Olimpo e anda entre os homens disfarçada de velha. Em Elêusis, as filhas do rei a encontram junto ao poço e a levam para casa, para cuidar do irmão pequeno.'], ['f2']),
        bloco('b4', [
          'Exemplo: a deusa quer tornar o menino imortal e o esconde no fogo, de noite. A mãe dele vê, grita, e o rito se quebra. Deméter se mostra como deusa, alta e luminosa, e pede um templo no alto da cidade.',
          'Exemplo: os elêusios constroem o templo. Sentada nele, longe dos outros deuses, Deméter não deixa nenhuma semente brotar. O ano é cruel: os bois puxam o arado em vão, a fome ameaça acabar com os homens e, com eles, com as oferendas que os deuses recebem. Um texto mais longo, para ver como a cena se arruma perto das 700 letras.'
        ], ['f2', 'f4']),
        bloco('b5', ['Exemplo: Zeus manda Hermes buscar Perséfone. Antes de soltá-la, Hades lhe dá uma semente de romã. Por ter comido debaixo da terra, ela passa lá uma parte do ano e o resto com a mãe. A terra volta a dar fruto, e Deméter ensina os seus ritos aos senhores de Elêusis.'], ['f2', 'f5']),
        { t: 'peca', peca: 'cinco-cenas', args: { cenas: [
          { bloco: 'b1', titulo: 'Exemplo: o campo de flores', img: 'i-u11-persefone-moeda' },
          { bloco: 'b2', titulo: 'Exemplo: nove dias com tochas', img: 'i-u11-demeter-moeda' },
          { bloco: 'b3', titulo: 'Exemplo: a velha junto ao poço' },
          { bloco: 'b4', titulo: 'Exemplo: o templo e a fome' },
          { bloco: 'b5', titulo: 'Exemplo: a semente de romã', img: 'i-u31-demeter-hexas' }
        ] }, descricao: 'Exemplo: a história em cinco quadros.' }
      ] }
    ],
    afirmacoes: [
      af('f1', 'tradicao', 'Exemplo: Hades leva Perséfone enquanto ela colhe flores.', 's1', 'alta', 'Exemplo: Hino homérico a Deméter, versos do começo, numa tradução de exemplo'),
      af('f2', 'tradicao', 'Exemplo: Deméter procura a filha com tochas e vai a Elêusis.', 's1', 'alta', 'Exemplo: Hino homérico a Deméter, na mesma tradução'),
      af('f3', 'tradicao', 'Exemplo: Hécate ouve o grito e acompanha Deméter até Hélio.', 's1', 'media', 'Exemplo: Hino homérico a Deméter'),
      af('f4', 'fato', 'Exemplo: o hino é a fonte mais antiga sobre a fundação do culto de Elêusis.', 's2', 'alta'),
      af('f5', 'tradicao', 'Exemplo: por ter comido a romã, Perséfone fica parte do ano debaixo da terra.', 's1', 'alta', 'Exemplo: Hino homérico a Deméter'),
      // convergência: o que cada povo conta de si
      af('f6', 'tradicao', 'Exemplo: os deuses mandam um dilúvio; um homem avisado constrói um barco e salva a família e os animais.', 's3', 'alta', 'Exemplo: a Epopeia de Gilgamesh, tabuinha 11'),
      af('f7', 'tradicao', 'Exemplo: Deus manda as águas e salva Noé, a família dele e um casal de cada animal, numa arca.', 's4', 'alta', 'Exemplo: Gênesis, capítulos 6 a 9'),
      af('f8', 'tradicao', 'Exemplo: Zeus inunda a terra; Deucalião e Pirra sobrevivem numa arca e repovoam o mundo com pedras.', 's5', 'media', 'Exemplo: as Metamorfoses, livro 1'),
      af('f9', 'tradicao', 'Exemplo: um peixe avisa Manu do dilúvio; ele amarra o barco no chifre do peixe.', 's5', 'alta', 'Exemplo: o Shatapatha Brahmana'),
      af('f10', 'tradicao', 'Exemplo: os deuses desfazem os homens de madeira com uma chuva escura e um dilúvio.', 's5', 'alta', 'Exemplo: o Popol Vuh, primeira parte'),
      // episódio
      af('f11', 'fato', 'Exemplo: o papa prega a guerra num concílio, no fim do ano.', 's6', 'alta'),
      af('f12', 'disputa', 'Exemplo: quantos morreram na tomada da cidade.', 's6', 'media', '', { lados: [
        { texto: 'Exemplo: uma crônica de um lado fala em dezenas de milhares.', de_quem: 'Exemplo: um cronista árabe, um século depois', fonte: 's7' },
        { texto: 'Exemplo: uma carta do outro lado fala em números menores.', de_quem: 'Exemplo: uma carta de 1099', fonte: 's6' }
      ] }),
      af('f13', 'fato', 'Exemplo: comunidades judaicas de três cidades do Reno são atacadas por um bando a caminho do Oriente.', 's8', 'alta'),
      af('f14', 'leitura', 'Exemplo: para um historiador, a palavra cruzada só aparece depois.', 's6', 'alta', 'Exemplo: um historiador de hoje'),
      af('f15', 'fato', 'Exemplo: um cronista latino conta o cerco do ponto de vista dos sitiantes.', 's6', 'alta'),
      af('f16', 'fato', 'Exemplo: um cronista árabe conta a chegada dos francos como uma invasão.', 's7', 'baixa'),
      af('f17', 'fato', 'Exemplo: as crônicas hebraicas guardam os nomes de quem morreu nas cidades do Reno.', 's8', 'alta')
    ],
    fontes: [
      { id: 's1', titulo: 'Exemplo: uma tradução do Hino a Deméter (não é uma fonte real)', tipo: 'primaria' },
      { id: 's2', titulo: 'Exemplo: um livro sobre Elêusis (não é uma fonte real)', tipo: 'secundaria' },
      { id: 's3', titulo: 'Exemplo: uma tradução de Gilgamesh (não é uma fonte real)', tipo: 'primaria' },
      { id: 's4', titulo: 'Exemplo: uma Bíblia (não é uma fonte real)', tipo: 'primaria' },
      { id: 's5', titulo: 'Exemplo: um livro sobre dilúvios (não é uma fonte real)', tipo: 'secundaria' },
      { id: 's6', titulo: 'Exemplo: crônicas latinas (não é uma fonte real)', tipo: 'primaria' },
      { id: 's7', titulo: 'Exemplo: crônicas árabes (não é uma fonte real)', tipo: 'primaria' },
      { id: 's8', titulo: 'Exemplo: crônicas hebraicas (não é uma fonte real)', tipo: 'primaria' }
    ],
    conexoes: [
      { id: 'c-ex-diluvio', de: 'gilgamesh', para: 'biblia-hebraica', tipo: 'releitura', base: 'documentada', titulo: 'Exemplo: o dilúvio passa da tabuinha ao Gênesis', fonte: { titulo: 'Exemplo: um artigo (não é uma fonte real)' }, certeza: 'alta' }
    ],
    midias: { imagens: [] }
  };

  // ---------- os args de exemplo ----------
  var CENAS = VERBETE.secoes[0].blocos[5].args;
  var PESSOAS = [
    { nome: 'Deméter', outros_nomes: ['Ceres'], linha: 'Exemplo: a deusa do trigo. Quer a filha de volta e não aceita o acordo feito sem ela.', no: 'eleusis', afirma: 'f2' },
    { nome: 'Perséfone', outros_nomes: ['Core', 'Prosérpina'], linha: 'Exemplo: a filha. Colhe flores quando a terra se abre.', afirma: 'f1' },
    { nome: 'Hades', outros_nomes: ['Plutão', 'Aidoneu'], linha: 'Exemplo: o senhor dos mortos. Quer uma rainha para o reino de baixo.' },
    { nome: 'Zeus', linha: 'Exemplo: o pai dos deuses. Prometeu a filha ao irmão sem perguntar à mãe.', no: 'religiao-grega' },
    { nome: 'Hécate', outros_nomes: ['Hekate', 'Trívia'], linha: 'Exemplo: a deusa da tocha. Ouve o grito e vai com Deméter.', afirma: 'f3' },
    { nome: 'Hélio', outros_nomes: ['o Sol'], linha: 'Exemplo: o sol, que tudo vê. Sabe quem levou a moça.' },
    { nome: 'Hermes', outros_nomes: ['Mercúrio'], linha: 'Exemplo: o mensageiro. Desce para buscar Perséfone.' },
    { nome: 'Metanira', linha: 'Exemplo: a rainha de Elêusis. Recebe a velha em casa e confia a ela o filho.' }
  ];
  var LINHAS = [
    { povo: 'Exemplo: Mesopotâmia', no: 'gilgamesh', afirma: 'f6', parecido: 'Exemplo: o barco, os animais, a ave que volta.', diferente: 'Exemplo: muitos deuses, que se arrependem.', contato: 'provado', conexao: 'c-ex-diluvio' },
    { povo: 'Exemplo: Israel antigo', no: 'biblia-hebraica', afirma: 'f7', parecido: 'Exemplo: a arca, o casal de cada animal, a pomba.', diferente: 'Exemplo: um Deus só, que faz uma aliança no fim.', contato: 'provado', conexao: 'c-ex-diluvio' },
    { povo: 'Exemplo: Grécia', no: 'religiao-grega', afirma: 'f8', parecido: 'Exemplo: um casal salvo numa arca.', diferente: 'Exemplo: o mundo se repovoa com pedras.', contato: 'leitura' },
    { povo: 'Exemplo: Índia védica', no: 'vedas', afirma: 'f9', parecido: 'Exemplo: um homem avisado e um barco.', diferente: 'Exemplo: quem avisa é um peixe.', contato: 'nao-se-sabe' },
    { povo: 'Exemplo: os maias', no: 'religiao-olmeca-maia', afirma: 'f10', parecido: 'Exemplo: os deuses desfazem uma humanidade com água.', diferente: 'Exemplo: ninguém é salvo; os deuses tentam de novo.', contato: 'leitura' }
  ];
  var MARCOS = [
    { ano: 1095, data: '27 de novembro', titulo: 'Exemplo: o chamado no concílio', afirma: 'f11' },
    { ano: 1096, titulo: 'Exemplo: os ataques às comunidades do Reno', afirma: 'f13' },
    { ano: 1097, titulo: 'Exemplo: o cerco de Niceia', afirma: 'f15' },
    { ano: 1098, data: '3 de junho', titulo: 'Exemplo: a tomada de Antioquia', afirma: 'f14' },
    { ano: 1099, data: '15 de julho', titulo: 'Exemplo: a tomada de Jerusalém', afirma: 'f12', no: 'geo-jerusalem' }
  ];
  var LADOS = [
    { titulo: 'Exemplo: os cronistas latinos', afirma: ['f15', 'f14'] },
    { titulo: 'Exemplo: os cronistas árabes', afirma: ['f16', 'f12'] },
    { titulo: 'Exemplo: as crônicas hebraicas', afirma: ['f17'] }
  ];
  var EX = {
    'cinco-cenas': { dominio: 'letras', era: 'mestres', args: CENAS },
    'quem-e-quem': { dominio: 'letras', era: 'mestres', args: { pessoas: PESSOAS } },
    'uma-linha-por-povo': { dominio: 'fe', era: 'cidades', args: { pergunta: 'Exemplo: por que tantos povos contam um dilúvio que acaba com quase todos?', linhas: LINHAS } },
    'linha-do-episodio': { dominio: 'historia', era: 'medios', args: { de: 1095, ate: 1099, marcos: MARCOS, lados: LADOS } }
  };
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  var VAR = {
    'cinco-cenas': {
      'sem-img': function () { var a = copia(CENAS); a.cenas.forEach(function (c) { delete c.img; }); return a; },
      curta: function () { var a = copia(CENAS); a.cenas = a.cenas.slice(0, 3); return a; }
    },
    'quem-e-quem': {
      dois: function () { return { pessoas: copia(PESSOAS.slice(0, 2)) }; },
      dezesseis: function () {
        var p = copia(PESSOAS);
        ['Celeu', 'Demofonte', 'Calídice', 'Iambe', 'Triptólemo', 'Eumolpo', 'Reia', 'Ascálafo'].forEach(function (n, i) {
          p.push({ nome: n, linha: 'Exemplo: mais uma pessoa da história, com uma linha ' + (i % 2 ? 'curta.' : 'um pouco mais longa, para ver a quebra no cartão do elenco.') });
        });
        return { pessoas: p };
      }
    },
    'uma-linha-por-povo': {
      'sem-colunas': function () { return { pergunta: EX['uma-linha-por-povo'].args.pergunta, linhas: copia(LINHAS).map(function (l) { delete l.parecido; delete l.diferente; return l; }) }; },
      doze: function () {
        var l = copia(LINHAS);
        ['Exemplo: China', 'Exemplo: os iorubás', 'Exemplo: os incas', 'Exemplo: os maoris', 'Exemplo: os nórdicos', 'Exemplo: os guaranis', 'Exemplo: os aborígines'].forEach(function (p, i) {
          var x = { povo: p, afirma: ['f6', 'f8', 'f9', 'f10'][i % 4], contato: ['leitura', 'nao-se-sabe'][i % 2] };
          if (i % 3) x.parecido = 'Exemplo: a água que limpa o mundo.';
          if (i % 2) x.diferente = 'Exemplo: outra causa.';
          l.push(x);
        });
        return { pergunta: EX['uma-linha-por-povo'].args.pergunta, linhas: l };
      }
    },
    'linha-do-episodio': {
      curto: function () {
        return { de: 1453, ate: 1453, marcos: [
          { ano: 1453, data: '6 de abril', titulo: 'Exemplo: começa o cerco', afirma: 'f15' },
          { ano: 1453, data: '22 de abril', titulo: 'Exemplo: os barcos atravessam por terra', afirma: 'f14' },
          { ano: 1453, data: '28 de maio', titulo: 'Exemplo: a última missa na grande igreja', afirma: 'f16' },
          { ano: 1453, data: '29 de maio', titulo: 'Exemplo: a cidade cai', afirma: 'f12' }
        ], lados: copia(LADOS.slice(0, 2)) };
      },
      longo: function () {
        var anos = [-490, -480, -431, -404, -338, -323, -146, -44, 313, 476, 1054, 1453];
        return { de: -500, ate: 1500, marcos: anos.map(function (a, i) {
          return { ano: a, titulo: 'Exemplo: o marco número ' + (i + 1) + (i % 3 === 0 ? ', com um título longo de cortar' : ''), afirma: ['f11', 'f14', 'f15', 'f16'][i % 4] };
        }) };
      }
    }
  };

  var q = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; }); } catch (e) {}

  // ---------- o verbete de verdade (?v=) ----------
  function json(url) { return fetch(url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + url); return r.json(); }); }
  function verbeteDe(id) {
    return json(A.raiz + 'dados/v/' + id + '.json').catch(function () {
      // antes da costura, só na máquina de quem escreve: o rascunho do lote
      return json('/rascunho/aprendiz-v4/verbetes/' + id + '.json').then(function (v) {
        var lote = U.idOk(v.lote) ? v.lote : '';
        if (!lote) return v;
        return Promise.all([
          json('/rascunho/aprendiz-v4/midias/' + lote + '.json').catch(function () { return null; }),
          json('/rascunho/aprendiz-v4/conexoes/' + lote + '.json').catch(function () { return null; })
        ]).then(function (r) {
          if (r[0] && !v.midias) v.midias = { imagens: r[0].imagens || [] };
          if (r[1] && !v.conexoes) v.conexoes = r[1].conexoes || [];
          return v;
        });
      });
    });
  }
  function argsDoVerbete(v, nome) {
    var achou = null;
    (v.secoes || []).some(function (s) { return (s.blocos || []).some(function (b) { if (b && b.t === 'peca' && b.peca === nome) { achou = b; return true; } return false; }); });
    return achou;
  }

  function aviso(t) { var a = document.getElementById('banco-aviso'); if (a) { a.hidden = false; a.textContent = t; } }
  function variacoes(nome) {
    var vs = VAR[nome];
    var extra = document.getElementById('banco-extra');
    if (!vs || !extra) return;
    var nav = h('p', { class: 'banco-ajuda pc-v4-var' }, 'Variações: ');
    function lnk(v, rot) {
      var p = ['p=' + nome];
      if (v) p.push('var=' + v);
      ['tema', 'reduzido', 'col'].forEach(function (k) { if (q[k]) p.push(k + '=' + encodeURIComponent(q[k])); });
      nav.appendChild(h('a', { href: '?' + p.join('&'), class: 'chip', 'aria-current': (q['var'] || '') === v ? 'page' : null }, rot));
      nav.appendChild(document.createTextNode(' '));
    }
    lnk('', 'padrão');
    Object.keys(vs).forEach(function (v) { lnk(v, v); });
    extra.insertBefore(nav, extra.firstChild);
  }

  try {
    var om = A.montaPeca;
    A.montaPeca = function (el, nome, args, ctx) {
      if (PECAS.indexOf(nome) < 0) return om.apply(A, arguments);
      ctx = ctx || {};
      var col = +q.col;
      if (col >= 280 && col <= 2000) { el.style.setProperty('max-width', col + 'px'); el.style.setProperty('margin-inline', 'auto'); el.setAttribute('data-col', String(col)); }
      try { variacoes(nome); } catch (e) { /* segue sem a lista */ }
      if (q.vazio === '1') return om.call(A, el, nome, args, ctx);
      if (U.idOk(q.v)) {
        return verbeteDe(q.v).then(function (v) {
          var b = argsDoVerbete(v, nome);
          if (!b) { aviso('O verbete ' + q.v + ' não usa a peça ' + nome + '.'); return null; }
          aviso('Args do verbete ' + q.v + '. Descrição (o texto gêmeo): ' + (b.descricao || 'sem descrição'));
          ctx.verbete = v;
          return om.call(A, el, nome, b.args || {}, ctx);
        }).catch(function (e) { aviso('O verbete ' + q.v + ' não abriu: ' + (e && e.message)); });
      }
      var vv = VAR[nome] && q['var'] && VAR[nome][q['var']];
      if (vv) { args = vv(); aviso('Variação "' + q['var'] + '" com dados de EXEMPLO, só para testar o desenho. Não são conteúdo conferido.'); }
      var v = copia(VERBETE);
      ctx.verbete = v;
      return A.dados('midias').catch(function () { return null; }).then(function (m) {
        try { v.midias.imagens = ((m && m.imagens) || []).filter(function (i) { return IMAGENS.indexOf(i.id) >= 0; }); } catch (e) { /* sem imagens */ }
        return om.call(A, el, nome, args, ctx);
      });
    };
  } catch (e) { /* o banco segue com o contexto de banco.js */ }

  window.APRENDIZ_BANCO5 = { ex: EX, ordem: PECAS, verbete: VERBETE, variacoes: VAR };
  try {
    var B = window.APRENDIZ_BANCO2;
    if (B && B.ex) { PECAS.forEach(function (k) { B.ex[k] = EX[k]; }); B.ordem = (B.ordem || []).concat(PECAS); }
  } catch (e) { /* sem o banco2.js, os exemplos não entram na lista */ }
})();
