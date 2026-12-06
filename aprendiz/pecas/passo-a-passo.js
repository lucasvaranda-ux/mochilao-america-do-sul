// Peça genérica "passo-a-passo": uma ideia em 3 a 5 quadros, como uma tira. A pessoa avança um passo por vez
// (ou vê todos); no computador os quadros ficam lado a lado, ligados por setas; no celular, um embaixo do outro.
// A peça só arruma o texto dos args; não escreve passo nenhum.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "passos": [ { "titulo": "a pergunta", "texto": "uma ou duas frases" } ],   (3 a 5; obrigatório)
//     "fonte": "id de uma fonte da unidade"
//   }
// Exemplo:
//   { "passos": [ { "titulo": "Sócrates pergunta", "texto": "…" }, { "titulo": "A resposta não aguenta", "texto": "…" },
//                 { "titulo": "Aparece a dúvida", "texto": "…" } ], "fonte": "s2" }
// Com menos de 2 passos, a peça some. Com movimento reduzido, todos os passos já aparecem.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }

  APRENDIZ.peca('passo-a-passo', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var passos = (Array.isArray(args.passos) ? args.passos : []).filter(function (p) { return p && (p.titulo || p.texto); }).slice(0, 5);
    if (passos.length < 2) return;
    var reduz = !!U.reduz;
    var vistos = reduz ? passos.length : 1, atual = reduz ? -1 : 0;

    var raiz = h('div', { class: 'pc-c pc-pap' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var tira = h('ol', { class: 'pc-pap-tira' });
    raiz.appendChild(tira);
    var prox = h('button', { type: 'button', class: 'pc-c-bt pc-c-bt-pri', onclick: function () { avanca(); } }, 'Próximo passo');
    var todos = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { vistos = passos.length; atual = -1; desenha(); U.anuncia('Todos os passos à vista.'); } }, 'Ver todos');
    var volta = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { vistos = 1; atual = 0; desenha(); } }, 'Do começo');
    var ctl = h('div', { class: 'pc-c-ctl' }, prox, todos, volta);
    raiz.appendChild(ctl);
    el.appendChild(raiz);

    var quadros = passos.map(function (p, i) {
      var li = h('li', { class: 'pc-pap-q' },
        h('span', { class: 'pc-pap-n', 'aria-hidden': 'true' }, String(i + 1)),
        h('div', { class: 'pc-pap-corpo' },
          p.titulo ? h('p', { class: 'pc-pap-t' }, txt(p.titulo)) : null,
          p.texto ? h('p', { class: 'pc-pap-x' }, txt(p.texto)) : null),
        h('span', { class: 'pc-pap-oculto', 'aria-hidden': 'true' }, '?'));
      if (i < passos.length - 1) {
        var seta = s('svg', { viewBox: '0 0 40 24', class: 'pc-pap-seta', 'aria-hidden': 'true' }, s('path', { d: 'M2 12H34M26 4L36 12L26 20', class: 'pc-pap-seta-l' }));
        li.appendChild(seta);
      }
      tira.appendChild(li);
      return li;
    });
    function desenha() {
      quadros.forEach(function (q, i) {
        q.setAttribute('data-estado', i >= vistos ? 'oculto' : i === atual ? 'aqui' : 'visto');
        q.setAttribute('aria-hidden', i >= vistos ? 'true' : 'false');
      });
      prox.hidden = vistos >= passos.length;
      todos.hidden = vistos >= passos.length;
      volta.hidden = vistos < passos.length || passos.length < 2;
    }
    function avanca() {
      if (vistos >= passos.length) return;
      vistos++; atual = vistos - 1;
      desenha();
      var p = passos[atual];
      U.anuncia('Passo ' + vistos + ' de ' + passos.length + ': ' + txt(p.titulo || p.texto));
      if (!reduz && quadros[atual].animate) quadros[atual].animate([{ opacity: 0.2, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    desenha();
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 720); });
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
