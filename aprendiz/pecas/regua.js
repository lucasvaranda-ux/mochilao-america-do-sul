// Peça "regua": a régua do tempo global, no <div id="regua"> da casca.
// args: {} (nenhum). Lê e muda APRENDIZ.foco.anos (a janela de anos) com APRENDIZ.focar({ anos }, 'regua').
// dados: { atlas } (usa atlas.eras, atlas.escala e atlas.nos; sem atlas, carrega APRENDIZ.dados('atlas')).
// Desenho: as eras em faixas na escala logarítmica de "anos atrás" (a mesma do robô), a janela escolhida
// com duas alças, a janela que se arrasta inteira, a marca do nó em foco e o trecho aceso da unidade (a que
// está em foco ou a que a Trilha acende com o evento "aprendiz:acende" { unidade }: do nó mais antigo ao mais
// novo que a unidade abre, com um traço no ano da âncora). Arrastar no trilho cria uma janela;
// tocar numa era escolhe a era (tocar de novo limpa).
// Abaixo de 700 px de largura fica recolhida num botão "Anos"; aberta, mostra o trilho e um botão por era.
// Teclado: as alças são sliders (setas, Shift+setas, Home, End, Esc limpa); cada era é um botão.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ;

  var MARCAS = [-100000, -30000, -10000, -3000, -1000, 1, 1000, 1500, 1800, 1900, 2000];
  var CURTOS = { origens: 'Origens', cidades: 'Cidades', mestres: 'Mestres', medios: 'Meio', travessias: 'Travessias', luzes: 'Luzes', moderna: 'Moderna', agora: 'Agora' };

  /** arredonda um ano para um passo que combina com a distância de hoje */
  function bonito(ano, U) {
    var d = U.anosAtras(ano), p;
    if (d >= 100000) p = 5000; else if (d >= 20000) p = 1000; else if (d >= 5000) p = 500; else if (d >= 2000) p = 100;
    else if (d >= 600) p = 50; else if (d >= 150) p = 10; else if (d >= 40) p = 5; else p = 1;
    var r = Math.round(ano / p) * p;
    if (r === 0) r = ano < 0 ? -1 : 1;
    return r;
  }

  APRENDIZ.peca('regua', function (el, dados, U) {
    var atlas = dados && dados.atlas;
    return (atlas ? Promise.resolve(atlas) : A.dados('atlas')).then(function (at) { return monta(el, at, U); });
  });

  function monta(el, atlas, U) {
    var eras = (atlas && Array.isArray(atlas.eras) ? atlas.eras : []).filter(function (e) { return e && U.idOk(e.id) && isFinite(e.inicio) && isFinite(e.fim); });
    if (!eras.length) return;
    var esc = atlas.escala || U.ESCALA;
    var INI = eras[0].inicio, FIM = U.HOJE;
    var X0 = U.xTempo(INI, esc);
    var porId = {};
    try { (atlas.nos || []).forEach(function (n) { if (n && n.id) porId[n.id] = n; }); } catch (e) { /* sem nós, sem marca */ }
    var porU = {}, trecho = {}, acesa = null;
    try { (atlas.unidades || []).forEach(function (u) { if (u && u.id) porU[u.id] = u; }); } catch (e) { /* sem unidades, sem trecho */ }
    /** o trecho de uma unidade: do início mais antigo ao mais novo dos nós que ela abre (senão, dos que toca), com a âncora dentro */
    function trechoDe(id) {
      if (id in trecho) return trecho[id];
      var u = porU[id], r = null;
      try {
        if (u) {
          var anc = u.ancora && isFinite(u.ancora.ano) ? u.ancora.ano : null;
          var meus = (atlas.nos || []).filter(function (n) { return n.unidade === id && isFinite(n.inicio); });
          if (!meus.length) meus = (u.nos || []).map(function (x) { return porId[x]; }).filter(function (n) { return n && isFinite(n.inicio); });
          var anos = meus.map(function (n) { return n.inicio; });
          if (anc != null) anos.push(anc);
          if (anos.length) r = { a: Math.min.apply(null, anos), b: Math.min(FIM, Math.max.apply(null, anos)), anc: anc, u: u };
        }
      } catch (e) { r = null; }
      trecho[id] = r;
      return r;
    }

    function t(ano) { return Math.max(0, Math.min(1, (U.xTempo(ano, esc) - X0) / (1 - X0))); }
    function anoDe(tt) {
      tt = Math.max(0, Math.min(1, tt));
      if (tt >= 0.9985) return FIM;
      if (tt <= 0.0005) return INI;
      return Math.max(INI, Math.min(FIM, bonito(U.anoDeX(X0 + tt * (1 - X0), esc), U)));
    }
    function pct(v) { return (v * 100).toFixed(3) + '%'; }

    U.limpa(el);
    var raiz = U.h('div', { class: 'rg' });
    var ler = U.h('output', { class: 'rg-ler num' });
    var abre = U.h('button', { type: 'button', class: 'rg-abre', 'aria-expanded': 'false' }, U.h('span', { class: 'rg-abre-t', text: 'Anos' }), U.h('span', { class: 'rg-abre-v num' }), U.h('span', { class: 'rg-seta', 'aria-hidden': 'true', text: '▾' }));
    var rotulo = U.h('div', { class: 'rg-rot' }, U.h('span', { class: 'rg-titulo', text: 'Anos' }), ler);
    var trilho = U.h('div', { class: 'rg-trilho', role: 'group', 'aria-label': 'Régua do tempo: escolha uma era ou arraste para recortar os anos' });
    var faixas = U.h('div', { class: 'rg-faixas' });
    var foraE = U.h('div', { class: 'rg-fora rg-fora-e' }), foraD = U.h('div', { class: 'rg-fora rg-fora-d' });
    var janela = U.h('div', { class: 'rg-janela', title: 'Arraste para mover a janela' });
    var marcaNo = U.h('div', { class: 'rg-no', hidden: true }, U.h('span', { class: 'rg-no-t' }));
    var marcaU = U.h('div', { class: 'rg-un', hidden: true }, U.h('span', { class: 'rg-un-anc' }), U.h('span', { class: 'rg-un-t' }));
    var pegaA = U.h('div', { class: 'rg-pega rg-pa', role: 'slider', tabindex: '0', 'aria-label': 'Começo da janela de anos', 'aria-orientation': 'horizontal' });
    var pegaB = U.h('div', { class: 'rg-pega rg-pb', role: 'slider', tabindex: '0', 'aria-label': 'Fim da janela de anos', 'aria-orientation': 'horizontal' });
    var marcas = U.h('div', { class: 'rg-marcas', 'aria-hidden': 'true' });
    var limpar = U.h('button', { type: 'button', class: 'rg-limpa chip', text: 'Todos os anos' });
    var listaEras = U.h('div', { class: 'rg-lista', role: 'group', 'aria-label': 'Eras' });

    var botoesEra = [];
    eras.forEach(function (e) {
      try {
        var b = U.h('button', { type: 'button', class: 'rg-era', 'data-era': e.id, 'aria-pressed': 'false', 'aria-label': e.nome + ', ' + U.ano(e.inicio) + ' a ' + (e.fim >= FIM ? 'hoje' : U.ano(e.fim)), title: e.nome + ' (' + U.ano(e.inicio) + ' a ' + (e.fim >= FIM ? 'hoje' : U.ano(e.fim)) + ')' }, U.h('span', { class: 'rg-era-t' }));
        b.style.setProperty('left', pct(t(e.inicio)));
        b.style.setProperty('width', pct(t(e.fim) - t(e.inicio)));
        b.addEventListener('click', function (ev) { if (arrastou) { arrastou = false; ev.preventDefault(); return; } escolheEra(e); });
        faixas.appendChild(b);
        var c = U.h('button', { type: 'button', class: 'chip rg-chip', 'data-era': e.id, 'aria-pressed': 'false' }, U.h('span', { class: 'rg-chip-cor', 'aria-hidden': 'true' }), e.nome);
        c.addEventListener('click', function () { escolheEra(e); });
        listaEras.appendChild(c);
        botoesEra.push({ era: e, b: b, c: c });
      } catch (er) { /* uma era estragada não derruba a régua */ }
    });
    trilho.appendChild(faixas);
    trilho.appendChild(foraE); trilho.appendChild(foraD);
    trilho.appendChild(janela);
    trilho.appendChild(marcaU);
    trilho.appendChild(marcaNo);
    trilho.appendChild(pegaA); trilho.appendChild(pegaB);
    var corpo = U.h('div', { class: 'rg-corpo' }, U.h('div', { class: 'rg-faixa' }, trilho, marcas), limpar);
    raiz.appendChild(U.h('div', { class: 'rg-linha' }, abre, rotulo, corpo));
    raiz.appendChild(listaEras);
    el.appendChild(raiz);

    function escolheEra(e) {
      var f = A.foco.anos;
      var fim = e.fim >= FIM ? FIM : e.fim;
      if (f && f[0] === e.inicio && f[1] === fim) A.focar({ anos: null }, 'regua');
      else A.focar({ anos: [e.inicio, fim] }, 'regua');
      U.anuncia(A.foco.anos ? 'Anos: ' + texto(A.foco.anos) : 'Todos os anos');
    }
    function texto(anos) {
      if (!anos) return 'Todos os anos';
      return U.ano(anos[0]) + ' a ' + (anos[1] >= FIM ? 'hoje' : U.ano(anos[1]));
    }
    function duracao(anos) {
      if (!anos) return '';
      var d = anos[1] - anos[0] - (anos[0] < 0 && anos[1] > 0 ? 1 : 0);
      return d >= 1 ? U.compacto(d) + (d === 1 ? ' ano' : ' anos') : '';
    }

    // ---------- desenhar o estado ----------
    var largura = 0;
    function pinta() {
      try {
        var f = A.foco.anos;
        var ta = f ? t(f[0]) : 0, tb = f ? t(f[1]) : 1;
        if (tb - ta < 0.004) tb = Math.min(1, ta + 0.004);
        janela.style.setProperty('left', pct(ta)); janela.style.setProperty('width', pct(tb - ta));
        foraE.style.setProperty('width', pct(ta)); foraD.style.setProperty('left', pct(tb)); foraD.style.setProperty('width', pct(1 - tb));
        pegaA.style.setProperty('left', pct(ta)); pegaB.style.setProperty('left', pct(tb));
        raiz.classList.toggle('rg-tem', !!f);
        var a = f ? f[0] : INI, b = f ? f[1] : FIM;
        pegaA.setAttribute('aria-valuemin', String(INI)); pegaA.setAttribute('aria-valuemax', String(FIM)); pegaA.setAttribute('aria-valuenow', String(a)); pegaA.setAttribute('aria-valuetext', U.ano(a));
        pegaB.setAttribute('aria-valuemin', String(INI)); pegaB.setAttribute('aria-valuemax', String(FIM)); pegaB.setAttribute('aria-valuenow', String(b)); pegaB.setAttribute('aria-valuetext', b >= FIM ? 'hoje' : U.ano(b));
        var txt = texto(f), dur = duracao(f);
        U.limpa(ler); ler.appendChild(document.createTextNode(txt));
        if (dur) ler.appendChild(U.h('span', { class: 'fraco', text: ' · ' + dur }));
        abre.querySelector('.rg-abre-v').textContent = txt;
        limpar.disabled = !f;
        botoesEra.forEach(function (x) {
          var fim = x.era.fim >= FIM ? FIM : x.era.fim;
          var on = !!f && f[0] === x.era.inicio && f[1] === fim;
          x.b.setAttribute('aria-pressed', on ? 'true' : 'false'); x.c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var n = A.foco.no && porId[A.foco.no];
        if (n && isFinite(n.inicio)) {
          marcaNo.hidden = false;
          marcaNo.style.setProperty('left', pct(t(n.inicio)));
          marcaNo.setAttribute('data-dominio', n.dominio || '');
          marcaNo.title = (n.curto || n.titulo) + ', ' + (n.quando_txt || U.ano(n.inicio));
          marcaNo.querySelector('.rg-no-t').textContent = n.curto || n.titulo;
          marcaNo.classList.toggle('rg-no-d', t(n.inicio) > 0.8);
        } else marcaNo.hidden = true;
        var tr = trechoDe(acesa || A.foco.unidade || '');
        if (tr) {
          var xa = t(tr.a), xb = Math.max(t(tr.b), xa + 0.006);
          marcaU.hidden = false;
          marcaU.style.setProperty('left', pct(xa)); marcaU.style.setProperty('width', pct(Math.min(1, xb) - xa));
          marcaU.setAttribute('data-dominio', tr.u.dominio || '');
          var rot = 'Unidade ' + tr.u.n + ', ' + (tr.u.curto || tr.u.titulo) + ': ' + U.ano(tr.a) + (tr.b > tr.a ? ' a ' + (tr.b >= FIM ? 'hoje' : U.ano(tr.b)) : '');
          marcaU.title = rot;
          marcaU.querySelector('.rg-un-t').textContent = rot;
          var ancEl = marcaU.querySelector('.rg-un-anc');
          if (tr.anc != null) { ancEl.hidden = false; ancEl.style.setProperty('left', pct((t(tr.anc) - xa) / Math.max(0.0001, Math.min(1, xb) - xa))); } else ancEl.hidden = true;
        } else marcaU.hidden = true;
      } catch (e) { /* a régua não derruba a página */ }
    }

    function rotulaEras(w) {
      largura = w;
      botoesEra.forEach(function (x) {
        try {
          var px = (t(x.era.fim) - t(x.era.inicio)) * w;
          var nome = x.era.nome, curto = CURTOS[x.era.id] || String(nome).split(' ')[0];
          var txt = nome.length * 6.6 + 14 < px ? nome : (curto.length * 6.6 + 10 < px ? curto : '');
          x.b.querySelector('.rg-era-t').textContent = txt;
        } catch (e) { /* segue */ }
      });
      U.limpa(marcas);
      var ult = -1e9;
      MARCAS.forEach(function (m) {
        var x = t(m) * w;
        if (x - ult < 58 || x < 18 || x > w - 18) return;
        ult = x;
        var s = U.h('span', { class: 'rg-marca num', text: m === 1 ? 'ano 1' : U.ano(m) });
        s.style.setProperty('left', pct(t(m)));
        marcas.appendChild(s);
      });
    }

    U.aoMedir(el, function (w) {
      raiz.classList.toggle('rg-compacta', w < 700);
      var tw = Math.round(trilho.getBoundingClientRect().width) || w;
      rotulaEras(tw);
    });
    U.aoMedir(trilho, function (w) { if (Math.abs(w - largura) > 2) rotulaEras(w); });

    abre.addEventListener('click', function () {
      var aberta = !raiz.classList.contains('rg-aberta');
      raiz.classList.toggle('rg-aberta', aberta);
      abre.setAttribute('aria-expanded', aberta ? 'true' : 'false');
      if (aberta) setTimeout(function () { rotulaEras(Math.round(trilho.getBoundingClientRect().width)); }, 0);
    });
    limpar.addEventListener('click', function () { A.focar({ anos: null }, 'regua'); U.anuncia('Todos os anos'); });

    // ---------- arrastar ----------
    var arr = null, arrastou = false, quadro = 0, pendente = null;
    function aplica(anos) {
      pendente = anos;
      if (quadro) return;
      quadro = requestAnimationFrame(function () { quadro = 0; var p = pendente; pendente = null; A.focar({ anos: p }, 'regua'); });
    }
    function tDe(ev) { var r = trilho.getBoundingClientRect(); return r.width ? (ev.clientX - r.left) / r.width : 0; }
    function comeca(ev, tipo) {
      if (ev.button && ev.button !== 0) return;
      var f = A.foco.anos;
      arr = { tipo: tipo, t0: tDe(ev), a: f ? t(f[0]) : 0, b: f ? t(f[1]) : 1, moveu: false, id: ev.pointerId };
      // a janela nova só prende o ponteiro depois de andar: assim o toque numa era continua sendo um clique na era
      if (tipo !== 'nova') { try { trilho.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ } ev.preventDefault(); ev.stopPropagation(); }
    }
    pegaA.addEventListener('pointerdown', function (ev) { comeca(ev, 'a'); });
    pegaB.addEventListener('pointerdown', function (ev) { comeca(ev, 'b'); });
    janela.addEventListener('pointerdown', function (ev) { if (A.foco.anos) comeca(ev, 'janela'); });
    trilho.addEventListener('pointerdown', function (ev) { if (!arr) comeca(ev, 'nova'); });
    trilho.addEventListener('pointermove', function (ev) {
      if (!arr || ev.pointerId !== arr.id) return;
      var tt = tDe(ev), dx = tt - arr.t0;
      if (!arr.moveu && Math.abs(dx) * (largura || 300) < 4) return;
      if (!arr.moveu && arr.tipo === 'nova') { try { trilho.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ } }
      arr.moveu = true;
      var a = arr.a, b = arr.b;
      if (arr.tipo === 'a') a = Math.min(tt, b - 0.004);
      else if (arr.tipo === 'b') b = Math.max(tt, a + 0.004);
      else if (arr.tipo === 'janela') { var w = b - a; a = Math.max(0, Math.min(1 - w, a + dx)); b = a + w; }
      else { a = Math.min(arr.t0, tt); b = Math.max(arr.t0, tt); if (b - a < 0.004) return; }
      var ya = anoDe(a), yb = anoDe(b);
      if (ya > yb) { var k = ya; ya = yb; yb = k; }
      if (ya === yb) yb = ya + 1;
      aplica(ya <= INI && yb >= FIM ? null : [ya, yb]);
    });
    function solta(ev) {
      if (!arr || (ev && ev.pointerId !== arr.id)) return;
      if (arr.moveu) { arrastou = true; setTimeout(function () { arrastou = false; }, 0); U.anuncia(A.foco.anos ? 'Anos: ' + texto(A.foco.anos) : 'Todos os anos'); }
      arr = null;
    }
    trilho.addEventListener('pointerup', solta);
    trilho.addEventListener('pointercancel', solta);
    janela.addEventListener('dblclick', function () { A.focar({ anos: null }, 'regua'); });

    // ---------- teclado nas alças ----------
    function tecla(qual) {
      return function (ev) {
        var f = A.foco.anos, a = f ? t(f[0]) : 0, b = f ? t(f[1]) : 1, p = ev.shiftKey ? 0.05 : 0.008, v = qual === 'a' ? a : b;
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') v -= p;
        else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') v += p;
        else if (ev.key === 'PageDown') v -= 0.1;
        else if (ev.key === 'PageUp') v += 0.1;
        else if (ev.key === 'Home') v = qual === 'a' ? 0 : a + 0.004;
        else if (ev.key === 'End') v = qual === 'b' ? 1 : b - 0.004;
        else if (ev.key === 'Escape') { if (f) { ev.preventDefault(); A.focar({ anos: null }, 'regua'); U.anuncia('Todos os anos'); } return; }
        else return;
        ev.preventDefault();
        if (qual === 'a') a = Math.max(0, Math.min(v, b - 0.004)); else b = Math.min(1, Math.max(v, a + 0.004));
        var ya = anoDe(a), yb = anoDe(b);
        if (ya >= yb) yb = ya + 1;
        A.focar({ anos: ya <= INI && yb >= FIM ? null : [ya, yb] }, 'regua');
        U.anuncia((qual === 'a' ? 'Começo: ' : 'Fim: ') + (qual === 'a' ? U.ano(ya) : (yb >= FIM ? 'hoje' : U.ano(yb))));
      };
    }
    pegaA.addEventListener('keydown', tecla('a'));
    pegaB.addEventListener('keydown', tecla('b'));

    var aoAcender = function (ev) { acesa = ev && ev.detail && ev.detail.unidade && porU[ev.detail.unidade] ? ev.detail.unidade : null; pinta(); };
    var aoModo = function () { if (acesa) { acesa = null; pinta(); } };
    window.addEventListener('aprendiz:foco', pinta);
    window.addEventListener('aprendiz:acende', aoAcender);
    window.addEventListener('aprendiz:modo', aoModo);
    pinta();
    return { parar: function () { window.removeEventListener('aprendiz:foco', pinta); window.removeEventListener('aprendiz:acende', aoAcender); window.removeEventListener('aprendiz:modo', aoModo); } };
  }
})();
