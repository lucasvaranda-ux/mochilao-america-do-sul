// Aprendiz: Sobre (#/sobre), que o Mais chama de "Como funciona". No topo, as palavras do Aprendiz
// (A.app.palavras). Depois, as leituras assumidas, como o Aprendiz confere (graus, tipos de
// afirmação, traços das conexões), o que ele ainda não cobre, o que fica no aparelho, e os créditos
// (imagens, mapa, letras). No computador: índice, texto e créditos lado a lado.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  function app() { return A.app || {}; }
  function UI() { return A.unidadeUI || {}; }
  function txt(t) { return t == null ? '' : String(t); }
  function cada(l, fn) { (l || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { /* nada */ } }); }

  var SECOES = [
    ['palavras', 'As palavras do Aprendiz'],
    ['o-que-e', 'O que é'],
    ['leituras', 'Leituras assumidas'],
    ['confere', 'Como o Aprendiz confere'],
    ['fios', 'Os fios'],
    ['fe', 'Fé, com cuidado'],
    ['falta', 'O que ainda não cobre'],
    ['aparelho', 'O que fica no aparelho'],
    ['creditos', 'Créditos']
  ];

  function sec(id, titulo, filhos) {
    return h('section', { class: 'sb-sec', id: 'sb-' + id, 'aria-labelledby': 'sb-' + id + '-t' }, h('h2', { id: 'sb-' + id + '-t', tabindex: '-1' }, titulo), filhos);
  }
  function lista(itens) { return h('ul', null, itens.map(function (t) { return h('li', null, t); })); }

  var EXTENSO = ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete'];
  /** "As quatro voltas estão abertas." (ou quantas estiverem), dito a partir de trilha.json */
  function abertasTxt(voltas) {
    var ab = voltas.filter(function (v) { return v.aberta; }).length, tot = voltas.length;
    if (!tot) return 'A trilha está sendo escrita.';
    if (ab === tot) return tot === 1 ? 'A volta está aberta.' : 'As ' + (EXTENSO[tot] || tot) + ' voltas estão abertas.';
    return (ab === 1 ? 'Uma volta está aberta' : (EXTENSO[ab] || ab).replace(/^./, function (c) { return c.toUpperCase(); }) + ' voltas estão abertas') + ', de ' + tot + '.';
  }
  /** a primeira e a última unidade de uma volta, pelos dados: "A U35, "…", é a porta, e a U48, "…", fecha a volta." */
  function portaEFim(v, atlas) {
    var us = (atlas.unidades || []).filter(function (u) { return u && (v.unidades || []).indexOf(u.id) >= 0; });
    var pri = us[0], ult = us.length > 1 ? us[us.length - 1] : null;
    if (!pri) return '';
    return ' A U' + pri.n + ', "' + txt(pri.titulo) + '", é a porta' + (ult ? ', e a U' + ult.n + ', "' + txt(ult.titulo) + '", fecha a volta.' : '.');
  }
  function texto(atlas) {
    var graus = atlas.graus || {};
    var tipos = atlas.tipos_afirmacao || {};
    var tracos = atlas.tracos || {};
    var tiposCx = atlas.tipos_conexao || {};
    var porTraco = {};
    Object.keys(tiposCx).forEach(function (k) { var t = tiposCx[k].traco; (porTraco[t] = porTraco[t] || []).push(tiposCx[k].nome); });
    var voltas = (atlas.trilha && atlas.trilha.voltas) || [];
    var col = h('article', { class: 'sb-texto leitura-col' });
    col.appendChild(h('p', { class: 'k' }, 'Sobre'));
    col.appendChild(h('h1', null, 'Um atlas com uma trilha por cima'));
    // "Como funciona" (no Mais) cai aqui: primeiro uma explicação curta de cada palavra, depois o resto
    if (app().listaPalavras) {
      col.appendChild(sec('palavras', 'As palavras do Aprendiz', [
        h('p', null, 'O atlas é o mapa de tudo. A trilha é um caminho sugerido por cima dele. Nada fica trancado: você pode seguir a trilha ou entrar por qualquer nome.'),
        app().listaPalavras()
      ]));
    }
    col.appendChild(sec('o-que-e', 'O que é', [
      h('p', null, 'O Aprendiz junta filosofia, fé, arte, história, línguas e lugares no mesmo mapa. O atlas mostra quando, onde e o quê. A trilha sugere uma ordem, em voltas. Os fios ligam uma coisa à outra.'),
      h('p', null, 'A trilha anda em espiral. ' + (voltas[0] ? 'A volta 1, "' + txt(voltas[0].titulo) + '", entrega o mapa inteiro cedo, com ' + (voltas[0].unidades || []).length + ' unidades.' : '') + ' As voltas seguintes voltam aos mesmos lugares com outras perguntas. O preço: a volta 1 é rasa de propósito.'),
      voltas.length > 1 ? lista(voltas.map(function (v) {
        var nU = (v.unidades || []).length, nP = (v.previstas || []).length;
        return h('span', null, h('strong', null, 'Volta ' + v.n + ', "' + txt(v.titulo) + '"'), (v.pergunta ? ': ' + txt(v.pergunta) : '') + ' ' + nU + (nU === 1 ? ' unidade' : ' unidades') + (nP ? ' no ar' : '') + '.' +
          (v.n === 3 ? ' Sete teorias do porquê, uma por unidade (Marx, Weber, Durkheim, Otto e Eliade, Geertz, Harris, Boyer), olham os mesmos quatro casos: o terreiro de Umbanda, a Reforma, a vaca sagrada e John Frum, em Tanna. A voz de quem pratica vem primeiro, e nenhuma teoria ganha. A U34, a última desta volta, leva de novo à primeira unidade.' : '') +
          (v.n === 4 ? ' É um caminho sugerido entre os verbetes, as páginas de estudo de cada ponto do atlas, que também abrem sozinhas, pela busca ou pela Estante.' + portaEFim(v, atlas) : '') +
          (nP ? ' Mais ' + nP + ' unidades estão previstas: ' + v.previstas.map(txt).join('; ') + '.' : ''));
      })) : null,
      h('p', null, 'Cada unidade tem de 5 a 7 sessões de até 30 minutos: a porta (com uma aposta), o chão (onde e quando), as ideias, a lição de casa (um filme, um trecho de livro), o debate, a mão na massa e os fios. Nada fica trancado.')
    ]));
    col.appendChild(sec('leituras', 'Leituras assumidas', [
      h('p', null, 'Algumas palavras do pedido podiam ser lidas de mais de um jeito. Estas foram as escolhas. Todas podem ser trocadas sem refazer o resto.'),
      lista([
        h('span', null, h('strong', null, '"Clóvis de Morais"'), ' foi lido como Clóvis de Barros Filho, professor e filósofo brasileiro. Só a última unidade da volta 1 e um ponto do atlas dependem disso.'),
        h('span', null, h('strong', null, '"Formas mais constritas" de fé'), ' foram lidas nos dois sentidos: as fechadas (de iniciação, de segredo, de poucos) e as estritas (de regra dura sobre a vida). O atlas tem as duas, e a volta 2 abre com elas: O segredo e A regra.'),
        h('span', null, h('strong', null, '"Teorias do porquê"'), ' viraram seis lentes lado a lado, sempre na mesma ordem: a tradição sobre si, história, antropologia, sociologia, ecologia e economia, ciência cognitiva. A voz da tradição vem primeiro. Cada lente traz o que ela não explica. Nenhuma fecha a questão. Na volta 3, cada uma das sete teorias se liga a uma dessas seis (sociologia e ecologia aparecem duas vezes, de propósito).')
      ])
    ]));
    var g = h('dl', { class: 'sb-graus' });
    ['alta', 'media', 'baixa'].forEach(function (k) {
      var gr = graus[k] || {};
      g.appendChild(h('dt', null, k === 'alta' ? h('span', null, 'Sem marca') : h('span', { class: 'selo ' + k }, txt(gr.rotulo))));
      g.appendChild(h('dd', null, k === 'alta' ? 'A fonte confirma o que está escrito.' : txt(gr.sobre) + '.'));
    });
    var ta = h('dl', { class: 'sb-graus' });
    Object.keys(tipos).forEach(function (k) {
      var t = tipos[k];
      ta.appendChild(h('dt', null, k === 'fato' ? h('strong', null, 'Fato') : h('span', { class: 'selo leitura' }, txt(t.nome))));
      ta.appendChild(h('dd', null, k === 'fato' ? 'Data, lugar, quem escreveu o quê. Confere-se como num livro de história.' :
        k === 'leitura' ? 'O que um autor quis dizer, ou por que algo é como é. Sempre com o nome de quem lê.' :
        k === 'tradicao' ? 'O que a tradição conta de si mesma. Ao lado, quando difere, o que a pesquisa histórica diz.' :
        'Onde há discussão. Os dois lados aparecem, cada um com a sua fonte.'));
    });
    col.appendChild(sec('confere', 'Como o Aprendiz confere', [
      h('p', null, 'Toda afirmação traz a fonte e um grau, como no estudo do Egito. A pesquisa e a conferência são feitas em rodadas separadas: quem confere abre cada endereço e pergunta se a fonte diz isso mesmo.'),
      g,
      h('p', null, 'Filosofia e fé não são só fatos. Por isso cada afirmação também tem um tipo:'),
      ta,
      h('p', null, 'Wikipedia e Wikidata servem de pista, nunca de fonte final. Vídeos entram só depois de passar pela checagem do próprio YouTube (oEmbed); o trecho indicado sem ter sido assistido aparece como "conferido em parte".')
    ]));
    var ul = h('ul', { class: 'sb-tracos' });
    Object.keys(tracos).forEach(function (t) {
      var ex = (porTraco[t] || []).slice(0, 4).join('; ');
      ul.appendChild(h('li', null, UI().traco ? UI().traco(Object.keys(tiposCx).filter(function (k) { return tiposCx[k].traco === t; })[0], atlas) : null, h('span', null, h('strong', null, txt(tracos[t])), ex ? ': ' + ex : '')));
    });
    col.appendChild(sec('fios', 'Os fios', [
      h('p', null, 'Uma conexão liga dois pontos do atlas. Cada uma tem um tipo, e o tipo dá o traço:'),
      ul,
      h('p', null, 'Há dois tipos de base. ', h('strong', null, 'História documentada'), ' exige fonte. ', h('span', { class: 'selo leitura' }, 'leitura do Aprendiz'), ' é uma aproximação nossa: é bem-vinda para treinar o olho, mas nunca aparece como fato. Parecido não quer dizer parente: ligações por forma, por mesma pergunta ou por terem vivido na mesma época dizem "sem contato provado".')
    ]));
    col.appendChild(sec('fe', 'Fé, com cuidado', [
      lista([
        'Em toda unidade de fé, a tradição fala de si primeiro, com o mesmo espaço das outras lentes.',
        'Usamos os nomes e termos que a própria tradição usa, com fonte.',
        'Vídeos e livros de fé vêm em par: uma voz de dentro e uma de fora.',
        'Nada de segredo de rito, foto de iniciação ou de pessoa em transe, mesmo com licença livre.',
        'As unidades do Atlântico negro e da Umbanda vão ao ar com o aviso "ainda não lida por alguém de terreiro". Outras unidades de fé, e todas as da volta 3, dizem quem ainda precisa lê-las. Essas leituras estão pedidas.',
        'Nenhum objeto sagrado secreto, nenhuma foto de povos aborígenes e nenhuma imagem figurativa do Profeta.',
        'A página nunca supõe a fé de quem lê, nem diz qual posição preferir.'
      ])
    ]));
    col.appendChild(sec('falta', 'O que ainda não cobre', [
      h('p', null, abertasTxt(voltas) + ' Ficam para depois:'),
      lista([].concat(voltas.filter(function (v) { return v.aberta && (v.previstas || []).length; }).map(function (v) { var nU = (v.unidades || []).length; return 'As outras ' + v.previstas.length + ' unidades da volta ' + v.n + ' (por enquanto, ela tem ' + (nU === 1 ? 'só a porta' : nU + ' unidades') + ').'; }), [
        'Texto e fonte dos pontos do atlas que aparecem esmaecidos ("ainda por abrir"). Buracos conhecidos: Sudeste Asiático, novas religiões, a psicanálise como lente.',
        'A leitura das unidades marcadas "ainda não lida por…", a começar pelas 8 e 9, por alguém de terreiro.',
        'Fronteiras históricas no mapa, ano a ano.',
        'Perguntar ao vivo a uma IA ("ligue estes dois"). Sem isso, as conexões são as escritas e conferidas.',
        'Levar o progresso de um aparelho a outro sem arquivo.',
        'Mais brinquedos: mapa mudo, adivinhe a era, só um tema.'
      ]))
    ]));
    col.appendChild(sec('aparelho', 'O que fica no aparelho', [
      h('p', null, 'Sessões feitas, cartões, notas, apostas, respostas e fios ficam só neste aparelho e neste navegador. Nada vai para um servidor. Para levar a outro aparelho, use Caderno › Guardar e levar.'),
      h('p', null, 'Os vídeos só carregam quando você toca em "Ver aqui". Até lá, nenhum pedido vai ao YouTube. Depois, o YouTube passa a saber que você assistiu.'),
      h('p', null, 'O site não aparece nos buscadores. As letras vêm do Google Fonts; sem internet, entram as do aparelho.'),
      h('p', null, h('a', { href: '#/caderno?s=guardar', 'data-ir': 'caderno?s=guardar' }, 'Ir para Guardar e levar →'))
    ]));
    return col;
  }

  function creditos(atlas, midias) {
    var col = h('aside', { class: 'sb-creditos', id: 'sb-creditos', 'aria-labelledby': 'sb-creditos-t' }, h('h2', { id: 'sb-creditos-t', tabindex: '-1' }, 'Créditos'));
    col.appendChild(h('p', { class: 'k' }, 'Mapa'));
    col.appendChild(h('p', { class: 'pequeno' }, 'Terra e rios desenhados a partir do Natural Earth (escala 1:110 milhões, domínio público), na projeção Equal Earth. Sem fronteiras de países: serve para situar, não para medir.'));
    col.appendChild(h('p', { class: 'k' }, 'Letras'));
    col.appendChild(h('p', { class: 'pequeno' }, 'Fraunces e Plus Jakarta Sans, pelo Google Fonts (licença SIL Open Font).'));
    col.appendChild(h('p', { class: 'k' }, 'Filmes'));
    col.appendChild(h('p', { class: 'pequeno' }, 'Cartaz e onde assistir vêm do Whatch, que usa o TMDB e o JustWatch. Sem dado, o cartaz é desenhado e aparece "sem informação de onde assistir".'));
    col.appendChild(h('p', { class: 'k' }, 'Imagens'));
    var ims = ((midias && midias.imagens) || []).filter(function (im) { return app().exemplo || !/^i-u00-/.test(im.id); });
    if (!ims.length) col.appendChild(h('p', { class: 'pequeno fraco' }, 'As imagens entram com as unidades. Só domínio público, CC0, CC BY ou CC BY-SA, cada uma com autor, licença e página.'));
    else {
      var ul = h('ul', { class: 'sb-cred-l' });
      cada(ims, function (im) { ul.appendChild(h('li', null, h('strong', null, txt(im.legenda) || txt(im.alt)), ' ', UI().credito ? UI().credito(im) : txt(im.autor))); });
      col.appendChild(ul);
    }
    col.appendChild(h('p', { class: 'k' }, 'Ideias e conteúdo'));
    col.appendChild(h('p', { class: 'pequeno' }, 'As fontes de cada afirmação estão no fim de cada unidade. As cenas animadas e os desenhos foram feitos para o Aprendiz.'));
    return col;
  }

  function indice() {
    var nav = h('nav', { class: 'sb-indice', 'aria-label': 'Nesta página' }, h('p', { class: 'k' }, 'Nesta página'));
    var ol = h('ol');
    SECOES.forEach(function (s) {
      ol.appendChild(h('li', null, h('a', { href: '#/sobre', onclick: function (ev) { ev.preventDefault(); var alvo = document.getElementById('sb-' + s[0]); if (alvo) { alvo.scrollIntoView({ behavior: U.reduz ? 'auto' : 'smooth', block: 'start' }); var t = alvo.querySelector('h2'); if (t) t.focus({ preventScroll: true }); } } }, s[1])));
    });
    nav.appendChild(ol);
    return nav;
  }

  function desenha(el, ctx, midias) {
    U.limpa(el);
    el.appendChild(h('div', { class: 'sb-grade' }, indice(), texto(ctx.atlas || {}), creditos(ctx.atlas || {}, midias)));
  }

  APRENDIZ.modo('sobre', {
    montar: function (el, ctx) {
      desenha(el, ctx, null);
      A.dados('midias').then(function (m) { if (!el.hidden) desenha(el, ctx, m); }, function () { /* créditos sem a lista de imagens */ });
    }
  });
})();
