// Peça genérica "lentes": as explicações lado a lado, como cartas viradas. A pessoa escolhe a ordem em que vira;
// cada carta diz o que a lente explica, de quem é e o que ela não explica (a objeção). No fim, duas perguntas
// sem resposta certa: qual explica mais? de qual você sentiu falta? A voz da tradição tem o mesmo tamanho das outras.
// O conteúdo vem da unidade aberta (dados.unidade.lentes, com fonte, grau e ressalva); a peça não escreve nada sobre a fé.
//
// args (todos opcionais):
//   {
//     "ordem": ["tradicao", "historia", "antropologia"],   (ids de lente na ordem das cartas na mesa; padrão: a ordem fixa do atlas)
//     "titulo": "texto curto",
//     "id": "lentes-1"                                     (guarda a ordem e as duas escolhas em "<unidade>.<id>", como texto)
//   }
// Exemplo:
//   { "ordem": ["tradicao", "historia", "antropologia", "sociologia", "ecologia", "cognitiva"], "id": "lentes" }
// Lê: dados.unidade.lentes [{ id, diz, quem, objecao, fonte, certeza, ressalva }] e dados.atlas.lentes [{ id, nome }].
// Sem lentes na unidade, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var NOMES = { tradicao: 'A tradição sobre si', historia: 'História', antropologia: 'Antropologia', sociologia: 'Sociologia', ecologia: 'Ecologia e economia', cognitiva: 'Ciência cognitiva' };
  var ORDEM_FIXA = ['tradicao', 'historia', 'antropologia', 'sociologia', 'ecologia', 'cognitiva'];
  function txt(v) { return v == null ? '' : String(v); }

  APRENDIZ.peca('lentes', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var u = dados && dados.unidade;
    var cruas = u && Array.isArray(u.lentes) ? u.lentes.filter(function (l) { return l && U.idOk(l.id) && l.diz; }) : [];
    if (!cruas.length) return;
    var nomes = {};
    Object.keys(NOMES).forEach(function (k) { nomes[k] = NOMES[k]; });
    var fixa = ORDEM_FIXA.slice();
    try { if (dados.atlas && Array.isArray(dados.atlas.lentes)) { fixa = []; dados.atlas.lentes.forEach(function (l) { nomes[l.id] = l.nome; fixa.push(l.id); }); } } catch (e) {}
    var ordem = Array.isArray(args.ordem) && args.ordem.length ? args.ordem.filter(U.idOk) : fixa;
    var porId = {};
    cruas.forEach(function (l) { if (!porId[l.id]) porId[l.id] = l; });
    var lentes = ordem.filter(function (id) { return porId[id]; }).map(function (id) { return porId[id]; });
    cruas.forEach(function (l) { if (lentes.indexOf(l) < 0) lentes.push(l); });
    var reduz = !!U.reduz;
    var G = window.APRENDIZ.guarda, chave = U.idOk(args.id) && u && U.idOk(u.id) ? u.id + '.' + args.id : null;

    // estado: a ordem em que a pessoa virou e as duas escolhas
    var viradas = [], mais = null, falta = null;
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) salvo.split('\n').forEach(function (l) {
        var m = /^ordem: (.*)$/.exec(l), a = /^explica mais: (.*)$/.exec(l), b = /^senti falta: (.*)$/.exec(l);
        if (m) m[1].split(',').forEach(function (n) { var id = idDoNome(n.trim()); if (id && viradas.indexOf(id) < 0) viradas.push(id); });
        if (a) mais = idDoNome(a[1].trim()) || null;
        if (b) falta = b[1].trim() === 'outra explicação' ? 'outra' : (idDoNome(b[1].trim()) || null);
      });
    } catch (e) {}
    function idDoNome(n) { var r = null; lentes.forEach(function (l) { if (nomes[l.id] === n || l.id === n) r = l.id; }); return r; }
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try {
        var linhas = [];
        if (viradas.length) linhas.push('ordem: ' + viradas.map(function (id) { return nomes[id] || id; }).join(', '));
        if (mais) linhas.push('explica mais: ' + (nomes[mais] || mais));
        if (falta) linhas.push('senti falta: ' + (falta === 'outra' ? 'outra explicação' : (nomes[falta] || falta)));
        G.resposta(chave, linhas.join('\n'));
      } catch (e) {}
    }

    var raiz = h('div', { class: 'pc-c pc-len' + (reduz ? ' pc-reduz' : ''), 'data-dominio': 'lente' });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, lentes.length + (lentes.length === 1 ? ' explicação' : ' explicações') + ' viradas para baixo. Vire na ordem que quiser: nenhuma fecha a questão.'));
    var mesa = h('div', { class: 'pc-len-mesa', role: 'list' });
    raiz.appendChild(mesa);
    var acoes = h('div', { class: 'pc-c-ctl' });
    raiz.appendChild(acoes);
    var fim = h('div', { class: 'pc-len-fim', 'aria-live': 'polite' });
    raiz.appendChild(fim);
    el.appendChild(raiz);

    var virarTodas = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { lentes.forEach(function (l) { if (viradas.indexOf(l.id) < 0) viradas.push(l.id); }); grava(); desenha(); } }, 'Virar todas');
    var recomecar = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { viradas = []; mais = null; falta = null; grava(); desenha(); } }, 'Virar de volta');
    acoes.appendChild(virarTodas); acoes.appendChild(recomecar);

    function lupa() {
      var g = s('svg', { viewBox: '0 0 64 64', class: 'pc-len-lupa', 'aria-hidden': 'true' });
      g.appendChild(s('circle', { cx: 27, cy: 27, r: 17, class: 'pc-len-vidro' }));
      g.appendChild(s('path', { d: 'M18 22a10 10 0 0 1 9-7', class: 'pc-len-brilho' }));
      g.appendChild(s('path', { d: 'M40 40L54 54', class: 'pc-len-cabo' }));
      return g;
    }
    function carta(l, i) {
      var vi = viradas.indexOf(l.id), virada = vi >= 0;
      var li = h('div', { class: 'pc-len-carta', role: 'listitem', 'data-virada': virada ? '1' : '0' });
      if (!virada) {
        li.appendChild(h('button', { type: 'button', class: 'pc-len-costas', 'aria-label': 'Virar a carta ' + (i + 1), onclick: function () { vira(l.id, li); } },
          lupa(), h('span', { class: 'pc-len-costas-n' }, 'Carta ' + (i + 1)), h('span', { class: 'pc-len-costas-v' }, 'Virar')));
        return li;
      }
      var cab = h('div', { class: 'pc-len-cab' },
        h('span', { class: 'pc-len-ord', title: 'A ' + (vi + 1) + 'ª que você virou' }, (vi + 1) + 'ª'),
        h('h4', { class: 'pc-len-nome' }, U.glifo('lente'), ' ', nomes[l.id] || l.id));
      li.appendChild(cab);
      li.appendChild(h('p', { class: 'pc-len-diz' }, txt(l.diz)));
      if (l.quem) li.appendChild(h('p', { class: 'pc-len-quem' }, h('span', { class: 'pc-len-r' }, 'De quem: '), txt(l.quem)));
      if (l.objecao) li.appendChild(h('div', { class: 'pc-len-obj' }, h('p', { class: 'pc-len-r' }, 'O que ela não explica'), h('p', null, txt(l.objecao))));
      if (l.certeza === 'media' || l.certeza === 'baixa') {
        li.appendChild(h('p', { class: 'pc-len-grau' }, h('span', { class: 'selo ' + l.certeza }, l.certeza === 'media' ? 'conferido em parte' : 'sem fonte conferida'), l.ressalva ? ' ' + txt(l.ressalva) : ''));
      }
      var f = fonteDe(dados, l.fonte);
      if (f) li.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      return li;
    }
    function vira(id, li) {
      if (viradas.indexOf(id) >= 0) return;
      function troca() { viradas.push(id); grava(); desenha(id); }
      if (reduz || !li.animate) { troca(); return; }
      var a = li.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 160, easing: 'ease-in' });
      a.onfinish = troca;
    }
    function desenha(recem) {
      U.limpa(mesa);
      lentes.forEach(function (l, i) {
        var c = carta(l, i);
        mesa.appendChild(c);
        if (recem === l.id) {
          if (!reduz && c.animate) c.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 220, easing: 'ease-out' });
          var alvo = c.querySelector('.pc-len-nome'); if (alvo) { alvo.setAttribute('tabindex', '-1'); try { alvo.focus({ preventScroll: true }); } catch (e) {} }
        }
      });
      virarTodas.hidden = viradas.length >= lentes.length;
      recomecar.hidden = !viradas.length;
      desenhaFim();
    }
    function desenhaFim() {
      U.limpa(fim);
      if (viradas.length < lentes.length || lentes.length < 2) return;
      fim.appendChild(h('p', { class: 'pc-len-fim-t' }, 'Todas viradas. Agora, sem resposta certa:'));
      var op = lentes.map(function (l) { return { id: l.id, rotulo: nomes[l.id] || l.id }; });
      fim.appendChild(h('p', { class: 'pc-c-k' }, 'Qual explica mais?'));
      fim.appendChild(U.botoes(op, mais, function (v) { mais = v; grava(); conclui(); }, 'Qual explica mais'));
      fim.appendChild(h('p', { class: 'pc-c-k' }, 'De qual você sentiu falta?'));
      fim.appendChild(U.botoes(op.concat([{ id: 'outra', rotulo: 'De outra, que não está aqui' }]), falta, function (v) { falta = v; grava(); conclui(); }, 'De qual sentiu falta'));
      var resp = h('p', { class: 'pc-len-resp' });
      fim.appendChild(resp);
      function conclui() {
        if (!mais || !falta) { resp.textContent = ''; return; }
        resp.textContent = 'Anotado' + (chave ? ' no seu caderno' : '') + '. Outra pessoa escolheria outras; todas as leituras continuam de pé.';
      }
      conclui();
    }
    desenha();
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 760); raiz.classList.toggle('pc-len-estreito', w < 480); });
    raiz.appendChild(U.tabela('Ver todas as explicações em texto', ['Lente', 'O que diz', 'De quem', 'O que não explica'], lentes.map(function (l) { return [nomes[l.id] || l.id, txt(l.diz), txt(l.quem), txt(l.objecao)]; })));
  });

  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
})();
