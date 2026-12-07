// Cena "lampioes" (U22, As Luzes): uma rua de noite com uma fila de lampiões apagados. Cada lampião é uma ideia
// das Luzes. A pessoa acende; a luz abre um círculo no chão e, atrás do poste, cai uma sombra: quem ficou de fora,
// ou o que a ideia não viu. Os lampiões de quem cobrou a conta ("responde_a") jogam a luz DENTRO da sombra de outro.
// No fim, um campo: "A sombra de uma ideia sua". A rua, as casas e os postes são desenho do Aprendiz.
// Regra (nem culto nem tribunal): a sombra é sempre um fato com fonte (uma ação, uma data, uma passagem do próprio
// autor), nunca um juízo; e tem a mesma altura de texto que a luz. A peça NÃO inventa ideia, sombra nem data.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "luzes": [                                         (de 3 a 9, na ordem da rua; luz sem "ideia" ou sem "fonte" não entra)
//       { "id": "kant", "nome": "Kant", "no": "kant", "quando_txt": "1784",
//         "ideia": "a ideia, em palavras nossas", "onde": "a obra e a passagem", "fonte": "id de fonte da unidade",
//         "sombra": { "texto": "um fato, não um juízo", "fonte": "id" },     (opcional; sem "fonte", a sombra não entra)
//         "responde_a": "id de outra luz" }                                   (opcional: quem cobrou a conta daquela luz)
//     ],
//     "id": "sombra"                                     (opcional: guarda o campo do fim em "<unidade>.<id>", como texto)
//   }
// Exemplo (só de forma; textos não conferidos):
//   { "luzes": [ { "id": "a", "nome": "Exemplo: um filósofo", "quando_txt": "exemplo", "ideia": "Exemplo: a ideia.",
//                  "onde": "Exemplo: obra, parágrafo", "fonte": "s1", "sombra": { "texto": "Exemplo: um fato.", "fonte": "s13" } },
//                { "id": "b", "nome": "Exemplo: quem cobrou", "ideia": "Exemplo: a cobrança.", "fonte": "s9", "responde_a": "a" },
//                { "id": "c", "nome": "Exemplo: outra luz", "ideia": "Exemplo: outra ideia.", "fonte": "s2" } ],
//     "id": "sombra" }
// Com menos de 3 luzes válidas, a peça não desenha nada (a casca a esconde).
// Celular: os lampiões em lista; cada um abre a luz e a sombra como dois cartões. Computador: a rua na largura inteira,
// os botões embaixo de cada poste e o texto num painel abaixo do lampião aceso. Movimento reduzido: acende sem transição.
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

  APRENDIZ.peca('lampioes', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, uid = 'pc-lam-' + (++serie), reduz = !!U.reduz;

    // ---------- as luzes ----------
    var luzes = [], porId = {};
    try {
      (Array.isArray(args.luzes) ? args.luzes : []).forEach(function (x, i) {
        try {
          if (!x || typeof x !== 'object') return;
          var nome = limpaT(x.nome, 70), ideia = limpaT(x.ideia, 700);
          if (!nome || !ideia || typeof x.fonte !== 'string' || !x.fonte) return;
          var id = U.idOk(x.id) ? x.id : 'luz-' + i;
          if (porId[id]) return;
          var sb = null;
          if (x.sombra && typeof x.sombra === 'object' && limpaT(x.sombra.texto) && typeof x.sombra.fonte === 'string' && x.sombra.fonte) sb = { texto: limpaT(x.sombra.texto, 700), fonte: x.sombra.fonte };
          var l = { id: id, nome: nome, no: U.idOk(x.no) ? x.no : null, quando: limpaT(x.quando_txt, 60), ideia: ideia, onde: limpaT(x.onde, 160), fonte: x.fonte, sombra: sb, responde: U.idOk(x.responde_a) ? x.responde_a : null, acesa: false };
          porId[id] = l; luzes.push(l);
        } catch (e) { /* uma luz estragada não apaga a rua */ }
      });
    } catch (e) { luzes = []; }
    luzes = luzes.slice(0, 9);
    luzes.forEach(function (l) { if (l.responde && (!porId[l.responde] || l.responde === l.id || luzes.indexOf(porId[l.responde]) < 0)) l.responde = null; });
    if (luzes.length < 3) return;
    var n = luzes.length;

    var porNo = {};
    try { (dados && dados.atlas && dados.atlas.nos || []).forEach(function (no) { porNo[no.id] = no; }); } catch (e) {}
    var u = dados && dados.unidade, G = A.guarda;
    var chave = U.idOk(args.id) && u && U.idOk(u.id) ? u.id + '.' + args.id : null;

    // ---------- a estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-lam' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Acenda os lampiões. Cada um é uma ideia das Luzes; atrás do poste cai a sombra: quem ficou de fora, ou o que a ideia não viu.'));
    var quadro = h('div', { class: 'pc-lam-q' });
    var lista = h('ol', { class: 'pc-lam-lista' });
    var painel = h('div', { class: 'pc-lam-painel', 'aria-live': 'polite', id: uid + '-painel' });
    raiz.appendChild(quadro);
    raiz.appendChild(lista);
    raiz.appendChild(painel);
    var btTodos = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { luzes.forEach(function (l) { l.acesa = true; }); if (sel < 0) sel = 0; atualiza(); U.anuncia('Todos os lampiões acesos.'); } }, 'Acender todos');
    var btApaga = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { luzes.forEach(function (l) { l.acesa = false; }); sel = -1; atualiza(); U.anuncia('A rua apagou.'); } }, 'Apagar a rua');
    raiz.appendChild(h('div', { class: 'pc-c-ctl' }, btTodos, btApaga));
    el.appendChild(raiz);

    // ---------- os botões (um por poste) ----------
    var sel = -1, largo = false;
    var itens = luzes.map(function (l, i) {
      var ico = s('svg', { viewBox: '0 0 20 28', class: 'pc-lam-ico', 'aria-hidden': 'true', focusable: 'false' },
        s('path', { d: 'M6 4h8l2 4v9l-3 3H7l-3-3V8z', class: 'pc-lam-ico-v' }),
        s('path', { d: 'M8 1h4M10 20v7', class: 'pc-lam-ico-f' }));
      var bt = h('button', { type: 'button', class: 'pc-lam-bt', 'aria-expanded': 'false', 'aria-controls': uid + '-painel' },
        h('span', { class: 'pc-lam-n num', 'aria-hidden': 'true' }, String(i + 1)), ico,
        h('span', { class: 'pc-lam-bt-t' }, h('span', { class: 'pc-lam-bt-n' }, l.nome), l.quando ? h('span', { class: 'pc-lam-bt-q' }, l.quando) : null),
        h('span', { class: 'so-leitor pc-lam-estado' }, ', apagado'));
      bt.addEventListener('click', function () { toca(i); });
      var cart = h('div', { class: 'pc-lam-cart', id: uid + '-c' + i, hidden: true });
      var li = h('li', { class: 'pc-lam-item' }, bt, cart);
      lista.appendChild(li);
      return { li: li, bt: bt, cart: cart };
    });
    function toca(i) {
      var l = luzes[i];
      if (largo) {
        if (!l.acesa) { l.acesa = true; sel = i; U.anuncia(l.nome + ': aceso.'); }
        else if (sel !== i) sel = i;
        else { l.acesa = false; sel = maisPerto(i); U.anuncia(l.nome + ': apagado.'); }
      } else {
        l.acesa = !l.acesa;
        sel = l.acesa ? i : maisPerto(i);
        U.anuncia(l.nome + (l.acesa ? ': aceso.' : ': apagado.'));
      }
      atualiza();
    }
    function maisPerto(i) {
      for (var d = 1; d < n; d++) { if (i - d >= 0 && luzes[i - d].acesa) return i - d; if (i + d < n && luzes[i + d].acesa) return i + d; }
      return -1;
    }

    // ---------- os cartões de uma luz ----------
    function cartoes(i) {
      var l = luzes[i], f = fonteDe(dados, l.fonte), out = [];
      var cl = h('div', { class: 'pc-lam-c pc-lam-c-luz' + (reduz ? '' : ' pc-c-sobe') },
        h('p', { class: 'pc-c-k' }, 'A luz'),
        h('p', { class: 'pc-lam-c-n' }, l.nome, l.quando ? h('span', { class: 'pc-lam-c-q' }, ' · ' + l.quando) : null),
        h('p', { class: 'pc-lam-c-x' }, l.ideia),
        l.onde ? h('p', { class: 'pc-lam-c-o' }, l.onde) : null,
        f ? U.fonte(f.titulo || 'fonte', f.url) : null,
        atlasBt(l.no));
      out.push(cl);
      if (l.sombra) {
        var fs = fonteDe(dados, l.sombra.fonte);
        out.push(h('div', { class: 'pc-lam-c pc-lam-c-sombra' + (reduz ? '' : ' pc-c-sobe') },
          h('p', { class: 'pc-c-k' }, 'A sombra'),
          h('p', { class: 'pc-lam-c-n' }, 'O que ficou de fora'),
          h('p', { class: 'pc-lam-c-x' }, l.sombra.texto),
          fs ? U.fonte(fs.titulo || 'fonte', fs.url) : null));
      }
      if (l.responde) {
        var alvo = porId[l.responde], j = luzes.indexOf(alvo);
        out.push(h('div', { class: 'pc-lam-c pc-lam-c-resp' + (reduz ? '' : ' pc-c-sobe') },
          h('p', { class: 'pc-c-k' }, 'Esta luz cai na sombra de'),
          h('p', { class: 'pc-lam-c-n' }, alvo.nome, alvo.quando ? h('span', { class: 'pc-lam-c-q' }, ' · ' + alvo.quando) : null),
          alvo.sombra ? h('p', { class: 'pc-lam-c-x' }, alvo.sombra.texto) : h('p', { class: 'pc-lam-c-x fraco' }, 'A lista não traz a sombra desta luz.'),
          h('button', { type: 'button', class: 'pc-c-bt pc-lam-ir', onclick: function () { luzes[j].acesa = true; sel = j; atualiza(); try { itens[j].bt.focus({ preventScroll: true }); } catch (e) {} } }, 'Ir ao lampião ' + (j + 1))));
      }
      // quem responde a esta luz
      var deles = luzes.filter(function (o) { return o.responde === l.id; });
      if (deles.length) out[0].appendChild(h('p', { class: 'pc-lam-c-r' }, 'Quem cobrou esta luz: ' + deles.map(function (o) { return o.nome + ' (lampião ' + (luzes.indexOf(o) + 1) + ')'; }).join(', ') + '.'));
      return out;
    }
    function atlasBt(no) {
      if (!no || !porNo[no]) return null;
      return h('button', { type: 'button', class: 'pc-c-bt pc-lam-atlas', onclick: function () { try { A.focar({ no: no }, 'unidade'); A.ir({ modo: 'atlas' }); } catch (e) {} } }, 'Ver no atlas: ' + (porNo[no].curto || porNo[no].titulo));
    }

    // ---------- atualizar tudo ----------
    function atualiza() {
      try {
        itens.forEach(function (it, i) {
          var l = luzes[i], aberto = largo ? i === sel && l.acesa : l.acesa;
          it.li.classList.toggle('pc-lam-acesa', l.acesa);
          it.li.classList.toggle('pc-lam-sel', i === sel);
          it.bt.setAttribute('aria-expanded', aberto ? 'true' : 'false');
          it.bt.setAttribute('aria-controls', largo ? uid + '-painel' : uid + '-c' + i);
          it.bt.querySelector('.pc-lam-estado').textContent = l.acesa ? ', aceso' : ', apagado';
          U.limpa(it.cart);
          it.cart.hidden = largo || !l.acesa;
          if (!largo && l.acesa) cartoes(i).forEach(function (c) { it.cart.appendChild(c); });
        });
        U.limpa(painel);
        painel.hidden = !largo;
        if (largo) {
          if (sel >= 0 && luzes[sel].acesa) {
            var cs = cartoes(sel), g = h('div', { class: 'pc-lam-pg pc-lam-pg-' + cs.length });
            cs.forEach(function (c) { g.appendChild(c); });
            painel.appendChild(h('p', { class: 'pc-lam-pk' }, 'Lampião ' + (sel + 1) + ' de ' + n));
            painel.appendChild(g);
          } else painel.appendChild(h('p', { class: 'pc-lam-vazio' }, 'Toque num poste (ou no botão embaixo dele) para acender.'));
        }
        btApaga.disabled = !luzes.some(function (l) { return l.acesa; });
        btTodos.disabled = luzes.every(function (l) { return l.acesa; });
        pinta();
      } catch (e) { if (window.console) console.warn('lampioes:', e && e.message); }
    }

    // ---------- a rua (SVG) ----------
    var larg = 0, R = null;
    function desenha() {
      U.limpa(quadro); R = null;
      if (!(larg > 60)) return;
      var W = larg, H = largo ? Math.round(Math.min(340, Math.max(250, W * 0.24))) : 190;
      var chao = Math.round(H * 0.74), topoP = Math.round(H * (largo ? 0.2 : 0.22)), esp = W / n;
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'pc-lam-svg', role: 'img', 'aria-label': '' });
      var defs = s('defs');
      var gb = s('radialGradient', { id: uid + '-brilho' });
      gb.appendChild(s('stop', { offset: '0', class: 'pc-lam-s', 'stop-opacity': '0.85' }));
      gb.appendChild(s('stop', { offset: '0.45', class: 'pc-lam-s', 'stop-opacity': '0.28' }));
      gb.appendChild(s('stop', { offset: '1', class: 'pc-lam-s', 'stop-opacity': '0' }));
      defs.appendChild(gb);
      var gc = s('linearGradient', { id: uid + '-cone', x1: 0, y1: 0, x2: 0, y2: 1 });
      gc.appendChild(s('stop', { offset: '0', class: 'pc-lam-s', 'stop-opacity': '0.42' }));
      gc.appendChild(s('stop', { offset: '1', class: 'pc-lam-s', 'stop-opacity': '0.06' }));
      defs.appendChild(gc);
      defs.appendChild(s('filter', { id: uid + '-borra', x: '-40%', y: '-10%', width: '180%', height: '120%' }, s('feGaussianBlur', { stdDeviation: largo ? 2.2 : 1.4 })));
      svg.appendChild(defs);
      svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-lam-ceu' }));
      // estrelas e casas (sempre as mesmas para a mesma largura)
      var r = U.sorteio('rua' + W + 'x' + H);
      for (var k = 0; k < Math.round(W / 26); k++) svg.appendChild(s('circle', { cx: (r() * W).toFixed(1), cy: (r() * topoP * 0.9 + 3).toFixed(1), r: (0.6 + r() * 0.9).toFixed(2), class: 'pc-lam-estrela' }));
      var casas = s('g', { class: 'pc-lam-casas' }), x = -10;
      while (x < W) {
        var cw = 60 + r() * 70, ch = (chao - topoP) * (0.55 + r() * 0.42), cy = chao - ch;
        casas.appendChild(s('path', { d: 'M' + x.toFixed(1) + ' ' + chao + 'V' + cy.toFixed(1) + 'L' + (x + cw * 0.12).toFixed(1) + ' ' + (cy - 14).toFixed(1) + 'H' + (x + cw * 0.88).toFixed(1) + 'L' + (x + cw).toFixed(1) + ' ' + cy.toFixed(1) + 'V' + chao + 'Z', class: 'pc-lam-casa' }));
        for (var fy = cy + 12; fy < chao - 26; fy += 26) for (var fx = x + 12; fx < x + cw - 18; fx += 22) {
          casas.appendChild(s('rect', { x: fx.toFixed(1), y: fy.toFixed(1), width: 9, height: 13, rx: 1, class: 'pc-lam-janela' + (r() < 0.1 ? ' pc-lam-janela-luz' : '') }));
        }
        x += cw + 2;
      }
      svg.appendChild(casas);
      svg.appendChild(s('rect', { x: 0, y: chao, width: W, height: H - chao, class: 'pc-lam-chao' }));
      svg.appendChild(s('line', { x1: 0, y1: chao + 0.5, x2: W, y2: chao + 0.5, class: 'pc-lam-meiofio' }));
      for (var pq = 0; pq < W; pq += 18) svg.appendChild(s('path', { d: 'M' + (pq + (Math.floor(pq / 18) % 2) * 9) + ' ' + (chao + 16) + 'q5 -3 10 0', class: 'pc-lam-pedra' }));
      var camadas = { muro: s('g'), sombra: s('g'), feixe: s('g'), poste: s('g'), chao: s('g') };
      svg.appendChild(camadas.muro); svg.appendChild(camadas.sombra); svg.appendChild(camadas.feixe); svg.appendChild(camadas.chao); svg.appendChild(camadas.poste);
      var P = luzes.map(function (l, i) {
        var px = esp * (i + 0.5), base = chao + 8, lt = topoP, lh = largo ? 26 : 20, lw = largo ? 16 : 13;
        // a parede atrás acende e a sombra do poste cai nela, inclinada
        var muro = s('ellipse', { cx: px.toFixed(1), cy: (lt + (chao - lt) * 0.55).toFixed(1), rx: Math.min(esp * 0.55, 110).toFixed(1), ry: ((chao - lt) * 0.62).toFixed(1), fill: 'url(#' + uid + '-brilho)', class: 'pc-lam-muro' });
        camadas.muro.appendChild(muro);
        var sombra = null;
        if (l.sombra) {
          // a sombra se alarga ao subir na parede, como a de um poste com a luz baixa
          var dx = Math.min(esp * 0.42, 70), alto = (chao - lt) * 0.92, abre = Math.min(esp * 0.2, 34);
          sombra = s('path', { d: 'M' + (px - 3).toFixed(1) + ' ' + chao + 'L' + (px + 3).toFixed(1) + ' ' + chao + 'L' + (px + dx + abre * 0.5).toFixed(1) + ' ' + (chao - alto + 8).toFixed(1) + 'Q' + (px + dx).toFixed(1) + ' ' + (chao - alto - 6).toFixed(1) + ' ' + (px + dx - abre * 0.5).toFixed(1) + ' ' + (chao - alto + 2).toFixed(1) + 'Z', class: 'pc-lam-sombra', filter: 'url(#' + uid + '-borra)' });
          camadas.sombra.appendChild(sombra);
        }
        var cone = s('path', { d: 'M' + (px - lw * 0.5).toFixed(1) + ' ' + (lt + lh).toFixed(1) + 'L' + (px + lw * 0.5).toFixed(1) + ' ' + (lt + lh).toFixed(1) + 'L' + (px + Math.min(esp * 0.44, 84)).toFixed(1) + ' ' + (chao + 14) + 'L' + (px - Math.min(esp * 0.44, 84)).toFixed(1) + ' ' + (chao + 14) + 'Z', fill: 'url(#' + uid + '-cone)', class: 'pc-lam-cone' });
        camadas.chao.appendChild(cone);
        var poca = s('ellipse', { cx: px.toFixed(1), cy: (chao + 15).toFixed(1), rx: Math.min(esp * 0.44, 84).toFixed(1), ry: largo ? 9 : 7, class: 'pc-lam-poca' });
        camadas.chao.appendChild(poca);
        var g = s('g', { class: 'pc-lam-poste', 'data-i': i });
        g.appendChild(s('rect', { x: px - 14, y: lt - 8, width: 28, height: base - lt + 14, class: 'pc-lam-alvo' }));
        g.appendChild(s('path', { d: 'M' + (px - 1.6).toFixed(1) + ' ' + (lt + lh) + 'V' + base + 'M' + (px - 6) + ' ' + base + 'H' + (px + 6) + 'M' + (px - 4) + ' ' + (base - 4) + 'H' + (px + 4), class: 'pc-lam-ferro' }));
        var halo = s('circle', { cx: px.toFixed(1), cy: (lt + lh * 0.55).toFixed(1), r: largo ? 44 : 30, fill: 'url(#' + uid + '-brilho)', class: 'pc-lam-halo' });
        g.appendChild(halo);
        g.appendChild(s('path', { d: 'M' + (px - lw * 0.35).toFixed(1) + ' ' + lt + 'H' + (px + lw * 0.35).toFixed(1) + 'L' + (px + lw * 0.5).toFixed(1) + ' ' + (lt + lh * 0.25).toFixed(1) + 'V' + (lt + lh * 0.8).toFixed(1) + 'L' + (px + lw * 0.3).toFixed(1) + ' ' + (lt + lh) + 'H' + (px - lw * 0.3).toFixed(1) + 'L' + (px - lw * 0.5).toFixed(1) + ' ' + (lt + lh * 0.8).toFixed(1) + 'V' + (lt + lh * 0.25).toFixed(1) + 'Z', class: 'pc-lam-vidro' }));
        g.appendChild(s('path', { d: 'M' + (px - lw * 0.45).toFixed(1) + ' ' + lt + 'L' + px.toFixed(1) + ' ' + (lt - 7) + 'L' + (px + lw * 0.45).toFixed(1) + ' ' + lt + 'Z', class: 'pc-lam-chapeu' }));
        g.appendChild(s('text', { x: px.toFixed(1), y: (H - 8).toFixed(1), 'text-anchor': 'middle', class: 'pc-lam-num' }, String(i + 1)));
        g.addEventListener('click', function () { toca(i); });
        camadas.poste.appendChild(g);
        return { x: px, muro: muro, sombra: sombra, cone: cone, poca: poca, g: g, topo: lt, lh: lh };
      });
      // os feixes de quem cobrou: da lanterna até o meio da sombra do outro
      var feixes = [];
      luzes.forEach(function (l, i) {
        if (!l.responde) return;
        var j = luzes.indexOf(porId[l.responde]), a = P[i], b = P[j];
        var alvoX = b.x + Math.min(esp * 0.42, 70) * 0.55, alvoY = chao - (chao - b.topo) * 0.5;
        var fx = s('path', { d: 'M' + (a.x - 3).toFixed(1) + ' ' + (a.topo + a.lh * 0.5).toFixed(1) + 'L' + (a.x + 3).toFixed(1) + ' ' + (a.topo + a.lh * 0.7).toFixed(1) + 'L' + (alvoX + 14).toFixed(1) + ' ' + (alvoY + 18).toFixed(1) + 'L' + (alvoX - 12).toFixed(1) + ' ' + (alvoY - 16).toFixed(1) + 'Z', class: 'pc-lam-feixe' });
        var pt = s('ellipse', { cx: alvoX.toFixed(1), cy: alvoY.toFixed(1), rx: 13, ry: 19, class: 'pc-lam-mancha' });
        camadas.feixe.appendChild(fx); camadas.feixe.appendChild(pt);
        feixes.push({ i: i, j: j, fx: fx, pt: pt });
      });
      quadro.appendChild(svg);
      R = { svg: svg, P: P, feixes: feixes };
      pinta();
    }
    function pinta() {
      if (!R) return;
      var acesas = [];
      R.P.forEach(function (p, i) {
        var l = luzes[i];
        p.g.classList.toggle('acesa', l.acesa);
        p.g.classList.toggle('sel', i === sel);
        [p.muro, p.cone, p.poca].forEach(function (e) { e.classList.toggle('acesa', l.acesa); });
        if (p.sombra) p.sombra.classList.toggle('acesa', l.acesa || R.feixes.some(function (f) { return f.j === i && luzes[f.i].acesa; }));
        if (l.acesa) acesas.push((i + 1) + ', ' + l.nome);
      });
      R.feixes.forEach(function (f) { var on = luzes[f.i].acesa; f.fx.classList.toggle('acesa', on); f.pt.classList.toggle('acesa', on); });
      R.svg.setAttribute('aria-label', 'Uma rua de noite com ' + n + ' lampiões. ' + (acesas.length ? 'Acesos: ' + acesas.join('; ') + '.' : 'Todos apagados.') + ' Desenho do Aprendiz.');
    }

    // ---------- o campo do fim ----------
    var campoId = uid + '-meu';
    var area = h('textarea', { id: campoId, class: 'pc-lam-area', rows: 3, maxlength: 600 });
    var estado = h('p', { class: 'pc-lam-guardou', 'aria-live': 'polite' });
    try { var salvo = chave && G && G.resposta ? G.resposta(chave) : null; if (salvo) area.value = txt(salvo).slice(0, 600); } catch (e) {}
    var tGrava = 0;
    function grava() {
      clearTimeout(tGrava);
      if (!chave || !G || !G.resposta) return;
      try { G.resposta(chave, area.value.slice(0, 600)); estado.textContent = 'Guardado neste aparelho.'; } catch (e) {}
    }
    area.addEventListener('input', function () { clearTimeout(tGrava); tGrava = setTimeout(grava, 600); });
    area.addEventListener('blur', grava);
    raiz.appendChild(h('div', { class: 'pc-lam-meu' },
      h('label', { for: campoId, class: 'pc-lam-meu-l' }, 'A sombra de uma ideia sua'),
      h('p', { class: 'pc-lam-meu-d' }, 'Pense numa ideia em que você acredita. Quem ela deixa de fora, ou o que ela não vê?'),
      area, estado));

    // ---------- largura ----------
    U.aoMedir(raiz, function (w) {
      var antes = largo;
      largo = w >= 700 && w / n >= 96;
      raiz.classList.toggle('pc-largo', largo);
      raiz.style.setProperty('--pc-lam-n', String(n));
      if (antes !== largo) { atualiza(); desenha(); }
    });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenha(); });
    atualiza();

    // gêmeo em texto e nota
    raiz.appendChild(U.tabela('Ver as luzes e as sombras em texto', ['Lampião', 'A ideia', 'A sombra', 'Cobra a conta de'],
      luzes.map(function (l, i) { return [(i + 1) + '. ' + l.nome + (l.quando ? ' (' + l.quando + ')' : ''), l.ideia + (l.onde ? ' (' + l.onde + ')' : ''), l.sombra ? l.sombra.texto : '', l.responde ? porId[l.responde].nome : '']; })));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'A rua, as casas e os lampiões são desenho do Aprendiz. Cada sombra é um fato com fonte, não um juízo.'));
  });
})();
