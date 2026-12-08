// Peça genérica "linha-do-episodio" (volta 4, o verbete de episódio): o começo, o meio e o fim de um episódio no
// tempo (uma guerra, uma conquista, uma viagem, uma revolução), com os lados que contam embaixo.
// A peça só arruma o que chega pelos args e pelas afirmações do verbete; não escreve data nem fato nenhum.
//
// args (contrato do verbete, rascunho/aprendiz-v4/CONTRATO.md, 3.8):
//   { "de": ano, "ate": ano,                                       (anos com sinal: -44 é 44 a.C.)
//     "marcos": [ { "ano": 1099, "data": "15 de julho" (opcional), "titulo": "até 60 letras",
//                   "afirma": "id de afirmação" (opcional), "no": "id de ponto" (opcional) } ],   (3 a 12, em ordem)
//     "lados": [ { "titulo": "Os cronistas latinos", "afirma": ["ids de afirmação"] } ] (opcional) }
// dados: { atlas, verbete } (numa unidade, { atlas, unidade }).
//
// No computador: a linha do tempo deitada na largura toda, de "de" a "ate", com os marcos numerados e o título de
// cada um; ao lado (ou embaixo, se a peça for estreita para isso), o marco escolhido, com a afirmação, o grau e a
// fonte. Setas, Home e End andam entre os marcos. "Ver em texto" abre a tabela com tudo.
// No celular: a linha em pé, um marco embaixo do outro, cada um com o "de onde vem" recolhido.
// Embaixo, nos dois: "Cada lado conta", um cartão por lado, com as afirmações dele (lado a lado no computador).
// Anos repetidos ou um episódio de um ano só: os marcos ficam em espaços iguais (a peça avisa).
// Movimento reduzido: a linha não se desenha aos poucos. Com menos de 2 marcos, a peça some.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  function txt(v) { return v == null ? '' : String(v); }
  function base(d) { return (d && (d.verbete || d.unidade)) || null; }
  function por(lista, id) {
    if (!id || !Array.isArray(lista)) return null;
    for (var i = 0; i < lista.length; i++) if (lista[i] && lista[i].id === id) return lista[i];
    return null;
  }
  var ROT_GRAU = { media: 'conferido em parte', baixa: 'de memória, sem fonte conferida' };
  function rotTipo(a) {
    if (a.tipo === 'tradicao') return 'A tradição conta';
    if (a.tipo === 'leitura') return 'Leitura';
    if (a.tipo === 'disputa') return 'Em discussão';
    return 'Fato';
  }
  function deOnde(U, d, a) {
    var h = U.h, v = base(d);
    var f = por(v && v.fontes, a.fonte);
    var quem = txt(a.de_quem);
    var partes = [h('span', { class: 'pc-v4-tipo' }, rotTipo(a) + (quem ? ' · ' + quem : ''))];
    if (a.certeza === 'media' || a.certeza === 'baixa') partes.push(h('span', { class: 'selo ' + a.certeza }, ROT_GRAU[a.certeza]));
    if (a.ressalva && a.certeza !== 'alta') partes.push(h('span', { class: 'ressalva' }, txt(a.ressalva)));
    if (f) partes.push(h('span', { class: 'pc-v4-fonte' }, 'Fonte: ', U.link(txt(f.titulo) || 'fonte', f.url)));
    return h('p', { class: 'pc-v4-de' }, partes);
  }
  /** a afirmação inteira: o texto, os lados de uma disputa e a linha "de onde vem" */
  function afirmacaoEl(U, d, a) {
    var h = U.h, caixa = h('div', { class: 'pc-v4-af' });
    if (a.texto) caixa.appendChild(h('p', { class: 'pc-v4-af-t' }, txt(a.texto)));
    if (a.tipo === 'disputa' && Array.isArray(a.lados) && a.lados.length) {
      var v = base(d);
      caixa.appendChild(h('ul', { class: 'pc-v4-lados' }, a.lados.filter(function (l) { return l && l.texto; }).map(function (l) {
        var f = por(v && v.fontes, l.fonte);
        return h('li', null, h('span', null, txt(l.texto)), l.de_quem ? h('span', { class: 'pc-v4-tipo' }, ' · ' + txt(l.de_quem)) : null,
          f ? h('span', { class: 'pc-v4-fonte' }, ' · ', U.link(txt(f.titulo) || 'fonte', f.url)) : null);
      })));
    }
    caixa.appendChild(deOnde(U, d, a));
    return caixa;
  }
  function noDe(d, id) {
    var nos = d && d.atlas && d.atlas.nos;
    if (!id || !Array.isArray(nos)) return null;
    for (var i = 0; i < nos.length; i++) if (nos[i] && nos[i].id === id) return nos[i];
    return null;
  }
  function linkNo(U, n) {
    return U.h('a', { class: 'pc-v4-no', href: '#/p/' + n.id, 'data-dominio': n.dominio || null, 'aria-label': 'Abrir o ponto ' + txt(n.titulo) },
      U.glifo(n.dominio || 'circulo'), U.h('span', null, txt(n.curto || n.titulo)));
  }
  function fase(i, n) { return i === 0 ? 'começo' : i === n - 1 ? 'fim' : 'meio'; }
  function largTexto(t, tam) { return String(t).length * tam * 0.55; }
  function marcasDe(a, b, px) {
    var out = [], span = b - a;
    if (!(span > 0)) return out;
    var alvo = Math.max(2, Math.floor(px / 110)), cru = span / alvo;
    var p10 = Math.pow(10, Math.floor(Math.log(cru) / Math.LN10)), passo = p10;
    [1, 2, 5, 10].some(function (m) { if (p10 * m >= cru) { passo = p10 * m; return true; } return false; });
    passo = Math.max(1, passo);
    for (var v = Math.ceil(a / passo) * passo; v <= b; v += passo) out.push(v === 0 ? 1 : v);
    return out;
  }

  APRENDIZ.peca('linha-do-episodio', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, reduz = !!U.reduz;
    var v = base(dados);
    var marcos = [];
    (Array.isArray(args.marcos) ? args.marcos : []).slice(0, 12).forEach(function (m) {
      try {
        if (!m || typeof m !== 'object' || !isFinite(m.ano) || !txt(m.titulo).trim()) return;
        marcos.push({ ano: Math.round(+m.ano), data: txt(m.data).trim(), titulo: txt(m.titulo).trim(), af: por(v && v.afirmacoes, m.afirma), no: noDe(dados, m.no) });
      } catch (e) { /* um marco estragado não derruba a linha */ }
    });
    marcos = marcos.map(function (m, i) { m.i0 = i; return m; }).sort(function (a, b) { return a.ano - b.ano || a.i0 - b.i0; });
    if (marcos.length < 2) return;
    var N = marcos.length;
    var lados = [];
    (Array.isArray(args.lados) ? args.lados : []).slice(0, 6).forEach(function (l) {
      try {
        if (!l || !txt(l.titulo).trim()) return;
        var afs = (Array.isArray(l.afirma) ? l.afirma : []).map(function (id) { return por(v && v.afirmacoes, id); }).filter(Boolean);
        if (afs.length) lados.push({ titulo: txt(l.titulo).trim(), afs: afs });
      } catch (e) { /* segue */ }
    });
    var de = isFinite(args.de) ? Math.round(+args.de) : marcos[0].ano;
    var ate = isFinite(args.ate) ? Math.round(+args.ate) : marcos[N - 1].ano;
    de = Math.min(de, marcos[0].ano); ate = Math.max(ate, marcos[N - 1].ano);
    var repetidos = marcos.some(function (m, i) { return i > 0 && m.ano === marcos[i - 1].ano; });
    var iguais = repetidos || ate - de < 1;
    var atual = 0;
    function quando(m) {
      if (!m.data) return U.ano(m.ano);
      return m.data.indexOf(String(Math.abs(m.ano))) >= 0 ? m.data : m.data + ' de ' + U.ano(m.ano);
    }
    var faixa = de === ate ? U.ano(de) : U.ano(de) + ' a ' + U.ano(ate);

    var raiz = h('div', { class: 'pc-c pc-lep' + (reduz ? ' pc-reduz' : '') });
    var instr = h('p', { class: 'pc-c-instr' });
    raiz.appendChild(instr);

    // ---------- computador: a linha deitada e o painel do marco ----------
    var grade = h('div', { class: 'pc-lep-g' });
    var palco = h('div', { class: 'pc-lep-palco', tabindex: '0', role: 'group', 'aria-roledescription': 'linha do tempo',
      'aria-label': 'Linha do tempo do episódio, de ' + faixa + ', com ' + N + ' marcos. Setas andam entre eles.' });
    var painel = h('div', { class: 'pc-lep-painel', 'aria-live': 'polite' });
    grade.appendChild(palco);
    grade.appendChild(painel);
    raiz.appendChild(grade);
    var gemeo = U.tabela('Ver em texto', ['Quando', 'O que aconteceu', 'De onde vem'], marcos.map(function (m) {
      var de2 = m.af ? rotTipo(m.af) + (m.af.de_quem ? ' · ' + m.af.de_quem : '') + (m.af.certeza === 'media' || m.af.certeza === 'baixa' ? ' (' + ROT_GRAU[m.af.certeza] + ')' : '') : '';
      return [quando(m), m.titulo + (m.af && m.af.texto ? '. ' + m.af.texto : ''), de2];
    }));
    gemeo.classList.add('pc-lep-gemeo');
    raiz.appendChild(gemeo);

    // ---------- celular: a linha em pé ----------
    var lista = h('ol', { class: 'pc-lep-lista', 'aria-label': 'Começo, meio e fim, de ' + faixa });
    marcos.forEach(function (m, i) {
      try {
        var corpo = h('div', { class: 'pc-lep-l-corpo' },
          h('p', { class: 'pc-lep-l-tit' }, m.titulo),
          i === 0 || i === N - 1 ? h('span', { class: 'pc-lep-fase' }, fase(i, N)) : null);
        if (m.af) corpo.appendChild(h('details', { class: 'pc-lep-l-det' }, h('summary', null, 'De onde vem'), afirmacaoEl(U, dados, m.af)));
        if (m.no) corpo.appendChild(linkNo(U, m.no));
        lista.appendChild(h('li', { class: 'pc-lep-l', 'data-fase': fase(i, N) },
          h('span', { class: 'pc-lep-l-n num', 'aria-hidden': 'true' }, String(i + 1)),
          h('p', { class: 'pc-lep-l-ano num' }, quando(m)), corpo));
      } catch (e) { /* segue */ }
    });
    raiz.appendChild(lista);

    // ---------- os lados ----------
    if (lados.length) {
      var caixaLados = h('div', { class: 'pc-lep-lados' }, h('p', { class: 'pc-c-k' }, lados.length === 1 ? 'Quem conta' : 'Cada lado conta'));
      var gradeL = h('div', { class: 'pc-lep-lados-g' });
      lados.forEach(function (l) {
        try {
          var c = h('section', { class: 'pc-lep-lado' }, h('p', { class: 'pc-lep-lado-t' }, l.titulo));
          l.afs.forEach(function (a) { try { c.appendChild(afirmacaoEl(U, dados, a)); } catch (e) { /* segue */ } });
          gradeL.appendChild(c);
        } catch (e) { /* segue */ }
      });
      caixaLados.appendChild(gradeL);
      raiz.appendChild(caixaLados);
    }
    el.appendChild(raiz);

    // ---------- desenho ----------
    var W = 0, alvos = [], hastes = [];
    function desenha() {
      if (!W) return;
      try {
        var R = W >= 900 ? 3 : 2, LH = 40, TOPO = 8;
        var X0 = 26, X1 = W - 26, PW = Math.max(60, X1 - X0);
        // posições: na escala do tempo, com um mínimo entre vizinhos; em espaços iguais se os anos se repetem
        var xs = marcos.map(function (m, i) { return X0 + (iguais ? (N === 1 ? 0.5 : i / (N - 1)) : (m.ano - de) / (ate - de)) * PW; });
        var GAP = 28;
        for (var i = 1; i < N; i++) xs[i] = Math.max(xs[i], xs[i - 1] + GAP);
        if (xs[N - 1] > X1) { xs[N - 1] = X1; for (i = N - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - GAP); }
        if (xs[0] < X0) xs[0] = X0;
        // a largura de verdade de cada rótulo, medida num desenho escondido (a estimativa só vale se a medida falhar)
        var tmp = s('svg', { class: 'pc-lep-svg pc-lep-medida', width: 10, height: 10, 'aria-hidden': 'true' });
        palco.appendChild(tmp);
        function mede(t, cls, tam) {
          try { var e = s('text', { class: cls }, t); tmp.appendChild(e); var l = e.getComputedTextLength(); tmp.removeChild(e); if (l > 0) return l; } catch (e2) { /* estimativa */ }
          return largTexto(t, tam);
        }
        // rótulos: o ano e o título, em até R fileiras, sem se encostar; quem não cabe fica só com o número
        var fim = []; for (i = 0; i < R; i++) fim.push(-1e9);
        var rot = marcos.map(function (m, k) {
          var t = m.titulo, ano = quando(m);
          var max = Math.min(300, W * 0.36);
          var w = Math.min(max, Math.max(mede(t, 'pc-lep-tit', 13), mede(ano, 'pc-lep-ano num', 11.5)));
          var dir = xs[k] + w + 4 <= X1 + 20;
          var a0 = dir ? xs[k] - 6 : xs[k] - w - 4, a1 = dir ? xs[k] + w + 4 : xs[k] + 6;
          var fila = -1;
          for (var r = 0; r < R && fila < 0; r++) if (fim[r] + 12 <= a0) fila = r;
          if (fila < 0) return null;
          fim[fila] = a1;
          return { fila: fila, dir: dir, w: w, ano: ano, t: t };
        });
        palco.removeChild(tmp);
        // só as fileiras usadas ocupam altura
        R = Math.max(1, 1 + Math.max.apply(null, rot.map(function (r) { return r ? r.fila : 0; })));
        var eixoY = TOPO + R * LH + 22;
        var H = eixoY + 70;
        var svg = s('svg', { class: 'pc-lep-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' });
        // fases: um traço sob o eixo do primeiro ao último marco, partido em começo, meio e fim
        var fy = eixoY + 46;
        var xa = xs[0], xb = xs[N - 1];
        if (xb - xa > 40) {
          var t1 = xa + (xb - xa) / 3, t2 = xa + 2 * (xb - xa) / 3;
          svg.appendChild(s('path', { class: 'pc-lep-fase-l', d: 'M' + xa + ' ' + (fy - 6) + 'V' + fy + 'H' + (t1 - 3) + 'M' + (t1 + 3) + ' ' + fy + 'H' + (t2 - 3) + 'M' + (t2 + 3) + ' ' + fy + 'H' + xb + 'V' + (fy - 6) }));
          [['começo', xa, 'start'], ['meio', (t1 + t2) / 2, 'middle'], ['fim', xb, 'end']].forEach(function (f) {
            svg.appendChild(s('text', { class: 'pc-lep-fase-t', x: f[1], y: fy + 14, 'text-anchor': f[2] }, f[0]));
          });
        }
        // eixo e anos
        var eixo = s('line', { class: 'pc-lep-eixo', x1: X0 - 14, x2: X1 + 14, y1: eixoY, y2: eixoY });
        if (!reduz) { eixo.style.setProperty('--pc-len', String(PW + 28)); eixo.classList.add('pc-lep-traca'); }
        svg.appendChild(eixo);
        if (!iguais) {
          var px = function (ano) { return X0 + (ano - de) / (ate - de) * PW; };
          marcasDe(de, ate, PW).forEach(function (m) {
            var x = px(m);
            svg.appendChild(s('line', { class: 'pc-lep-grade', x1: x, x2: x, y1: eixoY - 4, y2: eixoY + 4 }));
            svg.appendChild(s('text', { class: 'pc-lep-marca num', x: x, y: eixoY + 30, 'text-anchor': 'middle' }, m === 1 ? 'ano 1' : U.ano(m)));
          });
        }
        // marcos
        alvos = []; hastes = [];
        // as hastes ficam por baixo de todos os rótulos (o rótulo tem um halo da cor do fundo e interrompe a haste)
        var camHastes = s('g', { class: 'pc-lep-hastes' });
        svg.appendChild(camHastes);
        marcos.forEach(function (m, k) {
          try {
            var x = xs[k], r = rot[k];
            var g = s('g', { class: 'pc-lep-m' + (k === atual ? ' sel' : ''), 'data-i': String(k), 'data-fase': fase(k, N) });
            if (!reduz) g.style.setProperty('animation-delay', Math.round(150 + k * Math.min(90, 700 / N)) + 'ms');
            if (r) {
              var ly = TOPO + (R - 1 - r.fila) * LH;
              var hs = s('line', { class: 'pc-lep-haste' + (k === atual ? ' sel' : ''), 'data-i': String(k), x1: x, x2: x, y1: ly + 6, y2: eixoY - 12 });
              camHastes.appendChild(hs); hastes.push(hs);
              var tx = r.dir ? x + 6 : x - 6, an = r.dir ? 'start' : 'end';
              g.appendChild(s('text', { class: 'pc-lep-ano num pc-c-halo', x: tx, y: ly + 11, 'text-anchor': an }, r.ano));
              var tt = s('text', { class: 'pc-lep-tit pc-c-halo', x: tx, y: ly + 27, 'text-anchor': an }, r.t);
              g.appendChild(tt);
              r.tt = tt;
            } else if (iguais) {
              g.appendChild(s('text', { class: 'pc-lep-ano num', x: x, y: eixoY + 30, 'text-anchor': 'middle' }, U.ano(m.ano)));
            }
            g.appendChild(s('circle', { class: 'pc-lep-alvo', cx: x, cy: eixoY, r: 20 }));
            g.appendChild(s('circle', { class: 'pc-lep-c', cx: x, cy: eixoY, r: 11 }));
            g.appendChild(s('text', { class: 'pc-lep-n num', x: x, y: eixoY + 4, 'text-anchor': 'middle' }, String(k + 1)));
            svg.appendChild(g);
            alvos.push(g);
          } catch (e) { /* segue */ }
        });
        var velho = palco.querySelector('svg');
        if (velho) palco.replaceChild(svg, velho); else palco.appendChild(svg);
        // título que passou da largura reservada: corta com reticências (o inteiro fica no painel e no texto)
        rot.forEach(function (r) {
          if (!r || !r.tt) return;
          try {
            var lim = r.w + 2, t = r.t;
            while (r.tt.getComputedTextLength() > lim && t.length > 8) { t = t.slice(0, -2); r.tt.textContent = t.replace(/[\s,.;:]+$/, '') + '…'; }
          } catch (e) { /* segue com o inteiro */ }
        });
      } catch (e) { if (window.console) console.warn('linha-do-episodio:', e && e.message); }
    }

    function poePainel() {
      U.limpa(painel);
      var m = marcos[atual];
      painel.appendChild(h('p', { class: 'pc-c-k' }, 'Marco ' + (atual + 1) + ' de ' + N + ' · ' + fase(atual, N)));
      painel.appendChild(h('p', { class: 'pc-lep-p-quando num' }, quando(m)));
      painel.appendChild(h('p', { class: 'pc-lep-p-tit' }, m.titulo));
      if (m.af) { try { painel.appendChild(afirmacaoEl(U, dados, m.af)); } catch (e) { /* segue */ } }
      if (m.no) painel.appendChild(linkNo(U, m.no));
      painel.appendChild(h('div', { class: 'pc-c-ctl' },
        h('button', { type: 'button', class: 'pc-c-bt', disabled: atual === 0, onclick: function () { vai(atual - 1, true); } }, h('span', { 'aria-hidden': 'true' }, '‹ '), 'Anterior'),
        h('button', { type: 'button', class: 'pc-c-bt pc-c-bt-pri', disabled: atual === N - 1, onclick: function () { vai(atual + 1, true); } }, 'Próximo', h('span', { 'aria-hidden': 'true' }, ' ›'))));
    }
    function vai(i, falar) {
      if (i < 0 || i >= N) return;
      atual = i;
      alvos.concat(hastes).forEach(function (g) { g.classList.toggle('sel', +g.getAttribute('data-i') === atual); });
      poePainel();
      if (falar) U.anuncia('Marco ' + (i + 1) + ' de ' + N + ', ' + quando(marcos[i]) + ': ' + marcos[i].titulo);
    }
    palco.addEventListener('click', function (ev) {
      var g = ev.target && ev.target.closest ? ev.target.closest('.pc-lep-m') : null;
      if (g) vai(+g.getAttribute('data-i'), true);
    });
    palco.addEventListener('keydown', function (ev) {
      var k = ev.key, alvo = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') alvo = Math.min(N - 1, atual + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowUp') alvo = Math.max(0, atual - 1);
      else if (k === 'Home') alvo = 0;
      else if (k === 'End') alvo = N - 1;
      if (alvo < 0) return;
      ev.preventDefault();
      vai(alvo, true);
    });

    poePainel();
    function poeInstr(largo) {
      instr.textContent = 'De ' + faixa + ', em ' + N + ' marcos.' + (iguais ? ' Os marcos estão em espaços iguais, não na escala do tempo.' : '') +
        (largo ? ' Escolha um número na linha para ler o marco.' : '');
    }
    poeInstr(false);
    if (!reduz) {
      raiz.classList.add('pc-lep-antes');
      U.aoVer(raiz, function () {
        requestAnimationFrame(function () { raiz.classList.remove('pc-lep-antes'); raiz.classList.add('pc-lep-entra'); });
        // depois da entrada, redesenhar (girar a tela, mudar a largura) não anima de novo
        setTimeout(function () { raiz.classList.remove('pc-lep-entra'); }, 2600);
      }, { margem: '-40px 0px -40px 0px' });
    }
    U.aoMedir(raiz, function (w) {
      raiz.classList.toggle('pc-largo', w >= 640);
      poeInstr(w >= 640);
      raiz.classList.toggle('pc-lep-amplo', w >= 980);
    });
    // a linha deitada só existe com a peça larga (no celular o palco some e mede zero)
    U.aoMedir(palco, function (w) { W = w; desenha(); });
  });
})();
