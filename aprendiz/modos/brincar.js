// Modo "brincar": sete brinquedos feitos só com os dados do atlas e das unidades (sem IA, funcionam sem internet).
//   Era ao acaso (j=acaso): um postal de uma era e um lugar, com três nós de domínios diferentes e uma pergunta.
//   Dois mundos (j=dois&a=&b=): dois nós lado a lado; no meio, as pontes que existem e o vazio para anotar.
//   Naquele ano (j=ano&ano=): o que estava vivo num ano, continente por continente, no mapa e em frases.
//   Me surpreenda (j=surpresa&a=&b=): o caminho mais curto pela teia entre dois nós distantes, com aposta em cada passo.
//   Linha cega (j=linha): cinco cartões sem data para pôr em ordem; depois, a régua mostra a distância real.
//   Troque a lente (j=lente&m=sete|seis&f=1): um trecho sem o nome de quem fala; a pessoa diz qual teoria (volta 3) ou
//     qual lente (voltas 1 e 2) está explicando. Rodada de 7; o placar fica em guarda.ui('troque') e não é nota.
//   Advogado do outro lado (j=advogado&p=<unidade>.<debate>, ou v=lentes&p=<caso>.<teoria>.<teoria>): a pessoa escolhe
//     um lado e defende o outro; só depois de escrever aparece o argumento que a unidade dá para aquele lado.
//   Os dois leem dados/lentes.json (teorias, casos, tabela, cartas, posições), que vem das unidades; enquanto ele não
//   existe, montam o mesmo a partir das unidades publicadas e da volta 3 de trilha.json. Nenhum texto solto: as únicas
//   frases próprias são as instruções da tela.
// Semente reproduzível: s=<texto> no # (a mesma semente dá o mesmo postal, o mesmo par, os mesmos cartões).
// Com os verbetes (volta 4): o postal e o destino do Me surpreenda preferem pontos que têm página de estudo, e todo
// cartão de ponto com verbete tem "Estudar"; o Dois mundos sorteia, metade das vezes, dois pontos que uma
// convergência (molde "convergencia", nó do tipo "tema") liga, e mostra a convergência como ponte.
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
    { id: 'linha', nome: 'Linha cega', sobre: 'Cinco cartões sem data. Ponha em ordem e veja, na régua, a distância de verdade.' },
    { id: 'lente', nome: 'Troque a lente', sobre: 'Um trecho sem o nome de quem fala. Qual teoria, ou qual lente, está explicando?' },
    { id: 'advogado', nome: 'Advogado do outro lado', sobre: 'Escolha o seu lado num debate e escreva a melhor defesa do outro. Depois, compare com a unidade.' }
  ];
  var CURTO = { fe: 'Fé', filosofia: 'Filosofia', arte: 'Arte', historia: 'História', letras: 'Letras', terra: 'Terra', lente: 'Lentes' };
  var EIXOS = [['divino', 'O divino'], ['morte', 'A morte'], ['poder', 'O poder'], ['beleza', 'A beleza'], ['palavra', 'A palavra']];
  var BR = null;

  // o de_quem de uma conexão vem com e sem artigo ("o Aprendiz", "Aprendiz, com a lente de Weber") e às vezes já começa
  // por "leitura": a frase sai sempre certa ("Leitura do Aprendiz", "Leitura de Muniz Sodré", nunca "Leitura de o")
  function leituraDe(t, na) {
    var s = String(t == null ? '' : t).trim().replace(/\.$/, '');
    if (!s) return '';
    var m = /^leitura\b\s*(.*)$/i.exec(s), a = /^(o|a|os|as)\s+(.*)$/.exec(s), resto;
    if (m) resto = m[1];
    else if (a) resto = 'd' + a[1] + ' ' + a[2];
    else if (/^Aprendiz\b/.test(s)) resto = 'do ' + s;
    else resto = 'de ' + s;
    return ((na ? 'Na leitura ' : 'Leitura ') + resto).trim() + (na ? '.' : '');
  }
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
      j ? null : h('p', { class: 'br-sobre fraco', text: 'Sete jeitos de mexer no mesmo mapa. Tudo sai dos dados do atlas e das unidades: cada ligação mostrada tem tipo e grau de conferência, e o que é só aproximação vem dito como tal.' })));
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
      ({ acaso: jogoAcaso, dois: jogoDois, ano: jogoAno, surpresa: jogoSurpresa, linha: jogoLinha, lente: jogoLente, advogado: jogoAdvogado })[j](palco, q);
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
    var acoes = h('p', { class: 'br-no-acoes' });
    if (n.verbete) acoes.appendChild(h('a', { class: 'br-link br-estudar', href: '#/p/' + n.id, 'data-ir': '#/p/' + n.id }, 'Estudar ' + (n.curto || n.titulo) + ' ›'));
    if (!opcoes.semAtlas) acoes.appendChild(h('button', { type: 'button', class: 'br-link', onclick: function () { noAtlas(n.id); } }, 'Ver no atlas ›'));
    if (acoes.firstChild) c.appendChild(acoes);
    return c;
  }
  // ---------- convergências (o molde que junta povos em torno da mesma pergunta) ----------
  function ehConvergencia(n) { return !!n && (n.molde === 'convergencia' || n.tipo === 'tema'); }
  /** os pontos ligados a uma convergência, de fora do continente "mundo" */
  function vizinhosConv(cv) {
    var ix = BR.ix, l = [];
    (ix.adj[cv.id] || []).forEach(function (c) { var o = ix.porId[c.de === cv.id ? c.para : c.de]; if (o && o !== cv && o.continente !== 'mundo' && !ehConvergencia(o) && l.indexOf(o) < 0) l.push(o); });
    return l;
  }
  /** as convergências que ligam a e b (as duas pontas ligadas ao mesmo tema) */
  function convergenciasDe(a, b) {
    var ix = BR.ix, out = [];
    (ix.adj[a.id] || []).forEach(function (c) {
      var o = ix.porId[c.de === a.id ? c.para : c.de];
      if (!ehConvergencia(o) || out.indexOf(o) >= 0) return;
      if ((ix.adj[b.id] || []).some(function (d) { return d.de === o.id || d.para === o.id; })) out.push(o);
    });
    return out;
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
      if (c.de_quem) box.appendChild(h('p', { class: 'fraco pequeno', text: leituraDe(c.de_quem, true) }));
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
    // e, entre esses, o que tem página de estudo (verbete)
    var cand = embaralha(naEra.filter(function (n) { return n.continente === cont; }), rnd).sort(function (a, b) {
      var aa = (a.inicio >= era.inicio ? 0 : 2) + (a.verbete ? 0 : 1), bb = (b.inicio >= era.inicio ? 0 : 2) + (b.verbete ? 0 : 1);
      return aa - bb;
    });
    var escolhidos = [], doms = {};
    cand.forEach(function (n) { if (escolhidos.length < 3 && !doms[n.dominio]) { escolhidos.push(n); doms[n.dominio] = true; } });
    var fora = [];
    if (escolhidos.length < 3) {
      embaralha(naEra.filter(function (n) { return n.continente !== cont; }), rnd).sort(function (x, y) { return (x.verbete ? 0 : 1) - (y.verbete ? 0 : 1); }).forEach(function (n) { if (escolhidos.length + fora.length < 3 && !doms[n.dominio]) { fora.push(n); doms[n.dominio] = true; } });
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
    // metade das vezes, sem par pedido: dois pontos de continentes diferentes que a mesma convergência liga
    if (!a && !b) {
      var convs = ix.nos.filter(function (n) {
        if (!ehConvergencia(n)) return false;
        var vz = vizinhosConv(n);
        return vz.some(function (x) { return vz.some(function (y) { return y.continente !== x.continente; }); });
      });
      if (convs.length && rnd() < 0.5) {
        var cv = convs[Math.floor(rnd() * convs.length)], vz = embaralha(vizinhosConv(cv), rnd);
        a = vz[0];
        b = vz.filter(function (y) { return y.continente !== a.continente; })[0] || null;
      }
    }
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
    // a convergência que liga os dois: a mesma pergunta respondida por povos diferentes (não quer dizer contato)
    convergenciasDe(a, b).forEach(function (cv) {
      pontes.appendChild(h('div', { class: 'br-ponte br-ponte-conv', 'data-dominio': cv.dominio },
        h('p', { class: 'br-passo-tipo fraco pequeno', text: 'a mesma pergunta, em ' + (cv.curto || cv.titulo) }),
        cv.resumo ? h('p', { class: 'br-passo-tx', text: cv.resumo }) : null,
        h('p', { class: 'fraco pequeno', text: 'Uma convergência junta respostas parecidas de povos diferentes. Contato só onde a ligação diz que houve.' }),
        cv.verbete ? h('a', { class: 'br-link br-estudar', href: '#/p/' + cv.id, 'data-ir': '#/p/' + cv.id }, 'Estudar a convergência ›') : h('button', { type: 'button', class: 'br-link', onclick: function () { noAtlas(cv.id); } }, 'Ver no atlas ›')));
    });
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
        var nota = function (n) { return Math.abs(U.xTempo(n.inicio) - U.xTempo(aa.inicio)) * 6 + (n.continente !== aa.continente ? 2 : 0) + (n.dominio !== aa.dominio ? 1 : 0) + (n.verbete ? 3 : 0); };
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
          h('button', { type: 'button', class: 'bt', onclick: function () { st.i = 0; st.escolha = null; st.acertos = 0; desenhaPasso(); } }, 'Recomeçar'),
          b.verbete ? h('a', { class: 'bt', href: '#/p/' + b.id, 'data-ir': '#/p/' + b.id }, 'Estudar ' + (b.curto || b.titulo)) : null, info));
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

  // =====================================================================================================================
  // As lentes (volta 3): os dados dos dois brinquedos novos
  // =====================================================================================================================
  // dados/lentes.json = { teorias, casos, tabela, cartas, posicoes } (desenho da volta 3, seção 5.1). Enquanto ele não
  // existe (ou não carrega), o mesmo é montado aqui das unidades publicadas e da volta 3 de trilha.json, do jeito que o
  // gerador faz. Tudo passa por limpaLentes: só texto, ids no formato certo, listas com teto.
  var LENTES = null;
  function txtL(v, max) { return typeof v === 'string' ? v.trim().slice(0, max || 2000) : ''; }
  function certezaL(c) { return c === 'media' || c === 'baixa' ? c : 'alta'; }
  function voltaTres(atlas) {
    var vs = (atlas && atlas.trilha && Array.isArray(atlas.trilha.voltas)) ? atlas.trilha.voltas : [];
    return vs.filter(function (v) { return v && (v.id === 'v3' || v.n === 3); })[0] || null;
  }
  function ladoL(x) {
    if (!x || typeof x !== 'object' || !txtL(x.texto)) return null;
    return { texto: txtL(x.texto), de_quem: txtL(x.de_quem, 300), certeza: certezaL(x.certeza), ressalva: txtL(x.ressalva, 600) };
  }
  function limpaLentes(d) {
    d = d && typeof d === 'object' ? d : {};
    var L = { teorias: [], casos: [], tabela: {}, cartas: [], posicoes: [] }, vistos = {};
    (Array.isArray(d.teorias) ? d.teorias : []).slice(0, 12).forEach(function (t) {
      if (!t || !U.idOk(t.id) || !U.idOk(t.unidade) || vistos['t:' + t.id] || !txtL(t.nome)) return;
      vistos['t:' + t.id] = 1;
      L.teorias.push({ id: t.id, nome: txtL(t.nome, 60), unidade: t.unidade, lente: U.idOk(t.lente) ? t.lente : null, pergunta: txtL(t.pergunta, 120),
        esconde: (Array.isArray(t.esconde) ? t.esconde : []).filter(function (w) { return typeof w === 'string' && w.trim().length >= 2 && w.length <= 40; }).slice(0, 30) });
    });
    (Array.isArray(d.casos) ? d.casos : []).slice(0, 8).forEach(function (c) {
      if (!c || !U.idOk(c.id) || vistos['c:' + c.id] || !txtL(c.nome)) return;
      vistos['c:' + c.id] = 1;
      L.casos.push({ id: c.id, nome: txtL(c.nome, 80), onde: txtL(c.onde, 160), voz_de: U.idOk(c.voz_de) ? c.voz_de : null });
    });
    var tb = d.tabela && typeof d.tabela === 'object' ? d.tabela : {};
    L.casos.forEach(function (c) {
      var col = Object.prototype.hasOwnProperty.call(tb, c.id) && tb[c.id] && typeof tb[c.id] === 'object' ? tb[c.id] : null;
      if (!col) return;
      L.tabela[c.id] = {};
      Object.keys(col).slice(0, 20).forEach(function (u) {
        var x = col[u];
        if (!U.idOk(u) || !x || typeof x !== 'object') return;
        var diz = ladoL(x.diz);
        if (!diz) return;
        var o = x.origem || (x.diz && x.diz.origem);
        var nv = typeof x.nao_ve === 'string' ? x.nao_ve : x.nao_ve && typeof x.nao_ve === 'object' ? x.nao_ve.texto : '';
        L.tabela[c.id][u] = { voz: ladoL(x.voz), diz: diz, origem: o === 'autor' || o === 'herdeiro' || o === 'aprendiz' ? o : '', nao_ve: txtL(nv, 400) };
      });
    });
    (Array.isArray(d.cartas) ? d.cartas : []).slice(0, 400).forEach(function (k) {
      if (!k || !U.idOk(k.unidade) || !U.idOk(k.lente) || !txtL(k.diz)) return;
      L.cartas.push({ unidade: k.unidade, lente: k.lente, teoria: U.idOk(k.teoria) ? k.teoria : null, diz: txtL(k.diz), quem: txtL(k.quem, 300), objecao: txtL(k.objecao, 800), certeza: certezaL(k.certeza), ressalva: txtL(k.ressalva, 600) });
    });
    (Array.isArray(d.posicoes) ? d.posicoes : []).slice(0, 400).forEach(function (x) {
      if (!x || !U.idOk(x.unidade) || !U.idOk(x.debate) || !txtL(x.antes) || !Array.isArray(x.posicoes)) return;
      var ps = x.posicoes.filter(function (p) { return p && txtL(p.titulo) && txtL(p.argumento); }).slice(0, 2).map(function (p) { return { titulo: txtL(p.titulo, 160), argumento: txtL(p.argumento) }; });
      if (ps.length !== 2) return;
      L.posicoes.push({ unidade: x.unidade, debate: x.debate, antes: txtL(x.antes, 400), midia: txtL(x.midia, 200), posicoes: ps });
    });
    return L;
  }
  /** o mesmo que o gerador põe em dados/lentes.json, a partir das unidades publicadas (enquanto o arquivo não existe) */
  function montaLentes() {
    var atlas = BR.atlas, v = voltaTres(atlas) || {};
    var us = (atlas.unidades || []).filter(function (u) { return u && U.idOk(u.id) && u.estado !== 'planejada' && (EX || !u.exemplo); });
    return Promise.all(us.map(function (u) { return A.dados('u/' + u.id).then(function (d) { return d; }, function () { return null; }); })).then(function (ds) {
      var bruto = { teorias: v.teorias || [], casos: v.casos || [], tabela: {}, cartas: [], posicoes: [] };
      ds.forEach(function (d) {
        if (!d || !U.idOk(d.id)) return;
        try {
          var t = (bruto.teorias || []).filter(function (x) { return x && x.unidade === d.id; })[0], deu = false;
          (d.lentes || []).forEach(function (l) {
            var eh = !!(t && !deu && l.id === t.lente);
            if (eh) deu = true;
            bruto.cartas.push({ unidade: d.id, lente: l.id, teoria: eh ? t.id : null, diz: l.diz, quem: l.quem, objecao: l.objecao, certeza: l.certeza, ressalva: l.ressalva });
          });
          var md = d.midias || {}, titulo = function (id) { var m = (md.filmes || []).concat(md.livros || []).filter(function (x) { return x && x.id === id; })[0]; return m ? m.titulo : ''; };
          (d.debates || []).forEach(function (db) { bruto.posicoes.push({ unidade: d.id, debate: db.id, antes: db.antes, midia: titulo(db.filme || db.livro), posicoes: db.posicoes }); });
          var af = function (id) { return (d.afirmacoes || []).filter(function (a) { return a && a.id === id; })[0] || null; };
          (d.casos || []).forEach(function (c) {
            if (!c || !U.idOk(c.caso)) return;
            (bruto.tabela[c.caso] = bruto.tabela[c.caso] || {})[d.id] = { voz: af(c.voz), diz: af(c.diz), origem: c.origem, nao_ve: c.nao_ve };
          });
        } catch (e) { if (window.console) console.warn('brincar: lentes de ' + d.id, e); }
      });
      return limpaLentes(bruto);
    });
  }
  function lentesDados() {
    if (LENTES) return LENTES;
    var p;
    try { p = A.dados('lentes'); } catch (e) { p = Promise.reject(e); }
    LENTES = p.then(function (d) {
      if (!d || typeof d !== 'object') throw new Error('lentes vazio');
      return limpaLentes(d);
    }).catch(function () { return montaLentes(); }).catch(function (e) { LENTES = null; throw e; });
    return LENTES;
  }
  /** monta um brinquedo das lentes quando os dados chegam (e só se a tela ainda é a mesma) */
  function comLentes(palco, fn) {
    var tk = BR.tk = (BR.tk || 0) + 1;
    var espera = h('p', { class: 'fraco', text: 'Abrindo as lentes…' });
    palco.appendChild(espera);
    lentesDados().then(function (L) {
      if (BR.tk !== tk || !palco.isConnected) return;
      espera.remove();
      try { fn(L); } catch (e) {
        if (window.console) console.warn('brincar lentes:', e);
        palco.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', { text: 'Este brinquedo teve um problema.' })));
      }
    }, function (e) {
      if (BR.tk !== tk || !palco.isConnected) return;
      espera.remove();
      palco.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', { text: 'As unidades não carregaram' + (e && e.status ? ' (erro ' + e.status + ')' : '') + '. Confira a internet e tente de novo.' }),
        h('button', { type: 'button', class: 'bt', onclick: function () { LENTES = null; pinta(); } }, 'Tentar de novo')));
    });
  }
  /** unidades em que a pessoa já fez ao menos uma sessão */
  function abertas() {
    var o = {};
    try { var f = G() && typeof G().feitas === 'function' ? G().feitas() : {}; Object.keys(f || {}).forEach(function (u) { if (f[u] && ((f[u].sessoes || []).length || f[u].fim)) o[u] = true; }); } catch (e) { /* nada */ }
    return o;
  }
  function resumoU(id) { return BR.ix.uni[id] || null; }
  function rotuloU(id) { var u = resumoU(id); return u ? 'U' + u.n + ' · ' + (u.curto || u.titulo) : id; }
  function irUnidade(id) { A.ir('#/u/' + id); }
  var ORIGEM = { autor: 'O próprio autor escreveu sobre este caso.', herdeiro: 'Outro estudioso usou esta lente neste caso.', aprendiz: 'Ninguém achado escreveu isto com esta lente: é aplicação do Aprendiz.' };
  /** "volta 3 ainda não aberta": as teorias existem e alguma unidade delas está publicada */
  function voltaTresAberta(L) { return L.teorias.some(function (t) { var u = resumoU(t.unidade); return u && u.estado !== 'planejada'; }); }

  // ---------- esconder os nomes dentro do trecho ----------
  var FUNCAO = { para: 1, pela: 1, pelo: 1, como: 1, entre: 1, sobre: 1, segundo: 1, depois: 1, antes: 1, desde: 1, uma: 1, umas: 1, nos: 1, nas: 1, dos: 1, das: 1, com: 1, sem: 1, sua: 1, seu: 1 };
  function nomesDe(quem, contexto) {
    var ctx = U.norm(contexto || ''), out = [];
    ((quem || '').match(/[A-ZÀ-ÖØ-Þ][\p{L}\p{M}'-]{3,}/gu) || []).forEach(function (w) {
      var n = U.norm(w);
      if (FUNCAO[n] || ctx.indexOf(n) >= 0 || out.indexOf(n) >= 0) return;
      out.push(n);
    });
    return out;
  }
  function radicaisLentes() {
    var out = [];
    (BR.atlas.lentes || []).forEach(function (l) {
      if (!l || l.id === 'tradicao') return;
      String(l.nome || '').split(/[^\p{L}\p{M}]+/u).forEach(function (w) {
        var n = U.norm(w);
        if (n.length < 6 || n === 'historia' || n === 'ciencia') return;
        out.push(n.slice(0, 7));
      });
    });
    return out;
  }
  /** troca por "[…]" toda palavra que começa por uma das escondidas (nome do autor, da teoria, da lente) */
  function esconde(texto, palavras) {
    var ps = palavras.map(U.norm).filter(function (w, i, l) { return w.length >= 3 && l.indexOf(w) === i; });
    var achou = false;
    var t = String(texto || '').replace(/[\p{L}\p{M}]+/gu, function (w) {
      var n = U.norm(w);
      var bate = ps.some(function (p) { return p.length >= 4 ? n.indexOf(p) === 0 : n === p; });
      if (bate) achou = true;
      return bate ? '[…]' : w;
    });
    return { texto: t, achou: achou };
  }
  function temOpio(t) { return /(^|[^a-z])opio([^a-z]|$)/.test(U.norm(t || '')); }

  // =====================================================================================================================
  // Troque a lente
  // =====================================================================================================================
  var TL_RODADA = 7;
  function poolSete(L, ab) {
    var itens = [];
    L.teorias.forEach(function (t) {
      if (!ab[t.unidade]) return;
      L.casos.forEach(function (c) {
        var cel = L.tabela[c.id] && L.tabela[c.id][t.unidade];
        if (!cel || !cel.diz) return;
        itens.push({ tipo: 'celula', certa: t.id, unidade: t.unidade, caso: c, texto: cel.diz.texto, quem: cel.diz.de_quem, certeza: cel.diz.certeza, ressalva: cel.diz.ressalva, voz: cel.voz, nao_ve: cel.nao_ve, origem: cel.origem });
      });
      var k = L.cartas.filter(function (x) { return x.unidade === t.unidade && x.lente !== 'tradicao' && (x.teoria === t.id || (!x.teoria && x.lente === t.lente)); })[0];
      // a carta da lente da unidade: sem a unidade na tela (o título dela entregaria a teoria) e sem voz (não há caso)
      if (k) itens.push({ tipo: 'carta', certa: t.id, unidade: t.unidade, semUnidade: true, texto: k.diz, quem: k.quem, certeza: k.certeza, ressalva: k.ressalva, nao_ve: k.objecao });
    });
    return itens.filter(function (x) { return !temOpio(x.texto); });
  }
  function poolSeis(L) {
    var daVolta3 = {}, base = {};
    L.teorias.forEach(function (t) { daVolta3[t.unidade] = true; });
    (BR.atlas.lentes || []).forEach(function (l) { if (l && l.id !== 'tradicao') base[l.id] = true; });
    return L.cartas.filter(function (k) {
      var u = resumoU(k.unidade);
      return base[k.lente] && !daVolta3[k.unidade] && (!u || !u.volta || u.volta <= 2);
    }).map(function (k) {
      return { tipo: 'carta', certa: k.lente, unidade: k.unidade, texto: k.diz, quem: k.quem, certeza: k.certeza, ressalva: k.ressalva, nao_ve: k.objecao, voz: vozDaUnidade(L, k.unidade) };
    }).filter(function (x) { return !temOpio(x.texto); });
  }
  /** a voz de quem pratica numa unidade: a carta "tradicao" dela (nunca é trecho a adivinhar) */
  function vozDaUnidade(L, u) {
    var k = L.cartas.filter(function (x) { return x.unidade === u && x.lente === 'tradicao'; })[0];
    return k ? { texto: k.diz, de_quem: k.quem, certeza: k.certeza, ressalva: k.ressalva } : null;
  }
  /** uma rodada: embaralha e pega uma de cada resposta, em rodízio, para a rodada variar */
  function rodada(pool, rnd) {
    var grupos = {}, ordem = [];
    embaralha(pool, rnd).forEach(function (x) { if (!grupos[x.certa]) { grupos[x.certa] = []; ordem.push(x.certa); } grupos[x.certa].push(x); });
    var out = [];
    while (out.length < TL_RODADA && ordem.some(function (k) { return grupos[k].length; })) {
      ordem.forEach(function (k) { if (out.length < TL_RODADA && grupos[k].length) out.push(grupos[k].shift()); });
    }
    return out;
  }
  function placar() {
    var p = null;
    try { p = G() ? G().ui('troque') : null; } catch (e) { p = null; }
    return Array.isArray(p) && p.length === 2 ? p : [0, 0];
  }
  function somaPlacar(certo) {
    var p = placar();
    try { if (G()) G().ui('troque', [p[0] + 1, p[1] + (certo ? 1 : 0)]); } catch (e) { /* segue */ }
  }
  function jogoLente(palco, q) {
    comLentes(palco, function (L) { jogoLenteCom(palco, q, L); });
  }
  function jogoLenteCom(palco, q, L) {
    var ab = abertas();
    var temSete = voltaTresAberta(L);
    var teoAbertas = L.teorias.filter(function (t) { return ab[t.unidade]; });
    var podeSete = temSete && teoAbertas.length >= 3;
    var m = q.m === 'sete' || q.m === 'seis' ? q.m : (podeSete ? 'sete' : 'seis');
    var facil = q.f === '1';
    var s = sementeDe('lente', q);
    // cabeçalho: os dois modos e o modo fácil
    var modos = h('div', { class: 'tl-modos', role: 'group', 'aria-label': 'Modo do jogo' });
    [['sete', 'Sete teorias', 'volta 3'], ['seis', 'Seis lentes', 'voltas 1 e 2']].forEach(function (x) {
      modos.appendChild(h('button', { type: 'button', class: 'tl-modo', 'aria-pressed': m === x[0] ? 'true' : 'false', onclick: function () { vai({ j: 'lente', m: x[0], f: facil ? '1' : null }); } },
        h('span', { class: 'tl-modo-n', text: x[1] }), h('span', { class: 'fraco pequeno', text: x[2] })));
    });
    modos.appendChild(h('button', { type: 'button', class: 'chip tl-facil', 'aria-pressed': facil ? 'true' : 'false', onclick: function () { vai({ j: 'lente', m: m, f: facil ? null : '1', s: sementeOk(q.s) ? q.s : null }); } }, facil ? '✓ Modo fácil: três opções' : 'Modo fácil: três opções'));
    var pl = placar();
    palco.appendChild(h('div', { class: 'tl-cab' },
      h('h2', { class: 'br-h2', text: 'Troque a lente' }),
      h('p', { class: 'fraco', text: m === 'sete' ? 'Um trecho de uma das sete teorias da volta 3, sem o nome de quem fala. Qual teoria está explicando?' : 'Um trecho de uma das lentes das voltas 1 e 2, sem o nome de quem fala. Qual lente está explicando?' }),
      modos,
      pl[0] ? h('p', { class: 'pequeno fraco num tl-placar', text: 'Até aqui: ' + pl[0] + (pl[0] === 1 ? ' trecho visto, ' : ' trechos vistos, ') + pl[1] + ' reconhecidos. Não é nota.' }) : null));
    // as respostas possíveis
    var opcoes;
    if (m === 'sete') {
      if (!temSete) { semJogo('A volta 3 ainda não está aberta. Enquanto isso, as seis lentes das voltas 1 e 2 já dão jogo.', 'seis'); return; }
      if (!podeSete) {
        var terceira = L.teorias[Math.min(2, L.teorias.length - 1)];
        var ru = terceira && resumoU(terceira.unidade);
        semJogo('Este modo usa as unidades da volta 3 que você já abriu: ' + teoAbertas.length + ' de ' + L.teorias.length + ' até agora. Volte depois da ' + (ru ? 'U' + ru.n : 'terceira unidade') + '.', 'seis');
        return;
      }
      opcoes = L.teorias.map(function (t) { return { id: t.id, nome: t.nome, pergunta: t.pergunta, lente: t.lente }; });
    } else {
      opcoes = (BR.atlas.lentes || []).filter(function (l) { return l && l.id !== 'tradicao'; }).map(function (l) { return { id: l.id, nome: l.nome }; });
    }
    var pool = m === 'sete' ? poolSete(L, ab) : poolSeis(L);
    if (pool.length < 3) { semJogo('Ainda há poucos trechos para este modo.', m === 'sete' ? 'seis' : null); return; }
    var rnd = U.sorteio('lente:' + m + ':' + s);
    var chave = m + '|' + (facil ? 'f' : '') + '|' + s;
    var st = BR.estado.lente && BR.estado.lente.chave === chave ? BR.estado.lente : (BR.estado.lente = { chave: chave, itens: rodada(pool, rnd), i: 0, resp: [] });
    var porId = {};
    opcoes.forEach(function (o) { porId[o.id] = o; });
    var palavrasBase = radicaisLentes();
    if (m === 'sete') L.teorias.forEach(function (t) { palavrasBase = palavrasBase.concat(t.esconde, t.nome.split(/[^\p{L}\p{M}]+/u).filter(function (w) { return w.length >= 3; })); });

    var caixa = h('div', { class: 'tl', 'aria-live': 'polite' });
    palco.appendChild(caixa);
    function desenha() {
      U.limpa(caixa);
      outraBarra.hidden = st.i >= st.itens.length;
      if (st.i >= st.itens.length) { fim(); return; }
      var it = st.itens[st.i], resp = st.resp[st.i];
      var u = it.semUnidade ? null : resumoU(it.unidade);
      var contexto = (it.caso ? it.caso.nome + ' ' + it.caso.onde : '') + ' ' + (u ? u.titulo + ' ' + (u.curto || '') : '');
      var oculto = esconde(it.texto, palavrasBase.concat(nomesDe(it.quem, contexto)));
      caixa.appendChild(h('p', { class: 'fraco pequeno num', text: 'Trecho ' + (st.i + 1) + ' de ' + st.itens.length }));
      var cena = h('div', { class: 'tl-cena' + (it.voz && it.voz.texto ? '' : ' sem-voz') });
      // o caso (ou a unidade) e a voz de quem pratica, primeiro e do mesmo tamanho
      if (it.caso) cena.appendChild(h('div', { class: 'tl-caso' }, h('p', { class: 'k', text: 'O caso' }), h('h3', { class: 'tl-caso-t', text: it.caso.nome }), it.caso.onde ? h('p', { class: 'fraco pequeno', text: it.caso.onde }) : null));
      else if (u) cena.appendChild(h('div', { class: 'tl-caso', 'data-dominio': u.dominio }, h('p', { class: 'k', text: 'Na unidade' }), h('h3', { class: 'tl-caso-t' }, U.glifo(u.dominio), ' ', 'U' + u.n + ' · ' + (u.titulo || u.curto))));
      else if (it.semUnidade) cena.appendChild(h('div', { class: 'tl-caso' }, h('p', { class: 'k', text: 'Uma carta de lente' }), h('p', { class: 'fraco pequeno', text: 'O que uma das sete teorias diz, em geral, na unidade dela.' })));
      if (it.voz && it.voz.texto) {
        cena.appendChild(h('div', { class: 'tl-voz', 'data-dominio': 'fe' },
          h('p', { class: 'k' }, U.glifo('fe'), ' Quem pratica diz'),
          h('p', { class: 'tl-texto', text: it.voz.texto }),
          it.voz.de_quem ? h('p', { class: 'fraco pequeno', text: it.voz.de_quem }) : null));
      }
      cena.appendChild(h('div', { class: 'tl-trecho', 'data-dominio': 'lente' },
        h('p', { class: 'k' }, U.glifo('lente'), resp ? ' A lente: ' + (porId[it.certa] ? porId[it.certa].nome : it.certa) : ' Uma lente explica'),
        h('p', { class: 'tl-texto', text: resp ? it.texto : oculto.texto }),
        !resp && oculto.achou ? h('p', { class: 'fraco pequeno', text: 'Os nomes que entregariam a resposta viraram […].' }) : null));
      caixa.appendChild(cena);
      if (!resp) {
        var ops = opcoes;
        if (facil) {
          var r2 = U.sorteio('lente:' + chave + ':' + st.i);
          var outras = embaralha(opcoes.filter(function (o) { return o.id !== it.certa; }), r2).slice(0, 2).map(function (o) { return o.id; });
          ops = opcoes.filter(function (o) { return o.id === it.certa || outras.indexOf(o.id) >= 0; });
        }
        caixa.appendChild(h('p', { class: 'br-aposta-p', text: m === 'sete' ? 'Qual teoria está falando?' : 'Qual lente está falando?' }));
        var grupo = h('div', { class: 'tl-ops', role: 'group', 'aria-label': m === 'sete' ? 'As teorias' : 'As lentes' });
        ops.forEach(function (o) {
          grupo.appendChild(h('button', { type: 'button', class: 'tl-op', onclick: function () {
            st.resp[st.i] = o.id;
            somaPlacar(o.id === it.certa);
            desenha();
            var t = caixa.querySelector('.tl-res'); if (t) { t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { /* segue */ } }
          } }, h('span', { class: 'tl-op-n', text: o.nome }), o.pergunta ? h('span', { class: 'fraco pequeno', text: o.pergunta }) : null));
        });
        caixa.appendChild(grupo);
        return;
      }
      // a resposta: a certa, de quem é a leitura, o que a lente não vê, o grau e a unidade
      var certo = resp === it.certa, ct = porId[it.certa] || { nome: it.certa };
      var res = h('div', { class: 'tl-resp' });
      res.appendChild(h('p', { class: 'br-res tl-res ' + (certo ? 'certo' : 'errado'), text: certo ? 'Acertou: ' + ct.nome + '.' : 'Era ' + ct.nome + '. Você disse ' + (porId[resp] ? porId[resp].nome : resp) + '.' }));
      if (ct.pergunta) res.appendChild(h('p', { class: 'fraco', text: ct.nome + ' pergunta: ' + ct.pergunta }));
      if (it.quem) res.appendChild(h('p', null, h('strong', { text: 'De quem é a leitura: ' }), it.quem));
      if (it.origem && ORIGEM[it.origem]) res.appendChild(h('p', { class: 'pequeno' }, h('span', { class: 'selo' + (it.origem === 'aprendiz' ? ' leitura' : ''), text: it.origem === 'autor' ? 'o autor' : it.origem === 'herdeiro' ? 'um herdeiro' : 'leitura do Aprendiz' }), ' ', ORIGEM[it.origem]));
      if (it.nao_ve) res.appendChild(h('div', { class: 'tl-naove' }, h('p', { class: 'k', text: it.tipo === 'celula' ? 'O que esta lente não vê aqui' : 'A objeção que esta lente recebe' }), h('p', { text: it.nao_ve })));
      res.appendChild(selos(it.certeza, it.ressalva, null));   // a marca "leitura do Aprendiz" já vem na linha da origem
      res.appendChild(h('div', { class: 'br-acoes' },
        h('button', { type: 'button', class: 'bt pri', onclick: function () { st.i++; desenha(); var b = caixa.querySelector('.tl-op, .bt.pri'); if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* segue */ } } }, st.i + 1 >= st.itens.length ? 'Ver como foi a rodada' : 'Próximo trecho ›'),
        h('button', { type: 'button', class: 'br-link', onclick: function () { irUnidade(it.unidade); } }, 'Abrir na unidade (' + rotuloU(it.unidade) + ') ›')));
      caixa.appendChild(res);
    }
    function fim() {
      var n = st.itens.length, certos = st.itens.filter(function (it, i) { return st.resp[i] === it.certa; }).length;
      caixa.appendChild(h('h3', { class: 'br-h3 tl-res', text: certos + ' de ' + n + ' reconhecidos' }));
      var ol = h('ol', { class: 'tl-fim' });
      st.itens.forEach(function (it, i) {
        var ok = st.resp[i] === it.certa, nome = porId[it.certa] ? porId[it.certa].nome : it.certa;
        ol.appendChild(h('li', { class: ok ? 'certo' : 'errado' }, h('span', { class: 'br-marca', text: ok ? '✓ ' : '✗ ' }), h('strong', { text: nome }),
          it.caso ? h('span', { class: 'fraco', text: ' · ' + it.caso.nome }) : h('span', { class: 'fraco', text: ' · ' + rotuloU(it.unidade) }),
          !ok && porId[st.resp[i]] ? h('span', { class: 'fraco pequeno', text: ' (você disse ' + porId[st.resp[i]].nome + ')' }) : null));
      });
      caixa.appendChild(ol);
      // as que mais se confundem nesta rodada
      var pares = {};
      st.itens.forEach(function (it, i) {
        var r = st.resp[i];
        if (!r || r === it.certa) return;
        var k = [it.certa, r].sort().join('|');
        pares[k] = (pares[k] || 0) + 1;
      });
      var top = Object.keys(pares).sort(function (a, b) { return pares[b] - pares[a] || (a < b ? -1 : 1); })[0];
      if (top) {
        var ab2 = top.split('|').map(function (id) { return porId[id] || { nome: id }; });
        var linha = h('div', { class: 'tl-confunde' }, h('p', null, 'As que você mais confundiu nesta rodada: ', h('strong', { text: ab2[0].nome }), ' e ', h('strong', { text: ab2[1].nome }), '.'));
        if (m === 'sete') {
          var nomeL = function (id) { var l = (BR.atlas.lentes || []).filter(function (x) { return x.id === id; })[0]; return l ? l.nome : id; };
          if (ab2[0].lente && ab2[0].lente === ab2[1].lente) linha.appendChild(h('p', { class: 'fraco', text: 'As duas leem com a mesma lente de base, ' + nomeL(ab2[0].lente) + '. Uma lente de base não é uma resposta só.' }));
          else if (ab2[0].lente && ab2[1].lente) linha.appendChild(h('p', { class: 'fraco', text: ab2[0].nome + ' lê com ' + nomeL(ab2[0].lente) + '; ' + ab2[1].nome + ', com ' + nomeL(ab2[1].lente) + '.' }));
          if (ab2[0].pergunta && ab2[1].pergunta) linha.appendChild(h('p', { class: 'fraco', text: ab2[0].nome + ' pergunta: ' + ab2[0].pergunta + ' ' + ab2[1].nome + ' pergunta: ' + ab2[1].pergunta }));
        }
        caixa.appendChild(linha);
      } else if (certos === n) caixa.appendChild(h('p', { class: 'fraco', text: 'Nenhuma confusão nesta rodada.' }));
      caixa.appendChild(h('p', { class: 'pequeno' }, 'O placar fica no Caderno, em ', h('a', { href: '#/caderno?s=lentes', 'data-ir': 'caderno?s=lentes' }, 'As lentes'), '. Não é nota nem ranking.'));
      caixa.appendChild(h('div', { class: 'br-acoes' }, h('button', { type: 'button', class: 'bt pri', onclick: function () { vai({ j: 'lente', m: m, f: facil ? '1' : null, s: novaSemente() }); } }, 'Outra rodada')));
    }
    function semJogo(texto, outro) {
      palco.appendChild(h('div', { class: 'tl-vazio' }, h('p', { text: texto }),
        outro ? h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'lente', m: outro, f: facil ? '1' : null }); } }, outro === 'seis' ? 'Jogar com as seis lentes' : 'Jogar com as sete teorias') : null));
    }
    // "Outra rodada" da barra de baixo some no fim da rodada, onde o mesmo botão já aparece em destaque
    var outraBarra = h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'lente', m: m, f: facil ? '1' : null, s: novaSemente() }); } }, 'Outra rodada');
    desenha();
    palco.appendChild(barraJogo('lente', { m: m, f: facil ? '1' : null }, s, [outraBarra]));
  }

  // =====================================================================================================================
  // Advogado do outro lado
  // =====================================================================================================================
  var ADV_MIN = 20;
  var ADV_MARCAS = ['citei um fato', 'respondi à objeção mais forte', 'alguém desse lado se reconheceria'];
  function escolhaDe(k) { try { var g = G(); return g && typeof g.escolha === 'function' ? g.escolha(k) : null; } catch (e) { return null; } }
  function gravaEscolha(k, v) { try { var g = G(); return g && typeof g.escolha === 'function' ? g.escolha(k, v) : false; } catch (e) { return false; } }
  function jogoAdvogado(palco, q) {
    comLentes(palco, function (L) { jogoAdvogadoCom(palco, q, L); });
  }
  function jogoAdvogadoCom(palco, q, L) {
    var lentes = q.v === 'lentes' || (q.p && q.p.split('.').length === 3) || (q.p && L.casos.some(function (c) { return c.id === q.p; }));
    var s = sementeDe('advogado', q);
    var modos = h('div', { class: 'tl-modos', role: 'group', 'aria-label': 'O que defender' });
    [[false, 'Debates', 'das unidades'], [true, 'Com as lentes', 'duas teorias, um caso']].forEach(function (x) {
      modos.appendChild(h('button', { type: 'button', class: 'tl-modo', 'aria-pressed': lentes === x[0] ? 'true' : 'false', onclick: function () { vai({ j: 'advogado', v: x[0] ? 'lentes' : null }); } },
        h('span', { class: 'tl-modo-n', text: x[1] }), h('span', { class: 'fraco pequeno', text: x[2] })));
    });
    palco.appendChild(h('div', { class: 'tl-cab' },
      h('h2', { class: 'br-h2', text: 'Advogado do outro lado' }),
      h('p', { class: 'fraco', text: 'Escolha o seu lado. Depois escreva a melhor defesa do lado de que você discorda. Só então aparece o que a unidade diz por ele.' }),
      modos));
    if (lentes) advLentes(palco, q, L, s); else advDebate(palco, q, L, s);
  }
  /** a defesa: campo, ajudas, e (com 20 letras ou mais guardadas) o argumento da unidade ao lado e as três caixas */
  function advDefesa(box, k, alvo, revela) {
    var g = G();
    var ta = h('textarea', { class: 'br-ta adv-ta', rows: '5', maxlength: '4000', id: 'adv-ta', 'aria-describedby': 'adv-ajuda' });
    ta.value = guardaResp(k) || '';
    var info = h('span', { class: 'fraco pequeno', 'aria-live': 'polite' });
    var saida = h('div', { class: 'adv-saida' });
    function mostra() {
      U.limpa(saida);
      var t = (guardaResp(k) || '').trim();
      if (t.length < ADV_MIN) return;
      var grade = h('div', { class: 'adv-lado-a-lado' },
        h('div', { class: 'adv-col adv-sua' }, h('p', { class: 'k', text: 'A sua defesa' }), h('p', { class: 'adv-txt', text: t })),
        h('div', { class: 'adv-col adv-unidade' }, revela()));
      saida.appendChild(grade);
      var esc = escolhaDe(k) || { marcas: [false, false, false] };
      var fs = h('fieldset', { class: 'adv-marcas' }, h('legend', { class: 'k', text: 'Olhe a sua defesa de novo' }));
      ADV_MARCAS.forEach(function (rot, i) {
        var id = 'adv-m' + i;
        var cb = h('input', { type: 'checkbox', id: id });
        cb.checked = !!(esc.marcas && esc.marcas[i]);
        cb.addEventListener('change', function () {
          var at = escolhaDe(k) || { marcas: [false, false, false] };
          var mm = (at.marcas || [false, false, false]).slice(); mm[i] = cb.checked;
          gravaEscolha(k, { marcas: mm });
        });
        fs.appendChild(h('div', { class: 'adv-marca' }, cb, h('label', { for: id, text: rot })));
      });
      fs.appendChild(h('p', { class: 'fraco pequeno', text: 'Só você vê estas caixas. Não há nota.' }));
      saida.appendChild(fs);
      saida.appendChild(h('p', { class: 'pequeno' }, 'Fica no Caderno, em ', h('a', { href: '#/caderno?s=lentes', 'data-ir': 'caderno?s=lentes' }, 'As lentes › Do outro lado'), '.'));
    }
    box.appendChild(h('h3', { class: 'br-h3', text: 'Agora defenda o outro lado: ' + alvo + '.' }));
    box.appendChild(h('p', { text: 'Três frases. A melhor defesa que você conseguir.' }));
    box.appendChild(h('ul', { class: 'adv-ajuda fraco pequeno', id: 'adv-ajuda' }, h('li', { text: 'Comece por um fato.' }), h('li', { text: 'Diga o que o seu lado não explica.' })));
    box.appendChild(h('label', { for: 'adv-ta', class: 'so-leitor', text: 'A sua defesa de ' + alvo }));
    box.appendChild(ta);
    box.appendChild(h('div', { class: 'br-acoes' },
      h('button', { type: 'button', class: 'bt pri', onclick: function () {
        var t = ta.value.trim();
        if (t.length < ADV_MIN) { info.textContent = 'Escreva pelo menos ' + ADV_MIN + ' letras antes. Faltam ' + (ADV_MIN - t.length) + '.'; ta.focus(); return; }
        if (guardaResp(k, ta.value) === false) { info.textContent = 'Não deu para guardar.'; return; }
        info.textContent = 'Guardado neste aparelho.';
        mostra();
        var p1 = saida.querySelector('.adv-unidade .k'); if (p1) { p1.setAttribute('tabindex', '-1'); try { p1.focus({ preventScroll: false }); } catch (e) { /* segue */ } }
      } }, 'Guardar e ver o outro lado na unidade'), info));
    box.appendChild(saida);
    if (g) mostra();
  }
  function advDebate(palco, q, L, s) {
    var lista = L.posicoes.filter(function (x) { var u = resumoU(x.unidade); return !u || EX || !u.exemplo; });
    if (!lista.length) { palco.appendChild(h('p', { class: 'fraco', text: 'Ainda não há debates nas unidades.' })); return; }
    var pp = (q.p || '').split('.');
    var d = lista.filter(function (x) { return x.unidade === pp[0] && x.debate === pp[1]; })[0];
    if (!d) { var rnd = U.sorteio('advogado:' + s); d = lista[Math.floor(rnd() * lista.length)]; }
    var u = resumoU(d.unidade);
    var k = 'brincar.advogado.' + d.unidade + '.' + d.debate;
    // escolher outro debate
    var sel = h('select', { class: 'adv-sel', id: 'adv-sel', 'aria-label': 'Escolher um debate' });
    var grupos = {};
    lista.forEach(function (x) {
      var g = grupos[x.unidade];
      if (!g) { g = grupos[x.unidade] = h('optgroup', { label: rotuloU(x.unidade) }); sel.appendChild(g); }
      var o = h('option', { value: x.unidade + '.' + x.debate }, x.antes.length > 90 ? x.antes.slice(0, 88) + '…' : x.antes);
      if (x === d) o.selected = true;
      g.appendChild(o);
    });
    sel.addEventListener('change', function () { vai({ j: 'advogado', p: sel.value }); });
    palco.appendChild(h('div', { class: 'adv-escolhe' }, h('label', { for: 'adv-sel', class: 'pequeno', text: 'Debate' }), sel,
      h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'advogado', s: novaSemente() }); } }, 'Sortear outro')));
    var cena = h('article', { class: 'adv', 'data-dominio': u ? u.dominio : null });
    cena.appendChild(h('p', { class: 'dom' }, u ? U.glifo(u.dominio) : null, u ? ' ' + rotuloU(d.unidade) : '', d.midia ? h('span', { class: 'fraco', text: ' · a partir de ' + d.midia }) : null));
    cena.appendChild(h('p', { class: 'br-perg adv-perg', text: d.antes }));
    var esc = escolhaDe(k), lado = esc && /^p[12]$/.test(esc.lado || '') ? +esc.lado.slice(1) : 0;
    var lados = h('div', { class: 'adv-lados' });
    d.posicoes.forEach(function (p, i) {
      lados.appendChild(h('div', { class: 'adv-pos' + (lado === i + 1 ? ' meu' : lado ? ' outro' : '') },
        h('p', { class: 'k', text: lado === i + 1 ? 'O seu lado' : lado ? 'O outro lado' : 'Posição ' + (i + 1) }),
        h('p', { class: 'adv-pos-t', text: p.titulo })));
    });
    cena.appendChild(lados);
    var corpo = h('div', { class: 'adv-corpo' });
    cena.appendChild(corpo);
    palco.appendChild(cena);
    if (!lado) {
      corpo.appendChild(h('h3', { class: 'br-h3', text: 'De que lado você está?' }));
      corpo.appendChild(h('div', { class: 'tl-ops adv-ops', role: 'group', 'aria-label': 'O seu lado' }, d.posicoes.map(function (p, i) {
        return h('button', { type: 'button', class: 'tl-op', onclick: function () { gravaEscolha(k, { lado: 'p' + (i + 1) }); pinta(); } }, h('span', { class: 'tl-op-n', text: p.titulo }));
      })));
    } else {
      var outro = d.posicoes[2 - lado];
      var armado = false;
      var troca = h('button', { type: 'button', class: 'link-bt', onclick: function () {
        // a defesa escrita era do outro lado: trocar apaga (com um segundo toque)
        if ((guardaResp(k) || '').trim() && !armado) { armado = true; troca.textContent = 'Toque de novo: a defesa escrita será apagada'; setTimeout(function () { armado = false; troca.textContent = 'Trocar de lado'; }, 4000); return; }
        guardaResp(k, '');
        gravaEscolha(k, { lado: lado === 1 ? 'p2' : 'p1', marcas: [false, false, false] });
        pinta();
      } }, 'Trocar de lado');
      corpo.appendChild(h('p', { class: 'pequeno' }, 'Você está com "' + d.posicoes[lado - 1].titulo + '". ', troca));
      advDefesa(corpo, k, '"' + outro.titulo + '"', function () {
        return h('div', null, h('p', { class: 'k', text: 'O que a unidade diz por este lado' }), h('h4', { class: 'adv-pos-t', text: outro.titulo }), h('p', { class: 'adv-txt', text: outro.argumento }),
          h('button', { type: 'button', class: 'br-link', onclick: function () { irUnidade(d.unidade); } }, 'Abrir a unidade (' + rotuloU(d.unidade) + ') ›'));
      });
    }
    palco.appendChild(barraJogo('advogado', { p: d.unidade + '.' + d.debate }, null, []));
  }
  function advLentes(palco, q, L, s) {
    var ab = abertas();
    if (!voltaTresAberta(L)) { palco.appendChild(h('div', { class: 'tl-vazio' }, h('p', { text: 'A volta 3 ainda não está aberta. Os debates das unidades já dão jogo.' }), h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'advogado' }); } }, 'Ir aos debates'))); return; }
    var teo = L.teorias.filter(function (t) { return ab[t.unidade]; });
    var casos = L.casos.filter(function (c) { return teo.filter(function (t) { return L.tabela[c.id] && L.tabela[c.id][t.unidade]; }).length >= 2; });
    if (teo.length < 2 || !casos.length) {
      palco.appendChild(h('div', { class: 'tl-vazio' }, h('p', { text: 'Com as lentes, o brinquedo usa as unidades da volta 3 que você já abriu (' + teo.length + ' até agora). Volte depois de abrir duas.' }),
        h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'advogado' }); } }, 'Ir aos debates')));
      return;
    }
    var pp = (q.p || '').split('.'), rnd = U.sorteio('advogado-l:' + s);
    var caso = casos.filter(function (c) { return c.id === pp[0]; })[0] || casos[Math.floor(rnd() * casos.length)];
    var comCel = teo.filter(function (t) { return L.tabela[caso.id] && L.tabela[caso.id][t.unidade]; });
    var ta1 = comCel.filter(function (t) { return t.id === pp[1]; })[0], tb1 = comCel.filter(function (t) { return t.id === pp[2] && t !== ta1; })[0];
    if (!ta1 || !tb1) { var dois = embaralha(comCel, rnd).slice(0, 2); ta1 = dois[0]; tb1 = dois[1]; }
    var par = [ta1, tb1];
    var cel = function (t) { return L.tabela[caso.id][t.unidade]; };
    // a escolha já feita? (a chave é a da teoria defendida; o lado guardado é a preferida)
    var pref = null;
    par.forEach(function (t, i) { var e = escolhaDe('brincar.advogado.' + caso.id + '.' + par[1 - i].id); if (e && e.lado === t.id) pref = t; });
    var vozCel = (caso.voz_de && L.tabela[caso.id][caso.voz_de]) || cel(ta1);
    var cena = h('article', { class: 'adv' });
    cena.appendChild(h('p', { class: 'k', text: 'O caso' }));
    cena.appendChild(h('h3', { class: 'tl-caso-t', text: caso.nome }));
    if (caso.onde) cena.appendChild(h('p', { class: 'fraco pequeno', text: caso.onde }));
    if (vozCel && vozCel.voz) cena.appendChild(h('div', { class: 'tl-voz', 'data-dominio': 'fe' }, h('p', { class: 'k' }, U.glifo('fe'), ' Quem pratica diz'), h('p', { class: 'tl-texto', text: vozCel.voz.texto }), vozCel.voz.de_quem ? h('p', { class: 'fraco pequeno', text: vozCel.voz.de_quem }) : null,
      h('p', { class: 'fraco pequeno', text: 'A voz de quem pratica fica aqui, acima. Ela não é um dos lados.' })));
    var lados = h('div', { class: 'adv-lados' });
    par.forEach(function (t) {
      var c = cel(t);
      lados.appendChild(h('div', { class: 'adv-pos' + (pref ? (pref === t ? ' meu' : ' outro') : ''), 'data-dominio': 'lente' },
        h('p', { class: 'k' }, U.glifo('lente'), ' ' + (pref ? (pref === t ? 'Te convence mais' : 'O outro lado') : t.nome)),
        h('p', { class: 'adv-pos-t', text: t.nome + (t.pergunta ? ': ' + t.pergunta : '') }),
        h('p', { class: 'tl-texto', text: c.diz.texto }),
        c.diz.de_quem ? h('p', { class: 'fraco pequeno', text: c.diz.de_quem }) : null,
        selos(c.diz.certeza, c.diz.ressalva, c.origem === 'aprendiz' ? 'leitura' : null)));
    });
    cena.appendChild(lados);
    var corpo = h('div', { class: 'adv-corpo' });
    cena.appendChild(corpo);
    palco.appendChild(cena);
    if (!pref) {
      corpo.appendChild(h('h3', { class: 'br-h3', text: 'Qual das duas te convence mais?' }));
      corpo.appendChild(h('div', { class: 'tl-ops adv-ops', role: 'group', 'aria-label': 'A que te convence mais' }, par.map(function (t, i) {
        return h('button', { type: 'button', class: 'tl-op', onclick: function () { gravaEscolha('brincar.advogado.' + caso.id + '.' + par[1 - i].id, { lado: t.id }); pinta(); } }, h('span', { class: 'tl-op-n', text: t.nome }), t.pergunta ? h('span', { class: 'fraco pequeno', text: t.pergunta }) : null);
      })));
    } else {
      var defende = par[0] === pref ? par[1] : par[0];
      var k = 'brincar.advogado.' + caso.id + '.' + defende.id;
      corpo.appendChild(h('p', { class: 'pequeno' }, 'Te convence mais: ' + pref.nome + '. ',
        h('button', { type: 'button', class: 'link-bt', onclick: function () { gravaEscolha(k, null); pinta(); } }, 'Mudar a escolha')));
      var objecao = cel(pref).nao_ve || (L.cartas.filter(function (x) { return x.unidade === pref.unidade && x.lente !== 'tradicao' && (x.teoria === pref.id || (!x.teoria && x.lente === pref.lente)); })[0] || {}).objecao;
      if (objecao) corpo.appendChild(h('div', { class: 'tl-naove' }, h('p', { class: 'k', text: 'Ponto de partida: o que ' + pref.nome + ' não vê aqui' }), h('p', { text: objecao })));
      advDefesa(corpo, k, defende.nome, function () {
        var carta = L.cartas.filter(function (x) { return x.unidade === defende.unidade && x.lente !== 'tradicao' && (x.teoria === defende.id || (!x.teoria && x.lente === defende.lente)); })[0];
        return h('div', null, h('p', { class: 'k', text: 'O que a unidade de ' + defende.nome + ' diz' }),
          carta ? h('p', { class: 'adv-txt', text: carta.diz }) : h('p', { class: 'adv-txt', text: cel(defende).diz.texto }),
          carta && carta.quem ? h('p', { class: 'fraco pequeno', text: carta.quem }) : null,
          h('button', { type: 'button', class: 'br-link', onclick: function () { irUnidade(defende.unidade); } }, 'Abrir a unidade (' + rotuloU(defende.unidade) + ') ›'));
      });
    }
    palco.appendChild(barraJogo('advogado', { v: 'lentes', p: caso.id + '.' + ta1.id + '.' + tb1.id }, null, [
      h('button', { type: 'button', class: 'bt', onclick: function () { vai({ j: 'advogado', v: 'lentes', s: novaSemente() }); } }, 'Sortear outro par')
    ]));
  }
})();
