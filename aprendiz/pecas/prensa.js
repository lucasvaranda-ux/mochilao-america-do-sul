// Cena "prensa" (U19, Renascimento e Reforma): uma prensa de tipos em esquema, em três passos.
// 1. Compor: a pessoa escreve uma frase curta (até 40 letras) e a vê composta AO CONTRÁRIO, tipo por tipo, no
//    componedor (linhas de até 12 tipos no celular, de baixo para cima, como na oficina; o espelho é feito por
//    transform, e o leitor de tela recebe a frase direita).
// 2. Imprimir: puxa a barra (arrastar ou botão) e a folha sai; cada puxada pendura uma folha no varal.
// 3. (opcional) Um mapa com as cidades que têm prensa em cada ano, com um cursor de anos e os marcos.
// Os "numeros" (cópias por dia, quantas cidades...) só aparecem com fonte. A prensa, o componedor e o varal são
// desenho do Aprendiz. A peça NÃO inventa cidade, ano nem número.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "frase": "texto inicial do campo (opcional; a pessoa troca; cortado em 40 letras)",
//     "cidades": [ { "nome": "Mainz", "lat": 50.0, "lon": 8.27, "ano": 1450, "fonte": "id" } ],   (opcional, de 2 a 60;
//                                                                                     sem cidades, a cena fecha no varal)
//     "marcos": [ { "ano": 1517, "quando_txt": "1517", "titulo": "…", "texto": "…", "fonte": "id" } ],   (opcional, até 12)
//     "numeros": [ { "rotulo": "…", "valor": "…", "fonte": "id" } ],                    (opcional; número sem fonte não entra)
//     "de": 1450, "ate": 1520,                                                         (a régua do mapa)
//     "id": "prensa"                                    (opcional: guarda a frase e as folhas em "<unidade>.<id>", como texto)
//   }
// Exemplo (só de forma; cidades, anos e números não conferidos):
//   { "frase": "Exemplo", "cidades": [ { "nome": "Exemplo: uma cidade", "lat": 50.0, "lon": 8.27, "ano": 1450, "fonte": "s4" },
//     { "nome": "Exemplo: outra", "lat": 45.44, "lon": 12.33, "ano": 1469, "fonte": "s4" } ],
//     "marcos": [ { "ano": 1517, "quando_txt": "exemplo", "titulo": "Exemplo: um marco", "texto": "Exemplo.", "fonte": "s7" } ],
//     "numeros": [ { "rotulo": "Exemplo: um rótulo", "valor": "Exemplo: um valor", "fonte": "s4" } ], "de": 1450, "ate": 1520, "id": "prensa" }
// Sem args, a peça desenha só os passos 1 e 2 (neles não há dado nenhum); com menos de 2 cidades válidas, sem o mapa.
// Celular: os três passos em sequência, o mapa por último, com botões de década. Computador: a prensa à esquerda,
// o varal e os números no meio, o mapa à direita. Movimento reduzido: a barra desce e a folha sai sem animação.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;
  var MAX = 40;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  // a frase em linhas de até n tipos, sem partir palavra quando dá
  function emLinhas(f, n) {
    var linhas = [], atual = '';
    f.split(' ').forEach(function (p) {
      while (p.length > n) { if (atual) { linhas.push(atual); atual = ''; } linhas.push(p.slice(0, n)); p = p.slice(n); }
      if (!p) return;
      if (!atual) atual = p; else if (atual.length + 1 + p.length <= n) atual += ' ' + p; else { linhas.push(atual); atual = p; }
    });
    if (atual) linhas.push(atual);
    return linhas;
  }

  APRENDIZ.peca('prensa', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, uid = 'pc-pre-' + (++serie), reduz = !!U.reduz;
    var u = dados && dados.unidade, G = window.APRENDIZ.guarda;
    var chave = U.idOk(args.id) && u && U.idOk(u.id) ? u.id + '.' + args.id : null;

    // ---------- dados ----------
    var cidades = [], marcos = [], numeros = [];
    try {
      (Array.isArray(args.cidades) ? args.cidades : []).forEach(function (x) {
        try {
          var lat = num(x && x.lat), lon = num(x && x.lon), a = num(x && x.ano), nome = limpaT(x && x.nome, 50);
          if (!nome || lat == null || lon == null || a == null || Math.abs(lat) > 90 || Math.abs(lon) > 180 || typeof x.fonte !== 'string' || !x.fonte) return;
          cidades.push({ nome: nome, lat: lat, lon: lon, ano: Math.round(a), fonte: x.fonte });
        } catch (e) {}
      });
      (Array.isArray(args.marcos) ? args.marcos : []).forEach(function (x) {
        try { if (x && num(x.ano) != null && limpaT(x.titulo)) marcos.push({ ano: Math.round(x.ano), quando: limpaT(x.quando_txt, 40), titulo: limpaT(x.titulo, 120), texto: limpaT(x.texto, 500), fonte: typeof x.fonte === 'string' ? x.fonte : null }); } catch (e) {}
      });
      (Array.isArray(args.numeros) ? args.numeros : []).forEach(function (x) {
        try { if (x && limpaT(x.rotulo) && limpaT(x.valor) && typeof x.fonte === 'string' && x.fonte) numeros.push({ rotulo: limpaT(x.rotulo, 120), valor: limpaT(x.valor, 60), fonte: x.fonte }); } catch (e) {}
      });
    } catch (e) {}
    cidades = cidades.slice(0, 60).sort(function (a, b) { return a.ano - b.ano; });
    if (cidades.length < 2) cidades = [];
    marcos = marcos.slice(0, 12).sort(function (a, b) { return a.ano - b.ano; });
    numeros = numeros.slice(0, 6);
    var de = num(args.de), ate = num(args.ate);
    if (cidades.length) {
      if (de == null) de = cidades[0].ano;
      if (ate == null) ate = Math.max(cidades[cidades.length - 1].ano, marcos.length ? marcos[marcos.length - 1].ano : 0);
      de = Math.round(de); ate = Math.round(ate); if (!(ate > de)) ate = de + 1;
    }

    // o que ficou guardado
    var frase = limpaT(args.frase, MAX), folhas = 0;
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) txt(salvo).split('\n').forEach(function (l) {
        var m = /^frase: (.*)$/.exec(l), n = /^folhas: (\d{1,5})$/.exec(l);
        if (m) frase = limpaT(m[1], MAX); else if (n) folhas = +n[1];
      });
    } catch (e) {}
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try { G.resposta(chave, 'frase: ' + composta + '\nfolhas: ' + folhas); } catch (e) {}
    }

    // ---------- estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-pre' + (reduz ? ' pc-reduz' : '') + (cidades.length ? ' pc-pre-commapa' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Componha uma frase, puxe a barra e veja a folha sair.' + (cidades.length ? ' Depois, no mapa, as cidades com prensa ano a ano.' : '')));
    var grade = h('div', { class: 'pc-pre-g' });
    var colP = h('section', { class: 'pc-pre-col pc-pre-colp', 'aria-label': 'Compor e imprimir' });
    var colV = h('section', { class: 'pc-pre-col pc-pre-colv', 'aria-label': 'As folhas impressas' });
    var colM = cidades.length ? h('section', { class: 'pc-pre-col pc-pre-colm', 'aria-label': 'As cidades com prensa' }) : null;
    grade.appendChild(colP); grade.appendChild(colV); if (colM) grade.appendChild(colM);
    raiz.appendChild(grade);
    el.appendChild(raiz);

    // ---------- passo 1: compor ----------
    var campoId = uid + '-frase';
    var campo = h('input', { id: campoId, type: 'text', class: 'pc-pre-campo', maxlength: String(MAX), autocomplete: 'off', spellcheck: 'false', placeholder: 'uma frase curta', value: frase });
    var btComp = h('button', { type: 'button', class: 'pc-c-bt pc-pre-btc' }, 'Compor');
    var resta = h('span', { class: 'pc-pre-resta num', 'aria-live': 'off' });
    var comp = h('div', { class: 'pc-pre-comp', role: 'img', 'aria-label': 'O componedor, vazio.' });
    var linhasEl = h('div', { class: 'pc-pre-linhas' });
    comp.appendChild(linhasEl);
    colP.appendChild(h('p', { class: 'pc-pre-passo' }, h('span', { class: 'pc-pre-pn' }, '1'), 'Compor'));
    colP.appendChild(h('label', { for: campoId, class: 'pc-pre-rot' }, 'Escreva uma frase curta (até ' + MAX + ' letras)'));
    colP.appendChild(h('div', { class: 'pc-pre-linha-campo' }, campo, btComp));
    colP.appendChild(resta);
    colP.appendChild(comp);
    colP.appendChild(h('p', { class: 'pc-c-nota pc-pre-dica' }, 'No componedor a letra fica ao contrário e a linha corre da direita para a esquerda; no papel, sai direita.'));
    function contaResta() { resta.textContent = (MAX - campo.value.length) + ' letras livres'; }
    campo.addEventListener('input', contaResta);
    campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); compoe(true); } });
    btComp.addEventListener('click', function () { compoe(true); });

    var composta = '', porLinha = 12;
    function compoe(anima) {
      var f = limpaT(campo.value, MAX);
      composta = f;
      U.limpa(linhasEl);
      comp.setAttribute('aria-label', f ? 'A frase "' + f + '" composta ao contrário no componedor, tipo por tipo.' : 'O componedor, vazio.');
      var k = 0;
      emLinhas(f, porLinha).forEach(function (l) {
        var ln = h('div', { class: 'pc-pre-ln', 'aria-hidden': 'true' });
        Array.prototype.forEach.call(l, function (c) {
          var t = h('span', { class: 'pc-pre-tipo' + (c === ' ' ? ' pc-pre-esp' : '') + (anima && !reduz ? ' pc-pre-cai' : '') }, h('span', { class: 'pc-pre-olho' }, c === ' ' ? '' : c));
          if (anima && !reduz) t.style.setProperty('animation-delay', (k * 40) + 'ms');
          k++;
          ln.appendChild(t);
        });
        linhasEl.appendChild(ln);
      });
      comp.classList.toggle('pc-pre-vazio', !f);
      btPuxa.disabled = !f;
      avisoP.textContent = f ? '' : 'Componha uma frase para poder imprimir.';
      desenhaForma();
      if (anima) grava();
      if (anima && f) U.anuncia('Composta: ' + f);
    }

    // ---------- passo 2: imprimir ----------
    var PIVO = [150, 118], A0 = -6, A1 = 58;
    var svgP = s('svg', { viewBox: '0 0 300 330', class: 'pc-pre-svg', role: 'img', 'aria-label': 'Esquema de uma prensa de tipos: duas colunas de madeira, um parafuso no meio, a barra à direita, a platina que desce sobre a forma com os tipos. Desenho do Aprendiz.' });
    (function () {
      var g = function (n, a) { var e = s(n, a); svgP.appendChild(e); return e; };
      g('rect', { x: 0, y: 0, width: 300, height: 330, class: 'pc-pre-fundo' });
      g('rect', { x: 30, y: 298, width: 240, height: 14, rx: 3, class: 'pc-pre-madeira' });
      g('rect', { x: 46, y: 16, width: 22, height: 290, rx: 3, class: 'pc-pre-madeira' });
      g('rect', { x: 232, y: 16, width: 22, height: 290, rx: 3, class: 'pc-pre-madeira' });
      g('rect', { x: 40, y: 14, width: 220, height: 30, rx: 4, class: 'pc-pre-madeira pc-pre-cabeca' });
      g('rect', { x: 62, y: 90, width: 176, height: 14, rx: 2, class: 'pc-pre-madeira pc-pre-escura' });
      for (var y = 46; y < 116; y += 7) g('line', { x1: 142, x2: 158, y1: y, y2: y + 4, class: 'pc-pre-rosca' });
      g('rect', { x: 144, y: 44, width: 12, height: 76, class: 'pc-pre-ferro', rx: 2 });
      // a mesa com a forma (os tipos) e o papel
      g('rect', { x: 58, y: 236, width: 184, height: 16, rx: 2, class: 'pc-pre-madeira pc-pre-escura' });
      g('rect', { x: 34, y: 252, width: 232, height: 10, rx: 2, class: 'pc-pre-madeira' });
    })();
    var gForma = s('g', { class: 'pc-pre-forma' });
    svgP.appendChild(gForma);
    var papel = s('rect', { x: 92, y: 222, width: 116, height: 8, class: 'pc-pre-papel' });
    svgP.appendChild(papel);
    var gPlat = s('g', { class: 'pc-pre-plat' });
    gPlat.appendChild(s('rect', { x: 147, y: 118, width: 6, height: 54, class: 'pc-pre-ferro' }));
    gPlat.appendChild(s('rect', { x: 86, y: 168, width: 128, height: 22, rx: 3, class: 'pc-pre-madeira pc-pre-platina' }));
    svgP.appendChild(gPlat);
    var gBarra = s('g', { class: 'pc-pre-barra' });
    gBarra.appendChild(s('path', { d: 'M150 118L276 112', class: 'pc-pre-haste' }));
    gBarra.appendChild(s('circle', { cx: 278, cy: 112, r: 9, class: 'pc-pre-pega' }));
    gBarra.appendChild(s('circle', { cx: 278, cy: 112, r: 24, class: 'pc-pre-alvo' }));
    gBarra.appendChild(s('circle', { cx: PIVO[0], cy: PIVO[1], r: 7, class: 'pc-pre-ferro' }));
    svgP.appendChild(gBarra);
    var folhaSai = s('g', { class: 'pc-pre-sai' });
    folhaSai.appendChild(s('rect', { x: 0, y: 0, width: 70, height: 90, rx: 2, class: 'pc-pre-papel' }));
    for (var fl = 0; fl < 6; fl++) folhaSai.appendChild(s('line', { x1: 10, x2: fl === 5 ? 38 : 60, y1: 16 + fl * 11, y2: 16 + fl * 11, class: 'pc-pre-tinta' }));
    folhaSai.style.setProperty('opacity', '0');
    svgP.appendChild(folhaSai);
    function desenhaForma() {
      U.limpa(gForma);
      var n = Math.min(composta.length, 24), larg = 110, x0 = 150 - larg / 2;
      gForma.appendChild(s('rect', { x: x0 - 6, y: 224, width: larg + 12, height: 12, rx: 1, class: 'pc-pre-chase' }));
      for (var i = 0; i < n; i++) if (composta[i] !== ' ') gForma.appendChild(s('rect', { x: (x0 + i * larg / Math.max(n, 1) + 0.5).toFixed(1), y: 226, width: Math.max(1.5, larg / Math.max(n, 1) - 1).toFixed(1), height: 8, class: 'pc-pre-tipinho' }));
    }
    var puxado = 0;
    function poeBarra(p) {
      puxado = Math.max(0, Math.min(1, p));
      var ang = A0 + (A1 - A0) * puxado;
      gBarra.setAttribute('transform', 'rotate(' + ang.toFixed(1) + ' ' + PIVO[0] + ' ' + PIVO[1] + ')');
      gPlat.setAttribute('transform', 'translate(0 ' + (puxado * 32).toFixed(1) + ')');
      papel.classList.toggle('pc-pre-apertado', puxado > 0.92);
    }
    poeBarra(0);
    var btPuxa = h('button', { type: 'button', class: 'pc-c-bt pc-pre-btp', onclick: function () { puxaTudo(); } }, 'Puxar a barra');
    var avisoP = h('p', { class: 'pc-pre-aviso', 'aria-live': 'polite' });
    var quadroP = h('div', { class: 'pc-pre-qp' }, svgP);
    colP.appendChild(h('p', { class: 'pc-pre-passo pc-pre-passo2' }, h('span', { class: 'pc-pre-pn' }, '2'), 'Imprimir'));
    colP.appendChild(quadroP);
    colP.appendChild(h('div', { class: 'pc-c-ctl' }, btPuxa, h('span', { class: 'pc-pre-ou' }, reduz ? '' : 'ou arraste a barra para baixo')));
    colP.appendChild(avisoP);

    var anima = 0, ocupado = false;
    function puxaTudo() {
      if (!composta || ocupado) { if (!composta) avisoP.textContent = 'Componha uma frase para poder imprimir.'; return; }
      if (reduz) { poeBarra(0); imprime(); return; }
      ocupado = true;
      vaiBarra(puxado, 1, 420, function () { imprime(); vaiBarra(1, 0, 460, function () { ocupado = false; }); });
    }
    function vaiBarra(a, b, ms, fim) {
      cancelAnimationFrame(anima);
      var t0 = performance.now();
      anima = requestAnimationFrame(function passo(t) {
        var f = Math.min(1, (t - t0) / ms), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        poeBarra(a + (b - a) * e);
        if (f < 1 && el.isConnected) anima = requestAnimationFrame(passo); else { anima = 0; if (fim) fim(); }
      });
    }
    // arrastar a barra (pelo punho ou por qualquer ponto do desenho)
    var arr = null;
    function angDe(ev) {
      var b = svgP.getBoundingClientRect(), k = 300 / b.width;
      var x = (ev.clientX - b.left) * k - PIVO[0], y = (ev.clientY - b.top) * k - PIVO[1];
      return Math.atan2(y, x) * 180 / Math.PI;
    }
    svgP.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0 || !composta || ocupado || reduz) return;
      cancelAnimationFrame(anima);
      arr = { id: ev.pointerId, a: angDe(ev), p: puxado, foi: false };
      try { svgP.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    svgP.addEventListener('pointermove', function (ev) {
      if (!arr || ev.pointerId !== arr.id) return;
      var p = arr.p + (angDe(ev) - arr.a) / (A1 - A0);
      poeBarra(p);
      if (puxado > 0.95) arr.foi = true;
    });
    function solta() {
      if (!arr) return;
      var foi = arr.foi; arr = null;
      if (foi) imprime();
      ocupado = true;
      vaiBarra(puxado, 0, 380, function () { ocupado = false; });
    }
    svgP.addEventListener('pointerup', solta);
    svgP.addEventListener('pointercancel', solta);

    // ---------- o varal ----------
    var contaF = h('p', { class: 'pc-pre-conta num', 'aria-live': 'polite' });
    var varal = h('div', { class: 'pc-pre-varal' });
    colV.appendChild(h('p', { class: 'pc-pre-passo' }, h('span', { class: 'pc-pre-pn pc-pre-pn-v', 'aria-hidden': 'true' }), 'As folhas'));
    colV.appendChild(contaF);
    colV.appendChild(varal);
    colV.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { folhas = 0; poeVaral(false); grava(); U.anuncia('O varal está vazio.'); } }, 'Recolher as folhas')));
    function poeVaral(nova) {
      U.limpa(varal);
      contaF.textContent = folhas === 0 ? 'Nenhuma folha ainda.' : folhas === 1 ? '1 folha impressa.' : folhas + ' folhas impressas.';
      varal.appendChild(h('span', { class: 'pc-pre-corda', 'aria-hidden': 'true' }));
      var mostra = Math.min(folhas, 8);
      for (var i = 0; i < mostra; i++) {
        var f = h('div', { class: 'pc-pre-folha' + (nova && i === mostra - 1 && !reduz ? ' pc-pre-chega' : ''), 'aria-hidden': 'true' },
          h('span', { class: 'pc-pre-prende' }),
          h('span', { class: 'pc-pre-impresso' }, composta || ''));
        f.style.setProperty('--pc-giro', ((i % 3) - 1) * 2 + 'deg');
        varal.appendChild(f);
      }
      if (folhas > mostra) varal.appendChild(h('span', { class: 'pc-pre-mais num' }, '+' + (folhas - mostra)));
    }
    function imprime() {
      folhas++;
      grava();
      if (!reduz) {
        folhaSai.style.removeProperty('opacity');
        folhaSai.classList.remove('pc-pre-saindo'); void folhaSai.getBoundingClientRect(); folhaSai.classList.add('pc-pre-saindo');
      }
      poeVaral(true);
      U.anuncia('Folha ' + folhas + ' impressa: ' + composta);
    }

    // números (só com fonte)
    if (numeros.length) {
      var dl = h('dl', { class: 'pc-pre-num' });
      numeros.forEach(function (n) {
        var f = fonteDe(dados, n.fonte);
        dl.appendChild(h('div', null, h('dt', null, n.rotulo), h('dd', null, h('span', { class: 'pc-pre-num-v' }, n.valor), f ? h('span', { class: 'pc-pre-num-f' }, ' ', U.link(f.titulo || 'fonte', f.url)) : null)));
      });
      colV.appendChild(h('p', { class: 'pc-c-k pc-pre-numk' }, 'Números'));
      colV.appendChild(dl);
    }

    // ---------- passo 3: o mapa ----------
    var M = null, mundo = null, falhou = false, largM = 0, ano = de, rafM = 0;
    var quadroM, faixa, rotAno, btTocaM, decadas, contaC, marcoEl;
    if (colM) {
      quadroM = h('div', { class: 'pc-pre-qm' });
      rotAno = h('p', { class: 'pc-pre-ano num' });
      faixa = h('input', { type: 'range', class: 'pc-c-range', min: String(de), max: String(ate), step: '1', value: String(de), 'aria-label': 'Ano no mapa' });
      btTocaM = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { if (rafM) paraM(); else tocaM(); } }, 'Tocar');
      if (reduz) btTocaM.hidden = true;
      decadas = h('div', { class: 'pc-botoes pc-pre-dec', role: 'group', 'aria-label': 'Ir para a década' });
      for (var d = Math.ceil(de / 10) * 10; d <= ate; d += 10) (function (dd) {
        decadas.appendChild(h('button', { type: 'button', 'aria-pressed': 'false', onclick: function () { paraM(); vaiAnoM(dd); } }, String(dd)));
      })(d);
      contaC = h('p', { class: 'pc-pre-contac', 'aria-live': 'polite' });
      marcoEl = h('div', { class: 'pc-pre-marco' });
      colM.appendChild(h('p', { class: 'pc-pre-passo' }, h('span', { class: 'pc-pre-pn' }, '3'), 'As cidades com prensa'));
      colM.appendChild(rotAno);
      colM.appendChild(quadroM);
      colM.appendChild(h('p', { class: 'pc-c-nota pc-pre-mnota' }, 'O mapa serve para situar, não para medir. Cada ponto é uma cidade desta lista, no ano em que a fonte registra a primeira prensa.'));
      colM.appendChild(h('div', { class: 'pc-pre-cursor' }, btTocaM, faixa));
      colM.appendChild(decadas);
      colM.appendChild(contaC);
      colM.appendChild(marcoEl);
      faixa.addEventListener('input', function () { paraM(); vaiAnoM(+faixa.value); });
    }
    function desenhaMapa() {
      if (!colM) return;
      U.limpa(quadroM); M = null;
      quadroM.classList.toggle('pc-pre-semmapa', falhou);
      if (falhou || !mundo || !(largM > 40)) return;
      try {
        var w = largM, alt;
        var lat0 = 37, lat1 = 56, lon0 = -9, lon1 = 25;
        cidades.forEach(function (c) { lat0 = Math.min(lat0, c.lat - 1.5); lat1 = Math.max(lat1, c.lat + 1.5); lon0 = Math.min(lon0, c.lon - 2); lon1 = Math.max(lon1, c.lon + 2); });
        var cantos = [[lat0, lon0], [lat0, lon1], [lat1, lon0], [lat1, lon1], [lat1, (lon0 + lon1) / 2]].map(function (p) { return U.projeta(p[0], p[1], mundo.proj); });
        var x0 = Math.min.apply(null, cantos.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, cantos.map(function (p) { return p[0]; }));
        var y0 = Math.min.apply(null, cantos.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, cantos.map(function (p) { return p[1]; }));
        var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, lv = x1 - x0, av = y1 - y0;
        alt = Math.round(w * Math.max(0.6, Math.min(0.95, av / lv)));
        if (lv / av > w / alt) av = lv * alt / w; else lv = av * w / alt;
        var vb = [cx - lv / 2, cy - av / 2, lv, av], k = lv / w;
        var px = function (lat, lon) { var p = U.projeta(lat, lon, mundo.proj); return [(p[0] - vb[0]) / k, (p[1] - vb[1]) / k]; };
        var svg = s('svg', { viewBox: '0 0 ' + w + ' ' + alt, width: w, height: alt, class: 'pc-pre-msvg', role: 'img', 'aria-label': '' });
        svg.appendChild(s('rect', { x: 0, y: 0, width: w, height: alt, class: 'pc-pre-mar' }));
        var gm = s('g', { transform: 'scale(' + (1 / k).toFixed(5) + ') translate(' + (-vb[0]).toFixed(2) + ' ' + (-vb[1]).toFixed(2) + ')' });
        gm.appendChild(s('path', { d: mundo.terra, class: 'pc-pre-terra', 'vector-effect': 'non-scaling-stroke' }));
        (mundo.rios || []).forEach(function (r) { try { gm.appendChild(s('path', { d: r.d, class: 'pc-pre-rio', 'vector-effect': 'non-scaling-stroke' })); } catch (e) {} });
        svg.appendChild(gm);
        var pts = cidades.map(function (c) {
          var p = px(c.lat, c.lon), g = s('g', { class: 'pc-pre-cid', transform: 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')' });
          g.appendChild(s('circle', { r: 6, class: 'pc-pre-onda' }));
          g.appendChild(s('circle', { r: 3.6, class: 'pc-pre-bola' }));
          svg.appendChild(g);
          return { g: g, x: p[0], y: p[1] };
        });
        var gr = s('g');
        svg.appendChild(gr);
        quadroM.appendChild(svg);
        M = { svg: svg, pts: pts, gr: gr, w: w, h: alt };
        pintaMapa();
      } catch (e) { if (window.console) console.warn('prensa:', e && e.message); }
    }
    function pintaMapa() {
      if (!colM) return;
      var acesas = cidades.filter(function (c) { return c.ano <= ano; });
      rotAno.textContent = String(ano);
      contaC.textContent = acesas.length + (acesas.length === 1 ? ' cidade' : ' cidades') + ' desta lista com prensa até ' + ano + ', de ' + cidades.length + '.';
      Array.prototype.forEach.call(decadas.children, function (b) { b.setAttribute('aria-pressed', Math.floor(ano / 10) * 10 === +b.textContent ? 'true' : 'false'); });
      // o marco mais recente
      U.limpa(marcoEl);
      var m = null; marcos.forEach(function (x) { if (x.ano <= ano) m = x; });
      if (m) {
        var f = fonteDe(dados, m.fonte);
        marcoEl.appendChild(h('p', { class: 'pc-c-k' }, 'Marco · ' + (m.quando || String(m.ano))));
        marcoEl.appendChild(h('p', { class: 'pc-pre-mt' }, m.titulo));
        if (m.texto) marcoEl.appendChild(h('p', { class: 'pc-pre-mx' }, m.texto));
        if (f) marcoEl.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      }
      marcoEl.hidden = !m;
      if (!M) return;
      U.limpa(M.gr);
      var caixas = [];
      M.pts.forEach(function (p, i) {
        var c = cidades[i], on = c.ano <= ano;
        p.g.setAttribute('data-estado', on ? (c.ano > ano - 10 ? 'nova' : 'acesa') : 'apagada');
        if (on) caixas.push({ x0: p.x - 4, x1: p.x + 4, y0: p.y - 4, y1: p.y + 4 });
      });
      // rótulos: primeiro as da década, depois as mais antigas, sem encostar
      var ordem = M.pts.map(function (p, i) { return i; }).filter(function (i) { return cidades[i].ano <= ano; });
      ordem.sort(function (a, b) { var na = cidades[a].ano > ano - 10, nb = cidades[b].ano > ano - 10; return (nb - na) || cidades[a].ano - cidades[b].ano; });
      var postos = 0;
      ordem.forEach(function (i) {
        if (postos >= (M.w > 500 ? 18 : 10)) return;
        var p = M.pts[i], nome = cidades[i].nome, tw = nome.length * 6.4 + 4;
        var tenta = [[p.x + 6, p.y - 7, 'start'], [p.x - 6 - tw, p.y - 7, 'end']];
        for (var t = 0; t < tenta.length; t++) {
          var b = { x0: tenta[t][0], x1: tenta[t][0] + tw, y0: tenta[t][1], y1: tenta[t][1] + 13 };
          if (b.x0 < 2 || b.x1 > M.w - 2 || b.y0 < 2 || b.y1 > M.h - 2) continue;
          if (caixas.some(function (c) { return !(b.x1 < c.x0 || b.x0 > c.x1 || b.y1 < c.y0 || b.y0 > c.y1); })) continue;
          caixas.push(b); postos++;
          M.gr.appendChild(s('text', { x: (tenta[t][2] === 'start' ? b.x0 : b.x1).toFixed(1), y: (b.y0 + 10).toFixed(1), 'text-anchor': tenta[t][2], class: 'pc-pre-crot pc-c-halo' + (cidades[i].ano > ano - 10 ? ' pc-c-forte' : '') }, nome));
          break;
        }
      });
      M.svg.setAttribute('aria-label', 'Mapa da Europa em ' + ano + ': ' + (acesas.length ? acesas.map(function (c) { return c.nome; }).join(', ') : 'nenhuma cidade desta lista com prensa ainda') + '. O mapa serve para situar, não para medir.');
    }
    function vaiAnoM(a) { ano = Math.max(de, Math.min(ate, Math.round(a))); faixa.value = String(ano); pintaMapa(); }
    function tocaM() {
      if (reduz) return;
      if (ano >= ate) vaiAnoM(de);
      var a0 = ano, t0 = performance.now(), vel = (ate - de) / 9000;
      btTocaM.textContent = 'Pausar';
      rafM = requestAnimationFrame(function passo(t) {
        var a = a0 + (t - t0) * vel;
        vaiAnoM(a);
        if (a < ate && el.isConnected) rafM = requestAnimationFrame(passo); else paraM();
      });
    }
    function paraM() { if (rafM) cancelAnimationFrame(rafM); rafM = 0; if (btTocaM) btTocaM.textContent = 'Tocar'; }

    // ---------- larguras ----------
    var largo = false;
    U.aoMedir(raiz, function (w) {
      largo = w >= 980 && !!colM || w >= 700 && !colM;
      raiz.classList.toggle('pc-largo', largo);
      raiz.classList.toggle('pc-pre-medio', !largo && w >= 640 && !!colM);
    });
    U.aoMedir(comp, function (w) {
      var n = w < 420 ? 12 : Math.max(12, Math.min(16, Math.floor((w - 24) / 26)));
      comp.style.setProperty('--pc-pre-tam', Math.min(28, Math.floor((w - 28) / n)) + 'px');
      if (n !== porLinha) { porLinha = n; compoe(false); }
    });
    if (colM) U.aoMedir(quadroM, function (w) { largM = w - 2; desenhaMapa(); });

    contaResta();
    compoe(false);
    poeVaral(false);
    if (colM) pintaMapa();

    // gêmeo em texto e nota
    if (cidades.length) raiz.appendChild(U.tabela('Ver as cidades e os anos em texto', ['Ano', 'Cidade'], cidades.map(function (c) { return [String(c.ano), c.nome]; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A prensa, o componedor e o varal são desenho do Aprendiz: um esquema, não a reconstrução de uma oficina.'));
    if (colM) return APRENDIZ.dados('mundo').then(function (m) { mundo = m; desenhaMapa(); }, function () { falhou = true; desenhaMapa(); });
  });
})();
