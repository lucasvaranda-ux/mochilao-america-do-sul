// Cena "potencia" (U10, A vida que vale a pena): duas brincadeiras sobre o dia de ontem.
// 1. O medidor: a pessoa arrasta acontecimentos do dia para um lado ou para o outro e vê a potência subir e descer
//    (a leitura de Espinosa que a unidade apresenta). O medidor não tem número: só sobe e desce.
// 2. O anel: o dia de ontem em quadros, girando em círculo, com a pergunta do eterno retorno no meio.
// A peça NÃO inventa frase de autor: rótulos e pergunta chegam pelos args; sem eles, ficam palavras neutras.
//
// args (todos opcionais):
//   {
//     "titulo": "texto curto",
//     "acontecimentos": ["um amigo ligou", "perdi o ônibus"],   (exemplos do dia para arrastar; até 10)
//     "quadros": 12,                                           (quantos quadros no anel; de 4 a 16; padrão 12)
//     "rotulos": { "mais": "alegria", "menos": "tristeza" },   (os nomes dos dois lados, como a pesquisa quer)
//     "pergunta": "a pergunta no meio do anel (com a fonte na unidade)",
//     "id": "potencia-1"                                       (guarda o que a pessoa fez em "<unidade>.<id>", como texto)
//   }
// Exemplo:
//   { "acontecimentos": ["Um amigo ligou", "Perdi o ônibus"], "quadros": 12, "rotulos": { "mais": "Alegria", "menos": "Tristeza" }, "id": "potencia" }
// Teclado: cada acontecimento tem os botões de subir e descer; o anel gira com o botão "Girar" (ou um quadro por vez).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 80); }

  APRENDIZ.peca('potencia', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, uid = ++serie;
    var reduz = !!U.reduz;
    var nQ = Math.round(+args.quadros); if (!(nQ >= 4 && nQ <= 16)) nQ = 12;
    var rot = args.rotulos && typeof args.rotulos === 'object' ? args.rotulos : {};
    var MAIS = limpaT(rot.mais, 30) || 'Aumenta', MENOS = limpaT(rot.menos, 30) || 'Diminui';
    var G = window.APRENDIZ.guarda, u = dados && dados.unidade;
    var chave = U.idOk(args.id) && u && U.idOk(u.id) ? u.id + '.' + args.id : null;

    // ---------- estado: acontecimentos (lado) e quadros ----------
    var evs = (Array.isArray(args.acontecimentos) ? args.acontecimentos : []).map(function (t) { return limpaT(t); }).filter(Boolean).slice(0, 10)
      .map(function (t) { return { t: t, lado: 0, meu: false }; });
    var quadros = []; for (var q = 0; q < nQ; q++) quadros.push('');
    // o que a pessoa guardou (texto legível: "+ algo", "- algo", "= algo", "3. algo")
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) {
        var vistos = {};
        salvo.split('\n').forEach(function (l) {
          var m = /^([+\-=])\s(.+)$/.exec(l), n = /^(\d{1,2})\.\s(.*)$/.exec(l);
          if (m) {
            var t = limpaT(m[2]), lado = m[1] === '+' ? 1 : m[1] === '-' ? -1 : 0;
            if (!t || vistos[t]) return; vistos[t] = 1;
            var ja = evs.filter(function (e) { return e.t === t; })[0];
            if (ja) ja.lado = lado; else if (evs.length < 20) evs.push({ t: t, lado: lado, meu: true });
          } else if (n && +n[1] >= 1 && +n[1] <= nQ) quadros[+n[1] - 1] = limpaT(n[2], 40);
        });
      }
    } catch (e) {}
    function grava() {
      if (!chave || !G || !G.resposta) return;
      try {
        var linhas = evs.map(function (e) { return (e.lado > 0 ? '+ ' : e.lado < 0 ? '- ' : '= ') + e.t; });
        quadros.forEach(function (t, i) { if (t) linhas.push((i + 1) + '. ' + t); });
        G.resposta(chave, linhas.join('\n'));
      } catch (e) {}
    }

    var raiz = h('div', { class: 'pc-c pc-pot' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    var duas = h('div', { class: 'pc-pot-duas' });
    raiz.appendChild(duas);
    el.appendChild(raiz);

    // =============== 1. o medidor ===============
    var med = h('section', { class: 'pc-pot-med', 'aria-label': 'O medidor' });
    duas.appendChild(med);
    med.appendChild(h('p', { class: 'pc-c-k' }, 'O medidor'));
    med.appendChild(h('p', { class: 'pc-c-instr' }, 'Arraste cada acontecimento de ontem para um lado. Ou use as setas de cada um.'));
    var mesa = h('div', { class: 'pc-pot-mesa' });
    med.appendChild(mesa);
    var colMenos = h('div', { class: 'pc-pot-col', 'data-lado': '-1' }, h('p', { class: 'pc-pot-col-t' }, '▼ ' + MENOS));
    var colMeio = h('div', { class: 'pc-pot-col pc-pot-meio', 'data-lado': '0' }, h('p', { class: 'pc-pot-col-t' }, 'Ainda sem lado'));
    var colMais = h('div', { class: 'pc-pot-col', 'data-lado': '1' }, h('p', { class: 'pc-pot-col-t' }, '▲ ' + MAIS));
    var listas = { '-1': h('ul', { class: 'pc-pot-lista' }), '0': h('ul', { class: 'pc-pot-lista' }), '1': h('ul', { class: 'pc-pot-lista' }) };
    colMenos.appendChild(listas['-1']); colMeio.appendChild(listas['0']); colMais.appendChild(listas['1']);
    // o tubo do medidor
    var tuboSvg = s('svg', { viewBox: '0 0 80 260', class: 'pc-pot-tubo', role: 'img', 'aria-label': '' });
    tuboSvg.appendChild(s('rect', { x: 26, y: 10, width: 28, height: 220, rx: 14, class: 'pc-pot-vidro' }));
    var nivel = s('rect', { x: 30, y: 120, width: 20, height: 106, rx: 10, class: 'pc-pot-nivel' });
    tuboSvg.appendChild(nivel);
    tuboSvg.appendChild(s('circle', { cx: 40, cy: 236, r: 20, class: 'pc-pot-bulbo' }));
    for (var r = 0; r < 9; r++) tuboSvg.appendChild(s('line', { x1: 56, x2: r % 4 === 0 ? 66 : 62, y1: 30 + r * 22.5, y2: 30 + r * 22.5, class: 'pc-pot-marca' }));
    tuboSvg.appendChild(s('text', { x: 40, y: 7, 'text-anchor': 'middle', class: 'pc-pot-tubo-t' }, '▲'));
    var tubo = h('div', { class: 'pc-pot-medidor' }, tuboSvg, h('p', { class: 'pc-pot-estado', 'aria-live': 'polite' }));
    mesa.appendChild(colMenos); mesa.appendChild(tubo); mesa.appendChild(colMais);
    med.appendChild(colMeio);
    // acrescentar um acontecimento
    var novo = h('input', { type: 'text', class: 'pc-pot-campo', maxlength: 80, placeholder: 'Outro acontecimento de ontem', 'aria-label': 'Outro acontecimento de ontem' });
    var poe = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { acrescenta(); } }, 'Pôr no dia');
    novo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); acrescenta(); } });
    med.appendChild(h('div', { class: 'pc-pot-novo' }, novo, poe));

    function acrescenta() {
      var t = limpaT(novo.value);
      if (!t || evs.length >= 20 || evs.some(function (e) { return e.t === t; })) { novo.value = ''; return; }
      evs.push({ t: t, lado: 0, meu: true });
      novo.value = '';
      desenhaEventos(); grava();
    }
    function muda(e, lado) {
      e.lado = Math.max(-1, Math.min(1, lado));
      desenhaEventos(); grava();
      U.anuncia(e.t + ': ' + (e.lado > 0 ? MAIS : e.lado < 0 ? MENOS : 'sem lado') + '.');
    }
    function desenhaEventos() {
      ['-1', '0', '1'].forEach(function (k) { U.limpa(listas[k]); });
      evs.forEach(function (e, i) {
        var li = h('li', { class: 'pc-pot-ev', 'data-i': i },
          h('span', { class: 'pc-pot-ev-t' }, e.t),
          h('span', { class: 'pc-pot-ev-bt' },
            h('button', { type: 'button', class: 'pc-pot-mini', 'aria-label': e.t + ': para ' + MENOS, disabled: e.lado < 0 ? true : null, onclick: function () { muda(e, e.lado - 1); } }, '▼'),
            h('button', { type: 'button', class: 'pc-pot-mini', 'aria-label': e.t + ': para ' + MAIS, disabled: e.lado > 0 ? true : null, onclick: function () { muda(e, e.lado + 1); } }, '▲'),
            e.meu ? h('button', { type: 'button', class: 'pc-pot-mini', 'aria-label': 'Tirar ' + e.t, onclick: function () { evs.splice(evs.indexOf(e), 1); desenhaEventos(); grava(); } }, '×') : null));
        arrasta(li, e);
        listas[String(e.lado)].appendChild(li);
      });
      ['-1', '0', '1'].forEach(function (k) { if (!listas[k].firstChild) listas[k].appendChild(h('li', { class: 'pc-pot-vazio' }, k === '0' ? 'Tudo tem lado.' : 'Solte aqui')); });
      mede();
      preencheQuadros();
    }
    function mede() {
      var mais = evs.filter(function (e) { return e.lado > 0; }).length, menos = evs.filter(function (e) { return e.lado < 0; }).length;
      var saldo = mais - menos, frac = Math.max(0.06, Math.min(0.96, 0.5 + saldo * 0.09));
      var y = 10 + 220 * (1 - frac), alt = 230 - y - 4;
      nivel.setAttribute('y', y.toFixed(1)); nivel.setAttribute('height', Math.max(8, alt).toFixed(1));
      var est = saldo > 0 ? 'Subiu.' : saldo < 0 ? 'Desceu.' : (mais + menos ? 'Ficou onde estava.' : 'Ainda parado.');
      tubo.querySelector('.pc-pot-estado').textContent = est;
      tuboSvg.setAttribute('aria-label', 'Medidor: ' + est + ' ' + mais + ' para o lado ' + MAIS + ', ' + menos + ' para o lado ' + MENOS + '.');
      raiz.setAttribute('data-saldo', saldo > 0 ? 'mais' : saldo < 0 ? 'menos' : 'zero');
    }

    // arrastar com o dedo ou o mouse (sem a API de arrastar do navegador, que não funciona no toque)
    function arrasta(li, e) {
      var inicio = null, fantasma = null;
      li.addEventListener('pointerdown', function (ev) {
        if (ev.target.closest('button') || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
        inicio = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
      });
      li.addEventListener('pointermove', function (ev) {
        if (!inicio || ev.pointerId !== inicio.id) return;
        if (!fantasma && Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) < 8) return;
        if (!fantasma) {
          try { li.setPointerCapture(ev.pointerId); } catch (x) {}
          fantasma = h('div', { class: 'pc-pot-fantasma', 'aria-hidden': 'true' }, e.t);
          // dentro do visor (um dialog, por cima de tudo), o fantasma vai com ele; senão ficaria atrás
          (li.closest('dialog') || document.body).appendChild(fantasma);
          li.classList.add('pc-pot-pego');
        }
        fantasma.style.setProperty('transform', 'translate(' + (ev.clientX + 8) + 'px,' + (ev.clientY + 8) + 'px)');
        var col = colDe(ev.clientX, ev.clientY);
        [colMenos, colMeio, colMais].forEach(function (c) { c.classList.toggle('pc-pot-alvo', c === col); });
      });
      function solta(ev) {
        if (!inicio) return;
        var col = fantasma ? colDe(ev.clientX, ev.clientY) : null;
        if (fantasma) fantasma.remove();
        fantasma = null; inicio = null;
        li.classList.remove('pc-pot-pego');
        [colMenos, colMeio, colMais].forEach(function (c) { c.classList.remove('pc-pot-alvo'); });
        if (col) muda(e, +col.getAttribute('data-lado'));
      }
      li.addEventListener('pointerup', solta);
      li.addEventListener('pointercancel', function () { if (fantasma) fantasma.remove(); fantasma = null; inicio = null; li.classList.remove('pc-pot-pego'); });
    }
    function colDe(x, y) {
      var alvo = document.elementFromPoint(x, y);
      return alvo && alvo.closest ? alvo.closest('.pc-pot-col') : null;
    }

    // =============== 2. o anel ===============
    var anel = h('section', { class: 'pc-pot-anel', 'aria-label': 'O anel' });
    duas.appendChild(anel);
    anel.appendChild(h('p', { class: 'pc-c-k' }, 'O anel'));
    anel.appendChild(h('p', { class: 'pc-c-instr' }, 'O seu dia de ontem em ' + nQ + ' quadros. Escreva uma palavra em cada e ponha o anel para girar.'));
    var R = 132, C = 170;
    var anelSvg = s('svg', { viewBox: '0 0 340 340', class: 'pc-pot-anel-svg', role: 'img', 'aria-label': '' });
    anelSvg.appendChild(s('circle', { cx: C, cy: C, r: R, class: 'pc-pot-trilho' }));
    var roda = s('g', { class: 'pc-pot-roda' });
    var quadroEls = [];
    for (var k = 0; k < nQ; k++) {
      var a = -Math.PI / 2 + k * 2 * Math.PI / nQ, x = C + R * Math.cos(a), y = C + R * Math.sin(a);
      var g = s('g', { transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')', class: 'pc-pot-q' });
      var lado = Math.min(54, 2 * Math.PI * R / nQ - 8);
      g.appendChild(s('rect', { x: -lado / 2, y: -lado * 0.42, width: lado, height: lado * 0.84, rx: 6, class: 'pc-pot-q-r' }));
      g.appendChild(s('text', { x: 0, y: -lado * 0.42 - 4, 'text-anchor': 'middle', class: 'pc-pot-q-n' }, String(k + 1)));
      var tq = s('text', { x: 0, y: 4, 'text-anchor': 'middle', class: 'pc-pot-q-t' }, '');
      g.appendChild(tq);
      roda.appendChild(g);
      quadroEls.push({ g: g, t: tq, lado: lado });
    }
    anelSvg.appendChild(roda);
    var perg = limpaT(args.pergunta, 160);
    var fo = s('foreignObject', { x: C - 82, y: C - 70, width: 164, height: 140 });
    var pergEl = h('div', { class: 'pc-pot-perg' }, perg || 'E se este dia voltasse?');
    fo.appendChild(pergEl);
    anelSvg.appendChild(fo);
    anel.appendChild(h('div', { class: 'pc-pot-anel-cx' }, anelSvg));
    var girar = h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': 'false', onclick: function () { alterna(); } }, reduz ? 'Girar um quadro' : 'Girar');
    var limpar = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { quadros = quadros.map(function () { return ''; }); desenhaCampos(); preencheQuadros(); grava(); } }, 'Limpar os quadros');
    var usar = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () {
      // os quadros vazios recebem os acontecimentos do medidor, na ordem
      var k = 0;
      quadros = quadros.map(function (t) { if (t) return t; while (k < evs.length && quadros.indexOf(evs[k].t) >= 0) k++; return k < evs.length ? evs[k++].t.slice(0, 40) : ''; });
      desenhaCampos(); preencheQuadros(); grava();
    } }, 'Usar os acontecimentos');
    anel.appendChild(h('div', { class: 'pc-c-ctl' }, girar, usar, limpar));
    var campos = h('ol', { class: 'pc-pot-campos' });
    anel.appendChild(h('details', { class: 'pc-pot-det', open: true }, h('summary', null, 'Escrever nos quadros'), campos));

    function desenhaCampos() {
      U.limpa(campos);
      quadros.forEach(function (t, i) {
        var inp = h('input', { type: 'text', maxlength: 40, value: t, 'aria-label': 'Quadro ' + (i + 1), placeholder: sugestao(i) });
        inp.addEventListener('input', function () { quadros[i] = limpaT(inp.value, 40); preencheQuadros(); });
        inp.addEventListener('change', grava);
        campos.appendChild(h('li', null, inp));
      });
    }
    function sugestao(i) { var e = evs[i]; return e ? e.t : ''; }
    function curto(t, lado) {
      var max = Math.max(4, Math.floor(lado / 6.2));
      return t.length > max ? t.slice(0, max - 1) + '…' : t;
    }
    function preencheQuadros() {
      var usados = 0;
      quadroEls.forEach(function (q, i) {
        var t = quadros[i];
        q.t.textContent = t ? curto(t, q.lado) : '';
        q.g.setAttribute('data-cheio', t ? '1' : '0');
        if (t) usados++;
      });
      anelSvg.setAttribute('aria-label', 'Um anel de ' + nQ + ' quadros' + (usados ? ', com: ' + quadros.filter(Boolean).join(', ') : ', ainda vazios') + '. No meio: ' + (perg || 'E se este dia voltasse?'));
    }

    // girar: devagar e para sempre (o eterno retorno); com movimento reduzido, um quadro por toque
    var ang = 0, raf = 0, girando = false, t0 = 0, a0 = 0, visivel = true;
    function poeAng() {
      roda.setAttribute('transform', 'rotate(' + ang.toFixed(2) + ' ' + C + ' ' + C + ')');
      quadroEls.forEach(function (q) { var tr = q.g.getAttribute('transform').split(' rotate')[0]; q.g.setAttribute('transform', tr + ' rotate(' + (-ang).toFixed(2) + ')'); });
    }
    function laco(t) {
      raf = 0;
      if (!girando || !el.isConnected) return;
      ang = a0 + (t - t0) * 0.012;
      poeAng();
      if (visivel) raf = requestAnimationFrame(laco);
    }
    function alterna() {
      if (reduz) { ang += 360 / nQ; poeAng(); return; }
      girando = !girando;
      girar.setAttribute('aria-pressed', girando ? 'true' : 'false');
      girar.textContent = girando ? 'Parar' : 'Girar';
      if (girando) { t0 = performance.now(); a0 = ang; if (!raf) raf = requestAnimationFrame(laco); }
    }
    if (!reduz) U.aoVer(raiz, function (d) { visivel = !!d; if (visivel && girando && !raf) { t0 = performance.now(); a0 = ang; raf = requestAnimationFrame(laco); } }, { uma: false, margem: '40px 0px 40px 0px' });

    desenhaEventos();
    desenhaCampos();
    preencheQuadros();
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); raiz.classList.toggle('pc-pot-estreito', w < 520); });
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, chave ? 'O que você escreve aqui fica guardado só neste aparelho.' : 'Nada daqui é guardado: é só para pensar.'));
  });
})();
