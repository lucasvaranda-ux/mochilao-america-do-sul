// Cena "o-que-depende" (U16, Roma e os estoicos): dois cestos, "depende de mim" e "não depende de mim". A pessoa escreve
// de três a oito coisas do dia dela (ou usa os exemplos) e põe cada uma num cesto (arrasto no computador, botões sempre).
// Depois a cena mostra como o Manual de Epicteto reparte o que ele nomeia, lado a lado com a escolha da pessoa, sem dizer
// certo ou errado. O centro é a faixa das três vozes, em degraus (de quem nasceu escravizado a quem foi imperador): a pessoa
// toca num item que o Manual põe em "não depende de mim" e vê o que cada um escreveu sobre perder aquilo, na condição em
// que estava. Voz sem passagem para o item fica apagada (não se inventa). Os cestos e os degraus são desenho do Aprendiz.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "exemplos": ["…", "…"],                                  (opcional, até 8)
//     "manual": { "onde": "Enchiridion 1", "meu": ["…"], "nao_meu": ["…"], "fonte": "id" },   (opcional; só as
//                                                               palavras que estão no texto, na tradução escolhida)
//     "vozes": [                                               (opcional, até 5, na ordem dos degraus)
//       { "nome": "Epicteto", "no": "epicteto" (opcional), "condicao": "…", "quando_txt": "…" (opcional), "fonte": "id",
//         "sobre": [ { "item": "os bens", "diz": "…", "onde": "Cartas a Lucílio 18", "fonte": "id" } ] } ],  (opcional)
//     "pergunta": "…",                                         (opcional: um campo no fim)
//     "id": "cestos"                                           (opcional: guarda os cestos e a resposta em "<unidade>.<id>")
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "exemplos": ["O trânsito", "A minha resposta"], "manual": { "onde": "Enchiridion 1", "meu": ["…"], "nao_meu": ["…"], "fonte": "s3" }, "id": "cestos" }
// Sem exemplos, sem manual e sem vozes, a peça some. Movimento reduzido: nada anima; os botões fazem tudo.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function textos(v, n) { return lista(v).filter(function (x) { return typeof x === 'string' && x.trim(); }).slice(0, n).map(function (x) { return x.trim(); }); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('o-que-depende', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ;
    var exemplos = textos(args.exemplos, 8);
    var man = null;
    if (args.manual && typeof args.manual === 'object') {
      var mm = textos(args.manual.meu, 12), mn = textos(args.manual.nao_meu, 12);
      if (mm.length || mn.length) man = { onde: txt(args.manual.onde), meu: mm, nao: mn, fonte: args.manual.fonte };
    }
    var vozes = lista(args.vozes).filter(function (v) { return v && v.nome; }).slice(0, 5).map(function (v) {
      return { nome: txt(v.nome), no: v.no, condicao: txt(v.condicao), quando: txt(v.quando_txt), fonte: v.fonte,
        sobre: lista(v.sobre).filter(function (x) { return x && x.item && x.diz; }).slice(0, 12).map(function (x) { return { item: txt(x.item), diz: txt(x.diz), onde: txt(x.onde), fonte: x.fonte }; }) };
    });
    if (!exemplos.length && !man && !vozes.length) return;
    var reduz = !!U.reduz;
    var G = A.guarda, un = dados && dados.unidade;
    var chave = U.idOk(args.id) && un && U.idOk(un.id) ? un.id + '.' + args.id : null;

    // itens da faixa das vozes: os de "não depende" do Manual que alguma voz trata, depois os outros "sobre"
    var itensV = [], vistosV = {};
    function poeItemV(t) { var k = U.norm(t); if (!vistosV[k]) { vistosV[k] = 1; itensV.push(t); } }
    if (man) man.nao.forEach(function (t) { if (vozes.some(function (v) { return v.sobre.some(function (x) { return U.norm(x.item) === U.norm(t); }); })) poeItemV(t); });
    vozes.forEach(function (v) { v.sobre.forEach(function (x) { poeItemV(x.item); }); });

    // estado: os itens da pessoa ({ t, c: 'meu' | 'nao' | '' }), o item das vozes, a resposta
    var itens = [], itemV = itensV[0] || '', resposta = '', viuManual = false;
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) salvo.split('\n').forEach(function (l) {
        var m = /^(Depende de mim|Não depende de mim|Sem cesto): (.*)$/.exec(l);
        if (m) m[2].split(' · ').forEach(function (t) { t = t.trim(); if (t && itens.length < 8) itens.push({ t: t.slice(0, 80), c: m[1] === 'Depende de mim' ? 'meu' : m[1] === 'Sem cesto' ? '' : 'nao' }); });
        var r = /^Resposta: (.*)$/.exec(l); if (r) resposta = r[1].replace(/ ⏎ /g, '\n');
      });
      if (itens.some(function (x) { return x.c; })) viuManual = true;
    } catch (e) {}
    var tGrava = 0;
    function grava() {
      if (!chave || !G || !G.resposta) return;
      clearTimeout(tGrava);
      tGrava = setTimeout(function () {
        try {
          var l = [];
          var de = itens.filter(function (x) { return x.c === 'meu'; }).map(function (x) { return x.t; });
          var nd = itens.filter(function (x) { return x.c === 'nao'; }).map(function (x) { return x.t; });
          var sc = itens.filter(function (x) { return !x.c; }).map(function (x) { return x.t; });
          if (de.length) l.push('Depende de mim: ' + de.join(' · '));
          if (nd.length) l.push('Não depende de mim: ' + nd.join(' · '));
          if (sc.length) l.push('Sem cesto: ' + sc.join(' · '));
          if (resposta.trim()) l.push('Resposta: ' + resposta.trim().replace(/\n+/g, ' ⏎ '));
          G.resposta(chave, l.join('\n'));
        } catch (e) {}
      }, 300);
    }

    var largo = null, finoPonteiro = !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches);
    var raiz = h('div', { class: 'pc-c pc-depende' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var secCestos = h('section', { class: 'pc-depende-sec', 'aria-label': 'Os dois cestos' });
    var secVozes = h('section', { class: 'pc-depende-sec pc-depende-sec-v', 'aria-label': 'Três vozes' });
    var secFim = h('div', { class: 'pc-depende-fim' });
    raiz.appendChild(secCestos); raiz.appendChild(secVozes); raiz.appendChild(secFim);
    el.appendChild(raiz);

    // ---------- um cesto desenhado ----------
    function cestoSvg() {
      var svg = s('svg', { viewBox: '0 0 120 54', class: 'pc-depende-cesto-svg', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('path', { d: 'M22 20C22 4 98 4 98 20', class: 'pc-depende-alca' }));
      svg.appendChild(s('path', { d: 'M8 20H112L100 52H20Z', class: 'pc-depende-palha' }));
      for (var i = 0; i < 3; i++) svg.appendChild(s('path', { d: 'M' + (10 + i * 3) + ' ' + (28 + i * 8) + 'H' + (110 - i * 3), class: 'pc-depende-trama' }));
      for (var j = 1; j < 8; j++) svg.appendChild(s('path', { d: 'M' + (8 + j * 13) + ' 20L' + (20 + j * 10) + ' 52', class: 'pc-depende-trama' }));
      return svg;
    }

    // ---------- os cestos ----------
    var campo = null;
    function desenhaCestos() {
      U.limpa(secCestos);
      secCestos.appendChild(h('p', { class: 'pc-c-k' }, 'Primeiro passo: os dois cestos'));
      secCestos.appendChild(h('p', { class: 'pc-c-instr' }, 'Escreva de três a oito coisas do seu dia' + (exemplos.length ? ' (ou use os exemplos)' : '') + ' e ponha cada uma num cesto.' + (largo && finoPonteiro ? ' Dá para arrastar.' : '')));
      // escrever
      campo = h('input', { type: 'text', class: 'pc-d2-campo', maxlength: 80, placeholder: 'Uma coisa do seu dia', 'aria-label': 'Uma coisa do seu dia' });
      var poe = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { acrescenta(campo.value); } }, 'Pôr na lista');
      campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); acrescenta(campo.value); } });
      var linha = h('div', { class: 'pc-depende-escreve' }, campo, poe);
      if (itens.length >= 8) { campo.disabled = true; poe.disabled = true; }
      secCestos.appendChild(linha);
      var ctl = h('div', { class: 'pc-c-ctl' });
      if (exemplos.length && itens.length < 8) ctl.appendChild(h('button', { type: 'button', class: 'pc-depende-link', onclick: function () { exemplos.forEach(function (t) { acrescenta(t, true); }); desenhaCestos(); poeFoco(); } }, 'Usar os exemplos'));
      if (itens.length) ctl.appendChild(h('button', { type: 'button', class: 'pc-depende-link', onclick: function () { itens = []; viuManual = false; grava(); desenhaCestos(); } }, 'Apagar a lista'));
      if (ctl.firstChild) secCestos.appendChild(ctl);

      var soltos = itens.filter(function (x) { return !x.c; });
      if (largo) {
        // computador: os soltos em cima, os dois cestos e o Manual lado a lado
        if (soltos.length) {
          var pool = h('ul', { class: 'pc-depende-soltos', 'aria-label': 'Ainda sem cesto' });
          itens.forEach(function (x, i) { if (!x.c) pool.appendChild(item(x, i)); });
          secCestos.appendChild(pool);
        }
        var g = h('div', { class: 'pc-depende-cestos' + (man && viuManual ? ' pc-depende-tres' : '') });
        g.appendChild(cesto('meu', 'Depende de mim'));
        g.appendChild(cesto('nao', 'Não depende de mim'));
        if (man && viuManual) g.appendChild(manualCx());
        secCestos.appendChild(g);
      } else {
        if (itens.length) {
          var ul = h('ul', { class: 'pc-depende-lista' });
          itens.forEach(function (x, i) { ul.appendChild(item(x, i)); });
          secCestos.appendChild(ul);
        }
        var de = itens.filter(function (x) { return x.c === 'meu'; }).length, nd = itens.filter(function (x) { return x.c === 'nao'; }).length;
        secCestos.appendChild(h('div', { class: 'pc-depende-totais' },
          h('div', { class: 'pc-depende-total' }, cestoSvg(), h('span', { class: 'pc-depende-total-n num' }, String(de)), h('span', null, 'depende de mim')),
          h('div', { class: 'pc-depende-total' }, cestoSvg(), h('span', { class: 'pc-depende-total-n num' }, String(nd)), h('span', null, 'não depende de mim'))));
        if (man && viuManual) secCestos.appendChild(manualCx());
      }
      if (man && !viuManual) {
        var feitos = itens.filter(function (x) { return x.c; }).length;
        secCestos.appendChild(h('div', { class: 'pc-c-ctl' },
          h('button', { type: 'button', class: 'pc-c-bt' + (feitos ? ' pc-depende-pri' : ''), onclick: function () { viuManual = true; desenhaCestos(); U.anuncia('Ao lado, como o Manual reparte.'); } }, feitos ? 'Ver como o Manual reparte' : 'Pular e ver como o Manual reparte')));
      }
    }
    function acrescenta(t, quieto) {
      t = txt(t).trim().slice(0, 80);
      if (!t || itens.length >= 8 || itens.some(function (x) { return U.norm(x.t) === U.norm(t); })) { if (!quieto && campo) campo.value = ''; return; }
      itens.push({ t: t, c: '' });
      grava();
      if (!quieto) { desenhaCestos(); poeFoco(); }
    }
    function poeFoco() { try { if (campo && !campo.disabled) campo.focus({ preventScroll: true }); } catch (e) {} }
    function poeEm(i, c) {
      if (!itens[i]) return;
      itens[i].c = itens[i].c === c ? '' : c;
      grava(); desenhaCestos();
      U.anuncia(itens[i].t + ': ' + (itens[i].c === 'meu' ? 'depende de mim' : itens[i].c === 'nao' ? 'não depende de mim' : 'sem cesto') + '.');
    }
    function item(x, i) {
      var li = h('li', { class: 'pc-depende-item' + (x.c ? ' pc-depende-em-' + x.c : ''), 'data-i': i });
      var nome = h('span', { class: 'pc-depende-item-t' }, x.t);
      li.appendChild(nome);
      var bts = h('span', { class: 'pc-depende-item-b' },
        h('button', { type: 'button', class: 'pc-depende-bt', 'aria-pressed': x.c === 'meu' ? 'true' : 'false', 'aria-label': x.t + ': depende de mim', onclick: function () { poeEm(i, 'meu'); } }, 'depende'),
        h('button', { type: 'button', class: 'pc-depende-bt', 'aria-pressed': x.c === 'nao' ? 'true' : 'false', 'aria-label': x.t + ': não depende de mim', onclick: function () { poeEm(i, 'nao'); } }, 'não depende'),
        h('button', { type: 'button', class: 'pc-depende-tira', 'aria-label': 'Tirar ' + x.t, title: 'Tirar da lista', onclick: function () { itens.splice(i, 1); grava(); desenhaCestos(); } }, '×'));
      li.appendChild(bts);
      if (largo && finoPonteiro) arrastavel(li, i);
      return li;
    }
    function cesto(c, rot) {
      var cx = h('div', { class: 'pc-depende-cesto', 'data-cesto': c });
      cx.appendChild(h('div', { class: 'pc-depende-cesto-cab' }, cestoSvg(), h('p', { class: 'pc-depende-cesto-t' }, rot), h('span', { class: 'pc-depende-cesto-n num' }, String(itens.filter(function (x) { return x.c === c; }).length))));
      var ul = h('ul', { class: 'pc-depende-dentro' });
      itens.forEach(function (x, i) { if (x.c === c) ul.appendChild(item(x, i)); });
      if (!ul.firstChild) ul.appendChild(h('li', { class: 'pc-depende-vazio' }, largo && finoPonteiro ? 'Arraste para cá' : 'Vazio'));
      cx.appendChild(ul);
      return cx;
    }
    function manualCx() {
      var f = fonteDe(dados, man.fonte);
      var cx = h('div', { class: 'pc-depende-manual' + (reduz ? '' : ' pc-c-sobe') });
      cx.appendChild(h('p', { class: 'pc-c-k' }, 'Como o Manual reparte' + (man.onde ? ' · ' + man.onde : '')));
      var g = h('div', { class: 'pc-depende-man-g' });
      if (man.meu.length) g.appendChild(h('div', null, h('p', { class: 'pc-depende-man-t' }, 'O que depende de nós'), h('ul', null, man.meu.map(function (t) { return h('li', null, t); }))));
      if (man.nao.length) g.appendChild(h('div', null, h('p', { class: 'pc-depende-man-t' }, 'O que não depende de nós'), h('ul', null, man.nao.map(function (t) { return h('li', null, t); }))));
      cx.appendChild(g);
      if (f) cx.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      cx.appendChild(h('p', { class: 'pc-c-nota' }, 'Lado a lado com a sua escolha, sem certo nem errado: o Manual nomeia poucas coisas, e o seu dia tem outras.'));
      return cx;
    }

    // ---------- arrastar (computador, ponteiro fino) ----------
    function arrastavel(li, i) {
      li.classList.add('pc-depende-arrasta');
      li.addEventListener('pointerdown', function (ev) {
        if (ev.button !== 0 || ev.target.closest('button')) return;
        ev.preventDefault();
        var r = li.getBoundingClientRect(), dx = ev.clientX - r.left, dy = ev.clientY - r.top;
        var fantasma = li.cloneNode(true);
        fantasma.classList.add('pc-depende-fantasma');
        fantasma.style.setProperty('width', r.width + 'px');
        fantasma.style.setProperty('left', r.left + 'px'); fantasma.style.setProperty('top', r.top + 'px');
        raiz.appendChild(fantasma);
        li.classList.add('pc-depende-saiu');
        function move(e) {
          fantasma.style.setProperty('left', (e.clientX - dx) + 'px'); fantasma.style.setProperty('top', (e.clientY - dy) + 'px');
          var alvo = alvoEm(e);
          Array.prototype.forEach.call(raiz.querySelectorAll('[data-cesto]'), function (z) { z.classList.toggle('pc-depende-sobre', z === alvo); });
        }
        function solta(e) {
          document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', solta); document.removeEventListener('pointercancel', solta);
          var alvo = e.type === 'pointerup' ? alvoEm(e) : null;
          fantasma.remove(); li.classList.remove('pc-depende-saiu');
          if (alvo) { var c = alvo.getAttribute('data-cesto'); if (itens[i] && itens[i].c !== c) poeEm(i, c); }
          else Array.prototype.forEach.call(raiz.querySelectorAll('[data-cesto]'), function (z) { z.classList.remove('pc-depende-sobre'); });
        }
        document.addEventListener('pointermove', move); document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
      });
    }
    function alvoEm(e) {
      var x = document.elementFromPoint(e.clientX, e.clientY);
      return x && x.closest ? x.closest('[data-cesto]') : null;
    }

    // ---------- a faixa das vozes ----------
    function desenhaVozes() {
      U.limpa(secVozes);
      if (!vozes.length) { secVozes.hidden = true; return; }
      secVozes.hidden = false;
      secVozes.appendChild(h('p', { class: 'pc-c-k' }, 'O mesmo ensino, três condições'));
      secVozes.appendChild(h('p', { class: 'pc-depende-v-tit' }, itensV.length ? 'Toque numa coisa que não depende de nós e veja o que cada um escreveu sobre perdê-la.' : 'Quem escreveu, e de onde.'));
      if (itensV.length) {
        var chips = h('div', { class: 'pc-depende-chips', role: 'group', 'aria-label': 'Perder o quê' });
        itensV.forEach(function (t) {
          chips.appendChild(h('button', { type: 'button', class: 'pc-depende-chip', 'aria-pressed': U.norm(t) === U.norm(itemV) ? 'true' : 'false', onclick: function () { itemV = t; desenhaVozes(); U.anuncia('Perder ' + t + '.'); } }, t));
        });
        secVozes.appendChild(chips);
      }
      var n = vozes.length;
      var escada = h('ol', { class: 'pc-depende-escada', style: { '--n': String(n) } });
      vozes.forEach(function (v, k) {
        var fala = null;
        v.sobre.forEach(function (x) { if (!fala && U.norm(x.item) === U.norm(itemV)) fala = x; });
        var col = h('li', { class: 'pc-depende-voz' + (itemV && !fala ? ' pc-depende-apagada' : '') });
        var deg = h('div', { class: 'pc-depende-degrau' });
        deg.style.setProperty('--k', String(k));
        deg.appendChild(degrauSvg(k, n));
        deg.appendChild(h('p', { class: 'pc-depende-nome' }, v.nome));
        if (v.condicao) deg.appendChild(h('p', { class: 'pc-depende-cond' }, v.condicao));
        if (v.quando) deg.appendChild(h('p', { class: 'pc-depende-quando' }, v.quando));
        col.appendChild(deg);
        var cart = h('div', { class: 'pc-depende-fala' + (fala && !reduz ? ' pc-c-sobe' : '') });
        if (fala) {
          cart.appendChild(h('p', { class: 'pc-depende-diz' }, fala.diz));
          if (fala.onde) cart.appendChild(h('p', { class: 'pc-depende-onde' }, fala.onde));
          var f = fonteDe(dados, fala.fonte || v.fonte);
          if (f) cart.appendChild(U.fonte(f.titulo || 'fonte', f.url));
        } else if (itemV) cart.appendChild(h('p', { class: 'pc-depende-sem' }, 'Sem passagem sobre isto nas fontes desta unidade.'));
        else { var f2 = fonteDe(dados, v.fonte); if (f2) cart.appendChild(U.fonte(f2.titulo || 'fonte', f2.url)); }
        if (cart.firstChild) col.appendChild(cart);
        if (A.focar && U.idOk(v.no)) col.appendChild(h('button', { type: 'button', class: 'pc-depende-atlas', onclick: function () { try { A.focar({ no: v.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } catch (e) {} } }, 'Ver ' + v.nome + ' no atlas'));
        escada.appendChild(col);
      });
      secVozes.appendChild(escada);
    }
    function degrauSvg(k, n) {
      // uma escada pequena, com o degrau desta voz aceso
      var svg = s('svg', { viewBox: '0 0 ' + (n * 20) + ' ' + (n * 12 + 4), class: 'pc-depende-mini', 'aria-hidden': 'true', focusable: 'false' });
      for (var j = 0; j < n; j++) svg.appendChild(s('rect', { x: j * 20, y: (n - j - 1) * 12 + 2, width: 19, height: (j + 1) * 12, class: j === k ? 'pc-depende-mini-a' : 'pc-depende-mini-r' }));
      return svg;
    }

    // ---------- pergunta do fim ----------
    function desenhaFim() {
      U.limpa(secFim);
      if (!args.pergunta) return;
      var q = txt(args.pergunta);
      var ta = h('textarea', { class: 'pc-d2-campo', rows: 3, maxlength: 1500, 'aria-label': q });
      ta.value = resposta;
      ta.addEventListener('input', function () { resposta = ta.value; grava(); });
      secFim.appendChild(h('p', { class: 'pc-depende-q' }, q));
      secFim.appendChild(ta);
    }

    U.aoMedir(raiz, function (w) {
      var l = w >= 700;
      raiz.classList.toggle('pc-largo', l);
      if (l !== largo) { largo = l; desenhaCestos(); }
    });
    if (largo === null) { largo = false; desenhaCestos(); }
    desenhaVozes();
    desenhaFim();

    // gêmeo em texto
    var linhas = [];
    if (man) { man.meu.forEach(function (t) { linhas.push(['Manual' + (man.onde ? ', ' + man.onde : ''), 'depende de nós', t, '']); }); man.nao.forEach(function (t) { linhas.push(['Manual' + (man.onde ? ', ' + man.onde : ''), 'não depende de nós', t, '']); }); }
    vozes.forEach(function (v) { v.sobre.forEach(function (x) { linhas.push([v.nome + (v.condicao ? ' (' + v.condicao + ')' : ''), 'perder ' + x.item, x.diz, x.onde]); }); });
    if (linhas.length) raiz.appendChild(U.tabela('Ver em texto', ['Quem', 'Sobre', 'O que diz', 'Onde'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'Os cestos e os degraus são desenho do Aprendiz. O que cada voz diz é paráfrase nossa, presa à passagem indicada.'));
  });
})();
