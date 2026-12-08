// Peça genérica "cinco-cenas" (volta 4, o verbete): a história em cinco quadros, na ordem, com começo, meio e fim.
// Cada quadro tem o título, o texto de um bloco do verbete e, quando há, a imagem. A peça não escreve enredo nenhum:
// o texto vem dos blocos de texto da seção "A história em cinco cenas" e a imagem, das mídias do verbete.
//
// args (contrato do verbete, rascunho/aprendiz-v4/CONTRATO.md, 3.8):
//   { "cenas": [ { "bloco": "b3", "titulo": "até 40 letras", "img": "i-v4-..." (opcional) } ] }   (exatamente 5)
// dados: { atlas, verbete } (o verbete aberto, com secoes, afirmacoes, fontes e midias.imagens); numa unidade, { unidade }.
//
// No celular (peça estreita): uma cena por vez, com Anterior e Próxima (e o gesto de arrastar para o lado).
// No computador (peça larga): a fita das cinco cenas em cima, com a miniatura e o título de cada uma; embaixo, a cena
// escolhida, com a imagem de um lado e o texto do outro. "Ler as cinco seguidas" mostra todas, uma depois da outra.
// Teclado: a fita é uma lista de abas (setas, Home e End). Movimento reduzido: a troca não anima.
// Cena sem título nem texto sai. Com menos de 2 cenas, a peça some (a casca mostra a descrição).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ;
  var seq = 0;

  function txt(v) { return v == null ? '' : String(v); }
  function base(d) { return (d && (d.verbete || d.unidade)) || null; }
  function por(lista, id) {
    if (!id || !Array.isArray(lista)) return null;
    for (var i = 0; i < lista.length; i++) if (lista[i] && lista[i].id === id) return lista[i];
    return null;
  }
  /** o bloco de texto de id dado (seções do verbete ou sessões da unidade) */
  function blocoDe(d, id) {
    var v = base(d);
    if (!v || !id) return null;
    var grupos = (Array.isArray(v.secoes) ? v.secoes : []).concat(Array.isArray(v.sessoes) ? v.sessoes : []);
    for (var i = 0; i < grupos.length; i++) {
      var b = por(grupos[i] && grupos[i].blocos, id);
      if (b && b.t === 'texto') return b;
    }
    return null;
  }
  function imagemDe(d, id, U) {
    var v = base(d), ims = (v && v.midias && v.midias.imagens) || (v && v.imagens) || (d && d.midias && d.midias.imagens);
    var im = por(ims, id);
    return im && U.idOk(im.arquivo) ? im : null;
  }
  var ROT_GRAU = { media: 'conferido em parte', baixa: 'de memória, sem fonte conferida' };
  function rotTipo(a) {
    if (a.tipo === 'tradicao') return 'A tradição conta';
    if (a.tipo === 'leitura') return 'Leitura';
    if (a.tipo === 'disputa') return 'Em discussão';
    return '';
  }
  /** a linha "de onde vem": tipo e de quem, o selo do grau quando não é alta, a ressalva e a fonte */
  function deOnde(U, d, a) {
    var h = U.h, v = base(d);
    var f = por(v && v.fontes, a.fonte);
    var tipo = rotTipo(a), quem = txt(a.de_quem);
    var partes = [];
    if (tipo) partes.push(h('span', { class: 'pc-v4-tipo' }, tipo + (quem ? ' · ' + quem : '')));
    if (a.certeza === 'media' || a.certeza === 'baixa') partes.push(h('span', { class: 'selo ' + a.certeza }, ROT_GRAU[a.certeza]));
    if (a.ressalva && a.certeza !== 'alta') partes.push(h('span', { class: 'ressalva' }, txt(a.ressalva)));
    if (f) partes.push(h('span', { class: 'pc-v4-fonte' }, 'Fonte: ', U.link(txt(f.titulo) || 'fonte', f.url)));
    return partes.length ? h('p', { class: 'pc-v4-de' }, partes) : null;
  }
  function credito(U, im) {
    var h = U.h, partes = [h('span', null, txt(im.autor) || 'autor desconhecido')];
    if (im.obra_data) partes.push(h('span', null, ', ' + txt(im.obra_data)));
    if (im.museu) partes.push(h('span', null, ' · ' + txt(im.museu)));
    partes.push(h('span', null, ' · '), U.link(txt(im.licenca) || 'licença', im.licenca_url));
    if (im.pagina) partes.push(h('span', null, ' · '), U.link(im.origem === 'commons' ? 'página no Commons' : 'página da obra', im.pagina));
    return h('span', { class: 'pc-v4-cred' }, partes);
  }
  function fase(i, n) { return i === 0 ? 'começo' : i === n - 1 ? 'fim' : 'meio'; }

  APRENDIZ.peca('cinco-cenas', function (el, dados, U, args) {
    args = args || {};
    var h = U.h, reduz = !!U.reduz;
    var cenas = [];
    (Array.isArray(args.cenas) ? args.cenas : []).slice(0, 5).forEach(function (c) {
      try {
        if (!c || typeof c !== 'object') return;
        var b = blocoDe(dados, c.bloco);
        var pars = b && Array.isArray(b.texto) ? b.texto.filter(function (p) { return typeof p === 'string' && p.trim(); }) : [];
        var afs = [];
        (b && Array.isArray(b.afirma) ? b.afirma : []).forEach(function (id) { var a = por((base(dados) || {}).afirmacoes, id); if (a) afs.push(a); });
        var titulo = txt(c.titulo).trim() || txt(b && b.titulo).trim();
        if (!titulo && !pars.length) return;
        cenas.push({ titulo: titulo, pars: pars, afs: afs, img: imagemDe(dados, c.img, U) });
      } catch (e) { /* uma cena estragada não derruba as outras */ }
    });
    if (cenas.length < 2) return;
    var N = cenas.length, atual = 0, todas = false, largo = false;
    var id = 'pc-cc-' + (++seq);

    var raiz = h('div', { class: 'pc-c pc-cc' + (reduz ? ' pc-reduz' : '') });
    var instr = h('p', { class: 'pc-c-instr' });
    raiz.appendChild(instr);

    // a fita: uma aba por cena
    var fita = h('div', { class: 'pc-cc-fita', role: 'tablist', 'aria-label': 'As ' + N + ' cenas da história' });
    var abas = cenas.map(function (c, i) {
      var mini = h('span', { class: 'pc-cc-mini', 'aria-hidden': 'true' });
      if (c.img) mini.appendChild(h('img', { src: A.raiz + 'img/' + c.img.arquivo + '-640.webp', alt: '', loading: 'lazy', decoding: 'async', width: '160', height: '120', onerror: function () { this.remove(); mini.classList.add('pc-cc-mini-sem'); } }));
      else mini.classList.add('pc-cc-mini-sem');
      mini.appendChild(h('span', { class: 'pc-cc-mini-n num' }, String(i + 1)));
      var b = h('button', {
        type: 'button', role: 'tab', id: id + '-aba-' + i, 'aria-controls': id + '-palco', 'aria-selected': 'false', tabindex: '-1',
        class: 'pc-cc-aba', 'data-fase': fase(i, N),
        'aria-label': 'Cena ' + (i + 1) + ' de ' + N + ', ' + fase(i, N) + ': ' + c.titulo,
        onclick: function () { vai(i, true); }
      }, mini, h('span', { class: 'pc-cc-aba-t' }, h('span', { class: 'pc-cc-aba-k' }, (i + 1) + ' · ' + fase(i, N)), h('span', { class: 'pc-cc-aba-tit' }, c.titulo)));
      fita.appendChild(b);
      return b;
    });
    fita.addEventListener('keydown', function (ev) {
      var k = ev.key, alvo = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') alvo = Math.min(N - 1, atual + 1);
      else if (k === 'ArrowLeft' || k === 'ArrowUp') alvo = Math.max(0, atual - 1);
      else if (k === 'Home') alvo = 0;
      else if (k === 'End') alvo = N - 1;
      if (alvo < 0) return;
      ev.preventDefault();
      vai(alvo, true);
      abas[alvo].focus();
    });
    raiz.appendChild(fita);

    // a cena escolhida
    var palco = h('div', { class: 'pc-cc-palco', id: id + '-palco', role: 'tabpanel', tabindex: '-1' });
    raiz.appendChild(palco);

    // controles: Anterior, contador, Próxima, e ler as cinco seguidas
    var ant = h('button', { type: 'button', class: 'pc-c-bt', onclick: function () { vai(atual - 1, true); } }, h('span', { 'aria-hidden': 'true' }, '‹ '), 'Anterior');
    var cont = h('span', { class: 'pc-cc-cont num', 'aria-hidden': 'true' });
    var prox = h('button', { type: 'button', class: 'pc-c-bt pc-c-bt-pri', onclick: function () { vai(atual + 1, true); } }, 'Próxima', h('span', { 'aria-hidden': 'true' }, ' ›'));
    var tudo = h('button', { type: 'button', class: 'pc-c-bt pc-cc-tudo', 'aria-pressed': 'false', onclick: function () { todas = !todas; desenha(); U.anuncia(todas ? 'As ' + N + ' cenas, uma depois da outra.' : 'Uma cena por vez.'); } });
    var ctl = h('div', { class: 'pc-c-ctl pc-cc-ctl' }, ant, cont, prox, tudo);
    raiz.appendChild(ctl);
    var lista = h('ol', { class: 'pc-cc-lista', hidden: true });
    raiz.appendChild(lista);
    el.appendChild(raiz);

    function cenaEl(c, i, comoItem) {
      var corpo = h('div', { class: 'pc-cc-texto' },
        h('p', { class: 'pc-c-k' }, 'Cena ' + (i + 1) + ' de ' + N + ' · ' + fase(i, N)),
        h('p', { class: 'pc-cc-tit' }, c.titulo));
      if (c.pars.length) c.pars.forEach(function (p) { corpo.appendChild(h('p', { class: 'pc-cc-par' }, p)); });
      else corpo.appendChild(h('p', { class: 'pc-cc-sem' }, 'O texto desta cena ainda não chegou.'));
      c.afs.forEach(function (a) { try { var x = deOnde(U, dados, a); if (x) corpo.appendChild(x); } catch (e) { /* segue */ } });
      var art = h(comoItem ? 'li' : 'article', { class: 'pc-cc-cena' + (c.img ? ' pc-cc-com-img' : ''), 'data-fase': fase(i, N) });
      if (c.img) {
        var w = +c.img.largura || 1280, hh = +c.img.altura || 960;
        var fig = h('figure', { class: 'pc-cc-fig' });
        var quadro = h('div', { class: 'pc-cc-quadro' }, h('img', {
          src: A.raiz + 'img/' + c.img.arquivo + '-640.webp',
          srcset: A.raiz + 'img/' + c.img.arquivo + '-640.webp 640w, ' + A.raiz + 'img/' + c.img.arquivo + '-1280.webp 1280w',
          sizes: '(min-width: 1000px) 480px, 100vw', width: String(w), height: String(hh), alt: txt(c.img.alt), loading: 'lazy', decoding: 'async',
          onerror: function () { fig.remove(); art.classList.remove('pc-cc-com-img'); }
        }));
        quadro.style.setProperty('aspect-ratio', w + ' / ' + hh);
        fig.appendChild(quadro);
        fig.appendChild(h('figcaption', null, c.img.legenda ? h('span', { class: 'pc-cc-leg' }, txt(c.img.legenda)) : null, credito(U, c.img)));
        art.appendChild(fig);
      }
      art.appendChild(corpo);
      return art;
    }

    var ultimo = -1;
    function desenha() {
      var dir = ultimo < 0 ? 0 : atual - ultimo;
      raiz.classList.toggle('pc-cc-todas', todas);
      fita.hidden = todas;
      palco.hidden = todas;
      lista.hidden = !todas;
      ant.hidden = todas; prox.hidden = todas; cont.hidden = todas;
      U.limpa(tudo);
      tudo.appendChild(document.createTextNode(todas ? 'Uma cena por vez' : 'Ler as ' + N + ' seguidas'));
      tudo.setAttribute('aria-pressed', todas ? 'true' : 'false');
      instr.textContent = todas ? 'As ' + N + ' cenas, uma depois da outra.'
        : largo ? 'A história em ' + N + ' cenas, na ordem. Escolha uma cena na fita.'
          : 'Uma cena por vez. Use Anterior e Próxima, ou arraste para o lado.';
      if (todas) {
        if (!lista.firstChild) cenas.forEach(function (c, i) { try { lista.appendChild(cenaEl(c, i, true)); } catch (e) { /* segue */ } });
        ultimo = -1;
        return;
      }
      abas.forEach(function (b, i) {
        b.setAttribute('aria-selected', i === atual ? 'true' : 'false');
        b.setAttribute('tabindex', i === atual ? '0' : '-1');
        b.setAttribute('data-estado', i < atual ? 'lida' : i === atual ? 'aqui' : 'depois');
      });
      palco.setAttribute('aria-labelledby', id + '-aba-' + atual);
      if (ultimo !== atual) {
        U.limpa(palco);
        var art = cenaEl(cenas[atual], atual, false);
        palco.appendChild(art);
        if (!reduz && dir && art.animate) art.animate([{ opacity: 0, transform: 'translateX(' + (dir > 0 ? 18 : -18) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
      ultimo = atual;
      ant.disabled = atual === 0;
      prox.disabled = atual === N - 1;
      cont.textContent = (atual + 1) + ' de ' + N;
    }
    function vai(i, falar) {
      if (i < 0 || i >= N || i === atual) return;
      atual = i;
      desenha();
      if (falar) U.anuncia('Cena ' + (i + 1) + ' de ' + N + ', ' + fase(i, N) + ': ' + cenas[i].titulo);
    }

    // arrastar para o lado no celular troca a cena (o rolar da página continua: touch-action pan-y)
    var x0 = null, y0 = 0;
    palco.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse') { x0 = ev.clientX; y0 = ev.clientY; } });
    palco.addEventListener('pointerup', function (ev) {
      if (x0 == null) return;
      var dx = ev.clientX - x0, dy = ev.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) vai(atual + (dx < 0 ? 1 : -1), true);
    });
    palco.addEventListener('pointercancel', function () { x0 = null; });

    desenha();
    U.aoMedir(raiz, function (w) {
      var l = w >= 640;
      raiz.classList.toggle('pc-largo', l);
      raiz.classList.toggle('pc-cc-amplo', w >= 900);
      if (l !== largo) { largo = l; desenha(); }
    });
  });
})();
