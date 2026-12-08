// Cena "efervescencia" (U30, Com Durkheim): gente espalhada, cada pessoa na sua casa, cada uma no seu ritmo (os dias
// comuns). A pessoa arrasta o controle ou toca em "Juntar": as pessoas saem de casa e se reúnem numa roda, o pulso de
// cada uma vai acertando com o das outras até baterem juntas, e no centro aparece um emblema. Ao soltar, cada uma volta
// para a sua casa e leva com ela uma cópia pequena do emblema. Três momentos com texto e fonte: disperso, junto, depois.
// As pessoas, as casas e o emblema são desenho do Aprendiz. O emblema é uma forma geométrica inventada para a cena
// (um losango dentro de outro): não imita objeto, pintura nem símbolo de povo nenhum. A peça não inventa número:
// "gente" só diz quantas figuras desenhar.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "estados": [                                          (os três, cada um uma vez; estado sem texto ou sem fonte não entra)
//       { "id": "disperso", "titulo": "rótulo curto", "texto": "o que acontece neste momento", "fonte": "id" },
//       { "id": "junto", "titulo": "…", "texto": "…", "fonte": "id" },
//       { "id": "depois", "titulo": "…", "texto": "…", "fonte": "id" } ],
//     "gente": 36,                                          (opcional; de 20 a 60, padrão 36: quantas figuras)
//     "pergunta": "uma pergunta para o fim (opcional)"
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "estados": [ { "id": "disperso", "titulo": "Exemplo: os dias comuns", "texto": "Exemplo: cada um na sua casa.", "fonte": "s1" },
//                  { "id": "junto", "titulo": "Exemplo: a festa", "texto": "Exemplo: o grupo junto.", "fonte": "s1" },
//                  { "id": "depois", "titulo": "Exemplo: a volta", "texto": "Exemplo: o que fica.", "fonte": "s2" } ],
//     "gente": 36, "pergunta": "Exemplo: uma pergunta?" }
// Sem "disperso" e "junto" válidos, a peça não desenha nada (a casca a esconde); sem "depois", soltar volta ao disperso.
// Movimento reduzido: três quadros parados, trocados por três botões. Fora da tela, a animação para.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;
  var IDS = ['disperso', 'junto', 'depois'];

  function txt(v) { return v == null ? '' : String(v); }
  function limpaT(t, n) { return txt(t).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 700); }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function suave(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function f1(x) { return x.toFixed(1); }

  APRENDIZ.peca('efervescencia', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, reduz = !!U.reduz, uid = 'pc-ef-' + (++serie);

    // ---------- os três momentos ----------
    var E = {};
    try {
      (Array.isArray(args.estados) ? args.estados : []).forEach(function (x) {
        try {
          if (!x || IDS.indexOf(x.id) < 0 || E[x.id]) return;
          var t = limpaT(x.titulo, 80), tx = limpaT(x.texto, 900);
          if (!t || !tx || typeof x.fonte !== 'string' || !x.fonte) return;
          E[x.id] = { id: x.id, titulo: t, texto: tx, fonte: x.fonte };
        } catch (e) {}
      });
    } catch (e) { E = {}; }
    if (!E.disperso || !E.junto) return;
    var temDepois = !!E.depois;
    var N = typeof args.gente === 'number' && isFinite(args.gente) ? clamp(Math.round(args.gente), 20, 60) : 36;
    var pergunta = limpaT(args.pergunta, 300);

    // ---------- estado ----------
    var t = 0, alvo = 0, fila = [], juntou = false, vis = true, rodando = false, ultimo = 0, tempo = 0;
    var sorte = U.sorteio('efervescencia-' + N);
    var gente = [];
    for (var i = 0; i < N; i++) gente.push({ fase: sorte() * Math.PI * 2, atraso: sorte(), jx: sorte(), jy: sorte() });
    function estado() { return t >= 0.5 ? 'junto' : (juntou && temDepois ? 'depois' : 'disperso'); }

    // ---------- estrutura ----------
    var raiz = h('div', { class: 'pc-c pc-ef' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, limpaT(args.titulo, 120)));
    var quadro = h('div', { class: 'pc-c-quadro pc-ef-q' });
    var instr = h('p', { class: 'pc-c-instr' }, reduz
      ? 'Três momentos de um grupo. Use os botões para passar de um a outro.'
      : 'Arraste o controle, ou toque em “Juntar”: as pessoas saem de casa e se reúnem. Depois, solte.');
    var painel = h('div', { class: 'pc-c-painel pc-ef-painel' });
    var g = h('div', { class: 'pc-c-g' }, instr, quadro, painel);
    raiz.appendChild(g);
    el.appendChild(raiz);

    // controles
    var rangeId = uid + '-r';
    var range = h('input', { type: 'range', id: rangeId, class: 'pc-c-range', min: 0, max: 100, step: 1, value: 0 });
    range.addEventListener('input', function () { t = clamp((+range.value || 0) / 100, 0, 1); alvo = t; fila = []; if (t >= 0.9) juntou = true; pinta(); liga(); });
    var btJunta = h('button', { type: 'button', class: 'pc-c-bt pc-ef-pri', onclick: function () { if (t >= 0.5) { alvo = 0; fila = []; } else { alvo = 1; fila = []; } liga(); } }, 'Juntar');
    var btDeNovo = h('button', { type: 'button', class: 'pc-c-bt', hidden: true, onclick: function () { juntou = false; t = 0; alvo = 0; fila = []; pinta(); U.anuncia('De volta ao começo: ' + E.disperso.titulo + '.'); } }, 'Recomeçar');
    var passos = h('div', { class: 'pc-ef-passos', role: 'group', 'aria-label': 'Os três momentos' });
    var btPassos = IDS.filter(function (id) { return E[id]; }).map(function (id, k) {
      var b = h('button', { type: 'button', class: 'pc-ef-passo', 'aria-pressed': 'false' },
        h('span', { class: 'pc-ef-passo-n num', 'aria-hidden': 'true' }, String(k + 1)), h('span', { class: 'pc-ef-passo-t' }, E[id].titulo));
      b.addEventListener('click', function () { vaiPara(id); });
      passos.appendChild(b);
      return { id: id, b: b };
    });
    var ctlRange = h('div', { class: 'pc-ef-r' },
      h('label', { for: rangeId, class: 'pc-ef-rl' }, h('span', null, 'Cada um na sua casa'), h('span', null, 'Todos juntos')), range);
    var texto = h('div', { class: 'pc-ef-txt', 'aria-live': 'polite' });
    painel.appendChild(passos);
    if (!reduz) { painel.appendChild(ctlRange); painel.appendChild(h('div', { class: 'pc-c-ctl' }, btJunta, btDeNovo)); }
    else painel.appendChild(h('div', { class: 'pc-c-ctl' }, btDeNovo));
    painel.appendChild(texto);

    function vaiPara(id) {
      if (id === 'disperso') { juntou = false; fila = []; alvo = 0; if (reduz) t = 0; }
      else if (id === 'junto') { fila = []; alvo = 1; if (reduz) { t = 1; juntou = true; } }
      else if (id === 'depois') {
        if (reduz) { t = 0; juntou = true; alvo = 0; }
        else if (juntou) { alvo = 0; fila = []; }
        else { alvo = 1; fila = [0]; }
      }
      pinta(); liga();
    }

    // ---------- o desenho ----------
    var R = null, larg = 0;
    function desenha() {
      U.limpa(quadro); R = null;
      if (!(larg > 60)) return;
      var W = larg, H = Math.round(largo ? clamp(W * 0.6, 300, 470) : clamp(W * 1.02, 300, 440));
      var cx = W / 2, cy = H / 2, RR = Math.min(W, H) * 0.31;
      var u = clamp(Math.min(W, H) / 52, 5, 9);
      var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'pc-ef-svg', role: 'img', 'aria-label': '' });
      var defs = s('defs');
      var gr = s('radialGradient', { id: uid + '-luz' });
      gr.appendChild(s('stop', { offset: '0', class: 'pc-ef-s', 'stop-opacity': '0.45' }));
      gr.appendChild(s('stop', { offset: '1', class: 'pc-ef-s', 'stop-opacity': '0' }));
      defs.appendChild(gr);
      svg.appendChild(defs);
      svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, class: 'pc-ef-chao' }));

      // as casas: uma grade com folga, sorteada sempre igual, longe do meio onde a roda se forma
      var r = U.sorteio('ef-casas-' + N + '-' + W + 'x' + H);
      var cols = Math.ceil(Math.sqrt(N * 2.1 * W / H)), rows = Math.ceil(N * 2.1 / cols);
      var cw = (W - 4 * u) / cols, ch = (H - 6 * u) / rows, cand = [], perto = [];
      for (var a = 0; a < rows; a++) for (var b = 0; b < cols; b++) {
        var x = 2 * u + cw * (b + 0.5) + (r() - 0.5) * cw * 0.45, y = 3.4 * u + ch * (a + 0.5) + (r() - 0.5) * ch * 0.4;
        var d = Math.hypot(x - cx, y - cy);
        (d > RR * 1.18 ? cand : perto).push({ x: x, y: y, k: r(), d: d });
      }
      cand.sort(function (p, q) { return p.k - q.k; });
      perto.sort(function (p, q) { return q.d - p.d; });   // se faltar casa fora da roda, as mais longe do meio
      var casas = cand.concat(perto).slice(0, N);
      var gCasas = s('g', { class: 'pc-ef-casas' }), gLuz = s('g'), gGente = s('g', { class: 'pc-ef-gente' });
      var luz = s('circle', { cx: f1(cx), cy: f1(cy), r: f1(RR * 1.05), fill: 'url(#' + uid + '-luz)', class: 'pc-ef-luz' });
      var onda = s('circle', { cx: f1(cx), cy: f1(cy), r: f1(RR * 0.4), class: 'pc-ef-onda' });
      var e1 = RR * 0.3, e2 = e1 * 0.46;
      var emb = s('g', { class: 'pc-ef-emb' },
        s('path', { d: 'M' + f1(cx) + ' ' + f1(cy - e1) + 'L' + f1(cx + e1) + ' ' + f1(cy) + 'L' + f1(cx) + ' ' + f1(cy + e1) + 'L' + f1(cx - e1) + ' ' + f1(cy) + 'Z', class: 'pc-ef-emb-f' }),
        s('path', { d: 'M' + f1(cx) + ' ' + f1(cy - e2) + 'L' + f1(cx + e2) + ' ' + f1(cy) + 'L' + f1(cx) + ' ' + f1(cy + e2) + 'L' + f1(cx - e2) + ' ' + f1(cy) + 'Z', class: 'pc-ef-emb-d' }));
      gLuz.appendChild(luz); gLuz.appendChild(onda); gLuz.appendChild(emb);
      var P = gente.map(function (p, k) {
        var c = casas[k] || { x: cx, y: cy };
        gCasas.appendChild(s('path', { d: 'M' + f1(c.x - 1.35 * u) + ' ' + f1(c.y + 1.45 * u) + 'V' + f1(c.y - 0.35 * u) + 'L' + f1(c.x) + ' ' + f1(c.y - 1.75 * u) + 'L' + f1(c.x + 1.35 * u) + ' ' + f1(c.y - 0.35 * u) + 'V' + f1(c.y + 1.45 * u) + 'Z', class: 'pc-ef-casa' }));
        var ang = -Math.PI / 2 + k * 2 * Math.PI / N;
        var fig = s('g', { class: 'pc-ef-p' },
          s('path', { d: 'M' + f1(-0.72 * u) + ' ' + f1(1.05 * u) + 'Q' + f1(-0.72 * u) + ' ' + f1(-0.2 * u) + ' 0 ' + f1(-0.2 * u) + 'Q' + f1(0.72 * u) + ' ' + f1(-0.2 * u) + ' ' + f1(0.72 * u) + ' ' + f1(1.05 * u) + 'Z', class: 'pc-ef-corpo' }),
          s('circle', { cx: 0, cy: f1(-0.82 * u), r: f1(0.5 * u), class: 'pc-ef-cabeca' }));
        var mini = s('path', { d: 'M0 ' + f1(-2.45 * u) + 'l' + f1(0.55 * u) + ' ' + f1(0.55 * u) + 'l' + f1(-0.55 * u) + ' ' + f1(0.55 * u) + 'l' + f1(-0.55 * u) + ' ' + f1(-0.55 * u) + 'Z', class: 'pc-ef-mini' });
        var gp = s('g', null, fig, mini);
        gGente.appendChild(gp);
        return { casa: c, roda: { x: cx + Math.cos(ang) * RR, y: cy + Math.sin(ang) * RR * (H < W ? 0.92 : 1) }, g: gp, fig: fig, mini: mini };
      });
      svg.appendChild(gCasas); svg.appendChild(gLuz); svg.appendChild(gGente);
      quadro.appendChild(svg);
      R = { svg: svg, P: P, luz: luz, onda: onda, emb: emb, cx: cx, cy: cy, RR: RR, u: u };
      pinta();
    }

    // um quadro da animação (ou o quadro parado, com movimento reduzido)
    function quadroT() {
      if (!R) return;
      var sync = suave(0.35, 0.95, t), ev = suave(0.55, 0.95, t);
      var w = Math.PI * 2 * 1.1, amp = 0.05 + 0.11 * sync;
      var levam = juntou && temDepois ? clamp(1 - t / 0.5, 0, 1) : 0;
      R.P.forEach(function (p, k) {
        var gi = gente[k];
        var tk = clamp((t - gi.atraso * 0.3) / 0.7, 0, 1), e = tk * tk * (3 - 2 * tk);
        var x = p.casa.x + (p.roda.x - p.casa.x) * e, y = p.casa.y + (p.roda.y - p.casa.y) * e;
        var fase = reduz ? 0 : w * tempo + gi.fase * (1 - sync);
        var sn = Math.sin(fase), k2 = reduz ? 1 : 1 + amp * sn, pulo = reduz ? 0 : R.u * 0.45 * sync * Math.max(0, sn);
        p.g.setAttribute('transform', 'translate(' + f1(x) + ' ' + f1(y - pulo) + ')');
        p.fig.setAttribute('transform', 'scale(' + k2.toFixed(3) + ')');
        p.mini.setAttribute('opacity', levam.toFixed(2));
      });
      R.emb.setAttribute('opacity', Math.max(ev, juntou && temDepois ? 0.22 : 0).toFixed(2));
      R.luz.setAttribute('opacity', (ev * 0.9).toFixed(2));
      if (reduz) {
        R.onda.setAttribute('opacity', (ev * 0.5).toFixed(2));
        R.onda.setAttribute('r', f1(R.RR * 0.7));
      } else {
        var ciclo = ((w * tempo) / (Math.PI * 2)) % 1;
        R.onda.setAttribute('r', f1(R.RR * (0.35 + 0.65 * ciclo)));
        R.onda.setAttribute('opacity', (sync * sync * (1 - ciclo) * 0.7).toFixed(2));
      }
    }

    var estAnt = null;
    function pinta() {
      try {
        if (t >= 0.9) juntou = true;
        quadroT();
        var est = estado();
        range.value = String(Math.round(t * 100));
        range.setAttribute('aria-valuetext', E[est].titulo);
        btJunta.textContent = t >= 0.5 || (alvo === 1 && t > 0) ? 'Soltar' : 'Juntar';
        btDeNovo.hidden = !juntou;
        btPassos.forEach(function (x) { x.b.setAttribute('aria-pressed', x.id === est ? 'true' : 'false'); });
        raiz.classList.toggle('pc-ef-juntos', est === 'junto');
        if (R) R.svg.setAttribute('aria-label', est === 'junto'
          ? N + ' pessoas juntas numa roda, batendo no mesmo ritmo, com um emblema no centro. Desenho do Aprendiz.'
          : est === 'depois'
            ? N + ' pessoas de volta às suas casas, cada uma com uma cópia pequena do emblema. Desenho do Aprendiz.'
            : N + ' pessoas espalhadas, cada uma na sua casa e no seu ritmo. Desenho do Aprendiz.');
        if (est !== estAnt) {
          var x = E[est], fo = fonteDe(dados, x.fonte);
          U.limpa(texto);
          texto.appendChild(h('div', { class: 'pc-ef-card' + (reduz || estAnt === null ? '' : ' pc-c-sobe') },
            h('p', { class: 'pc-c-k' }, (IDS.filter(function (id) { return E[id]; }).indexOf(est) + 1) + ' de ' + btPassos.length),
            h('p', { class: 'pc-ef-tt' }, x.titulo),
            h('p', { class: 'pc-ef-tx' }, x.texto),
            fo ? U.fonte(fo.titulo || 'fonte', fo.url) : null,
            est === 'depois' && pergunta ? h('p', { class: 'pc-ef-perg' }, h('span', { class: 'pc-c-k' }, 'Para pensar'), h('span', { class: 'pc-ef-perg-t' }, pergunta)) : null));
          if (estAnt !== null) U.anuncia(x.titulo + '. ' + x.texto);
          estAnt = est;
        }
      } catch (e) { if (window.console) console.warn('efervescencia:', e && e.message); }
    }

    // ---------- o laço da animação (só com movimento e com a cena na tela) ----------
    // fora da tela o pulso para, mas a roda que se forma ou se desfaz termina o caminho
    function precisa() { return el.isConnected && (vis || t !== alvo || fila.length > 0); }
    function laco(ts) {
      if (!precisa()) { rodando = false; return; }
      var dt = ultimo ? Math.min(0.05, (ts - ultimo) / 1000) : 0;
      ultimo = ts; tempo += dt;
      if (t !== alvo) {
        var passo = 0.55 * dt;
        t = Math.abs(alvo - t) <= passo ? alvo : t + (alvo > t ? passo : -passo);
        if (t === alvo && fila.length) alvo = fila.shift();
        pinta();
      } else if (vis) quadroT();
      requestAnimationFrame(laco);
    }
    function liga() {
      if (reduz) { pinta(); return; }
      if (rodando || !precisa()) return;
      rodando = true; ultimo = 0;
      requestAnimationFrame(laco);
    }

    var largo = false;
    U.aoMedir(raiz, function (w) { largo = w >= 720; raiz.classList.toggle('pc-largo', largo); });
    U.aoMedir(quadro, function (w) { larg = w - 2; desenha(); });
    if (!reduz) U.aoVer(quadro, function (on) { vis = !!on; if (vis) liga(); }, { uma: false, margem: '0px' });
    pinta(); liga();

    // gêmeo em texto
    raiz.appendChild(U.tabela('Ver os três momentos em texto', ['Momento', 'O que acontece'],
      IDS.filter(function (id) { return E[id]; }).map(function (id) { return [E[id].titulo, E[id].texto]; }).concat(pergunta ? [['Para pensar', pergunta]] : [])));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'As pessoas, as casas e o emblema são desenho do Aprendiz. O emblema é uma forma inventada para a cena: não é símbolo de povo nenhum.'));
  });
})();
