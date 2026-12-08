// Cena "piscadela" (U32, Com Geertz): o mesmo desenho de um olho que se fecha, de três a cinco vezes igual. Sem contexto,
// todos têm a mesma legenda (a descrição fina). A pessoa acrescenta camadas de contexto (quem vê, o que houve antes,
// o combinado), uma de cada vez em todos ou só num olho, e a legenda de cada um muda quando o contexto dele está
// completo: tique, piscadela, imitação, ensaio (a descrição densa, de Ryle, que Geertz retoma). Depois, o mesmo exercício
// com um gesto descrito só em palavras, sem imagem de rito: um gesto, vários lugares, o que ele quer dizer em cada um.
// O olho é desenho do Aprendiz, igual em todos. Os contextos, os nomes e as leituras vêm dos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "fino": "texto (opcional): a descrição fina, igual para todos; sem ela, a cena usa 'Uma pálpebra desce e sobe.'",
//     "camadas": ["Quem vê", "O que houve antes", "O combinado"],   (opcional: o nome de cada camada, na ordem, até 4)
//     "leituras": [                                                   (3 a 5; a ordem é a dos olhos na tela)
//       { "id": "tique", "nome": "Tique", "contexto": ["texto da camada 1", "…"] (1 a 4),
//         "texto": "o que é, na descrição densa", "fonte": "id" (opcional; sem ela vale a fonte de cima) } ],
//     "fonte": "id",                                                  (a fonte da cena: Ryle, Geertz)
//     "depois": {                                                     (opcional: o gesto em palavras)
//       "gesto": "texto: o gesto descrito em palavras, sem imagem",
//       "leituras": [ { "onde": "texto curto", "quer_dizer": "texto", "fonte": "id" } ] (2 a 6) }
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "camadas": ["Quem vê", "O que houve antes"], "fonte": "s1",
//     "leituras": [ { "id": "tique", "nome": "Tique", "contexto": ["Exemplo.", "Exemplo."], "texto": "Exemplo." },
//                   { "id": "piscadela", "nome": "Piscadela", "contexto": ["Exemplo."], "texto": "Exemplo." },
//                   { "id": "imitacao", "nome": "Imitação", "contexto": ["Exemplo.", "Exemplo."], "texto": "Exemplo." } ],
//     "depois": { "gesto": "Exemplo: tirar o sapato.", "leituras": [ { "onde": "Exemplo", "quer_dizer": "Exemplo.", "fonte": "s2" } ] } }
// Leitura sem fonte (nem a dela nem a de cima) não entra; com menos de 2 leituras, a parte dos olhos some.
// Item do "depois" sem fonte não entra. Sem olhos e sem gesto, a peça some.
// Movimento reduzido: o olho não pisca sozinho; o botão "Fechar o olho" troca o desenho de uma vez.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var CONTA = 0;
  var NUM = ['', 'um', 'dois', 'três', 'quatro', 'cinco'];
  var NUM_O = ['', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco'];
  function txt(v) { return v == null ? '' : String(v).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function textos(v, n) { return lista(v).filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, n).map(function (x) { return x.trim(); }); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('piscadela', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var fonteG = typeof args.fonte === 'string' && args.fonte ? args.fonte : null;
    var olhos = lista(args.leituras).filter(function (l) {
      return l && txt(l.nome) && txt(l.texto) && textos(l.contexto, 4).length && (l.fonte || fonteG);
    }).slice(0, 5).map(function (l, i) {
      return { id: U.idOk(l.id) ? l.id : 'o' + i, nome: txt(l.nome), contexto: textos(l.contexto, 4), texto: txt(l.texto), fonte: l.fonte || fonteG, c: 0, pediu: false };
    });
    if (olhos.length < 2) olhos = [];
    var gesto = null;
    if (args.depois && typeof args.depois === 'object' && txt(args.depois.gesto)) {
      var gl = lista(args.depois.leituras).filter(function (x) { return x && txt(x.onde) && txt(x.quer_dizer) && x.fonte; }).slice(0, 6)
        .map(function (x) { return { onde: txt(x.onde), quer: txt(x.quer_dizer), fonte: x.fonte, aberta: false }; });
      if (gl.length) gesto = { texto: txt(args.depois.gesto), leituras: gl };
    }
    if (!olhos.length && !gesto) return;

    var reduz = !!U.reduz;
    var camadas = textos(args.camadas, 4);
    var fino = txt(args.fino) || 'Uma pálpebra desce e sobe.';
    var maxC = 0;
    olhos.forEach(function (o) { maxC = Math.max(maxC, o.contexto.length); });
    var fechado = false, uid = 'pc-pisc-' + (++CONTA);
    var n = olhos.length;

    var raiz = h('div', { class: 'pc-c pc-pisc' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    el.appendChild(raiz);

    // ---------- o olho (desenho do Aprendiz, igual em todos) ----------
    function olhoSvg(k) {
      var clip = uid + '-c' + k;
      var svg = s('svg', { viewBox: '0 0 120 80', class: 'pc-pisc-olho', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('defs', null, s('clipPath', { id: clip }, s('path', { d: 'M8 44Q60 4 112 44Q60 84 8 44Z' }))));
      svg.appendChild(s('rect', { x: 0, y: 0, width: 120, height: 80, rx: 14, class: 'pc-pisc-pele' }));
      svg.appendChild(s('path', { d: 'M20 16Q58 2 100 18', class: 'pc-pisc-sobr' }));
      var dentro = s('g', { 'clip-path': 'url(#' + clip + ')' });
      dentro.appendChild(s('path', { d: 'M8 44Q60 4 112 44Q60 84 8 44Z', class: 'pc-pisc-branco' }));
      dentro.appendChild(s('circle', { cx: 60, cy: 44, r: 15, class: 'pc-pisc-iris' }));
      dentro.appendChild(s('circle', { cx: 60, cy: 44, r: 6.5, class: 'pc-pisc-pupila' }));
      dentro.appendChild(s('circle', { cx: 55, cy: 39, r: 2.6, class: 'pc-pisc-brilho' }));
      var tampa = s('g', { class: 'pc-pisc-tampa' });
      tampa.appendChild(s('path', { d: 'M0 -60H120V44Q60 4 0 44Z', class: 'pc-pisc-palp' }));
      tampa.appendChild(s('path', { d: 'M8 44Q60 4 112 44', class: 'pc-pisc-borda' }));
      dentro.appendChild(tampa);
      svg.appendChild(dentro);
      svg.appendChild(s('path', { d: 'M8 44Q60 4 112 44Q60 84 8 44Z', class: 'pc-pisc-contorno' }));
      return svg;
    }

    // ---------- os olhos ----------
    var secOlhos = null, grade = null, status = null, btMais = null, btTira = null, btPisca = null, fimOlhos = null;
    if (olhos.length) {
      secOlhos = h('section', { class: 'pc-pisc-sec', 'aria-label': 'Os olhos' });
      raiz.appendChild(secOlhos);
      secOlhos.appendChild(h('p', { class: 'pc-c-instr' }, NUM_O[n] + ' olhos desenhados iguais, fazendo o mesmo movimento. Acrescente contexto e veja a legenda de cada um mudar.'));
      var ctl = h('div', { class: 'pc-c-ctl pc-pisc-ctl' });
      btMais = h('button', { type: 'button', class: 'pc-c-bt pc-pisc-pri', onclick: camada }, '+ Uma camada de contexto');
      btTira = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { tudo(0); } }, 'Tirar o contexto');
      var btTudo = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { tudo(maxC); } }, 'Mostrar tudo');
      btPisca = h('button', { type: 'button', class: 'pc-c-bt', onclick: pisca }, reduz ? 'Fechar o olho' : 'Piscar de novo');
      ctl.appendChild(btMais); ctl.appendChild(btTudo); ctl.appendChild(btTira); ctl.appendChild(btPisca);
      secOlhos.appendChild(ctl);
      status = h('p', { class: 'pc-pisc-status', 'aria-live': 'polite' });
      secOlhos.appendChild(status);
      grade = h('ol', { class: 'pc-pisc-grade', style: { '--n': String(n) } });
      secOlhos.appendChild(grade);
      fimOlhos = h('p', { class: 'pc-pisc-fim' });
      secOlhos.appendChild(fimOlhos);
      var fG = fonteDe(dados, fonteG);
      if (fG) secOlhos.appendChild(U.fonte(fG.titulo || 'fonte', fG.url));
    }

    function nomeCamada(k) { return camadas[k] ? camadas[k] : 'Camada ' + (k + 1); }
    function completo(o) { return o.c >= o.contexto.length; }
    function desenhaOlhos() {
      if (!grade) return;
      U.limpa(grade);
      olhos.forEach(function (o, k) {
        var pronto = completo(o);
        var li = h('li', { class: 'pc-pisc-card' + (pronto ? ' pc-pisc-pronto' : '') + (o.c ? ' pc-pisc-tem' : ''), 'data-olho': o.id });
        li.appendChild(h('p', { class: 'pc-pisc-n' }, 'Olho ' + (k + 1)));
        li.appendChild(h('div', { class: 'pc-pisc-quadro' }, olhoSvg(k)));
        li.appendChild(h('p', { class: 'pc-pisc-fino' }, h('span', { class: 'pc-pisc-r' }, 'Fino: '), fino));
        if (o.c) {
          var ul = h('ul', { class: 'pc-pisc-ctx', 'aria-label': 'Contexto do olho ' + (k + 1) });
          o.contexto.slice(0, o.c).forEach(function (t, j) {
            ul.appendChild(h('li', { class: j === o.c - 1 && !reduz ? 'pc-c-sobe' : null }, h('span', { class: 'pc-pisc-r' }, nomeCamada(j) + ': '), t));
          });
          li.appendChild(ul);
        }
        var leg = h('div', { class: 'pc-pisc-leg' });
        if (pronto) {
          leg.appendChild(h('p', { class: 'pc-pisc-nome' + (reduz ? '' : ' pc-c-sobe') }, h('span', { class: 'pc-pisc-r' }, 'Denso: '), o.nome));
          leg.appendChild(h('p', { class: 'pc-pisc-texto' }, o.texto));
          if (o.fonte !== fonteG) { var f = fonteDe(dados, o.fonte); if (f) leg.appendChild(U.fonte(f.titulo || 'fonte', f.url)); }
        } else {
          leg.appendChild(h('p', { class: 'pc-pisc-q' }, o.c ? 'Ainda não dá para dizer o que é.' : 'Por fora, igual aos outros.'));
          leg.appendChild(h('button', { type: 'button', class: 'pc-pisc-um', 'aria-label': 'Mais contexto no olho ' + (k + 1), onclick: function () { um(k); } }, '+ contexto neste'));
        }
        li.appendChild(leg);
        grade.appendChild(li);
      });
      var prontos = olhos.filter(completo).length;
      btMais.disabled = prontos === n;
      btTira.hidden = !olhos.some(function (o) { return o.c; });
      if (!olhos.some(function (o) { return o.c; })) status.textContent = 'Sem contexto: ' + NUM[n] + ' olhos, a mesma legenda.';
      else if (prontos === n) status.textContent = 'Contexto completo: ' + NUM[n] + ' movimentos iguais, ' + NUM[n] + ' coisas diferentes.';
      else status.textContent = prontos + ' de ' + n + ' já têm nome.';
      fimOlhos.textContent = prontos === n ? 'O desenho é o mesmo em todos. Só o contexto mudou.' : '';
    }
    function camada() {
      // uma camada a mais em cada olho que ainda não tem o contexto completo
      olhos.forEach(function (o) { if (!completo(o)) o.c++; });
      desenhaOlhos();
      U.anuncia(status.textContent);
    }
    function tudo(c) {
      olhos.forEach(function (o) { o.c = Math.min(c, o.contexto.length); });
      desenhaOlhos();
      U.anuncia(status.textContent);
    }
    function um(k) {
      var o = olhos[k]; if (!o || completo(o)) return;
      o.c++;
      desenhaOlhos();
      U.anuncia(completo(o) ? 'Olho ' + (k + 1) + ': ' + o.nome + '.' : 'Olho ' + (k + 1) + ': ' + nomeCamada(o.c - 1) + '.');
      try { var b = grade.querySelector('[data-olho="' + o.id + '"] .pc-pisc-um') || grade.querySelector('[data-olho="' + o.id + '"] .pc-pisc-nome'); if (b) { if (!b.hasAttribute('tabindex') && b.tagName !== 'BUTTON') b.setAttribute('tabindex', '-1'); b.focus({ preventScroll: true }); } } catch (e) {}
    }
    function pisca() {
      if (reduz) {
        fechado = !fechado;
        raiz.classList.toggle('pc-pisc-fechado', fechado);
        btPisca.textContent = fechado ? 'Abrir o olho' : 'Fechar o olho';
        U.anuncia(fechado ? 'Os olhos estão fechados, todos do mesmo jeito.' : 'Os olhos estão abertos.');
        return;
      }
      raiz.classList.remove('pc-pisc-anda');
      void raiz.getBoundingClientRect();
      raiz.classList.add('pc-pisc-anda');
    }
    if (olhos.length) {
      desenhaOlhos();
      if (!reduz) U.aoVer(raiz, function () { pisca(); }, { margem: '0px' });
      raiz.addEventListener('animationend', function (ev) { if (ev.animationName === 'pc-pisc-pisca' && ev.target && ev.target.closest && ev.target.closest('.pc-pisc-card') === raiz.querySelector('.pc-pisc-card')) raiz.classList.remove('pc-pisc-anda'); });
    }

    // ---------- o gesto em palavras ----------
    if (gesto) {
      var secG = h('section', { class: 'pc-pisc-sec pc-pisc-gesto', 'aria-label': 'Um gesto em palavras' });
      raiz.appendChild(secG);
      secG.appendChild(h('p', { class: 'pc-c-k' }, 'Agora sem desenho'));
      secG.appendChild(h('p', { class: 'pc-c-instr' }, 'Um gesto, descrito só em palavras. O mesmo gesto em lugares diferentes: toque em cada lugar e veja o que ele quer dizer ali.'));
      secG.appendChild(h('blockquote', { class: 'pc-pisc-g' }, h('span', { class: 'pc-pisc-r' }, 'Fino: '), gesto.texto));
      var lg = h('ul', { class: 'pc-pisc-gl' });
      secG.appendChild(lg);
      var ctlG = h('div', { class: 'pc-c-ctl' });
      var btTodosG = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { var t = !gesto.leituras.every(function (x) { return x.aberta; }); gesto.leituras.forEach(function (x) { x.aberta = t; }); desenhaG(); } }, 'Abrir todos');
      ctlG.appendChild(btTodosG);
      secG.appendChild(ctlG);
      var desenhaG = function () {
        U.limpa(lg);
        gesto.leituras.forEach(function (x, i) {
          var idP = uid + '-g' + i;
          var bt = h('button', { type: 'button', class: 'pc-pisc-onde', 'aria-expanded': x.aberta ? 'true' : 'false', 'aria-controls': idP, onclick: function () { x.aberta = !x.aberta; desenhaG(); try { lg.querySelectorAll('.pc-pisc-onde')[i].focus({ preventScroll: true }); } catch (e) {} } },
            h('span', { class: 'pc-pisc-onde-t' }, x.onde), h('span', { class: 'pc-pisc-onde-v', 'aria-hidden': 'true' }, x.aberta ? '−' : '+'));
          var corpo = h('div', { class: 'pc-pisc-quer' + (reduz ? '' : ' pc-c-sobe'), id: idP, hidden: !x.aberta });
          corpo.appendChild(h('p', null, h('span', { class: 'pc-pisc-r' }, 'Denso: '), x.quer));
          var f = fonteDe(dados, x.fonte); if (f) corpo.appendChild(U.fonte(f.titulo || 'fonte', f.url));
          lg.appendChild(h('li', { class: 'pc-pisc-gi' + (x.aberta ? ' pc-pisc-aberta' : '') }, bt, corpo));
        });
        btTodosG.textContent = gesto.leituras.every(function (x) { return x.aberta; }) ? 'Fechar todos' : 'Abrir todos';
      };
      desenhaG();
    }

    // ---------- gêmeo em texto ----------
    var linhas = [];
    olhos.forEach(function (o, k) {
      linhas.push(['Olho ' + (k + 1), fino, o.contexto.map(function (t, j) { return nomeCamada(j) + ': ' + t; }).join(' · '), o.nome + '. ' + o.texto]);
    });
    if (gesto) gesto.leituras.forEach(function (x) { linhas.push(['Gesto em ' + x.onde, gesto.texto, '', x.quer]); });
    raiz.appendChild(U.tabela('Ver em texto', ['O quê', 'Fino', 'Contexto', 'Denso'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, (olhos.length ? 'Os olhos são desenho do Aprendiz, iguais em todos. ' : '') + 'Contextos e leituras vêm da fonte; o gesto não tem imagem de propósito.'));

    U.aoMedir(raiz, function (w) {
      raiz.classList.toggle('pc-largo', w >= 700);
      raiz.classList.toggle('pc-pisc-estreito', w < 520);
    });
  });
})();
