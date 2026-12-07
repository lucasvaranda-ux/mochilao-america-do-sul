// Cena "roda" (U27, A filosofia brasileira de hoje): uma roda de conversa vista de cima. Cada voz é um lugar na roda, com
// o nome e de onde fala. No centro, a pessoa escolhe uma pergunta; acendem as vozes que têm fala publicada sobre ela.
// Tocar numa voz mostra a paráfrase, a obra e a página, e puxa para fora da roda os fios "de onde vem" (raízes), que são
// nós do atlas: tocar num deles leva ao Atlas com o nó em foco. Há um lugar vazio na roda: "a sua fala" (campo, guardado).
// Regras (há gente viva na roda): nenhuma foto e nenhum retrato desenhado, só nomes; a fala começa sempre pela obra (é
// leitura nossa de um livro, não a pessoa respondendo ao Aprendiz); nenhuma seta de uma voz para outra (ninguém aqui
// debateu com ninguém); "de_onde" é o que a própria pessoa diz de si na obra. A roda é desenho do Aprendiz.
// A peça NÃO inventa fala, obra nem página: tudo chega pelos args, com fonte.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "perguntas": [ { "id": "junto", "texto": "Como viver junto?" } ],   (2 a 6; sem elas, as do atlas que tiverem fala)
//     "vozes": [                                   (3 a 10)
//       { "id": "bispo", "nome": "Nêgo Bispo", "no": "nego-bispo", "de_onde": "…",
//         "raizes": [ { "rotulo": "quilombo", "no": "palmares" } ],        (opcional; sem nó no atlas, vira só rótulo)
//         "falas": [ { "pergunta": "junto", "texto": "paráfrase nossa", "obra": "…", "onde": "p. 12",
//                      "fonte": "id de fonte da unidade" } ] } ],          (fala sem obra, sem texto ou sem fonte não entra)
//     "id": "roda"                                 (opcional: guarda "a sua fala" em "<unidade>.<id>", uma linha por pergunta)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "perguntas": [ { "id": "junto", "texto": "Como viver junto?" }, { "id": "eu", "texto": "Quem sou eu?" } ],
//     "vozes": [ { "id": "a", "nome": "Exemplo: voz A", "de_onde": "Exemplo.", "raizes": [ { "rotulo": "quilombo", "no": "palmares" } ],
//                  "falas": [ { "pergunta": "junto", "texto": "Exemplo: a paráfrase.", "obra": "Exemplo: um livro", "onde": "cap. 1", "fonte": "s12" } ] },
//                { "id": "b", "nome": "Exemplo: voz B", "falas": [ … ] }, { "id": "c", "nome": "Exemplo: voz C", "falas": [ … ] } ],
//     "id": "roda" }
// Com menos de três vozes ou sem pergunta com fala, a peça não desenha nada (a casca a esconde).
// Celular: as perguntas em botões, as vozes em lista, as raízes como selos que quebram linha. Computador: a roda à
// esquerda, o painel da voz à direita, os fios saindo para as bordas. Movimento reduzido: nada anima.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var W = 760, H = 600, CX = 380, CY = 300, R = 150, RC = 92;

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 600); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  // quebra um texto em linhas de até n letras, sem partir palavra
  function linhas(t, n, max) {
    var out = [], l = '';
    t.split(' ').forEach(function (p) {
      if (!l) l = p; else if ((l + ' ' + p).length <= n) l += ' ' + p; else { out.push(l); l = p; }
    });
    if (l) out.push(l);
    if (out.length > max) { out = out.slice(0, max); out[max - 1] = out[max - 1].replace(/\s*\S*$/, '') + '…'; }
    return out;
  }

  APRENDIZ.peca('roda', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, reduz = !!U.reduz;

    // ---------- os dados ----------
    var porNo = {};
    try { ((dados && dados.atlas && dados.atlas.nos) || []).forEach(function (n) { if (n && n.id) porNo[n.id] = n; }); } catch (e) {}
    var vozes = [], vistos = {};
    (Array.isArray(args.vozes) ? args.vozes : []).slice(0, 10).forEach(function (v) {
      try {
        if (!v || typeof v !== 'object') return;
        var nome = limpaT(v.nome, 60); if (!nome) return;
        var id = U.idOk(v.id) ? v.id : 'voz-' + vozes.length;
        if (vistos[id]) return; vistos[id] = true;
        var falas = {};
        (Array.isArray(v.falas) ? v.falas : []).forEach(function (f) {
          try {
            if (!f || !U.idOk(f.pergunta) || falas[f.pergunta] || typeof f.fonte !== 'string' || !f.fonte) return;
            var texto = limpaT(f.texto, 700), obra = limpaT(f.obra, 140);
            if (!texto || !obra) return;
            falas[f.pergunta] = { texto: texto, obra: obra, onde: limpaT(f.onde, 60), fonte: f.fonte };
          } catch (e) { /* uma fala estragada não cala a voz */ }
        });
        var raizes = (Array.isArray(v.raizes) ? v.raizes : []).filter(function (r) { return r && limpaT(r.rotulo); }).slice(0, 4)
          .map(function (r) { return { rotulo: limpaT(r.rotulo, 40), no: U.idOk(r.no) && porNo[r.no] ? r.no : null }; });
        vozes.push({ i: vozes.length, id: id, nome: nome, de_onde: limpaT(v.de_onde, 300), no: U.idOk(v.no) && porNo[v.no] ? v.no : null, falas: falas, raizes: raizes });
      } catch (e) {}
    });
    var perguntas = [];
    var fonteP = Array.isArray(args.perguntas) && args.perguntas.length ? args.perguntas : ((dados && dados.atlas && dados.atlas.perguntas) || []);
    fonteP.forEach(function (p) {
      try {
        if (!p || !U.idOk(p.id) || !limpaT(p.texto) || perguntas.some(function (q) { return q.id === p.id; })) return;
        if (!vozes.some(function (v) { return v.falas[p.id]; })) return;
        perguntas.push({ id: p.id, texto: limpaT(p.texto, 90) });
      } catch (e) {}
    });
    perguntas = perguntas.slice(0, 6);
    if (vozes.length < 3 || !perguntas.length) return;

    var G = A.guarda, chave = U.idOk(args.id) && dados && dados.unidade && dados.unidade.id ? dados.unidade.id + '.' + args.id : null;
    var minhas = {};
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) txt(salvo).split('\n').forEach(function (l) { perguntas.forEach(function (p) { if (l.indexOf(p.texto + ': ') === 0) minhas[p.id] = l.slice(p.texto.length + 2).slice(0, 600); }); });
    } catch (e) {}
    function guardaMinhas() {
      if (!chave || !G || !G.resposta) return false;
      try { G.resposta(chave, perguntas.filter(function (p) { return minhas[p.id]; }).map(function (p) { return p.texto + ': ' + minhas[p.id]; }).join('\n')); return true; } catch (e) { return false; }
    }

    var raiz = h('div', { class: 'pc-c pc-roda' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha uma pergunta. Acendem as vozes que escreveram sobre ela. Toque numa voz para ler o que a obra diz e de onde aquilo vem.'));
    el.appendChild(raiz);

    var perg = perguntas[0].id, sel = -2;   // sel: índice da voz; -1 = a sua fala; -2 = nada
    var btsP = U.botoes(perguntas.map(function (p) { return { id: p.id, rotulo: p.texto }; }), perg, function (v) { perg = v; mudaPergunta(); }, 'A pergunta no centro da roda');
    btsP.classList.add('pc-roda-perg');
    raiz.appendChild(btsP);

    var grade = h('div', { class: 'pc-roda-g' });
    var quadro = h('div', { class: 'pc-roda-q' });
    var lado = h('div', { class: 'pc-roda-lado' });
    grade.appendChild(quadro); grade.appendChild(lado);
    raiz.appendChild(grade);

    // ---------- a roda (computador) ----------
    var N = vozes.length + 1;
    function angulo(i) { return (-90 + i * 360 / N) * Math.PI / 180; }
    function pt(i, r) { var a = angulo(i); return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; }
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pc-roda-svg', role: 'group', 'aria-label': 'A roda: ' + vozes.length + ' vozes em volta de uma pergunta, e um lugar vazio para a sua fala. Os lugares são botões.' });
    svg.appendChild(s('circle', { cx: CX, cy: CY, r: R + 46, class: 'pc-roda-chao' }));
    svg.appendChild(s('circle', { cx: CX, cy: CY, r: R, class: 'pc-roda-aro' }));
    var fiosG = s('g', { class: 'pc-roda-fios' });
    svg.appendChild(fiosG);
    var onda = s('circle', { cx: CX, cy: CY, r: R, class: 'pc-roda-onda' });
    svg.appendChild(onda);
    svg.appendChild(s('circle', { cx: CX, cy: CY, r: RC, class: 'pc-roda-centro' }));
    var pergT = s('text', { x: CX, y: CY, 'text-anchor': 'middle', class: 'pc-roda-pt' });
    svg.appendChild(pergT);
    var assentos = [];
    function assento(i, voz) {
      var p = pt(i, R), a = angulo(i), c = Math.cos(a);
      var g = s('g', { class: 'pc-roda-assento' + (voz ? '' : ' pc-roda-vazio'), 'data-i': String(voz ? voz.i : -1), tabindex: '0', role: 'button',
        'aria-label': voz ? voz.nome : 'A sua fala: um lugar vazio na roda' });
      g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 30, class: 'pc-roda-toque' }));
      g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 22, class: 'pc-roda-lugar' }));
      if (voz) g.appendChild(s('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 7, class: 'pc-roda-luz' }));
      else g.appendChild(s('path', { d: 'M' + (p[0] - 7).toFixed(1) + ' ' + p[1].toFixed(1) + 'h14M' + p[0].toFixed(1) + ' ' + (p[1] - 7).toFixed(1) + 'v14', class: 'pc-roda-mais' }));
      // o nome do lado de fora, em até duas linhas
      var nome = voz ? voz.nome : 'A sua fala', ls = linhas(nome, 18, 2);
      var q = pt(i, R + 36), anc = c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle';
      var dy = Math.sin(a) > 0.5 ? 6 : Math.sin(a) < -0.5 ? -((ls.length - 1) * 15) - 2 : -((ls.length - 1) * 7.5) + 4;
      var t = s('text', { x: q[0].toFixed(1), y: (q[1] + dy).toFixed(1), 'text-anchor': anc, class: 'pc-roda-nome pc-c-halo' });
      ls.forEach(function (l, k) { t.appendChild(s('tspan', { x: q[0].toFixed(1), dy: k ? '15' : '0' }, l)); });
      g.appendChild(t);
      function vai() { escolhe(voz ? voz.i : -1); }
      g.addEventListener('click', vai);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); vai(); } });
      svg.appendChild(g);
      assentos.push({ g: g, voz: voz, i: i });
    }
    vozes.forEach(function (v, i) { assento(i, v); });
    assento(vozes.length, null);
    quadro.appendChild(svg);

    // ---------- o lado: a mini roda e a lista (celular) e o painel da voz ----------
    var mini = s('svg', { viewBox: '0 0 120 120', class: 'pc-roda-mini', 'aria-hidden': 'true' });
    mini.appendChild(s('circle', { cx: 60, cy: 60, r: 44, class: 'pc-roda-aro' }));
    var miniPts = [];
    for (var m = 0; m < N; m++) {
      var am = angulo(m), c0 = s('circle', { cx: (60 + Math.cos(am) * 44).toFixed(1), cy: (60 + Math.sin(am) * 44).toFixed(1), r: 7, class: 'pc-roda-mini-p' + (m === N - 1 ? ' vazio' : '') });
      mini.appendChild(c0); miniPts.push(c0);
    }
    var miniCx = h('div', { class: 'pc-roda-minicx' }, mini, h('p', { class: 'pc-roda-mini-t', 'aria-live': 'polite' }));
    lado.appendChild(miniCx);
    var lista = h('ul', { class: 'pc-roda-lista', 'aria-label': 'As vozes da roda' });
    lado.appendChild(lista);
    var painel = h('div', { class: 'pc-roda-painel', 'aria-live': 'polite' });
    lado.appendChild(painel);

    function desenhaLista() {
      U.limpa(lista);
      vozes.forEach(function (v) {
        var tem = !!v.falas[perg];
        lista.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-roda-v-bt', 'data-estado': tem ? 'acesa' : 'apagada', 'aria-pressed': sel === v.i ? 'true' : 'false', onclick: function () { escolhe(v.i); } },
          h('span', { class: 'pc-roda-v-n' }, h('span', { class: 'pc-roda-v-luz', 'aria-hidden': 'true' }), v.nome),
          h('span', { class: 'pc-roda-v-e' }, tem ? 'tem fala sobre isto' : 'sem fala publicada sobre isto'))));
      });
      lista.appendChild(h('li', null, h('button', { type: 'button', class: 'pc-roda-v-bt pc-roda-v-sua', 'aria-pressed': sel === -1 ? 'true' : 'false', onclick: function () { escolhe(-1); } },
        h('span', { class: 'pc-roda-v-n' }, h('span', { class: 'pc-roda-v-luz', 'aria-hidden': 'true' }), 'A sua fala'),
        h('span', { class: 'pc-roda-v-e' }, minhas[perg] ? 'você já escreveu' : 'um lugar vazio na roda'))));
    }

    function raizesEl(v) {
      if (!v.raizes.length) return null;
      var cx = h('div', { class: 'pc-roda-raizes' }, h('p', { class: 'pc-c-k' }, 'De onde vem'));
      var ul = h('ul', { class: 'pc-roda-selos' });
      v.raizes.forEach(function (r) {
        ul.appendChild(h('li', null, r.no && A.focar
          ? h('button', { type: 'button', class: 'pc-roda-selo', onclick: function () { irAtlas(r.no); } }, r.rotulo, h('span', { class: 'pc-roda-selo-k' }, ' ver no atlas'))
          : h('span', { class: 'pc-roda-selo pc-roda-selo-s' }, r.rotulo)));
      });
      cx.appendChild(ul);
      return cx;
    }
    function irAtlas(no) { try { A.focar({ no: no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } catch (e) {} }
    function desenhaPainel() {
      U.limpa(painel);
      var p = perguntas.filter(function (x) { return x.id === perg; })[0];
      if (sel === -2) { painel.appendChild(h('p', { class: 'pc-c-nota pc-roda-conv' }, 'Toque numa voz da roda (ou no lugar vazio) para ler.')); return; }
      var cx = h('div', { class: 'pc-roda-voz' + (reduz ? '' : ' pc-c-sobe') });
      cx.appendChild(h('p', { class: 'pc-c-k' }, p.texto));
      if (sel === -1) {
        cx.appendChild(h('p', { class: 'pc-roda-v-tit' }, 'A sua fala'));
        cx.appendChild(h('p', { class: 'pc-roda-v-de' }, 'O lugar vazio é seu. Diga de onde vem o que você pensa sobre isto.'));
        var area = h('textarea', { class: 'pc-roda-area', rows: '4', maxlength: '600', 'aria-label': 'A sua fala sobre: ' + p.texto });
        area.value = minhas[perg] || '';
        var est = h('span', { class: 'pc-roda-est', 'aria-live': 'polite' });
        cx.appendChild(area);
        cx.appendChild(h('div', { class: 'pc-c-ctl' }, h('button', { type: 'button', class: 'pc-c-bt', onclick: function () {
          minhas[perg] = limpaT(area.value, 600);
          est.textContent = guardaMinhas() ? 'Guardado neste aparelho.' : 'Anotado só nesta visita.';
          desenhaLista(); marca();
        } }, 'Guardar a minha fala'), est));
        painel.appendChild(cx);
        return;
      }
      var v = vozes[sel], f = v.falas[perg];
      cx.appendChild(h('p', { class: 'pc-roda-v-tit' }, v.nome));
      if (v.de_onde) cx.appendChild(h('p', { class: 'pc-roda-v-de' }, v.de_onde));
      if (f) {
        var fala = h('blockquote', { class: 'pc-roda-fala' });
        fala.appendChild(h('p', { class: 'pc-roda-obra' }, 'Em ', h('cite', null, f.obra), f.onde ? ', ' + f.onde : '', ':'));
        fala.appendChild(h('p', { class: 'pc-roda-tx' }, f.texto));
        cx.appendChild(fala);
        cx.appendChild(h('p', { class: 'pc-c-nota pc-roda-par' }, 'Paráfrase do Aprendiz, não citação.'));
        var fo = fonteDe(dados, f.fonte);
        if (fo) cx.appendChild(U.fonte(fo.titulo || 'fonte', fo.url));
      } else {
        cx.appendChild(h('p', { class: 'pc-roda-cala' }, 'Sobre esta pergunta, o Aprendiz não leu uma fala publicada desta voz. Ela fica na roda, apagada.'));
        var outras = perguntas.filter(function (q) { return v.falas[q.id]; });
        if (outras.length) cx.appendChild(h('p', { class: 'pc-roda-outras' }, 'Tem fala sobre: ', outras.map(function (q, k) {
          return [k ? ', ' : '', h('button', { type: 'button', class: 'pc-roda-lk', onclick: function () { perg = q.id; Array.prototype.forEach.call(btsP.children, function (b, j) { b.setAttribute('aria-pressed', perguntas[j].id === perg ? 'true' : 'false'); }); mudaPergunta(); } }, q.texto)];
        })));
      }
      var rz = raizesEl(v);
      if (rz) cx.appendChild(rz);
      if (v.no) cx.appendChild(h('button', { type: 'button', class: 'pc-roda-atlas', onclick: function () { irAtlas(v.no); } }, 'Ver ' + v.nome + ' no atlas'));
      painel.appendChild(cx);
    }

    // os fios "de onde vem": saem do lugar da voz escolhida para a borda (nunca de uma voz para outra)
    function desenhaFios() {
      U.limpa(fiosG);
      if (sel < 0) return;
      var v = vozes[sel], n = v.raizes.length; if (!n) return;
      var a0 = angulo(sel);
      v.raizes.forEach(function (r, k) {
        // os fios saem pelos lados do lugar (o nome fica livre em cima) e se abrem em leque
        var desv = n === 1 ? 0.34 : (k - (n - 1) / 2) * 0.38 + (n % 2 ? 0.19 : 0);
        var lado = desv < 0 ? -1 : 1, p0 = pt(sel, R), a = a0 + desv;
        p0 = [p0[0] + Math.cos(a0 + lado * Math.PI / 2) * 24, p0[1] + Math.sin(a0 + lado * Math.PI / 2) * 24];
        var ex = CX + Math.cos(a) * 300, ey = CY + Math.sin(a) * 262;
        ex = Math.max(16, Math.min(W - 16, ex)); ey = Math.max(30, Math.min(H - 22, ey));
        var cxq = CX + Math.cos(a0 + desv * 0.85) * (R + 60), cyq = CY + Math.sin(a0 + desv * 0.85) * (R + 56);
        var d = 'M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + 'Q' + cxq.toFixed(1) + ' ' + cyq.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1);
        var g = s('g', { class: 'pc-roda-fio' + (r.no ? ' liga' : '') });
        var path = s('path', { d: d, class: 'pc-roda-fio-l', pathLength: '1' });
        if (!reduz) path.style.setProperty('animation-delay', (k * 140) + 'ms');
        g.appendChild(path);
        g.appendChild(s('circle', { cx: ex.toFixed(1), cy: ey.toFixed(1), r: 4.5, class: 'pc-roda-fio-p' }));
        var c = Math.cos(a), anc = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
        var tx = ex + (anc === 'start' ? 8 : anc === 'end' ? -8 : 0), ty = ey + (anc === 'middle' ? (Math.sin(a) < 0 ? -10 : 18) : 4);
        var t = s('text', { x: tx.toFixed(1), y: ty.toFixed(1), 'text-anchor': anc, class: 'pc-roda-fio-t pc-c-halo' }, r.rotulo);
        g.appendChild(t);
        if (r.no && A.focar) {
          g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Ver no atlas: ' + r.rotulo);
          g.addEventListener('click', function () { irAtlas(r.no); });
          g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); irAtlas(r.no); } });
        }
        fiosG.appendChild(g);
      });
    }

    function marca() {
      assentos.forEach(function (a) {
        var tem = a.voz ? !!a.voz.falas[perg] : !!minhas[perg];
        a.g.setAttribute('data-estado', (a.voz ? (tem ? 'acesa' : 'apagada') : (tem ? 'escrita' : 'vazia')) + ((a.voz ? a.voz.i : -1) === sel ? ' sel' : ''));
        a.g.setAttribute('aria-pressed', (a.voz ? a.voz.i : -1) === sel ? 'true' : 'false');
        if (a.voz) a.g.setAttribute('aria-label', a.voz.nome + (tem ? ': tem fala sobre esta pergunta' : ': sem fala publicada sobre esta pergunta'));
      });
      miniPts.forEach(function (c0, k) {
        var tem = k < vozes.length ? !!vozes[k].falas[perg] : !!minhas[perg];
        c0.setAttribute('data-estado', tem ? 'acesa' : 'apagada');
      });
      var n = vozes.filter(function (v) { return v.falas[perg]; }).length;
      miniCx.querySelector('.pc-roda-mini-t').textContent = n + (n === 1 ? ' voz acesa' : ' vozes acesas') + ' de ' + vozes.length + '.';
    }
    function poePergunta() {
      U.limpa(pergT);
      var p = perguntas.filter(function (x) { return x.id === perg; })[0], ls = linhas(p.texto, 15, 4);
      ls.forEach(function (l, k) { pergT.appendChild(s('tspan', { x: CX, dy: k ? '22' : String(-(ls.length - 1) * 11 + 6) }, l)); });
    }
    function mudaPergunta() {
      poePergunta(); marca(); desenhaLista(); desenhaPainel();
      if (!reduz) { onda.classList.remove('pc-roda-pulsa'); void onda.getBoundingClientRect(); onda.classList.add('pc-roda-pulsa'); }
      var n = vozes.filter(function (v) { return v.falas[perg]; }).length;
      U.anuncia(n + (n === 1 ? ' voz acesa' : ' vozes acesas'));
    }
    function escolhe(i) {
      sel = sel === i ? -2 : i;
      marca(); desenhaLista(); desenhaPainel(); desenhaFios();
    }

    raiz.appendChild(h('p', { class: 'pc-c-nota pc-roda-qnota' }, 'A roda é desenho do Aprendiz: ninguém aqui conversou com ninguém. Cada fala é a nossa leitura de uma obra publicada, com a página.'));
    raiz.appendChild(U.tabela('Ver a roda em texto', ['Voz'].concat(perguntas.map(function (p) { return p.texto; })), vozes.map(function (v) {
      return [v.nome].concat(perguntas.map(function (p) { var f = v.falas[p.id]; return f ? f.obra + (f.onde ? ', ' + f.onde : '') : 'sem fala lida'; }));
    })));
    poePergunta(); marca(); desenhaLista(); desenhaPainel();
    U.aoMedir(raiz, function (w) { raiz.classList.toggle('pc-largo', w >= 860); raiz.classList.toggle('pc-roda-medio', w >= 560 && w < 860); });   // médio: a roda grande em cima, a voz embaixo
  });
})();
