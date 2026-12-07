// Cena "tres-respostas" (U15, A China de Confúcio e do Tao): uma mesa vista de cima com até cinco lugares (as escolas).
// A pessoa escolhe um caso (um dilema) e, ANTES de ver, escreve a sua resposta; então as cartas viram uma a uma:
// o que cada escola responde, com a passagem ("onde") e a fonte. No fim, "Com quem você ficou?" (guardado).
// Carta só existe se a escola trata daquele caso num texto que se pode apontar ("onde" obrigatório). A escola que
// não fala do caso vem com "cala": a carta diz "esta escola não fala disto" e, se houver, o que há de mais perto.
// "diz" é paráfrase nossa (citação entre aspas fica no bloco "citacao" da sessão). A mesa é desenho do Aprendiz.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "casos": [                                              (1 a 4)
//       { "id": "ovelha", "pergunta": "…",
//         "respostas": [                                      (2 a 5)
//           { "escola": "Confúcio", "no": "confucio" (opcional), "diz": "…", "onde": "Analectos 13.18", "fonte": "id" },
//           { "escola": "Laozi", "no": "laozi-zhuangzi" (opcional), "cala": true,
//             "perto": "o mais perto disso é …" (opcional), "onde": "…" (opcional), "fonte": "id" (opcional) } ] } ],
//     "id": "mesa"                                            (opcional: guarda as respostas em "<unidade>.<id>")
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "casos": [ { "id": "ovelha", "pergunta": "…", "respostas": [
//       { "escola": "Confúcio", "no": "confucio", "diz": "…", "onde": "Analectos 13.18", "fonte": "s2" },
//       { "escola": "Legalistas", "no": "mozi-legalistas", "diz": "…", "onde": "Han Feizi, cap. 49", "fonte": "s5" } ] } ], "id": "mesa" }
// Sem caso com duas cartas válidas, a peça some. Movimento reduzido: as cartas aparecem viradas, sem girar.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('tres-respostas', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ;
    var casos = [];
    lista(args.casos).slice(0, 4).forEach(function (c, i) {
      try {
        if (!c || !c.pergunta) return;
        var rs = [];
        lista(c.respostas).slice(0, 5).forEach(function (r) {
          try {
            if (!r || !r.escola) return;
            if (r.cala === true) rs.push({ escola: txt(r.escola), no: r.no, cala: true, perto: txt(r.perto), onde: txt(r.onde), fonte: r.fonte });
            else if (r.diz && r.onde) rs.push({ escola: txt(r.escola), no: r.no, cala: false, diz: txt(r.diz), onde: txt(r.onde), fonte: r.fonte });
          } catch (e) {}
        });
        if (rs.length < 2) return;
        casos.push({ id: U.idOk(c.id) ? c.id : 'c' + i, pergunta: txt(c.pergunta), respostas: rs });
      } catch (e) {}
    });
    if (!casos.length) return;
    var reduz = !!U.reduz;
    var G = A.guarda, un = dados && dados.unidade;
    var chave = U.idOk(args.id) && un && U.idOk(un.id) ? un.id + '.' + args.id : null;

    // estado por caso: a resposta da pessoa, se já virou, com quem ficou, a carta aberta
    var E = {};
    casos.forEach(function (c) { E[c.id] = { minha: '', virou: false, fiquei: '', aberta: -1, viradas: 0 }; });
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) salvo.split('\n').forEach(function (l) {
        var m = /^\[([a-z0-9-]+)\] (minha|fiquei com): (.*)$/.exec(l);
        if (!m || !E[m[1]]) return;
        if (m[2] === 'minha') { E[m[1]].minha = m[3].replace(/ ⏎ /g, '\n'); E[m[1]].virou = true; }
        else { E[m[1]].fiquei = m[3]; E[m[1]].virou = true; }
      });
      casos.forEach(function (c) { var e = E[c.id]; if (e.virou) e.viradas = c.respostas.length; });
    } catch (e) {}
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try {
        var linhas = [];
        casos.forEach(function (c) {
          var e = E[c.id];
          if (!e.virou) return;
          linhas.push('[' + c.id + '] minha: ' + (e.minha.trim() ? e.minha.trim().replace(/\n+/g, ' ⏎ ') : '(virou sem escrever)'));
          if (e.fiquei) linhas.push('[' + c.id + '] fiquei com: ' + e.fiquei);
        });
        G.resposta(chave, linhas.join('\n'));
      } catch (e) {}
    }

    var ci = 0, largo = null, timers = [];
    function C() { return casos[ci]; }
    function S() { return E[C().id]; }

    var raiz = h('div', { class: 'pc-c pc-tresp' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha um caso. Antes de ver o que cada escola diz, escreva a sua resposta; depois vire as cartas.'));
    var abas = h('div', { class: 'pc-tresp-abas', role: 'group', 'aria-label': 'Casos' });
    var corpo = h('div', { class: 'pc-tresp-corpo' });
    raiz.appendChild(abas); raiz.appendChild(corpo);
    el.appendChild(raiz);
    if (casos.length > 1) casos.forEach(function (c, i) {
      abas.appendChild(h('button', { type: 'button', class: 'pc-tresp-aba', 'aria-pressed': i === ci ? 'true' : 'false', onclick: function () { ci = i; marcaAbas(); desenha(); } },
        h('span', { class: 'pc-tresp-aba-k' }, 'Caso ' + (i + 1)), h('span', { class: 'pc-tresp-aba-t' }, c.pergunta)));
    });
    else abas.hidden = true;
    function marcaAbas() { Array.prototype.forEach.call(abas.children, function (b, i) { b.setAttribute('aria-pressed', i === ci ? 'true' : 'false'); b.classList.toggle('pc-tresp-feito', E[casos[i].id].virou); }); }

    // ---------- conteúdo de uma carta ----------
    function face(r) {
      var f = fonteDe(dados, r.fonte), c = [];
      c.push(h('p', { class: 'pc-tresp-escola' }, r.escola));
      if (r.cala) {
        c.push(h('p', { class: 'pc-tresp-cala' }, 'Esta escola não fala disto.'));
        if (r.perto) c.push(h('p', { class: 'pc-tresp-diz' }, r.perto));
      } else c.push(h('p', { class: 'pc-tresp-diz' }, r.diz));
      if (r.onde) c.push(h('p', { class: 'pc-tresp-onde' }, r.onde));
      if (f) c.push(U.fonte(f.titulo || 'fonte', f.url));
      return c;
    }

    // ---------- antes de virar ----------
    function antes() {
      var e = S();
      var ta = h('textarea', { class: 'pc-d2-campo', rows: 3, maxlength: 1500, 'aria-label': 'A sua resposta, antes de ver as escolas' });
      ta.value = e.minha;
      var vira = h('button', { type: 'button', class: 'pc-c-bt pc-tresp-pri', disabled: !e.minha.trim(), onclick: function () { e.minha = ta.value; comeca(); } }, 'Virar as cartas');
      ta.addEventListener('input', function () { e.minha = ta.value; vira.disabled = !ta.value.trim(); });
      return h('div', { class: 'pc-tresp-antes' },
        h('p', { class: 'pc-c-k' }, 'Antes de ver: a sua resposta'), ta,
        h('div', { class: 'pc-c-ctl' }, vira, h('button', { type: 'button', class: 'pc-tresp-sem', onclick: function () { e.minha = ta.value; comeca(); } }, 'Virar sem escrever')));
    }
    function comeca() {
      var e = S();
      e.virou = true; e.viradas = reduz ? C().respostas.length : 0; e.aberta = 0;
      grava(); marcaAbas(); desenha();
      if (!reduz) viraUmaAUma();
      U.anuncia('As cartas estão virando.');
    }
    function viraUmaAUma() {
      limpaTimers();
      var c = C(), e = S(), n = c.respostas.length;
      (function proxima() {
        if (e.viradas >= n) return;
        e.viradas++;
        viraCarta(e.viradas - 1);
        if (largo) { e.aberta = e.viradas - 1; poePainel(); }
        timers.push(setTimeout(proxima, 650));
      })();
    }
    function limpaTimers() { timers.forEach(clearTimeout); timers = []; }

    // ---------- desenhar ----------
    var cartas = [], painel = null;
    function carta(r, k, n) {
      var e = S();
      var virada = e.viradas > k;
      var b = h('button', { type: 'button', class: 'pc-tresp-carta' + (virada ? ' pc-tresp-aberta' : '') + (r.cala ? ' pc-tresp-cala-c' : ''), 'aria-pressed': largo && e.aberta === k ? 'true' : 'false' });
      b.addEventListener('click', function () {
        if (!e.virou) return;
        if (e.viradas <= k) { e.viradas = Math.max(e.viradas, k + 1); viraCarta(k); }
        if (largo) { e.aberta = k; poePainel(); }
      });
      preencheCarta(b, r, virada);
      return b;
    }
    function preencheCarta(b, r, virada) {
      U.limpa(b);
      if (!virada) {
        b.appendChild(h('span', { class: 'pc-tresp-costas', 'aria-hidden': 'true' }));
        b.appendChild(h('span', { class: 'pc-tresp-escola' }, r.escola));
        b.appendChild(h('span', { class: 'pc-tresp-dica' }, S().virou ? 'toque para virar' : 'carta virada para baixo'));
        b.setAttribute('aria-label', r.escola + ': carta virada para baixo');
      } else if (largo) {
        b.appendChild(h('span', { class: 'pc-tresp-escola' }, r.escola));
        b.appendChild(h('span', { class: 'pc-tresp-dica' }, r.cala ? 'não fala disto' : r.onde));
        b.setAttribute('aria-label', r.escola + (r.cala ? ': não fala disto' : ': ' + r.onde) + '. Abrir ao lado.');
      } else {
        b.removeAttribute('aria-label');
        face(r).forEach(function (x) { b.appendChild(x); });
      }
    }
    function viraCarta(k) {
      var b = cartas[k], r = C().respostas[k];
      if (!b) return;
      b.classList.add('pc-tresp-aberta');
      if (!reduz) { b.classList.remove('pc-tresp-vira'); void b.offsetWidth; b.classList.add('pc-tresp-vira'); }
      preencheCarta(b, r, true);
      if (S().viradas >= C().respostas.length) fimTalvez();
    }
    var fimCx = null, btTodas = null;
    function fimTalvez() {
      if (!fimCx) return;
      U.limpa(fimCx);
      var e = S(), c = C();
      if (e.viradas < c.respostas.length) return;
      if (btTodas) { btTodas.remove(); btTodas = null; }
      fimCx.appendChild(h('p', { class: 'pc-tresp-q' }, 'Com quem você ficou?'));
      var opc = c.respostas.filter(function (r) { return !r.cala; }).map(function (r) { return r.escola; }).concat(['Com nenhuma']);
      var g = h('div', { class: 'pc-tresp-fico', role: 'group', 'aria-label': 'Com quem você ficou?' });
      opc.forEach(function (o) {
        g.appendChild(h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': e.fiquei === o ? 'true' : 'false', onclick: function () {
          e.fiquei = e.fiquei === o ? '' : o; grava();
          Array.prototype.forEach.call(g.children, function (x) { x.setAttribute('aria-pressed', x.textContent === e.fiquei ? 'true' : 'false'); });
          U.anuncia(e.fiquei ? 'Você ficou com: ' + e.fiquei + '.' : 'Escolha desfeita.');
        } }, o));
      });
      fimCx.appendChild(g);
      if (e.minha.trim()) fimCx.appendChild(h('p', { class: 'pc-tresp-minha' }, h('span', { class: 'pc-c-k' }, 'Você tinha escrito'), h('span', { class: 'pc-tresp-minha-t' }, e.minha.trim())));
      fimCx.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-tresp-sem', onclick: function () { e.virou = false; e.viradas = 0; e.fiquei = ''; e.aberta = -1; grava(); marcaAbas(); desenha(); } }, 'Recomeçar este caso')));
    }
    function poePainel() {
      if (!painel) return;
      U.limpa(painel);
      var e = S(), c = C();
      cartas.forEach(function (b, k) { b.setAttribute('aria-pressed', e.aberta === k ? 'true' : 'false'); });
      if (!e.virou) { painel.appendChild(antes()); return; }
      var r = c.respostas[e.aberta];
      if (r && e.viradas > e.aberta) {
        var cx = h('div', { class: 'pc-tresp-lida' + (reduz ? '' : ' pc-c-sobe') });
        face(r).forEach(function (x) { cx.appendChild(x); });
        if (A.focar && U.idOk(r.no)) cx.appendChild(h('button', { type: 'button', class: 'pc-tresp-atlas', onclick: function () { try { A.focar({ no: r.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } catch (x) {} } }, 'Ver ' + r.escola + ' no atlas'));
        painel.appendChild(cx);
      }
      fimCx = h('div', { class: 'pc-tresp-fim' });
      painel.appendChild(fimCx);
      fimTalvez();
    }
    function desenha() {
      try {
        limpaTimers();
        U.limpa(corpo); cartas = []; painel = null; fimCx = null; btTodas = null;
        var c = C(), e = S(), n = c.respostas.length;
        if (largo) {
          var mesa = h('div', { class: 'pc-tresp-mesa', style: { '--n': String(n) } });
          var svg = s('svg', { viewBox: '0 0 400 300', class: 'pc-tresp-tampo', 'aria-hidden': 'true', focusable: 'false' });
          svg.appendChild(s('ellipse', { cx: 200, cy: 156, rx: 150, ry: 96, class: 'pc-tresp-sombra' }));
          svg.appendChild(s('ellipse', { cx: 200, cy: 150, rx: 150, ry: 96, class: 'pc-tresp-madeira' }));
          svg.appendChild(s('ellipse', { cx: 200, cy: 150, rx: 132, ry: 82, class: 'pc-tresp-veio' }));
          svg.appendChild(s('ellipse', { cx: 200, cy: 150, rx: 104, ry: 62, class: 'pc-tresp-veio' }));
          mesa.appendChild(svg);
          mesa.appendChild(h('p', { class: 'pc-tresp-pergunta pc-tresp-centro' }, c.pergunta));
          c.respostas.forEach(function (r, k) {
            var b = carta(r, k, n);
            var a = -Math.PI / 2 + k * 2 * Math.PI / n;
            // as cartas ficam dentro da mesa (a meia largura da carta não sai pelas bordas)
            b.style.setProperty('left', 'clamp(var(--pc-tresp-mc), ' + (50 + Math.cos(a) * 38).toFixed(2) + '%, calc(100% - var(--pc-tresp-mc)))');
            b.style.setProperty('top', (50 + Math.sin(a) * 39).toFixed(2) + '%');
            mesa.appendChild(b);
            cartas.push(b);
          });
          painel = h('div', { class: 'pc-tresp-painel', 'aria-live': 'polite' });
          corpo.appendChild(h('div', { class: 'pc-tresp-lado' }, mesa, painel));
          poePainel();
        } else {
          corpo.appendChild(h('p', { class: 'pc-tresp-pergunta' }, c.pergunta));
          if (!e.virou) corpo.appendChild(antes());
          var pilha = h('div', { class: 'pc-tresp-pilha' });
          c.respostas.forEach(function (r, k) { var b = carta(r, k, n); pilha.appendChild(b); cartas.push(b); });
          corpo.appendChild(pilha);
          if (e.virou && e.viradas < n) { btTodas = h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { viraUmaAUma(); } }, 'Virar todas')); corpo.appendChild(btTodas); }
          fimCx = h('div', { class: 'pc-tresp-fim' });
          corpo.appendChild(fimCx);
          fimTalvez();
        }
      } catch (x) { if (window.console) console.warn('tres-respostas:', x); }
    }

    U.aoMedir(raiz, function (w) {
      var l = w >= 600;
      raiz.classList.toggle('pc-largo', l);
      raiz.classList.toggle('pc-tresp-lado2', w >= 900);
      if (l !== largo) { largo = l; desenha(); }
    });
    if (largo === null) { largo = false; desenha(); }
    marcaAbas();

    // gêmeo em texto
    var linhas = [];
    casos.forEach(function (c) { c.respostas.forEach(function (r) { linhas.push([c.pergunta, r.escola, r.cala ? 'Não fala disto.' + (r.perto ? ' ' + r.perto : '') : r.diz, r.onde]); }); });
    raiz.appendChild(U.tabela('Ver todas as respostas em texto', ['Caso', 'Escola', 'O que diz (paráfrase)', 'Onde'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A mesa é desenho do Aprendiz. O que cada escola diz é paráfrase nossa, presa à passagem indicada; quando a escola não trata do caso, a carta diz isso.'));
  });
})();
