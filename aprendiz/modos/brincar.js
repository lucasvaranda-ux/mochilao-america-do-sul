// Modo "brincar": cinco brinquedos feitos só com os dados do atlas (sem IA, funcionam sem internet).
//   Era ao acaso (j=acaso): um postal de uma era e um lugar, com três nós de domínios diferentes e uma pergunta.
//   Dois mundos (j=dois&a=&b=): dois nós lado a lado; no meio, as pontes que existem e o vazio para anotar.
//   Naquele ano (j=ano&ano=): o que estava vivo num ano, continente por continente, no mapa e em frases.
//   Me surpreenda (j=surpresa&a=&b=): o caminho mais curto pela teia entre dois nós distantes, com aposta em cada passo.
//   Linha cega (j=linha): cinco cartões sem data para pôr em ordem; depois, a régua mostra a distância real.
// Semente reproduzível: s=<texto> no # (a mesma semente dá o mesmo postal, o mesmo par, os mesmos cartões).
// A teia do "Me surpreenda" usa as conexões escritas nos dados; quando elas não bastam, usa também o fato de dois nós
// estarem na mesma unidade e, por último, o de estarem no mesmo lugar e na mesma época pelas datas do atlas; e diz
// isso com essas palavras. Nada é inventado como ligação.
// Este modo nunca escreve no # direto: muda a tela com APRENDIZ.ir e guarda textos com APRENDIZ.guarda.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;
  var EX = (function () { try { return /[?&]exemplo=1(&|$)/.test(window.location.search); } catch (e) { return false; } })();
  var JOGOS = [
    { id: 'acaso', nome: 'Era ao acaso', sobre: 'Um postal sorteado: uma era, um lugar, três coisas que existiam ali e uma pergunta para levar.' },
    { id: 'dois', nome: 'Dois mundos', sobre: 'Dois nós lado a lado. O que os liga? Onde não há ponte, o vazio é seu para anotar.' },
    { id: 'ano', nome: 'Naquele ano', sobre: 'Escolha um ano e veja quem estava vivo, o que se pintava e o que se escrevia, em cada continente.' },
    { id: 'surpresa', nome: 'Me surpreenda', sobre: 'Dois nós distantes e o caminho mais curto entre eles pela teia, um passo de cada vez, com aposta.' },
    { id: 'linha', nome: 'Linha cega', sobre: 'Cinco cartões sem data. Ponha em ordem e veja, na régua, a distância de verdade.' }
  ];
  var CURTO = { fe: 'Fé', filosofia: 'Filosofia', arte: 'Arte', historia: 'História', letras: 'Letras', terra: 'Terra', lente: 'Lentes' };
  var EIXOS = [['divino', 'O divino'], ['morte', 'A morte'], ['poder', 'O poder'], ['beleza', 'A beleza'], ['palavra', 'A palavra']];
  var BR = null;

  function G() { return A.guarda || null; }
  function guardaResp(k, t) { try { var g = G(); if (!g || typeof g.resposta !== 'function') return arguments.length > 1 ? false : ''; return arguments.length > 1 ? g.resposta(k, t) : (g.resposta(k) || ''); } catch (e) { return ''; } }
  function vai(q) { A.ir(A.montaRota({ modo: 'brincar', partes: [], q: q }, A.foco)); }
  function noAtlas(id) { A.focar({ no: id }, 'brincar'); A.ir(A.montaRota({ modo: 'atlas', partes: [], q: {} }, A.foco)); }
  function novaSemente() { var c = 'abcdefghjkmnpqrstuvwxyz23456789', t = ''; for (var i = 0; i < 6; i++) t += c.charAt(Math.floor(Math.random() * c.length)); return t; }
  function sementeOk(s) { return typeof s === 'string' && /^[a-z0-9-]{1,24}$/.test(s); }
  function embaralha(l, rnd) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  function fimDe(n) { return n.fim == null ? U.HOJE : n.fim; }
  function entreAnos(a, b) { var d = Math.abs(b - a) - (Math.min(a, b) < 0 && Math.max(a, b) > 0 ? 1 : 0); return Math.max(0, d); }
  function anosTxt(d) { return d === 1 ? '1 ano' : U.compacto(d) + ' anos'; }
  // título com artigo depois de preposição: "de Os tradutores" vira "dos tradutores"; sem preposição, o artigo fica minúsculo
  var CONTRAI = { de: { o: 'do', a: 'da', os: 'dos', as: 'das' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' } };
  function comPrep(prep, t) {
    t = t == null ? '' : String(t); var m = /^(O|A|Os|As) (\S.*)$/.exec(t);
    if (!m) return prep ? prep + ' ' + t : t;
    var art = m[1].toLowerCase();
    return (prep ? (CONTRAI[prep] ? CONTRAI[prep][art] : prep + ' ' + art) : art) + ' ' + m[2];
  }
  function semArtigo(t) { var m = /^(O|A|Os|As) (\S.*)$/.exec(t == null ? '' : String(t)); return m ? { art: m[1].toLowerCase(), resto: m[2] } : { art: '', resto: t == null ? '' : String(t) }; }
  function anoTxt(a) { return a === 1 ? 'ano 1' : U.ano(a); }

  APRENDIZ.modo('brincar', {
    montar: function (el, ctx) {
      BR = { el: el, rota: ctx && ctx.rota ? ctx.rota : { q: {} }, estado: {}, auto: {} };
      carrega(ctx && ctx.atlas);
    },
    atualizar: function (el, ctx) {
      if (!BR || BR.el !== el || !BR.pronto) { this.montar(el, ctx); return; }
      BR.rota = ctx && ctx.rota ? ctx.rota : BR.rota;
      pinta();
    },
    desmontar: function () {
      // as rotas animadas dos mapas param fora da tela (na volta, o brinquedo é redesenhado)
      try { if (BR && BR.el && BR.el.getAnimations) BR.el.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); }); } catch (e) { /* segue */ }
    }
  });

  function carrega(atlas) {
    var el = BR.el, meu = BR;
    U.limpa(el);
    el.appendChild(h('h1', { class: 'so-leitor', text: 'Brincar' }));
    el.appendChild(h('p', { class: 'fraco', text: 'Abrindo os brinquedos…' }));
    Promise.all([
      atlas ? Promise.resolve(atlas) : A.dados('atlas'),
      A.dados('conexoes').catch(function () { return { conexoes: [], fios: [] }; })
    ]).then(function (r) {
      if (BR !== meu) return;
      try { indexa(r[0], r[1] || {}); BR.pronto = true; pinta(); } catch (e) { falhou(e); }
    }, function (e) { if (BR === meu) falhou(e); });
  }
  function falhou(e) {
    if (window.console) console.warn('brincar:', e);
    U.limpa(BR.el);
    BR.el.appendChild(h('h1', { class: 'so-leitor', text: 'Brincar' }));
    BR.el.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', { text: 'Os brinquedos não carregaram' + (e && e.status ? ' (erro ' + e.status + ')' : '') + '. Confira a internet e tente de novo.' }),
      h('button', { type: 'button', class: 'bt', onclick: function () { carrega(null); } }, 'Tentar de novo')));
  }

  // ---------- índices e a teia ----------
  function indexa(atlas, cx) {
    var ix = { porId: {}, uni: {}, dom: {}, era: {}, cont: {}, regiao: {}, adj: {}, exemplos: {} };
    (atlas.unidades || []).forEach(function (u) { if (u && u.id) { ix.uni[u.id] = u; if (u.exemplo) ix.exemplos[u.id] = true; } });
    (atlas.nos || []).forEach(function (n) { if (n && n.id && isFinite(n.inicio)) ix.porId[n.id] = n; });
    (atlas.dominios || []).forEach(function (d) { ix.dom[d.id] = d; });
    (atlas.eras || []).forEach(function (e) { ix.era[e.id] = e; });
    (atlas.continentes || []).forEach(function (c) { ix.cont[c.id] = c; });
    (atlas.regioes || []).forEach(function (r) { ix.regiao[r.id] = r; });
    ix.tipos = cx.tipos || atlas.tipos_conexao || {};
    ix.conexoes = (Array.isArray(cx.conexoes) ? cx.conexoes : []).filter(function (c) { return c && ix.porId[c.de] && ix.porId[c.para] && (EX || !ix.exemplos[c.grupo]); });
    ix.conexoes.forEach(function (c) { (ix.adj[c.de] = ix.adj[c.de] || []).push(c); (ix.adj[c.para] = ix.adj[c.para] || []).push(c); });
    ix.nos = Object.keys(ix.porId).map(function (k) { return ix.porId[k]; });
    // a teia: conexões escritas (peso 1) e "estão na mesma unidade" (peso 3)
    var teia = {};
    function liga(a, b, peso, via) {
      if (a === b) return;
      var l = teia[a] = teia[a] || {};
      if (!l[b] || l[b].peso > peso) l[b] = { peso: peso, via: via };
    }
    ix.conexoes.forEach(function (c) { liga(c.de, c.para, 1, { c: c }); liga(c.para, c.de, 1, { c: c }); });
    (atlas.unidades || []).forEach(function (u) {
      if (!u || (u.exemplo && !EX) || !Array.isArray(u.nos)) return;
      var nos = u.nos.filter(function (id) { return ix.porId[id]; });
      nos.forEach(function (a) { nos.forEach(function (b) { liga(a, b, 3, { u: u }); }); });
    });
    // e, por último, "mesmo lugar e mesma época" (peso 6): um fato das datas e regiões do atlas, não uma ligação escrita
    var porRegiao = {};
    ix.nos.forEach(function (n) { if (n.regiao && n.regiao !== 'mundo' && n.regiao !== 'oceanos') (porRegiao[n.regiao] = porRegiao[n.regiao] || []).push(n); });
    Object.keys(porRegiao).forEach(function (r) {
      var l = porRegiao[r];
      l.forEach(function (x) { l.forEach(function (y) { if (x !== y && x.inicio <= fimDe(y) && y.inicio <= fimDe(x)) liga(x.id, y.id, 6, { lugar: r }); }); });
    });
    ix.teia = teia;
    BR.atlas = atlas; BR.cx = cx; BR.ix = ix;
  }
  /** menores caminhos a partir de a (Dijkstra simples: são poucos nós) */
  function caminhos(a) {
    var dist = {}, ant = {}, feito = {}, fila = [a];
    dist[a] = 0;
    while (fila.length) {
      var m = 0;
      for (var i = 1; i < fila.length; i++) if (dist[fila[i]] < dist[fila[m]]) m = i;
      var x = fila.splice(m, 1)[0];
      if (feito[x]) continue;
      feito[x] = true;
      var viz = BR.ix.teia[x] || {};
      Object.keys(viz).sort().forEach(function (y) {
        var d = dist[x] + viz[y].peso;
        if (dist[y] == null || d < dist[y]) { dist[y] = d; ant[y] = x; fila.push(y); }
      });
    }
    return { dist: dist, ant: ant };
  }
  function caminhoAte(cm, b) {
    if (cm.dist[b] == null) return null;
    var l = [b];
    while (cm.ant[l[0]] != null) l.unshift(cm.ant[l[0]]);
    return l;
  }
  function passoVia(a, b) { var l = BR.ix.teia[a]; return l && l[b] ? l[b].via : null; }

  // ---------- moldura ----------
  function pinta() {
    var el = BR.el, q = (BR.rota && BR.rota.q) || {};
    var j = JOGOS.some(function (x) { return x.id === q.j; }) ? q.j : null;
    U.limpa(el);
    var raiz = h('div', { class: 'br' + (j ? '' : ' br-inicio'), 'data-j': j || '' });
    raiz.appendChild(h('div', { class: 'br-cab' },
      h('h1', { class: 'br-tit', text: j ? 'Brincar' : 'Brincar com o atlas' }),
      j ? null : h('p', { class: 'br-sobre fraco', text: 'Cinco jeitos de mexer no mesmo mapa. Tudo sai dos dados do atlas: cada ligação mostrada tem tipo e grau de conferência, e o que é só aproximação vem dito como tal.' })));
    var nav = h('nav', { class: 'br-jogos', 'aria-label': 'Brinquedos' });
    JOGOS.forEach(function (x) {
      nav.appendChild(h('button', { type: 'button', class: 'br-jogo-b', 'data-j': x.id, 'aria-pressed': x.id === j ? 'true' : 'false', onclick: function () { vai({ j: x.id }); } },
        h('span', { class: 'br-jogo-n', text: x.nome }), j ? null : h('span', { class: 'br-jogo-s fraco', text: x.sobre })));
    });
    raiz.appendChild(nav);
    var palco = h('div', { class: 'br-palco' });
    raiz.appendChild(palco);
    el.appendChild(raiz);
    if (!j) return;
    try {
      ({ acaso: jogoAcaso, dois: jogoDois, ano: jogoAno, surpresa: jogoSurpresa, linha: jogoLinha })[j](palco, q);
    } catch (e) {
      if (window.console) console.warn('brincar ' + j + ':', e);
      palco.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', { text: 'Este brinquedo teve um problema.' }), h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: j, s: novaSemente() }); } }, 'Sortear de novo')));
    }
  }
  /** a semente da rota, ou uma sorteada para esta visita (só vai para o # ao pedir outro ou copiar o link) */
  function sementeDe(j, q) {
    if (sementeOk(q.s)) return q.s;
    var chave = j + '|' + (q.a || '') + '|' + (q.b || '');
    if (!BR.auto[chave]) BR.auto[chave] = novaSemente();
    return BR.auto[chave];
  }
  function barraJogo(j, q, s, extra) {
    var b = h('div', { class: 'br-acoes' });
    (extra || []).forEach(function (x) { if (x) b.appendChild(x); });
    var aviso = h('span', { class: 'fraco pequeno br-copiado', 'aria-live': 'polite' });
    b.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () {
      var r = {}; Object.keys(q).forEach(function (k) { if (k !== 'no' && k !== 'u' && k !== 'anos' && k !== 'dom') r[k] = q[k]; });
      r.j = j; if (s) r.s = s;
      var url = window.location.href.split('#')[0] + A.montaRota({ modo: 'brincar', partes: [], q: r }, A.foco);
      var ok = function () { aviso.textContent = 'Link copiado.'; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { aviso.textContent = url; });
        else aviso.textContent = url;
      } catch (e) { aviso.textContent = url; }
    } }, 'Copiar link'));
    if (s) b.appendChild(h('span', { class: 'fraco pequeno num', text: 'semente ' + s }));
    b.appendChild(aviso);
    return b;
  }
  function cartaoNo(n, opcoes) {
    opcoes = opcoes || {};
    var d = BR.ix.dom[n.dominio] || {};
    var c = h('article', { class: 'br-no' + (n.estado === 'aberto' ? '' : ' esq') + (opcoes.classe ? ' ' + opcoes.classe : ''), 'data-dominio': n.dominio });
    c.appendChild(h('p', { class: 'dom' }, U.glifo(n.dominio), d.nome || n.dominio, opcoes.semData ? null : h('span', { class: 'fraco', text: ' · ' + (n.quando_txt || U.ano(n.inicio)) })));
    c.appendChild(h(opcoes.h || 'h3', { class: 'br-no-t', text: n.titulo }));
    if (n.lugar && !opcoes.semLugar) c.appendChild(h('p', { class: 'br-no-l fraco pequeno', text: n.lugar }));
    if (n.resumo && !opcoes.semResumo) c.appendChild(h('p', { class: 'br-no-r', text: n.resumo }));
    if (n.estado !== 'aberto' && !opcoes.semSelo) c.appendChild(h('p', { class: 'br-no-e' }, h('span', { class: 'selo baixa', text: 'ainda por abrir' })));
    if (!opcoes.semAtlas) c.appendChild(h('button', { type: 'button', class: 'br-link', onclick: function () { noAtlas(n.id); } }, 'Ver no atlas ›'));
    return c;
  }
  function peca(el, nome, args, semNavegar) {
    var ctx = { atlas: BR.atlas, conexoes: BR.cx };
    if (semNavegar) ctx.aoEscolher = function () {};
    A.montaPeca(el, nome, args, ctx);
    return el;
  }
  function selos(certeza, ressalva, base) {
    var w = h('div', { class: 'at-selos' });
    var g = BR.atlas.graus || {};
    if (base === 'leitura') w.appendChild(h('span', { class: 'selo leitura', text: 'leitura do Aprendiz' }));
    if (certeza === 'media') w.appendChild(h('span', { class: 'selo media', text: (g.media && g.media.rotulo) || 'conferido em parte' }));
    if (certeza === 'baixa') w.appendChild(h('span', { class: 'selo baixa', text: (g.baixa && g.baixa.rotulo) || 'de memória, sem fonte conferida' }));
    var out = h('div', { class: 'br-selos' }, w);
    if (ressalva && certeza !== 'alta') out.appendChild(h('p', { class: 'ressalva', text: ressalva }));
    return out;
  }
  function explicaPasso(a, b) {
    var via = passoVia(a, b), box = h('div', { class: 'br-passo-x' });
    if (!via) return box;
    if (via.c) {
      var c = via.c, tipo = BR.ix.tipos[c.tipo] || {};
      box.appendChild(h('p', { class: 'br-passo-tipo fraco pequeno', text: (tipo.nome || c.tipo) + (c.dirigida ? (c.de === a ? ' (→)' : ' (←)') : '') }));
      if (c.titulo) box.appendChild(h('p', { class: 'br-passo-tit', text: c.titulo }));
      if (c.texto) box.appendChild(h('p', { class: 'br-passo-tx', text: c.texto }));
      if (c.de_quem) box.appendChild(h('p', { class: 'fraco pequeno', text: 'Na leitura de ' + c.de_quem + '.' }));
      box.appendChild(selos(c.certeza, c.ressalva, c.base));
      if (c.fonte && c.fonte.titulo) box.appendChild(U.fonte(c.fonte.titulo, c.fonte.url));
    } else if (via.lugar) {
      var na = BR.ix.porId[a], nb = BR.ix.porId[b], reg = BR.ix.regiao[via.lugar];
      box.appendChild(h('p', { class: 'br-passo-tipo fraco pequeno', text: 'mesmo lugar, mesma época' }));
      box.appendChild(h('p', { class: 'br-passo-tx', text: 'Os dois estão em ' + (reg ? reg.nome : 'uma mesma região') + ' e, pelas datas do atlas' + ((na && na.estado !== 'aberto') || (nb && nb.estado !== 'aberto') ? ' (ainda por conferir)' : '') + ', existiram ao mesmo tempo. Não quer dizer que um soube do outro.' }));
    } else if (via.u) {
      box.appendChild(h('p', { class: 'br-passo-tipo fraco pequeno', text: 'estudados juntos' }));
      box.appendChild(h('p', { class: 'br-passo-tx', text: 'Os dois estão na unidade ' + (via.u.exemplo ? 'de exemplo' : (via.u.n ? 'U' + via.u.n + ', ' : '')) + '"' + via.u.titulo + '". Não é uma ligação escrita: é o currículo que junta os dois.' }));
    }
    return box;
  }

  // ---------- Era ao acaso ----------
  function jogoAcaso(palco, q) {
    var s = sementeDe('acaso', q), rnd = U.sorteio('acaso:' + s), ix = BR.ix;
    var eras = (BR.atlas.eras || []).filter(function (e) { return ix.nos.some(function (n) { return n.inicio < e.fim && fimDe(n) >= e.inicio; }); });
    if (!eras.length) { palco.appendChild(h('p', { class: 'fraco', text: 'O atlas ainda não tem nós.' })); return; }
    var era = eras[Math.floor(rnd() * eras.length)];
    var naEra = ix.nos.filter(function (n) { return n.inicio < era.fim && fimDe(n) >= era.inicio && n.continente !== 'mundo'; });
    // um continente com pelo menos dois domínios naquela era
    var conts = {};
    naEra.forEach(function (n) { (conts[n.continente] = conts[n.continente] || {})[n.dominio] = true; });
    var opcoes = Object.keys(conts).filter(function (c) { return Object.keys(conts[c]).length >= 2; }).sort();
    if (!opcoes.length) opcoes = Object.keys(conts).sort();
    var cont = opcoes.length ? opcoes[Math.floor(rnd() * opcoes.length)] : null;
    // prefere o que começou naquela era (mais "da época") e varia os domínios
    var cand = embaralha(naEra.filter(function (n) { return n.continente === cont; }), rnd).sort(function (a, b) {
      var aa = a.inicio >= era.inicio ? 0 : 1, bb = b.inicio >= era.inicio ? 0 : 1;
      return aa - bb;
    });
    var escolhidos = [], doms = {};
    cand.forEach(function (n) { if (escolhidos.length < 3 && !doms[n.dominio]) { escolhidos.push(n); doms[n.dominio] = true; } });
    var fora = [];
    if (escolhidos.length < 3) {
      embaralha(naEra.filter(function (n) { return n.continente !== cont; }), rnd).forEach(function (n) { if (escolhidos.length + fora.length < 3 && !doms[n.dominio]) { fora.push(n); doms[n.dominio] = true; } });
    }
    var todos = escolhidos.concat(fora);
    // a pergunta: uma que os nós tragam, ou uma das dez
    var pergs = BR.atlas.perguntas || [];
    var dosNos = [];
    todos.forEach(function (n) { (n.perguntas || []).forEach(function (p) { if (dosNos.indexOf(p) < 0) dosNos.push(p); }); });
    var lista = dosNos.length ? pergs.filter(function (p) { return dosNos.indexOf(p.id) >= 0; }) : pergs;
    var perg = lista.length ? lista[Math.floor(rnd() * lista.length)] : null;
    var rotulo = era.rotulos_por_regiao && todos[0] && era.rotulos_por_regiao[todos[0].regiao];

    var postal = h('article', { class: 'br-postal', 'data-era': era.id });
    postal.appendChild(h('div', { class: 'br-postal-cab' },
      h('p', { class: 'br-postal-sel pequeno', text: 'Postal sorteado' }),
      h('h2', { class: 'br-postal-t', text: era.nome + (cont && ix.cont[cont] ? ', ' + ix.cont[cont].nome : '') }),
      h('p', { class: 'br-postal-q num', text: U.ano(era.inicio) + ' a ' + (era.fim >= U.HOJE ? 'hoje' : U.ano(era.fim)) + (rotulo ? ' · ali: ' + rotulo : '') })));
    var corpo = h('div', { class: 'br-postal-corpo' });
    var mapa = h('div', { class: 'br-postal-mapa' });
    corpo.appendChild(mapa);
    var nos = h('div', { class: 'br-postal-nos' });
    todos.forEach(function (n) { nos.appendChild(cartaoNo(n, { classe: fora.indexOf(n) >= 0 ? 'br-fora' : '' })); });
    if (fora.length) nos.appendChild(h('p', { class: 'fraco pequeno', text: 'Neste continente o atlas ainda tem pouco dessa era; ' + (fora.length === 1 ? 'um cartão veio' : fora.length + ' cartões vieram') + ' de outro lugar.' }));
    corpo.appendChild(nos);
    postal.appendChild(corpo);
    if (perg) postal.appendChild(h('div', { class: 'br-postal-perg' }, h('p', { class: 'pequeno fraco', text: 'Pergunta para levar' }), h('p', { class: 'br-perg', text: perg.texto })));
    var imgBox = h('div', { class: 'br-postal-img', hidden: true });
    postal.appendChild(imgBox);
    palco.appendChild(postal);
    peca(mapa, 'mapa-mundo', { nos: todos.map(function (n) { return n.id; }), recorte: 'auto', gemeo: false });
    imagemDe(todos, imgBox);
    palco.appendChild(barraJogo('acaso', q, s, [
      h('button', { type: 'button', class: 'bt pri', onclick: function () { vai({ j: 'acaso', s: novaSemente() }); } }, 'Outro postal'),
      todos.length >= 2 ? h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'dois', a: todos[0].id, b: todos[1].id }); } }, 'Comparar dois destes') : null,
      h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'ano', ano: String(Math.max(era.inicio, Math.min.apply(null, todos.map(function (n) { return Math.max(n.inicio, era.inicio); })))) }); } }, 'Naquele ano')
    ]));
  }
  function imagemDe(nos, box) {
    var us = [];
    nos.forEach(function (n) { (n.unidades || []).forEach(function (u) { if (us.indexOf(u) < 0 && BR.ix.uni[u] && (EX || !BR.ix.exemplos[u])) us.push(u); }); });
    if (!us.length) return;
    A.dados('midias').then(function (m) {
      var img = (m && Array.isArray(m.imagens) ? m.imagens : []).filter(function (i) { return i && U.idOk(i.arquivo) && (i.pedido_por || []).some(function (u) { return us.indexOf(u) >= 0; }); })[0];
      if (!img) return;
      var w = +img.largura || 1280, alt = +img.altura || 853;
      box.appendChild(h('figure', { class: 'br-fig' },
        h('img', { src: A.raiz + 'img/' + img.arquivo + '-640.webp', srcset: A.raiz + 'img/' + img.arquivo + '-640.webp 640w, ' + A.raiz + 'img/' + img.arquivo + '-1280.webp 1280w', sizes: '(min-width: 900px) 420px, 100vw', width: '640', height: String(Math.round(640 * alt / w)), alt: img.alt || '', loading: 'lazy', decoding: 'async' }),
        h('figcaption', { class: 'pequeno fraco' }, img.legenda || '', ' ', img.autor ? 'Imagem: ' + img.autor + ', ' : '', U.link(img.licenca || 'licença', img.pagina))));
      box.hidden = false;
    }, function () { /* sem imagem, o postal segue */ });
  }

  // ---------- Dois mundos ----------
  function jogoDois(palco, q) {
    var ix = BR.ix, s = sementeDe('dois', q), rnd = U.sorteio('dois:' + s);
    var a = ix.porId[q.a], b = ix.porId[q.b];
    var pool = ix.nos.filter(function (n) { return n.continente !== 'mundo'; });
    if (!a) {
      var bons = pool.filter(function (n) { return (n.unidades || []).length || (ix.adj[n.id] || []).length; });
      a = (bons.length ? bons : pool)[Math.floor(rnd() * (bons.length ? bons : pool).length)];
    }
    if (!b || b === a) {
      var outro = pool.filter(function (n) { return n !== a && n.continente !== a.continente; });
      var lig = (ix.adj[a.id] || []).map(function (c) { return ix.porId[c.de === a.id ? c.para : c.de]; }).filter(function (n) { return n && n !== a; });
      b = lig.length && rnd() < 0.5 ? lig[Math.floor(rnd() * lig.length)] : outro[Math.floor(rnd() * outro.length)];
    }
    if (!a || !b) { palco.appendChild(h('p', { class: 'fraco', text: 'O atlas ainda não tem nós para comparar.' })); return; }

    var lados = h('div', { class: 'br-dois' });
    function seletor(qual, n) {
      return h('button', { type: 'button', class: 'br-escolhe', 'aria-haspopup': 'true', onclick: function () { escolheNo(this, qual === 'a' ? b : a, function (novo) { var r = { j: 'dois', a: qual === 'a' ? novo.id : a.id, b: qual === 'b' ? novo.id : b.id }; vai(r); }); } },
        h('span', { class: 'fraco pequeno', text: qual === 'a' ? 'Mundo A' : 'Mundo B' }), h('span', { class: 'br-escolhe-v', text: n.titulo + ' ▾' }));
    }
    lados.appendChild(h('div', { class: 'br-dois-esc' }, seletor('a', a),
      h('button', { type: 'button', class: 'bt br-troca', 'aria-label': 'Trocar os lados', onclick: function () { vai({ j: 'dois', a: b.id, b: a.id }); } }, '⇄'),
      seletor('b', b)));

    // linhas lado a lado
    var tab = h('div', { class: 'br-dois-grade', role: 'table', 'aria-label': 'Dois mundos lado a lado' });
    function linha(rotulo, ta, tb) {
      tab.appendChild(h('div', { class: 'br-dl', role: 'row' },
        h('div', { class: 'br-dl-r', role: 'rowheader', text: rotulo }),
        h('div', { class: 'br-dl-a', role: 'cell', 'data-dominio': a.dominio }, ta),
        h('div', { class: 'br-dl-b', role: 'cell', 'data-dominio': b.dominio }, tb)));
    }
    tab.appendChild(h('div', { class: 'br-dl br-dl-cab', role: 'row' }, h('div', { class: 'br-dl-r', role: 'columnheader', text: '' }),
      h('div', { class: 'br-dl-a', role: 'columnheader', 'data-dominio': a.dominio }, cartaoNo(a, { h: 'h2', semResumo: true })),
      h('div', { class: 'br-dl-b', role: 'columnheader', 'data-dominio': b.dominio }, cartaoNo(b, { h: 'h2', semResumo: true }))));
    var tipos = BR.atlas.tipos_no || {};
    linha('Quando', a.quando_txt || U.ano(a.inicio), b.quando_txt || U.ano(b.inicio));
    linha('Onde', (a.lugar || '') + (ix.regiao[a.regiao] ? ' · ' + ix.regiao[a.regiao].nome : ''), (b.lugar || '') + (ix.regiao[b.regiao] ? ' · ' + ix.regiao[b.regiao].nome : ''));
    linha('O que é', (tipos[a.tipo] || a.tipo || '') + ' · ' + (CURTO[a.dominio] || a.dominio), (tipos[b.tipo] || b.tipo || '') + ' · ' + (CURTO[b.dominio] || b.dominio));
    linha('Em uma linha', a.resumo || '', b.resumo || '');
    var eixosBox = h('div', { class: 'br-eixos' });
    lados.appendChild(tab);
    lados.appendChild(eixosBox);

    // pontes
    var pontes = h('section', { class: 'br-pontes', 'aria-label': 'Pontes' }, h('h2', { class: 'br-h2', text: 'Pontes' }));
    var diretas = (ix.adj[a.id] || []).filter(function (c) { return c.de === b.id || c.para === b.id; });
    diretas.forEach(function (c) {
      var tipo = ix.tipos[c.tipo] || {};
      pontes.appendChild(h('div', { class: 'br-ponte' }, h('p', { class: 'br-passo-tipo fraco pequeno', text: (tipo.nome || c.tipo) }), h('p', { class: 'br-passo-tit', text: c.titulo || '' }), c.texto ? h('p', { class: 'br-passo-tx', text: c.texto }) : null, selos(c.certeza, c.ressalva, c.base), c.fonte && c.fonte.titulo ? U.fonte(c.fonte.titulo, c.fonte.url) : null));
    });
    var cm = caminhos(a.id), cam = caminhoAte(cm, b.id);
    if (!diretas.length && cam && cam.length <= 5) {
      var pe = h('div', { class: 'br-ponte br-ponte-teia' }, h('p', { class: 'br-passo-tipo fraco pequeno', text: 'pela teia, em ' + (cam.length - 1) + (cam.length - 1 === 1 ? ' passo' : ' passos') }));
      var ol = h('ol', { class: 'br-cam' });
      cam.forEach(function (id, i) {
        var n = ix.porId[id], via = i ? passoVia(cam[i - 1], id) : null;
        ol.appendChild(h('li', null, h('strong', { text: n.titulo }), via ? h('span', { class: 'fraco pequeno', text: ' · ' + (via.c ? ((ix.tipos[via.c.tipo] || {}).nome || via.c.tipo) + (via.c.base === 'leitura' ? ', leitura do Aprendiz' : '') : via.u ? 'estudados juntos na unidade ' + via.u.titulo : 'mesmo lugar, mesma época') }) : null));
      });
      pe.appendChild(ol);
      pe.appendChild(h('button', { type: 'button', class: 'br-link', onclick: function () { vai({ j: 'surpresa', a: a.id, b: b.id }); } }, 'Percorrer passo a passo ›'));
      pontes.appendChild(pe);
    }
    var pergs = {};
    (BR.atlas.perguntas || []).forEach(function (p) { pergs[p.id] = p.texto; });
    var mesmas = (a.perguntas || []).filter(function (p) { return (b.perguntas || []).indexOf(p) >= 0 && pergs[p]; });
    if (mesmas.length) pontes.appendChild(h('div', { class: 'br-ponte' }, h('p', { class: 'br-passo-tipo fraco pequeno', text: 'a mesma pergunta' }), h('p', { class: 'br-passo-tx', text: mesmas.map(function (p) { return pergs[p]; }).join(' · ') })));
    var unis = (a.unidades || []).filter(function (u) { return (b.unidades || []).indexOf(u) >= 0 && ix.uni[u] && (EX || !ix.exemplos[u]); });
    if (unis.length) pontes.appendChild(h('div', { class: 'br-ponte' }, h('p', { class: 'br-passo-tipo fraco pequeno', text: 'estudados juntos' }), h('p', { class: 'br-passo-tx', text: 'Os dois estão em ' + unis.map(function (u) { return '"' + ix.uni[u].titulo + '"'; }).join(' e ') + '.' })));
    // tempo e espaço: fatos tirados das datas e coordenadas do atlas
    var fa = fimDe(a), fb = fimDe(b), tempo;
    if (a.inicio <= fb && b.inicio <= fa) tempo = 'Pelas datas do atlas, os dois existiram ao mesmo tempo' + ((a.estado !== 'aberto' || b.estado !== 'aberto') ? ' (datas ainda não conferidas).' : '.');
    else { var pri = a.inicio < b.inicio ? a : b, seg = pri === a ? b : a; tempo = anosTxt(entreAnos(fimDe(pri), seg.inicio)) + ' separam o fim ' + comPrep('de', pri.titulo) + ' do começo ' + comPrep('de', seg.titulo) + ', pelas datas do atlas.'; }
    var km = isFinite(a.lat) && isFinite(b.lat) ? distKm(a.lat, a.lon, b.lat, b.lon) : null;
    pontes.appendChild(h('div', { class: 'br-ponte br-fatos' }, h('p', { class: 'br-passo-tx', text: tempo }), km != null ? h('p', { class: 'br-passo-tx', text: km < 30 ? 'No mesmo lugar, ou quase.' : 'Em linha reta, ' + U.int(Math.round(km / 10) * 10) + ' km entre um e outro.' }) : null));
    // o vazio
    var chave = 'brincar.dois.' + a.id + '.' + b.id;
    var vazio = h('div', { class: 'br-vazio' });
    vazio.appendChild(h('h3', { class: 'br-h3', text: diretas.length ? 'E você, o que vê?' : 'Não achamos ligação direta. O que você vê?' }));
    var ta = h('textarea', { class: 'br-ta', rows: '4', maxlength: '1000', 'aria-label': 'O que liga ' + comPrep('', a.titulo) + ' e ' + comPrep('', b.titulo) + ', para você' });
    ta.value = guardaResp(chave) || '';
    var info = h('span', { class: 'fraco pequeno', 'aria-live': 'polite' });
    vazio.appendChild(ta);
    vazio.appendChild(h('div', { class: 'br-acoes' },
      h('button', { type: 'button', class: 'bt', onclick: function () { info.textContent = guardaResp(chave, ta.value) !== false ? 'Guardado neste aparelho.' : 'Não deu para guardar.'; } }, 'Guardar a nota'),
      h('button', { type: 'button', class: 'bt pri', onclick: function () {
        var g = G();
        if (!ta.value.trim()) { info.textContent = 'Escreva o porquê antes.'; ta.focus(); return; }
        var id = g && typeof g.fioMeu === 'function' ? g.fioMeu({ de: a.id, para: b.id, texto: ta.value.trim() }) : null;
        guardaResp(chave, ta.value);
        info.textContent = id ? 'Virou um fio seu. Ele fica no Caderno.' : 'Não deu para guardar o fio.';
      } }, 'Guardar como fio meu'), info));
    pontes.appendChild(vazio);

    var miolo = h('div', { class: 'br-dois-miolo' }, lados, pontes);
    palco.appendChild(miolo);
    var baixo = h('div', { class: 'br-dois-baixo' });
    var m1 = h('div', { class: 'br-mini' }), m2 = h('div', { class: 'br-mini' });
    baixo.appendChild(m1); baixo.appendChild(m2);
    palco.appendChild(baixo);
    peca(m1, 'mapa-mundo', { nos: [a.id, b.id], recorte: 'auto', gemeo: false });
    peca(m2, 'linha-local', { nos: [a.id, b.id], titulo: 'Os dois na linha do tempo' });
    palco.appendChild(barraJogo('dois', { a: a.id, b: b.id }, null, [
      h('button', { type: 'button', class: 'bt pri', onclick: function () { vai({ j: 'dois', s: novaSemente() }); } }, 'Sortear outros dois'),
      h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'dois', a: a.id, s: novaSemente() }); } }, 'Manter ' + (a.curto || a.titulo) + ', trocar o outro')
    ]));
    eixosDe(a, b, eixosBox);
  }
  function distKm(la1, lo1, la2, lo2) {
    var r = Math.PI / 180, dla = (la2 - la1) * r, dlo = (lo2 - lo1) * r;
    var x = Math.sin(dla / 2) * Math.sin(dla / 2) + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(dlo / 2) * Math.sin(dlo / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }
  /** os cinco eixos (divino, morte, poder, beleza, palavra) das unidades que já têm texto */
  function eixosDe(a, b, box) {
    function un(n) { return (n.unidades || []).map(function (id) { return BR.ix.uni[id]; }).filter(function (u) { return u && u.estado !== 'planejada' && (EX || !u.exemplo); })[0]; }
    var ua = un(a), ub = un(b);
    if (!ua && !ub) return;
    if (ua && ub && ua.id === ub.id) return;   // os dois na mesma unidade: as duas colunas diriam a mesma coisa (a ponte "estudados juntos" já conta)
    Promise.all([ua ? A.dados('u/' + ua.id).catch(function () { return null; }) : null, ub ? A.dados('u/' + ub.id).catch(function () { return null; }) : null]).then(function (r) {
      var ea = r[0] && r[0].eixos, eb = r[1] && r[1].eixos;
      if (!ea && !eb) return;
      box.appendChild(h('h3', { class: 'br-h3', text: 'O que cada lado dizia' }));
      box.appendChild(h('p', { class: 'fraco pequeno', text: 'Pelas unidades ' + [ua && ea ? '"' + ua.titulo + '"' : null, ub && eb ? '"' + ub.titulo + '"' : null].filter(Boolean).join(' e ') + '.' }));
      var g = h('div', { class: 'br-dois-grade' });
      EIXOS.forEach(function (e) {
        var ta = ea && ea[e[0]], tb = eb && eb[e[0]];
        if (!ta && !tb) return;
        g.appendChild(h('div', { class: 'br-dl' }, h('div', { class: 'br-dl-r', text: e[1] }), h('div', { class: 'br-dl-a' + (ta ? '' : ' fraco'), text: ta || 'ainda sem leitura' }), h('div', { class: 'br-dl-b' + (tb ? '' : ' fraco'), text: tb || 'ainda sem leitura' })));
      });
      box.appendChild(g);
    });
  }
  /** escolher um nó: busca no atlas, numa sobretela presa ao botão */
  function escolheNo(botao, evitar, aoEscolher) {
    var monta = function (el, fecha) {
      el.appendChild(h('p', { class: 'sob-tit', text: 'Escolher um nó' }));
      var campo = h('input', { type: 'search', class: 'br-busca', placeholder: 'Platão, Umbanda, Chauvet…', 'aria-label': 'Buscar um nó', autocomplete: 'off' });
      var lista = h('ul', { class: 'br-busca-l', role: 'listbox' });
      el.appendChild(campo); el.appendChild(lista);
      function filtra() {
        U.limpa(lista);
        var t = U.norm(campo.value);
        var achados = BR.ix.nos.filter(function (n) { return n !== evitar && (!t || U.norm(n.titulo + ' ' + (n.curto || '') + ' ' + (n.lugar || '')).indexOf(t) >= 0); });
        achados.sort(function (x, y) { var px = U.norm(x.titulo).indexOf(t) === 0 ? 0 : 1, py = U.norm(y.titulo).indexOf(t) === 0 ? 0 : 1; return px - py || x.inicio - y.inicio; });
        achados.slice(0, 40).forEach(function (n) {
          lista.appendChild(h('li', null, h('button', { type: 'button', class: 'at-no-b', 'data-dominio': n.dominio, onclick: function () { fecha(); aoEscolher(n); } }, U.glifo(n.dominio), h('span', { class: 'at-no-t', text: n.titulo }), h('span', { class: 'at-no-q fraco', text: n.quando_txt || U.ano(n.inicio) }))));
        });
        if (!lista.firstChild) lista.appendChild(h('li', { class: 'fraco pequeno', text: 'Nada com esse nome no atlas.' }));
      }
      campo.addEventListener('input', filtra);
      campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { var b1 = lista.querySelector('button'); if (b1) { ev.preventDefault(); b1.click(); } } });
      filtra();
      setTimeout(function () { try { campo.focus(); } catch (e) { /* segue */ } }, 30);
    };
    if (typeof A.sobretela === 'function') { A.sobretela(botao, monta, { rotulo: 'Escolher um nó', largura: '360px', alinha: 'esquerda' }); return; }
    var velho = BR.el.querySelector('.br-pop');
    if (velho) { velho.remove(); return; }
    var pop = h('div', { class: 'br-pop', role: 'dialog', 'aria-label': 'Escolher um nó' });
    monta(pop, function () { pop.remove(); });
    botao.parentNode.appendChild(pop);
  }

  // ---------- Naquele ano ----------
  function bonito(ano) {
    var d = U.anosAtras(ano), p = d >= 100000 ? 5000 : d >= 20000 ? 1000 : d >= 5000 ? 500 : d >= 2000 ? 100 : d >= 600 ? 50 : d >= 150 ? 10 : d >= 40 ? 5 : 1;
    var r = Math.round(ano / p) * p;
    return r === 0 ? 1 : r;
  }
  function passoDe(ano) { var d = U.anosAtras(ano); return d >= 50000 ? 5000 : d >= 10000 ? 1000 : d >= 3000 ? 250 : d >= 1000 ? 50 : d >= 300 ? 25 : d >= 60 ? 5 : 1; }
  function leAno(t) {
    t = U.norm(t).replace(/\./g, '').replace(/\s+/g, ' ');
    var m = /^(-?\d{1,6})\s*(mil)?\s*(ac|a c|antes de cristo|bc)?$/.exec(t.replace(/^ano /, ''));
    if (!m) return null;
    var v = +m[1] * (m[2] ? 1000 : 1);
    if (m[3]) v = -Math.abs(v);
    if (v === 0) v = 1;
    return Math.max(-200000, Math.min(U.HOJE, v));
  }
  function jogoAno(palco, q) {
    var ix = BR.ix, eras = BR.atlas.eras || [], esc = BR.atlas.escala || U.ESCALA;
    var ano = q.ano != null && /^-?\d{1,6}$/.test(q.ano) ? Math.max(-200000, Math.min(U.HOJE, +q.ano)) : null;
    if (ano == null) { var c = null; try { c = G() && G().ui('corte'); } catch (e) { c = null; } ano = isFinite(c) && c !== null ? +c : -500; }
    if (ano === 0) ano = 1;
    var X0 = U.xTempo(eras.length ? eras[0].inicio : -200000, esc);
    var tDe = function (y) { return (U.xTempo(y, esc) - X0) / (1 - X0); };
    var deT = function (t) { return t >= 0.9985 ? U.HOJE : bonito(U.anoDeX(X0 + t * (1 - X0), esc)); };
    var vai2 = function (y) { vai({ j: 'ano', ano: String(Math.round(y)) }); };

    var ctl = h('div', { class: 'br-ano-ctl' });
    var grande = h('p', { class: 'br-ano-g num', text: anoTxt(ano) });
    var era = U.eraDe(ano, eras);
    ctl.appendChild(h('div', { class: 'br-ano-cab' }, grande, h('p', { class: 'fraco', text: (era ? era.nome + ' · ' : '') + (ano >= U.HOJE - 1 ? 'agora' : U.atras(ano)) })));
    var faixa = h('input', { type: 'range', class: 'br-ano-r', min: '0', max: '1000', step: '1', value: String(Math.round(tDe(ano) * 1000)), 'aria-label': 'Ano', 'aria-valuetext': anoTxt(ano) });
    faixa.addEventListener('input', function () { var y = deT(+faixa.value / 1000); grande.textContent = anoTxt(y); faixa.setAttribute('aria-valuetext', anoTxt(y)); });
    faixa.addEventListener('change', function () { vai2(deT(+faixa.value / 1000)); });
    var p = passoDe(ano);
    var campo = h('input', { type: 'text', class: 'br-ano-campo', inputmode: 'text', value: anoTxt(ano), 'aria-label': 'Digite um ano (ex.: 500 a.C., 1500)' });
    var erro = h('span', { class: 'fraco pequeno', 'aria-live': 'polite' });
    var form = h('form', { class: 'br-ano-form', onsubmit: function (ev) { ev.preventDefault(); var y = leAno(campo.value); if (y == null) { erro.textContent = 'Não entendi o ano. Tente "500 a.C." ou "1500".'; return; } vai2(y); } },
      h('label', { class: 'pequeno', text: 'Ano' }), campo, h('button', { type: 'submit', class: 'bt', text: 'Ir' }), erro);
    ctl.appendChild(faixa);
    ctl.appendChild(h('div', { class: 'br-acoes' },
      h('button', { type: 'button', class: 'bt', onclick: function () { vai2(Math.max(-200000, ano - p)); } }, '‹ ' + U.int(p) + (p === 1 ? ' ano' : ' anos')),
      h('button', { type: 'button', class: 'bt', disabled: ano >= U.HOJE, onclick: function () { vai2(Math.min(U.HOJE, ano + p === 0 ? 1 : ano + p)); } }, U.int(p) + (p === 1 ? ' ano' : ' anos') + ' ›'),
      h('button', { type: 'button', class: 'bt', onclick: function () { var r = U.sorteio(novaSemente()); vai2(deT(0.3 + r() * 0.7)); } }, 'Um ano ao acaso')));
    ctl.appendChild(form);
    var chips = h('div', { class: 'br-ano-eras', role: 'group', 'aria-label': 'Ir para uma era' });
    eras.forEach(function (e) {
      var meio = e.id === 'origens' ? -40000 : Math.round((e.inicio + Math.min(e.fim, U.HOJE)) / 2);
      chips.appendChild(h('button', { type: 'button', class: 'chip', 'data-era': e.id, 'aria-pressed': era && era.id === e.id ? 'true' : 'false', onclick: function () { vai2(bonito(meio)); } }, h('span', { class: 'rg-chip-cor', 'aria-hidden': 'true' }), e.nome));
    });
    ctl.appendChild(chips);

    var vivos = ix.nos.filter(function (n) { return n.inicio <= ano && fimDe(n) >= ano && A.domLigado(n.dominio); });
    var corpo = h('div', { class: 'br-ano-corpo' });
    var mapa = h('div', { class: 'br-ano-mapa' });
    var texto = h('div', { class: 'br-ano-texto' });
    corpo.appendChild(mapa); corpo.appendChild(texto);
    palco.appendChild(h('div', { class: 'br-ano', 'data-era': era ? era.id : '' }, ctl, corpo));
    if (!vivos.length) {
      texto.appendChild(h('h2', { class: 'br-h2', text: 'Em ' + anoTxt(ano), }));
      texto.appendChild(h('p', { text: 'O atlas ainda não tem nada vivo em ' + anoTxt(ano) + '. Isso diz mais sobre o atlas do que sobre o mundo.' }));
      var antes = ix.nos.filter(function (n) { return fimDe(n) < ano; }).sort(function (x, y) { return fimDe(y) - fimDe(x); })[0];
      var depois = ix.nos.filter(function (n) { return n.inicio > ano; }).sort(function (x, y) { return x.inicio - y.inicio; })[0];
      var ac = h('div', { class: 'br-acoes' });
      if (antes) ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { vai2(Math.max(antes.inicio, fimDe(antes))); } }, '‹ ' + antes.titulo + ' (' + anoTxt(fimDe(antes)) + ')'));
      if (depois) ac.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { vai2(depois.inicio); } }, depois.titulo + ' (' + anoTxt(depois.inicio) + ') ›'));
      texto.appendChild(ac);
      peca(mapa, 'mapa-mundo', { nos: [], recorte: 'mundo', gemeo: false });
    } else {
      var conts = {};
      vivos.forEach(function (n) { (conts[n.continente] = conts[n.continente] || []).push(n); });
      var ordem = Object.keys(conts).sort(function (x, y) { return conts[y].length - conts[x].length; });
      texto.appendChild(h('h2', { class: 'br-h2', text: 'Em ' + anoTxt(ano) + ': ' + vivos.length + (vivos.length === 1 ? ' nó vivo' : ' nós vivos') + ' em ' + ordem.length + (ordem.length === 1 ? ' lugar do mundo' : ' lugares do mundo') }));
      texto.appendChild(h('p', { class: 'fraco pequeno', text: 'Primeiro o que era daquele tempo; depois, recolhido, o que já existia antes e seguia vivo. Datas do atlas, a maioria ainda por conferir.' }));
      ordem.forEach(function (c) {
        var l = conts[c];
        var novos = l.filter(function (n) { return fimDe(n) - n.inicio <= 600 || ano - n.inicio <= 300; });
        var velhos = l.filter(function (n) { return novos.indexOf(n) < 0; });
        var sec = h('section', { class: 'br-ano-c' }, h('h3', { class: 'br-h3', text: (ix.cont[c] ? ix.cont[c].nome : c) + ' · ' + l.length }));
        (BR.atlas.dominios || []).forEach(function (d) {
          var dl = novos.filter(function (n) { return n.dominio === d.id; }).sort(function (x, y) { return x.inicio - y.inicio; });
          if (!dl.length) return;
          var p2 = h('p', { class: 'br-ano-l', 'data-dominio': d.id }, h('span', { class: 'dom' }, U.glifo(d.id), CURTO[d.id] || d.nome), ' ');
          dl.forEach(function (n, i) {
            if (i) p2.appendChild(document.createTextNode(', '));
            p2.appendChild(h('button', { type: 'button', class: 'br-ano-n' + (n.estado === 'aberto' ? '' : ' esq'), onclick: function () { noAtlas(n.id); } }, n.titulo));
            if (n.lugar) p2.appendChild(h('span', { class: 'fraco', text: ' (' + n.lugar.split(',')[0] + ')' }));
          });
          sec.appendChild(p2);
        });
        if (!novos.length) sec.appendChild(h('p', { class: 'fraco pequeno', text: 'Nada que tenha começado perto deste ano.' }));
        if (velhos.length) {
          var det = h('details', { class: 'br-ano-velhos' }, h('summary', { class: 'pequeno', text: 'Já existiam e seguiam vivos: ' + velhos.length }));
          var ul = h('ul', { class: 'at-nos' });
          velhos.sort(function (x, y) { return x.inicio - y.inicio; }).forEach(function (n) { ul.appendChild(h('li', null, h('button', { type: 'button', class: 'at-no-b' + (n.estado === 'aberto' ? '' : ' esq'), 'data-dominio': n.dominio, onclick: function () { noAtlas(n.id); } }, U.glifo(n.dominio), h('span', { class: 'at-no-t', text: n.titulo }), h('span', { class: 'at-no-q fraco', text: n.quando_txt || U.ano(n.inicio) })))); });
          det.appendChild(ul);
          sec.appendChild(det);
        }
        texto.appendChild(sec);
      });
      peca(mapa, 'mapa-mundo', { nos: vivos.map(function (n) { return n.id; }), recorte: 'mundo', zoom: true, rotulos: 'auto' });
    }
    palco.appendChild(barraJogo('ano', { ano: String(ano) }, null, [
      h('button', { type: 'button', class: 'bt', onclick: function () { try { if (G()) G().ui('corte', ano); } catch (e) { /* segue */ } A.focar({ anos: [bonito(ano - Math.max(50, passoDe(ano) * 2)), Math.min(U.HOJE, bonito(ano + Math.max(50, passoDe(ano) * 2)))] }, 'brincar'); A.ir(A.montaRota({ modo: 'atlas', partes: [], q: { v: 'tempo' } }, A.foco)); } }, 'Ver no atlas')
    ]));
  }

  // ---------- Me surpreenda ----------
  function jogoSurpresa(palco, q) {
    var ix = BR.ix, s = sementeDe('surpresa', q), rnd = U.sorteio('surpresa:' + s);
    var comLigacao = ix.nos.filter(function (n) { return ix.teia[n.id] && Object.keys(ix.teia[n.id]).length; });
    if (comLigacao.length < 2) { palco.appendChild(h('p', { class: 'fraco', text: 'A teia ainda tem poucas ligações para um caminho. Volte quando as unidades chegarem.' })); return; }
    var a = ix.porId[q.a] && ix.teia[q.a] ? ix.porId[q.a] : null;
    var b = ix.porId[q.b] && q.b !== q.a ? ix.porId[q.b] : null;
    var cm = null, cam = null, tentativas = 0;
    while (!cam && tentativas < 12) {
      tentativas++;
      var aa = a || comLigacao[Math.floor(rnd() * comLigacao.length)];
      cm = caminhos(aa.id);
      var bb = b;
      if (!bb) {
        // destino longe: de 3 a 5 passos (ou o que houver), e o mais distante no tempo e no espaço
        var saltos = {};
        var alcance = Object.keys(cm.dist).filter(function (id) { return id !== aa.id; }).map(function (id) { var c = caminhoAte(cm, id); saltos[id] = c ? c.length - 1 : 0; return ix.porId[id]; });
        var maxS = 0;
        alcance.forEach(function (n) { maxS = Math.max(maxS, saltos[n.id]); });
        var alvoS = Math.min(3, maxS);
        alcance = alcance.filter(function (n) { return saltos[n.id] >= alvoS && saltos[n.id] <= Math.max(alvoS, 5); });
        var nota = function (n) { return Math.abs(U.xTempo(n.inicio) - U.xTempo(aa.inicio)) * 6 + (n.continente !== aa.continente ? 2 : 0) + (n.dominio !== aa.dominio ? 1 : 0); };
        alcance.sort(function (x, y) { return nota(y) - nota(x) || (x.id < y.id ? -1 : 1); });
        var topo = alcance.slice(0, 8);
        if (maxS < 2 && !a && tentativas < 11) { cam = null; continue; }
        bb = topo.length ? topo[Math.floor(rnd() * topo.length)] : null;
      }
      if (bb) { cam = caminhoAte(cm, bb.id); if (cam) { a = aa; b = bb; } }
      if (!cam && (q.a || q.b)) break;
    }
    if (!cam || cam.length < 2) {
      palco.appendChild(h('p', { text: 'Não achamos caminho pela teia entre esses dois. Ainda faltam ligações escritas no atlas.' }));
      palco.appendChild(barraJogo('surpresa', {}, null, [h('button', { type: 'button', class: 'bt pri', onclick: function () { vai({ j: 'surpresa', s: novaSemente() }); } }, 'Outro caminho')]));
      return;
    }
    var chave = s + '|' + cam.join(',');
    var st = BR.estado.surpresa && BR.estado.surpresa.chave === chave ? BR.estado.surpresa : (BR.estado.surpresa = { chave: chave, i: 0, escolha: null, acertos: 0 });
    var k = cam.length - 1;

    var cab = h('div', { class: 'br-sur-cab' },
      h('p', { class: 'fraco pequeno', text: 'Me surpreenda' }),
      h('h2', { class: 'br-h2' }, (function () { var x = semArtigo(a.titulo).art; return x ? { o: 'Do ', a: 'Da ', os: 'Dos ', as: 'Das ' }[x] : 'De '; })(), h('span', { 'data-dominio': a.dominio, class: 'br-nome' }, U.glifo(a.dominio), semArtigo(a.titulo).resto), (function () { var x = semArtigo(b.titulo).art; return x ? { o: ' ao ', a: ' à ', os: ' aos ', as: ' às ' }[x] : ' a '; })(), h('span', { 'data-dominio': b.dominio, class: 'br-nome' }, U.glifo(b.dominio), semArtigo(b.titulo).resto)),
      h('p', { class: 'fraco', text: k + (k === 1 ? ' passo' : ' passos') + ' pela teia · ' + anosTxt(entreAnos(a.inicio, b.inicio)) + ' de distância' + (a.continente !== b.continente && ix.cont[a.continente] && ix.cont[b.continente] ? ', de ' + ix.cont[a.continente].nome + ' a ' + ix.cont[b.continente].nome : '') }));
    palco.appendChild(cab);
    var grade = h('div', { class: 'br-sur' });
    var desenho = h('div', { class: 'br-sur-desenho' });
    var cartao = h('div', { class: 'br-sur-passo', 'aria-live': 'polite' });
    grade.appendChild(cartao); grade.appendChild(desenho);
    palco.appendChild(grade);
    var redeBox = h('div', { class: 'br-sur-rede' }), mapaBox = h('div', { class: 'br-sur-mapa' });
    desenho.appendChild(redeBox); desenho.appendChild(mapaBox);
    var ctlRede = null, ctlMapa = null;
    A.carregaPeca('rede').then(function (fn) { return fn(redeBox, { atlas: BR.atlas, conexoes: BR.cx, aoEscolher: function () {} }, U, { caminho: cam, ate: st.i, gemeo: false, zoom: false }); }).then(function (c) { ctlRede = c; }, function () { /* sem desenho, o jogo segue */ });
    A.carregaPeca('mapa-mundo').then(function (fn) { return fn(mapaBox, { atlas: BR.atlas, conexoes: BR.cx, aoEscolher: function () {} }, U, { nos: [cam[0], b.id], caminho: cam.slice(0, st.i + 1), destino: b.id, recorte: 'auto', gemeo: false }); }).then(function (c) { ctlMapa = c; if (c && c.caminho) { c.caminho(cam.slice(0, st.i + 1)); if (c.enquadra) c.enquadra(cam.slice(0, st.i + 1).concat([b.id])); } }, function () { /* segue */ });

    function desenhaPasso() {
      U.limpa(cartao);
      if (ctlRede && ctlRede.caminho) ctlRede.caminho(cam, st.i);
      if (ctlMapa && ctlMapa.caminho) { ctlMapa.caminho(cam.slice(0, st.i + 1)); if (ctlMapa.enquadra) ctlMapa.enquadra(cam.slice(0, st.i + 1).concat([b.id])); }
      var atual = ix.porId[cam[st.i]];
      if (st.i >= k) {
        cartao.appendChild(h('h3', { class: 'br-h3', text: 'Chegou: ' + k + (k === 1 ? ' passo' : ' passos') + (st.acertos ? ', ' + st.acertos + ' de ' + k + ' apostas certas' : '') }));
        var ol = h('ol', { class: 'br-cam br-cam-fim' });
        cam.forEach(function (id, i) {
          var li = h('li', null, h('strong', { text: ix.porId[id].titulo }), h('span', { class: 'fraco pequeno', text: ' · ' + (ix.porId[id].quando_txt || U.ano(ix.porId[id].inicio)) }));
          if (i) li.insertBefore(explicaPasso(cam[i - 1], id), li.firstChild);
          ol.appendChild(li);
        });
        cartao.appendChild(ol);
        var info = h('span', { class: 'fraco pequeno', 'aria-live': 'polite' });
        cartao.appendChild(h('div', { class: 'br-acoes' },
          h('button', { type: 'button', class: 'bt pri', onclick: function () { vai({ j: 'surpresa', s: novaSemente() }); } }, 'Outro caminho'),
          h('button', { type: 'button', class: 'bt', onclick: function () {
            var g = G();
            var id = g && typeof g.fioMeu === 'function' ? g.fioMeu({ de: a.id, para: b.id, texto: 'Pela teia: ' + cam.map(function (x) { return ix.porId[x].titulo; }).join(', ') + '.' }) : null;
            info.textContent = id ? 'Guardado nos seus fios, no Caderno.' : 'Não deu para guardar.';
          } }, 'Guardar este caminho'),
          h('button', { type: 'button', class: 'bt', onclick: function () { st.i = 0; st.escolha = null; st.acertos = 0; desenhaPasso(); } }, 'Recomeçar'), info));
        return;
      }
      var prox = ix.porId[cam[st.i + 1]];
      cartao.appendChild(h('p', { class: 'fraco pequeno num', text: 'Passo ' + (st.i + 1) + ' de ' + k }));
      cartao.appendChild(cartaoNo(atual, { h: 'h3', semAtlas: true }));
      if (st.escolha == null) {
        cartao.appendChild(h('p', { class: 'br-aposta-p', text: 'Aposta: qual é o próximo passo a caminho ' + comPrep('de', b.titulo) + '?' }));
        var r2 = U.sorteio('surpresa:' + s + ':' + st.i);
        var vizs = Object.keys(ix.teia[atual.id] || {}).filter(function (id) { return cam.indexOf(id) < 0; }).map(function (id) { return ix.porId[id]; });
        var resto = ix.nos.filter(function (n) { return cam.indexOf(n.id) < 0 && vizs.indexOf(n) < 0; });
        var falsos = embaralha(vizs, r2).slice(0, 2);
        while (falsos.length < 2 && resto.length) falsos.push(resto.splice(Math.floor(r2() * resto.length), 1)[0]);
        var ops = embaralha([prox].concat(falsos), r2);
        var lista = h('div', { class: 'br-ops', role: 'group', 'aria-label': 'Escolha o próximo passo' });
        ops.forEach(function (n) {
          lista.appendChild(h('button', { type: 'button', class: 'br-op', 'data-dominio': n.dominio, onclick: function () { st.escolha = n.id; if (n === prox) st.acertos++; desenhaPasso(); } },
            U.glifo(n.dominio), h('span', { class: 'br-op-t', text: n.titulo }), h('span', { class: 'fraco pequeno', text: (CURTO[n.dominio] || '') + ' · ' + (n.quando_txt || U.ano(n.inicio)) })));
        });
        cartao.appendChild(lista);
        cartao.appendChild(h('button', { type: 'button', class: 'br-link', onclick: function () { st.escolha = '-'; desenhaPasso(); } }, 'Só mostrar'));
      } else {
        var certo = st.escolha === prox.id;
        cartao.appendChild(h('p', { class: 'br-res ' + (st.escolha === '-' ? '' : certo ? 'certo' : 'errado'), text: st.escolha === '-' ? 'O próximo passo:' : certo ? 'Acertou. O próximo passo:' : 'Não foi esse. O próximo passo:' }));
        cartao.appendChild(cartaoNo(prox, { h: 'h3', semAtlas: true, classe: 'br-prox' }));
        cartao.appendChild(explicaPasso(atual.id, prox.id));
        cartao.appendChild(h('div', { class: 'br-acoes' }, h('button', { type: 'button', class: 'bt pri', onclick: function () { st.i++; st.escolha = null; desenhaPasso(); var bt = cartao.querySelector('.br-op, .bt.pri'); if (bt) try { bt.focus({ preventScroll: true }); } catch (e) { /* segue */ } } }, st.i + 1 >= k ? 'Ver o caminho inteiro' : 'Próximo passo ›')));
      }
    }
    desenhaPasso();
    palco.appendChild(barraJogo('surpresa', { a: a.id, b: b.id }, null, [
      h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'surpresa', s: novaSemente() }); } }, 'Outro caminho'),
      h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'dois', a: a.id, b: b.id }); } }, 'Comparar os dois')
    ]));
  }

  // ---------- Linha cega ----------
  function jogoLinha(palco, q) {
    var ix = BR.ix, s = sementeDe('linha', q), rnd = U.sorteio('linha:' + s);
    var curtos = ix.nos.filter(function (n) { return fimDe(n) - n.inicio <= 400 && n.continente !== 'mundo'; });
    var pool = embaralha(curtos.length >= 12 ? curtos : ix.nos, rnd);
    var escolhidos = [], doms = {};
    [true, false].forEach(function (variar) {
      pool.forEach(function (n) {
        if (escolhidos.length >= 5 || escolhidos.indexOf(n) >= 0) return;
        if (variar && doms[n.dominio]) return;
        var x = U.xTempo(n.inicio);
        if (escolhidos.some(function (m) { return Math.abs(U.xTempo(m.inicio) - x) < 0.03 || m.inicio === n.inicio; })) return;
        escolhidos.push(n); doms[n.dominio] = true;
      });
    });
    if (escolhidos.length < 3) { palco.appendChild(h('p', { class: 'fraco', text: 'O atlas ainda tem poucos nós para este jogo.' })); return; }
    var certa = escolhidos.slice().sort(function (x, y) { return x.inicio - y.inicio; }).map(function (n) { return n.id; });
    var st = BR.estado.linha && BR.estado.linha.chave === s ? BR.estado.linha : (BR.estado.linha = { chave: s, ordem: embaralha(escolhidos, rnd).map(function (n) { return n.id; }), conferido: false });
    if (st.ordem.join() === certa.join()) st.ordem = st.ordem.slice(1).concat(st.ordem.slice(0, 1));

    var grade = h('div', { class: 'br-linha' });
    var esq = h('div', { class: 'br-linha-jogo' });
    var dir = h('div', { class: 'br-linha-res' });
    grade.appendChild(esq); grade.appendChild(dir);
    palco.appendChild(grade);
    function desenha() {
      U.limpa(esq); U.limpa(dir);
      esq.appendChild(h('h2', { class: 'br-h2', text: st.conferido ? 'Como ficou' : 'Do mais antigo ao mais novo' }));
      esq.appendChild(h('p', { class: 'fraco pequeno', text: st.conferido ? 'Cada cartão mostra a data, pelo começo. O certo e o errado estão marcados com texto, não só com cor.' : 'Arraste pela alça ou use as setas de cada cartão. O de cima é o mais antigo.' }));
      var ol = h('ol', { class: 'br-cartas' });
      st.ordem.forEach(function (id, i) {
        var n = ix.porId[id];
        var ok = st.conferido && certa[i] === id;
        var li = h('li', { class: 'br-carta' + (st.conferido ? (ok ? ' certo' : ' errado') : ''), 'data-id': id, 'data-dominio': n.dominio });
        if (!st.conferido) li.appendChild(h('span', { class: 'br-alca', 'aria-hidden': 'true', title: 'Arraste', text: '⋮⋮' }));
        else li.appendChild(h('span', { class: 'br-marca', text: ok ? '✓ no lugar' : '✗ era o ' + (certa.indexOf(id) + 1) + 'º' }));
        var corpo = h('div', { class: 'br-carta-c' },
          h('p', { class: 'dom' }, U.glifo(n.dominio), (BR.ix.dom[n.dominio] || {}).nome || n.dominio, n.lugar ? h('span', { class: 'fraco', text: ' · ' + n.lugar }) : null),
          h('p', { class: 'br-carta-t', text: n.titulo }),
          st.conferido ? h('p', { class: 'br-carta-q num', text: n.quando_txt || U.ano(n.inicio) }) : (n.resumo ? h('p', { class: 'br-carta-r fraco pequeno', text: n.resumo }) : null));
        li.appendChild(corpo);
        if (!st.conferido) {
          li.appendChild(h('div', { class: 'br-carta-bt' },
            h('button', { type: 'button', class: 'br-seta', disabled: i === 0, 'aria-label': 'Subir ' + n.titulo + ' (mais antigo)', onclick: function () { move(i, i - 1, true); } }, '↑'),
            h('button', { type: 'button', class: 'br-seta', disabled: i === st.ordem.length - 1, 'aria-label': 'Descer ' + n.titulo + ' (mais novo)', onclick: function () { move(i, i + 1, true); } }, '↓')));
        }
        ol.appendChild(li);
      });
      esq.appendChild(ol);
      if (!st.conferido) ligaArrasto(ol);
      var acs = h('div', { class: 'br-acoes' });
      if (!st.conferido) acs.appendChild(h('button', { type: 'button', class: 'bt pri', onclick: function () { st.conferido = true; desenha(); var t = esq.querySelector('h2'); if (t) { t.setAttribute('tabindex', '-1'); try { t.focus(); } catch (e) { /* segue */ } } } }, 'Conferir'));
      else acs.appendChild(h('button', { type: 'button', class: 'bt pri', onclick: function () { vai({ j: 'linha', s: novaSemente() }); } }, 'Outra rodada'));
      esq.appendChild(acs);
      if (st.conferido) resultado();
      else dir.appendChild(h('div', { class: 'br-linha-dica' }, h('p', { class: 'br-perg', text: 'Quem veio antes?' }), h('p', { class: 'fraco', text: 'A régua do tempo esconde surpresas: às vezes duas coisas que parecem da mesma época estão a milênios uma da outra.' })));
    }
    function move(de, para, foca) {
      if (para < 0 || para >= st.ordem.length) return;
      var id = st.ordem.splice(de, 1)[0];
      st.ordem.splice(para, 0, id);
      desenha();
      U.anuncia(ix.porId[id].titulo + ': posição ' + (para + 1) + ' de ' + st.ordem.length);
      if (foca) { var b = esq.querySelectorAll('.br-carta')[para]; var s2 = b && b.querySelector(para > de ? '.br-seta:last-child' : '.br-seta'); if (s2 && s2.disabled) s2 = b.querySelector('.br-seta:not([disabled])'); if (s2) try { s2.focus(); } catch (e) { /* segue */ } }
    }
    function ligaArrasto(ol) {
      var arr = null;
      ol.addEventListener('pointerdown', function (ev) {
        var alca = ev.target.closest && ev.target.closest('.br-alca');
        if (!alca) return;
        var li = alca.closest('.br-carta');
        arr = { li: li, id: li.getAttribute('data-id'), y0: ev.clientY, pid: ev.pointerId };
        li.classList.add('arrastando');
        try { ol.setPointerCapture(ev.pointerId); } catch (e) { /* segue */ }
        ev.preventDefault();
      });
      ol.addEventListener('pointermove', function (ev) {
        if (!arr || ev.pointerId !== arr.pid) return;
        var itens = Array.prototype.slice.call(ol.children);
        var i = itens.indexOf(arr.li);
        var antes = itens[i - 1], depois = itens[i + 1];
        if (depois && ev.clientY > depois.getBoundingClientRect().top + depois.getBoundingClientRect().height / 2) { ol.insertBefore(depois, arr.li); }
        else if (antes && ev.clientY < antes.getBoundingClientRect().top + antes.getBoundingClientRect().height / 2) { ol.insertBefore(arr.li, antes); }
      });
      function solta(ev) {
        if (!arr || ev.pointerId !== arr.pid) return;
        var ids = Array.prototype.map.call(ol.children, function (li) { return li.getAttribute('data-id'); });
        var mudou = ids.join() !== st.ordem.join();
        st.ordem = ids;
        var nome = ix.porId[arr.id].titulo, pos = ids.indexOf(arr.id) + 1;
        arr = null;
        desenha();
        if (mudou) U.anuncia(nome + ': posição ' + pos);
      }
      ol.addEventListener('pointerup', solta);
      ol.addEventListener('pointercancel', solta);
    }
    function resultado() {
      var certos = st.ordem.filter(function (id, i) { return certa[i] === id; }).length;
      dir.appendChild(h('h2', { class: 'br-h2', text: certos === certa.length ? 'Tudo no lugar.' : certos + ' de ' + certa.length + ' no lugar certo' }));
      var regua = h('div', { class: 'br-linha-regua' });
      dir.appendChild(regua);
      peca(regua, 'linha-local', { nos: certa, escala: 'log', titulo: 'Na régua de verdade (escala que encolhe o passado distante)' }, true);
      var nos = certa.map(function (id) { return ix.porId[id]; });
      var ul = h('ul', { class: 'br-gaps' });
      for (var i = 1; i < nos.length; i++) ul.appendChild(h('li', null, 'Entre ', h('strong', { text: nos[i - 1].curto || nos[i - 1].titulo }), ' e ', h('strong', { text: nos[i].curto || nos[i].titulo }), ': ', h('span', { class: 'num', text: anosTxt(entreAnos(nos[i - 1].inicio, nos[i].inicio)) })));
      dir.appendChild(ul);
      // a surpresa: quem está mais perto de quem
      var melhor = null;
      for (var k = 1; k < nos.length - 1; k++) {
        var g1 = entreAnos(nos[k - 1].inicio, nos[k].inicio), g2 = entreAnos(nos[k].inicio, nos[k + 1].inicio);
        var r = Math.max(g1, g2) / Math.max(1, Math.min(g1, g2));
        if (!melhor || r > melhor.r) melhor = { r: r, k: k, g1: g1, g2: g2 };
      }
      if (melhor && melhor.r >= 2) {
        var m = nos[melhor.k], perto = melhor.g1 < melhor.g2 ? nos[melhor.k - 1] : nos[melhor.k + 1], longe = melhor.g1 < melhor.g2 ? nos[melhor.k + 1] : nos[melhor.k - 1];
        dir.appendChild(h('p', { class: 'br-surpresa' }, h('strong', { text: m.titulo }), ' está mais perto de ', h('strong', { text: perto.titulo }), ' (' + anosTxt(Math.min(melhor.g1, melhor.g2)) + ') do que de ', h('strong', { text: longe.titulo }), ' (' + anosTxt(Math.max(melhor.g1, melhor.g2)) + ').'));
      }
      dir.appendChild(h('p', { class: 'fraco pequeno', text: 'Datas do atlas, pelo começo de cada nó; os vazados ainda estão por conferir.' }));
    }
    desenha();
    palco.appendChild(barraJogo('linha', {}, s, [h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'linha', s: novaSemente() }); } }, 'Outros cinco')]));
  }
})();
