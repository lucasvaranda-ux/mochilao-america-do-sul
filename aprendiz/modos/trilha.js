// Aprendiz: a Trilha (#/trilha). A direção sugerida, sem trancar nada: as voltas à vista e abertas (um
// segmentado entre elas, que abre na volta da próxima sessão), as unidades da volta escolhida e "Hoje"
// (próxima sessão entre todas as voltas abertas, cartões do dia, lição de casa da unidade que vem, fio do
// dia, cronômetro 5 / 15 / 10). A volta 2 mostra os oito jeitos de viajar; a volta 3, as sete lentes e os
// quatro casos (recolhidos) e o laço da última unidade de volta à primeira (trilha.json > fecho). A volta 4
// (as cosmovisões e as grandes histórias) é um caminho entre os verbetes, com as 14 unidades no ar: a U35 é a
// porta e a U48 fecha com as convergências. Uma volta aberta que ainda tenha unidades por vir ("previstas" em
// trilha.json) as mostra sem link, no caminho e no fim da volta; hoje nenhuma tem.
// No computador, três colunas (o caminho com o ano de cada âncora, a volta, Hoje); com uma unidade aberta
// ao lado, fica só a lista (o caminho). Passar ou focar numa unidade acende o trecho dela na régua do tempo
// (evento "aprendiz:acende", { unidade }).
// A trilha é um caminho sugerido, não obrigatório: "Hoje" também oferece "ou entre por onde quiser" (a busca e três
// pontos do atlas com verbete), e um ponto lido fora de ordem conta no progresso da unidade que o usa.
// Na primeira vez (aparelho vazio), uma abertura vem antes de tudo: o que é o Aprendiz, três portas (seguir a trilha,
// procurar um nome, passear no atlas) e o que quer dizer cada palavra (A.app.palavras), até "Não mostrar mais".
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  var NADA = { feitas: function () { return {}; }, cartoes: function () { return {}; }, ultimo: function () { return null; }, casaTudo: function () { return {}; }, sessoes: function () { return []; }, ui: function () { return undefined; }, pontos: function () { return {}; } };
  function G() { return A.guarda || NADA; }
  function app() { return A.app || {}; }
  function txt(t) { return t == null ? '' : String(t); }
  function cada(l, fn) { (l || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('trilha: item', e); } }); }

  var VIVO = { el: null, ouvintes: [], volta: null };

  /** os pontos com verbete que a unidade usa, e quantos a pessoa já leu (por fora da trilha também) */
  function pontosDa(u) {
    var ids = (u.nos || []).filter(function (id) { var n = app().no ? app().no(id) : null; return n && n.verbete; });
    var ps = {};
    try { ps = G().pontos ? G().pontos() : {}; } catch (e) { ps = {}; }
    return { total: ids.length, lidos: ids.filter(function (id) { return ps[id] && ps[id].lido_em; }).length };
  }
  function progresso(u) {
    var f = G().feitas()[u.id];
    var feitas = f && Array.isArray(f.sessoes) ? f.sessoes.filter(function (s) { return (u.sessoes || []).some(function (x) { return x.id === s; }); }).length : 0;
    var total = (u.sessoes || []).length;
    var pt = pontosDa(u);
    // a barra conta sessões e pontos lidos juntos: ler o verbete de um ponto da unidade adianta a unidade
    var parte = total + pt.total ? (feitas + pt.lidos) / (total + pt.total) : 0;
    return { feitas: feitas, total: total, fim: total > 0 && feitas >= total, pontos: pt, parte: parte };
  }
  function pronta(u) { return !!u.versao && u.estado !== 'planejada'; }
  function proxima(lista) {
    for (var i = 0; i < lista.length; i++) {
      var u = lista[i];
      if (!pronta(u) || !(u.sessoes || []).length) continue;
      var f = G().feitas()[u.id], feitas = f && f.sessoes ? f.sessoes : [];
      var s = u.sessoes.filter(function (x) { return feitas.indexOf(x.id) < 0; })[0];
      if (s) return { u: u, s: s, i: u.sessoes.indexOf(s) };
    }
    return null;
  }
  function estadoRotulo(u) {
    if (u.exemplo) return 'exemplo';
    if (!pronta(u)) return 'em preparo';
    if (u.estado === 'rascunho') return 'rascunho';
    return '';
  }

  // passar o ponteiro ou o foco numa unidade acende o trecho dela na régua (sem mudar o foco nem o #)
  function acende(el, u) {
    var liga = function () { A.emite('aprendiz:acende', { unidade: u.id }); };
    var desliga = function () { A.emite('aprendiz:acende', { unidade: null }); };
    el.addEventListener('pointerenter', liga); el.addEventListener('focus', liga);
    el.addEventListener('pointerleave', desliga); el.addEventListener('blur', desliga);
    return el;
  }
  function anoAncora(u) { var a = u.ancora || {}; return txt(a.quando_txt || (a.ano != null ? U.ano(a.ano) : '')); }

  function cartaoUnidade(u, atlas, atual) {
    var p = progresso(u), dom = app().dominio ? app().dominio(u.dominio) : null;
    var rot = estadoRotulo(u);
    var anc = u.ancora || {};
    var barra = h('span', { class: 'tr-barra', 'aria-hidden': 'true' }, h('span', { class: 'tr-barra-f' }));
    barra.firstChild.style.setProperty('width', Math.round(100 * p.parte) + '%');
    var a = h('a', {
      class: 'tr-cartao' + (pronta(u) ? '' : ' preparo') + (atual ? ' atual' : '') + (p.fim ? ' feita' : ''),
      href: '#/u/' + u.id, 'data-ir': '#/u/' + u.id, 'data-era': u.era || null, 'data-dominio': u.dominio,
      'aria-current': atual ? 'true' : null
    },
      h('span', { class: 'tr-n num', 'aria-hidden': 'true' }, u.exemplo ? 'ex' : String(u.n)),
      h('span', { class: 'tr-dom' }, U.glifo(u.dominio), h('span', null, dom ? dom.nome : '')),
      h('span', { class: 'tr-tit' }, txt(u.titulo)),
      h('span', { class: 'tr-perg' }, txt(u.pergunta)),
      h('span', { class: 'tr-onde pequeno' }, [anc.lugar, anc.quando_txt].filter(Boolean).join(' · ')),
      h('span', { class: 'tr-pe' },
        rot ? h('span', { class: 'selo baixa' }, rot) : null,
        u.curta ? h('span', { class: 'selo' }, 'curta') : null,
        u.revisao_externa && u.revisao_externa.pendente ? h('span', { class: 'selo pendente' }, 'leitura externa pendente') : null,
        p.total ? h('span', { class: 'pequeno fraco num' }, p.feitas + '/' + p.total + ' sessões') : null,
        p.pontos.lidos ? h('span', { class: 'pequeno fraco num' }, p.pontos.lidos + '/' + p.pontos.total + (p.pontos.total === 1 ? ' ponto lido' : ' pontos lidos')) : null,
        u.minutos ? h('span', { class: 'pequeno fraco num' }, u.minutos + ' min') : null),
      p.total || p.pontos.total ? barra : null);
    return acende(a, u);
  }

  function itemLista(u, atual) {
    var p = progresso(u);
    var marca = p.fim ? '✓' : (p.feitas || p.pontos.lidos ? '◐' : (pronta(u) ? '○' : '·'));
    var ano = anoAncora(u);
    var a = h('a', { href: '#/u/' + u.id, 'data-ir': '#/u/' + u.id, class: 'tr-li' + (atual ? ' atual' : '') + (pronta(u) ? '' : ' preparo'), 'aria-current': atual ? 'true' : null, title: txt(u.titulo) + (ano ? ' · ' + ano : '') + (pronta(u) ? '' : ' (em preparo)') },
      h('span', { class: 'tr-li-m', 'aria-hidden': 'true' }, marca),
      h('span', { class: 'tr-li-n num' }, u.exemplo ? 'ex' : String(u.n)),
      U.glifo(u.dominio),
      h('span', { class: 'tr-li-t' }, h('span', { class: 'tr-li-tt' }, txt(u.curto || u.titulo)), ano ? h('span', { class: 'tr-li-a pequeno fraco' }, ano) : null),
      p.total ? h('span', { class: 'tr-li-p num pequeno fraco' }, p.feitas + '/' + p.total) : h('span', { class: 'tr-li-p' }),
      pronta(u) ? null : h('span', { class: 'so-leitor' }, ', em preparo'));
    return h('li', { 'data-dominio': u.dominio }, acende(a, u));
  }

  function voltasFechadas(atlas) { return ((atlas.trilha && atlas.trilha.voltas) || []).some(function (v) { return !v.aberta; }); }
  /** a última volta aberta que ainda tem unidades previstas (hoje nenhuma: a volta 4 chegou inteira) */
  function comPrevistas(atlas) { return ((atlas.trilha && atlas.trilha.voltas) || []).filter(function (v) { return v.aberta && (v.previstas || []).length; }).pop() || null; }
  /** as unidades previstas de uma volta aberta: só o título provisório, sem link (ainda não existem) */
  function previstasDaVolta(v, curto) {
    var ps = (v && v.aberta && v.previstas) || [];
    if (!ps.length) return null;
    var ol = h('ul', { class: 'tr-prev-l' });
    cada(ps, function (p) { ol.appendChild(h('li', null, txt(p))); });
    var rot = ps.length === 1 ? '1 unidade prevista' : ps.length + ' unidades previstas';
    if (curto) return h('details', { class: 'tr-prev-d' }, h('summary', { class: 'pequeno' }, 'Depois, ' + rot), ol);
    return h('div', { class: 'tr-prev' },
      h('p', { class: 'k' }, 'Depois, nesta volta'),
      h('p', { class: 'pequeno fraco' }, rot + ', na ordem em que devem chegar. Os títulos ainda podem mudar. Enquanto isso, cada ponto do atlas já abre pela busca ou pela Estante.'),
      ol);
  }

  // ---------- a primeira vez: o que é o Aprendiz, por onde começar e o que quer dizer cada palavra ----------
  // Aparece só com o aparelho vazio (nenhuma sessão feita, nenhum ponto aberto) e até a pessoa tocar em "Não mostrar mais".
  function temAlgo(o) { return !!o && typeof o === 'object' && Object.keys(o).length > 0; }
  function primeiraVez() {
    try {
      if (G().ui('abertura') === false) return false;
      var f = G().feitas() || {};
      var fez = Object.keys(f).some(function (k) { return f[k] && Array.isArray(f[k].sessoes) && f[k].sessoes.length > 0; });
      return !fez && !temAlgo(G().pontos ? G().pontos() : {});
    } catch (e) { return false; }
  }
  function icone(nome) {
    var p = {
      trilha: [U.s('path', { d: 'M5 19c3-1 4-4 7-4s4-3 7-4', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' }), U.s('circle', { cx: 5, cy: 19, r: 2, fill: 'currentColor' }), U.s('path', { d: 'm15 8 4 3-4 3', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })],
      busca: [U.s('circle', { cx: 11, cy: 11, r: 6.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }), U.s('path', { d: 'm16 16 4.5 4.5', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' })],
      atlas: [U.s('circle', { cx: 12, cy: 12, r: 8, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }), U.s('path', { d: 'M4 12h16M12 4c2.5 2.4 3.5 5 3.5 8s-1 5.6-3.5 8c-2.5-2.4-3.5-5-3.5-8s1-5.6 3.5-8z', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6 })]
    }[nome] || [];
    return U.s('svg', { class: 'tr-ola-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, p);
  }
  function porta(tag, attrs, ic, titulo, sub) {
    attrs.class = 'tr-ola-porta';
    return h(tag, attrs, icone(ic), h('span', { class: 'tr-ola-pt' }, h('strong', null, titulo), h('span', { class: 'pequeno' }, sub)));
  }
  function abertura(atlas, lista) {
    var us = app().unidades ? app().unidades() : lista;
    var px = proxima(lista);
    var pri = px ? px.u : us[0];
    var alvo = px ? '#/u/' + px.u.id + '/' + px.s.id : (pri ? '#/u/' + pri.id : '#/trilha');
    var nPontos = (atlas.nos || []).length;
    var box = h('section', { class: 'tr-ola', 'aria-label': 'Por onde começar' });
    box.appendChild(h('p', { class: 'k' }, 'Primeira vez no Aprendiz'));
    box.appendChild(h('p', { class: 'tr-ola-frase' }, 'Filosofia, fé, arte e história no mesmo mapa. Você estuda em partes de 15 a 30 minutos, no seu ritmo.'));
    var portas = h('div', { class: 'tr-ola-portas' });
    portas.appendChild(porta('a', { href: alvo, 'data-ir': alvo }, 'trilha', 'Seguir a trilha',
      us.length + ' unidades em ordem' + (pri ? '. Começa por ' + txt(pri.titulo) + '.' : '.')));
    portas.appendChild(porta('button', { type: 'button', onclick: function () { try { if (app().abreBusca) app().abreBusca(); } catch (e) { /* nada */ } } }, 'busca', 'Procurar um nome',
      'Um deus, um povo, uma história.'));
    portas.appendChild(porta('a', { href: '#/atlas', 'data-ir': 'atlas' }, 'atlas', 'Passear no atlas',
      'O mapa e a linha do tempo, com ' + U.int(nPontos) + ' pontos.'));
    box.appendChild(portas);
    var pe = h('div', { class: 'tr-ola-pe' });
    if (app().listaPalavras) {
      var det = h('details', { class: 'tr-ola-palavras' }, h('summary', null, 'O que quer dizer cada palavra'), app().listaPalavras());
      pe.appendChild(det);
    }
    pe.appendChild(h('button', { type: 'button', class: 'link-bt tr-ola-fecha', onclick: function () {
      try { G().ui('abertura', false); } catch (e) { /* nada */ }
      try {
        var foco = box.parentNode && box.parentNode.querySelector('#tr-volta-t');
        box.remove();
        U.anuncia('A abertura não aparece mais. As palavras continuam em Mais, Como funciona.');
        if (foco) foco.focus({ preventScroll: true });
      } catch (e) { /* nada */ }
    } }, 'Não mostrar mais'));
    box.appendChild(pe);
    return box;
  }

  /** "Sessão 1 de 7: A porta · 15 min" (o tipo só aparece quando diz algo além do título) */
  function linhaSessao(px, tipos) {
    var norm = function (t) { return txt(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
    var tipo = txt(tipos[px.s.tipo] || px.s.tipo);
    var partes = ['Sessão ' + (px.i + 1) + ' de ' + px.u.sessoes.length + ': ' + txt(px.s.titulo)];
    if (tipo && norm(tipo) !== norm(px.s.titulo)) partes.push(tipo);
    if (px.s.minutos) partes.push(px.s.minutos + ' min');
    return partes.join(' · ');
  }

  function colHoje(atlas, lista) {
    var col = h('aside', { class: 'tr-hoje', 'aria-labelledby': 'tr-hoje-t' }, h('h2', { id: 'tr-hoje-t' }, 'Hoje'));
    // os cartões de hoje (o cronômetro só faz sentido com eles: os 5 primeiros minutos são de cartões)
    var R = A.revisao, filaHoje = [];
    try { if (R) filaHoje = R.fila(G().cartoes(), U.hoje(), { teto: G().ui('teto') || R.TETO }).fila || []; } catch (e) { filaHoje = []; }
    // próxima sessão
    var px = proxima(lista);
    if (px) {
      var dom = app().dominio ? app().dominio(px.u.dominio) : null;
      var tipos = atlas.tipos_sessao || {};
      var ir = '#/u/' + px.u.id + '/' + px.s.id;
      var cron = A.cronometro && !A.cronometro.ativo() && filaHoje.length > 0;
      col.appendChild(h('div', { class: 'cartao tr-prox', 'data-dominio': px.u.dominio, 'data-era': px.u.era || null },
        h('p', { class: 'k' }, 'Próxima sessão'),
        h('p', { class: 'tr-dom' }, U.glifo(px.u.dominio), h('span', null, (dom ? dom.nome + ' · ' : '') + (px.u.exemplo ? 'Exemplo' : 'Unidade ' + px.u.n + (px.u.volta ? ' · volta ' + px.u.volta : '')))),
        h('h3', null, h('a', { class: 'tr-prox-a', href: ir, 'data-ir': ir }, txt(px.u.titulo))),
        px.u.pergunta ? h('p', { class: 'tr-prox-perg' }, txt(px.u.pergunta)) : null,
        h('p', null, linhaSessao(px, tipos)),
        h('div', { class: 'tr-acoes' },
          h('a', { class: 'bt pri', href: ir, 'data-ir': ir }, 'Começar'),
          cron ? h('button', { type: 'button', class: 'bt', onclick: function () { A.cronometro.inicia(); A.ir('#/revisar'); } }, 'Com cronômetro') : null),
        cron ? h('p', { class: 'pequeno fraco' }, 'Com cronômetro: 5 min de cartões, 15 de unidade, 10 para fixar.') : null));
    } else {
      var algumaPronta = lista.some(pronta);
      col.appendChild(h('div', { class: 'cartao tr-prox' },
        h('p', { class: 'k' }, 'Próxima sessão'),
        h('p', null, algumaPronta ? (voltasFechadas(atlas) ? 'Você fez todas as sessões das unidades prontas. A próxima volta está sendo escrita; enquanto isso, os cartões e o atlas seguem abertos.' : comPrevistas(atlas) ? 'Você fez todas as sessões que já estão no ar. As próximas unidades da volta ' + comPrevistas(atlas).n + ' estão sendo escritas; enquanto isso, os verbetes, os cartões, o atlas e os brinquedos seguem abertos.' : 'Você fez todas as sessões da trilha. Os cartões, o atlas e os brinquedos seguem abertos.') : 'As unidades estão sendo escritas e conferidas. Enquanto isso, o atlas já está aberto para brincar.'),
        h('div', { class: 'tr-acoes' }, h('a', { class: 'bt', href: '#/atlas', 'data-ir': 'atlas' }, 'Abrir o atlas'), h('a', { class: 'bt', href: '#/brincar', 'data-ir': 'brincar' }, 'Brincar'))));
    }
    // ou entre por onde quiser: a busca e três pontos com verbete
    var livre = entrePorOndeQuiser(atlas);
    if (livre) col.appendChild(livre);
    // continuar
    var ult = G().ultimo();
    if (ult && ult.rota && /^#\/(u|p|atlas|brincar|casa|caderno)/.test(ult.rota) && ult.rota.indexOf('#/u/u00') < 0) {
      var r = A.lerRota(ult.rota), rot = 'onde você parou';
      if (r.modo === 'u') { var uu = lista.filter(function (x) { return x.id === r.partes[0]; })[0]; if (uu) rot = uu.titulo; }
      else if (r.modo === 'p') { var np = app().no ? app().no(r.partes[0]) : null; if (np) rot = np.titulo; }
      else rot = { atlas: 'o atlas', brincar: 'os brinquedos', casa: 'a lição de casa', caderno: 'o caderno' }[r.modo] || rot;
      col.appendChild(h('p', { class: 'tr-linha' }, h('a', { href: ult.rota, 'data-ir': ult.rota }, 'Continuar: ' + rot + ' →')));
    }
    // cartões
    if (R) {
      col.appendChild(h('p', { class: 'tr-linha' }, filaHoje.length
        ? h('a', { href: '#/revisar', 'data-ir': 'revisar' }, filaHoje.length + (filaHoje.length === 1 ? ' cartão para rever →' : ' cartões para rever →'))
        : h('span', { class: 'fraco' }, Object.keys(G().cartoes()).length ? 'Nenhum cartão para hoje.' : 'Os cartões entram quando você termina uma unidade ou marca um ponto como lido.')));
    }
    // lição de casa
    var casa = h('div', { class: 'tr-casa' });
    col.appendChild(casa);
    var daVez = px ? px.u.id : null;
    A.dados('midias').then(function (m) {
      var est = G().casaTudo();
      var ps = G().pontos ? G().pontos() : {};
      var lidoV = function (x) { return (x.pedido_por_verbete || []).some(function (id) { return ps[id] && ps[id].lido_em; }); };
      var itens = [].concat((m.filmes || []).map(function (x) { return { id: x.id, titulo: x.titulo, _k: 'filme', por: x.pedido_por || [], v: lidoV(x) }; }), (m.livros || []).map(function (x) { return { id: x.id, titulo: x.titulo, _k: 'livro', por: x.pedido_por || [], v: lidoV(x) }; }))
        .filter(function (x) { return (app().exemplo || !/^[fl]-u00-/.test(x.id)) && est[x.id] !== 'visto' && (x.por.length || x.v); });
      // primeiro o que está aberto, depois o que a unidade da próxima sessão pede, depois o resto na ordem da trilha
      var ordemU = {};
      lista.forEach(function (u, i) { ordemU[u.id] = i; });
      var peso = function (x) { return (est[x.id] ? 0 : 1000) + (daVez && x.por.indexOf(daVez) >= 0 ? 0 : 500) + Math.min.apply(null, x.por.map(function (id) { return id in ordemU ? ordemU[id] : 99; }).concat([99])); };
      var mostrar = itens.map(function (x, i) { return { x: x, p: peso(x) * 1000 + i }; }).sort(function (a, b) { return a.p - b.p; }).map(function (o) { return o.x; }).slice(0, 3);
      if (!mostrar.length) return;
      casa.appendChild(h('p', { class: 'k' }, 'Lição de casa'));
      var ul = h('ul', { class: 'tr-casa-l' });
      cada(mostrar, function (x) {
        var e = est[x.id];
        ul.appendChild(h('li', null, h('a', { href: '#/casa?item=' + x.id, 'data-ir': 'casa?item=' + x.id }, txt(x.titulo)),
          h('span', { class: 'pequeno fraco' }, ' · ' + (x._k === 'filme' ? 'filme' : 'livro') + (e ? ' · ' + (e === 'vendo' ? (x._k === 'livro' ? 'lendo' : 'vendo') : (x._k === 'livro' ? 'para ler' : 'para ver')) : ''))));
      });
      casa.appendChild(ul);
      casa.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/casa', 'data-ir': 'casa' }, 'A estante inteira →')));
    }, function () { /* sem a estante, segue */ });
    // fio do dia
    var fio = h('div', { class: 'tr-fio' });
    col.appendChild(fio);
    A.dados('conexoes').then(function (cx) {
      var l = (cx.conexoes || []).filter(function (c) { return app().exemplo || !/u00/.test(c.grupo || ''); });
      if (!l.length) return;
      var c = l[Math.floor(U.sorteio('fio-' + U.hoje())() * l.length)];
      var t = atlas.tipos_conexao && atlas.tipos_conexao[c.tipo];
      var no = function (id) { var n = app().no ? app().no(id) : null; return n ? n.titulo : id; };
      fio.appendChild(h('p', { class: 'k' }, 'Fio do dia'));
      fio.appendChild(h('p', { class: 'tr-fio-t' }, h('strong', null, txt(c.titulo))));
      fio.appendChild(h('p', { class: 'pequeno' }, no(c.de) + (c.dirigida ? ' → ' : ' ↔ ') + no(c.para) + (t ? ' · ' + t.nome : '') + (c.base === 'leitura' ? ' · leitura do Aprendiz' : '')));
      fio.appendChild(h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: c.de }, 'trilha'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } }, 'Puxar este fio →'));
    }, function () { /* sem conexões, segue */ });
    // minutos dos últimos 7 dias
    var ss = G().sessoes();
    if (ss.length) {
      var R2 = A.revisao, dias = [], hoje = U.hoje(), max = 1;
      for (var i = 6; i >= 0; i--) {
        var d = R2 ? R2.somaDias(hoje, -i) : hoje;
        var m = (ss.filter(function (x) { return x[0] === d; })[0] || [d, 0])[1];
        dias.push([d, m]); if (m > max) max = m;
      }
      var tot = dias.reduce(function (a, x) { return a + x[1]; }, 0);
      var bars = h('div', { class: 'tr-semana', role: 'img', 'aria-label': tot + ' minutos de estudo nos últimos 7 dias' });
      dias.forEach(function (x) { var b = h('span', { class: 'tr-sem-b' + (x[1] ? '' : ' zero') }); b.style.setProperty('height', Math.max(3, Math.round(36 * x[1] / max)) + 'px'); bars.appendChild(b); });
      col.appendChild(h('div', { class: 'tr-sem' }, h('p', { class: 'k' }, 'Últimos 7 dias'), bars, h('p', { class: 'pequeno fraco num' }, tot + ' min estudados')));
    }
    return col;
  }

  /** "ou entre por onde quiser": a busca e três pontos do atlas com verbete (de moldes diferentes, os completos e os
      ainda não lidos primeiro, sorteados pelo dia). Sem nenhum verbete, só a busca. */
  function pontosSugeridos(atlas, n) {
    var ps = {};
    try { ps = G().pontos ? G().pontos() : {}; } catch (e) { ps = {}; }
    var nos = (atlas.nos || []).filter(function (x) { return x && x.verbete && !(ps[x.id] && ps[x.id].lido_em); });
    if (!nos.length) nos = (atlas.nos || []).filter(function (x) { return x && x.verbete; });
    var rnd = U.sorteio('entre-' + U.hoje());
    var l = nos.map(function (x) { return { x: x, k: (x.verbete === 'completo' ? 0 : 1) + rnd() }; }).sort(function (a, b) { return a.k - b.k; }).map(function (o) { return o.x; });
    var out = [], moldes = {};
    l.forEach(function (x) { if (out.length < n && !moldes[x.molde]) { out.push(x); moldes[x.molde] = 1; } });
    l.forEach(function (x) { if (out.length < n && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function entrePorOndeQuiser(atlas) {
    var box = h('div', { class: 'tr-livre' },
      h('p', { class: 'k' }, 'Ou entre por onde quiser'),
      h('button', { type: 'button', class: 'tr-livre-busca', onclick: function () { if (app().abreBusca) app().abreBusca(); } },
        U.s('svg', { class: 'tr-livre-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('circle', { cx: 11, cy: 11, r: 6.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }), U.s('path', { d: 'm16 16 4.5 4.5', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round' })),
        h('span', null, 'Um nome, um lugar ou um ano: Hécate, Atena, Gilgamesh')));
    var sug = pontosSugeridos(atlas, 3);
    if (sug.length) {
      var ul = h('ul', { class: 'tr-livre-l' });
      cada(sug, function (n) {
        var tp = app().tipoPonto ? app().tipoPonto(n) : { rotulo: '', tempo: '' };
        ul.appendChild(h('li', { 'data-dominio': n.dominio }, h('a', { class: 'tr-livre-p', href: '#/p/' + n.id, 'data-ir': '#/p/' + n.id },
          U.glifo(n.dominio),
          h('span', { class: 'tr-livre-t' }, h('strong', null, txt(n.titulo)), h('span', { class: 'pequeno fraco' }, [tp.rotulo, tp.tempo].filter(Boolean).join(' · '))))));
      });
      box.appendChild(ul);
      box.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/atlas?v=estante', 'data-ir': 'atlas?v=estante' }, 'A estante inteira →')));
    }
    return box;
  }

  // a volta que aparece no meio: a escolhida nesta visita; senão a da unidade aberta ou em foco; senão a da próxima sessão
  function voltaInicial(abertas, lista, aberta, foco) {
    var ids = abertas.map(function (v) { return v.id; });
    if (VIVO.volta && ids.indexOf(VIVO.volta) >= 0) return VIVO.volta;
    var achaU = function (uid) { var v = abertas.filter(function (x) { return (x.unidades || []).indexOf(uid) >= 0; })[0]; return v ? v.id : null; };
    var px = proxima(lista);
    return (aberta && achaU(aberta)) || (foco.unidade && achaU(foco.unidade)) || (px && achaU(px.u.id)) || ids[0] || null;
  }

  function jeitosDaVolta(v, lista) {
    if (!(v.jeitos || []).length) return null;
    var porId = {};
    lista.forEach(function (u) { porId[u.id] = u; });
    var ul = h('ul', { class: 'tr-jeitos' });
    cada(v.jeitos, function (j) {
      var us = h('span', { class: 'tr-jeito-us' });
      cada(j.unidades, function (id) {
        var u = porId[id];
        if (!u) return;
        us.appendChild(acende(h('a', { class: 'chip tr-jeito-u num', href: '#/u/' + id, 'data-ir': '#/u/' + id, 'data-dominio': u.dominio, title: txt(u.titulo), 'aria-label': 'Unidade ' + u.n + ': ' + txt(u.titulo) }, String(u.n)), u));
      });
      ul.appendChild(h('li', { class: 'tr-jeito' }, h('strong', null, txt(j.nome)), h('span', { class: 'pequeno' }, txt(j.texto)), us));
    });
    // fechado por padrão: o resumo já nomeia os jeitos; aberto, diz o que é cada um e onde aparece
    var nomes = v.jeitos.map(function (j) { return txt(j.nome); });
    var det = h('details', { class: 'tr-jeitos-d' },
      h('summary', null,
        h('span', { class: 'tr-jeitos-t' }, 'Os ' + (v.jeitos.length === 8 ? 'oito' : v.jeitos.length) + ' jeitos de viajar'),
        h('span', { class: 'tr-jeitos-n pequeno' }, nomes.join(' · ')),
        h('span', { class: 'tr-jeitos-ab pequeno fraco', 'aria-hidden': 'true' }, 'onde aparecem')),
      ul);
    try { if (G().ui('trilha_jeitos') === 1) det.open = true; } catch (e) { /* nada */ }
    det.addEventListener('toggle', function () { try { G().ui('trilha_jeitos', det.open ? 1 : 0); } catch (e) { /* nada */ } });
    return det;
  }

  // volta 3: as sete teorias (cada uma com a pergunta curta e a unidade) e os quatro casos que passam por todas
  var NUM = ['zero', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'];
  function porExtenso(n, fem) { var t = NUM[n] || String(n); return fem ? t : t === 'uma' ? 'um' : t === 'duas' ? 'dois' : t; }
  function lentesDaVolta(v, lista) {
    var ts = (v.teorias || []).filter(function (t) { return t && t.id && t.nome; });
    if (!ts.length) return null;
    var porId = {};
    lista.forEach(function (u) { porId[u.id] = u; });
    var cs = (v.casos || []).filter(function (c) { return c && c.id && c.nome; });
    var ul = h('ul', { class: 'tr-jeitos tr-teorias' });
    cada(ts, function (t) {
      var u = porId[t.unidade];
      var us = h('span', { class: 'tr-jeito-us' });
      if (u) us.appendChild(acende(h('a', { class: 'chip tr-jeito-u num', href: '#/u/' + u.id, 'data-ir': '#/u/' + u.id, 'data-dominio': u.dominio, title: txt(u.titulo), 'aria-label': 'Unidade ' + u.n + ': ' + txt(u.titulo) }, String(u.n)), u));
      ul.appendChild(h('li', { class: 'tr-jeito' }, h('strong', null, txt(t.nome)), h('span', { class: 'pequeno' }, txt(t.pergunta)), u ? h('span', { class: 'pequeno fraco num' }, anoAncora(u)) : null, us));
    });
    var casos = null;
    if (cs.length) {
      casos = h('div', { class: 'tr-casos' }, h('p', { class: 'k' }, 'Os ' + porExtenso(cs.length) + ' casos que passam por todas'));
      var cl = h('ul', { class: 'tr-casos-l' });
      cada(cs, function (c) { cl.appendChild(h('li', null, h('strong', null, txt(c.nome)), c.onde ? h('span', { class: 'pequeno fraco' }, ' · ' + txt(c.onde)) : null)); });
      casos.appendChild(cl);
      casos.appendChild(h('p', { class: 'pequeno fraco' }, 'Em cada caso, a voz de quem pratica vem primeiro, com o mesmo tamanho. Na última unidade da volta, a U34, os casos e as lentes aparecem lado a lado numa tabela.'));
    }
    var det = h('details', { class: 'tr-jeitos-d tr-lentes-d' },
      h('summary', null,
        h('span', { class: 'tr-jeitos-t' }, 'As ' + porExtenso(ts.length, true) + ' lentes e os ' + porExtenso(cs.length) + ' casos'),
        h('span', { class: 'tr-jeitos-n pequeno' }, ts.map(function (t) { return txt(t.nome); }).join(' · ') + (cs.length ? ' · ' + cs.map(function (c) { return txt(c.nome); }).join(', ') : '')),
        h('span', { class: 'tr-jeitos-ab pequeno fraco', 'aria-hidden': 'true' }, 'ver as perguntas')),
      ul, casos);
    try { if (G().ui('trilha_lentes') === 1) det.open = true; } catch (e) { /* nada */ }
    det.addEventListener('toggle', function () { try { G().ui('trilha_lentes', det.open ? 1 : 0); } catch (e) { /* nada */ } });
    return det;
  }
  /** o laço da última unidade da volta de volta à primeira (trilha.json > fecho), no fim da grade e na lista */
  function laco(v, lista, curto) {
    var f = v && v.fecho;
    if (!f || !f.volta_a) return null;
    var alvo = lista.filter(function (u) { return u.id === f.volta_a; })[0], de = lista.filter(function (u) { return u.id === f.unidade; })[0];
    if (!alvo) return null;
    var a = h('a', { href: '#/u/' + alvo.id, 'data-ir': '#/u/' + alvo.id, class: curto ? 'tr-laco-l' : 'tr-laco-a' },
      h('span', { class: 'tr-laco-s', 'aria-hidden': 'true' }, '↺'),
      h('span', null, (curto ? 'De volta à ' : 'Voltar à ') + 'U' + alvo.n + ', ' + txt(alvo.curto || alvo.titulo)));
    acende(a, alvo);
    if (curto) return h('li', { class: 'tr-laco-li', 'data-dominio': alvo.dominio }, a);
    return h('div', { class: 'tr-laco', 'data-dominio': alvo.dominio },
      h('p', { class: 'k' }, de ? 'Depois da U' + de.n : 'O fim da trilha'),
      f.texto ? h('p', { class: 'tr-laco-t' }, txt(f.texto)) : null,
      a);
  }

  function colVolta(v, voltas, abertas, lista, atlas, aberta) {
    var vol = h('section', { class: 'tr-volta', 'aria-labelledby': 'tr-volta-t', 'data-volta': v.id });
    if (abertas.length > 1) {
      var seg = U.botoes(abertas.map(function (x) { return { id: x.id, rotulo: 'Volta ' + x.n + ' · ' + txt(x.titulo) }; }), v.id, function (id) {
        VIVO.volta = id;
        try { desenha(VIVO.el, { atlas: VIVO.ctx.atlas }); var t = VIVO.el.querySelector('#tr-volta-t'); if (t) t.focus({ preventScroll: true }); } catch (e) { /* nada */ }
      }, 'Voltas abertas');
      seg.classList.add('tr-vseg');
      // com quatro voltas: cada botão em duas linhas ("Volta 4" e o título), numa grade de 4 colunas no computador e
      // de 2 no celular. O texto do botão continua "Volta 4 · título" (o ponto fica escondido na grade)
      seg.setAttribute('data-n', String(abertas.length));
      Array.prototype.forEach.call(seg.children, function (bt, i) {
        var x = abertas[i]; if (!x) return;
        U.limpa(bt);
        bt.appendChild(h('span', { class: 'tr-vseg-n' }, 'Volta ' + x.n));
        bt.appendChild(h('span', { class: 'tr-vseg-p', 'aria-hidden': 'true' }, ' · '));
        bt.appendChild(h('span', { class: 'tr-vseg-t' }, txt(x.titulo)));
      });
      vol.appendChild(seg);
    }
    var nU = (v.unidades || []).length, nP = (v.previstas || []).length;
    vol.appendChild(h('p', { class: 'k' }, 'Volta ' + v.n + ' de ' + voltas.length + (nU ? ' · ' + nU + (nU === 1 ? ' unidade' : ' unidades') : '') + (v.aberta && nP ? ' no ar, ' + nP + ' previstas' : '')));
    vol.appendChild(h('h1', { id: 'tr-volta-t', tabindex: '-1' }, txt(v.titulo)));
    if (v.pergunta) vol.appendChild(h('p', { class: 'tr-volta-perg' }, txt(v.pergunta)));
    var jeitos = jeitosDaVolta(v, lista);
    if (jeitos) vol.appendChild(jeitos);
    var lentes = lentesDaVolta(v, lista);
    if (lentes) vol.appendChild(lentes);
    if (v.nota) vol.appendChild(h('p', { class: 'tr-volta-nota pequeno' }, txt(v.nota)));
    var grade = h('div', { class: 'tr-cartoes' });
    cada(lista.filter(function (u) { return (v.unidades || []).indexOf(u.id) >= 0 || (u.exemplo && v === abertas[0]); }), function (u) { grade.appendChild(cartaoUnidade(u, atlas, u.id === aberta)); });
    vol.appendChild(grade);
    var lc = laco(v, lista, false);
    if (lc) vol.appendChild(lc);
    var pv4 = previstasDaVolta(v, false);
    if (pv4) vol.appendChild(pv4);
    // a outra volta aberta, num atalho no fim (no celular a lista da esquerda não aparece)
    var outras = abertas.filter(function (x) { return x !== v; });
    cada(outras, function (o) {
      vol.appendChild(h('p', { class: 'tr-outra' }, h('button', { type: 'button', class: 'link-bt', onclick: function () { VIVO.volta = o.id; desenha(VIVO.el, { atlas: VIVO.ctx.atlas }); try { VIVO.el.querySelector('#tr-volta-t').focus({ preventScroll: false }); } catch (e) { /* nada */ } } }, 'Ver a volta ' + o.n + ': ' + txt(o.titulo) + ' →')));
    });
    var prox = voltas.filter(function (x) { return !x.aberta; });
    if (prox.length) {
      var pv = h('div', { class: 'tr-depois' }, h('h2', null, 'Depois'));
      cada(prox, function (x) {
        pv.appendChild(h('div', { class: 'tr-depois-v' }, h('p', { class: 'k' }, 'Volta ' + x.n + ' · fechada por enquanto'), h('h3', null, txt(x.titulo)), x.pergunta ? h('p', { class: 'pequeno' }, txt(x.pergunta)) : null,
          (x.previstas || []).length ? h('p', { class: 'pequeno fraco' }, x.previstas.slice(0, 6).join(' · ') + (x.previstas.length > 6 ? ' e mais ' + (x.previstas.length - 6) : '')) : null));
      });
      vol.appendChild(pv);
    }
    return vol;
  }

  function desenha(el, ctx) {
    var atlas = ctx.atlas || {};
    U.limpa(el);
    var lista = app().unidades ? app().unidades() : (atlas.unidades || []).filter(function (u) { return !u.exemplo; });
    var foco = A.foco || {};
    var rota = app().rota ? app().rota() : null;
    var aberta = rota && rota.modo === 'u' ? rota.partes[0] : null;
    var voltas = (atlas.trilha && atlas.trilha.voltas) || [];
    var abertas = voltas.filter(function (v) { return v.aberta; });
    if (!abertas.length) abertas = [voltas[0] || { id: 'v1', n: 1, titulo: 'O mapa', unidades: [] }];
    var vid = voltaInicial(abertas, lista, aberta, foco);
    var vSel = abertas.filter(function (v) { return v.id === vid; })[0] || abertas[0];

    // coluna 1: o caminho (todas as voltas; as abertas com a lista e o ano de cada âncora)
    var cam = h('nav', { class: 'tr-caminho', 'aria-label': 'O caminho' }, h('h2', null, 'O caminho'));
    cada(voltas, function (v) {
      var bloco = h('div', { class: 'tr-v' + (v.aberta ? ' aberta' : ' fechada') + (v === vSel ? ' sel' : '') });
      bloco.appendChild(h('p', { class: 'tr-v-t' }, h('span', { class: 'tr-v-n num' }, 'Volta ' + v.n), ' ', h('strong', null, txt(v.titulo))));
      if (v.pergunta) bloco.appendChild(h('p', { class: 'pequeno fraco' }, txt(v.pergunta)));
      if (v.aberta) {
        var ol = h('ol', { class: 'tr-lista' });
        cada(lista.filter(function (u) { return (v.unidades || []).indexOf(u.id) >= 0 || (u.exemplo && v === abertas[0]); }), function (u) { ol.appendChild(itemLista(u, u.id === aberta || (!aberta && u.id === foco.unidade))); });
        var lcl = laco(v, lista, true);
        if (lcl) ol.appendChild(lcl);
        bloco.appendChild(ol);
        var pvl = previstasDaVolta(v, true);
        if (pvl) bloco.appendChild(pvl);
      } else if ((v.previstas || []).length) {
        var ul = h('ul', { class: 'tr-previstas' });
        cada(v.previstas, function (p) { ul.appendChild(h('li', null, txt(p))); });
        bloco.appendChild(h('details', null, h('summary', { class: 'pequeno' }, (v.previstas.length) + ' unidades previstas'), ul));
      }
      cam.appendChild(bloco);
    });
    cam.appendChild(h('p', { class: 'pequeno fraco tr-nota' }, '✓ feita · ◐ começada · ○ pronta · · em preparo. Ao lado, o ano da âncora. Nada fica trancado: a trilha só sugere o próximo passo.'));

    if (primeiraVez()) { try { el.appendChild(abertura(atlas, lista)); } catch (e) { if (window.console) console.warn('trilha: abertura', e); } }
    el.appendChild(h('div', { class: 'tr-grade' }, cam, colVolta(vSel, voltas, abertas, lista, atlas, aberta), colHoje(atlas, lista)));
  }

  function ouve(nome, fn) { window.addEventListener(nome, fn); VIVO.ouvintes.push([nome, fn]); }
  function solta() { VIVO.ouvintes.forEach(function (o) { window.removeEventListener(o[0], o[1]); }); VIVO.ouvintes = []; }

  APRENDIZ.modo('trilha', {
    montar: function (el, ctx) {
      VIVO.el = el; VIVO.ctx = ctx;
      desenha(el, ctx);
      solta();
      var refaz = function () { try { if (VIVO.el && !VIVO.el.hidden) desenha(VIVO.el, { atlas: VIVO.ctx.atlas }); } catch (e) { /* nada */ } };
      var espera = null;
      ouve('aprendiz:guarda', function (ev) { var o = ev.detail && ev.detail.o_que; if (/feitas|cartoes|casa|importa|apaga|sessoes|pontos/.test(o || '')) { clearTimeout(espera); espera = setTimeout(refaz, 80); } });
      ouve('aprendiz:modo', function () { clearTimeout(espera); espera = setTimeout(refaz, 60); });
      ouve('aprendiz:cronometro', function () { clearTimeout(espera); espera = setTimeout(refaz, 60); });
    },
    atualizar: function (el, ctx) {
      if (!VIVO.ouvintes.length) { A.modos.trilha.montar(el, ctx); return; }
      VIVO.el = el; VIVO.ctx = ctx;
      desenha(el, ctx);
    },
    desmontar: function () { solta(); }
  });
})();
