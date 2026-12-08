// Cena "frase-inteira" (U28, Com Marx): a frase famosa aparece sozinha, do jeito que costuma andar por aí. As outras
// frases do mesmo parágrafo estão no lugar delas, mas escondidas: viram faixas vazias, do tamanho que têm nesta
// tradução, para que desde o começo se veja que a frase é um pedaço de algo maior. A cada passo entra uma frase
// vizinha (as mais perto da famosa primeiro; no empate, a de antes) e uma linha diz o que mudou no sentido (a "nota"
// da frase que entrou). No fim: o parágrafo inteiro, com a famosa marcada, a obra, a parte, o tradutor, a fonte e as
// perguntas. A frase sozinha nunca fica na tela sem o aviso de que é um pedaço e sem o botão que a completa.
// A peça NÃO inventa frase, nota, obra, tradutor nem número: tudo vem dos args (a conta "2 de 6" é só das frases dadas).
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "frases": [                                          (de 3 a 8, na ordem do parágrafo; frase sem texto não entra)
//       { "texto": "uma frase do parágrafo, na tradução citada",
//         "nota": "o que muda no sentido quando ela entra (opcional; a famosa não precisa)" } ],
//     "famosa": 2,                                         (índice, a partir de 0, da frase famosa em "frases")
//     "obra": "título da obra",                            (obrigatório)
//     "onde": "a parte, o lugar e o ano da publicação",   (opcional, mas pedido pelo desenho)
//     "tradutor": "quem traduziu",                         (obrigatório quando o texto é tradução; a regra é do teste)
//     "fonte": "id de fonte da unidade",                   (obrigatório)
//     "perguntas": ["texto", "texto"],                     (opcional; até 3, aparecem no fim)
//     "ordem": [3, 1, 0, 4]                                (opcional: a ordem em que as outras frases entram, por índice
//                                                           de "frases"; tem de trazer todas menos a famosa, uma vez cada)
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "frases": [ { "texto": "Exemplo: uma frase de antes.", "nota": "Exemplo: o que muda." },
//                 { "texto": "Exemplo: outra frase de antes.", "nota": "Exemplo: o que muda." },
//                 { "texto": "Exemplo: a frase famosa." },
//                 { "texto": "Exemplo: a frase de depois.", "nota": "Exemplo: o que muda." } ],
//     "famosa": 2, "obra": "Exemplo: uma obra", "onde": "Exemplo: a introdução, 1844", "tradutor": "Exemplo: quem traduziu",
//     "fonte": "s1", "perguntas": ["Exemplo: uma pergunta?", "Exemplo: outra pergunta?"] }
// Sem três frases válidas, sem a famosa, sem obra ou sem fonte, a peça não desenha nada (a casca a esconde).
// Movimento reduzido: nasce com o parágrafo inteiro e a famosa marcada; "Ver de novo, frase a frase" refaz os passos
// sem transição. Computador: o parágrafo à esquerda e, ao lado, o que mudou a cada passo. Celular: um embaixo do outro.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function trecho(t, n) {
    if (t.length <= n) return t;
    var c = t.slice(0, n), sp = c.lastIndexOf(' ');
    return (sp > n * 0.6 ? c.slice(0, sp) : c).replace(/[,;:.]$/, '') + '…';
  }

  APRENDIZ.peca('frase-inteira', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, reduz = !!U.reduz, uid = 'pc-fi-' + (++serie);

    // ---------- as frases ----------
    var frases = [], famosa = -1, deOrig = {};
    try {
      var fam = typeof args.famosa === 'number' && isFinite(args.famosa) ? Math.round(args.famosa) : -1;
      (Array.isArray(args.frases) ? args.frases.slice(0, 8) : []).forEach(function (f, i) {
        try {
          var t = typeof f === 'string' ? limpaT(f, 900) : limpaT(f && f.texto, 900);
          if (!t) return;
          if (i === fam) famosa = frases.length;
          deOrig[i] = frases.length;
          frases.push({ texto: t, nota: f && typeof f === 'object' ? limpaT(f.nota, 420) : '' });
        } catch (e) { /* uma frase estragada não derruba o parágrafo */ }
      });
    } catch (e) { frases = []; }
    var obra = limpaT(args.obra, 180);
    if (frases.length < 3 || famosa < 0 || !obra || typeof args.fonte !== 'string' || !args.fonte) return;
    var n = frases.length, onde = limpaT(args.onde, 160), tradutor = limpaT(args.tradutor, 160);
    var perguntas = (Array.isArray(args.perguntas) ? args.perguntas : []).map(function (p) { return limpaT(p, 300); }).filter(Boolean).slice(0, 3);

    // a ordem em que as vizinhas entram
    var outras = [];
    for (var i = 0; i < n; i++) if (i !== famosa) outras.push(i);
    var ordem = outras.slice().sort(function (a, b) { return Math.abs(a - famosa) - Math.abs(b - famosa) || a - b; });
    try {
      if (Array.isArray(args.ordem)) {
        var dada = args.ordem.map(function (x) { return deOrig[x]; }).filter(function (x) { return x != null && x !== famosa; });
        var sem = dada.filter(function (x, k) { return dada.indexOf(x) === k; });
        if (sem.length === outras.length) ordem = sem;
      }
    } catch (e) {}
    var m = ordem.length;
    var k = reduz ? m : 0;           // quantas vizinhas já entraram
    var f = fonteDe(dados, args.fonte);

    // ---------- estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-fi' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Uma frase famosa costuma andar sozinha. Devolva a ela, uma a uma, as frases que estavam ao lado no mesmo parágrafo e veja o que muda no sentido.'));

    var par = h('p', { class: 'pc-fi-par', id: uid + '-par' });
    var spans = frases.map(function (fr, j) {
      // já nasce escondida (sem transição na primeira pintura)
      var oculta = j !== famosa && ordem.indexOf(j) >= k;
      var sp = h('span', { class: 'pc-fi-f' + (j === famosa ? ' pc-fi-fam' : '') + (oculta ? ' pc-fi-vaga' : ''), 'data-i': String(j), 'aria-hidden': oculta ? 'true' : null }, fr.texto);
      if (j > 0) par.appendChild(document.createTextNode(' '));
      par.appendChild(sp);
      return sp;
    });
    var falta = h('p', { class: 'so-leitor', 'aria-live': 'off' });
    var cita = h('p', { class: 'pc-fi-cita' },
      h('span', { class: 'pc-fi-obra' }, obra),
      onde ? h('span', null, ' · ' + onde) : null,
      tradutor ? h('span', null, ' · Tradução: ' + tradutor) : null);
    var folha = h('div', { class: 'pc-fi-folha' },
      h('p', { class: 'pc-c-k' }, 'O parágrafo'),
      par, falta, cita,
      f ? U.fonte(f.titulo || 'fonte', f.url) : null);

    var conta = h('p', { class: 'pc-fi-conta num' });
    var mapa = h('div', { class: 'pc-fi-mapa', 'aria-hidden': 'true' });
    var marcas = frases.map(function (fr, j) {
      var mk = h('span', { class: 'pc-fi-mk' + (j === famosa ? ' pc-fi-mk-fam' : '') });
      mk.style.setProperty('flex-grow', String(Math.max(1, fr.texto.length)));
      mapa.appendChild(mk);
      return mk;
    });
    var btVolta = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { if (k > 0) { k--; atualiza(); U.anuncia('Saiu uma frase. Na tela: ' + (k + 1) + ' de ' + n + '.'); } } }, '‹ Voltar');
    var btProx = h('button', { type: 'button', class: 'pc-c-bt pc-fi-pri', onclick: function () { passo(); } }, 'Pôr a frase vizinha');
    var btTudo = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { k = m; atualiza(); U.anuncia('O parágrafo inteiro está na tela.'); try { btDeNovo.focus({ preventScroll: true }); } catch (e) {} } }, 'O parágrafo inteiro');
    var btDeNovo = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { k = 0; atualiza(); U.anuncia('De novo, a frase sozinha. Ela é 1 de ' + n + ' frases do parágrafo.'); try { btProx.focus({ preventScroll: true }); } catch (e) {} } }, reduz ? 'Ver de novo, frase a frase' : 'Recomeçar pela frase sozinha');
    var ctl = h('div', { class: 'pc-c-ctl pc-fi-ctl' }, btVolta, btProx, btTudo, btDeNovo);
    var sozinha = h('p', { class: 'pc-fi-sozinha' });
    var notas = h('ol', { class: 'pc-fi-notas', 'aria-label': 'O que mudou a cada frase que entrou' });
    var fim = h('div', { class: 'pc-fi-fim' });
    var painel = h('div', { class: 'pc-fi-painel' }, conta, mapa, ctl, sozinha, notas, fim);
    raiz.appendChild(h('div', { class: 'pc-fi-g' }, folha, painel));
    el.appendChild(raiz);

    function passo() {
      if (k >= m) return;
      k++;
      var j = ordem[k - 1], fr = frases[j];
      atualiza(true);
      U.anuncia('Entrou a frase ' + (j + 1) + ' de ' + n + ', ' + (j < famosa ? 'de antes' : 'de depois') + ' da famosa: ' + fr.texto + (fr.nota ? ' O que muda: ' + fr.nota : ''));
      if (k >= m) { try { btDeNovo.focus({ preventScroll: true }); } catch (e) {} }
    }

    function visivel(j) { return j === famosa || ordem.indexOf(j) < k; }

    function atualiza(entrou) {
      try {
        var nova = entrou && k > 0 ? ordem[k - 1] : -1;
        spans.forEach(function (sp, j) {
          var v = visivel(j);
          sp.classList.toggle('pc-fi-vaga', !v);
          sp.classList.toggle('pc-fi-nova', j === nova);
          if (v) sp.removeAttribute('aria-hidden'); else sp.setAttribute('aria-hidden', 'true');
          marcas[j].classList.toggle('pc-fi-mk-on', v);
        });
        var vis = k + 1;
        falta.textContent = vis < n ? 'Faltam ' + (n - vis) + ' frases deste parágrafo; elas ainda não entraram.' : '';
        conta.textContent = 'Na tela: ' + vis + ' de ' + n + ' frases do parágrafo';
        btVolta.disabled = k === 0;
        btProx.hidden = k >= m;
        btTudo.hidden = k >= m;
        btDeNovo.hidden = k === 0;
        if (k < m) btProx.textContent = ordem[k] < famosa ? 'Pôr a frase de antes' : 'Pôr a frase de depois';

        sozinha.hidden = k > 0;
        sozinha.textContent = 'Assim ela é a frase que todo mundo cita. Mas é só 1 de ' + n + ' frases do mesmo parágrafo. As faixas vazias guardam o lugar das outras, do tamanho que elas têm nesta tradução.';

        U.limpa(notas);
        notas.hidden = k === 0;
        for (var p = 0; p < k; p++) {
          var j = ordem[p], fr = frases[j];
          notas.appendChild(h('li', { class: 'pc-fi-nota' + (j === nova && !reduz ? ' pc-c-sobe' : '') + (p === k - 1 ? ' pc-fi-ult' : '') },
            h('p', { class: 'pc-fi-nk' }, 'Entrou a frase ' + (j + 1) + ', ' + (j < famosa ? 'de antes' : 'de depois')),
            h('p', { class: 'pc-fi-nt' }, '“' + trecho(fr.texto, 90) + '”'),
            fr.nota ? h('p', { class: 'pc-fi-nn' }, h('span', { class: 'pc-fi-nn-k' }, 'O que muda: '), fr.nota) : null));
        }

        U.limpa(fim);
        fim.hidden = k < m;
        if (k >= m) {
          fim.appendChild(h('p', { class: 'pc-c-k' }, 'Agora o parágrafo inteiro'));
          fim.appendChild(h('p', { class: 'pc-fi-fim-t' }, 'A frase famosa é a marcada. Ela continua dizendo o que dizia, mas agora dá para ver de onde vem e para onde vai.'));
          if (perguntas.length) {
            fim.appendChild(h('p', { class: 'pc-c-k pc-fi-pk' }, 'Para pensar'));
            fim.appendChild(h('ul', { class: 'pc-fi-perg' }, perguntas.map(function (q) { return h('li', null, q); })));
          }
        }
        raiz.classList.toggle('pc-fi-todas', k >= m);
      } catch (e) { if (window.console) console.warn('frase-inteira:', e && e.message); }
    }

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 720); });
    atualiza();

    // gêmeo em texto
    raiz.appendChild(U.tabela('Ver o parágrafo em lista', ['Nº', 'Frase', 'O que muda quando ela entra'],
      frases.map(function (fr, j) { return [String(j + 1) + (j === famosa ? ' (a famosa)' : ''), fr.texto, j === famosa ? '' : fr.nota]; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'As frases, a ordem delas e a tradução são as da obra citada. As notas sobre o que muda são do Aprendiz, não da obra.'));
  });
})();
