// Cena "limiar" (U31, Com Otto e Eliade): um plano liso, visto um pouco de cima, com marcas de agrimensor todas iguais
// (o espaço em que nenhum ponto vale mais que outro). A pessoa toca num ponto do plano, ou usa o botão: nasce ali um
// limiar, uma linha que fecha um círculo com uma porta, e o plano se parte em dentro e fora; no centro sobe um eixo.
// Ao lado, dois controles que não se anulam: "faz tremer" e "atrai". Quanto mais atrai, mais as marcas de fora se
// aproximam do centro; quanto mais faz tremer, mais elas tremem e param longe da parede. Os dois podem subir juntos:
// é o que a cena quer mostrar. Exemplos escolhíveis (o congá, o telestério, o púlpito) trocam só os rótulos.
// A peça não desenha altar, imagem nem rito de ninguém: só planta em linha, uma porta e um eixo, desenho do Aprendiz.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "polos": {                                            (os dois, com titulo e texto, e a fonte; sem isso, sem os controles)
//       "tremendum": { "titulo": "Faz tremer", "texto": "…" },
//       "fascinans": { "titulo": "Atrai", "texto": "…" },
//       "fonte": "id" },
//     "partes": [                                           (de 2 a 4; ids fora, limiar, dentro, centro, cada um uma vez)
//       { "id": "fora", "titulo": "rótulo curto", "texto": "…", "fonte": "id" } ],
//     "exemplos": [                                         (opcional; até 4)
//       { "id": "terreiro", "nome": "O congá do terreiro", "no": "umbanda" (opcional),
//         "rotulos": { "limiar": "a porteira", "centro": "o congá" }, "fonte": "id" } ]
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "polos": { "tremendum": { "titulo": "Exemplo: faz tremer", "texto": "Exemplo." },
//                "fascinans": { "titulo": "Exemplo: atrai", "texto": "Exemplo." }, "fonte": "s1" },
//     "partes": [ { "id": "fora", "titulo": "Exemplo: fora", "texto": "Exemplo.", "fonte": "s1" },
//                 { "id": "limiar", "titulo": "Exemplo: o limiar", "texto": "Exemplo.", "fonte": "s2" },
//                 { "id": "centro", "titulo": "Exemplo: o centro", "texto": "Exemplo.", "fonte": "s2" } ],
//     "exemplos": [ { "id": "a", "nome": "Exemplo: um lugar", "rotulos": { "limiar": "Exemplo: a porta", "centro": "Exemplo: o meio" }, "fonte": "s3" } ] }
// Com menos de duas partes válidas, a peça não desenha nada (a casca a esconde).
// Movimento reduzido: o limiar já nasce no meio, o eixo já está de pé e as marcas não tremem (ficam fora do lugar,
// paradas). Teclado: o botão "Abrir um limiar no meio", as partes, os dois controles e os exemplos são botões e campos.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;
  var PARTES = ['fora', 'limiar', 'dentro', 'centro'];

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 700); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function f1(x) { return x.toFixed(1); }

  APRENDIZ.peca('limiar', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h, s = U.s, reduz = !!U.reduz, uid = 'pc-lim-' + (++serie);

    // ---------- dados ----------
    var partes = {}, ordem = [];
    try {
      (Array.isArray(args.partes) ? args.partes : []).forEach(function (x) {
        try {
          if (!x || PARTES.indexOf(x.id) < 0 || partes[x.id]) return;
          var t = limpaT(x.titulo, 70), tx = limpaT(x.texto, 900);
          if (!t || !tx || typeof x.fonte !== 'string' || !x.fonte) return;
          partes[x.id] = { id: x.id, titulo: t, texto: tx, fonte: x.fonte };
        } catch (e) {}
      });
    } catch (e) { partes = {}; }
    PARTES.forEach(function (id) { if (partes[id]) ordem.push(id); });
    if (ordem.length < 2) return;
    var polos = null;
    try {
      var pa = args.polos || {}, tr = pa.tremendum || {}, fa = pa.fascinans || {};
      if (limpaT(tr.titulo) && limpaT(tr.texto) && limpaT(fa.titulo) && limpaT(fa.texto) && typeof pa.fonte === 'string' && pa.fonte)
        polos = { tr: { titulo: limpaT(tr.titulo, 50), texto: limpaT(tr.texto, 700) }, fa: { titulo: limpaT(fa.titulo, 50), texto: limpaT(fa.texto, 700) }, fonte: pa.fonte };
    } catch (e) { polos = null; }
    var exemplos = [];
    try {
      (Array.isArray(args.exemplos) ? args.exemplos : []).slice(0, 4).forEach(function (x) {
        try {
          if (!x || !U.idOk(x.id) || !limpaT(x.nome) || typeof x.fonte !== 'string' || !x.fonte) return;
          var ro = x.rotulos || {}, rl = limpaT(ro.limiar, 50), rc = limpaT(ro.centro, 50);
          if (!rl && !rc) return;
          exemplos.push({ id: x.id, nome: limpaT(x.nome, 70), no: U.idOk(x.no) ? x.no : null, limiar: rl, centro: rc, fonte: x.fonte });
        } catch (e) {}
      });
    } catch (e) {}
    var porNo = {};
    try { (dados && dados.atlas && dados.atlas.nos || []).forEach(function (no) { porNo[no.id] = no; }); } catch (e) {}

    // ---------- estado ----------
    // o plano tem 6 de fundo e a largura que a tela pedir (WX), para o círculo parecer um círculo deitado
    var WX = 10, WZ = 6, RHO = 1.7;
    var aberto = reduz, fx0 = 0.5, fz0 = 0.53, X0 = WX / 2, Z0 = WZ * fz0;
    var trem = 0, atrai = 0, sel = ordem[0], ex = null;
    var tempo = 0, vis = true, rodando = false, ultimo = 0;

    // ---------- estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-lim' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    var instr = h('p', { class: 'pc-c-instr' });
    var quadro = h('div', { class: 'pc-c-quadro pc-lim-q' });
    var painel = h('div', { class: 'pc-lim-painel' });
    var polosCx = h('div', { class: 'pc-lim-polos' });
    var fimB = h('div', { class: 'pc-lim-fim' });
    // computador: o desenho com os dois controles embaixo, e o texto ao lado; celular: um embaixo do outro
    raiz.appendChild(h('div', { class: 'pc-lim-g' }, h('div', { class: 'pc-lim-a' }, quadro, polosCx), h('div', { class: 'pc-lim-b' }, instr, painel, fimB)));
    el.appendChild(raiz);

    var btAbre = h('button', { type: 'button', class: 'pc-c-bt pc-lim-pri', onclick: function () { abre(WX / 2, WZ * 0.53); } }, 'Abrir um limiar no meio');
    var btApaga = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { aberto = false; trem = 0; atrai = 0; desenha(); atualiza(); U.anuncia('O limiar sumiu. O plano voltou a ser todo igual.'); try { btAbre.focus({ preventScroll: true }); } catch (e) {} } }, 'Apagar o limiar');
    var antes = h('div', { class: 'pc-lim-antes' },
      h('p', { class: 'pc-lim-antes-t' }, 'O plano é todo igual: nenhum ponto vale mais que outro.'),
      h('div', { class: 'pc-c-ctl' }, btAbre));
    var partesG = h('div', { class: 'pc-lim-partes', role: 'group', 'aria-label': 'As partes do lugar' });
    var parteTxt = h('div', { class: 'pc-lim-txt', 'aria-live': 'polite' });
    var exCx = h('div', { class: 'pc-lim-ex' });
    var depois = h('div', { class: 'pc-lim-depois' }, h('p', { class: 'pc-c-k' }, 'As partes'), partesG, parteTxt);
    painel.appendChild(antes); painel.appendChild(depois);
    fimB.appendChild(exCx); fimB.appendChild(h('div', { class: 'pc-c-ctl' }, btApaga));

    var btPartes = ordem.map(function (id) {
      var b = h('button', { type: 'button', class: 'pc-c-bt pc-lim-pb', 'aria-pressed': 'false', 'data-p': id });
      b.addEventListener('click', function () { escolhe(id, true); });
      partesG.appendChild(b);
      return b;
    });

    // os dois polos: dois controles independentes
    var rTrem = null, rAtrai = null, leitura = null;
    if (polos) {
      rTrem = h('input', { type: 'range', id: uid + '-tr', class: 'pc-c-range', min: 0, max: 100, step: 1, value: 0 });
      rAtrai = h('input', { type: 'range', id: uid + '-fa', class: 'pc-c-range', min: 0, max: 100, step: 1, value: 0 });
      rTrem.addEventListener('input', function () { trem = clamp((+rTrem.value || 0) / 100, 0, 1); pintaPolos(); posiciona(); liga(); });
      rAtrai.addEventListener('input', function () { atrai = clamp((+rAtrai.value || 0) / 100, 0, 1); pintaPolos(); posiciona(); });
      leitura = h('p', { class: 'pc-lim-leit num', 'aria-live': 'polite' });
      var fp = fonteDe(dados, polos.fonte);
      polosCx.appendChild(h('p', { class: 'pc-c-k' }, 'O que se sente ali'));
      polosCx.appendChild(h('p', { class: 'pc-lim-polos-i' }, 'Dois controles que não se anulam: um pode subir sem o outro descer.'));
      polosCx.appendChild(h('div', { class: 'pc-lim-polos-g' },
        h('div', { class: 'pc-lim-polo' }, h('label', { for: uid + '-tr', class: 'pc-lim-pl' }, polos.tr.titulo), rTrem, h('p', { class: 'pc-lim-pt' }, polos.tr.texto)),
        h('div', { class: 'pc-lim-polo' }, h('label', { for: uid + '-fa', class: 'pc-lim-pl' }, polos.fa.titulo), rAtrai, h('p', { class: 'pc-lim-pt' }, polos.fa.texto))));
      polosCx.appendChild(leitura);
      if (fp) polosCx.appendChild(U.fonte(fp.titulo || 'fonte', fp.url));
    }

    // os exemplos: trocam só os rótulos do limiar e do centro
    var btEx = [];
    if (exemplos.length) {
      exCx.appendChild(h('p', { class: 'pc-c-k' }, 'Exemplos'));
      var gEx = h('div', { class: 'pc-lim-exs', role: 'group', 'aria-label': 'Exemplos: trocam os nomes do limiar e do centro' });
      [{ id: '', nome: 'Sem exemplo' }].concat(exemplos).forEach(function (x) {
        var b = h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': x.id === '' ? 'true' : 'false' }, x.nome);
        b.addEventListener('click', function () {
          ex = x.id ? x : null;
          btEx.forEach(function (o) { o.b.setAttribute('aria-pressed', o.id === (ex ? ex.id : '') ? 'true' : 'false'); });
          rotula(); atualiza();
          U.anuncia(ex ? 'Exemplo: ' + ex.nome + '. Limiar: ' + rotulo('limiar') + '. Centro: ' + rotulo('centro') + '.' : 'Sem exemplo.');
        });
        gEx.appendChild(b);
        btEx.push({ id: x.id, b: b });
      });
      exCx.appendChild(gEx);
      exCx.appendChild(h('div', { class: 'pc-lim-exl', 'aria-live': 'polite' }));
    } else exCx.hidden = true;

    function rotulo(id) {
      if (ex && id === 'limiar' && ex.limiar) return ex.limiar;
      if (ex && id === 'centro' && ex.centro) return ex.centro;
      return partes[id] ? partes[id].titulo : '';
    }

    // ---------- geometria: o plano visto de cima, um pouco inclinado ----------
    var G = null, larg = 0, largo = false;
    function geo(W, H) {
      var yTop = Math.round(H * (largo ? 0.3 : 0.27)), yBot = H - 14, wBot = W - (largo ? 28 : 18), wTop = wBot * 0.64, cx = W / 2;
      // a largura do plano em unidades: o fundo fica com 0,6 da largura (o círculo vira uma elipse deitada)
      WX = clamp((wTop + wBot) / 2 * 0.6 * WZ / (yBot - yTop), 6, 13);
      X0 = clamp(fx0 * WX, RHO + 0.35, WX - RHO - 0.35); Z0 = clamp(fz0 * WZ, RHO + 0.25, WZ - RHO - 0.25);
      function P(X, Z) { var v = Z / WZ, w = wTop + v * (wBot - wTop), y = yTop + v * (yBot - yTop); return [cx - w / 2 + X / WX * w, y]; }
      function inv(x, y) { var v = (y - yTop) / (yBot - yTop), w = wTop + v * (wBot - wTop); return [(x - (cx - w / 2)) / w * WX, v * WZ]; }
      return { W: W, H: H, P: P, inv: inv, yTop: yTop, yBot: yBot, wTop: wTop, wBot: wBot, cx: cx, u: clamp(W / 120, 3.2, 6) };
    }
    function caminho(pts, fecha) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }).join('') + (fecha ? 'Z' : ''); }

    var R = null;
    function desenha() {
      U.limpa(quadro); R = null;
      if (!(larg > 60)) return;
      var W = larg, H = Math.round(largo ? clamp(W * 0.6, 300, 470) : clamp(W * 0.82, 270, 380));
      var g = G = geo(W, H);
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'pc-lim-svg', role: 'img', 'aria-label': '' });
      var defs = s('defs');
      var gr = s('radialGradient', { id: uid + '-luz' });
      gr.appendChild(s('stop', { offset: '0', class: 'pc-lim-s', 'stop-opacity': '0.55' }));
      gr.appendChild(s('stop', { offset: '1', class: 'pc-lim-s', 'stop-opacity': '0' }));
      defs.appendChild(gr);
      svg.appendChild(defs);
      svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-lim-ceu' }));
      var c0 = g.P(0, 0), c1 = g.P(WX, 0), c2 = g.P(WX, WZ), c3 = g.P(0, WZ);
      var plano = s('path', { d: caminho([c0, c1, c2, c3], true), class: 'pc-lim-plano' });
      svg.appendChild(plano);
      var R2 = { svg: svg, marcas: [], g: g, fundos: {} };
      // as marcas do plano
      var gm = s('g', { class: 'pc-lim-marcas' }), sorte = U.sorteio('limiar-' + W);
      for (var Z = 0.45; Z < WZ - 0.2; Z += 0.62) for (var X = 0.45; X < WX - 0.2; X += 0.78) {
        var pt = g.P(X, Z), esc = 0.7 + 0.5 * (Z / WZ), a = g.u * 0.9 * esc;
        var m = s('path', { d: 'M' + f1(-a) + ' 0H' + f1(a) + 'M0 ' + f1(-a * 0.7) + 'V' + f1(a * 0.7), class: 'pc-lim-m', transform: 'translate(' + f1(pt[0]) + ' ' + f1(pt[1]) + ')' });
        gm.appendChild(m);
        R2.marcas.push({ X: X, Z: Z, el: m, fx: sorte() * 6.28, fy: sorte() * 6.28, w: 7 + sorte() * 5, jx: sorte() - 0.5, jy: sorte() - 0.5 });
      }
      svg.appendChild(gm);
      if (aberto) {
        // o círculo fechado (dentro), a luz, o muro com a porta, a porta, o eixo
        var cheio = [], muro = [], gap = 0.34, frente = Math.PI / 2;
        for (var k = 0; k <= 72; k++) { var th = k / 72 * Math.PI * 2; cheio.push(g.P(X0 + RHO * Math.cos(th), Z0 + RHO * Math.sin(th))); }
        for (var j = 0; j <= 64; j++) { var tt = frente + gap + j / 64 * (Math.PI * 2 - 2 * gap); muro.push(g.P(X0 + RHO * Math.cos(tt), Z0 + RHO * Math.sin(tt))); }
        // o eixo sobe acima do plano, para o céu vazio do desenho (o eixo liga o chão ao alto)
        var ctr = g.P(X0, Z0), alto = clamp(ctr[1] - g.yTop * 0.55, H * 0.2, H * 0.36);
        var luz = s('ellipse', { cx: f1(ctr[0]), cy: f1(ctr[1]), rx: f1((cheio[0][0] - ctr[0]) * 1.2), ry: f1((g.P(X0, Z0 + RHO)[1] - ctr[1]) * 1.5), fill: 'url(#' + uid + '-luz)', class: 'pc-lim-luz' });
        var dentro = s('path', { d: caminho(cheio, true), class: 'pc-lim-dentro' + (reduz ? '' : ' pc-c-surge') });
        var paredeD = caminho(muro, false);
        var parede = s('path', { d: paredeD, class: 'pc-lim-parede' + (reduz ? '' : ' pc-lim-traca'), pathLength: 1 });
        var d1 = g.P(X0 + RHO * Math.cos(frente - gap), Z0 + RHO * Math.sin(frente - gap)), d2 = g.P(X0 + RHO * Math.cos(frente + gap), Z0 + RHO * Math.sin(frente + gap));
        var hp = Math.max(18, H * 0.075);
        var porta = s('path', { d: 'M' + f1(d1[0]) + ' ' + f1(d1[1]) + 'V' + f1(d1[1] - hp) + 'L' + f1(d2[0]) + ' ' + f1(d2[1] - hp) + 'V' + f1(d2[1]), class: 'pc-lim-porta' });
        var soleira = s('path', { d: 'M' + f1(d1[0]) + ' ' + f1(d1[1]) + 'L' + f1(d2[0]) + ' ' + f1(d2[1]), class: 'pc-lim-soleira' });
        var eixo = s('g', { class: 'pc-lim-eixo' + (reduz ? '' : ' pc-lim-sobe') },
          s('ellipse', { cx: f1(ctr[0]), cy: f1(ctr[1]), rx: 7, ry: 3, class: 'pc-lim-base' }),
          s('path', { d: 'M' + f1(ctr[0]) + ' ' + f1(ctr[1]) + 'V' + f1(ctr[1] - alto), class: 'pc-lim-haste' }),
          s('circle', { cx: f1(ctr[0]), cy: f1(ctr[1] - alto), r: 4.5, class: 'pc-lim-topo' }));
        svg.appendChild(luz); svg.appendChild(dentro); svg.appendChild(parede); svg.appendChild(soleira); svg.appendChild(porta); svg.appendChild(eixo);
        // os rótulos das partes (tocar escolhe a parte)
        var gr2 = s('g', { class: 'pc-lim-rots' }), rots = {};
        var lugar = {
          fora: (function () { var fx = X0 > WX / 2 ? 1.1 : WX - 1.1; return g.P(fx, 0.9); })(),
          limiar: [(d1[0] + d2[0]) / 2, Math.min(H - 4, Math.max(d1[1], d2[1]) + 16)],
          // dentro: um pouco à frente do centro e para o lado oposto ao de fora, sem cobrir o pé do eixo
          dentro: g.P(X0 + (X0 > WX / 2 ? -RHO * 0.12 : RHO * 0.12), Z0 + RHO * 0.36),
          centro: [ctr[0], ctr[1] - alto - 14]
        };
        ordem.forEach(function (id) {
          var pl = lugar[id];
          var anc = id === 'dentro' ? (X0 > WX / 2 ? 'end' : 'start') : 'middle';
          var t = s('text', { x: f1(pl[0]), y: f1(pl[1]), 'text-anchor': anc, class: 'pc-lim-rot pc-c-halo', 'data-p': id }, rotulo(id));
          t.addEventListener('click', function (ev) { ev.stopPropagation(); escolhe(id, true); });
          gr2.appendChild(t); rots[id] = t;
        });
        svg.appendChild(gr2);
        R2.luz = luz; R2.dentro = dentro; R2.parede = parede; R2.porta = porta; R2.rots = rots; R2.ctr = ctr;
      } else {
        svg.appendChild(s('text', { x: f1(W / 2), y: f1(g.yTop - 18), 'text-anchor': 'middle', class: 'pc-lim-dica pc-c-halo' }, 'Toque num ponto do plano'));
      }
      // tocar no plano abre (ou muda de lugar) o limiar
      svg.addEventListener('click', function (ev) {
        try {
          var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height;
          var w = g.inv(x, y);
          if (w[0] < 0 || w[0] > WX || w[1] < 0 || w[1] > WZ) return;
          abre(w[0], w[1]);
        } catch (e) {}
      });
      quadro.appendChild(svg);
      R = R2;
      fundos();
      posiciona(); pintaSel();
    }

    function abre(X, Z) {
      var novo = !aberto;
      fx0 = clamp(X / WX, 0, 1); fz0 = clamp(Z / WZ, 0, 1); aberto = true;
      desenha(); atualiza(); liga();
      U.anuncia(novo ? 'Nasceu um limiar. O plano se partiu em dentro e fora, e no centro subiu um eixo.' : 'O limiar mudou de lugar.');
    }

    // as marcas: fora do círculo, "atrai" puxa para o centro e "faz tremer" segura longe da parede e sacode
    function posiciona() {
      if (!R) return;
      var g = R.g, jit = trem * g.u * 0.8;
      R.marcas.forEach(function (m) {
        var X = m.X, Z = m.Z, dentro = false;
        if (aberto) {
          var dx = X - X0, dz = Z - Z0, d = Math.hypot(dx, dz);
          if (d < RHO * 1.02) dentro = true;
          else {
            var d2 = d * (1 - 0.45 * atrai), min = RHO * (1.1 + 0.55 * trem);
            d2 = Math.max(d2, min);
            X = X0 + dx / d * d2; Z = Z0 + dz / d * d2;
          }
        }
        var p = g.P(X, Z), ox = 0, oy = 0;
        if (jit > 0 && !dentro) {
          if (reduz) { ox = m.jx * jit * 2; oy = m.jy * jit; }
          else { ox = Math.sin(tempo * m.w + m.fx) * jit; oy = Math.cos(tempo * m.w * 1.3 + m.fy) * jit * 0.6; }
        }
        m.el.setAttribute('transform', 'translate(' + f1(p[0] + ox) + ' ' + f1(p[1] + oy) + ')');
        m.el.classList.toggle('pc-lim-in', dentro);
      });
      if (aberto && R.luz) {
        R.luz.setAttribute('opacity', (0.15 + 0.85 * atrai).toFixed(2));
        R.dentro.setAttribute('fill-opacity', (0.18 + 0.4 * atrai).toFixed(2));
        R.parede.setAttribute('stroke-width', (2 + 5 * trem).toFixed(1));
        R.porta.setAttribute('stroke-width', (2.2 + 3 * trem).toFixed(1));
      }
    }

    function escolhe(id, anuncia) {
      if (!partes[id]) return;
      sel = id; pintaSel(); atualiza();
      if (anuncia) U.anuncia(rotulo(id) + '. ' + partes[id].texto);
    }
    function pintaSel() {
      if (!R || !R.svg) return;
      R.svg.setAttribute('data-sel', aberto ? sel : '');
      if (R.rots) Object.keys(R.rots).forEach(function (id) { R.rots[id].classList.toggle('pc-lim-rot-sel', id === sel); });
      fundos();
    }
    function rotula() {
      if (R && R.rots) Object.keys(R.rots).forEach(function (id) { R.rots[id].textContent = rotulo(id); });
      fundos();
    }
    // cada rótulo ganha um fundo do tamanho dele, para as marcas do plano não cortarem o texto
    function fundos() {
      if (!R || !R.rots) return;
      Object.keys(R.rots).forEach(function (id) {
        try {
          var t = R.rots[id], b = t.getBBox(), f = R.fundos[id];
          if (!b || !(b.width > 0)) return;
          if (!f) {
            f = s('rect', { class: 'pc-lim-rot-f', rx: 4, 'aria-hidden': 'true' });
            f.addEventListener('click', function (ev) { ev.stopPropagation(); escolhe(id, true); });
            t.parentNode.insertBefore(f, t);
            R.fundos[id] = f;
          }
          f.setAttribute('x', f1(b.x - 5)); f.setAttribute('y', f1(b.y - 2));
          f.setAttribute('width', f1(b.width + 10)); f.setAttribute('height', f1(b.height + 4));
        } catch (e) { /* sem medida (fora da tela): fica sem fundo */ }
      });
    }
    function pintaPolos() {
      if (!leitura) return;
      var a = Math.round(trem * 100), b = Math.round(atrai * 100);
      leitura.textContent = polos.tr.titulo + ': ' + a + ' · ' + polos.fa.titulo + ': ' + b + '.' +
        (a >= 50 && b >= 50 ? ' Os dois subiram juntos: as marcas chegam perto, mas param longe da parede, tremendo.' : '');
      rTrem.setAttribute('aria-valuetext', String(a) + ' de 100');
      rAtrai.setAttribute('aria-valuetext', String(b) + ' de 100');
    }

    function atualiza() {
      try {
        instr.textContent = aberto
          ? 'Toque nas partes do lugar para ler o que cada uma é. Toque noutro ponto do plano para mudar o limiar de lugar.'
          : 'Toque num ponto do plano, ou use o botão, para abrir ali um limiar.';
        antes.hidden = aberto;
        depois.hidden = !aberto;
        polosCx.hidden = !aberto || !polos;
        fimB.hidden = !aberto;
        btPartes.forEach(function (b) {
          var id = b.getAttribute('data-p');
          b.setAttribute('aria-pressed', id === sel ? 'true' : 'false');
          b.textContent = rotulo(id);
        });
        U.limpa(parteTxt);
        var p = partes[sel];
        if (p && aberto) {
          var fp = fonteDe(dados, p.fonte);
          parteTxt.appendChild(h('div', { class: 'pc-lim-card' + (reduz ? '' : ' pc-c-sobe') },
            h('p', { class: 'pc-lim-ct' }, rotulo(sel)),
            rotulo(sel) !== p.titulo ? h('p', { class: 'pc-lim-cn' }, p.titulo) : null,
            h('p', { class: 'pc-lim-cx' }, p.texto),
            fp ? U.fonte(fp.titulo || 'fonte', fp.url) : null));
        }
        var exl = exCx.querySelector('.pc-lim-exl');
        if (exl) {
          U.limpa(exl);
          if (ex) {
            var fe = fonteDe(dados, ex.fonte);
            exl.appendChild(h('p', { class: 'pc-lim-exn' }, 'No exemplo, ' + ex.nome + ': ' + [ex.limiar ? 'o limiar é ' + ex.limiar : '', ex.centro ? 'o centro é ' + ex.centro : ''].filter(Boolean).join('; ') + '.'));
            if (fe) exl.appendChild(U.fonte(fe.titulo || 'fonte', fe.url));
            if (ex.no && porNo[ex.no] && A.focar) {
              var noX = ex.no;
              exl.appendChild(h('button', { type: 'button', class: 'pc-c-bt pc-lim-atlas', onclick: function () { try { A.focar({ no: noX }, 'unidade'); A.ir({ modo: 'atlas' }); } catch (e) {} } }, 'Ver no atlas: ' + (porNo[noX].curto || porNo[noX].titulo)));
            }
          }
        }
        pintaPolos();
        if (R && R.svg) R.svg.setAttribute('aria-label', aberto
          ? 'Um plano visto de cima com um limiar: uma linha em círculo com uma porta, dentro e fora, e um eixo de pé no centro. ' + (polos ? polos.tr.titulo + ' em ' + Math.round(trem * 100) + ', ' + polos.fa.titulo + ' em ' + Math.round(atrai * 100) + '. ' : '') + 'Desenho do Aprendiz.'
          : 'Um plano liso visto de cima, com marcas todas iguais. Desenho do Aprendiz.');
        raiz.classList.toggle('pc-lim-aberto', aberto);
      } catch (e) { if (window.console) console.warn('limiar:', e && e.message); }
    }

    // ---------- o tremor (só com movimento, com a cena na tela e com "faz tremer" acima de zero) ----------
    function precisa() { return !reduz && el.isConnected && vis && aberto && trem > 0; }
    function laco(ts) {
      if (!precisa()) { rodando = false; posiciona(); return; }
      var dt = ultimo ? Math.min(0.05, (ts - ultimo) / 1000) : 0;
      ultimo = ts; tempo += dt;
      posiciona();
      requestAnimationFrame(laco);
    }
    function liga() {
      if (rodando || !precisa()) return;
      rodando = true; ultimo = 0;
      requestAnimationFrame(laco);
    }

    U.aoMedir(raiz, function (w) { largo = w >= 720; raiz.classList.toggle('pc-largo', largo); });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenha(); });
    if (!reduz) U.aoVer(quadro, function (on) { vis = !!on; liga(); }, { uma: false, margem: '0px' });
    atualiza();

    // gêmeo em texto
    var linhas = ordem.map(function (id) { return [partes[id].titulo, partes[id].texto]; });
    if (polos) { linhas.push([polos.tr.titulo, polos.tr.texto]); linhas.push([polos.fa.titulo, polos.fa.texto]); }
    exemplos.forEach(function (x) { linhas.push(['Exemplo: ' + x.nome, [x.limiar ? 'limiar: ' + x.limiar : '', x.centro ? 'centro: ' + x.centro : ''].filter(Boolean).join('; ')]); });
    raiz.appendChild(U.tabela('Ver as partes e os polos em texto', ['Parte', 'O que é'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'O plano, a linha, a porta e o eixo são desenho do Aprendiz: uma planta em linha, sem altar, imagem ou rito de ninguém.'));
  });
})();
