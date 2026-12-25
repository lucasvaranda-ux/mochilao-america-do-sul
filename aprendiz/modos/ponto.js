// Aprendiz: a página de um ponto do atlas, o verbete (#/p/<id>[/<seção>]). No celular, página inteira com o índice das
// seções no alto; no computador, painel largo ao lado do Atlas: índice à esquerda, texto no meio e, na margem, o mapa
// pequeno com o lugar, a régua com a data acesa, o painel Ouvir e as ligações.
// Cada seção é desenhada como uma sessão de unidade (os mesmos blocos, as mesmas marcas de grau e tipo), sem aposta e sem
// relógio. No fim: Para ver e ler, os cartões (entram na revisão ao marcar como lido), as notas, "Daqui para onde" e as
// fontes. Ponto sem verbete: o cartão de hoje (resumo e fonte) e o aviso de que ainda não há página de estudo. Sem rede e
// nunca aberto: o resumo que vem no atlas e "o resto abre com internet".
// Dados: atlas.json (o nó, sempre carregado), dados/v/<id>.json (o verbete) e, para ponto sem verbete, conexoes.json.
// Formato em aprendiz/CONTRATO.md, seção 13. Estilo em css/c4.css (classes pt-*); os blocos usam as classes das unidades.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h, doc = document;

  var NADA = { ponto: function () { return null; }, lido: function () { return null; }, vistaSecao: function () { return false; }, marcaLido: function () { return { ok: false, entraram: 0, sairam: 0 }; }, depois: function () { return false; }, notas: function () { return []; }, nota: function () { return null; }, apagaNota: function () {}, cartao: function () { return null; }, resposta: function () { return null; } };
  function G() { var g = A.guarda; return g && typeof g.marcaLido === 'function' ? g : (g ? mistura(g) : NADA); }
  function mistura(g) { var o = {}; Object.keys(NADA).forEach(function (k) { o[k] = typeof g[k] === 'function' ? g[k].bind(g) : NADA[k]; }); return o; }
  function app() { return A.app || {}; }
  function tem(o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); }
  function txt(t) { return t == null ? '' : String(t); }
  function por(lista, id) { return (lista || []).filter(function (x) { return x && x.id === id; })[0] || null; }
  function cada(lista, fn) { (lista || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('ponto: item', e); } }); }
  function dataBR(d) {
    if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(d)) return '';
    var p = d.slice(0, 10).split('-').map(Number);
    try { return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d.slice(0, 10); }
  }
  function UI() { return A.unidadeUI || null; }
  // o leitor das unidades publica as fichas de filme, livro, vídeo e debate; carrega uma vez, sem abrir a unidade
  var pUI = null;
  function carregaUI() {
    if (A.unidadeUI) return Promise.resolve(A.unidadeUI);
    if (!pUI) pUI = A.carregaModo('unidade').then(function () { return A.unidadeUI || null; }, function () { pUI = null; return null; });
    return pUI;
  }
  // o estilo da página do ponto (se a casca ainda não o ligou)
  function garanteCss() {
    try {
      if (doc.querySelector('link[href$="/css/c4.css"]')) return;
      doc.head.appendChild(h('link', { rel: 'stylesheet', href: A.raiz + 'css/c4.css' }));
    } catch (e) { /* segue sem */ }
  }
  function irPonto(id, secao) { A.ir({ modo: 'p', partes: secao ? [id, secao] : [id], q: {} }); }
  function irUnidade(id) { A.ir({ modo: 'u', partes: [id], q: {} }); }
  function irAtlas(q, no) { if (no) A.focar({ no: no }, 'ponto'); A.ir(A.montaRota({ modo: 'atlas', partes: [], q: q || {} }, A.foco)); }

  // ---------- grau, tipo e fonte (as mesmas marcas das unidades) ----------
  var ROT_GRAU = { media: 'conferido em parte', baixa: 'de memória, sem fonte conferida' };
  function rotGrau(c) { var g = P.atlas && P.atlas.graus && P.atlas.graus[c]; return (g && g.rotulo) || ROT_GRAU[c] || c; }
  function grau(o) {
    if (!o || !o.certeza || o.certeza === 'alta') return null;
    return h('span', { class: 'grau' }, h('span', { class: 'selo ' + (o.certeza === 'media' ? 'media' : 'baixa') }, rotGrau(o.certeza)), o.ressalva ? h('span', { class: 'ressalva' }, ' ' + txt(o.ressalva)) : null);
  }
  function fonteDe(id) { return por(P.v && P.v.fontes, id); }
  function linkFonte(f) {
    if (!f) return null;
    var extra = [f.autor, f.ano].filter(Boolean).join(', ');
    return h('span', { class: 'fonte-l' }, U.link(txt(f.titulo), f.url), extra ? ' (' + extra + ')' : '');
  }
  var TIPO_CURTO = { tradicao: 'a tradição conta que', leitura: 'leitura', disputa: 'em discussão' };
  function rotuloTipo(a) {
    if (a.tipo === 'leitura') return 'Leitura' + (a.de_quem ? ' · ' + txt(a.de_quem) : '');
    if (a.tipo === 'tradicao') return 'A tradição conta' + (a.de_quem ? ' · ' + txt(a.de_quem) : '');
    if (a.tipo === 'disputa') return 'Em discussão' + (a.de_quem ? ' · ' + txt(a.de_quem) : '');
    return '';
  }
  function afirmacao(a) {
    var f = fonteDe(a.fonte);
    var li = h('li', { class: 'afm afm-' + txt(a.tipo) },
      a.tipo && a.tipo !== 'fato' ? h('span', { class: 'selo leitura afm-tipo' }, rotuloTipo(a)) : null,
      h('span', { class: 'afm-txt' }, txt(a.texto)));
    if (Array.isArray(a.lados) && a.lados.length) {
      var ul = h('ul', { class: 'afm-lados' });
      cada(a.lados, function (l) {
        var fl = fonteDe(l.fonte);
        ul.appendChild(h('li', null, h('strong', null, txt(l.de_quem) + ': '), txt(l.texto), fl ? h('span', { class: 'afm-fonte' }, ' Fonte: ', linkFonte(fl)) : null));
      });
      li.appendChild(ul);
    }
    li.appendChild(h('span', { class: 'afm-pe' }, f ? h('span', { class: 'afm-fonte' }, 'Fonte: ', linkFonte(f)) : h('span', { class: 'afm-fonte' }, 'Sem fonte indicada.'), grau(a)));
    return li;
  }
  /** as marcas de um bloco (uma por tipo e por grau, sem repetir) e a lista inteira das afirmações num toque */
  function deOnde(ids) {
    var afs = (ids || []).map(function (id) { return por(P.v.afirmacoes, id); }).filter(Boolean);
    if (!afs.length) return null;
    var marcas = h('span', { class: 'pt-marcas' }), vistos = {};
    cada(afs, function (a) {
      if (a.tipo && a.tipo !== 'fato' && !vistos['t' + a.tipo]) { vistos['t' + a.tipo] = 1; marcas.appendChild(h('span', { class: 'selo leitura' }, TIPO_CURTO[a.tipo] || a.tipo)); }
      if (a.certeza && a.certeza !== 'alta' && !vistos['g' + a.certeza]) { vistos['g' + a.certeza] = 1; marcas.appendChild(h('span', { class: 'selo ' + (a.certeza === 'media' ? 'media' : 'baixa') }, rotGrau(a.certeza))); }
    });
    var ul = h('ul', { class: 'afms' });
    cada(afs, function (a) { ul.appendChild(afirmacao(a)); });
    return h('details', { class: 'de-onde pt-de-onde' },
      h('summary', null, h('span', { class: 'k' }, 'De onde vem'), h('span', { class: 'pequeno fraco' }, ' ' + afs.length + (afs.length === 1 ? ' afirmação' : ' afirmações')), marcas.firstChild ? marcas : null),
      ul);
  }

  // ---------- fichas: foto (aqui) e, pelo leitor das unidades, vídeo, filme, livro e debate ----------
  function srcImg(arq, w) { return A.raiz + 'img/' + arq + '-' + w + '.webp'; }
  function credito(im) {
    if (UI() && UI().credito) return UI().credito(im);
    return h('span', { class: 'credito' }, txt(im.autor) || 'Autor desconhecido', im.licenca ? ' · ' : '', U.link(txt(im.licenca), im.licenca_url));
  }
  function imagem(id) { return por(P.v && P.v.midias && P.v.midias.imagens, id); }
  // a coluna larga do computador pede a de 1280 (antes, 720px fazia a página ficar com a de 640 esticada)
  var SIZES = '(min-width: 1100px) min(1100px, 60vw), 100vw';
  function foto(im, dentro) {
    if (!im || !U.idOk(im.arquivo)) return null;
    var w = +im.largura || 1280, hh = +im.altura || Math.round(w * 0.66);
    var img = h('img', {
      src: srcImg(im.arquivo, 640), srcset: srcImg(im.arquivo, 640) + ' 640w, ' + srcImg(im.arquivo, 1280) + ' 1280w',
      sizes: SIZES, width: String(w), height: String(hh), alt: txt(im.alt), loading: 'lazy', decoding: 'async'
    });
    // a foto em pé tem largura definida pela proporção (antes de carregar, dentro do botão de ver maior, ela ficava com
    // altura zero e, ao carregar, crescia e empurrava o texto e as peças de baixo para fora da tela)
    if (hh > w * 1.05) { img.classList.add('pt-alta'); img.style.setProperty('--ar', String(Math.round(w / hh * 10000) / 10000)); }
    var fig = h('figure', { class: 'bl-foto' });
    // a imagem vira o botão de ver maior (o visor, pelo leitor das unidades); legenda e crédito ficam fora dele
    fig.appendChild(dentro || (UI() && UI().fotoAbre ? UI().fotoAbre(im, img, fig) : img));
    fig.appendChild(h('figcaption', null, im.legenda ? h('span', { class: 'legenda' }, txt(im.legenda)) : null, ' ', credito(im)));
    return fig;
  }
  function C() { return { u: P.pseudo, atlas: P.atlas }; }
  function midia(tipo, id) { var m = P.v && P.v.midias; return por(m && m[tipo], id); }

  // ---------- os blocos (os mesmos das unidades; sem aposta, jogo, exercício nem "enquanto") ----------
  var BLOCOS = {
    texto: function (b) {
      var el = h('div', { class: 'bl-texto' });
      if (b.titulo) el.appendChild(h('h3', null, txt(b.titulo)));
      cada(b.texto, function (p) { el.appendChild(h('p', null, txt(p))); });
      var d = deOnde(b.afirma);
      if (d) el.appendChild(d);
      return el;
    },
    foto: function (b) { return foto(imagem(b.img)); },
    olhe: function (b) {
      var im = imagem(b.img);
      if (!im || !U.idOk(im.arquivo) || !Array.isArray(b.pontos) || !b.pontos.length) return foto(im);
      var w = +im.largura || 1280, hh = +im.altura || 860;
      var quadro = h('div', { class: 'olhe-quadro' },
        h('img', { src: srcImg(im.arquivo, 1280), srcset: srcImg(im.arquivo, 640) + ' 640w, ' + srcImg(im.arquivo, 1280) + ' 1280w', sizes: SIZES, width: String(w), height: String(hh), alt: txt(im.alt), loading: 'lazy', decoding: 'async' }));
      var fala = h('div', { class: 'olhe-fala', 'aria-live': 'polite' }, h('p', { class: 'pequeno fraco' }, 'Toque nos pontos numerados para olhar de perto.'));
      var lista = h('ol', { class: 'olhe-lista' }), bts = [];
      function mostra(i) {
        var p = b.pontos[i];
        bts.forEach(function (x, j) { x.forEach(function (bt) { bt.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); });
        U.limpa(fala);
        fala.appendChild(h('p', null, h('strong', null, (i + 1) + '. ' + txt(p.titulo) + ' '), txt(p.texto)));
      }
      cada(b.pontos, function (p, i) {
        var x = Math.max(0, Math.min(1, +p.x || 0)), y = Math.max(0, Math.min(1, +p.y || 0));
        var pt = h('button', { type: 'button', class: 'olhe-pt', 'aria-pressed': 'false', 'aria-label': 'Ponto ' + (i + 1) + ': ' + txt(p.titulo), onclick: function () { mostra(i); } }, String(i + 1));
        pt.style.setProperty('left', (x * 100).toFixed(2) + '%');
        pt.style.setProperty('top', (y * 100).toFixed(2) + '%');
        quadro.appendChild(pt);
        var li = h('button', { type: 'button', class: 'olhe-li', 'aria-pressed': 'false', onclick: function () { mostra(i); } }, (i + 1) + '. ' + txt(p.titulo));
        lista.appendChild(h('li', null, li));
        bts.push([pt, li]);
      });
      var caixaO = h('div', { class: 'bl-olhe' }, h('p', { class: 'k' }, 'Olhe de perto'), foto(im, quadro), fala, lista);
      if (UI() && UI().olheMaior) UI().olheMaior(quadro, fala, caixaO);
      return caixaO;
    },
    peca: function (b) {
      if (!U.idOk(b.peca)) return null;
      var alvo = h('div', { class: 'bl-peca-alvo' });
      var caixa = h('div', { class: 'bl-peca' }, alvo,
        b.descricao ? h('details', { class: 'pc-texto' }, h('summary', null, 'Em texto'), h('p', null, txt(b.descricao))) : null);
      // peça que ainda não existe (ou que falhou): o quadro some e a descrição fica aberta, como texto
      var pr = A.vigiaPeca(alvo, b.peca, b.args || {}, { atlas: P.atlas, verbete: P.v, unidade: P.pseudo }).then(function () {
        if (alvo.classList.contains('vazia')) { caixa.classList.add('pt-peca-texto'); var d = caixa.querySelector('details'); if (d) d.open = true; }
      });
      // "Ver maior": a peça já montada vai para o visor e volta ao fechar
      var topo = UI() && UI().pecaTopo ? UI().pecaTopo(b.peca, alvo, caixa, b.titulo || (b.args && b.args.titulo), pr) : null;
      if (topo) caixa.insertBefore(topo, alvo);
      return caixa;
    },
    citacao: function (b) {
      var f = fonteDe(b.fonte);
      return h('figure', { class: 'bl-cita' },
        h('blockquote', null, h('p', null, txt(b.texto))),
        h('figcaption', null,
          b.autor ? h('span', null, txt(b.autor) + ', ') : null,
          b.obra ? h('cite', null, txt(b.obra)) : null,
          b.onde ? h('span', null, ', ' + txt(b.onde)) : null,
          b.tradutor ? h('span', { class: 'fraco' }, '. Tradução: ' + txt(b.tradutor)) : null,
          f ? h('span', { class: 'fonte-cita' }, ' · ', linkFonte(f)) : null));
    },
    video: function (b) { var v = midia('videos', b.video); return v && UI() ? UI().cartaoVideo(v, C()) : semFicha(v, 'Vídeo'); },
    filme: function (b) { var f = midia('filmes', b.filme); return f && UI() ? UI().cartaFilme(f, { dominio: P.n.dominio }) : semFicha(f, 'Filme'); },
    livro: function (b) { var l = midia('livros', b.livro); return l && UI() ? UI().cartaLivro(l, { dominio: P.n.dominio }) : semFicha(l, 'Livro'); },
    lentes: function (b) {
      var lentes = (P.v.lentes || []).filter(function (l) { return l && l.id; });
      if (!lentes.length) return null;
      var nomes = {}, base = [];
      (P.atlas.lentes || []).forEach(function (l) { nomes[l.id] = l.nome; base.push(l.id); });
      var ordem = Array.isArray(b.ordem) && b.ordem.length ? b.ordem : base;
      lentes.sort(function (x, y) { var i = ordem.indexOf(x.id), j = ordem.indexOf(y.id); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
      var mesa = h('div', { class: 'lentes-mesa pt-lentes', role: 'list' });
      cada(lentes, function (l) {
        var f = fonteDe(l.fonte);
        mesa.appendChild(h('article', { class: 'lente aberta' + (l.id === 'tradicao' ? ' tradicao' : ''), role: 'listitem' },
          h('h4', null, nomes[l.id] || l.id),
          h('p', { class: 'lente-diz' }, txt(l.diz)),
          l.quem ? h('p', { class: 'pequeno' }, h('strong', null, 'Quem: '), txt(l.quem)) : null,
          l.objecao ? h('div', { class: 'lente-obj' }, h('p', { class: 'k' }, 'O que ela não explica'), h('p', null, txt(l.objecao))) : null,
          h('p', { class: 'pequeno' }, f ? h('span', null, 'Fonte: ', linkFonte(f), ' ') : null, grau(l))));
      });
      return h('div', { class: 'bl-lentes' }, h('p', { class: 'k' }, 'Lentes lado a lado'),
        h('h3', null, 'Por que é assim? ' + lentes.length + (lentes.length === 1 ? ' explicação' : ' explicações')),
        h('p', { class: 'pequeno fraco' }, 'A voz da tradição vem primeiro. Cada lente diz o que explica e o que deixa de fora.'), mesa);
    },
    debate: function (b) { var d = por(P.v.debates, b.debate); return d && UI() && UI().debate ? UI().debate(d, C()) : null; },
    fios: function (b) {
      var l = (b.conexoes || []).map(function (id) { return por(P.v.conexoes, id); }).filter(Boolean);
      if (!l.length) return null;
      var ul = h('ul', { class: 'cxs pt-cxs' });
      cada(l, function (c) { ul.appendChild(cartaoLigacao(c)); });
      return h('div', { class: 'bl-fios' }, h('p', { class: 'k' }, 'Fios daqui'), ul);
    }
  };
  function semFicha(m, nome) {
    if (!m) return null;
    return h('div', { class: 'midia' }, h('div', { class: 'midia-corpo' }, h('p', { class: 'k' }, nome), h('h3', { class: 'midia-t' }, txt(m.titulo))));
  }
  var COM_NOTA = { texto: 1, foto: 1, olhe: 1, peca: 1, citacao: 1, video: 1, lentes: 1, fios: 1, filme: 1, livro: 1 };

  // ---------- notas do ponto (guarda: { p, bloco, texto }) ----------
  function notasDoBloco(bloco, aoMudar, rotulo) {
    var caixa = h('div', { class: 'bl-notas' });
    var aberto = false;
    function desenha() {
      U.limpa(caixa);
      var l = G().notas({ p: P.id, bloco: bloco });
      var bt = h('button', { type: 'button', class: 'nota-bt', 'aria-expanded': aberto ? 'true' : 'false', onclick: function () { aberto = !aberto; desenha(); if (aberto) { var t = caixa.querySelector('textarea'); if (t) t.focus(); } } },
        U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: 'M4 20h4L19 9l-4-4L4 16z' })),
        h('span', null, l.length ? (l.length === 1 ? '1 nota' : l.length + ' notas') : (rotulo || 'Anotar')));
      caixa.appendChild(bt);
      if (!aberto) return;
      var ul = h('ul', { class: 'notas-l' });
      cada(l, function (n) {
        ul.appendChild(h('li', null, h('p', null, n.texto), h('p', { class: 'pequeno fraco' }, dataBR(n.em), ' · ',
          h('button', { type: 'button', class: 'link-bt', onclick: function () { G().apagaNota(n.id); desenha(); if (aoMudar) aoMudar(); } }, 'apagar'))));
      });
      if (l.length) caixa.appendChild(ul);
      var ta = h('textarea', { rows: '3', maxlength: '4000', 'aria-label': 'Nova nota sobre este trecho', placeholder: 'O que este trecho lembra você? Fica só neste aparelho.' });
      caixa.appendChild(ta);
      caixa.appendChild(h('div', { class: 'campo-pe' },
        h('button', { type: 'button', class: 'bt', onclick: function () { if (!ta.value.trim()) return; G().nota({ p: P.id, bloco: bloco, texto: ta.value }); desenha(); if (aoMudar) aoMudar(); U.anuncia('Nota guardada.'); } }, 'Guardar a nota'),
        h('button', { type: 'button', class: 'link-bt', onclick: function () { aberto = false; desenha(); } }, 'Fechar')));
    }
    desenha();
    return caixa;
  }

  // ---------- estado da página ----------
  var P = { el: null, id: null, sec: null, n: null, v: null, atlas: null, cx: null, pseudo: null, obs: null, gen: 0, raiz: null, serieRola: 0 };
  // a pessoa rolou de propósito: para de acertar a rolagem pedida
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { P.serieRola++; }, { passive: true, capture: true }); });
  function no(id) {
    if (app().no) return app().no(id);
    return por(P.atlas && P.atlas.nos, id);
  }
  function molde(m) { return (P.atlas && P.atlas.moldes && P.atlas.moldes[m]) || null; }
  function moldeDoNo(n) { return n.molde || (P.atlas && P.atlas.molde_do_tipo && P.atlas.molde_do_tipo[n.tipo]) || null; }
  function dominio(id) { return por(P.atlas && P.atlas.dominios, id); }
  function era(id) { return por(P.atlas && P.atlas.eras, id); }
  function unidade(id) { return por(P.atlas && P.atlas.unidades, id); }
  function fecha() {
    var a = app();
    if (typeof a.fechaPainel === 'function') { a.fechaPainel(); return; }
    if (typeof a.fechaUnidade === 'function') { a.fechaUnidade(); return; }
    A.ir('atlas');
  }

  // ---------- a barra do topo (fechar, título, seções, tela cheia) ----------
  function barraTopo(n) {
    var lado = app().ladoALado && app().ladoALado();
    var seBt = h('button', { type: 'button', class: 'bt bt-p pt-bt-s', 'aria-haspopup': 'true', 'aria-expanded': 'false', hidden: true, onclick: function () {
      var bt = this;
      if (!A.sobretela) return;
      A.sobretela(bt, function (el, fechaS) { el.appendChild(h('p', { class: 'sob-tit' }, 'Seções')); el.appendChild(listaSecoes(function (id) { fechaS(); vaiSecao(id); })); }, { rotulo: 'Seções do verbete' });
    } }, 'Seções ▾');
    P.botaoS = seBt;
    var cheia = h('button', { type: 'button', class: 'ic-bt un-cheia', 'aria-pressed': doc.documentElement.classList.contains('painel-cheio') ? 'true' : 'false', 'aria-label': 'Tela cheia',
      onclick: function () { if (app().telaCheia) { var v = app().telaCheia(); this.setAttribute('aria-pressed', v ? 'true' : 'false'); } } },
      U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5' })));
    return h('div', { class: 'un-topo pt-topo', 'data-dominio': n ? n.dominio : null },
      h('button', { type: 'button', class: 'ic-bt un-fecha', 'aria-label': 'Fechar o ponto', onclick: fecha },
        U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: lado ? 'M6 6l12 12M18 6 6 18' : 'M15 5l-7 7 7 7' }))),
      h('p', { class: 'un-topo-t' }, n ? U.glifo(n.dominio) : null, h('span', null, n ? txt(n.curto || n.titulo) : 'Ponto')),
      seBt, cheia);
  }

  // ---------- o cabeçalho ----------
  function cabecalho(n, v) {
    var d = dominio(n.dominio), e = era(n.era);
    var m = molde(v ? v.molde : moldeDoNo(n));
    var tipos = P.atlas.tipos_no || {};
    var tam = v && P.atlas.tamanhos_verbete ? P.atlas.tamanhos_verbete[v.tamanho] : null;
    var k = [d ? d.nome : null, m ? m.nome : (tipos[n.tipo] || null), e ? e.nome : null].filter(Boolean).join(' · ');
    var selos = h('p', { class: 'un-selos pt-selos' });
    if (tam) selos.appendChild(h('span', { class: 'selo pt-tam' }, txt(tam.nome) + (tam.minutos ? ' · ' + tam.minutos + ' min' : '')));
    if (v && v.fe_hoje && P.atlas.fe_hoje && P.atlas.fe_hoje[v.fe_hoje]) selos.appendChild(h('span', { class: 'selo' }, P.atlas.fe_hoje[v.fe_hoje]));
    if (v && v.revisao_externa && v.revisao_externa.pendente) selos.appendChild(h('span', { class: 'selo pendente' }, txt(v.revisao_externa.texto) || 'Ainda não lida por alguém de dentro.'));
    if (n.estado !== 'aberto') selos.appendChild(h('span', { class: 'selo baixa' }, 'ainda por abrir'));
    P.seloLido = h('span', { class: 'selo pt-lido', hidden: true });
    selos.appendChild(P.seloLido);
    var nomes = v && Array.isArray(v.nomes) && v.nomes.length ? v.nomes : (Array.isArray(n.nomes) ? n.nomes : []);
    var h1 = h('h1', { tabindex: '-1' }, txt(n.titulo));
    P.h1 = h1;
    var acoes = h('div', { class: 'pt-acoes' });
    if (v) {
      P.btLido = h('button', { type: 'button', class: 'bt pri pt-lido-topo', onclick: function () { alternaLido(); } }, 'Marcar como lido');
      acoes.appendChild(P.btLido);
    }
    P.btDepois = h('button', { type: 'button', class: 'bt pt-depois-bt', 'aria-pressed': 'false', onclick: function () {
      var agora = !G().depois(P.id);
      G().depois(P.id, agora);
      pintaEstado();
      U.anuncia(agora ? 'Guardado em "quero ver depois".' : 'Saiu de "quero ver depois".');
    } }, 'Quero ver depois');
    acoes.appendChild(P.btDepois);
    var saidas = h('nav', { class: 'un-saidas pt-saidas', 'aria-label': 'Ver este ponto em outro lugar' },
      h('button', { type: 'button', class: 'chip', onclick: function () { irAtlas({ v: 'mapa' }, n.id); } }, 'Ver no mapa'),
      h('button', { type: 'button', class: 'chip', onclick: function () { irAtlas({ v: 'tempo' }, n.id); } }, 'Ver no tempo'),
      h('button', { type: 'button', class: 'chip', onclick: function () { irAtlas({ v: 'fios' }, n.id); } }, 'Puxar o fio'),
      h('button', { type: 'button', class: 'chip', onclick: function () { A.ir({ modo: 'brincar', q: { j: 'dois', a: n.id } }); } }, 'Comparar com…'));
    return h('header', { class: 'un-cab pt-cab', 'data-era': n.era || null, 'data-dominio': n.dominio },
      h('p', { class: 'un-k' }, d ? U.glifo(n.dominio) : null, h('span', null, k)),
      h1,
      nomes.length ? h('p', { class: 'pt-nomes' }, h('span', { class: 'fraco' }, 'Outros nomes: '), nomes.map(txt).join(' · ')) : null,
      h('p', { class: 'un-ancora pequeno' }, [n.quando_txt || U.ano(n.inicio), n.lugar].filter(Boolean).join(' · ')),
      selos, acoes, saidas);
  }
  function pintaEstado() {
    try {
      var lido = G().lido(P.id), depois = G().depois(P.id);
      if (P.seloLido) { P.seloLido.hidden = !lido; P.seloLido.textContent = lido ? 'lido em ' + dataBR(lido) : ''; }
      if (P.btLido) { P.btLido.textContent = lido ? 'Lido ✓' : 'Marcar como lido'; P.btLido.classList.toggle('pri', !lido); P.btLido.setAttribute('aria-pressed', lido ? 'true' : 'false'); }
      if (P.btDepois) { P.btDepois.setAttribute('aria-pressed', depois ? 'true' : 'false'); P.btDepois.textContent = depois ? 'Na lista de depois ✓' : 'Quero ver depois'; }
      Array.prototype.forEach.call(P.el.querySelectorAll('.pt-lido-bt'), function (b) { b.textContent = lido ? 'Lido ✓ (desmarcar)' : 'Marcar como lido'; b.classList.toggle('pri', !lido); b.setAttribute('aria-pressed', lido ? 'true' : 'false'); });
      Array.prototype.forEach.call(P.el.querySelectorAll('.pt-cartoes-st'), function (s) { s.textContent = cartoesTexto(); });
    } catch (e) { /* segue */ }
  }
  function cartoesTexto() {
    var ks = (P.v && P.v.cartoes) || [];
    if (!ks.length) return '';
    var dentro = ks.filter(function (k) { return G().cartao('p.' + k.id); }).length;
    if (dentro) return dentro + ' de ' + ks.length + (ks.length === 1 ? ' cartão está' : ' cartões estão') + ' na sua revisão.';
    return 'Ao marcar como lido, ' + (ks.length === 1 ? 'o cartão entra' : 'os ' + ks.length + ' cartões entram') + ' na revisão: voltam em 1, 3, 7, 21, 60, 180 e 365 dias.';
  }
  function alternaLido() {
    var lido = !!G().lido(P.id);
    var r;
    if (lido) {
      r = G().marcaLido(P.id, false);
      U.anuncia('Desmarcado.' + (r && r.sairam ? ' ' + r.sairam + ' cartões saíram da revisão.' : ''));
    } else {
      r = G().marcaLido(P.id, true, { cartoes: ((P.v && P.v.cartoes) || []).map(function (k) { return k.id; }), R: A.revisao, dia: U.hoje() });
      U.anuncia('Marcado como lido.' + (r && r.entraram ? ' ' + r.entraram + (r.entraram === 1 ? ' cartão entrou' : ' cartões entraram') + ' na revisão: o primeiro volta amanhã.' : ''));
    }
    if (app().contas) try { app().contas(); } catch (e) { /* segue */ }
    pintaEstado();
    var st = P.el.querySelector('.pt-fim-st');
    if (st && r) st.textContent = lido ? 'Desmarcado.' : ('Marcado como lido.' + (r.entraram ? ' ' + r.entraram + (r.entraram === 1 ? ' cartão entrou' : ' cartões entraram') + ' na revisão. O primeiro volta amanhã.' : ''));
  }

  // ---------- índice das seções ----------
  function secoesDe(v) {
    var m = molde(v.molde), fixos = {};
    if (m) (m.secoes || []).forEach(function (s) { fixos[s.id] = s.titulo; });
    return (v.secoes || []).filter(function (s) { return s && U.idOk(s.id); }).map(function (s) { return { id: s.id, titulo: fixos[s.id] || txt(s.titulo), blocos: s.blocos || [] }; });
  }
  function listaSecoes(aoEscolher) {
    var ol = h('ol', { class: 'pt-ind-l' });
    var vistas = (G().ponto(P.id) || {}).secoes || [];
    cada(P.secoes, function (s, i) {
      var vista = vistas.indexOf(s.id) >= 0;
      ol.appendChild(h('li', null, h('a', {
        href: '#/p/' + P.id + '/' + s.id, class: 'pt-ind-a' + (vista ? ' vista' : ''), 'data-sec': s.id, 'aria-current': s.id === P.atual ? 'location' : null,
        onclick: function (ev) { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); aoEscolher(s.id); }
      }, h('span', { class: 'pt-ind-n num', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'pt-ind-t' }, s.titulo))));
    });
    return ol;
  }
  function marcaIndice(id) {
    if (P.atual === id) return;
    P.atual = id;
    Array.prototype.forEach.call(P.el.querySelectorAll('.pt-ind-a'), function (a) {
      if (a.getAttribute('data-sec') === id) {
        a.setAttribute('aria-current', 'location');
        // no celular o índice é uma fita que corre de lado: o item atual fica à vista
        var fita = a.closest('.pt-indice');
        if (fita && fita.scrollWidth > fita.clientWidth + 4) try { fita.scrollTo({ left: Math.max(0, a.offsetLeft - 16), behavior: U.reduz ? 'auto' : 'smooth' }); } catch (e) { /* segue */ }
      } else a.removeAttribute('aria-current');
    });
    var i = 0; cada(P.secoes, function (s, j) { if (s.id === id) i = j; });
    if (P.botaoS) P.botaoS.textContent = 'Seção ' + (i + 1) + ' de ' + P.secoes.length + ' ▾';
    try { if (G().vistaSecao(P.id, id)) { var a2 = P.el.querySelector('.pt-ind-a[data-sec="' + id + '"]'); if (a2) a2.classList.add('vista'); } } catch (e) { /* segue */ }
    // o endereço acompanha a leitura (sem entrar no histórico): o link mandado abre na mesma seção
    if (app().troca) try { app().troca({ modo: 'p', partes: [P.id, id], q: {} }); } catch (e) { /* segue */ }
  }
  /** a caixa que rola: o painel ao lado (computador) ou a janela */
  function rolador(el) {
    var p = el && el.parentElement;
    while (p && p !== doc.body) {
      var s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 2) return p;
      p = p.parentElement;
    }
    return null;
  }
  function folgaTopo(cx) {
    var t = P.el.querySelector('.pt-topo'), f = (t ? t.getBoundingClientRect().height : 52) + 10;
    var fita = P.el.querySelector('.pt-indice');
    if (fita && getComputedStyle(fita).position === 'sticky' && fita.getBoundingClientRect().height < 90) f += fita.getBoundingClientRect().height;
    if (!cx) { var topo = doc.getElementById('topo'); if (topo && getComputedStyle(topo).position !== 'static') f += topo.getBoundingClientRect().height; }
    return f;
  }
  function rolaPara(el, suave) {
    if (!el) return;
    var cx = rolador(el), comp = suave && !U.reduz ? 'smooth' : 'auto';
    function alvo() { return cx ? Math.max(0, cx.scrollTop + el.getBoundingClientRect().top - cx.getBoundingClientRect().top - folgaTopo(cx)) : Math.max(0, el.getBoundingClientRect().top + window.scrollY - folgaTopo(null)); }
    function vai(b) { var t = alvo(); if (cx) cx.scrollTo({ top: t, behavior: b }); else window.scrollTo({ top: t, behavior: b }); return t; }
    try { vai(comp); } catch (e) { el.scrollIntoView(); return; }
    // as peças e as fotos de cima podem crescer enquanto a página rola: confere e acerta, se a pessoa não mexeu
    var serie = ++P.serieRola;
    [700, 1500].forEach(function (ms) {
      setTimeout(function () {
        try {
          if (serie !== P.serieRola || !doc.body.contains(el)) return;
          var t = cx ? el.getBoundingClientRect().top - cx.getBoundingClientRect().top : el.getBoundingClientRect().top;
          var f = folgaTopo(cx);
          if (Math.abs(t - f) > 40) vai('auto');
        } catch (e) { /* segue */ }
      }, ms);
    });
  }
  // ---------- onde a pessoa estava: o Voltar de outro ponto devolve ao mesmo lugar da página ----------
  // A posição vai no estado da entrada do histórico (history.state.ptRola), gravada ao rolar (com espera) e logo antes de
  // qualquer toque que possa sair da página. Uma entrada nova (um link) não tem posição: abre no começo ou na seção pedida.
  var esperaRola = 0;
  // a âncora é um pedaço da página (seção, bloco, parte do fim) e quanto dele já passou do topo: as peças e as fotos
  // podem ter outra altura na volta, e a posição em pixels sozinha cairia em outro lugar
  var SEL_ANCORA = '.pt-cab, .pt-sec, .pt-sec > .bl, .pt-fim-s, .pt-fontes, .pt-hoje';
  function topoRef(cx) { return cx ? cx.getBoundingClientRect().top : 0; }
  function guardaRolagem() {
    try {
      if (!P.raiz || !P.id || !doc.body.contains(P.raiz) || P.restaurando) return;
      var cx = rolador(P.raiz), y = Math.round(cx ? cx.scrollTop : (window.scrollY || 0)), ref = topoRef(cx) + 60;
      var ls = P.raiz.querySelectorAll(SEL_ANCORA), a = -1, o = 0;
      for (var i = 0; i < ls.length; i++) { var t = ls[i].getBoundingClientRect().top; if (t <= ref) { a = i; o = Math.round(t - ref); } else break; }
      var st = history.state && typeof history.state === 'object' ? Object.assign({}, history.state) : {};
      var r0 = st.ptRola;
      if (r0 && r0.id === P.id && r0.y === y && r0.a === a) return;
      st.ptRola = { id: P.id, y: y, a: a, o: o };
      history.replaceState(st, '');
    } catch (e) { /* segue */ }
  }
  doc.addEventListener('scroll', function () { if (!P.raiz) return; clearTimeout(esperaRola); esperaRola = setTimeout(guardaRolagem, 250); }, { capture: true, passive: true });
  doc.addEventListener('click', function () { if (P.raiz) { clearTimeout(esperaRola); guardaRolagem(); } }, true);
  window.addEventListener('pagehide', function () { if (P.raiz) guardaRolagem(); });
  function rolagemGuardada(id) {
    try { var r = history.state && history.state.ptRola; return r && r.id === id && typeof r.y === 'number' && r.y > 0 ? r : null; } catch (e) { return null; }
  }
  /** volta à posição guardada; as fotos e peças de cima podem crescer: acerta de novo, se a pessoa não mexeu */
  function restauraRolagem(r, gen) {
    var serie = P.serieRola;
    P.restaurando = true;
    function vai() {
      try {
        if (gen !== P.gen || serie !== P.serieRola || !P.raiz) return;
        var cx = rolador(P.raiz), agora = cx ? cx.scrollTop : (window.scrollY || 0), alvo = r.y;
        var el = typeof r.a === 'number' && r.a >= 0 ? P.raiz.querySelectorAll(SEL_ANCORA)[r.a] : null;
        if (el) alvo = agora + (el.getBoundingClientRect().top - (topoRef(cx) + 60)) - (r.o || 0);
        if (Math.abs(alvo - agora) < 2) return;
        if (cx) cx.scrollTop = alvo; else window.scrollTo(0, alvo);
      } catch (e) { /* segue */ }
    }
    vai();
    [60, 250, 600, 1200, 2000].forEach(function (ms) { setTimeout(vai, ms); });
    setTimeout(function () { if (gen === P.gen) P.restaurando = false; }, 2100);
    try { if (P.h1) P.h1.focus({ preventScroll: true }); } catch (e) { /* segue */ }
  }
  function vaiSecao(id, direto) {
    var s = P.el.querySelector('#pt-s-' + id);
    if (!s) return;
    if (A.fechaSobretela) A.fechaSobretela(true);
    rolaPara(s, !direto);
    P.travaSpy = Date.now();
    marcaIndice(id);
    var t = s.querySelector('h2'); if (t) try { t.focus({ preventScroll: true }); } catch (e) { /* segue */ }
  }
  function vigiaSecoes(art) {
    if (P.obs) { P.obs.disconnect(); P.obs = null; }
    if (!('IntersectionObserver' in window)) return;
    var secs = art.querySelectorAll('.pt-sec');
    P.obs = new IntersectionObserver(function (es) {
      if (P.travaSpy && Date.now() - P.travaSpy < 900) return;
      es.forEach(function (e) { if (e.isIntersecting) marcaIndice(e.target.getAttribute('data-sec')); });
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });
    Array.prototype.forEach.call(secs, function (s) { P.obs.observe(s); });
  }

  // ---------- uma seção (como uma sessão da unidade, sem aposta nem relógio) ----------
  function secao(s, i, tot) {
    var sec = h('section', { class: 'pt-sec', id: 'pt-s-' + s.id, 'data-sec': s.id, 'aria-labelledby': 'pt-h-' + s.id });
    sec.appendChild(h('header', { class: 'un-s-cab pt-s-cab' },
      h('p', { class: 'k' }, 'Seção ' + (i + 1) + ' de ' + tot),
      h('h2', { id: 'pt-h-' + s.id, tabindex: '-1' }, s.titulo)));
    cada(s.blocos, function (b, j) {
      if (!b || !tem(BLOCOS, b.t)) return;
      var corpo = BLOCOS[b.t](b);
      if (!corpo) return;
      var chave = b.id && U.idOk(b.id) ? b.id : s.id + '-' + (j + 1);
      var bl = h('div', { class: 'bl bl-t-' + b.t + (b.t === 'peca' && U.idOk(b.peca) ? ' bl-p-' + b.peca : ''), 'data-bloco': chave }, corpo);
      if (tem(COM_NOTA, b.t)) bl.appendChild(notasDoBloco(chave, function () { pintaNotasMargem(); }));
      sec.appendChild(bl);
    });
    return sec;
  }

  // ---------- ligações (cartão de uma conexão, com a outra ponta clicável) ----------
  function traco(tipo) {
    if (UI() && UI().traco) return UI().traco(tipo, P.atlas);
    return U.s('svg', { class: 'traco traco-tracejada', viewBox: '0 0 36 10', 'aria-hidden': 'true', focusable: 'false' }, U.s('line', { x1: 3, y1: 5, x2: 33, y2: 5 }));
  }
  function leituraDe(t) {
    var s = txt(t).trim().replace(/\.$/, '');
    if (!s) return '';
    var m = /^leitura\b\s*(.*)$/i.exec(s), a = /^(o|a|os|as)\s+(.*)$/.exec(s), resto;
    if (m) resto = m[1]; else if (a) resto = 'd' + a[1] + ' ' + a[2]; else if (/^Aprendiz\b/.test(s)) resto = 'do ' + s; else resto = 'de ' + s;
    return ('Leitura ' + resto).trim();
  }
  function outroDe(c) { return c.outro || (c.de === P.id ? c.para : c.de); }
  function botaoPonto(id, extra) {
    var n = no(id);
    if (!n) return h('span', { class: 'pt-ponto-b esq' }, txt(id));
    return h('a', { href: '#/p/' + n.id, class: 'pt-ponto-b' + (n.estado === 'aberto' ? '' : ' esq'), 'data-dominio': n.dominio,
      onclick: function (ev) { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); irPonto(n.id); } },
      U.glifo(n.dominio), h('span', { class: 'pt-ponto-t' }, txt(n.titulo)),
      n.verbete ? h('span', { class: 'pt-ponto-v', title: n.verbete === 'completo' ? 'Tem página de estudo completa' : 'Tem página de estudo curta' }, n.verbete === 'completo' ? 'página completa' : 'página curta') : null,
      h('span', { class: 'pt-ponto-q fraco' }, extra || (n.quando_txt || U.ano(n.inicio))));
  }
  function cartaoLigacao(c, compacto) {
    var t = P.atlas.tipos_conexao && P.atlas.tipos_conexao[c.tipo];
    var outro = outroDe(c), pend = !!c.pendente || !no(outro);
    var seta = c.dirigida ? (c.de === P.id ? '→' : '←') : '↔';
    var li = h('li', { class: 'cx pt-cx' + (c.base === 'leitura' ? ' leitura' : '') + (pend ? ' pendente' : '') });
    li.appendChild(h('p', { class: 'cx-tipo' }, traco(c.tipo), h('span', null, t ? t.nome : txt(c.tipo)),
      c.base === 'leitura' ? h('span', { class: 'selo leitura' }, 'leitura do Aprendiz') : null));
    li.appendChild(h('p', { class: 'pt-cx-o' }, h('span', { class: 'at-seta', 'aria-hidden': 'true' }, seta), ' ',
      pend ? h('span', { class: 'pt-ponto-b esq' }, h('span', { class: 'pt-ponto-t' }, txt(c.outro_titulo || outro)), h('span', { class: 'pt-ponto-q fraco' }, 'ainda por abrir')) : botaoPonto(outro)));
    if (c.titulo) li.appendChild(h('h4', { class: 'cx-t' }, txt(c.titulo)));
    if (compacto) return li;
    if (c.texto) li.appendChild(h('p', null, txt(c.texto)));
    if (c.de_quem) li.appendChild(h('p', { class: 'pequeno fraco' }, leituraDe(c.de_quem)));
    var f = c.fonte && typeof c.fonte === 'object' ? c.fonte : null;
    li.appendChild(h('p', { class: 'cx-pe pequeno' }, f ? h('span', null, 'Fonte: ', U.link(txt(f.titulo), f.url), ' ') : (c.base === 'leitura' ? h('span', { class: 'fraco' }, 'Aproximação nossa, sem fonte que a defenda. ') : null), grau(c)));
    return li;
  }

  // ---------- "Daqui para onde" ----------
  /** o "daqui" do verbete; sem verbete, calculado aqui com o atlas e as conexões */
  function daquiDe(v, n) {
    if (v && v.daqui) {
      var cs = v.conexoes || [];
      return {
        documentadas: (v.daqui.documentadas || []).map(function (id) { return por(cs, id); }).filter(Boolean),
        leituras: (v.daqui.leituras || []).map(function (id) { return por(cs, id); }).filter(Boolean),
        pendentes: cs.filter(function (c) { return c && c.pendente; }),
        fios: (v.fios || []).filter(Boolean),
        ao_mesmo_tempo: (v.daqui.ao_mesmo_tempo || []).filter(function (id) { return no(id); }),
        unidades: (v.daqui.unidades || []).filter(function (id) { return unidade(id); })
      };
    }
    var cx = P.cx || {}, todas = (cx.conexoes || []).filter(function (c) { return c && (c.de === n.id || c.para === n.id) && no(c.de) && no(c.para); });
    var fios = [];
    cada(cx.fios, function (f) {
      var ps = f.passos || [];
      ps.forEach(function (p, i) {
        if (!p || p.no !== n.id) return;
        var a = ps[i - 1], d = ps[i + 1];
        fios.push({ id: f.id, titulo: f.titulo, pergunta: f.pergunta, passo: i, total: ps.length,
          antes: a ? { no: a.no, titulo: (no(a.no) || {}).titulo || a.no, ponte: p.ponte } : null,
          depois: d ? { no: d.no, titulo: (no(d.no) || {}).titulo || d.no, ponte: d.ponte } : null });
      });
    });
    return {
      documentadas: todas.filter(function (c) { return c.base !== 'leitura'; }),
      leituras: todas.filter(function (c) { return c.base === 'leitura'; }),
      pendentes: [], fios: fios,
      ao_mesmo_tempo: aoMesmoTempo(n),
      unidades: (n.unidades || []).filter(function (id) { return unidade(id); })
    };
  }
  /** dois pontos abertos de outro continente (nunca "mundo"), com o início mais perto; de continentes diferentes quando dá */
  function aoMesmoTempo(n) {
    var l = (P.atlas.nos || []).filter(function (m) { return m && m.id !== n.id && m.estado === 'aberto' && m.continente && m.continente !== 'mundo' && m.continente !== n.continente; });
    l.sort(function (a, b) { return Math.abs(a.inicio - n.inicio) - Math.abs(b.inicio - n.inicio) || (b.verbete ? 1 : 0) - (a.verbete ? 1 : 0) || (a.id < b.id ? -1 : 1); });
    var r = [];
    for (var i = 0; i < l.length && r.length < 2; i++) if (!r.length || no(r[0]).continente !== l[i].continente) r.push(l[i].id);
    if (r.length < 2 && l.length > 1) for (var j = 0; j < l.length && r.length < 2; j++) if (r.indexOf(l[j].id) < 0) r.push(l[j].id);
    return r;
  }
  function grupoDaqui(titulo, sub, filhos, classe) {
    if (!filhos || !filhos.childNodes.length) return null;
    return h('section', { class: 'pt-dq-g ' + (classe || '') }, h('h3', { class: 'pt-dq-t' }, titulo), sub ? h('p', { class: 'pequeno fraco' }, sub) : null, filhos);
  }
  function itemFio(f, compacto) {
    var li = h('li', { class: 'pt-fio' });
    li.appendChild(h('p', { class: 'pt-fio-t' }, h('strong', null, txt(f.titulo)), h('span', { class: 'fraco pequeno num' }, ' · passo ' + (f.passo + 1) + ' de ' + f.total)));
    if (!compacto && f.pergunta) li.appendChild(h('p', { class: 'pequeno fraco' }, txt(f.pergunta)));
    var nav = h('div', { class: 'pt-fio-nav' });
    if (f.antes) nav.appendChild(h('div', { class: 'pt-fio-p antes' }, h('p', { class: 'k' }, '‹ antes'), botaoPonto(f.antes.no), !compacto && f.antes.ponte ? h('p', { class: 'pt-fio-ponte' }, txt(f.antes.ponte)) : null));
    if (f.depois) nav.appendChild(h('div', { class: 'pt-fio-p depois' }, h('p', { class: 'k' }, 'depois ›'), botaoPonto(f.depois.no), !compacto && f.depois.ponte ? h('p', { class: 'pt-fio-ponte' }, txt(f.depois.ponte)) : null));
    li.appendChild(nav);
    if (!compacto) li.appendChild(h('button', { type: 'button', class: 'bt bt-p', onclick: function () { irAtlas({ v: 'fios', fio: f.id }, P.id); } }, 'Puxar o fio inteiro no atlas'));
    return li;
  }
  function daquiPara(d, compacto) {
    var caixa = h('div', { class: 'pt-daqui' + (compacto ? ' compacto' : '') });
    var max = compacto ? 4 : 99;
    function lista(cs) { var ul = h('ul', { class: 'cxs pt-cxs' }); cada(cs.slice(0, max), function (c) { ul.appendChild(cartaoLigacao(c, compacto)); }); if (cs.length > max) ul.appendChild(h('li', { class: 'pequeno fraco' }, 'e mais ' + (cs.length - max) + ', no fim da página')); return ul; }
    var g;
    if ((g = grupoDaqui('Ligações documentadas', compacto ? null : 'Contato ou herança com fonte que mostra.', d.documentadas.length ? lista(d.documentadas) : null, 'doc'))) caixa.appendChild(g);
    if ((g = grupoDaqui('Leituras do Aprendiz', compacto ? null : 'Aproximações nossas: dizem o que é parecido e o que não é.', d.leituras.length ? lista(d.leituras) : null, 'leit'))) caixa.appendChild(g);
    if (d.fios.length) {
      var fl = h('ul', { class: 'pt-fios' });
      cada(d.fios.slice(0, max), function (f) { fl.appendChild(itemFio(f, compacto)); });
      caixa.appendChild(grupoDaqui('Fios que passam por aqui', null, fl, 'fios'));
    }
    if (d.ao_mesmo_tempo.length) {
      var ul = h('ul', { class: 'pt-nos' });
      cada(d.ao_mesmo_tempo, function (id) { var m = no(id); ul.appendChild(h('li', null, botaoPonto(id, m ? [m.lugar ? m.lugar.split(',')[0] : null, m.quando_txt || U.ano(m.inicio)].filter(Boolean).join(' · ') : null))); });
      caixa.appendChild(grupoDaqui('No mesmo tempo, em outro lugar', compacto ? null : 'Dois pontos de outro continente, pela data.', ul, 'tempo'));
    }
    if (d.unidades.length) {
      var uu = h('ul', { class: 'pt-unis' });
      cada(d.unidades, function (id) {
        var u = unidade(id);
        var pronta = u.estado !== 'planejada';
        uu.appendChild(h('li', null, pronta
          ? h('a', { href: '#/u/' + u.id, class: 'at-uni-b', onclick: function (ev) { if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return; ev.preventDefault(); irUnidade(u.id); } }, h('span', { class: 'num fraco' }, 'U' + u.n), ' ', txt(u.titulo))
          : h('span', { class: 'at-uni-p' }, h('span', { class: 'num fraco' }, 'U' + u.n), ' ', txt(u.titulo), h('span', { class: 'fraco pequeno' }, ' · em preparação'))));
      });
      caixa.appendChild(grupoDaqui('Na trilha', compacto ? null : 'As unidades que passam por este ponto.', uu, 'unis'));
    }
    if (!compacto && d.pendentes.length) {
      caixa.appendChild(grupoDaqui('Ainda por abrir', 'Ligações já escritas com pontos que ainda não chegaram ao atlas.', lista(d.pendentes), 'pend'));
    }
    if (!caixa.childNodes.length) {
      if (compacto && d.pendentes.length) caixa.appendChild(h('p', { class: 'pequeno fraco' }, d.pendentes.length + (d.pendentes.length === 1 ? ' ligação espera' : ' ligações esperam') + ' pontos que ainda vão chegar ao atlas.'));
      else caixa.appendChild(h('p', { class: 'pequeno fraco' }, 'Ainda sem ligações no atlas.'));
    }
    return caixa;
  }

  // ---------- Ouvir (as vozes: de dentro, ao público, de fora) ----------
  var ORDEM_VOZ = ['de_dentro', 'ao_publico', 'de_fora'];
  function ouvir(v, compacto) {
    var vs = (v && v.vozes || []).filter(function (x) { return x && ORDEM_VOZ.indexOf(x.papel) >= 0; });
    if (!vs.length) return null;
    vs.sort(function (a, b) { return ORDEM_VOZ.indexOf(a.papel) - ORDEM_VOZ.indexOf(b.papel); });
    var rot = P.atlas.papeis_voz || {};
    var ul = h('ul', { class: 'pt-vozes' });
    cada(vs, function (x) {
      var li = h('li', { class: 'pt-voz', 'data-papel': x.papel }, h('p', { class: 'k' }, txt(rot[x.papel] || x.papel)));
      var vid = x.video ? midia('videos', x.video) : null, liv = x.livro ? midia('livros', x.livro) : null;
      if (vid) {
        if (compacto || !UI()) li.appendChild(h('p', { class: 'pt-voz-t' }, h('strong', null, txt(vid.titulo)), h('span', { class: 'fraco pequeno' }, ' · ' + [txt(vid.canal), vid.minutos ? vid.minutos + ' min' : null].filter(Boolean).join(' · ')), ' ', U.link('YouTube ↗', U.ytOk(vid.yt) ? 'https://www.youtube.com/watch?v=' + vid.yt : null)));
        else li.appendChild(UI().cartaoVideo(vid, C()));
      } else if (liv) {
        li.appendChild(h('p', { class: 'pt-voz-t' }, h('strong', null, txt(liv.titulo)), h('span', { class: 'fraco pequeno' }, ' · ' + txt(liv.autor))));
      } else if (x.texto && typeof x.texto === 'object') {
        li.appendChild(h('p', { class: 'pt-voz-t' }, U.link(txt(x.texto.titulo), x.texto.url), x.texto.autor ? h('span', { class: 'fraco pequeno' }, ' · ' + txt(x.texto.autor)) : null));
      }
      if (x.por_que) li.appendChild(h('p', { class: 'pequeno' }, txt(x.por_que)));
      ul.appendChild(li);
    });
    return h('section', { class: 'pt-ouvir' + (compacto ? ' compacto' : ''), 'aria-label': 'Ouvir' },
      h('h3', { class: 'pt-dq-t' }, 'Ouvir'),
      compacto ? null : h('p', { class: 'pequeno fraco' }, 'Primeiro quem fala de dentro, depois quem leva ao público, por fim quem estuda de fora.'),
      ul);
  }

  // ---------- a margem: onde e quando (mapa e régua), Ouvir, Daqui para onde, notas ----------
  function regua(n) {
    var eras = P.atlas.eras || [], esc = P.atlas.escala || U.ESCALA;
    if (!eras.length || !isFinite(n.inicio)) return null;
    var X0 = U.xTempo(eras[0].inicio, esc);
    function x(a) { return Math.max(0, Math.min(1, (U.xTempo(a, esc) - X0) / (1 - X0))) * 300; }
    var svg = U.s('svg', { class: 'pt-regua', viewBox: '0 0 300 46', role: 'img', 'aria-label': 'Régua do tempo: ' + (n.quando_txt || U.ano(n.inicio)) + ', ' + U.atras(n.inicio) });
    cada(eras, function (e) {
      var a = x(Math.max(e.inicio, eras[0].inicio)), b = x(Math.min(e.fim, U.HOJE));
      svg.appendChild(U.s('rect', { class: 'pt-rg-era', 'data-era': e.id, x: a, y: 14, width: Math.max(0.5, b - a), height: 14 }, U.s('title', null, e.nome)));
    });
    var a0 = x(n.inicio), b0 = x(n.fim == null ? U.HOJE : n.fim);
    svg.appendChild(U.s('rect', { class: 'pt-rg-on', x: a0 - 1.5, y: 8, width: Math.max(3, b0 - a0 + 3), height: 26, rx: 2 }));
    svg.appendChild(U.s('text', { class: 'pt-rg-l', x: 0, y: 44 }, U.ano(eras[0].inicio)));
    svg.appendChild(U.s('text', { class: 'pt-rg-l', x: 300, y: 44, 'text-anchor': 'end' }, 'hoje'));
    return h('div', { class: 'pt-regua-c' }, svg,
      h('p', { class: 'pequeno' }, h('strong', { class: 'num' }, n.quando_txt || U.ano(n.inicio)), h('span', { class: 'fraco' }, ' · ' + U.atras(n.inicio))),
      h('button', { type: 'button', class: 'link-bt pequeno', onclick: function () { mesmoTempo(n); } }, 'O que havia ao mesmo tempo ›'));
  }
  /** o Atlas no tempo, na janela de anos em volta do ponto */
  function mesmoTempo(n) {
    var a = n.inicio, b = n.fim == null ? U.HOJE : n.fim, folga = Math.max(50, Math.round((b - a) * 0.5));
    A.focar({ no: n.id, anos: [a - folga, Math.min(U.HOJE, b + folga)] }, 'ponto'); A.ir(A.montaRota({ modo: 'atlas', partes: [], q: { v: 'tempo' } }, A.foco));
  }
  function margem(n, v, d) {
    var el = h('aside', { class: 'pt-margem', 'aria-label': 'Margem: onde, quando, ouvir, ligações e notas' });
    var onde = h('div', { class: 'mg-sec pt-mg-onde' }, h('p', { class: 'k' }, 'Onde e quando'), h('p', null, h('strong', null, txt(n.lugar))));
    if (isFinite(n.lat) && isFinite(n.lon)) {
      var mapa = h('div', { class: 'mg-mapa pt-mg-mapa' });
      // tocar no mapa pequeno abre o grande, com + e −, no visor (antes levava ao Atlas e tirava a pessoa do verbete)
      var abreM = function (bt) { mapaMaior(n, bt || sinalM, mapa); };
      A.vigiaPeca(mapa, 'mapa-mundo', { nos: [n.id], recorte: 'auto', gemeo: false, rotulos: 'nenhum' }, { atlas: P.atlas, aoEscolher: function (id) { if (id) abreM(); } });
      var sinalM = null;
      if (typeof A.visor === 'function' && A.visor.botao) {
        sinalM = A.visor.botao('Ver o mapa maior: ' + txt(n.lugar || n.titulo), function (bt) { abreM(bt); });
        var caixaM = h('div', { class: 'pt-mg-mapa-c' }, mapa, sinalM);
        caixaM.addEventListener('click', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.vm-bt')) return; abreM(); });
        onde.appendChild(caixaM);
      } else onde.appendChild(mapa);
    }
    var rg = regua(n);
    if (rg) onde.appendChild(rg);
    el.appendChild(onde);
    var ou = ouvir(v, true);
    if (ou) el.appendChild(h('div', { class: 'mg-sec pt-mg-ouvir' }, ou));
    el.appendChild(h('div', { class: 'mg-sec pt-mg-daqui' }, h('p', { class: 'k' }, 'Daqui para onde'), daquiPara(d, true),
      h('button', { type: 'button', class: 'link-bt pequeno', onclick: function () { rolaPara(P.el.querySelector('#pt-daqui'), true); } }, 'Ver tudo, com os textos ›')));
    P.mgNotas = h('div', { class: 'mg-sec pt-mg-notas' });
    el.appendChild(P.mgNotas);
    return el;
  }
  /** o mapa grande do ponto, no visor: montado de novo, com + e − (o pequeno fica como estava) */
  function mapaMaior(n, origem, de) {
    var V = A.visor;
    if (typeof V !== 'function' || (V.aberto && V.aberto())) return;
    V({
      titulo: 'Onde: ' + txt(n.lugar || n.titulo), origem: origem, de: de, classe: 'visor-de-mapa',
      montar: function (palco) {
        var alvo = h('div', { class: 'visor-mapa' });
        palco.appendChild(h('p', { class: 'pequeno fraco visor-mapa-q' }, U.glifo(n.dominio), ' ', txt(n.titulo) + ((n.quando_txt || isFinite(n.inicio)) ? ' · ' + (n.quando_txt || U.ano(n.inicio)) : '') + '. Arraste para andar; + e − aproximam.'));
        palco.appendChild(alvo);
        A.montaPeca(alvo, 'mapa-mundo', { nos: [n.id], recorte: 'auto', zoom: true, gemeo: false }, {
          atlas: P.atlas,
          aoEscolher: function () { /* o ponto já está aceso; o Atlas fica no botão de baixo */ },
          altura: function () { return Math.max(260, Math.round(palco.clientHeight - 90)); }
        });
      },
      acoes: [
        { rotulo: 'O que havia ao mesmo tempo', fn: function () { mesmoTempo(n); } },
        { rotulo: 'Abrir no Atlas', pri: true, fn: function () { irAtlas({ v: 'mapa' }, n.id); } }
      ]
    });
  }
  function pintaNotasMargem() {
    var el = P.mgNotas; if (!el) return;
    U.limpa(el);
    var ns = G().notas({ p: P.id });
    if (!ns.length) { el.hidden = true; return; }
    el.hidden = false;
    el.appendChild(h('p', { class: 'k' }, ns.length === 1 ? 'Sua nota aqui' : 'Suas ' + ns.length + ' notas aqui'));
    var ul = h('ul', { class: 'mg-l mg-notas' });
    cada(ns.slice(-4), function (x) { ul.appendChild(h('li', null, x.texto.length > 140 ? x.texto.slice(0, 140) + '…' : x.texto)); });
    el.appendChild(ul);
    el.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/caderno?s=pontos', 'data-ir': 'caderno?s=pontos' }, 'Ver no Caderno')));
  }

  // ---------- o fim: ver e ler, cartões, notas, daqui para onde, fontes ----------
  function verELer(v) {
    var l = (v.ver_e_ler || []).filter(Boolean);
    if (!l.length) return null;
    var ul = h('ul', { class: 'pt-vel' });
    cada(l, function (x) {
      var corpo = null;
      if (x.site) corpo = h('div', { class: 'pt-vel-site' }, h('p', { class: 'k' }, 'Para ler aberto'), h('p', { class: 'pt-vel-t' }, U.link(txt(x.site.titulo), x.site.url)));
      else if (x.filme) { var f = midia('filmes', x.filme); corpo = f ? (UI() ? UI().cartaFilme(f, { dominio: P.n.dominio }) : semFicha(f, 'Filme')) : null; }
      else if (x.livro) { var lv = midia('livros', x.livro); corpo = lv ? (UI() ? UI().cartaLivro(lv, { dominio: P.n.dominio }) : semFicha(lv, 'Livro')) : null; }
      else if (x.video) { var vd = midia('videos', x.video); corpo = vd ? (UI() ? UI().cartaoVideo(vd, C()) : semFicha(vd, 'Vídeo')) : null; }
      if (!corpo) return;
      ul.appendChild(h('li', { class: 'pt-vel-i' + (x.site ? ' site' : '') }, corpo, x.por_que ? h('p', { class: 'pequeno pt-vel-pq' }, h('strong', null, 'Por quê: '), txt(x.por_que)) : null));
    });
    return ul.childNodes.length ? h('section', { class: 'pt-fim-s pt-vel-s', 'aria-labelledby': 'pt-h-vel' }, h('h2', { id: 'pt-h-vel' }, 'Para ver e ler'), ul) : null;
  }
  function frenteCartao(k) {
    if (k.tipo === 'pergunta' || k.tipo === 'onde') return txt(k.frente);
    if (k.tipo === 'conexao') {
      var c = por(P.v.conexoes, k.conexao);
      if (!c) return 'Uma ligação';
      var a = no(c.de), b = no(c.para);
      return 'O que liga ' + txt(a ? a.titulo : (c.de === P.id ? P.n.titulo : c.outro_titulo || c.de)) + ' a ' + txt(b ? b.titulo : (c.para === P.id ? P.n.titulo : c.outro_titulo || c.para)) + '?';
    }
    if (k.tipo === 'principio') { var p = por(P.v.principios, k.principio); return p ? '"' + txt(p.texto) + '" Qual é a melhor objeção?' : 'Um princípio'; }
    return '';
  }
  function fimDoVerbete(v) {
    var el = h('div', { class: 'pt-fim' });
    var vel = verELer(v);
    if (vel) el.appendChild(vel);
    var ou = ouvir(v, false);
    if (ou) el.appendChild(h('section', { class: 'pt-fim-s pt-ouvir-fim' }, ou));
    // cartões e "marcar como lido"
    var ks = v.cartoes || [];
    var cx = h('section', { class: 'pt-fim-s bl-cartoes pt-cartoes', 'aria-labelledby': 'pt-h-cart' }, h('h2', { id: 'pt-h-cart' }, ks.length ? 'Cartões deste ponto' : 'Terminou?'));
    if (ks.length) {
      var ul = h('ul', { class: 'cartoes-l' });
      cada(ks, function (k) { ul.appendChild(h('li', null, h('span', { class: 'selo' }, (P.atlas.tipos_cartao || {})[k.tipo] || k.tipo), ' ', frenteCartao(k))); });
      cx.appendChild(ul);
    }
    cx.appendChild(h('p', { class: 'pequeno pt-cartoes-st' }, cartoesTexto()));
    cx.appendChild(h('div', { class: 'pt-fim-acoes' },
      h('button', { type: 'button', class: 'bt pri pt-lido-bt', onclick: function () { alternaLido(); } }, 'Marcar como lido'),
      h('span', { class: 'pequeno pt-fim-st', role: 'status' })));
    el.appendChild(cx);
    // notas do ponto inteiro
    el.appendChild(h('section', { class: 'pt-fim-s pt-notas-fim', 'aria-labelledby': 'pt-h-notas' }, h('h2', { id: 'pt-h-notas' }, 'Suas notas sobre ' + txt(P.n.titulo)),
      notasDoBloco('geral', function () { pintaNotasMargem(); }, 'Escrever uma nota')));
    return el;
  }
  function fontesECreditos(v) {
    var el = h('section', { class: 'un-fontes pt-fontes', 'aria-label': 'Fontes e créditos' });
    var afs = v.afirmacoes || [];
    if (afs.length) {
      var n = { alta: 0, media: 0, baixa: 0 };
      afs.forEach(function (a) { if (tem(n, a.certeza)) n[a.certeza]++; });
      var ul = h('ul', { class: 'afms' });
      cada(afs, function (a) { ul.appendChild(afirmacao(a)); });
      el.appendChild(h('details', null, h('summary', null, 'Tudo o que este ponto afirma (' + afs.length + '): ' + n.alta + ' conferidas, ' + n.media + ' em parte, ' + n.baixa + ' de memória'), ul));
    }
    if ((v.fontes || []).length) {
      var ol = h('ol', { class: 'fontes-l' });
      cada(v.fontes, function (f) { ol.appendChild(h('li', null, linkFonte(f), h('span', { class: 'pequeno fraco' }, [f.tipo, f.visto_em ? 'visto em ' + dataBR(f.visto_em) : null].filter(Boolean).map(function (x) { return ' · ' + x; }).join('')))); });
      el.appendChild(h('details', null, h('summary', null, 'Fontes (' + v.fontes.length + ')'), ol));
    }
    var ims = (v.midias && v.midias.imagens) || [];
    if (ims.length) {
      var cl = h('ul', { class: 'creditos-l' });
      cada(ims, function (im) { cl.appendChild(h('li', null, h('strong', null, txt(im.legenda) || txt(im.alt)), ' ', credito(im))); });
      el.appendChild(h('details', null, h('summary', null, 'Créditos das imagens (' + ims.length + ')'), cl));
    }
    if (v.sem_imagem) el.appendChild(h('p', { class: 'pequeno fraco' }, 'Sem imagem: ' + txt(v.sem_imagem)));
    el.appendChild(h('p', { class: 'pequeno fraco' }, 'Sem marca: a fonte confirma. "Conferido em parte": a ressalva diz o que faltou. "De memória": é o que os manuais dizem, mas não foi visto numa fonte. ', h('a', { href: '#/sobre', 'data-ir': 'sobre' }, 'Como o Aprendiz confere')));
    return el;
  }
  function blocoDaqui(d) {
    return h('section', { class: 'pt-fim-s pt-daqui-s', id: 'pt-daqui', 'aria-labelledby': 'pt-h-daqui' },
      h('h2', { id: 'pt-h-daqui', tabindex: '-1' }, 'Daqui para onde'),
      h('p', { class: 'pequeno fraco' }, 'O que este ponto conversa com o resto do mundo. Toque num ponto para abrir a página dele.'),
      daquiPara(d, false));
  }

  // ---------- o cartão de hoje (ponto sem verbete, ou verbete que não abriu) ----------
  function cartaoHoje(n, aviso, tentar) {
    var el = h('div', { class: 'pt-hoje' });
    if (n.resumo) el.appendChild(h('p', { class: 'pt-resumo' }, txt(n.resumo)));
    if (n.estado === 'aberto') {
      var g = grau(n); if (g) el.appendChild(h('p', null, g));
    } else el.appendChild(h('p', null, h('span', { class: 'selo baixa' }, 'ainda por abrir'), ' ', h('span', { class: 'ressalva' }, txt(n.ressalva) || 'De memória, sem fonte conferida.')));
    if (Array.isArray(n.fontes) && n.fontes.length) {
      var fl = h('ul', { class: 'at-fontes pequeno' });
      cada(n.fontes, function (f) { fl.appendChild(h('li', null, U.link(txt(f.titulo), f.url))); });
      el.appendChild(h('div', null, h('p', { class: 'k' }, 'Fontes'), fl));
    }
    if (aviso) el.appendChild(h('div', { class: 'pt-aviso', role: aviso.alerta ? 'alert' : null }, h('p', null, h('strong', null, aviso.titulo)), aviso.texto ? h('p', { class: 'pequeno' }, aviso.texto) : null,
      tentar ? h('button', { type: 'button', class: 'bt', onclick: tentar }, 'Tentar de novo') : null));
    return el;
  }

  // ---------- montar ----------
  function pseudoUnidade(n, v) {
    // as fichas do leitor das unidades (vídeo, debate, peças antigas) leem { id, dominio, fontes, midias, lentes... }
    return { id: n.id, dominio: n.dominio, titulo: n.titulo, fontes: v ? v.fontes || [] : [], afirmacoes: v ? v.afirmacoes || [] : [], midias: v ? v.midias || {} : {},
      lentes: v ? v.lentes || [] : [], principios: v ? v.principios || [] : [], debates: v ? v.debates || [] : [], conexoes: v ? v.conexoes || [] : [], sessoes: v ? v.secoes || [] : [] };
  }
  function naoExiste(el, id) {
    U.limpa(el);
    el.appendChild(barraTopo(null));
    el.appendChild(h('div', { class: 'un-vazia pt-vazia' }, h('h1', { tabindex: '-1' }, 'Este ponto não existe'),
      h('p', null, 'O endereço pode estar errado ou o ponto ainda não chegou ao atlas. '),
      h('p', null, h('a', { href: '#/atlas?v=estante', 'data-ir': 'atlas?v=estante' }, 'Ver a Estante, com tudo o que existe'))));
    if (app().titulo) app().titulo('Ponto');
    P.id = id;
  }
  function montaGrade(n, v, d) {
    var el = P.el;
    U.limpa(el);
    var raiz = h('div', { class: 'pt' + (v ? ' com-verbete' : ' sem-verbete'), 'data-dominio': n.dominio, 'data-molde': v ? v.molde : (moldeDoNo(n) || '') });
    P.raiz = raiz;
    raiz.appendChild(barraTopo(n));
    raiz.appendChild(cabecalho(n, v));
    var art = h('article', { class: 'pt-texto leitura-col' });
    var indice = null;
    if (v) {
      P.secoes = secoesDe(v);
      indice = h('nav', { class: 'pt-indice', 'aria-label': 'Seções deste ponto' }, h('p', { class: 'k pt-ind-k' }, 'Neste ponto'), listaSecoes(vaiSecao));
      cada(P.secoes, function (s, i) { art.appendChild(secao(s, i, P.secoes.length)); });
      art.appendChild(fimDoVerbete(v));
      art.appendChild(blocoDaqui(d));
      art.appendChild(fontesECreditos(v));
    } else {
      P.secoes = [];
      art.appendChild(d.cartao);
      art.appendChild(blocoDaqui(d));
      art.appendChild(h('section', { class: 'pt-fim-s pt-notas-fim', 'aria-labelledby': 'pt-h-notas' }, h('h2', { id: 'pt-h-notas' }, 'Suas notas sobre ' + txt(n.titulo)),
        notasDoBloco('geral', function () { pintaNotasMargem(); }, 'Escrever uma nota')));
    }
    var mg = margem(n, v, d);
    raiz.appendChild(h('div', { class: 'pt-grade' + (indice ? ' com-indice' : '') }, indice, art, mg));
    el.appendChild(raiz);
    if (P.botaoS) P.botaoS.hidden = !P.secoes.length;
    pintaEstado();
    pintaNotasMargem();
    if (v) vigiaSecoes(art);
    if (app().titulo) app().titulo(n.titulo);
  }
  function monta(el, ctx) {
    garanteCss();
    var r = (ctx && ctx.rota) || {}, id = r.partes && r.partes[0], sec = r.partes && r.partes[1];
    P.gen++;
    var gen = P.gen;
    if (P.obs) { P.obs.disconnect(); P.obs = null; }
    P.el = el; P.id = id; P.sec = sec; P.v = null; P.atual = null; P.botaoS = null; P.btLido = null; P.mgNotas = null; P.restaurando = false;
    P.atlas = (ctx && ctx.atlas) || (app().atlas && app().atlas()) || P.atlas;
    U.limpa(el);
    if (!P.atlas) { el.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo o atlas…')); A.dados('atlas').then(function (a) { if (gen === P.gen) { P.atlas = a; monta(el, ctx); } }, function () { if (gen === P.gen) falha(el, ctx, null); }); return; }
    var n = U.idOk(id) ? no(id) : null;
    if (!n) { naoExiste(el, id); return; }
    P.n = n;
    // o atlas ao lado acende o ponto
    try { if (A.foco.no !== n.id) A.focar({ no: n.id }, 'ponto'); } catch (e) { /* segue */ }
    if (!n.verbete) {
      // sem verbete: o cartão de hoje, com o "daqui" calculado aqui
      el.appendChild(barraTopo(n));
      el.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo o ponto…'));
      Promise.all([A.dados('conexoes').catch(function () { return { conexoes: [], fios: [] }; }), carregaUI()]).then(function (res) {
        if (gen !== P.gen) return;
        P.cx = res[0] || {}; P.pseudo = pseudoUnidade(n, null);
        var d = daquiDe(null, n);
        d.cartao = cartaoHoje(n, { titulo: 'Este ponto ainda não tem página de estudo.', texto: n.estado === 'aberto' ? 'Por enquanto há o resumo e a fonte. As ligações abaixo já levam a outros pontos.' : 'Ele ainda está por abrir: o que aparece aqui é de memória, sem fonte conferida.' });
        montaGrade(n, null, d);
        var volta = rolagemGuardada(n.id);
        if (volta) restauraRolagem(volta, gen);
      });
      return;
    }
    // com verbete: o topo já aparece com o que o atlas sabe; o resto chega de dados/v/<id>.json
    el.appendChild(barraTopo(n));
    el.appendChild(cabecalho(n, null));
    el.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo a página de estudo…'));
    Promise.all([A.dados('v/' + n.id), carregaUI()]).then(function (res) {
      if (gen !== P.gen) return;
      var v = res[0];
      if (!v || !Array.isArray(v.secoes)) throw new Error('verbete sem seções');
      P.v = v; P.pseudo = pseudoUnidade(n, v);
      var d = daquiDe(v, n);
      montaGrade(n, v, d);
      // abrir já conta: o ponto entra em "abertos" (Caderno › Pontos) e em "os pontos que abri" (guardar sem internet),
      // mesmo antes de rolar até a primeira seção
      try {
        var s0 = (sec && por(P.secoes, sec)) ? sec : (P.secoes[0] && P.secoes[0].id);
        if (s0 && G().vistaSecao(P.id, s0)) { var a0 = P.el.querySelector('.pt-ind-a[data-sec="' + s0 + '"]'); if (a0) a0.classList.add('vista'); }
      } catch (e) { /* segue */ }
      var volta = rolagemGuardada(n.id);
      if (volta) restauraRolagem(volta, gen);
      else if (sec && por(P.secoes, sec)) setTimeout(function () { if (gen === P.gen) vaiSecao(sec, true); }, 60);
      else setTimeout(function () { try { if (P.h1) P.h1.focus({ preventScroll: true }); } catch (e) { /* segue */ } }, 30);
    }).catch(function (e) {
      if (gen !== P.gen) return;
      falha(el, ctx, e);
    });
  }
  function falha(el, ctx, e) {
    var n = P.n;
    if (window.console && e) console.warn('ponto:', e && e.message ? e.message : e);
    U.limpa(el);
    el.appendChild(barraTopo(n));
    if (!n) { el.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', null, 'O atlas não carregou. Confira a internet.'), h('button', { type: 'button', class: 'bt', onclick: function () { monta(el, ctx); } }, 'Tentar de novo'))); return; }
    var semRede = navigator.onLine === false || !(e && e.status);
    var cab = cabecalho(n, null);
    el.appendChild(h('div', { class: 'pt' }, cab, h('div', { class: 'pt-grade' }, h('article', { class: 'pt-texto leitura-col' },
      cartaoHoje(n, semRede
        ? { titulo: 'Sem internet: aqui está o resumo que já vem no atlas.', texto: 'O resto da página de estudo abre com internet. Depois de aberta uma vez, ela fica guardada neste aparelho.', alerta: true }
        : { titulo: 'A página de estudo não abriu' + (e && e.status ? ' (erro ' + e.status + ')' : '') + '.', texto: 'O resumo abaixo vem do atlas.', alerta: true },
        function () { monta(el, ctx); })))));
    if (app().titulo) app().titulo(n.titulo);
  }

  APRENDIZ.modo('ponto', {
    montar: monta,
    atualizar: function (el, ctx) {
      var r = (ctx && ctx.rota) || {}, id = r.partes && r.partes[0], sec = r.partes && r.partes[1];
      if (P.el === el && P.id === id && P.raiz && el.contains(P.raiz)) {
        // mesma página: só vai à seção pedida (o próprio índice troca o endereço sem recarregar)
        if (sec && sec !== P.atual && por(P.secoes, sec)) vaiSecao(sec);
        return;
      }
      monta(el, ctx);
    },
    desmontar: function () {
      if (P.obs) { P.obs.disconnect(); P.obs = null; }
      P.gen++;
      P.raiz = null;
    }
  });
})();
