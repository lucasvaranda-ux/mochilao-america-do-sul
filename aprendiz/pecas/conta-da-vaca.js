// Cena "conta-da-vaca" (U33, Com Harris): uma balança de dois pratos, "viva" (puxa o arado, dá esterco, leite, bezerros)
// e "morta" (carne, couro). A pessoa escolhe o ano (chuva boa ou seca) e decide: neste ano ela fica viva ou morre agora.
// A cena mostra o que cada escolha deixa para a safra seguinte, item por item, como o artigo faz a conta. Antes da
// balança, num prato que ela não pesa, a voz de quem protege a vaca: o que ela é para essa pessoa, com o mesmo tamanho.
// No fim, a crítica que a conta recebe. Todo número vem dos args, com fonte; item sem número com fonte entra só como texto.
// A balança e os pratos são desenho do Aprendiz: ela pende para o lado que a pessoa escolheu, não para um peso medido.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "viva":  [ { "rotulo": "puxa o arado", "texto": "…", "valor": 0 (opcional), "unidade": "…" (opcional), "fonte": "id",
//                  "por_ano": { "<id do ano>": "texto curto: como esse item fica naquele ano" } (opcional) } ],   (1 a 6)
//     "morta": [ { a mesma forma } ],                                                                                  (1 a 4)
//     "anos":  [ { "id": "chuva" | "seca", "titulo": "Chuva boa", "texto": "…", "fonte": "id" } ],                       (0 a 2)
//     "fora_da_conta": { "texto": "o que ela é para quem a protege", "de_quem": "…", "fonte": "id" },                  (obrigatório)
//     "critica": { "texto": "…", "de_quem": "…", "fonte": "id" }                                                       (opcional)
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "viva": [ { "rotulo": "Exemplo: puxa o arado", "texto": "Exemplo.", "fonte": "s1", "por_ano": { "seca": "Exemplo." } } ],
//     "morta": [ { "rotulo": "Exemplo: couro", "texto": "Exemplo.", "valor": 1, "unidade": "exemplo", "fonte": "s1" } ],
//     "anos": [ { "id": "chuva", "titulo": "Chuva boa", "texto": "Exemplo.", "fonte": "s1" }, { "id": "seca", "titulo": "Seca", "texto": "Exemplo.", "fonte": "s1" } ],
//     "fora_da_conta": { "texto": "Exemplo.", "de_quem": "Exemplo", "fonte": "s2" } }
// Item sem rotulo, texto ou fonte não entra. "valor" só aparece com "unidade". Sem nada viva, sem nada morta ou sem
// "fora_da_conta" completo, a peça some. Movimento reduzido: a balança muda de posição de uma vez.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function itens(v, n) {
    return lista(v).filter(function (x) { return x && txt(x.rotulo) && txt(x.texto) && x.fonte; }).slice(0, n).map(function (x) {
      var pa = {};
      if (x.por_ano && typeof x.por_ano === 'object') Object.keys(x.por_ano).forEach(function (k) { if (/^[a-z0-9-]+$/.test(k) && txt(x.por_ano[k])) pa[k] = txt(x.por_ano[k]); });
      return { rotulo: txt(x.rotulo), texto: txt(x.texto), valor: typeof x.valor === 'number' && isFinite(x.valor) && txt(x.unidade) ? x.valor : null, unidade: txt(x.unidade), fonte: x.fonte, por_ano: pa };
    });
  }
  function bloco(x) { return x && typeof x === 'object' && txt(x.texto) && txt(x.de_quem) && x.fonte ? { texto: txt(x.texto), de_quem: txt(x.de_quem), fonte: x.fonte } : null; }

  APRENDIZ.peca('conta-da-vaca', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s;
    var viva = itens(args.viva, 6), morta = itens(args.morta, 4);
    var fora = bloco(args.fora_da_conta), critica = bloco(args.critica);
    if (!viva.length || !morta.length || !fora) return;
    var anos = lista(args.anos).filter(function (a) { return a && U.idOk(a.id) && txt(a.titulo) && txt(a.texto) && a.fonte; }).slice(0, 2)
      .map(function (a) { return { id: a.id, titulo: txt(a.titulo), texto: txt(a.texto), fonte: a.fonte }; });
    var reduz = !!U.reduz;
    var ano = anos[0] || null, escolha = null;

    var raiz = h('div', { class: 'pc-c pc-vaca' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Primeiro, num prato que a balança não pesa, o que a vaca é para quem a protege. Depois, a conta: ' + (anos.length > 1 ? 'escolha o ano, ' : '') + 'decida se ela fica viva ou morre agora e veja o que sobra para a safra seguinte.'));

    // ---------- o ano ----------
    var secAno = h('div', { class: 'pc-vaca-ano' });
    if (anos.length) raiz.appendChild(secAno);
    function desenhaAno() {
      U.limpa(secAno);
      if (anos.length > 1) {
        secAno.appendChild(h('p', { class: 'pc-c-k' }, 'O ano'));
        secAno.appendChild(U.botoes(anos.map(function (a) { return { id: a.id, rotulo: a.titulo }; }), ano.id, function (id) {
          anos.forEach(function (a) { if (a.id === id) ano = a; });
          desenhaAno(); desenhaPratos(); desenhaFim();
          U.anuncia(ano.titulo + '. ' + ano.texto);
        }, 'O ano'));
      } else secAno.appendChild(h('p', { class: 'pc-c-k' }, ano.titulo));
      var cx = h('div', { class: 'pc-vaca-ano-cx' + (reduz ? '' : ' pc-c-sobe'), 'data-ano': ano.id });
      cx.appendChild(h('p', { class: 'pc-vaca-ano-t' }, ano.texto));
      var f = fonteDe(dados, ano.fonte); if (f) cx.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      secAno.appendChild(cx);
    }

    // ---------- os três pratos ----------
    var grade = h('div', { class: 'pc-vaca-g' });
    raiz.appendChild(grade);

    // o prato de fora: pendurado num prego, sem balança
    function pratoForaSvg() {
      var svg = s('svg', { viewBox: '0 0 200 140', class: 'pc-vaca-svg pc-vaca-svg-fora', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('path', { d: 'M86 10H114', class: 'pc-vaca-trave-fora' }));
      svg.appendChild(s('circle', { cx: 100, cy: 14, r: 4, class: 'pc-vaca-prego' }));
      svg.appendChild(s('path', { d: 'M100 18L50 96M100 18L150 96', class: 'pc-vaca-fio pc-vaca-fio-fora' }));
      svg.appendChild(s('path', { d: 'M40 96H160Q154 128 100 130Q46 128 40 96Z', class: 'pc-vaca-prato pc-vaca-prato-fora' }));
      svg.appendChild(s('path', { d: 'M100 120c-6-5-14-9-14-17a7 7 0 0 1 14-2a7 7 0 0 1 14 2c0 8-8 12-14 17z', class: 'pc-vaca-coracao' }));
      return svg;
    }
    // a balança: trave que gira no pino, dois pratos pendurados (posição atualizada sem refazer o desenho)
    var bal = { beam: null, pv: null, pm: null };
    var PINO = [200, 40], BRACO = 100, FIO = 58;
    function balancaSvg() {
      var svg = s('svg', { viewBox: '0 0 400 190', class: 'pc-vaca-svg pc-vaca-svg-bal', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('path', { d: 'M150 184H250M200 184V' + PINO[1], class: 'pc-vaca-poste' }));
      bal.beam = s('g', { class: 'pc-vaca-trave' });
      bal.beam.appendChild(s('path', { d: 'M' + (PINO[0] - BRACO - 6) + ' ' + PINO[1] + 'H' + (PINO[0] + BRACO + 6) }));
      svg.appendChild(bal.beam);
      svg.appendChild(s('circle', { cx: PINO[0], cy: PINO[1], r: 6, class: 'pc-vaca-pino' }));
      function prato(cls, n) {
        var g = s('g', { class: 'pc-vaca-pend ' + cls });
        g.appendChild(s('path', { d: 'M0 0L-50 ' + FIO + 'M0 0L50 ' + FIO, class: 'pc-vaca-fio' }));
        g.appendChild(s('path', { d: 'M-60 ' + FIO + 'H60Q54 ' + (FIO + 32) + ' 0 ' + (FIO + 34) + 'Q-54 ' + (FIO + 32) + ' -60 ' + FIO + 'Z', class: 'pc-vaca-prato' }));
        // um bloquinho por item do prato (não é peso: só mostra quantas coisas estão ali)
        var w = 14, gap = 4, tot = n * w + (n - 1) * gap;
        for (var i = 0; i < n; i++) g.appendChild(s('rect', { x: -tot / 2 + i * (w + gap), y: FIO - 13, width: w, height: 12, rx: 3, class: 'pc-vaca-bloco' }));
        return g;
      }
      bal.pv = prato('pc-vaca-pv', viva.length); bal.pm = prato('pc-vaca-pm', morta.length);
      svg.appendChild(bal.pv); svg.appendChild(bal.pm);
      posiciona();
      return svg;
    }
    function posiciona() {
      if (!bal.beam) return;
      var th = escolha === 'viva' ? -9 : escolha === 'morta' ? 9 : 0, r = th * Math.PI / 180;
      bal.beam.style.setProperty('transform', 'rotate(' + th + 'deg)');
      var dx = BRACO * Math.cos(r), dy = BRACO * Math.sin(r);
      bal.pv.style.setProperty('transform', 'translate(' + (PINO[0] - dx) + 'px, ' + (PINO[1] - dy) + 'px)');
      bal.pm.style.setProperty('transform', 'translate(' + (PINO[0] + dx) + 'px, ' + (PINO[1] + dy) + 'px)');
    }

    // no computador o prato de fora fica desenhado ao lado da balança, e o texto dele na mesma linha dos dois pratos,
    // com a mesma largura (dois desenhos: um para cada arranjo; os dois são só desenho, escondidos do leitor de tela)
    grade.appendChild(h('div', { class: 'pc-vaca-desenho pc-vaca-dfora' }, pratoForaSvg()));
    var colFora = h('section', { class: 'pc-vaca-col pc-vaca-fora', 'aria-label': 'Fora da conta' });
    colFora.appendChild(h('div', { class: 'pc-vaca-desenho' }, pratoForaSvg()));
    colFora.appendChild(h('p', { class: 'pc-vaca-cab' }, U.glifo('fe'), ' O que ela é para quem a protege'));
    colFora.appendChild(h('p', { class: 'pc-vaca-fora-k' }, 'Fora da conta: a balança não pesa isto.'));
    colFora.appendChild(h('p', { class: 'pc-vaca-fora-t' }, fora.texto));
    colFora.appendChild(h('p', { class: 'pc-vaca-quem' }, 'Quem diz: ' + fora.de_quem));
    var fF = fonteDe(dados, fora.fonte); if (fF) colFora.appendChild(U.fonte(fF.titulo || 'fonte', fF.url));
    grade.appendChild(colFora);

    var balCx = h('div', { class: 'pc-vaca-desenho pc-vaca-bal' }, balancaSvg());
    grade.appendChild(balCx);
    var colViva = h('section', { class: 'pc-vaca-col pc-vaca-viva', 'aria-label': 'Prato da vaca viva' });
    var colMorta = h('section', { class: 'pc-vaca-col pc-vaca-morta', 'aria-label': 'Prato da vaca morta' });
    grade.appendChild(colViva); grade.appendChild(colMorta);
    var legBal = h('p', { class: 'pc-vaca-legbal' });
    grade.appendChild(legBal);

    function linhaItem(x, dim) {
      var li = h('li', { class: 'pc-vaca-item' + (dim ? ' pc-vaca-apaga' : '') });
      li.appendChild(h('p', { class: 'pc-vaca-item-r' }, x.rotulo, x.valor != null ? h('span', { class: 'pc-vaca-num num' }, ' · ' + U.dec(x.valor, 2) + ' ' + x.unidade) : null));
      li.appendChild(h('p', { class: 'pc-vaca-item-t' }, x.texto));
      if (ano && x.por_ano[ano.id]) li.appendChild(h('p', { class: 'pc-vaca-item-ano' }, h('span', { class: 'pc-vaca-r' }, ano.titulo + ': '), x.por_ano[ano.id]));
      var f = fonteDe(dados, x.fonte); if (f) li.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      return li;
    }
    function desenhaPratos() {
      U.limpa(colViva); U.limpa(colMorta);
      // o prato que a escolha deixa de lado: borda tracejada, rótulos riscados e a situação dita em texto
      colViva.classList.toggle('pc-vaca-sem', escolha === 'morta');
      colMorta.classList.toggle('pc-vaca-sem', escolha === 'viva');
      colViva.appendChild(h('p', { class: 'pc-vaca-cab' }, 'Viva', escolha === 'morta' ? h('span', { class: 'pc-vaca-sit' }, 'deixa de vir') : escolha === 'viva' ? h('span', { class: 'pc-vaca-sit' }, 'continua a vir') : null));
      colViva.appendChild(h('ul', { class: 'pc-vaca-itens' }, viva.map(function (x) { return linhaItem(x, escolha === 'morta'); })));
      colMorta.appendChild(h('p', { class: 'pc-vaca-cab' }, 'Morta', escolha === 'viva' ? h('span', { class: 'pc-vaca-sit' }, 'não vem') : escolha === 'morta' ? h('span', { class: 'pc-vaca-sit' }, 'vem agora, uma vez') : null));
      colMorta.appendChild(h('ul', { class: 'pc-vaca-itens' }, morta.map(function (x) { return linhaItem(x, escolha === 'viva'); })));
      legBal.textContent = escolha ? 'A balança pende para o lado que você escolheu: mostra a sua conta, não um peso medido.' : 'A balança está parada: falta a sua escolha.';
    }

    // ---------- a escolha e a safra seguinte ----------
    var secFim = h('section', { class: 'pc-vaca-fim', 'aria-label': 'A safra seguinte' });
    raiz.appendChild(secFim);
    var resultado = h('div', { class: 'pc-vaca-res', 'aria-live': 'polite' });
    function desenhaFim() {
      U.limpa(secFim);
      secFim.appendChild(h('p', { class: 'pc-c-k' }, ano ? 'Neste ano (' + ano.titulo.toLowerCase() + '), ela' : 'Neste ano, ela'));
      secFim.appendChild(U.botoes([{ id: 'viva', rotulo: 'Fica viva' }, { id: 'morta', rotulo: 'Morre agora' }], escolha, function (id) {
        escolha = id; posiciona(); desenhaPratos(); desenhaRes();
        U.anuncia(resultado.textContent);
      }, 'Viva ou morta'));
      secFim.appendChild(resultado);
      desenhaRes();
    }
    function nomes(l) { return l.map(function (x) { return x.rotulo; }); }
    function desenhaRes() {
      U.limpa(resultado);
      if (!escolha) { resultado.appendChild(h('p', { class: 'pc-vaca-res-v' }, 'Escolha acima para ver o que sobra para a safra seguinte.')); return; }
      resultado.appendChild(h('p', { class: 'pc-vaca-res-k' }, 'Para a safra seguinte'));
      var vem = escolha === 'viva' ? viva : morta, nao = escolha === 'viva' ? morta : viva;
      var g = h('div', { class: 'pc-vaca-res-g' + (reduz ? '' : ' pc-c-sobe') });
      g.appendChild(h('div', { class: 'pc-vaca-res-c' }, h('p', { class: 'pc-vaca-r' }, escolha === 'viva' ? 'Continua a vir' : 'Vem agora, uma vez'),
        h('ul', null, vem.map(function (x) { return h('li', null, x.rotulo, ano && x.por_ano[ano.id] ? h('span', { class: 'pc-vaca-res-ano' }, ' (' + ano.titulo.toLowerCase() + ': ' + x.por_ano[ano.id] + ')') : null); }))));
      g.appendChild(h('div', { class: 'pc-vaca-res-c pc-vaca-res-nao' }, h('p', { class: 'pc-vaca-r' }, escolha === 'viva' ? 'Não vem' : 'Deixa de vir'),
        h('ul', null, nomes(nao).map(function (t) { return h('li', null, t); }))));
      resultado.appendChild(g);
      resultado.appendChild(h('p', { class: 'pc-vaca-res-v' }, 'O prato de fora não entra na conta, nas duas escolhas.'));
    }

    if (anos.length) desenhaAno();
    desenhaPratos();
    desenhaFim();

    // ---------- a crítica ----------
    if (critica) {
      var cr = h('section', { class: 'pc-vaca-critica', 'aria-label': 'A crítica da conta' });
      cr.appendChild(h('p', { class: 'pc-c-k' }, 'Quem discorda da conta'));
      cr.appendChild(h('p', { class: 'pc-vaca-critica-t' }, critica.texto));
      cr.appendChild(h('p', { class: 'pc-vaca-quem' }, 'Quem diz: ' + critica.de_quem));
      var fc = fonteDe(dados, critica.fonte); if (fc) cr.appendChild(U.fonte(fc.titulo || 'fonte', fc.url));
      raiz.appendChild(cr);
    }

    // ---------- gêmeo em texto ----------
    var linhas = [['Fora da conta', 'O que ela é para quem a protege', fora.texto + ' (' + fora.de_quem + ')', '']];
    viva.forEach(function (x) { linhas.push(['Viva', x.rotulo, x.texto + Object.keys(x.por_ano).map(function (k) { var a = null; anos.forEach(function (y) { if (y.id === k) a = y; }); return a ? ' ' + a.titulo + ': ' + x.por_ano[k] : ''; }).join(''), x.valor != null ? U.dec(x.valor, 2) + ' ' + x.unidade : '']); });
    morta.forEach(function (x) { linhas.push(['Morta', x.rotulo, x.texto, x.valor != null ? U.dec(x.valor, 2) + ' ' + x.unidade : '']); });
    anos.forEach(function (a) { linhas.push(['Ano', a.titulo, a.texto, '']); });
    if (critica) linhas.push(['Crítica', critica.de_quem, critica.texto, '']);
    raiz.appendChild(U.tabela('Ver os números', ['Prato', 'O quê', 'O que dá', 'Número'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A balança e os pratos são desenho do Aprendiz. Os blocos nos pratos só contam os itens; não são peso.'));
    el.appendChild(raiz);

    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 640); });
  });
})();
