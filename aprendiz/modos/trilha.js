// Aprendiz: a Trilha (#/trilha). A direção sugerida, sem trancar nada: as três voltas à vista
// (só a 1 aberta), as unidades da volta 1 e "Hoje" (próxima sessão, cartões do dia, lição de casa
// aberta, fio do dia, cronômetro 5 / 15 / 10). No computador, três colunas; com uma unidade aberta
// ao lado, fica só a lista (o caminho).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  var NADA = { feitas: function () { return {}; }, cartoes: function () { return {}; }, ultimo: function () { return null; }, casaTudo: function () { return {}; }, sessoes: function () { return []; }, ui: function () { return undefined; } };
  function G() { return A.guarda || NADA; }
  function app() { return A.app || {}; }
  function txt(t) { return t == null ? '' : String(t); }
  function cada(l, fn) { (l || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('trilha: item', e); } }); }

  var VIVO = { el: null, ouvintes: [] };

  function progresso(u) {
    var f = G().feitas()[u.id];
    var feitas = f && Array.isArray(f.sessoes) ? f.sessoes.filter(function (s) { return (u.sessoes || []).some(function (x) { return x.id === s; }); }).length : 0;
    var total = (u.sessoes || []).length;
    return { feitas: feitas, total: total, fim: total > 0 && feitas >= total };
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

  function cartaoUnidade(u, atlas, atual) {
    var p = progresso(u), dom = app().dominio ? app().dominio(u.dominio) : null;
    var rot = estadoRotulo(u);
    var anc = u.ancora || {};
    var barra = h('span', { class: 'tr-barra', 'aria-hidden': 'true' }, h('span', { class: 'tr-barra-f' }));
    barra.firstChild.style.setProperty('width', p.total ? Math.round(100 * p.feitas / p.total) + '%' : '0%');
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
        u.minutos ? h('span', { class: 'pequeno fraco num' }, u.minutos + ' min') : null),
      p.total ? barra : null);
    return a;
  }

  function itemLista(u, atual) {
    var p = progresso(u);
    var marca = p.fim ? '✓' : (p.feitas ? '◐' : (pronta(u) ? '○' : '·'));
    return h('li', { 'data-dominio': u.dominio },
      h('a', { href: '#/u/' + u.id, 'data-ir': '#/u/' + u.id, class: 'tr-li' + (atual ? ' atual' : '') + (pronta(u) ? '' : ' preparo'), 'aria-current': atual ? 'true' : null, title: txt(u.titulo) + (pronta(u) ? '' : ' (em preparo)') },
        h('span', { class: 'tr-li-m', 'aria-hidden': 'true' }, marca),
        h('span', { class: 'tr-li-n num' }, u.exemplo ? 'ex' : String(u.n)),
        U.glifo(u.dominio),
        h('span', { class: 'tr-li-t' }, txt(u.curto || u.titulo)),
        p.total ? h('span', { class: 'tr-li-p num pequeno fraco' }, p.feitas + '/' + p.total) : h('span', { class: 'tr-li-p' }),
        pronta(u) ? null : h('span', { class: 'so-leitor' }, ', em preparo')));
  }

  function colHoje(atlas, lista) {
    var col = h('aside', { class: 'tr-hoje', 'aria-labelledby': 'tr-hoje-t' }, h('h2', { id: 'tr-hoje-t' }, 'Hoje'));
    // próxima sessão
    var px = proxima(lista);
    if (px) {
      var dom = app().dominio ? app().dominio(px.u.dominio) : null;
      var tipos = atlas.tipos_sessao || {};
      col.appendChild(h('div', { class: 'cartao tr-prox', 'data-dominio': px.u.dominio, 'data-era': px.u.era || null },
        h('p', { class: 'k' }, 'Próxima sessão'),
        h('p', { class: 'tr-dom' }, U.glifo(px.u.dominio), h('span', null, (dom ? dom.nome + ' · ' : '') + (px.u.exemplo ? 'Exemplo' : 'Unidade ' + px.u.n))),
        h('h3', null, txt(px.u.titulo)),
        h('p', null, 'Sessão ' + (px.i + 1) + ' de ' + px.u.sessoes.length + ': ' + txt(px.s.titulo) + ' · ' + (tipos[px.s.tipo] || px.s.tipo) + (px.s.minutos ? ' · ' + px.s.minutos + ' min' : '')),
        h('div', { class: 'tr-acoes' },
          h('a', { class: 'bt pri', href: '#/u/' + px.u.id + '/' + px.s.id, 'data-ir': '#/u/' + px.u.id + '/' + px.s.id }, 'Começar'),
          A.cronometro && !A.cronometro.ativo() ? h('button', { type: 'button', class: 'bt', onclick: function () { A.cronometro.inicia(); A.ir('#/revisar'); } }, 'Com cronômetro') : null),
        A.cronometro && !A.cronometro.ativo() ? h('p', { class: 'pequeno fraco' }, 'Com cronômetro: 5 min de cartões, 15 de unidade, 10 para fixar.') : null));
    } else {
      var algumaPronta = lista.some(pronta);
      col.appendChild(h('div', { class: 'cartao tr-prox' },
        h('p', { class: 'k' }, 'Próxima sessão'),
        h('p', null, algumaPronta ? 'Você fez todas as sessões das unidades prontas. As próximas estão sendo escritas.' : 'As unidades da volta 1 estão sendo escritas e conferidas. Enquanto isso, o atlas já está aberto para brincar.'),
        h('div', { class: 'tr-acoes' }, h('a', { class: 'bt', href: '#/atlas', 'data-ir': 'atlas' }, 'Abrir o atlas'), h('a', { class: 'bt', href: '#/brincar', 'data-ir': 'brincar' }, 'Brincar'))));
    }
    // continuar
    var ult = G().ultimo();
    if (ult && ult.rota && /^#\/(u|atlas|brincar|casa|caderno)/.test(ult.rota) && ult.rota.indexOf('#/u/u00') < 0) {
      var r = A.lerRota(ult.rota), rot = 'onde você parou';
      if (r.modo === 'u') { var uu = lista.filter(function (x) { return x.id === r.partes[0]; })[0]; if (uu) rot = uu.titulo; }
      else rot = { atlas: 'o atlas', brincar: 'os brinquedos', casa: 'a lição de casa', caderno: 'o caderno' }[r.modo] || rot;
      col.appendChild(h('p', { class: 'tr-linha' }, h('a', { href: ult.rota, 'data-ir': ult.rota }, 'Continuar: ' + rot + ' →')));
    }
    // cartões
    var R = A.revisao;
    if (R) {
      var f = R.fila(G().cartoes(), U.hoje(), { teto: G().ui('teto') || R.TETO });
      col.appendChild(h('p', { class: 'tr-linha' }, f.fila.length
        ? h('a', { href: '#/revisar', 'data-ir': 'revisar' }, f.fila.length + (f.fila.length === 1 ? ' cartão para rever →' : ' cartões para rever →'))
        : h('span', { class: 'fraco' }, Object.keys(G().cartoes()).length ? 'Nenhum cartão para hoje.' : 'Os cartões entram quando você termina uma unidade.')));
    }
    // lição de casa
    var casa = h('div', { class: 'tr-casa' });
    col.appendChild(casa);
    A.dados('midias').then(function (m) {
      var est = G().casaTudo();
      var itens = [].concat((m.filmes || []).map(function (x) { return { id: x.id, titulo: x.titulo, _k: 'filme' }; }), (m.livros || []).map(function (x) { return { id: x.id, titulo: x.titulo, _k: 'livro' }; }))
        .filter(function (x) { return (app().exemplo || !/^[fl]-u00-/.test(x.id)) && est[x.id] !== 'visto'; });
      var abertos = itens.filter(function (x) { return est[x.id]; });
      var mostrar = (abertos.length ? abertos : itens).slice(0, 3);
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

  function desenha(el, ctx) {
    var atlas = ctx.atlas || {};
    U.limpa(el);
    var lista = app().unidades ? app().unidades() : (atlas.unidades || []).filter(function (u) { return !u.exemplo; });
    var foco = A.foco || {};
    var rota = app().rota ? app().rota() : null;
    var aberta = rota && rota.modo === 'u' ? rota.partes[0] : null;
    var voltas = (atlas.trilha && atlas.trilha.voltas) || [];
    var v1 = voltas.filter(function (v) { return v.aberta; })[0] || voltas[0] || { n: 1, titulo: 'O mapa', unidades: [] };

    // coluna 1: o caminho
    var cam = h('nav', { class: 'tr-caminho', 'aria-label': 'O caminho' }, h('h2', null, 'O caminho'));
    cada(voltas, function (v) {
      var bloco = h('div', { class: 'tr-v' + (v.aberta ? ' aberta' : ' fechada') });
      bloco.appendChild(h('p', { class: 'tr-v-t' }, h('span', { class: 'tr-v-n num' }, 'Volta ' + v.n), ' ', h('strong', null, txt(v.titulo))));
      if (v.pergunta) bloco.appendChild(h('p', { class: 'pequeno fraco' }, txt(v.pergunta)));
      if (v.aberta) {
        var ol = h('ol', { class: 'tr-lista' });
        cada(lista.filter(function (u) { return (v.unidades || []).indexOf(u.id) >= 0 || (u.exemplo && v === v1); }), function (u) { ol.appendChild(itemLista(u, u.id === aberta || (!aberta && u.id === foco.unidade))); });
        bloco.appendChild(ol);
      } else if ((v.previstas || []).length) {
        var ul = h('ul', { class: 'tr-previstas' });
        cada(v.previstas, function (p) { ul.appendChild(h('li', null, txt(p))); });
        bloco.appendChild(h('details', null, h('summary', { class: 'pequeno' }, (v.previstas.length) + ' unidades previstas'), ul));
      }
      cam.appendChild(bloco);
    });
    cam.appendChild(h('p', { class: 'pequeno fraco tr-nota' }, '✓ feita · ◐ começada · ○ pronta · · em preparo. Nada fica trancado: a trilha só sugere o próximo passo.'));

    // coluna 2: a volta aberta
    var vol = h('section', { class: 'tr-volta', 'aria-labelledby': 'tr-volta-t' },
      h('p', { class: 'k' }, 'Volta ' + v1.n + ' de ' + (voltas.length || 3)),
      h('h1', { id: 'tr-volta-t' }, txt(v1.titulo)),
      v1.pergunta ? h('p', { class: 'tr-volta-perg' }, txt(v1.pergunta)) : null);
    var grade = h('div', { class: 'tr-cartoes' });
    cada(lista.filter(function (u) { return (v1.unidades || []).indexOf(u.id) >= 0 || u.exemplo; }), function (u) { grade.appendChild(cartaoUnidade(u, atlas, u.id === aberta)); });
    vol.appendChild(grade);
    var prox = voltas.filter(function (v) { return !v.aberta; });
    if (prox.length) {
      var pv = h('div', { class: 'tr-depois' }, h('h2', null, 'Depois'));
      cada(prox, function (v) {
        pv.appendChild(h('div', { class: 'tr-depois-v' }, h('p', { class: 'k' }, 'Volta ' + v.n + ' · fechada por enquanto'), h('h3', null, txt(v.titulo)), v.pergunta ? h('p', { class: 'pequeno' }, txt(v.pergunta)) : null,
          (v.previstas || []).length ? h('p', { class: 'pequeno fraco' }, v.previstas.slice(0, 6).join(' · ') + (v.previstas.length > 6 ? ' e mais ' + (v.previstas.length - 6) : '')) : null));
      });
      vol.appendChild(pv);
    }

    el.appendChild(h('div', { class: 'tr-grade' }, cam, vol, colHoje(atlas, lista)));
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
      ouve('aprendiz:guarda', function (ev) { var o = ev.detail && ev.detail.o_que; if (/feitas|cartoes|casa|importa|apaga|sessoes/.test(o || '')) { clearTimeout(espera); espera = setTimeout(refaz, 80); } });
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
