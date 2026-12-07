// Cena "tres-roupas" (U25, Kardec no Brasil): sem mapa. As salas lado a lado: um mesmo livro e, em cada parada
// (Hydesville, Paris, Salvador, Rio, Minas...), o livro troca de capa e a sala em volta muda em esquema (casa, salão,
// gabinete, centro, livraria, hospital). O texto diz como aquilo era chamado ali ("chamavam_de") e o que se fazia
// ("fazia_se"). Ao lado, um quadro "lá e aqui" com as mesmas perguntas respondidas pelas duas pontas, e os números
// (do censo, por exemplo) como texto, com o ano e a fonte.
// As salas e o livro são DESENHO DO APRENDIZ: nenhuma pessoa em transe, nenhuma aparição desenhada. A peça não inventa
// nome, prática, número nem data: tudo chega pelos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "livro": "o nome do livro que viaja (opcional; só legenda)",
//     "paradas": [                                 (2 a 6, na ordem da viagem; parada sem "fonte" não entra)
//       { "lugar": "Paris", "no": "kardec", "lat": 48.85, "lon": 2.35, "quando_txt": "1857",
//         "roupa": "gabinete",                     (casa | salao | gabinete | centro | livraria | hospital)
//         "chamavam_de": "…", "fazia_se": "…",     (pelo menos um dos dois)
//         "livro": false,                          (opcional: false = nesta parada o livro ainda não está; a sala fica sem ele)
//         "fonte": "id de fonte da unidade" } ],
//     "comparar": {                                (opcional)
//       "la": "França", "aqui": "Brasil",
//       "linhas": [ { "pergunta": "…", "la": "…", "aqui": "…", "fonte": "id" } ] },   (linha sem "fonte" não entra)
//     "numeros": [ { "rotulo": "…", "valor": "…", "fonte": "id" } ]                  (opcional; o valor é texto, como a fonte dá)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "paradas": [ { "lugar": "Exemplo: uma cidade", "quando_txt": "exemplo", "roupa": "salao", "chamavam_de": "Exemplo.", "fazia_se": "Exemplo.", "fonte": "s2" },
//                  { "lugar": "Exemplo: outra", "roupa": "centro", "chamavam_de": "Exemplo.", "fonte": "s8" } ],
//     "comparar": { "la": "França", "aqui": "Brasil", "linhas": [ { "pergunta": "Exemplo?", "la": "Exemplo.", "aqui": "Exemplo.", "fonte": "s9" } ] },
//     "numeros": [ { "rotulo": "Exemplo: um número", "valor": "exemplo", "fonte": "s13" } ] }
// Com menos de duas paradas válidas, a peça não desenha nada (a casca a esconde). lat e lon podem vir; a peça os ignora
// (a rota fica no mapa-mundo da sessão).
// Celular: as paradas em coluna, a sala no topo de cada cartão. Computador: as salas em fila, lado a lado, na largura
// inteira, com o trilho do livro por cima; o quadro comparado e os números embaixo, lado a lado.
// Movimento reduzido: sem "Tocar a viagem"; o livro já está em todas as salas e os botões de passo só trocam o destaque.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var ROUPAS = { casa: 'uma casa', salao: 'um salão', gabinete: 'um gabinete de estudo', centro: 'um centro', livraria: 'uma livraria', hospital: 'um hospital' };

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('tres-roupas', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, reduz = !!U.reduz;

    // ---------- os dados ----------
    var paradas = [];
    (Array.isArray(args.paradas) ? args.paradas : []).slice(0, 6).forEach(function (p) {
      try {
        if (!p || typeof p !== 'object' || typeof p.fonte !== 'string' || !p.fonte) return;
        var lugar = limpaT(p.lugar, 60), cham = limpaT(p.chamavam_de, 300), faz = limpaT(p.fazia_se, 500);
        if (!lugar || !(cham || faz)) return;
        paradas.push({ lugar: lugar, quando: limpaT(p.quando_txt, 50), roupa: ROUPAS[p.roupa] ? p.roupa : 'casa', cham: cham, faz: faz, semLivro: p.livro === false, fonte: p.fonte, no: U.idOk(p.no) ? p.no : null });
      } catch (e) { /* uma parada estragada não derruba as outras */ }
    });
    if (paradas.length < 2) return;
    var linhas = [], comp = args.comparar && typeof args.comparar === 'object' ? args.comparar : null;
    if (comp) (Array.isArray(comp.linhas) ? comp.linhas : []).slice(0, 8).forEach(function (l) {
      try {
        if (!l || typeof l.fonte !== 'string' || !l.fonte) return;
        var pg = limpaT(l.pergunta, 160), la = limpaT(l.la, 400), aq = limpaT(l.aqui, 400);
        if (pg && (la || aq)) linhas.push({ pergunta: pg, la: la, aqui: aq, fonte: l.fonte });
      } catch (e) {}
    });
    var rotLa = comp ? limpaT(comp.la, 40) || 'Lá' : 'Lá', rotAqui = comp ? limpaT(comp.aqui, 40) || 'Aqui' : 'Aqui';
    var numeros = (Array.isArray(args.numeros) ? args.numeros : []).filter(function (n) { return n && limpaT(n.rotulo) && n.valor != null && limpaT(n.valor) && typeof n.fonte === 'string' && n.fonte; }).slice(0, 6);
    var porNo = {};
    try { ((dados && dados.atlas && dados.atlas.nos) || []).forEach(function (n) { if (n && n.id) porNo[n.id] = n; }); } catch (e) {}
    var livro = limpaT(args.livro, 80);

    var raiz = h('div', { class: 'pc-c pc-rou' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Siga o livro' + (livro ? ' (' + livro + ')' : '') + ' de sala em sala. Em cada uma, ele troca de capa, e a mesma coisa ganha outro nome e outro jeito de ser feita.'));
    el.appendChild(raiz);

    // ---------- o trilho do livro ----------
    var n = paradas.length, atual = reduz ? n - 1 : 0, chegou = reduz ? n - 1 : 0, tocando = 0;
    var trilho = h('div', { class: 'pc-rou-trilho' + (paradas.length > 4 ? ' pc-rou-muitas' : ''), role: 'group', 'aria-label': 'As paradas do livro' });
    trilho.style.setProperty('--pc-rou-n', String(n));
    var pontos = paradas.map(function (p, i) {
      var b = h('button', { type: 'button', class: 'pc-rou-ponto', 'aria-pressed': 'false', onclick: function () { para(); vai(i); } },
        h('span', { class: 'pc-rou-bolinha', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'pc-rou-ponto-t' }, p.lugar));
      trilho.appendChild(b);
      return b;
    });
    var marcador = h('span', { class: 'pc-rou-marcador', 'aria-hidden': 'true' }, livroIcone());
    trilho.appendChild(marcador);
    raiz.appendChild(trilho);

    var btAnt = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico pc-rou-ant', 'aria-label': 'Parada anterior', onclick: function () { para(); vai(atual - 1); } }, '‹');
    var btProx = h('button', { type: 'button', class: 'pc-c-bt pc-c-ico pc-rou-prox', 'aria-label': 'Próxima parada', onclick: function () { para(); vai(atual + 1); } }, '›');
    var btToca = reduz ? null : h('button', { type: 'button', class: 'pc-c-bt pc-rou-toca', onclick: function () { if (tocando) para(); else toca(); } }, 'Tocar a viagem');
    var cont = h('span', { class: 'pc-rou-cont num', 'aria-live': 'polite' });
    raiz.appendChild(h('div', { class: 'pc-c-ctl pc-rou-ctl' }, btAnt, cont, btProx, btToca));

    // ---------- as salas ----------
    var fila = h('ol', { class: 'pc-rou-fila' });
    fila.style.setProperty('--pc-rou-n', String(n));
    var salas = [];
    paradas.forEach(function (p, i) {
      try {
        var li = h('li', { class: 'pc-rou-sala', 'data-i': String(i) });
        var svg = sala(p, i);
        li.appendChild(h('div', { class: 'pc-rou-q' }, svg.el));
        var t = h('div', { class: 'pc-rou-t' });
        t.appendChild(h('p', { class: 'pc-rou-lugar' }, h('span', { class: 'pc-rou-num num' }, String(i + 1)), p.lugar, p.quando ? h('span', { class: 'pc-rou-quando' }, ' · ' + p.quando) : null));
        t.appendChild(h('p', { class: 'pc-rou-roupa' }, 'A sala: ' + ROUPAS[p.roupa] + (p.semLivro ? '; o livro ainda não está aqui' : '')));
        if (p.cham) t.appendChild(h('div', { class: 'pc-rou-par' }, h('p', { class: 'pc-c-k' }, 'Chamavam de'), h('p', { class: 'pc-rou-cham' }, p.cham)));
        if (p.faz) t.appendChild(h('div', { class: 'pc-rou-par' }, h('p', { class: 'pc-c-k' }, 'O que se fazia'), h('p', { class: 'pc-rou-faz' }, p.faz)));
        var f = fonteDe(dados, p.fonte);
        if (f) t.appendChild(U.fonte(f.titulo || 'fonte', f.url));
        if (p.no && porNo[p.no] && A.focar) t.appendChild(h('button', { type: 'button', class: 'pc-rou-atlas', onclick: function () { try { A.focar({ no: p.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } catch (e) {} } }, 'Ver no atlas: ' + (porNo[p.no].curto || porNo[p.no].titulo)));
        li.appendChild(t);
        li.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('a,button')) return; para(); vai(i); });
        salas.push({ el: li, livro: svg.livro });
        fila.appendChild(li);
      } catch (e) { /* uma sala estragada não derruba a fila */ }
    });
    raiz.appendChild(fila);

    // ---------- lá e aqui, e os números ----------
    if (linhas.length || numeros.length) {
      var baixo = h('div', { class: 'pc-rou-baixo' });
      if (linhas.length) {
        var cq = h('section', { class: 'pc-rou-comp', 'aria-label': 'Na ' + rotLa + ' e no ' + rotAqui });
        cq.appendChild(h('p', { class: 'pc-rou-comp-t' }, (/ e /.test(rotLa) ? rotLa + ' · ' : rotLa + ' e ') + rotAqui + ': as mesmas perguntas'));   // "França e Espanha e Brasil" ficava confuso
        var tab = h('table', { class: 'pc-rou-tab' },
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Pergunta'), h('th', { scope: 'col' }, rotLa), h('th', { scope: 'col' }, rotAqui))),
          h('tbody', null, linhas.map(function (l) {
            var f = fonteDe(dados, l.fonte);
            return h('tr', null,
              h('th', { scope: 'row' }, l.pergunta, f ? h('span', { class: 'pc-rou-tab-f' }, U.link(f.titulo || 'fonte', f.url)) : null),
              h('td', { 'data-rot': rotLa }, l.la || '(a fonte não diz)'),
              h('td', { 'data-rot': rotAqui }, l.aqui || '(a fonte não diz)'));
          })));
        cq.appendChild(tab);
        baixo.appendChild(cq);
      }
      if (numeros.length) {
        var nq = h('section', { class: 'pc-rou-nums', 'aria-label': 'Números' });
        nq.appendChild(h('p', { class: 'pc-rou-comp-t' }, 'Números'));
        var dl = h('dl', { class: 'pc-rou-dl' });
        numeros.forEach(function (x) {
          var f = fonteDe(dados, x.fonte);
          dl.appendChild(h('div', null, h('dt', null, limpaT(x.rotulo, 160)), h('dd', null, h('span', { class: 'pc-rou-v num' }, limpaT(x.valor, 60)), f ? h('span', { class: 'pc-rou-nf' }, U.link(f.titulo || 'fonte', f.url)) : null)));
        });
        nq.appendChild(dl);
        baixo.appendChild(nq);
      }
      raiz.appendChild(baixo);
    }
    raiz.appendChild(U.tabela('Ver as paradas em texto', ['Parada', 'Quando', 'A sala', 'Chamavam de', 'O que se fazia'], paradas.map(function (p) { return [p.lugar, p.quando, ROUPAS[p.roupa], p.cham, p.faz]; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'As salas e o livro são desenho do Aprendiz: não retratam nenhum lugar, e nenhuma pessoa em transe nem aparição é desenhada.'));

    // ---------- andar ----------
    function marca() {
      pontos.forEach(function (b, k) { b.setAttribute('aria-pressed', k === atual ? 'true' : 'false'); b.setAttribute('data-visto', k <= chegou ? '1' : '0'); });
      salas.forEach(function (sl, k) {
        sl.el.setAttribute('data-estado', k === atual ? 'aqui' : k <= chegou ? 'visto' : 'adiante');
      });
      marcador.style.setProperty('--pc-rou-i', String(atual));
      cont.textContent = (atual + 1) + ' de ' + n;
      btAnt.disabled = atual === 0;
      btProx.disabled = atual === n - 1;
    }
    function vai(i) {
      if (i < 0 || i >= n) return;
      var vira = i > chegou || i !== atual;
      atual = i;
      if (i > chegou) chegou = i;
      marca();
      var sl = salas[i];
      if (sl && sl.livro && vira && !reduz) { sl.livro.classList.remove('pc-rou-vira'); void sl.livro.getBoundingClientRect(); sl.livro.classList.add('pc-rou-vira'); }
      if (!raiz.classList.contains('pc-largo') && sl && !tocando) { try { sl.el.scrollIntoView({ block: 'nearest', behavior: reduz ? 'auto' : 'smooth' }); } catch (e) {} }
      U.anuncia('Parada ' + (i + 1) + ': ' + paradas[i].lugar + (paradas[i].cham ? '. Chamavam de: ' + paradas[i].cham : ''));
    }
    function toca() {
      if (atual >= n - 1) { atual = 0; chegou = 0; marca(); }
      btToca.textContent = 'Parar';
      tocando = setInterval(function () {
        if (!el.isConnected || atual >= n - 1) { para(); return; }
        vai(atual + 1);
      }, 2200);
    }
    function para() { if (tocando) { clearInterval(tocando); tocando = 0; } if (btToca) btToca.textContent = 'Tocar a viagem'; }
    marca();
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); raiz.classList.toggle('pc-rou-medio', w >= 480 && w < 860); });   // médio: as salas em duas colunas

    // ---------- o desenho de cada sala (viewBox 240 x 170, chão em y = 150) ----------
    function sala(p, i) {
      var svg = s('svg', { viewBox: '0 0 240 170', class: 'pc-rou-svg pc-rou-' + p.roupa, role: 'img', 'aria-label': 'Desenho de ' + ROUPAS[p.roupa] + (p.semLivro ? ', ainda sem o livro.' : ', com o livro.') });
      svg.appendChild(s('rect', { x: 0, y: 0, width: 240, height: 150, class: 'pc-rou-parede' }));
      svg.appendChild(s('rect', { x: 0, y: 150, width: 240, height: 20, class: 'pc-rou-chao' }));
      svg.appendChild(s('path', { d: 'M0 150H240', class: 'pc-rou-l' }));
      var onde = [120, 110];   // onde o livro fica (centro da base do livro)
      var r = p.roupa;
      if (r === 'casa') {
        var tab = 'M0 0';
        for (var x = 20; x < 240; x += 22) tab += 'M' + x + ' 0V150';
        svg.appendChild(s('path', { d: tab, class: 'pc-rou-fino' }));
        svg.appendChild(s('rect', { x: 26, y: 26, width: 44, height: 50, class: 'pc-rou-janela' }));
        svg.appendChild(s('path', { d: 'M48 26V76M26 51H70', class: 'pc-rou-l' }));
        svg.appendChild(s('path', { d: 'M92 112H160M98 112V150M154 112V150', class: 'pc-rou-movel' }));
        svg.appendChild(s('path', { d: 'M176 150V96H196V128H176M196 128V150', class: 'pc-rou-movel' }));
        onde = [126, 111];
      } else if (r === 'salao') {
        for (var k = 0; k < 12; k++) svg.appendChild(s('path', { d: 'M' + (10 + k * 20) + ' 0V150', class: 'pc-rou-listra' }));
        svg.appendChild(s('path', { d: 'M0 0H34C30 50 30 110 24 150H0Z', class: 'pc-rou-cortina' }));
        svg.appendChild(s('path', { d: 'M240 0H206C210 50 210 110 216 150H240Z', class: 'pc-rou-cortina' }));
        svg.appendChild(s('path', { d: 'M120 0V18M104 30C104 22 136 22 136 30L130 36H110Z', class: 'pc-rou-lustre' }));
        svg.appendChild(s('path', { d: 'M108 36V42M120 36V44M132 36V42', class: 'pc-rou-l' }));
        svg.appendChild(s('ellipse', { cx: 120, cy: 112, rx: 46, ry: 9, class: 'pc-rou-mesa' }));
        svg.appendChild(s('path', { d: 'M120 121V140M120 140L104 150M120 140L136 150M120 140V150', class: 'pc-rou-movel' }));
        svg.appendChild(s('path', { d: 'M54 150V98H66V128M54 128H70V150M186 150V98H174V128M186 128H170V150', class: 'pc-rou-movel' }));
        onde = [120, 108];
      } else if (r === 'gabinete') {
        svg.appendChild(s('rect', { x: 14, y: 20, width: 64, height: 130, class: 'pc-rou-estante' }));
        for (var y = 44; y < 150; y += 26) svg.appendChild(s('path', { d: 'M14 ' + y + 'H78', class: 'pc-rou-l' }));
        for (var e = 0; e < 4; e++) for (var b2 = 0; b2 < 6; b2++) svg.appendChild(s('rect', { x: 18 + b2 * 9.5, y: 26 + e * 26, width: 7, height: 16 + (b2 % 3) * 1.5, class: 'pc-rou-lombada' }));
        svg.appendChild(s('path', { d: 'M100 112H226M106 112V150M220 112V150M106 128H150V150', class: 'pc-rou-movel' }));
        svg.appendChild(s('path', { d: 'M198 112V92M190 92H206L202 80H194Z', class: 'pc-rou-movel' }));
        svg.appendChild(s('path', { d: 'M180 112L190 106H226L218 112Z', class: 'pc-rou-papel' }));
        onde = [152, 111];
      } else if (r === 'centro') {
        svg.appendChild(s('path', { d: 'M204 150V58H236V150', class: 'pc-rou-porta' }));
        svg.appendChild(s('path', { d: 'M10 122H70M16 122V150M64 122V150M10 130H70M24 102H80M30 102V122M74 102V114', class: 'pc-rou-movel' }));
        svg.appendChild(s('path', { d: 'M90 112H150M90 112V124H150V112M96 124V150M144 124V150', class: 'pc-rou-pano' }));
        svg.appendChild(s('path', { d: 'M136 112V98C136 94 144 94 144 98V112M136 100H144', class: 'pc-rou-movel' }));
        // a fila: três pessoas de pé, em esquema, esperando na porta
        [163, 178, 193].forEach(function (x) {
          svg.appendChild(s('circle', { cx: x, cy: 98, r: 5.5, class: 'pc-rou-pessoa' }));
          svg.appendChild(s('path', { d: 'M' + (x - 6.5) + ' 150V114C' + (x - 6.5) + ' 106 ' + (x + 6.5) + ' 106 ' + (x + 6.5) + ' 114V150', class: 'pc-rou-pessoa' }));
        });
        onde = [114, 111];
      } else if (r === 'livraria') {
        svg.appendChild(s('rect', { x: 10, y: 14, width: 220, height: 96, class: 'pc-rou-estante' }));
        for (var y2 = 46; y2 < 110; y2 += 32) svg.appendChild(s('path', { d: 'M10 ' + y2 + 'H230', class: 'pc-rou-l' }));
        for (var e2 = 0; e2 < 3; e2++) for (var b3 = 0; b3 < 20; b3++) svg.appendChild(s('rect', { x: 14 + b3 * 10.8, y: 20 + e2 * 32 + (b3 % 4), width: 8, height: 22 - (b3 % 4), class: 'pc-rou-lombada' }));
        svg.appendChild(s('path', { d: 'M40 116H200V150M40 116V150M40 124H200', class: 'pc-rou-movel' }));
        onde = [120, 115];
      } else if (r === 'hospital') {
        svg.appendChild(s('rect', { x: 92, y: 20, width: 56, height: 46, class: 'pc-rou-janela' }));
        svg.appendChild(s('path', { d: 'M120 20V66M92 43H148', class: 'pc-rou-l' }));
        svg.appendChild(s('path', { d: 'M12 118H80V134H12ZM12 104V150M80 118V150M16 112H34V118H16Z', class: 'pc-rou-cama' }));
        svg.appendChild(s('path', { d: 'M160 118H228V134H160ZM228 104V150M160 118V150M206 112H224V118H206Z', class: 'pc-rou-cama' }));
        svg.appendChild(s('path', { d: 'M104 112H136M108 112V150M132 112V150', class: 'pc-rou-movel' }));
        onde = [120, 111];
      }
      // o livro: o mesmo em todas as salas; a capa muda de padrão a cada parada
      var g = s('g', { class: 'pc-rou-livro', transform: 'translate(' + onde[0] + ' ' + onde[1] + ') scale(1.35)' });
      if (p.semLivro) {
        g.appendChild(s('rect', { x: -13, y: -18, width: 26, height: 18, rx: 2, class: 'pc-rou-falta' }));
      } else {
        var capa = s('g', { class: 'pc-rou-capa' });
        capa.appendChild(s('rect', { x: -13, y: -20, width: 26, height: 20, rx: 2, class: 'pc-rou-capa-f' }));
        capa.appendChild(s('path', { d: 'M-13 -20V0', class: 'pc-rou-lomb' }));
        var padrao = i % 5;
        if (padrao === 0) capa.appendChild(s('path', { d: 'M-6 -13H8M-6 -9H4', class: 'pc-rou-capa-l' }));
        else if (padrao === 1) capa.appendChild(s('path', { d: 'M-8 -16H10M-8 -4H10', class: 'pc-rou-capa-l' }));
        else if (padrao === 2) capa.appendChild(s('path', { d: 'M1 -16L7 -10L1 -4L-5 -10Z', class: 'pc-rou-capa-l' }));
        else if (padrao === 3) capa.appendChild(s('rect', { x: -7, y: -17, width: 16, height: 14, rx: 1, class: 'pc-rou-capa-l' }));
        else capa.appendChild(s('path', { d: 'M-6 -15H8V-11H-6ZM-6 -7H8', class: 'pc-rou-capa-l' }));
        g.appendChild(capa);
      }
      svg.appendChild(g);
      return { el: svg, livro: p.semLivro ? null : g.firstChild };
    }
    function livroIcone() {
      var sv = s('svg', { viewBox: '-16 -24 32 28', class: 'pc-rou-mk-svg' });
      sv.appendChild(s('rect', { x: -13, y: -20, width: 26, height: 20, rx: 2, class: 'pc-rou-capa-f' }));
      sv.appendChild(s('path', { d: 'M-13 -20V0', class: 'pc-rou-lomb' }));
      return sv;
    }
  });
})();
