// Cena "elos" (U29, Com Weber): uma corrente de 4 a 6 elos, da doutrina ao escritório, pendurada de cima para baixo.
// Tocar num elo mostra o passo (o texto e a fonte). Tocar no ponto de interrogação da junta entre dois elos mostra a
// objeção àquele passo: "aqui a corrente aguenta?". A pessoa responde por conta própria (aguenta, não sei, não aguenta)
// e a junta muda de desenho: inteira, pontilhada ou aberta. No fim, um resumo da leitura dela e a frase "fim".
// Regra: elo sem fonte não entra; objeção sem fonte não entra; junta só entre dois elos vizinhos. A peça não dá
// a resposta: as três escolhas são da pessoa e nenhuma é a certa. A corrente é desenho do Aprendiz.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "elos": [                                            (de 4 a 6, na ordem: da doutrina ao escritório)
//       { "id": "doutrina", "titulo": "rótulo curto do passo", "texto": "o passo, em palavras nossas", "fonte": "id" } ],
//     "juntas": [                                          (opcional; uma ou mais por par de elos vizinhos)
//       { "entre": ["doutrina", "duvida"], "objecao": "a objeção àquele passo", "de_quem": "quem objeta (e onde)",
//         "fonte": "id" } ],
//     "fim": "uma frase sobre o que sobra no fim da corrente (opcional)",
//     "id": "corrente"                                     (opcional: guarda a leitura da pessoa em "<unidade>.<id>")
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "elos": [ { "id": "a", "titulo": "Exemplo: a doutrina", "texto": "Exemplo: o passo.", "fonte": "s1" },
//               { "id": "b", "titulo": "Exemplo: a dúvida", "texto": "Exemplo: o passo.", "fonte": "s2" },
//               { "id": "c", "titulo": "Exemplo: o método", "texto": "Exemplo: o passo.", "fonte": "s2" },
//               { "id": "d", "titulo": "Exemplo: o escritório", "texto": "Exemplo: o passo.", "fonte": "s3" } ],
//     "juntas": [ { "entre": ["a", "b"], "objecao": "Exemplo: a objeção.", "de_quem": "Exemplo: um crítico", "fonte": "s4" } ],
//     "fim": "Exemplo: o que sobra.", "id": "corrente" }
// Com menos de 3 elos válidos, a peça não desenha nada (a casca a esconde).
// Computador: a corrente numa coluna e o texto ao lado. Celular: o texto abre logo abaixo do elo ou da junta tocada.
// Teclado: as setas andam pela corrente (Home e End vão às pontas). Sem animação além da entrada do texto.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 700); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  var LEITURAS = [
    { id: 'aguenta', rotulo: 'Aguenta', curto: 'aguenta', sinal: '✓' },
    { id: 'nao-sei', rotulo: 'Não sei', curto: 'não sei', sinal: '~' },
    { id: 'parte', rotulo: 'Não aguenta', curto: 'não aguenta', sinal: '✕' }
  ];
  function leituraDe(id) { for (var i = 0; i < LEITURAS.length; i++) if (LEITURAS[i].id === id) return LEITURAS[i]; return null; }

  APRENDIZ.peca('elos', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, reduz = !!U.reduz, uid = 'pc-elo-' + (++serie);

    // ---------- os elos e as juntas ----------
    var elos = [], pos = {};
    try {
      (Array.isArray(args.elos) ? args.elos : []).forEach(function (x) {
        try {
          if (!x || typeof x !== 'object' || !U.idOk(x.id) || pos[x.id] != null) return;
          var t = limpaT(x.titulo, 90), tx = limpaT(x.texto, 900);
          if (!t || !tx || typeof x.fonte !== 'string' || !x.fonte) return;
          pos[x.id] = elos.length;
          elos.push({ id: x.id, titulo: t, texto: tx, fonte: x.fonte });
        } catch (e) { /* um elo estragado não parte a corrente */ }
      });
    } catch (e) { elos = []; }
    elos = elos.slice(0, 6);
    if (elos.length < 3) return;
    var n = elos.length;
    var objecoes = [];             // objecoes[p] = lista das objeções da junta entre o elo p e o p + 1
    for (var p0 = 0; p0 < n - 1; p0++) objecoes.push([]);
    try {
      (Array.isArray(args.juntas) ? args.juntas : []).forEach(function (j) {
        try {
          if (!j || !Array.isArray(j.entre) || j.entre.length !== 2) return;
          var a = pos[j.entre[0]], b = pos[j.entre[1]];
          if (a == null || b == null || Math.abs(a - b) !== 1 || a >= n || b >= n) return;
          var ob = limpaT(j.objecao, 900);
          if (!ob || typeof j.fonte !== 'string' || !j.fonte) return;
          objecoes[Math.min(a, b)].push({ objecao: ob, de_quem: limpaT(j.de_quem, 160), fonte: j.fonte });
        } catch (e) {}
      });
    } catch (e) {}
    var fimT = limpaT(args.fim, 400);

    // ---------- a leitura da pessoa (guardada, se houver id) ----------
    var u = dados && dados.unidade, G = A.guarda;
    var chave = U.idOk(args.id) && u && U.idOk(u.id) ? u.id + '.' + args.id : null;
    var leitura = objecoes.map(function () { return ''; });
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) txt(salvo).split('\n').forEach(function (l) {
        var mm = /^\[([a-z0-9-]+)\/([a-z0-9-]+)\] (aguenta|não sei|não aguenta)\b/.exec(l);
        if (!mm) return;
        var a = pos[mm[1]], b = pos[mm[2]];
        if (a == null || b == null || b !== a + 1 || !objecoes[a].length) return;
        leitura[a] = mm[3] === 'aguenta' ? 'aguenta' : mm[3] === 'não sei' ? 'nao-sei' : 'parte';
      });
    } catch (e) {}
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try {
        var linhas = [];
        leitura.forEach(function (v, p) {
          var L = leituraDe(v);
          if (L) linhas.push('[' + elos[p].id + '/' + elos[p + 1].id + '] ' + L.curto + ': de "' + elos[p].titulo + '" para "' + elos[p + 1].titulo + '"');
        });
        G.resposta(chave, linhas.join('\n'));
      } catch (e) {}
    }

    // ---------- estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-elo' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    var temObj = objecoes.some(function (l) { return l.length; });
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Uma corrente de ideias, de cima para baixo. Toque num elo para ler o passo.' + (temObj ? ' Toque no ponto de interrogação entre dois elos para ver a objeção àquele passo e diga se ali a corrente aguenta.' : '')));
    var lista = h('ol', { class: 'pc-elo-lista', 'aria-label': 'A corrente, do primeiro ao último elo' });
    var fimCx = h('div', { class: 'pc-elo-fim', hidden: true });
    var resumo = h('p', { class: 'pc-elo-res', 'aria-live': 'polite' });
    var coluna = h('div', { class: 'pc-elo-col' }, lista, fimCx, resumo);
    var painel = h('div', { class: 'pc-elo-painel', id: uid + '-painel', tabindex: '-1' });
    var lado = h('div', { class: 'pc-elo-lado' });
    var liPainel = h('li', { class: 'pc-elo-li-painel' });
    raiz.appendChild(h('div', { class: 'pc-elo-g' }, coluna, lado));
    el.appendChild(raiz);

    var itens = [];                 // na ordem da corrente: { tipo: 'e'|'j', p, li, bt }
    elos.forEach(function (e, p) {
      var bt = h('button', { type: 'button', class: 'pc-elo-e', 'aria-controls': uid + '-painel', 'aria-expanded': 'false' },
        h('span', { class: 'pc-elo-n num', 'aria-hidden': 'true' }, String(p + 1)),
        h('span', { class: 'pc-elo-t' }, e.titulo),
        h('span', { class: 'so-leitor' }, ', elo ' + (p + 1) + ' de ' + n));
      bt.addEventListener('click', function () { abre('e', p, true); });
      var li = h('li', { class: 'pc-elo-li pc-elo-li-e' }, bt);
      lista.appendChild(li);
      itens.push({ tipo: 'e', p: p, li: li, bt: bt });
      if (p < n - 1) {
        var anel = h('span', { class: 'pc-elo-anel', 'aria-hidden': 'true' });
        var jb = null;
        if (objecoes[p].length) {
          jb = h('button', { type: 'button', class: 'pc-elo-jb', 'aria-controls': uid + '-painel', 'aria-expanded': 'false' },
            h('span', { class: 'pc-elo-q', 'aria-hidden': 'true' }, '?'),
            h('span', { class: 'pc-elo-jt' }, 'Aguenta?'), h('span', { class: 'pc-elo-js so-leitor' }),
            h('span', { class: 'so-leitor' }, ' Junta entre o elo ' + (p + 1) + ' e o ' + (p + 2) + ': a objeção a este passo'));
          jb.addEventListener('click', function () { abre('j', p, true); });
        }
        var lj = h('li', { class: 'pc-elo-li pc-elo-li-j' + (jb ? '' : ' pc-elo-sem') }, anel, jb);
        lista.appendChild(lj);
        itens.push({ tipo: 'j', p: p, li: lj, bt: jb });
      }
    });
    var seq = itens.filter(function (it) { return it.bt; });

    // teclado: as setas andam pela corrente
    lista.addEventListener('keydown', function (ev) {
      var i = seq.map(function (it) { return it.bt; }).indexOf(document.activeElement);
      if (i < 0) return;
      var alvo = -1;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') alvo = Math.min(seq.length - 1, i + 1);
      else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') alvo = Math.max(0, i - 1);
      else if (ev.key === 'Home') alvo = 0;
      else if (ev.key === 'End') alvo = seq.length - 1;
      if (alvo < 0) return;
      ev.preventDefault();
      try { seq[alvo].bt.focus(); } catch (e) {}
    });

    // ---------- abrir um elo ou uma junta ----------
    var sel = null, largo = null, vistos = {};
    function abre(tipo, p, doToque) {
      if (sel && sel.tipo === tipo && sel.p === p && !largo && doToque) sel = null;   // no celular, tocar de novo fecha
      else sel = { tipo: tipo, p: p };
      if (sel && tipo === 'e') vistos[p] = true;
      desenha(doToque);
      if (sel && doToque) {
        U.anuncia(tipo === 'e' ? 'Elo ' + (p + 1) + ': ' + elos[p].titulo + '.' : 'Junta entre o elo ' + (p + 1) + ' e o ' + (p + 2) + '. Aqui a corrente aguenta?');
      }
    }
    function irPara(i) {
      var it = seq[i]; if (!it) return;
      abre(it.tipo, it.p, true);
      try { it.bt.focus({ preventScroll: !largo }); } catch (e) {}
    }
    function indiceSel() { for (var i = 0; i < seq.length; i++) if (sel && seq[i].tipo === sel.tipo && seq[i].p === sel.p) return i; return -1; }

    function conteudo() {
      var c = [], i = indiceSel();
      if (!sel) {
        c.push(h('p', { class: 'pc-elo-vazio' }, 'Toque num elo da corrente para ler o passo.'));
        c.push(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { irPara(0); } }, 'Começar pelo primeiro elo')));
        return c;
      }
      var cx = h('div', { class: 'pc-elo-txt' + (reduz ? '' : ' pc-c-sobe') });
      if (sel.tipo === 'e') {
        var e = elos[sel.p], f = fonteDe(dados, e.fonte);
        cx.appendChild(h('p', { class: 'pc-c-k' }, 'Elo ' + (sel.p + 1) + ' de ' + n));
        cx.appendChild(h('p', { class: 'pc-elo-pt' }, e.titulo));
        cx.appendChild(h('p', { class: 'pc-elo-px' }, e.texto));
        if (f) cx.appendChild(U.fonte(f.titulo || 'fonte', f.url));
        if (sel.p === n - 1 && fimT) cx.appendChild(h('p', { class: 'pc-elo-pfim' }, h('span', { class: 'pc-c-k' }, 'No fim da corrente'), h('span', { class: 'pc-elo-pfim-t' }, fimT)));
      } else {
        var p = sel.p, L = leitura[p];
        cx.appendChild(h('p', { class: 'pc-c-k' }, 'Entre o elo ' + (p + 1) + ' e o ' + (p + 2)));
        cx.appendChild(h('p', { class: 'pc-elo-pt' }, 'Aqui a corrente aguenta?'));
        cx.appendChild(h('p', { class: 'pc-elo-de' }, 'De “' + elos[p].titulo + '” para “' + elos[p + 1].titulo + '”.'));
        objecoes[p].forEach(function (o) {
          var fo = fonteDe(dados, o.fonte);
          cx.appendChild(h('div', { class: 'pc-elo-obj' },
            h('p', { class: 'pc-elo-px' }, o.objecao),
            o.de_quem ? h('p', { class: 'pc-elo-quem' }, 'Quem objeta: ' + o.de_quem) : null,
            fo ? U.fonte(fo.titulo || 'fonte', fo.url) : null));
        });
        var g = h('div', { class: 'pc-elo-esc', role: 'group', 'aria-label': 'A sua leitura desta junta' });
        LEITURAS.forEach(function (op) {
          g.appendChild(h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': L === op.id ? 'true' : 'false', onclick: function () {
            leitura[p] = leitura[p] === op.id ? '' : op.id;
            grava(); marca();
            Array.prototype.forEach.call(g.children, function (b, k) { b.setAttribute('aria-pressed', leitura[p] === LEITURAS[k].id ? 'true' : 'false'); });
            U.anuncia(leitura[p] ? 'Você marcou: ' + leituraDe(leitura[p]).curto + '.' : 'Marca desfeita.');
          } }, op.rotulo));
        });
        cx.appendChild(h('div', { class: 'pc-elo-sua' }, h('p', { class: 'pc-c-k' }, 'A sua leitura'), g,
          h('p', { class: 'pc-elo-nota' }, 'Nenhuma das três é a certa. É a sua leitura, guardada neste aparelho.')));
      }
      c.push(cx);
      var ant = i > 0 ? seq[i - 1] : null, prox = i < seq.length - 1 ? seq[i + 1] : null;
      c.push(h('div', { class: 'pc-c-ctl pc-elo-nav' },
        h('button', { type: 'button', class: 'pc-c-bt', disabled: !ant, onclick: function () { irPara(i - 1); } }, '‹ ' + (ant ? (ant.tipo === 'e' ? 'Elo ' + (ant.p + 1) : 'A junta de cima') : 'Anterior')),
        h('button', { type: 'button', class: 'pc-c-bt', disabled: !prox, onclick: function () { irPara(i + 1); } }, (prox ? (prox.tipo === 'e' ? 'Elo ' + (prox.p + 1) : 'A junta de baixo') : 'Próximo') + ' ›')));
      return c;
    }

    function marca() {
      itens.forEach(function (it) {
        var on = !!(sel && sel.tipo === it.tipo && sel.p === it.p);
        it.li.classList.toggle('pc-elo-sel', on);
        if (it.bt) it.bt.setAttribute('aria-expanded', on ? 'true' : 'false');
        if (it.tipo === 'e') it.li.classList.toggle('pc-elo-visto', !!vistos[it.p]);
        else {
          ['aguenta', 'nao-sei', 'parte'].forEach(function (v) { it.li.classList.toggle('pc-elo-' + v, leitura[it.p] === v); });
          if (it.bt) {
            var L = leituraDe(leitura[it.p]), jt = it.bt.querySelector('.pc-elo-jt'), jq = it.bt.querySelector('.pc-elo-q'), js = it.bt.querySelector('.pc-elo-js');
            if (jt) jt.textContent = L ? L.rotulo : 'Aguenta?';
            if (jq) jq.textContent = L ? L.sinal : '?';
            if (js) js.textContent = L ? ' (a sua leitura)' : '';
            it.bt.classList.toggle('pc-elo-resp', !!L);
          }
        }
      });
      // o resumo da leitura e o fim da corrente
      var c = { aguenta: 0, 'nao-sei': 0, parte: 0 }, tot = 0;
      leitura.forEach(function (v, p) { if (objecoes[p].length) { tot++; if (c[v] != null) c[v]++; } });
      var feitas = c.aguenta + c['nao-sei'] + c.parte;
      resumo.textContent = feitas ? 'Na sua leitura, a corrente aguenta em ' + c.aguenta + (c.aguenta === 1 ? ' junta' : ' juntas') + ', se parte em ' + c.parte + ' e fica em dúvida em ' + c['nao-sei'] + (feitas < tot ? '. Faltam ' + (tot - feitas) + '.' : '. Uma corrente vale o que vale o seu elo mais fraco.') : '';
      U.limpa(fimCx);
      var mostraFim = fimT && (vistos[n - 1] || reduz);
      fimCx.hidden = !mostraFim;
      if (mostraFim) { fimCx.appendChild(h('p', { class: 'pc-c-k' }, 'No fim da corrente')); fimCx.appendChild(h('p', { class: 'pc-elo-fim-t' }, fimT)); }
    }

    function desenha(doToque) {
      try {
        U.limpa(painel);
        conteudo().forEach(function (x) { painel.appendChild(x); });
        if (largo) {
          if (liPainel.parentNode) liPainel.parentNode.removeChild(liPainel);
          if (painel.parentNode !== lado) lado.appendChild(painel);
        } else {
          if (painel.parentNode !== liPainel) liPainel.appendChild(painel);
          var alvo = null;
          itens.forEach(function (it) { if (sel && it.tipo === sel.tipo && it.p === sel.p) alvo = it.li; });
          if (alvo) lista.insertBefore(liPainel, alvo.nextSibling);
          else if (liPainel.parentNode) liPainel.parentNode.removeChild(liPainel);
        }
        marca();
      } catch (e) { if (window.console) console.warn('elos:', e && e.message); }
    }

    if (reduz) { for (var v = 0; v < n; v++) vistos[v] = true; }
    sel = { tipo: 'e', p: 0 }; vistos[0] = true;
    U.aoMedir(raiz, function (w) {
      var l = w >= 720;
      raiz.classList.toggle('pc-largo', l);
      if (l !== largo) { largo = l; desenha(false); }
    });
    if (largo === null) { largo = false; desenha(false); }

    // gêmeo em texto
    var linhas = [];
    elos.forEach(function (e, p) {
      linhas.push([String(p + 1) + '. ' + e.titulo, e.texto, p < n - 1 ? objecoes[p].map(function (o) { return o.objecao + (o.de_quem ? ' (' + o.de_quem + ')' : ''); }).join(' / ') : (fimT ? 'No fim: ' + fimT : '')]);
    });
    raiz.appendChild(U.tabela('Ver a corrente em texto', ['Elo', 'O passo', 'A objeção ao passo seguinte'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A corrente é desenho do Aprendiz. Cada elo e cada objeção vêm da fonte indicada; a leitura de cada junta é sua.'));
  });
})();
