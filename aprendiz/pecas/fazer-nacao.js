// Cena "fazer-nacao" (U23, Romantismo e nação): uma mesa de montar com sete gavetas: língua, epopeia ou livro, herói,
// hino, bandeira, paisagem, data. A pessoa escolhe um país e abre as gavetas; cada uma diz quando aquele ingrediente foi
// feito ou escolhido, por quem, e a fonte. Uma régua embaixo põe tudo numa linha (a conta de quantas datas cabem em cem
// anos sai dos próprios args). Um botão compara dois países; gaveta sem item diz "não pesquisado". No fim: "E o que não
// coube em nenhuma gaveta?" (campo, guardado).
// As gavetas são desenho do Aprendiz. A peça NÃO desenha bandeira nem toca hino: só o nome e a data. Não inventa item,
// ano nem autor: tudo chega pelos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "nacoes": [                                  (1 a 4; a primeira abre escolhida)
//       { "id": "brasil", "nome": "Brasil", "no": "brasil-imperio-abolicao",
//         "itens": [                               (item sem "fonte" ou sem "titulo" não entra; um por tipo)
//           { "tipo": "hino",                      (lingua | livro | heroi | hino | bandeira | paisagem | data)
//             "titulo": "…", "ano": 1831, "quando_txt": "…", "quem": "…", "texto": "…", "fonte": "id de fonte da unidade" } ] } ],
//     "de": 1750, "ate": 1930,                     (a régua; sem eles, sai dos anos dos itens)
//     "id": "nacao"                                (opcional: guarda o campo do fim em "<unidade>.<id>", como texto)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "nacoes": [ { "id": "a", "nome": "Exemplo: um país", "itens": [ { "tipo": "hino", "titulo": "Exemplo", "ano": 1831, "quando_txt": "exemplo", "quem": "Exemplo", "texto": "Exemplo.", "fonte": "s11" } ] } ],
//     "de": 1750, "ate": 1930, "id": "nacao" }
// Item sem "ano" fica fora da régua (a gaveta mostra o "quando_txt"). Sem nenhuma nação com item válido, a peça não
// desenha nada (a casca a esconde).
// Celular: as gavetas em lista, cada uma abre no lugar; a régua rola de lado dentro do quadro. Computador: as gavetas em
// grade de 4 por 2 à esquerda, com a gaveta aberta embaixo, e a régua comparada à direita.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var TIPOS = [
    { id: 'lingua', nome: 'Língua' }, { id: 'livro', nome: 'Epopeia ou livro' }, { id: 'heroi', nome: 'Herói' }, { id: 'hino', nome: 'Hino' },
    { id: 'bandeira', nome: 'Bandeira' }, { id: 'paisagem', nome: 'Paisagem' }, { id: 'data', nome: 'Data' }
  ];
  var NOME_T = {};
  TIPOS.forEach(function (t) { NOME_T[t.id] = t.nome; });
  // ícones de gaveta (traço só; desenho do Aprendiz): nenhuma bandeira de país, nenhuma partitura
  var ICONES = {
    lingua: 'M4 6h16v10H11l-5 4v-4H4zM8 10h8M8 13h5',
    livro: 'M3 6c3-1 6-1 9 1c3-2 6-2 9-1v12c-3-1-6-1-9 1c-3-2-6-2-9-1zM12 7v12',
    heroi: 'M12 20V12M7 20h10M8 6c-2 2-2 5 0 7M16 6c2 2 2 5 0 7M10 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    hino: 'M9 17V6l10-2v11M9 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0zM19 15a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z',
    bandeira: 'M6 21V3M6 4h12v9H6',
    paisagem: 'M2 19l7-9l4 5l3-3l6 7zM16 7a2 2 0 1 0 0.01 0',
    data: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M8 14h3'
  };

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function num(v) { return typeof v === 'number' && isFinite(v) ? Math.round(v) : null; }

  APRENDIZ.peca('fazer-nacao', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, uid = 'pc-nac-' + (++serie), reduz = !!U.reduz;

    // ---------- os dados ----------
    var nacoes = [];
    (Array.isArray(args.nacoes) ? args.nacoes : []).slice(0, 4).forEach(function (nc, k) {
      try {
        if (!nc || typeof nc !== 'object') return;
        var nome = limpaT(nc.nome, 40); if (!nome) return;
        var itens = {}, n = 0;
        (Array.isArray(nc.itens) ? nc.itens : []).forEach(function (it) {
          try {
            if (!it || !NOME_T[it.tipo] || itens[it.tipo] || typeof it.fonte !== 'string' || !it.fonte) return;
            var titulo = limpaT(it.titulo, 120); if (!titulo) return;
            itens[it.tipo] = { tipo: it.tipo, titulo: titulo, ano: num(it.ano), quando: limpaT(it.quando_txt, 60), quem: limpaT(it.quem, 120), texto: limpaT(it.texto, 600), fonte: it.fonte };
            n++;
          } catch (e) { /* um item estragado não fecha a gaveta das outras */ }
        });
        if (!n) return;
        nacoes.push({ id: U.idOk(nc.id) ? nc.id : 'nacao-' + k, nome: nome, no: U.idOk(nc.no) ? nc.no : null, itens: itens, n: n });
      } catch (e) {}
    });
    if (!nacoes.length) return;
    var anos = [];
    nacoes.forEach(function (nc) { TIPOS.forEach(function (t) { var it = nc.itens[t.id]; if (it && it.ano != null) anos.push(it.ano); }); });
    var de = num(args.de), ate = num(args.ate);
    if (anos.length) {
      var mn = Math.min.apply(null, anos), mx = Math.max.apply(null, anos);
      if (de == null || de > mn) de = Math.floor((mn - 10) / 10) * 10;
      if (ate == null || ate < mx) ate = Math.ceil((mx + 10) / 10) * 10;
    }
    if (de == null || ate == null || ate - de < 10) { de = null; ate = null; }
    var porNo = {};
    try { ((dados && dados.atlas && dados.atlas.nos) || []).forEach(function (x) { if (x && x.id) porNo[x.id] = x; }); } catch (e) {}

    var G = A.guarda, chave = U.idOk(args.id) && dados && dados.unidade && dados.unidade.id ? dados.unidade.id + '.' + args.id : null;

    var raiz = h('div', { class: 'pc-c pc-nac' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha um país e abra as gavetas: quando cada ingrediente da nação foi feito ou escolhido, e por quem. Depois olhe a régua.'));
    el.appendChild(raiz);

    var a = 0, b = -1, aberta = null;   // a = país escolhido; b = país comparado (-1: nenhum)
    var ctl = h('div', { class: 'pc-nac-ctl' });
    var btsA = U.botoes(nacoes.map(function (nc, i) { return { id: String(i), rotulo: nc.nome }; }), '0', function (v) { a = +v; if (b === a) b = -1; desenhaTudo(); }, 'O país');
    btsA.classList.add('pc-nac-paises');
    ctl.appendChild(h('div', { class: 'pc-nac-ctl-l' }, h('p', { class: 'pc-c-k' }, 'O país'), btsA));
    var comp = null;
    if (nacoes.length > 1) {
      comp = h('div', { class: 'pc-botoes pc-nac-comp', role: 'group', 'aria-label': 'Comparar com' });
      ctl.appendChild(h('div', { class: 'pc-nac-ctl-l' }, h('p', { class: 'pc-c-k' }, 'Comparar com'), comp));
    }
    raiz.appendChild(ctl);
    function desenhaComp() {
      if (!comp) return;
      U.limpa(comp);
      var ops = [{ i: -1, nome: 'Ninguém' }].concat(nacoes.map(function (nc, i) { return { i: i, nome: nc.nome }; }).filter(function (o) { return o.i !== a; }));
      ops.forEach(function (o) {
        comp.appendChild(h('button', { type: 'button', 'aria-pressed': o.i === b ? 'true' : 'false', onclick: function () { b = o.i; desenhaTudo(); } }, o.nome));
      });
    }

    var grade = h('div', { class: 'pc-nac-g' });
    var esq = h('div', { class: 'pc-nac-esq' });
    var dir = h('div', { class: 'pc-nac-dir' });
    grade.appendChild(esq); grade.appendChild(dir);
    raiz.appendChild(grade);

    // ---------- as gavetas ----------
    var mesa = h('div', { class: 'pc-nac-mesa' });
    var painelAb = h('div', { class: 'pc-nac-aberta', 'aria-live': 'polite' });
    var legGav = h('p', { class: 'pc-c-nota pc-nac-gav-leg', hidden: true });   // comparando: de quem é cada ano na gaveta
    esq.appendChild(legGav);
    esq.appendChild(mesa);
    esq.appendChild(painelAb);
    var gavetas = {};
    TIPOS.forEach(function (t) {
      var bt = h('button', { type: 'button', class: 'pc-nac-gav', 'data-tipo': t.id, 'aria-expanded': 'false', 'aria-controls': uid + '-in-' + t.id });
      var ico = s('svg', { viewBox: '0 0 24 24', class: 'pc-nac-ico', 'aria-hidden': 'true' }, s('path', { d: ICONES[t.id] }));
      bt.appendChild(h('span', { class: 'pc-nac-frente' }, ico, h('span', { class: 'pc-nac-gav-n' }, t.nome), h('span', { class: 'pc-nac-anos' })));
      bt.appendChild(h('span', { class: 'pc-nac-puxador', 'aria-hidden': 'true' }));
      var inl = h('div', { class: 'pc-nac-inl', id: uid + '-in-' + t.id, hidden: true });
      bt.addEventListener('click', function () { abre(aberta === t.id ? null : t.id); });
      gavetas[t.id] = { bt: bt, inl: inl, anos: bt.querySelector('.pc-nac-anos') };
      mesa.appendChild(h('div', { class: 'pc-nac-cel' }, bt, inl));
    });
    var btNaoCoube = h('button', { type: 'button', class: 'pc-nac-gav pc-nac-gav8', onclick: function () { try { area.focus(); area.scrollIntoView({ block: 'center', behavior: reduz ? 'auto' : 'smooth' }); } catch (e) {} } },
      h('span', { class: 'pc-nac-frente' }, h('span', { class: 'pc-nac-gav-n' }, 'E o que não coube?'), h('span', { class: 'pc-nac-anos' }, 'a sua gaveta')), h('span', { class: 'pc-nac-puxador', 'aria-hidden': 'true' }));
    mesa.appendChild(h('div', { class: 'pc-nac-cel pc-nac-cel8' }, btNaoCoube));

    function itemCartao(nc, t) {
      var it = nc.itens[t];
      var c = h('div', { class: 'pc-nac-item' + (reduz ? '' : ' pc-c-sobe') });
      c.appendChild(h('p', { class: 'pc-c-k' }, nc.nome));
      if (!it) { c.appendChild(h('p', { class: 'pc-nac-vazio' }, 'Não pesquisado.')); c.classList.add('pc-nac-item-vazio'); return c; }
      c.appendChild(h('p', { class: 'pc-nac-it-t' }, it.titulo));
      var linha = [it.quando || (it.ano != null ? String(it.ano) : ''), it.quem].filter(Boolean).join(' · ');
      if (linha) c.appendChild(h('p', { class: 'pc-nac-it-q' }, linha));
      if (it.texto) c.appendChild(h('p', { class: 'pc-nac-it-x' }, it.texto));
      var f = fonteDe(dados, it.fonte);
      if (f) c.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      return c;
    }
    function conteudo(t) {
      var cx = h('div', { class: 'pc-nac-cx' + (b >= 0 ? ' pc-nac-cx2' : '') });
      cx.appendChild(h('p', { class: 'pc-nac-cx-t' }, NOME_T[t]));
      var par = h('div', { class: 'pc-nac-par' });
      par.appendChild(itemCartao(nacoes[a], t));
      if (b >= 0) par.appendChild(itemCartao(nacoes[b], t));
      cx.appendChild(par);
      return cx;
    }
    function abre(t) {
      aberta = t;
      TIPOS.forEach(function (x) {
        var g = gavetas[x.id], on = x.id === t;
        g.bt.setAttribute('aria-expanded', on ? 'true' : 'false');
        U.limpa(g.inl); g.inl.hidden = !on;
        if (on) g.inl.appendChild(conteudo(x.id));
      });
      U.limpa(painelAb);
      if (t) painelAb.appendChild(conteudo(t));
      else painelAb.appendChild(h('p', { class: 'pc-c-nota pc-nac-conv' }, 'Abra uma gaveta: o que está dentro aparece aqui.'));
      marcaRegua();
    }
    function anosGavetas() {
      try { legGav.hidden = b < 0; legGav.textContent = b >= 0 ? 'Em cada gaveta, o ano de ' + nacoes[a].nome + ' · ' + nacoes[b].nome + '.' : ''; } catch (e) { /* segue */ }
      TIPOS.forEach(function (t) {
        var g = gavetas[t.id], ia = nacoes[a].itens[t.id], ib = b >= 0 ? nacoes[b].itens[t.id] : null;
        var ta = ia ? (ia.ano != null ? String(ia.ano) : 'sem ano') : 'vazia';
        g.anos.textContent = b >= 0 ? ta + ' · ' + (ib ? (ib.ano != null ? String(ib.ano) : 'sem ano') : 'vazia') : ta;
        g.bt.classList.toggle('pc-nac-oca', !ia && !ib);
      });
    }

    // ---------- a régua ----------
    var reguaCx = h('section', { class: 'pc-nac-regua', 'aria-label': 'A régua das datas' });
    reguaCx.appendChild(h('p', { class: 'pc-nac-r-t' }, 'A régua'));
    var rolo = h('div', { class: 'pc-nac-rolo' });
    var legenda = h('div', { class: 'pc-nac-leg' });
    reguaCx.appendChild(rolo);
    reguaCx.appendChild(legenda);
    dir.appendChild(reguaCx);
    var larg = 0, marcas = [];
    function janela(nc) {
      // a janela de cem anos que junta mais datas (conta feita só com os anos dos args)
      var xs = TIPOS.map(function (t) { return nc.itens[t.id]; }).filter(function (it) { return it && it.ano != null; }).map(function (it) { return it.ano; }).sort(function (p, q) { return p - q; });
      var melhor = null;
      xs.forEach(function (x0) {
        var c = xs.filter(function (x) { return x >= x0 && x <= x0 + 99; });
        if (!melhor || c.length > melhor.n) melhor = { n: c.length, de: x0, ate: c[c.length - 1] };
      });
      return { total: xs.length, melhor: melhor };
    }
    function desenhaRegua() {
      U.limpa(rolo); U.limpa(legenda); marcas = [];
      if (de == null) { rolo.appendChild(h('p', { class: 'pc-c-nota' }, 'Nenhuma gaveta deste país traz um ano: a régua fica vazia.')); return; }
      var lista = [a].concat(b >= 0 ? [b] : []);
      var w = Math.max(larg, 520), lin = 112, top = 22, alt = top + lista.length * lin + 30;
      var x = U.escala(de, ate, 28, w - 28), primeiro = null;
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-nac-svg', role: 'img',
        'aria-label': 'Régua de ' + de + ' a ' + ate + ' com as datas das gavetas de ' + lista.map(function (i) { return nacoes[i].nome; }).join(' e ') + '.' });
      // grade de décadas e séculos
      var passo = ate - de > 140 ? 50 : 25;
      for (var y = Math.ceil(de / passo) * passo; y <= ate; y += passo) {
        svg.appendChild(s('path', { d: 'M' + x(y).toFixed(1) + ' ' + (top - 6) + 'V' + (alt - 24), class: 'pc-nac-grade' + (y % 100 === 0 ? ' forte' : '') }));
        svg.appendChild(s('text', { x: x(y).toFixed(1), y: alt - 8, 'text-anchor': 'middle', class: 'pc-nac-ano' }, String(y)));
      }
      lista.forEach(function (i, k) {
        var nc = nacoes[i], y0 = top + k * lin, yl = y0 + 56;
        var jn = janela(nc);
        if (jn.melhor && jn.melhor.n >= 2) {
          svg.appendChild(s('rect', { x: x(jn.melhor.de).toFixed(1), y: y0 + 18, width: Math.max(4, x(jn.melhor.de + 100) - x(jn.melhor.de)).toFixed(1), height: lin - 30, rx: 8, class: 'pc-nac-faixa' }));
        }
        svg.appendChild(s('text', { x: 4, y: y0 + 12, class: 'pc-nac-pais' }, nc.nome));
        svg.appendChild(s('path', { d: 'M' + x(de).toFixed(1) + ' ' + yl + 'H' + x(ate).toFixed(1), class: 'pc-nac-eixo' }));
        // pontos; os rótulos vão para a primeira de quatro alturas (duas em cima, duas embaixo) onde não encostam
        var itens = TIPOS.map(function (t) { return nc.itens[t.id]; }).filter(function (it) { return it && it.ano != null; }).sort(function (p, q) { return p.ano - q.ano; });
        var NIV = [-14, 24, -30, 40], fim = [-1e9, -1e9, -1e9, -1e9];
        itens.forEach(function (it, j) {
          var cx = x(it.ano), rot = NOME_T[it.tipo].split(' ')[0] + ' ' + it.ano, lw = rot.length * 6.4 + 6;
          if (primeiro == null || cx < primeiro) primeiro = cx;
          var tx = Math.max(lw / 2 + 2, Math.min(w - lw / 2 - 2, cx));
          var nivel = 0;
          for (var q = 0; q < NIV.length; q++) if (tx - lw / 2 > fim[q] + 4) { nivel = q; break; } else if (q === NIV.length - 1) nivel = j % NIV.length;
          fim[nivel] = tx + lw / 2;
          var g = s('g', { class: 'pc-nac-pt', 'data-tipo': it.tipo, tabindex: '-1' });
          var ty = yl + NIV[nivel], acima = NIV[nivel] < 0;
          g.appendChild(s('path', { d: 'M' + cx.toFixed(1) + ' ' + yl + 'V' + (acima ? ty + 4 : ty - 11), class: 'pc-nac-haste' }));
          g.appendChild(s('circle', { cx: cx.toFixed(1), cy: yl, r: 6, class: 'pc-nac-bola' }));
          g.appendChild(s('circle', { cx: cx.toFixed(1), cy: yl, r: 16, class: 'pc-nac-toque' }));
          g.appendChild(s('text', { x: tx.toFixed(1), y: ty, 'text-anchor': 'middle', class: 'pc-nac-rot pc-c-halo' }, rot));
          g.addEventListener('click', function () { abre(it.tipo); try { (raiz.classList.contains('pc-largo') ? painelAb : gavetas[it.tipo].bt).scrollIntoView({ block: 'nearest', behavior: reduz ? 'auto' : 'smooth' }); } catch (e) {} });
          svg.appendChild(g);
          marcas.push(g);
        });
        var sem = TIPOS.filter(function (t) { return nc.itens[t.id] && nc.itens[t.id].ano == null; }).length;
        var frase = nc.nome + ': ' + (jn.total ? (jn.melhor && jn.melhor.n >= 2 ? jn.melhor.n + ' das ' + jn.total + ' datas cabem em cem anos (de ' + jn.melhor.de + ' a ' + jn.melhor.ate + ').' : jn.total + (jn.total === 1 ? ' data na régua.' : ' datas na régua.')) : 'nenhuma gaveta com ano.');
        if (sem) frase += ' ' + sem + (sem === 1 ? ' gaveta sem ano fica fora.' : ' gavetas sem ano ficam fora.');
        legenda.appendChild(h('p', { class: 'pc-nac-leg-p' }, h('span', { class: 'pc-nac-leg-faixa', 'aria-hidden': 'true' }), frase));
      });
      rolo.appendChild(svg);
      // na tela estreita a régua rola de lado: começa onde está a primeira data, não no começo vazio
      try { if (w > larg + 2 && primeiro != null) rolo.scrollLeft = Math.max(0, Math.min(w - larg, primeiro - 48)); } catch (e) { /* nada */ }
      marcaRegua();
    }
    function marcaRegua() { marcas.forEach(function (g) { g.setAttribute('data-estado', g.getAttribute('data-tipo') === aberta ? 'aberta' : ''); }); }

    // ---------- o fim: o que não coube ----------
    var area = h('textarea', { class: 'pc-nac-area', rows: '3', maxlength: '600', id: uid + '-area', 'aria-label': 'E o que não coube em nenhuma gaveta?' });
    var estado = h('span', { class: 'pc-nac-estado', 'aria-live': 'polite' });
    try { var salvo = chave && G && G.resposta ? G.resposta(chave) : null; if (salvo) area.value = txt(salvo).slice(0, 600); } catch (e) {}
    var fim = h('div', { class: 'pc-nac-fim' },
      h('label', { class: 'pc-nac-fim-t', for: uid + '-area' }, 'E o que não coube em nenhuma gaveta?'),
      h('p', { class: 'pc-c-nota pc-nac-fim-d' }, 'Uma coisa que faz você sentir que é de um lugar e que nenhum Estado escolheu.'),
      area,
      h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () {
        try { if (chave && G && G.resposta) { G.resposta(chave, area.value.slice(0, 600)); estado.textContent = 'Guardado neste aparelho.'; } else estado.textContent = 'Anotado só nesta visita.'; } catch (e) { estado.textContent = 'Não deu para guardar.'; }
      } }, 'Guardar'), estado));
    raiz.appendChild(fim);
    raiz.appendChild(U.tabela('Ver as gavetas em texto', ['Gaveta'].concat(nacoes.map(function (nc) { return nc.nome; })), TIPOS.map(function (t) {
      return [t.nome].concat(nacoes.map(function (nc) { var it = nc.itens[t.id]; return it ? it.titulo + ' (' + (it.quando || (it.ano != null ? it.ano : 'sem ano')) + ')' : 'não pesquisado'; }));
    })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'As gavetas são desenho do Aprendiz. A cena não desenha bandeira nem toca hino: só o nome e a data, com a fonte.'));

    function desenhaTudo() {
      Array.prototype.forEach.call(btsA.children, function (x, k) { x.setAttribute('aria-pressed', k === a ? 'true' : 'false'); });
      desenhaComp();
      anosGavetas();
      abre(aberta);
      desenhaRegua();
      U.anuncia(nacoes[a].nome + (b >= 0 ? ' comparado com ' + nacoes[b].nome : ''));
    }
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
    U.aoMedir(rolo, function (w) { larg = w - 2; desenhaRegua(); });
    desenhaTudo();
  });
})();
