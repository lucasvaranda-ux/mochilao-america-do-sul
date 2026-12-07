// Cena "regra-do-dia" (U12, A regra): um relógio de 24 horas em anel. Cada regra pinta o anel com os blocos do dia
// (oração, trabalho, estudo, refeição, descanso, silêncio), com padrão e rótulo além da cor. A pessoa escolhe até duas
// regras e vê os anéis lado a lado; um ponteiro percorre o dia e diz "agora: …" em cada um. Um anel a mais é o seu dia,
// que a pessoa pinta hora por hora. No fim: "Quanto do seu dia você escolheu?".
// Só entra no anel a regra que publica horário (as horas vêm dos args, com fonte). Regra sem relógio vem com "ordem"
// no lugar de "de"/"ate" e aparece como lista numerada, com a frase "esta regra não anda pelo relógio".
// O relógio é DESENHO DO APRENDIZ; hora sem bloco fica em branco (a cena não completa o dia).
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "tipos": [ { "id": "oracao", "nome": "Oração" }, … ],   (opcional, até 6; padrão: oracao, trabalho, estudo,
//                                                             refeicao, descanso, silencio)
//     "dias": [                                               (1 a 5)
//       { "id": "bento", "nome": "Um mosteiro beneditino", "no": "regra-sao-bento" (opcional), "quando_txt": "…" (opcional),
//         "blocos": [ { "de": "02:00", "ate": "03:30", "tipo": "oracao", "rotulo": "Vigílias", "texto": "…" (opcional) } ],
//                    (ou, para a regra que não anda pelo relógio: { "ordem": 1, "tipo": "oracao", "rotulo": "…", "texto": "…" })
//         "nota": "as horas variam com a estação; …" (opcional), "fonte": "id" } ],
//     "meu": true,                                            (opcional: liga o anel "o seu dia")
//     "pergunta": "Quanto do seu dia você escolheu?",         (opcional: o campo do fim, só com "meu")
//     "id": "regra"                                           (opcional: guarda o seu dia e a resposta em "<unidade>.<id>")
//   }
// Exemplo (só de forma; não é conteúdo conferido):
//   { "dias": [ { "id": "bento", "nome": "Mosteiro", "blocos": [ { "de": "02:00", "ate": "03:30", "tipo": "oracao", "rotulo": "Vigílias" } ], "fonte": "s2" } ],
//     "meu": true, "id": "regra" }
// Sem nenhum dia com bloco válido, a peça some. Movimento reduzido: o ponteiro não corre; botões de hora em hora.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var serie = 0;

  var TIPOS0 = [
    { id: 'oracao', nome: 'Oração' }, { id: 'trabalho', nome: 'Trabalho' }, { id: 'estudo', nome: 'Estudo' },
    { id: 'refeicao', nome: 'Refeição' }, { id: 'descanso', nome: 'Descanso' }, { id: 'silencio', nome: 'Silêncio' }
  ];
  var DIA = 1440, C = 150, R1 = 126, R0 = 86;

  function txt(v) { return v == null ? '' : String(v); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function min(hm) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(txt(hm).trim());
    if (!m) return null;
    var h = +m[1], mm = +m[2];
    if (h > 24 || mm > 59 || (h === 24 && mm)) return null;
    return h * 60 + mm;
  }
  function hhmm(m) { m = ((Math.round(m) % DIA) + DIA) % DIA; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function duracao(m) { var h = Math.floor(m / 60), r = m % 60; return h + 'h' + (r ? String(r).padStart(2, '0') : ''); }
  function ang(m) { return m / DIA * Math.PI * 2 - Math.PI / 2; }
  function pt(m, r) { var a = ang(m); return [C + Math.cos(a) * r, C + Math.sin(a) * r]; }
  function arco(m0, dur, r0, r1) {
    if (dur >= DIA) dur = DIA - 0.5;
    var m1 = m0 + dur, g = dur > DIA / 2 ? 1 : 0;
    var a = pt(m0, r1), b = pt(m1, r1), c = pt(m1, r0), d = pt(m0, r0);
    return 'M' + a[0].toFixed(2) + ' ' + a[1].toFixed(2) + 'A' + r1 + ' ' + r1 + ' 0 ' + g + ' 1 ' + b[0].toFixed(2) + ' ' + b[1].toFixed(2) +
      'L' + c[0].toFixed(2) + ' ' + c[1].toFixed(2) + 'A' + r0 + ' ' + r0 + ' 0 ' + g + ' 0 ' + d[0].toFixed(2) + ' ' + d[1].toFixed(2) + 'Z';
  }
  function fonteDe(dados, idF) {
    var u = dados && dados.unidade;
    if (!idF || !u || !Array.isArray(u.fontes)) return null;
    for (var i = 0; i < u.fontes.length; i++) if (u.fontes[i] && u.fontes[i].id === idF) return u.fontes[i];
    return null;
  }

  APRENDIZ.peca('regra-do-dia', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, s = U.s, A = window.APRENDIZ, uid = 'pc-regra-' + (++serie);
    // tipos
    var tipos = lista(args.tipos).filter(function (t) { return t && U.idOk(t.id) && t.nome; }).slice(0, 6).map(function (t) { return { id: t.id, nome: txt(t.nome) }; });
    if (!tipos.length) tipos = TIPOS0.slice();
    var tipoIx = {};
    tipos.forEach(function (t, i) { tipoIx[t.id] = i; });
    // dias
    var dias = [];
    lista(args.dias).slice(0, 5).forEach(function (d, i) {
      try {
        if (!d || !d.nome) return;
        var rel = [], ord = [];
        lista(d.blocos).forEach(function (b) {
          try {
            if (!b || !(b.tipo in tipoIx)) return;
            var de = min(b.de), ate = min(b.ate);
            if (de != null && ate != null) {
              var dur = (ate - de + DIA) % DIA;
              if (!dur) return;
              rel.push({ de: de, dur: dur, tipo: b.tipo, rotulo: txt(b.rotulo), texto: txt(b.texto) });
            } else if (typeof b.ordem === 'number' && isFinite(b.ordem)) {
              ord.push({ ordem: b.ordem, tipo: b.tipo, rotulo: txt(b.rotulo), texto: txt(b.texto) });
            }
          } catch (e) {}
        });
        rel.sort(function (a, b) { return a.de - b.de; });
        ord.sort(function (a, b) { return a.ordem - b.ordem; });
        if (!rel.length && !ord.length) return;
        dias.push({ id: U.idOk(d.id) ? d.id : 'd' + i, nome: txt(d.nome), quando: txt(d.quando_txt), nota: txt(d.nota), fonte: d.fonte, no: d.no, rel: rel, ord: ord });
      } catch (e) {}
    });
    if (!dias.length) return;
    var reduz = !!U.reduz;
    var temMeu = args.meu === true;
    var G = A.guarda, un = dados && dados.unidade;
    var chave = temMeu && U.idOk(args.id) && un && U.idOk(un.id) ? un.id + '.' + args.id : null;

    // o seu dia: tipo por hora (ou null) e a resposta do fim
    var meu = []; for (var i0 = 0; i0 < 24; i0++) meu.push(null);
    var resposta = '';
    try {
      var salvo = chave && G && G.resposta ? G.resposta(chave) : null;
      if (salvo) {
        var porNome = {}; tipos.forEach(function (t) { porNome[U.norm(t.nome)] = t.id; });
        var re = /(\d{2})h ([^;\n]+)/g, m;
        var linha1 = salvo.split('\n')[0];
        while ((m = re.exec(linha1))) { var hh = +m[1], tp = porNome[U.norm(m[2])]; if (hh < 24 && tp) meu[hh] = tp; }
        var mr = /\nQuanto escolhi: ([\s\S]*)$/.exec(salvo);
        if (mr) resposta = mr[1];
      }
    } catch (e) {}
    var tGrava = 0;
    function grava() {
      if (!chave || !G || !G.resposta) return;
      clearTimeout(tGrava);
      tGrava = setTimeout(function () {
        try {
          var partes = [];
          meu.forEach(function (tp, hr) { if (tp) partes.push(String(hr).padStart(2, '0') + 'h ' + tipos[tipoIx[tp]].nome); });
          var t = (partes.length ? 'O meu dia: ' + partes.join('; ') : '') + (resposta.trim() ? '\nQuanto escolhi: ' + resposta.trim() : '');
          G.resposta(chave, t.trim() ? t : '');
        } catch (e) {}
      }, 400);
    }

    // estado
    var agora = (function () { var d = new Date(); return d.getHours() * 60 + Math.floor(d.getMinutes() / 15) * 15; })();
    var escolhidos = dias.slice(0, 2).map(function (d) { return d.id; });
    var aba = dias[0].id;            // celular: um anel por vez ("meu" = o seu dia)
    var pincel = tipos[0].id;        // computador: o tipo que pinta as horas do seu dia
    var largo = null, tocando = 0, aneis = [];

    var raiz = h('div', { class: 'pc-c pc-regra' + (reduz ? ' pc-reduz' : '') });
    if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
    raiz.appendChild(h('p', { class: 'pc-c-instr' }, 'Escolha duas regras e compare os anéis: o ponteiro diz o que se faz em cada uma na mesma hora.' + (temMeu ? ' O último anel é o seu dia.' : '')));
    var topo = h('div', { class: 'pc-regra-topo' });
    var corpo = h('div', { class: 'pc-regra-corpo' });
    var relogio = h('div', { class: 'pc-regra-relogio' });
    raiz.appendChild(topo); raiz.appendChild(relogio); raiz.appendChild(corpo);
    el.appendChild(raiz);

    // ---------- legenda (com padrão) ----------
    function amostra(i) {
      var svg = s('svg', { viewBox: '0 0 20 20', class: 'pc-regra-amostra', 'aria-hidden': 'true', focusable: 'false' });
      svg.appendChild(s('rect', { x: 1, y: 1, width: 18, height: 18, rx: 4, fill: 'url(#' + uid + '-p' + i + ')', class: 'pc-regra-t' + i }));
      return svg;
    }
    function defsPadroes(svg) {
      var defs = s('defs');
      var DES = [
        null,
        'M-2 6L6 -2M-2 14L14 -2M6 14L14 6',          // diagonais
        'M4 4h.01M12 12h.01M12 4h.01M4 12h.01',       // pontos
        'M0 4H16M0 12H16M4 0V16M12 0V16',             // grade
        'M0 4H16M0 12H16',                            // listras deitadas
        'M4 0V16M12 0V16'                             // listras em pé
      ];
      for (var i = 0; i < 6; i++) {
        var p = s('pattern', { id: uid + '-p' + i, width: 8, height: 8, patternUnits: 'userSpaceOnUse', viewBox: '0 0 16 16' });
        p.appendChild(s('rect', { x: 0, y: 0, width: 16, height: 16, class: 'pc-regra-fundo pc-regra-t' + i }));
        if (DES[i]) p.appendChild(s('path', { d: DES[i], class: 'pc-regra-risco pc-regra-t' + i + (i === 2 ? ' pc-regra-ponto' : '') }));
        defs.appendChild(p);
      }
      svg.appendChild(defs);
    }
    // um svg escondido guarda os padrões para as amostras fora dos anéis
    var guardaDefs = s('svg', { class: 'pc-regra-defs', 'aria-hidden': 'true', focusable: 'false', width: 0, height: 0 });
    defsPadroes(guardaDefs);
    raiz.appendChild(guardaDefs);

    // ---------- um anel ----------
    function anel(d, eMeu) {
      var svg = s('svg', { viewBox: '-36 -34 372 368', class: 'pc-regra-svg', role: 'img', focusable: 'false' });
      svg.appendChild(s('circle', { cx: C, cy: C, r: (R0 + R1) / 2, class: 'pc-regra-trilho' + (d && !d.rel.length ? ' pc-regra-sem' : ''), 'stroke-width': R1 - R0 }));
      // marcas das horas
      for (var hr = 0; hr < 24; hr++) {
        var a = pt(hr * 60, R1 + 4), b = pt(hr * 60, R1 + (hr % 6 ? 9 : 14));
        svg.appendChild(s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'pc-regra-marca' }));
        if (hr % 6 === 0) { var c = pt(hr * 60, R1 + 25); svg.appendChild(s('text', { x: c[0], y: c[1] + 4, 'text-anchor': 'middle', class: 'pc-regra-hora' }, hr + 'h')); }
      }
      var setores = [];
      if (d) {
        d.rel.forEach(function (b) {
          try {
            var i = tipoIx[b.tipo];
            svg.appendChild(s('path', { d: arco(b.de, b.dur, R0, R1), fill: 'url(#' + uid + '-p' + i + ')', class: 'pc-regra-bloco pc-regra-t' + i }, s('title', null, hhmm(b.de) + ' a ' + hhmm(b.de + b.dur) + ': ' + tipos[i].nome + (b.rotulo ? ', ' + b.rotulo : ''))));
          } catch (e) {}
        });
      } else if (eMeu) {
        for (var k = 0; k < 24; k++) {
          (function (k) {
            var tp = meu[k], i = tp ? tipoIx[tp] : -1;
            var p = s('path', { d: arco(k * 60, 60, R0, R1), class: 'pc-regra-setor' + (i >= 0 ? ' pc-regra-bloco pc-regra-t' + i : ''), fill: i >= 0 ? 'url(#' + uid + '-p' + i + ')' : null });
            if (largo) p.addEventListener('click', function () { pinta(k, pincel); }); else p.style.setProperty('cursor', 'default');
            svg.appendChild(p);
            setores.push(p);
          })(k);
        }
      }
      // separação clara entre os blocos
      svg.appendChild(s('circle', { cx: C, cy: C, r: R1, class: 'pc-regra-borda' }));
      svg.appendChild(s('circle', { cx: C, cy: C, r: R0, class: 'pc-regra-borda' }));
      // ponteiro e o miolo
      var ponteiro = s('g', { class: 'pc-regra-ponteiro' });
      ponteiro.appendChild(s('line', { x1: C, y1: C, x2: C, y2: C - R1 - 6, class: 'pc-regra-pl' }));
      ponteiro.appendChild(s('circle', { cx: C, cy: C - R1 - 6, r: 4.5, class: 'pc-regra-pp' }));
      svg.appendChild(ponteiro);
      svg.appendChild(s('circle', { cx: C, cy: C, r: R0 - 8, class: 'pc-regra-miolo' }));
      var t1 = s('text', { x: C, y: C - 12, 'text-anchor': 'middle', class: 'pc-regra-agora-h' });
      var t2 = s('text', { x: C, y: C + 10, 'text-anchor': 'middle', class: 'pc-regra-agora-t' });
      var t3 = s('text', { x: C, y: C + 28, 'text-anchor': 'middle', class: 'pc-regra-agora-r' });
      svg.appendChild(t1); svg.appendChild(t2); svg.appendChild(t3);
      var nome = d ? d.nome : 'O seu dia';
      var caixa = h('figure', { class: 'pc-regra-anel' + (eMeu ? ' pc-regra-meu' : '') },
        h('figcaption', { class: 'pc-regra-nome' }, nome, d && d.quando ? h('span', { class: 'pc-regra-quando' }, d.quando) : null),
        svg);
      var o = { d: d, meu: eMeu, svg: svg, ponteiro: ponteiro, t1: t1, t2: t2, t3: t3, setores: setores, caixa: caixa };
      if (d && !d.rel.length) {
        caixa.classList.add('pc-regra-anel-sem');   // lado a lado, o anel vazio sai e fica a lista de passos
        t1.textContent = 'esta regra não';
        t2.textContent = 'anda pelo relógio';
        ponteiro.style.setProperty('display', 'none');
      }
      if (d) {
        if (!d.rel.length && largo) caixa.appendChild(listaDe(d));
        if (d.nota) caixa.appendChild(h('p', { class: 'pc-regra-nota' }, d.nota));
        var f = fonteDe(dados, d.fonte);
        if (f) caixa.appendChild(U.fonte(f.titulo || 'fonte', f.url));
      }
      aneis.push(o);
      return caixa;
    }
    function blocoEm(d, m) {
      for (var i = d.rel.length - 1; i >= 0; i--) {
        var b = d.rel[i], r = ((m - b.de) % DIA + DIA) % DIA;
        if (r < b.dur) return b;
      }
      return null;
    }
    function poeHora() {
      var frase = [];
      aneis.forEach(function (o) {
        try {
          if (o.d && !o.d.rel.length) { o.svg.setAttribute('aria-label', o.d.nome + ': esta regra não anda pelo relógio; os passos estão na lista.'); return; }
          o.ponteiro.style.setProperty('transform', 'rotate(' + (agora / DIA * 360).toFixed(2) + 'deg)');
          o.t1.textContent = 'agora: ' + hhmm(agora);
          var nomeT = '', rot = '';
          if (o.d) { var b = blocoEm(o.d, agora); if (b) { nomeT = tipos[tipoIx[b.tipo]].nome; rot = b.rotulo; } }
          else { var tp = meu[Math.floor(agora / 60) % 24]; if (tp) nomeT = tipos[tipoIx[tp]].nome; }
          o.t2.textContent = nomeT || 'nada marcado';
          o.t3.textContent = rot.length > 24 ? rot.slice(0, 23) + '…' : rot;
          o.t2.classList.toggle('pc-regra-vazio', !nomeT);
          var nm = o.d ? o.d.nome : 'O seu dia';
          frase.push(nm + ': ' + (nomeT ? nomeT + (rot ? ' (' + rot + ')' : '') : 'nada marcado'));
          o.svg.setAttribute('aria-label', 'Relógio de 24 horas, ' + nm + '. Às ' + hhmm(agora) + ', ' + (nomeT ? nomeT.toLowerCase() + (rot ? ', ' + rot : '') : 'nada marcado') + '.');
        } catch (e) {}
      });
      if (faixa) { faixa.value = String(agora); faixa.setAttribute('aria-valuetext', hhmm(agora)); }
      if (horaTxt) horaTxt.textContent = hhmm(agora);
      return frase.join('; ');
    }

    // ---------- controles do ponteiro ----------
    var faixa = null, horaTxt = null, btToca = null;
    function controlesHora() {
      horaTxt = h('span', { class: 'pc-regra-hora-v num' });
      faixa = h('input', { type: 'range', class: 'pc-c-range', min: 0, max: DIA - 15, step: 15, value: agora, 'aria-label': 'Hora do dia' });
      faixa.addEventListener('input', function () { para(); agora = +faixa.value; poeHora(); });
      faixa.addEventListener('change', function () { U.anuncia(poeHora()); });
      var cx = h('div', { class: 'pc-regra-ctl' }, h('label', { class: 'pc-regra-hora-l' }, 'Hora ', horaTxt), faixa);
      var bts = h('div', { class: 'pc-c-ctl' });
      if (!reduz) {
        btToca = h('button', { type: 'button', class: 'pc-c-bt', 'aria-pressed': 'false', onclick: function () { if (tocando) para(); else toca(); } }, 'Tocar o dia');
        bts.appendChild(btToca);
      }
      bts.appendChild(h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { para(); agora = (agora - 60 + DIA) % DIA; U.anuncia(poeHora()); } }, '‹ 1 hora'));
      bts.appendChild(h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { para(); agora = (agora + 60) % DIA; U.anuncia(poeHora()); } }, '1 hora ›'));
      bts.appendChild(h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { para(); var d = new Date(); agora = d.getHours() * 60 + Math.floor(d.getMinutes() / 15) * 15; U.anuncia(poeHora()); } }, 'Agora'));
      cx.appendChild(bts);
      return cx;
    }
    var raf = 0;
    function toca() {
      if (reduz) return;
      var m0 = agora, t0 = performance.now(), ms = 16000;
      tocando = 1;
      if (btToca) { btToca.setAttribute('aria-pressed', 'true'); btToca.textContent = 'Parar'; }
      function passo(t) {
        if (!tocando || !el.isConnected) return;
        var f = (t - t0) / ms;
        agora = Math.round((m0 + f * DIA) / 5) * 5 % DIA;
        poeHora();
        if (f < 1) raf = requestAnimationFrame(passo); else para();
      }
      raf = requestAnimationFrame(passo);
    }
    function para() {
      tocando = 0; cancelAnimationFrame(raf);
      if (btToca) { btToca.setAttribute('aria-pressed', 'false'); btToca.textContent = 'Tocar o dia'; }
    }

    // ---------- o seu dia ----------
    function pinta(k, tp) {
      meu[k] = meu[k] === tp ? null : tp;
      grava();
      // redesenha só o setor e as listas
      aneis.forEach(function (o) {
        if (!o.meu || !o.setores[k]) return;
        var p = o.setores[k], i = meu[k] ? tipoIx[meu[k]] : -1;
        p.setAttribute('class', 'pc-regra-setor' + (i >= 0 ? ' pc-regra-bloco pc-regra-t' + i : ''));
        if (i >= 0) p.setAttribute('fill', 'url(#' + uid + '-p' + i + ')'); else p.removeAttribute('fill');
      });
      Array.prototype.forEach.call(raiz.querySelectorAll('[data-hora="' + k + '"]'), function (b) {
        var tp2 = b.getAttribute('data-tipo');
        if (tp2) b.setAttribute('aria-pressed', meu[k] === tp2 ? 'true' : 'false');
        else { var i = meu[k] ? tipoIx[meu[k]] : -1; b.setAttribute('class', 'pc-regra-celula' + (i >= 0 ? ' pc-regra-cel-t' + i : '')); b.setAttribute('aria-label', String(k).padStart(2, '0') + 'h: ' + (i >= 0 ? tipos[i].nome : 'sem marca')); var sp = b.querySelector('.pc-regra-cel-n'); if (sp) sp.textContent = i >= 0 ? tipos[i].nome : ''; }
      });
      poeHora();
      contas();
    }
    function horasMeu() {
      var soma = {}; meu.forEach(function (tp) { if (tp) soma[tp] = (soma[tp] || 0) + 60; }); return soma;
    }
    function linhasMeu() {
      // celular: 24 linhas com seis botões de tipo
      var ul = h('ol', { class: 'pc-regra-linhas', 'aria-label': 'O seu dia, hora por hora' });
      for (var k = 0; k < 24; k++) {
        (function (k) {
          var g = h('div', { class: 'pc-regra-linha-b', role: 'group', 'aria-label': String(k).padStart(2, '0') + 'h' });
          tipos.forEach(function (t, i) {
            g.appendChild(h('button', { type: 'button', class: 'pc-regra-tp pc-regra-cel-t' + i, 'data-hora': k, 'data-tipo': t.id, 'aria-pressed': meu[k] === t.id ? 'true' : 'false', 'aria-label': String(k).padStart(2, '0') + 'h: ' + t.nome, title: t.nome, onclick: function () { pinta(k, t.id); } },
              amostra(i), h('span', { class: 'pc-regra-tp-n' }, t.nome.slice(0, 3))));
          });
          ul.appendChild(h('li', { class: 'pc-regra-linha' }, h('span', { class: 'pc-regra-linha-h num' }, String(k).padStart(2, '0') + 'h'), g));
        })(k);
      }
      return ul;
    }
    function gradeMeu() {
      // computador: escolha o pincel e toque nas horas (no anel ou na grade)
      var cx = h('div', { class: 'pc-regra-pintar' });
      var pins = h('div', { class: 'pc-regra-pinceis', role: 'group', 'aria-label': 'Pintar com' });
      tipos.forEach(function (t, i) {
        pins.appendChild(h('button', { type: 'button', class: 'pc-regra-pincel', 'aria-pressed': pincel === t.id ? 'true' : 'false', onclick: function () {
          pincel = t.id;
          Array.prototype.forEach.call(pins.children, function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
        } }, amostra(i), t.nome));
      });
      cx.appendChild(h('p', { class: 'pc-c-k' }, 'Pinte o seu dia'));
      cx.appendChild(h('p', { class: 'pc-regra-ajuda' }, 'Escolha um tipo e toque nas horas, no anel ou aqui. Tocar de novo apaga.'));
      cx.appendChild(pins);
      var grade = h('div', { class: 'pc-regra-grade' });
      for (var k = 0; k < 24; k++) {
        (function (k) {
          var i = meu[k] ? tipoIx[meu[k]] : -1;
          grade.appendChild(h('button', { type: 'button', class: 'pc-regra-celula' + (i >= 0 ? ' pc-regra-cel-t' + i : ''), 'data-hora': k, 'aria-label': String(k).padStart(2, '0') + 'h: ' + (i >= 0 ? tipos[i].nome : 'sem marca'), onclick: function () { pinta(k, pincel); } },
            h('span', { class: 'pc-regra-cel-h num' }, String(k).padStart(2, '0') + 'h'), h('span', { class: 'pc-regra-cel-n' }, i >= 0 ? tipos[i].nome : '')));
        })(k);
      }
      cx.appendChild(grade);
      return cx;
    }
    function perguntaFim() {
      var q = txt(args.pergunta) || 'Quanto do seu dia você escolheu?';
      var ta = h('textarea', { class: 'pc-d2-campo', rows: 3, maxlength: 1500, 'aria-label': q });
      ta.value = resposta;
      ta.addEventListener('input', function () { resposta = ta.value; grava(); });
      return h('div', { class: 'pc-regra-fim' }, h('p', { class: 'pc-regra-q' }, q), ta, chave ? h('p', { class: 'pc-c-nota' }, 'Fica só neste aparelho, no seu caderno.') : null);
    }

    // ---------- listas e tabela ----------
    function listaDe(d) {
      if (!d.rel.length) {
        var ol = h('ol', { class: 'pc-regra-ordem' });
        d.ord.forEach(function (b) {
          try {
            var i = tipoIx[b.tipo], nomeT = tipos[i].nome, rot = txt(b.rotulo).trim();
            // o passo em negrito; o tipo vem pequeno, ao lado, com a amostra (sem repetir quando o rótulo é o próprio tipo)
            ol.appendChild(h('li', null,
              h('strong', { class: 'pc-regra-li-r' }, rot || nomeT),
              h('span', { class: 'pc-regra-li-t pc-regra-li-tag' }, amostra(i), U.norm(rot) === U.norm(nomeT) ? null : nomeT),
              b.texto ? h('span', { class: 'pc-regra-li-x' }, b.texto) : null));
          } catch (e) { /* passo com defeito fica de fora */ }
        });
        return h('div', { class: 'pc-regra-lista' }, h('p', { class: 'pc-regra-semrel' }, 'Esta regra não anda pelo relógio: é uma ordem de passos.'), ol);
      }
      var ul = h('ul', { class: 'pc-regra-horas' });
      d.rel.forEach(function (b) {
        var i = tipoIx[b.tipo];
        ul.appendChild(h('li', null, h('span', { class: 'pc-regra-li-h num' }, hhmm(b.de) + ' a ' + hhmm(b.de + b.dur)), h('span', { class: 'pc-regra-li-t' }, amostra(i), tipos[i].nome), b.rotulo ? h('strong', null, b.rotulo) : null, b.texto ? h('span', { class: 'pc-regra-li-x' }, b.texto) : null));
      });
      if (d.ord.length) ul.appendChild(h('li', { class: 'pc-regra-li-x' }, 'E, sem hora marcada: ' + d.ord.map(function (b) { return b.rotulo || tipos[tipoIx[b.tipo]].nome; }).join('; ') + '.'));
      return h('div', { class: 'pc-regra-lista' }, ul);
    }
    var comp = null;
    function contas() {
      if (!comp) return;
      U.limpa(comp);
      var cols = escolhidos.map(function (id) { return dias.filter(function (d) { return d.id === id; })[0]; }).filter(Boolean);
      var tab = h('table', { class: 'pc-regra-tab' });
      var hr = h('tr', null, h('th', { scope: 'col' }, 'Horas por tipo'));
      cols.forEach(function (d) { hr.appendChild(h('th', { scope: 'col' }, d.nome)); });
      if (temMeu) hr.appendChild(h('th', { scope: 'col' }, 'O seu dia'));
      tab.appendChild(h('thead', null, hr));
      var tb = h('tbody');
      var somaMeu = horasMeu();
      tipos.forEach(function (t, i) {
        var tr = h('tr', null, h('th', { scope: 'row' }, h('span', { class: 'pc-regra-li-t' }, amostra(i), t.nome)));
        cols.forEach(function (d) {
          if (!d.rel.length) { tr.appendChild(h('td', { class: 'fraco' }, 'sem relógio')); return; }
          var m = 0; d.rel.forEach(function (b) { if (b.tipo === t.id) m += b.dur; });
          tr.appendChild(h('td', { class: 'num' }, m ? duracao(m) : '·'));
        });
        if (temMeu) tr.appendChild(h('td', { class: 'num' }, somaMeu[t.id] ? duracao(somaMeu[t.id]) : '·'));
        tb.appendChild(tr);
      });
      var semMarca = h('tr', null, h('th', { scope: 'row', class: 'fraco' }, 'Sem marca'));
      cols.forEach(function (d) {
        if (!d.rel.length) { semMarca.appendChild(h('td', null, '')); return; }
        var cob = 0; for (var m = 0; m < DIA; m += 5) if (blocoEm(d, m)) cob += 5;
        semMarca.appendChild(h('td', { class: 'num fraco' }, duracao(DIA - cob)));
      });
      if (temMeu) { var n = meu.filter(Boolean).length; semMarca.appendChild(h('td', { class: 'num fraco' }, duracao((24 - n) * 60))); }
      tb.appendChild(semMarca);
      tab.appendChild(tb);
      comp.appendChild(h('p', { class: 'pc-c-k' }, 'Lado a lado'));
      comp.appendChild(h('div', { class: 'pc-regra-tab-cx' }, tab));
      comp.appendChild(h('p', { class: 'pc-c-nota' }, 'Somas feitas pelo Aprendiz a partir das horas de cada regra. "Sem marca" é hora que a fonte não preencheu.'));
    }

    // ---------- montar ----------
    function escolhe(id) {
      var k = escolhidos.indexOf(id);
      if (k >= 0) { if (escolhidos.length > 1) escolhidos.splice(k, 1); }
      else { escolhidos.push(id); if (escolhidos.length > 2) escolhidos.shift(); }
      desenha();
    }
    function desenha() {
      try {
        para();
        aneis = []; comp = null;
        U.limpa(topo); U.limpa(relogio); U.limpa(corpo);
        if (largo) {
          if (dias.length > 1) {
            var chips = h('div', { class: 'pc-regra-chips', role: 'group', 'aria-label': 'Regras (até duas)' });
            dias.forEach(function (d) {
              chips.appendChild(h('button', { type: 'button', class: 'pc-regra-chip', 'aria-pressed': escolhidos.indexOf(d.id) >= 0 ? 'true' : 'false', onclick: function () { escolhe(d.id); } }, d.nome));
            });
            topo.appendChild(h('p', { class: 'pc-c-k' }, 'Regras lado a lado (até duas)'));
            topo.appendChild(chips);
          }
          var fila = h('div', { class: 'pc-regra-fila' });
          escolhidos.forEach(function (id) { var d = dias.filter(function (x) { return x.id === id; })[0]; if (d) fila.appendChild(anel(d, false)); });
          if (temMeu) fila.appendChild(anel(null, true));
          fila.style.setProperty('--pc-regra-n', String(fila.children.length));
          relogio.appendChild(fila);
          relogio.appendChild(controlesHora());
          comp = h('div', { class: 'pc-regra-comp' });
          var lado = h('div', { class: 'pc-regra-lado' }, comp);
          var listas = h('div', { class: 'pc-regra-listas' });
          escolhidos.forEach(function (id) { var d = dias.filter(function (x) { return x.id === id; })[0]; if (d) listas.appendChild(h('div', null, h('p', { class: 'pc-c-k' }, d.nome), listaDe(d))); });
          corpo.appendChild(lado);
          if (temMeu) corpo.appendChild(gradeMeu());
          corpo.appendChild(h('details', { class: 'pc-regra-det' }, h('summary', null, 'Ver as horas de cada regra em lista'), listas));
          if (temMeu) corpo.appendChild(perguntaFim());
          contas();
        } else {
          var abas = h('div', { class: 'pc-regra-abas', role: 'group', 'aria-label': 'Anel' });
          dias.forEach(function (d) { abas.appendChild(h('button', { type: 'button', class: 'pc-regra-chip', 'aria-pressed': aba === d.id ? 'true' : 'false', onclick: function () { aba = d.id; desenha(); } }, d.nome)); });
          if (temMeu) abas.appendChild(h('button', { type: 'button', class: 'pc-regra-chip pc-regra-chip-meu', 'aria-pressed': aba === 'meu' ? 'true' : 'false', onclick: function () { aba = 'meu'; desenha(); } }, 'O seu dia'));
          topo.appendChild(abas);
          var d0 = aba === 'meu' ? null : dias.filter(function (x) { return x.id === aba; })[0] || dias[0];
          relogio.appendChild(anel(d0, aba === 'meu'));
          if (!d0 || d0.rel.length) relogio.appendChild(controlesHora());
          if (d0) corpo.appendChild(listaDe(d0));
          else { corpo.appendChild(h('p', { class: 'pc-regra-ajuda' }, 'Para cada hora, toque no que você faz. Tocar de novo apaga.')); corpo.appendChild(linhasMeu()); corpo.appendChild(perguntaFim()); }
        }
        // legenda comum
        var leg = h('ul', { class: 'pc-regra-leg', 'aria-label': 'Legenda' });
        tipos.forEach(function (t, i) { leg.appendChild(h('li', null, amostra(i), t.nome)); });
        topo.appendChild(leg);
        poeHora();
      } catch (e) { if (window.console) console.warn('regra-do-dia:', e); }
    }

    U.aoMedir(raiz, function (w) {
      var l = w >= 600;
      raiz.classList.toggle('pc-largo', l);
      raiz.classList.toggle('pc-regra-xl', w >= 1100);
      if (l !== largo) { largo = l; desenha(); }
    });
    if (largo === null) { largo = false; desenha(); }

    // gêmeo em texto
    var linhas = [];
    dias.forEach(function (d) {
      d.rel.forEach(function (b) { linhas.push([d.nome, hhmm(b.de) + ' a ' + hhmm(b.de + b.dur), tipos[tipoIx[b.tipo]].nome, [b.rotulo, b.texto].filter(Boolean).join(': ')]); });
      d.ord.forEach(function (b) { linhas.push([d.nome, 'passo ' + b.ordem + ' (sem hora)', tipos[tipoIx[b.tipo]].nome, [b.rotulo, b.texto].filter(Boolean).join(': ')]); });
    });
    raiz.appendChild(U.tabela('Ver todas as regras em texto', ['Regra', 'Quando', 'Tipo', 'O quê'], linhas));
    raiz.appendChild(h('p', { class: 'pc-c-nota' }, 'O relógio é desenho do Aprendiz; as horas vêm de quem escreveu cada regra. Hora sem bloco fica em branco.'));
  });
})();
