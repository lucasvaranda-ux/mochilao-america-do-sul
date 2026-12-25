// Cena "devorar" (U24, Modernismo e a Semana de 22): uma mesa com dois pratos e uma panela.
// De um lado, o que veio de fora ("de_fora"); do outro, o que estava aqui ("de_dentro"). A pessoa escolhe um de cada lado
// e põe na panela. Se o par existe nos args ("pratos"), a panela devolve o que saiu daquilo (obra, autor, ano, uma frase
// nossa e a fonte), com um link para quem guarda a obra. Se o par não existe, a panela diz "Disto ninguém cozinhou, que
// se saiba. O que você faria?" e abre um campo. NENHUMA OBRA É MOSTRADA: só texto e formas genéricas (a mesa, os pratos
// e a panela são desenho do Aprendiz). A peça não inventa obra, autor, ano nem par: tudo chega pelos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "de_fora":   [ { "id": "verso-livre", "nome": "…", "de_onde": "…", "quando_txt": "…" } ],   (2 a 6)
//     "de_dentro": [ { "id": "mito-makunaima", "nome": "…", "de_onde": "…", "quando_txt": "…" } ], (2 a 6; "quando_txt" opcional)
//     "pratos": [                                  (1 a 8; par com ids que não existem, sem "virou.obra" ou sem "fonte" não entra)
//       { "fora": "verso-livre", "dentro": "mito-makunaima",
//         "virou": { "obra": "…", "autor": "…", "ano": 1928, "texto": "uma frase nossa", "link": "https://…" },  ("link" só https)
//         "fonte": "id de fonte da unidade" } ],
//     "id": "panela"                               (opcional: guarda em "<unidade>.<id>" o que a pessoa escreveu para os pares sem prato)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "de_fora": [ { "id": "a", "nome": "Exemplo: o verso livre", "de_onde": "Paris" }, { "id": "b", "nome": "Exemplo: o cubismo" } ],
//     "de_dentro": [ { "id": "c", "nome": "Exemplo: um mito" }, { "id": "d", "nome": "Exemplo: o barroco de Minas" } ],
//     "pratos": [ { "fora": "a", "dentro": "c", "virou": { "obra": "Exemplo: um romance", "autor": "Exemplo", "ano": 1928, "texto": "Exemplo." }, "fonte": "s9" } ],
//     "id": "panela" }
// Sem dois ingredientes de cada lado e um prato válido, a peça não desenha nada (a casca a esconde).
// Celular: duas listas de fichas e o botão "Pôr na panela". Computador: os dois pratos nas laterais, com arrasto até a
// panela no meio, e o resultado num painel largo embaixo. Movimento reduzido: a panela responde na hora, sem vapor.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('devorar', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, uid = 'pc-dev-' + (++serie), reduz = !!U.reduz;

    // ---------- os dados ----------
    function ingredientes(lst) {
      var out = [], vistos = {};
      (Array.isArray(lst) ? lst : []).slice(0, 6).forEach(function (x) {
        try {
          if (!x || !U.idOk(x.id) || vistos[x.id]) return;
          var nome = limpaT(x.nome, 70);
          if (!nome) return;
          vistos[x.id] = true;
          out.push({ id: x.id, nome: nome, de_onde: limpaT(x.de_onde, 80), quando: limpaT(x.quando_txt, 40) });
        } catch (e) { /* um ingrediente estragado não derruba a mesa */ }
      });
      return out;
    }
    var fora = ingredientes(args.de_fora), dentro = ingredientes(args.de_dentro);
    var porId = { fora: {}, dentro: {} };
    fora.forEach(function (x) { porId.fora[x.id] = x; });
    dentro.forEach(function (x) { porId.dentro[x.id] = x; });
    var pratos = {}, nPratos = 0;
    (Array.isArray(args.pratos) ? args.pratos : []).slice(0, 8).forEach(function (p) {
      try {
        if (!p || !porId.fora[p.fora] || !porId.dentro[p.dentro] || typeof p.fonte !== 'string' || !p.fonte) return;
        var v = p.virou || {}, obra = limpaT(v.obra, 120);
        if (!obra) return;
        var k = p.fora + '|' + p.dentro;
        if (pratos[k]) return;
        var ano = typeof v.ano === 'number' && isFinite(v.ano) ? Math.round(v.ano) : null;
        pratos[k] = { fora: porId.fora[p.fora], dentro: porId.dentro[p.dentro], obra: obra, autor: limpaT(v.autor, 120), ano: ano, texto: limpaT(v.texto, 600), link: U.urlOk(v.link) ? v.link : null, fonte: p.fonte };
        nPratos++;
      } catch (e) { /* idem */ }
    });
    if (fora.length < 2 || dentro.length < 2 || !nPratos) return;

    var G = A.guarda, chave = U.idOk(args.id) && dados && dados.unidade && dados.unidade.id ? dados.unidade.id + '.' + args.id : null;
    var ideias = {};   // "fora|dentro" -> texto da pessoa
    function nomePar(k) { var a = k.split('|'); return porId.fora[a[0]].nome + ' + ' + porId.dentro[a[1]].nome; }
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) txt(salvo).split('\n').forEach(function (l) {
        Object.keys(porId.fora).forEach(function (a) { Object.keys(porId.dentro).forEach(function (b) {
          var pre = nomePar(a + '|' + b) + ': ';
          if (l.indexOf(pre) === 0) ideias[a + '|' + b] = l.slice(pre.length).slice(0, 500);
        }); });
      });
    } catch (e) {}
    function guardaIdeias() {
      if (!chave || !G || !G.resposta) return false;
      try {
        var l = Object.keys(ideias).filter(function (k) { return ideias[k]; }).map(function (k) { return nomePar(k) + ': ' + ideias[k]; });
        G.resposta(chave, l.join('\n'));
        return true;
      } catch (e) { return false; }
    }

    var raiz = h('div', { class: 'pc-c pc-dev' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha um ingrediente de cada prato e ponha na panela. Alguns pares viraram obra; outros ninguém cozinhou.'));
    el.appendChild(raiz);

    // ---------- a mesa: os dois pratos e a panela ----------
    var escolha = { fora: null, dentro: null };
    var fichas = { fora: [], dentro: [] };
    function prato(lado, itens, titulo, dica) {
      var sec = h('section', { class: 'pc-dev-prato pc-dev-' + lado, 'aria-label': titulo });
      sec.appendChild(h('p', { class: 'pc-dev-prato-t' }, h('span', { class: 'pc-dev-marca', 'aria-hidden': 'true' }), titulo));
      sec.appendChild(h('p', { class: 'pc-dev-prato-d' }, dica));
      var ul = h('ul', { class: 'pc-dev-fichas' });
      itens.forEach(function (x) {
        var b = h('button', { type: 'button', class: 'pc-dev-ficha-bt', 'aria-pressed': 'false', 'data-id': x.id },
          h('span', { class: 'pc-dev-ficha-n' }, x.nome),
          (x.de_onde || x.quando) ? h('span', { class: 'pc-dev-ficha-d' }, [x.de_onde, x.quando].filter(Boolean).join(' · ')) : null);
        b.addEventListener('click', function () {
          if (arrastou) { arrastou = false; return; }
          escolhe(lado, escolha[lado] === x.id ? null : x.id);
        });
        ligaArrasto(b, lado, x.id);
        fichas[lado].push(b);
        ul.appendChild(h('li', { class: 'pc-dev-ficha' }, b));
      });
      sec.appendChild(ul);
      return sec;
    }
    var mesa = h('div', { class: 'pc-dev-mesa' });
    var centro = h('div', { class: 'pc-dev-centro' });
    mesa.appendChild(prato('fora', fora, 'O que veio de fora', 'vanguardas, técnicas, ideias'));
    mesa.appendChild(centro);
    mesa.appendChild(prato('dentro', dentro, 'O que estava aqui', 'histórias, formas, sons'));
    raiz.appendChild(mesa);

    // a panela (desenho do Aprendiz): barro, borda, alças, fogo embaixo, vapor por cima
    var svg = s('svg', { viewBox: '0 0 260 210', class: 'pc-dev-svg', 'aria-hidden': 'true' });
    var vapor = s('g', { class: 'pc-dev-vapor' });
    [[98, 0], [130, 380], [162, 760]].forEach(function (v) {
      var p = s('path', { d: 'M' + v[0] + ' 74C' + (v[0] - 10) + ' 62 ' + (v[0] + 10) + ' 52 ' + v[0] + ' 40C' + (v[0] - 10) + ' 30 ' + (v[0] + 8) + ' 22 ' + v[0] + ' 12', class: 'pc-dev-fumo' });
      p.style.setProperty('animation-delay', v[1] + 'ms');
      vapor.appendChild(p);
    });
    svg.appendChild(vapor);
    var caem = s('g', { class: 'pc-dev-caem' });
    var bolaF = s('circle', { cx: 116, cy: 88, r: 11, class: 'pc-dev-bola pc-dev-bola-f' });
    var bolaD = s('rect', { x: 134, y: 78, width: 20, height: 20, rx: 5, class: 'pc-dev-bola pc-dev-bola-d' });
    caem.appendChild(bolaF); caem.appendChild(bolaD);
    svg.appendChild(caem);
    svg.appendChild(s('path', { d: 'M40 98C40 150 74 182 130 182C186 182 220 150 220 98Z', class: 'pc-dev-barro' }));
    svg.appendChild(s('path', { d: 'M52 128C70 150 98 160 130 160C162 160 190 150 208 128', class: 'pc-dev-friso' }));
    svg.appendChild(s('path', { d: 'M40 104C26 104 20 112 26 120C30 124 36 122 42 118M220 104C234 104 240 112 234 120C230 124 224 122 218 118', class: 'pc-dev-alca' }));
    svg.appendChild(s('ellipse', { cx: 130, cy: 98, rx: 92, ry: 16, class: 'pc-dev-boca' }));
    svg.appendChild(s('ellipse', { cx: 130, cy: 100, rx: 80, ry: 10, class: 'pc-dev-caldo' }));
    var fogo = s('g', { class: 'pc-dev-fogo' });
    fogo.appendChild(s('path', { d: 'M80 206L104 190M180 206L156 190M100 208H160', class: 'pc-dev-lenha' }));
    [[112, 0], [130, 200], [148, 400]].forEach(function (f) {
      var p = s('path', { d: 'M' + f[0] + ' 198C' + (f[0] - 8) + ' 192 ' + (f[0] - 4) + ' 184 ' + f[0] + ' 178C' + (f[0] + 4) + ' 184 ' + (f[0] + 8) + ' 192 ' + f[0] + ' 198Z', class: 'pc-dev-chama' });
      p.style.setProperty('animation-delay', f[1] + 'ms');
      fogo.appendChild(p);
    });
    svg.appendChild(fogo);
    var alvo = h('div', { class: 'pc-dev-panela', 'data-estado': 'vazia' }, svg);
    var escolhidos = h('p', { class: 'pc-dev-escolha', 'aria-live': 'polite' });
    var btCozinha = h('button', { type: 'button', class: 'pc-c-bt pc-dev-cozinha', disabled: true, onclick: function () { cozinha(); } }, 'Pôr na panela');
    var btLimpa = h('button', { type: 'button', class: 'pc-c-bt pc-dev-limpa', onclick: function () { escolhe('fora', null); escolhe('dentro', null); mostraVazio(); } }, 'Esvaziar');
    centro.appendChild(alvo);
    centro.appendChild(escolhidos);
    centro.appendChild(h('div', { class: 'pc-c-ctl pc-dev-ctl' }, btCozinha, btLimpa));
    centro.appendChild(h('p', { class: 'pc-c-nota pc-dev-dica' }, 'No computador, também dá para arrastar uma ficha até a panela.'));

    // ---------- o resultado ----------
    var res = h('div', { class: 'pc-dev-res', 'aria-live': 'polite' });
    raiz.appendChild(res);
    var achados = {};
    var listaAch = h('div', { class: 'pc-dev-achados' });
    raiz.appendChild(listaAch);

    function escolhe(lado, id) {
      escolha[lado] = id;
      fichas[lado].forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === id ? 'true' : 'false'); });
      var f = escolha.fora ? porId.fora[escolha.fora].nome : null, d = escolha.dentro ? porId.dentro[escolha.dentro].nome : null;
      U.limpa(escolhidos);
      if (!f && !d) escolhidos.appendChild(document.createTextNode('A panela está vazia.'));
      else {
        escolhidos.appendChild(h('span', { class: 'pc-dev-esc-f' }, f || 'falta o de fora'));
        escolhidos.appendChild(document.createTextNode(' + '));
        escolhidos.appendChild(h('span', { class: 'pc-dev-esc-d' }, d || 'falta o daqui'));
      }
      btCozinha.disabled = !(f && d);
      alvo.setAttribute('data-estado', f && d ? 'pronta' : f || d ? 'meia' : 'vazia');
    }
    function mostraVazio() { U.limpa(res); res.classList.remove('pc-dev-res-on'); }

    var tempo = 0;
    function cozinha() {
      if (!escolha.fora || !escolha.dentro) return;
      var k = escolha.fora + '|' + escolha.dentro;
      clearTimeout(tempo);
      U.limpa(res); res.classList.remove('pc-dev-res-on');
      if (reduz) { mostra(k); return; }
      alvo.setAttribute('data-estado', 'cozinhando');
      [bolaF, bolaD].forEach(function (b) { b.classList.remove('pc-dev-cai'); void b.getBoundingClientRect(); b.classList.add('pc-dev-cai'); });
      res.appendChild(h('p', { class: 'pc-dev-espera' }, 'Cozinhando…'));
      tempo = setTimeout(function () { if (el.isConnected) mostra(k); }, 1300);
    }
    function mostra(k) {
      U.limpa(res);
      res.classList.add('pc-dev-res-on');
      alvo.setAttribute('data-estado', pratos[k] ? 'deu' : 'nada');
      var cx = h('div', { class: 'pc-dev-res-cx' + (reduz ? '' : ' pc-c-sobe') });
      var par = h('p', { class: 'pc-dev-res-par' }, h('span', { class: 'pc-dev-esc-f' }, porId.fora[escolha.fora].nome), ' + ', h('span', { class: 'pc-dev-esc-d' }, porId.dentro[escolha.dentro].nome));
      cx.appendChild(par);
      var p = pratos[k];
      if (p) {
        cx.appendChild(h('p', { class: 'pc-c-k' }, 'Saiu daí'));
        cx.appendChild(h('p', { class: 'pc-dev-obra' }, p.obra));
        var linha = [p.autor, p.ano != null ? String(p.ano) : ''].filter(Boolean).join(' · ');
        if (linha) cx.appendChild(h('p', { class: 'pc-dev-autor' }, linha));
        if (p.texto) cx.appendChild(h('p', { class: 'pc-dev-texto' }, p.texto));
        var pe = h('div', { class: 'pc-dev-pe' });
        if (p.link) pe.appendChild(h('p', { class: 'pc-dev-link' }, U.link('Ver a obra onde ela está guardada', p.link)));
        var f = fonteDe(dados, p.fonte);
        if (f) pe.appendChild(U.fonte(f.titulo || 'fonte', f.url));
        cx.appendChild(pe);
        cx.appendChild(h('p', { class: 'pc-c-nota' }, 'A obra não aparece aqui: só o nome e o caminho até quem a guarda.'));
        if (!achados[k]) { achados[k] = true; desenhaAchados(); }
        U.anuncia('Saiu daí: ' + p.obra);
      } else {
        cx.appendChild(h('p', { class: 'pc-dev-nada' }, 'Disto ninguém cozinhou, que se saiba. O que você faria?'));
        var area = h('textarea', { class: 'pc-dev-area', rows: '3', maxlength: '500', 'aria-label': 'O que você faria com ' + nomePar(k) });
        area.value = ideias[k] || '';
        var estado = h('span', { class: 'pc-dev-estado', 'aria-live': 'polite' });
        var bt = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () {
          ideias[k] = limpaT(area.value, 500);
          estado.textContent = guardaIdeias() ? 'Guardado neste aparelho.' : 'Anotado só nesta visita.';
        } }, 'Guardar a ideia');
        cx.appendChild(area);
        cx.appendChild(h('div', { class: 'pc-c-ctl' }, bt, estado));
        U.anuncia('Disto ninguém cozinhou, que se saiba.');
      }
      res.appendChild(cx);
    }
    function desenhaAchados() {
      U.limpa(listaAch);
      var ks = Object.keys(achados);
      listaAch.appendChild(h('p', { class: 'pc-c-k' }, 'Pratos achados: ' + ks.length + ' de ' + nPratos));
      var ul = h('ul', { class: 'pc-dev-ach-l' });
      ks.forEach(function (k) {
        var p = pratos[k];
        ul.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-dev-ach-bt', onclick: function () {
          escolhe('fora', p.fora.id); escolhe('dentro', p.dentro.id); mostra(k);
        } }, p.fora.nome + ' + ' + p.dentro.nome, h('span', { class: 'pc-dev-ach-o' }, ' → ' + p.obra + (p.ano != null ? ' (' + p.ano + ')' : '')))));
      });
      listaAch.appendChild(ul);
    }

    // ---------- arrastar (mouse e caneta; no dedo, tocar já escolhe e a página continua rolando) ----------
    var arrastou = false;
    function ligaArrasto(b, lado, id) {
      var ini = null, fantasma = null;
      b.addEventListener('pointerdown', function (ev) {
        if (ev.pointerType === 'touch' || ev.button !== 0) return;
        ini = { x: ev.clientX, y: ev.clientY, p: ev.pointerId };
        // prende o ponteiro já no começo: um gesto rápido sai da ficha antes do primeiro movimento
        try { b.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      b.addEventListener('pointermove', function (ev) {
        if (!ini || ev.pointerId !== ini.p) return;
        if (!fantasma && Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y) > 6) {
          fantasma = h('div', { class: 'pc-dev-fantasma', 'aria-hidden': 'true' }, b.querySelector('.pc-dev-ficha-n').textContent);
          // dentro do visor (um dialog, por cima de tudo), o fantasma vai com ele; senão ficaria atrás
          (b.closest('dialog') || document.body).appendChild(fantasma);
          raiz.classList.add('pc-dev-arrastando');
        }
        if (fantasma) {
          fantasma.style.setProperty('left', ev.clientX + 'px'); fantasma.style.setProperty('top', ev.clientY + 'px');
          alvo.classList.toggle('pc-dev-sobre', dentroDe(alvo, ev));
        }
      });
      function fim(ev) {
        if (!ini || ev.pointerId !== ini.p) return;
        if (fantasma) {
          arrastou = true;
          var caiu = dentroDe(alvo, ev);
          fantasma.remove(); fantasma = null;
          raiz.classList.remove('pc-dev-arrastando'); alvo.classList.remove('pc-dev-sobre');
          if (caiu) { escolhe(lado, id); if (escolha.fora && escolha.dentro) cozinha(); }
          setTimeout(function () { arrastou = false; }, 0);
        }
        ini = null;
      }
      b.addEventListener('pointerup', fim);
      b.addEventListener('pointercancel', fim);
    }
    function dentroDe(caixa, ev) { var r = caixa.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; }

    escolhe('fora', null); escolhe('dentro', null);
    raiz.appendChild(U.tabela('Ver todos os pratos em texto', ['De fora', 'Daqui', 'O que saiu'], Object.keys(pratos).map(function (k) {
      var p = pratos[k]; return [p.fora.nome, p.dentro.nome, p.obra + (p.autor ? ', ' + p.autor : '') + (p.ano != null ? ' (' + p.ano + ')' : '')];
    })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A mesa, os pratos e a panela são desenho do Aprendiz. As fichas trazem só nomes: nenhuma obra é reproduzida.'));
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); });
  });
})();
