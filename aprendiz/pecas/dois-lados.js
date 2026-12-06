// Peça genérica "dois-lados": dois mundos lado a lado, linha por linha, com as pontes entre eles embaixo.
// (U3: o Nilo e o Eufrates; serve a qualquer comparação.) Tocar numa linha põe as duas respostas em destaque.
// A peça só arruma o que chega pelos args; não escreve nenhuma comparação.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "esquerda": { "titulo": "Nilo", "itens": [ { "rotulo": "o rio", "texto": "…" } ] },     (obrigatório)
//     "direita":  { "titulo": "Eufrates", "itens": [ { "rotulo": "o rio", "texto": "…" } ] }, (obrigatório)
//     "pontes": ["o que os dois lados têm em comum, uma frase por ponte"],                    (opcional)
//     "fonte": "id de uma fonte da unidade"
//   }
// Itens com o mesmo "rotulo" nos dois lados ficam na mesma linha; um rótulo que só existe de um lado deixa o outro em branco.
// Exemplo:
//   { "esquerda": { "titulo": "Nilo", "itens": [ { "rotulo": "a cheia", "texto": "…" } ] },
//     "direita": { "titulo": "Tigre e Eufrates", "itens": [ { "rotulo": "a cheia", "texto": "…" } ] }, "pontes": ["…"], "fonte": "s1" }
// Sem os dois lados com itens, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }
  function lado(x) {
    if (!x || typeof x !== 'object' || !x.titulo) return null;
    var itens = (Array.isArray(x.itens) ? x.itens : []).filter(function (i) { return i && i.rotulo && i.texto; }).slice(0, 12);
    return itens.length ? { titulo: txt(x.titulo), itens: itens } : null;
  }

  APRENDIZ.peca('dois-lados', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var E = lado(args.esquerda), D = lado(args.direita);
    if (!E || !D) return;
    var pontes = (Array.isArray(args.pontes) ? args.pontes : []).filter(function (p) { return typeof p === 'string' && p.trim(); }).slice(0, 6);
    var reduz = !!U.reduz;

    // linhas pelo rótulo (normalizado), na ordem em que aparecem: esquerda primeiro
    var linhas = [], idx = {};
    function poe(it, qual) {
      var k = U.norm(it.rotulo);
      if (idx[k] == null) { idx[k] = linhas.length; linhas.push({ rotulo: txt(it.rotulo), e: '', d: '' }); }
      linhas[idx[k]][qual] = txt(it.texto);
    }
    E.itens.forEach(function (it) { poe(it, 'e'); });
    D.itens.forEach(function (it) { poe(it, 'd'); });

    var raiz = h('div', { class: 'pc-c pc-dl' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Linha por linha, os dois lados. Toque numa linha para comparar só ela.'));
    var tabela = h('div', { class: 'pc-dl-tab', role: 'table', 'aria-label': E.titulo + ' e ' + D.titulo + ', lado a lado' });
    var cab = h('div', { class: 'pc-dl-cab', role: 'row' },
      h('div', { class: 'pc-dl-tit pc-dl-e', role: 'columnheader' }, h('span', { class: 'pc-dl-marca', 'aria-hidden': 'true' }, '◧'), ' ', E.titulo),
      h('div', { class: 'pc-dl-meio', role: 'columnheader' }, h('span', { class: 'so-leitor' }, 'Tema')),
      h('div', { class: 'pc-dl-tit pc-dl-d', role: 'columnheader' }, D.titulo, ' ', h('span', { class: 'pc-dl-marca', 'aria-hidden': 'true' }, '◨')));
    tabela.appendChild(cab);
    var els = [];
    linhas.forEach(function (l, i) {
      var r = h('div', { class: 'pc-dl-linha', role: 'row', tabindex: '0', 'aria-label': l.rotulo + '. ' + E.titulo + ': ' + (l.e || 'sem dado') + '. ' + D.titulo + ': ' + (l.d || 'sem dado') + '.' },
        h('div', { class: 'pc-dl-celula pc-dl-e', role: 'cell' }, h('span', { class: 'pc-dl-quem' }, E.titulo), l.e ? l.e : h('span', { class: 'pc-dl-sem' }, 'sem dado deste lado')),
        h('div', { class: 'pc-dl-meio', role: 'rowheader' }, h('span', { class: 'pc-dl-rot' }, l.rotulo)),
        h('div', { class: 'pc-dl-celula pc-dl-d', role: 'cell' }, h('span', { class: 'pc-dl-quem' }, D.titulo), l.d ? l.d : h('span', { class: 'pc-dl-sem' }, 'sem dado deste lado')));
      function foca() {
        var ja = r.getAttribute('data-foco') === '1';
        els.forEach(function (x) { x.removeAttribute('data-foco'); });
        tabela.classList.toggle('pc-dl-focado', !ja);
        if (!ja) r.setAttribute('data-foco', '1');
      }
      r.addEventListener('click', foca);
      r.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); foca(); } });
      if (!reduz) r.style.setProperty('--pc-dl-atraso', (i * 90) + 'ms');
      els.push(r);
      tabela.appendChild(r);
    });
    raiz.appendChild(tabela);

    if (pontes.length) {
      var pb = h('div', { class: 'pc-dl-pontes' }, h('p', { class: 'pc-c-k' }, pontes.length === 1 ? 'Uma ponte entre os dois' : 'Pontes entre os dois'));
      pontes.forEach(function (p) {
        var arco = s('svg', { viewBox: '0 0 120 40', class: 'pc-dl-arco', 'aria-hidden': 'true' },
          s('path', { d: 'M4 34C30 6 90 6 116 34', class: 'pc-dl-arco-l' }),
          s('path', { d: 'M4 34H116', class: 'pc-dl-arco-b' }),
          s('path', { d: 'M30 34V22M60 34V14M90 34V22', class: 'pc-dl-arco-p' }));
        pb.appendChild(h('div', { class: 'pc-dl-ponte' }, arco, h('p', null, txt(p))));
      });
      raiz.appendChild(pb);
    }
    var f = fonteDe(dados, args.fonte);
    if (f) raiz.appendChild(U.fonte(f.titulo || 'fonte', f.url));
    el.appendChild(raiz);

    // entrada: as linhas chegam dos dois lados quando a peça aparece
    if (!reduz) {
      raiz.classList.add('pc-dl-antes');
      U.aoVer(raiz, function () { requestAnimationFrame(function () { raiz.classList.remove('pc-dl-antes'); raiz.classList.add('pc-dl-entra'); }); }, { margem: '-40px 0px -40px 0px' });
    }
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 640); });
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
