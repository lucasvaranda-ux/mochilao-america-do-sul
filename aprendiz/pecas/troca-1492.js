// Cena "troca-1492" (U20, As Américas antes e depois de 1492): o Atlântico com as duas margens.
// No meio, uma pilha de cartões (planta, bicho, doença, técnica, palavra). A pessoa leva cada cartão para a margem
// DE ONDE ELE SAIU; a cena confere com os args, desenha a seta da travessia no mar e mostra a nota com a fonte.
// Placar sem nota ("você acertou a margem de 7 em 10; 3 surpresas"). No fim, "O seu prato" lista os itens de comida
// para o exercício x1. Doença aparece como texto sóbrio, sem ícone. As margens e o mar são desenho do Aprendiz.
// A peça NÃO inventa item, margem nem nota: tudo chega pelos args, cada item com a sua fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "margens": { "oeste": "Américas", "leste": "África, Europa e Ásia" },   (opcional; estes são os nomes padrão)
//     "itens": [                                                                (de 4 a 20; item sem "fonte" não entra)
//       { "nome": "batata", "tipo": "planta" | "animal" | "doenca" | "tecnica" | "palavra",
//         "de": "oeste" | "leste" | "disputa",          ("disputa" = origem discutida ou já estava dos dois lados:
//                                                         fica fora do placar e pede "nota")
//         "nota": "uma ou duas frases, com a fonte",     (opcional, a não ser em "disputa")
//         "surpresa": true,                              (opcional: saiu de uma margem e cruzou o OUTRO oceano antes de 1492)
//         "comida": false,                               (opcional: planta e bicho entram em "O seu prato"; false tira)
//         "fonte": "id de uma fonte da unidade" } ],
//     "id": "troca"                                     (opcional: guarda as respostas em "<unidade>.<id>", como texto)
//   }
// Exemplo (só de forma; textos e itens não conferidos):
//   { "margens": { "oeste": "Américas", "leste": "África, Europa e Ásia" },
//     "itens": [ { "nome": "Exemplo: uma planta", "tipo": "planta", "de": "oeste", "nota": "Exemplo: nota.", "fonte": "s9" },
//                { "nome": "Exemplo: um bicho", "tipo": "animal", "de": "leste", "nota": "Exemplo: nota.", "fonte": "s9" } ],
//     "id": "troca" }
// Com menos de 4 itens válidos (com tipo, margem e fonte), a peça não desenha nada (a casca a esconde).
// Celular: um cartão por vez, com dois botões grandes. Computador: as margens nas laterais, a pilha no centro (arrastar
// funciona), as setas se acumulando no mar. Teclado: ← e → no cartão, ou os botões. Movimento reduzido: sem voo nem traço.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;
  var TIPOS = { planta: 'Planta', animal: 'Bicho', doenca: 'Doença', tecnica: 'Técnica', palavra: 'Palavra' };
  var LADOS = { oeste: 1, leste: 1, disputa: 1 };

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 400); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('troca-1492', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, uid = 'pc-tro-' + (++serie), reduz = !!U.reduz;
    var mg = args.margens && typeof args.margens === 'object' ? args.margens : {};
    var NOME = { oeste: limpaT(mg.oeste, 40) || 'Américas', leste: limpaT(mg.leste, 40) || 'África, Europa e Ásia' };

    // ---------- os itens (só os que trazem fonte) ----------
    var itens = [];
    try {
      var vistos = {};
      (Array.isArray(args.itens) ? args.itens : []).forEach(function (x) {
        try {
          if (!x || typeof x !== 'object') return;
          var nome = limpaT(x.nome, 60), tipo = TIPOS[x.tipo] ? x.tipo : null, de = LADOS[x.de] ? x.de : null;
          if (!nome || !tipo || !de || typeof x.fonte !== 'string' || !x.fonte) return;
          var nota = limpaT(x.nota, 500);
          if (de === 'disputa' && !nota) return;
          if (vistos[U.norm(nome)]) return;
          vistos[U.norm(nome)] = 1;
          var comida = x.comida === false ? false : x.comida === true || tipo === 'planta' || tipo === 'animal';
          itens.push({ nome: nome, tipo: tipo, de: de, nota: nota, fonte: x.fonte, surpresa: x.surpresa === true, comida: comida });
        } catch (e) { /* um item estragado não derruba a cena */ }
      });
    } catch (e) { itens = []; }
    itens = itens.slice(0, 20);
    if (itens.length < 4) return;

    var u = dados && dados.unidade, G = window.APRENDIZ.guarda;
    var chave = U.idOk(args.id) && u && U.idOk(u.id) ? u.id + '.' + args.id : null;

    // a ordem da pilha: embaralhada, mas sempre a mesma para a mesma lista
    var fila = itens.map(function (x, i) { return i; });
    try {
      var r = U.sorteio((u && u.id || '') + '|' + itens.map(function (x) { return x.nome; }).join('|'));
      for (var k = fila.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = fila[k]; fila[k] = fila[j]; fila[j] = t; }
    } catch (e) {}
    var resp = itens.map(function () { return null; });   // o que a pessoa escolheu: 'oeste' | 'leste'
    var ordem = [];                                         // a ordem em que respondeu (as setas)

    // o que ficou guardado
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) txt(salvo).split('\n').forEach(function (l) {
        var m = /^(.+?):\s(oeste|leste)$/.exec(l.trim()); if (!m) return;
        itens.forEach(function (x, i) { if (resp[i] == null && U.norm(x.nome) === U.norm(m[1])) { resp[i] = m[2]; ordem.push(i); } });
      });
    } catch (e) {}
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try { G.resposta(chave, ordem.map(function (i) { return itens[i].nome + ': ' + resp[i]; }).join('\n')); } catch (e) {}
    }

    // ---------- a estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-tro' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'De que margem do Atlântico saiu cada cartão? Leve o cartão para o lado de onde ele veio: a cena confere e desenha a travessia.'));
    var palco = h('div', { class: 'pc-tro-palco' });
    var margem = {};
    ['oeste', 'leste'].forEach(function (lado) {
      var lista = h('ul', { class: 'pc-tro-ml' });
      var conta = h('span', { class: 'pc-tro-mc num' }, '0');
      var sec = h('section', { class: 'pc-tro-m pc-tro-m-' + lado, 'aria-label': 'Margem: ' + NOME[lado] },
        h('p', { class: 'pc-tro-mt' }, h('span', { class: 'pc-tro-mn' }, NOME[lado]), conta),
        h('p', { class: 'pc-tro-mv' }, 'Aqui ficam os cartões que saíram desta margem.'),
        lista);
      margem[lado] = { sec: sec, lista: lista, conta: conta };
    });
    var centro = h('div', { class: 'pc-tro-centro' });
    var mar = h('div', { class: 'pc-tro-mar' });
    var pilha = h('div', { class: 'pc-tro-pilha' });
    var contador = h('p', { class: 'pc-tro-cont num', 'aria-live': 'off' });
    var btO = h('button', { type: 'button', class: 'pc-c-bt pc-tro-bt', onclick: function () { responde('oeste'); } });
    var btL = h('button', { type: 'button', class: 'pc-c-bt pc-tro-bt', onclick: function () { responde('leste'); } });
    btO.appendChild(h('span', { class: 'pc-tro-seta', 'aria-hidden': 'true' }, '←'));
    btO.appendChild(h('span', null, 'Saiu de: ' + NOME.oeste));
    btL.appendChild(h('span', null, 'Saiu de: ' + NOME.leste));
    btL.appendChild(h('span', { class: 'pc-tro-seta', 'aria-hidden': 'true' }, '→'));
    var bts = h('div', { class: 'pc-tro-bts', role: 'group', 'aria-label': 'De que margem saiu' }, btO, btL);
    centro.appendChild(mar);
    centro.appendChild(pilha);
    centro.appendChild(contador);
    centro.appendChild(bts);
    var disp = h('section', { class: 'pc-tro-disp', 'aria-label': 'Sem margem certa', hidden: true },
      h('p', { class: 'pc-tro-mt' }, h('span', { class: 'pc-tro-mn' }, 'Sem margem certa'), h('span', { class: 'pc-tro-mc pc-tro-mc-d num' }, '0')),
      h('ul', { class: 'pc-tro-ml' }));
    palco.appendChild(margem.oeste.sec);
    palco.appendChild(centro);
    palco.appendChild(margem.leste.sec);
    raiz.appendChild(palco);
    raiz.appendChild(disp);
    var res = h('div', { class: 'pc-tro-res', 'aria-live': 'polite' });
    raiz.appendChild(res);
    var fim = h('div', { class: 'pc-tro-fim', hidden: true });
    raiz.appendChild(fim);
    el.appendChild(raiz);

    // ---------- ícones (doença não tem) ----------
    function icone(tipo) {
      if (tipo === 'doenca') return null;
      var g = s('svg', { viewBox: '0 0 24 24', class: 'pc-tro-ico', 'aria-hidden': 'true', focusable: 'false' });
      if (tipo === 'planta') { g.appendChild(s('path', { d: 'M12 21V11M12 13C12 8 8.5 5 4 5c0 5 3.5 8 8 8zM12 11c0-4 3-7 8-7 0 4.5-3 7-8 7' })); }
      else if (tipo === 'animal') {
        g.appendChild(s('ellipse', { cx: 12, cy: 15.5, rx: 4.2, ry: 3.6 }));
        [[6.2, 10], [9.6, 6.6], [14.4, 6.6], [17.8, 10]].forEach(function (p) { g.appendChild(s('ellipse', { cx: p[0], cy: p[1], rx: 1.7, ry: 2.2 })); });
      } else if (tipo === 'tecnica') {
        g.appendChild(s('circle', { cx: 12, cy: 12, r: 3.2 }));
        g.appendChild(s('path', { d: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1' }));
      } else if (tipo === 'palavra') g.appendChild(s('path', { d: 'M4 5h16v11H10l-5 4v-4H4z' }));
      return g;
    }

    // ---------- o cartão da vez ----------
    var atual = -1, carta = null, largo = false, ultimaNova = -1;
    function proximo() {
      for (var k = 0; k < fila.length; k++) if (resp[fila[k]] == null) return fila[k];
      return -1;
    }
    function respondidos() { return ordem.length; }
    function poeCarta() {
      U.limpa(pilha);
      atual = proximo();
      var faltam = itens.length - respondidos();
      pilha.setAttribute('data-resto', String(Math.min(3, faltam)));
      if (atual < 0) {
        carta = null;
        pilha.appendChild(h('div', { class: 'pc-tro-carta pc-tro-feito' }, h('span', { class: 'pc-tro-ct' }, 'Pilha vazia'), h('span', { class: 'pc-tro-cn' }, 'Todos cruzaram')));
        contador.textContent = 'Os ' + itens.length + ' cartões estão no mar.';
        btO.disabled = true; btL.disabled = true; bts.hidden = true;
        mostraFim();
        return;
      }
      btO.disabled = false; btL.disabled = false; bts.hidden = false;
      var x = itens[atual];
      carta = h('div', { class: 'pc-tro-carta' + (x.tipo === 'doenca' ? ' pc-tro-doenca' : '') + (reduz ? '' : ' pc-c-sobe'), tabindex: '0', role: 'group',
        'aria-label': 'Cartão ' + (respondidos() + 1) + ' de ' + itens.length + ': ' + x.nome + ' (' + TIPOS[x.tipo].toLowerCase() + '). Seta para a esquerda: ' + NOME.oeste + '. Seta para a direita: ' + NOME.leste + '.' },
        h('span', { class: 'pc-tro-ct' }, icone(x.tipo), h('span', null, TIPOS[x.tipo])),
        h('span', { class: 'pc-tro-cn' }, x.nome),
        h('span', { class: 'pc-tro-cd', 'aria-hidden': 'true' }, largo ? 'arraste para uma margem' : 'de que lado saiu?'));
      carta.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowLeft') { ev.preventDefault(); responde('oeste'); }
        else if (ev.key === 'ArrowRight') { ev.preventDefault(); responde('leste'); }
      });
      ligaArrasto(carta);
      pilha.appendChild(carta);
      contador.textContent = 'Cartão ' + (respondidos() + 1) + ' de ' + itens.length;
    }

    // ---------- arrastar (no computador) ----------
    function sobre(x, y) {
      var r = null;
      ['oeste', 'leste'].forEach(function (lado) {
        var b = margem[lado].sec.getBoundingClientRect();
        if (x >= b.left && x <= b.right && y >= b.top - 20 && y <= b.bottom + 20) r = lado;
      });
      if (!r) {
        // no mar: a metade mais perto
        var c = mar.getBoundingClientRect();
        if (x >= c.left && x <= c.right && y >= c.top && y <= c.bottom) r = x < c.left + c.width * 0.35 ? 'oeste' : x > c.left + c.width * 0.65 ? 'leste' : null;
      }
      return r;
    }
    function ligaArrasto(c) {
      var ini = null, alvo = null;
      c.addEventListener('pointerdown', function (ev) {
        if (!largo || ev.button > 0) return;
        ini = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
        try { c.setPointerCapture(ev.pointerId); } catch (e) {}
        c.classList.add('pc-tro-pega');
      });
      c.addEventListener('pointermove', function (ev) {
        if (!ini || ev.pointerId !== ini.id) return;
        var dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
        c.style.setProperty('transform', 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) rotate(' + Math.max(-8, Math.min(8, dx / 30)).toFixed(1) + 'deg)');
        var a = sobre(ev.clientX, ev.clientY);
        if (a !== alvo) {
          alvo = a;
          ['oeste', 'leste'].forEach(function (l) { margem[l].sec.classList.toggle('pc-tro-alvo', l === a); });
        }
      });
      function solta(ev) {
        if (!ini) return;
        var a = ev && ev.type === 'pointerup' ? sobre(ev.clientX, ev.clientY) : null;
        ini = null; alvo = null;
        c.classList.remove('pc-tro-pega');
        ['oeste', 'leste'].forEach(function (l) { margem[l].sec.classList.remove('pc-tro-alvo'); });
        if (a) responde(a);
        else c.style.removeProperty('transform');
      }
      c.addEventListener('pointerup', solta);
      c.addEventListener('pointercancel', solta);
    }

    // ---------- responder ----------
    function responde(lado) {
      if (atual < 0) return;
      var i = atual, x = itens[i];
      resp[i] = lado;
      ordem.push(i);
      ultimaNova = i;
      grava();
      conta(i, lado);
      poeChip(i, !reduz);
      desenhaMar();
      // o cartão voa para a margem de onde saiu (ou fica no meio, se ninguém fecha)
      var c = carta;
      if (c && !reduz && x.de !== 'disputa') {
        var b = margem[x.de].sec.getBoundingClientRect(), a = c.getBoundingClientRect();
        if (b.width && a.width) {
          c.classList.add('pc-tro-voa');
          c.style.setProperty('transform', 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2).toFixed(0) + 'px,' + (b.top + 30 - a.top).toFixed(0) + 'px) scale(.4)');
          c.style.setProperty('opacity', '0');
          setTimeout(function () { poeCarta(); focaCarta(); }, 360);
          return;
        }
      }
      poeCarta(); focaCarta();
    }
    function focaCarta() { if (carta && raiz.contains(document.activeElement)) try { carta.focus({ preventScroll: true }); } catch (e) {} }

    function conta(i, lado) {
      var x = itens[i], f = fonteDe(dados, x.fonte);
      U.limpa(res);
      var cab;
      if (x.de === 'disputa') cab = h('p', { class: 'pc-tro-rt' }, h('span', { class: 'selo leitura' }, 'Sem margem certa'), ' ', x.nome + ': aqui os estudiosos não fecham.');
      else if (resp[i] === x.de) cab = h('p', { class: 'pc-tro-rt' }, h('span', { class: 'selo' }, 'Certo'), ' ', x.nome + '. Margem de saída: ' + NOME[x.de] + '.');
      else cab = h('p', { class: 'pc-tro-rt' }, h('span', { class: 'selo pendente' }, 'Surpresa'), ' ', x.nome + ' saiu da outra margem: ' + NOME[x.de] + '.');
      res.appendChild(cab);
      if (x.surpresa) res.appendChild(h('p', { class: 'pc-tro-rs' }, 'Um cartão de surpresa: este também cruzou o outro oceano antes de 1492.'));
      if (x.nota) res.appendChild(h('p', { class: 'pc-tro-rn' }, x.nota));
      if (f) res.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      res.classList.remove('pc-tro-res-vazio');
      if (lado) U.anuncia(cab.textContent);
    }

    // ---------- as margens (o que já cruzou) ----------
    function poeChip(i, novo) {
      var x = itens[i], alvoL;
      if (x.de === 'disputa') { alvoL = disp.querySelector('.pc-tro-ml'); disp.hidden = false; }
      else alvoL = margem[x.de].lista;
      var marca = x.de === 'disputa' ? 'não fecha' : resp[i] === x.de ? 'certo' : 'surpresa';
      var li = h('li', { class: 'pc-tro-chip pc-tro-chip-' + (x.de === 'disputa' ? 'd' : resp[i] === x.de ? 'c' : 's') + (novo ? ' pc-c-sobe' : '') },
        icone(x.tipo), h('span', { class: 'pc-tro-chn' }, x.nome), h('span', { class: 'pc-tro-chm' }, marca));
      alvoL.appendChild(li);
      contaMargens();
    }
    function contaMargens() {
      margem.oeste.conta.textContent = String(margem.oeste.lista.children.length);
      margem.leste.conta.textContent = String(margem.leste.lista.children.length);
      disp.querySelector('.pc-tro-mc-d').textContent = String(disp.querySelector('.pc-tro-ml').children.length);
    }

    // ---------- o mar e as setas ----------
    var larg = 0;
    function costa(y, base, lado, semente) {
      var v = base + 7 * Math.sin(y / 31 + semente) + 4 * Math.sin(y / 11 + semente * 2) + 3 * Math.sin(y / 5.3 + semente);
      return lado < 0 ? v : larg - v;
    }
    function desenhaMar() {
      U.limpa(mar);
      if (!(larg > 60)) return;
      var w = larg, n = ordem.length;
      var passo = largo ? 26 : 20, topo = largo ? 18 : 34;
      var H = largo ? Math.max(260, Math.min(560, topo + 24 + Math.max(n, 6) * passo)) : Math.max(150, Math.min(300, topo + 22 + Math.max(n, 4) * 12));
      var base = Math.max(14, Math.min(40, w * 0.07));
      var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, class: 'pc-tro-svg', role: 'img',
        'aria-label': 'O Atlântico entre ' + NOME.oeste + ', à esquerda, e ' + NOME.leste + ', à direita. ' + (n ? n + ' travessias desenhadas.' : 'Nenhuma travessia ainda.') + ' Desenho do Aprendiz.' });
      var defs = s('defs');
      [['o', 'M1 1L9 5L1 9z'], ['l', 'M1 1L9 5L1 9z'], ['d', 'M1 1L9 5L1 9']].forEach(function (m) {
        defs.appendChild(s('marker', { id: uid + '-' + m[0], viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: m[1], class: 'pc-tro-pt pc-tro-pt-' + m[0] })));
      });
      svg.appendChild(defs);
      svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: H, class: 'pc-tro-agua' }));
      // ondas (sempre as mesmas)
      var r = U.sorteio('ondas' + w);
      for (var k = 0; k < Math.round(w * H / 9000); k++) {
        var ox = base * 2 + r() * (w - base * 4), oy = 8 + r() * (H - 16);
        svg.appendChild(s('path', { d: 'M' + ox.toFixed(0) + ' ' + oy.toFixed(0) + 'q4 -4 8 0t8 0', class: 'pc-tro-onda' }));
      }
      // as duas costas
      ['oeste', 'leste'].forEach(function (lado, q) {
        var sinal = q === 0 ? -1 : 1, d = 'M' + (q === 0 ? 0 : w) + ' 0';
        for (var y = 0; y <= H; y += 6) d += 'L' + costa(y, base, sinal, q * 3.1 + 1).toFixed(1) + ' ' + y;
        d += 'L' + (q === 0 ? 0 : w) + ' ' + H + 'Z';
        svg.appendChild(s('path', { d: d, class: 'pc-tro-terra pc-tro-terra-' + lado }));
      });
      if (!largo) {
        var cabe = (NOME.oeste.length + NOME.leste.length) * 7 + 30 < w;
        svg.appendChild(s('text', { x: 6, y: 18, class: 'pc-tro-mrot pc-c-halo' }, NOME.oeste));
        svg.appendChild(s('text', { x: w - 6, y: cabe ? 18 : 32, 'text-anchor': 'end', class: 'pc-tro-mrot pc-c-halo' }, NOME.leste));
      }
      // as setas, na ordem em que a pessoa respondeu
      var esp = n ? (H - topo - 16) / Math.max(n, largo ? 6 : 4) : 0;
      ordem.forEach(function (i, k) {
        try {
          var x = itens[i], y = topo + 8 + esp * (k + 0.5);
          var xo = costa(y, base, -1, 1) + 6, xl = costa(y, base, 1, 4.1) - 6;
          var de = x.de === 'leste' ? xl : xo, ate = x.de === 'leste' ? xo : xl, curva = Math.min(14, esp * 0.6);
          var dd = 'M' + de.toFixed(1) + ' ' + y.toFixed(1) + 'Q' + ((de + ate) / 2).toFixed(1) + ' ' + (y - curva).toFixed(1) + ' ' + ate.toFixed(1) + ' ' + y.toFixed(1);
          var cl = 'pc-tro-trav ' + (x.de === 'disputa' ? 'pc-tro-trav-d' : x.de === 'oeste' ? 'pc-tro-trav-o' : 'pc-tro-trav-l');
          var p = s('path', { d: dd, class: cl, 'marker-end': 'url(#' + uid + (x.de === 'disputa' ? '-d' : x.de === 'oeste' ? '-o' : '-l') + ')', 'marker-start': x.de === 'disputa' ? 'url(#' + uid + '-d)' : null });
          var nova = i === ultimaNova && !reduz;
          if (nova) { p.classList.add('pc-tro-nova'); p.style.setProperty('--pc-len', String(Math.ceil(Math.abs(ate - de) + 30))); }
          svg.appendChild(p);
          if (x.surpresa) {
            // o outro oceano: sai pela borda de lá do quadro
            var bx = x.de === 'leste' ? xl : xo, fora = x.de === 'leste' ? w - 2 : 2;
            svg.appendChild(s('path', { d: 'M' + bx.toFixed(1) + ' ' + (y + 4).toFixed(1) + 'Q' + ((bx + fora) / 2).toFixed(1) + ' ' + (y + 14).toFixed(1) + ' ' + fora + ' ' + (y + 8).toFixed(1), class: 'pc-tro-trav pc-tro-trav-x', 'marker-end': 'url(#' + uid + '-d)' }));
          }
          if (largo || i === ultimaNova) {
            var tx = s('text', { x: ((de + ate) / 2).toFixed(1), y: (y - curva / 2 - 5).toFixed(1), 'text-anchor': 'middle', class: 'pc-tro-trot pc-c-halo' + (i === ultimaNova ? ' pc-c-forte' : '') }, x.nome + (x.de === 'disputa' ? ' (?)' : x.surpresa ? ' (e o outro oceano)' : ''));
            svg.appendChild(tx);
          }
        } catch (e) { /* uma seta estragada não derruba o mar */ }
      });
      mar.appendChild(svg);
    }

    // ---------- o fim: placar e "O seu prato" ----------
    function mostraFim() {
      U.limpa(fim);
      var cont = 0, certo = 0, fora = 0;
      itens.forEach(function (x, i) { if (x.de === 'disputa') fora++; else { cont++; if (resp[i] === x.de) certo++; } });
      fim.hidden = false;
      fim.appendChild(h('p', { class: 'pc-tro-placar' }, 'Você acertou a margem de ' + certo + ' em ' + cont + (cont - certo ? '; ' + (cont - certo) + (cont - certo === 1 ? ' surpresa.' : ' surpresas.') : '.')));
      if (fora) fim.appendChild(h('p', { class: 'pc-tro-pf' }, (fora === 1 ? 'Um cartão ficou' : fora + ' cartões ficaram') + ' fora da conta: aqui os estudiosos não fecham.'));
      var prato = h('div', { class: 'pc-tro-prato', hidden: true });
      var btP = h('button', { type: 'button', class: 'pc-c-bt', 'aria-expanded': 'false', onclick: function () {
        var abre = prato.hidden; prato.hidden = !abre; btP.setAttribute('aria-expanded', abre ? 'true' : 'false');
      } }, 'O seu prato');
      var btR = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () {
        resp = itens.map(function () { return null; }); ordem = []; ultimaNova = -1; grava();
        U.limpa(margem.oeste.lista); U.limpa(margem.leste.lista); U.limpa(disp.querySelector('.pc-tro-ml')); disp.hidden = true; contaMargens();
        U.limpa(res); res.classList.add('pc-tro-res-vazio'); fim.hidden = true; U.limpa(fim);
        desenhaMar(); poeCarta(); focaCarta();
      } }, 'Recomeçar');
      fim.appendChild(h('div', { class: 'pc-c-ctl' }, btP, btR));
      // a lista do prato, por margem
      prato.appendChild(h('p', { class: 'pc-tro-pi' }, 'Para o exercício do almoço de ontem: os itens de comida desta cena, pela margem de onde saíram.'));
      var grupos = h('div', { class: 'pc-tro-pg' });
      ['oeste', 'leste', 'disputa'].forEach(function (lado) {
        var l = itens.filter(function (x) { return x.comida && x.de === lado; });
        if (!l.length) return;
        grupos.appendChild(h('div', { class: 'pc-tro-pcol' },
          h('p', { class: 'pc-c-k' }, lado === 'disputa' ? 'Sem margem certa' : NOME[lado]),
          h('ul', null, l.map(function (x) { return h('li', null, x.nome); }))));
      });
      if (!grupos.children.length) prato.appendChild(h('p', { class: 'fraco' }, 'Nenhum item de comida nesta lista.'));
      prato.appendChild(grupos);
      fim.appendChild(prato);
    }

    // ---------- largura ----------
    U.aoMedir(raiz, function (w) {
      var antes = largo;
      largo = w >= 760;
      raiz.classList.toggle('pc-largo', largo);
      if (antes !== largo && carta) { var d = carta.querySelector('.pc-tro-cd'); if (d) d.textContent = largo ? 'arraste para uma margem' : 'de que lado saiu?'; }
    });
    U.aoMedir(mar, function (w) { larg = w - 2; desenhaMar(); });

    // estado inicial (com o que ficou guardado)
    res.classList.add('pc-tro-res-vazio');
    ordem.forEach(function (i) { poeChip(i, false); });
    if (ordem.length) conta(ordem[ordem.length - 1], null);
    poeCarta();

    // gêmeo em texto e nota
    raiz.appendChild(U.tabela('Ver todos os cartões em texto (mostra as respostas)', ['Item', 'Tipo', 'Margem de saída', 'Nota'],
      itens.map(function (x) { return [x.nome, TIPOS[x.tipo], x.de === 'disputa' ? 'sem margem certa' : NOME[x.de], x.nota]; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'O mar e as margens são desenho do Aprendiz: servem para situar, não para medir.'));
  });
})();
