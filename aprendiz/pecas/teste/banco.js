// Banco de prova das peças do Aprendiz (frente D): monta uma peça sozinha em aprendiz/pecas/teste.html.
// Consulta: ?p=<peça>&tema=claro|escuro&reduzido=1&vazio=1&u=<unidade>
// Os args abaixo são EXEMPLOS para testar o desenho: não são conteúdo conferido e nunca vão para uma unidade.
// Quem preenche os args de verdade é a pesquisa (fonte/u/<id>.json), com fonte em cada número, data, letra e etimologia.
(function () {
  'use strict';
  var A = window.APRENDIZ;
  if (!A) return;
  var U = A.util, h = U.h;

  // ---------- unidade de mentira (só para as peças que leem dados.unidade) ----------
  var UNIDADE = {
    id: 'u00-banco', titulo: 'Unidade de exemplo do banco de prova', dominio: 'filosofia', exemplo: true,
    fontes: [
      { id: 'x1', titulo: 'Fonte de exemplo 1 (não é uma fonte real)', tipo: 'secundaria' },
      { id: 'x2', titulo: 'Fonte de exemplo 2 (não é uma fonte real)', tipo: 'primaria' },
      { id: 'x3', titulo: 'Fonte de exemplo 3 (não é uma fonte real)', tipo: 'dados' }
    ],
    lentes: [
      { id: 'tradicao', diz: 'Exemplo: a tradição conta a própria origem com as palavras dela, a partir do que os mais velhos ensinam e do que se vive no terreiro, e pede para ser ouvida antes de ser explicada por quem está de fora.', quem: 'Exemplo: vozes de dentro', objecao: 'Exemplo: uma tradição pode contar a sua história de um jeito que a pesquisa não confirma.', fonte: 'x1' },
      { id: 'historia', diz: 'Exemplo: a forma de hoje nasceu de encontros e perseguições num tempo e num lugar que dá para datar com jornais e processos.', quem: 'Exemplo: historiadores', objecao: 'Exemplo: explica quando, mas não o que a fé significa para quem vive nela.', fonte: 'x2' },
      { id: 'antropologia', diz: 'Exemplo: os ritos organizam a vida de um grupo e dão nome ao que ele vive, como uma língua dá nome ao mundo.', quem: 'Exemplo: antropólogos', objecao: 'Exemplo: o olhar de fora pode transformar uma fé em objeto de museu.', fonte: 'x1' },
      { id: 'sociologia', diz: 'Exemplo: quem frequenta, de que classe, em que bairro e por quê: a fé acompanha a cidade que muda.', quem: 'Exemplo: sociólogos', objecao: 'Exemplo: números de frequência não dizem nada sobre a experiência.', fonte: 'x3' },
      { id: 'ecologia', diz: 'Exemplo: o que se planta, o que se troca e o que custa sustentar uma casa de culto também molda o rito.', quem: 'Exemplo: ecologia e economia', objecao: 'Exemplo: reduz o sagrado a custo e benefício.', fonte: 'x2' },
      { id: 'cognitiva', diz: 'Exemplo: a mente humana tende a ver intenção em tudo, e os ritos aproveitam essa tendência.', quem: 'Exemplo: ciência cognitiva da religião', objecao: 'Exemplo: explica por que a crença é fácil, não por que esta crença e não outra.', fonte: 'x3' }
    ]
  };

  // ---------- os exemplos de cada peça ----------
  // dominio e era só pintam o palco (como a unidade faz na casca).
  var EX = {
    tocha: { dominio: 'arte', era: 'origens', args: {
      legenda: 'Exemplo: desenho feito para o Aprendiz, à maneira das pinturas de caverna. Não copia uma parede real.',
      fonte: 'x1'
    } },
    'boi-vira-a': { dominio: 'letras', era: 'cidades', args: {
      etapas: [
        { id: 'boi', escrita: 'Exemplo: desenho de um boi', quando_txt: 'exemplo: data a preencher', sentido: 'exemplo: cabeça de boi', forma: 'boi' },
        { id: 'proto', escrita: 'Exemplo: sinal antigo', quando_txt: 'exemplo: data a preencher', sentido: 'exemplo: boi', forma: 'boi-linear' },
        { id: 'fenicia', escrita: 'Exemplo: letra deitada', quando_txt: 'exemplo: data a preencher', nome: 'exemplo', forma: 'alef' },
        { id: 'grega', escrita: 'Exemplo: letra inclinada', quando_txt: 'exemplo: data a preencher', nome: 'exemplo', forma: 'alfa' },
        { id: 'latina', escrita: 'Exemplo: a letra de hoje', quando_txt: 'exemplo: data a preencher', forma: 'a' }
      ],
      letras: {
        A: ['boi', 'proto', 'fenicia', 'grega', 'latina'],
        B: [{ etapa: 'fenicia', traco: 'M30 15 L30 85 M30 15 C75 15 75 50 30 50', nome: 'exemplo', sentido: 'exemplo' }],
        E: [{ etapa: 'fenicia', traco: 'M70 15 L30 15 L30 85 L70 85 M30 50 L62 50', nome: 'exemplo' }]
      },
      fonte: 'x1'
    } },
    'cinco-vozes': { dominio: 'filosofia', era: 'mestres', args: {
      de: -800, ate: -200, ano: -500,
      faixas: [
        { no: 'heraclito', nome: 'Exemplo: Heráclito', inicio: -535, fim: -475, quando_txt: 'exemplo: datas a conferir', incerto: true },
        { no: 'judaismo-antigo', nome: 'Exemplo: os profetas', inicio: -750, fim: -500, quando_txt: 'exemplo' },
        { no: 'upanixades', nome: 'Exemplo: as Upanixades', inicio: -700, fim: -300, incerto: true, quando_txt: 'exemplo' },
        { no: 'budismo', nome: 'Exemplo: o Buda', inicio: -480, fim: -400, incerto: true, quando_txt: 'exemplo: duas cronologias' },
        { no: 'confucio', nome: 'Exemplo: Confúcio', inicio: -551, fim: -479, quando_txt: 'exemplo' }
      ],
      fonte: 'x1'
    } },
    caverna: { dominio: 'filosofia', era: 'mestres', args: {
      obra: 'Exemplo: A República, livro VII',
      etapas: [
        { id: 'sombras', texto: 'Exemplo: presos desde sempre, eles só veem as sombras na parede e acham que aquilo é o mundo.', onde: 'exemplo 1' },
        { id: 'fogo', texto: 'Exemplo: atrás deles, um fogo, uma mureta e gente carregando objetos. As sombras são desses objetos.', onde: 'exemplo 2' },
        { id: 'subida', texto: 'Exemplo: um deles é solto e arrastado pela subida. A luz dói nos olhos.', onde: 'exemplo 3' },
        { id: 'sol', texto: 'Exemplo: lá fora, aos poucos, ele vê as coisas e por fim o sol.', onde: 'exemplo 4' },
        { id: 'volta', texto: 'Exemplo: ele volta para contar. No escuro não enxerga, e os outros riem dele.', onde: 'exemplo 5' }
      ],
      fonte: 'x2'
    } },
    'tres-janelas': { dominio: 'arte', era: 'travessias', args: {
      modos: [
        { id: 'icone', titulo: 'Exemplo: ícone', texto: 'Exemplo: o fundo de ouro não é um lugar. As linhas se abrem para quem olha.' },
        { id: 'perspectiva', titulo: 'Exemplo: perspectiva', texto: 'Exemplo: tudo foge para um ponto. Arraste o ponto e a sala inteira se entorta.' },
        { id: 'rolo', titulo: 'Exemplo: rolo', texto: 'Exemplo: as linhas correm paralelas. Não há um ponto de vista só: quem olha caminha.' }
      ]
    } },
    'palavra-viaja': { dominio: 'letras', era: 'medios', args: {
      palavras: [
        { palavra: 'exemplo 1', paradas: [
          { forma: 'forma 1', lingua: 'exemplo: língua A', lugar: 'Roma', lat: 41.9, lon: 12.5, quando_txt: 'exemplo' },
          { forma: 'forma 2', lingua: 'exemplo: língua B', lugar: 'Galiza', lat: 42.6, lon: -8.5, quando_txt: 'exemplo' },
          { forma: 'forma 3', lingua: 'exemplo: língua C', lugar: 'Lisboa', lat: 38.7, lon: -9.1, quando_txt: 'exemplo' },
          { forma: 'forma 4', lingua: 'exemplo: língua D', lugar: 'Salvador', lat: -12.97, lon: -38.5, quando_txt: 'exemplo' }
        ], fonte: 'x1' },
        { palavra: 'exemplo 2', paradas: [
          { forma: 'forma 1', lingua: 'exemplo: língua E', lugar: 'Bagdá', lat: 33.3, lon: 44.4, quando_txt: 'exemplo' },
          { forma: 'forma 2', lingua: 'exemplo: língua F', lugar: 'Córdoba', lat: 37.9, lon: -4.8, quando_txt: 'exemplo' },
          { forma: 'forma 3', lingua: 'exemplo: língua G', lugar: 'Lisboa', lat: 38.7, lon: -9.1, quando_txt: 'exemplo' }
        ], fonte: 'x2' },
        { palavra: 'exemplo 3', paradas: [
          { forma: 'forma 1', lingua: 'exemplo: língua H', lugar: 'Luanda', lat: -8.8, lon: 13.2, quando_txt: 'exemplo' },
          { forma: 'forma 2', lingua: 'exemplo: língua I', lugar: 'Rio de Janeiro', lat: -22.9, lon: -43.2, quando_txt: 'exemplo' }
        ], fonte: 'x3' }
      ]
    } },
    correntes: { dominio: 'fe', era: 'travessias', args: {
      saidas: [
        { nome: 'Luanda', lat: -8.8, lon: 13.2, chega: ['Rio de Janeiro', 'Salvador'] },
        { nome: 'Uidá', lat: 6.35, lon: 2.08, chega: ['Salvador'] }
      ],
      chegadas: [
        { nome: 'Salvador', lat: -12.97, lon: -38.5 },
        { nome: 'Rio de Janeiro', lat: -22.9, lon: -43.2 }
      ],
      correntes: [
        { nome: 'Exemplo: corrente A', pontos: [[-30, 14], [-18, 10], [-8, 2], [-4, -15], [-6, -30]] },
        { nome: 'Exemplo: corrente B', pontos: [[-6, -32], [-12, -36], [-20, -39], [-28, -45]] }
      ],
      numeros: [
        { rotulo: 'Exemplo: um número com fonte', valor: '000', fonte: 'x3' },
        { rotulo: 'Exemplo: outro número com fonte', valor: '000', fonte: 'x3' }
      ],
      viajam: [
        { tipo: 'palavra', texto: 'Exemplo: uma palavra' },
        { tipo: 'ritmo', texto: 'Exemplo: um ritmo' },
        { tipo: 'nome', texto: 'Exemplo: um nome' }
      ]
    } },
    'tres-raizes': { dominio: 'fe', era: 'moderna', args: {
      tronco: 'Exemplo: tronco',
      raizes: [
        { id: 'congo-angola', nome: 'Exemplo: raiz 1', trouxe: ['Exemplo: uma coisa que veio daqui', 'Exemplo: outra coisa'], fonte: 'x1' },
        { id: 'paris', nome: 'Exemplo: raiz 2', trouxe: ['Exemplo: uma ideia', 'Exemplo: um jeito de organizar'], fonte: 'x2' },
        { id: 'mata', nome: 'Exemplo: raiz 3', trouxe: ['Exemplo: uma presença', 'Exemplo: uma planta'], fonte: 'x3' }
      ],
      fios: [
        { de: 'Exemplo: fio 1', trouxe: ['Exemplo: um nome'], fonte: 'x1' },
        { de: 'Exemplo: fio 2', trouxe: ['Exemplo: um calendário'], fonte: 'x2' }
      ]
    } },
    potencia: { dominio: 'filosofia', era: 'agora', args: {
      acontecimentos: ['Exemplo: um amigo ligou', 'Exemplo: perdi o ônibus', 'Exemplo: terminei um desenho', 'Exemplo: uma conversa difícil', 'Exemplo: dormi bem'],
      quadros: 12,
      rotulos: { mais: 'Exemplo: mais potência', menos: 'Exemplo: menos potência' },
      pergunta: 'Exemplo: e se este dia voltasse, igual, de novo e de novo?'
    } },
    lentes: { dominio: 'fe', era: 'moderna', args: {} },
    'dois-lados': { dominio: 'fe', era: 'cidades', args: {
      esquerda: { titulo: 'Exemplo: lado A', itens: [
        { rotulo: 'Exemplo: o rio', texto: 'Exemplo: sobe todo ano, mais ou menos na mesma época.' },
        { rotulo: 'Exemplo: a morte', texto: 'Exemplo: uma viagem com julgamento no fim.' },
        { rotulo: 'Exemplo: o rei', texto: 'Exemplo: um deus vivo.' }
      ] },
      direita: { titulo: 'Exemplo: lado B', itens: [
        { rotulo: 'Exemplo: o rio', texto: 'Exemplo: enche sem aviso e pode arrasar a cidade.' },
        { rotulo: 'Exemplo: a morte', texto: 'Exemplo: uma casa de poeira para todos.' },
        { rotulo: 'Exemplo: o rei', texto: 'Exemplo: um servo dos deuses.' }
      ] },
      pontes: ['Exemplo: nos dois lados o templo também guarda o grão.', 'Exemplo: nos dois lados se escreve para lembrar.'],
      fonte: 'x1'
    } },
    arvore: { dominio: 'letras', era: 'origens', args: {
      raiz: { nome: 'Exemplo: a raiz', filhos: [
        { nome: 'Exemplo: ramo 1', filhos: [
          { nome: 'Exemplo: galho 1a', filhos: [{ nome: 'Exemplo: folha 1' }, { nome: 'Exemplo: folha 2' }, { nome: 'Exemplo: folha 3' }] },
          { nome: 'Exemplo: galho 1b' }
        ] },
        { nome: 'Exemplo: ramo 2', no: 'latim-romances', filhos: [
          { nome: 'Exemplo: galho 2a', no: 'galego-portugues', filhos: [{ nome: 'Exemplo: folha 4' }, { nome: 'Exemplo: folha 5' }] },
          { nome: 'Exemplo: galho 2b' }, { nome: 'Exemplo: galho 2c' }
        ] },
        { nome: 'Exemplo: ramo 3', filhos: [{ nome: 'Exemplo: galho 3a' }, { nome: 'Exemplo: galho 3b' }] }
      ] },
      fonte: 'x1'
    } },
    'passo-a-passo': { dominio: 'filosofia', era: 'mestres', args: {
      passos: [
        { titulo: 'Exemplo: primeiro', texto: 'Exemplo: uma ideia começa com uma pergunta simples.' },
        { titulo: 'Exemplo: segundo', texto: 'Exemplo: a resposta de sempre não aguenta a pergunta.' },
        { titulo: 'Exemplo: terceiro', texto: 'Exemplo: aparece uma distinção nova.' },
        { titulo: 'Exemplo: quarto', texto: 'Exemplo: e ela muda o que a gente vê.' }
      ]
    } }
  };
  // as cenas da volta 2 (aprendiz/pecas/teste/banco2.js, carregado antes deste arquivo): também são EXEMPLOS
  var V2 = window.APRENDIZ_BANCO2 || null;
  try {
    if (V2) {
      Object.keys(V2.ex || {}).forEach(function (k) { EX[k] = V2.ex[k]; });
      UNIDADE.fontes = UNIDADE.fontes.concat(V2.fontes || []);
    }
  } catch (e) { V2 = null; }
  var ORDEM = ['tocha', 'boi-vira-a', 'cinco-vozes', 'caverna', 'tres-janelas', 'palavra-viaja', 'correntes', 'tres-raizes', 'potencia', 'lentes', 'dois-lados', 'arvore', 'passo-a-passo']
    .concat(V2 && Array.isArray(V2.ordem) ? V2.ordem : []);

  // ---------- consulta ----------
  var q = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; }); } catch (e) {}
  if (q.tema === 'escuro') document.documentElement.setAttribute('data-theme', 'dark');
  else if (q.tema === 'claro') document.documentElement.setAttribute('data-theme', 'light');
  if (q.reduzido === '1') U.reduz = true;
  var nome = U.idOk(q.p) ? q.p : '';

  var tit = document.getElementById('banco-tit'), aviso = document.getElementById('banco-aviso');
  var nav = document.getElementById('banco-nav'), alvo = document.getElementById('p'), extra = document.getElementById('banco-extra');
  var palco = document.getElementById('palco');

  // navegação entre as peças (mantém tema, movimento e vazio)
  try {
    ORDEM.forEach(function (n) {
      var p = []; p.push('p=' + n);
      if (q.tema) p.push('tema=' + encodeURIComponent(q.tema));
      if (q.reduzido) p.push('reduzido=1');
      if (q.vazio) p.push('vazio=1');
      nav.appendChild(h('a', { href: '?' + p.join('&'), class: 'chip', 'aria-current': n === nome ? 'page' : null }, n));
    });
  } catch (e) {}

  if (!nome) {
    tit.textContent = 'Peças';
    extra.appendChild(h('p', { class: 'banco-ajuda' }, 'Escolha uma peça acima. Na consulta: tema=claro ou escuro, reduzido=1 (sem movimento), vazio=1 (sem args), u=<unidade> (args de verdade).'));
    document.body.setAttribute('data-pronto', '1');
    return;
  }

  tit.textContent = nome;
  var ex = EX[nome] || { args: {} };
  palco.setAttribute('data-dominio', ex.dominio || 'filosofia');
  palco.setAttribute('data-era', ex.era || 'mestres');

  function pronto(info) {
    try {
      if (info) extra.appendChild(info);
      document.body.setAttribute('data-pronto', '1');
    } catch (e) { document.body.setAttribute('data-pronto', '1'); }
  }
  function monta(args, unidade, atlas) {
    var ctx = { atlas: atlas || null, unidade: unidade || null };
    var t0 = Date.now();
    return A.montaPeca(alvo, nome, args, ctx).then(function () {
      var vazia = alvo.classList.contains('vazia');
      document.body.setAttribute('data-vazia', vazia ? '1' : '0');
      var det = h('details', { class: 'banco-args' }, h('summary', null, 'Ver os args usados'), h('pre', null, JSON.stringify(args, null, 2)));
      pronto(h('div', null,
        vazia ? h('p', { class: 'banco-ajuda' }, 'A peça ficou vazia e some (classe .vazia).') : null,
        h('p', { class: 'banco-ajuda' }, 'Montada em ' + (Date.now() - t0) + ' ms' + (U.reduz ? ', com movimento reduzido.' : '.')),
        det));
    });
  }

  var pAtlas = A.dados('atlas').catch(function () { return null; });
  if (U.idOk(q.u)) {
    // args de verdade, de uma unidade publicada
    Promise.all([pAtlas, A.dados('u/' + q.u)]).then(function (r) {
      var u = r[1], args = null;
      (u.sessoes || []).some(function (s) {
        return (s.blocos || []).some(function (b) { if (b && b.t === 'peca' && b.peca === nome) { args = b.args || {}; return true; } return false; });
      });
      if (args == null) { aviso.hidden = false; aviso.textContent = 'A unidade ' + q.u + ' não usa a peça ' + nome + '.'; pronto(); return; }
      aviso.hidden = false; aviso.textContent = 'Args da unidade ' + q.u + '.';
      palco.setAttribute('data-dominio', u.dominio || 'filosofia');
      return monta(args, u, r[0]);
    }).catch(function (e) { alvo.textContent = 'Erro: ' + (e && e.message); pronto(); });
    return;
  }

  aviso.hidden = false;
  aviso.textContent = q.vazio === '1'
    ? 'Sem args: a peça deve mostrar só o desenho, sem nenhum dado, ou sumir.'
    : 'Dados de EXEMPLO, só para testar o desenho. Não são conteúdo conferido: cada número, data, letra e etimologia de verdade vem da pesquisa, com fonte.';
  // as fotos de exemplo (buda-muda) são mídias publicadas: vêm de midias.json, com o crédito delas
  var pMidias = V2 && V2.imagens && V2.imagens.length ? A.dados('midias').catch(function () { return null; }) : Promise.resolve(null);
  Promise.all([pAtlas, pMidias]).then(function (r) {
    var atlas = r[0], midias = r[1];
    var args = q.vazio === '1' ? {} : JSON.parse(JSON.stringify(ex.args || {}));
    var unidade = q.vazio === '1' ? null : JSON.parse(JSON.stringify(UNIDADE));
    if (unidade) unidade.dominio = ex.dominio || unidade.dominio;
    try {
      if (unidade && midias) unidade.midias = { filmes: [], livros: [], videos: [], imagens: (midias.imagens || []).filter(function (i) { return V2.imagens.indexOf(i.id) >= 0; }) };
    } catch (e) {}
    return monta(args, unidade, atlas);
  }).catch(function (e) { alvo.textContent = 'Erro: ' + (e && e.message); pronto(); });
})();
