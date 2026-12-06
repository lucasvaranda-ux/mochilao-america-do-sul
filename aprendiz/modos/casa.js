// Aprendiz: Lição de casa (#/casa[?item=<id>]). A estante de filmes e livros pedidos pelas unidades,
// com estado (para ver, vendo, visto), a cena e o trecho, onde assistir (do Whatch, quando houver)
// e o debate, que abre depois de marcar "visto" ou "lido". No computador: estante, detalhe e debate
// lado a lado. No celular: a lista; tocar abre o detalhe (o Voltar volta à lista).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  var NADA = { casa: function () { return null; }, casaTudo: function () { return {}; }, resposta: function () { return null; }, ui: function () { return undefined; } };
  function G() { return A.guarda || NADA; }
  function app() { return A.app || {}; }
  function UI() { return A.unidadeUI || null; }
  function txt(t) { return t == null ? '' : String(t); }
  function cada(l, fn) { (l || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('casa: item', e); } }); }

  var VIVO = { el: null, ctx: null, m: null, ouvinte: null };
  var FILTROS = [{ id: 'todos', rotulo: 'Todos' }, { id: 'filmes', rotulo: 'Filmes' }, { id: 'livros', rotulo: 'Livros' }, { id: 'debater', rotulo: 'Para debater' }];
  var ROT = { filme: { 'para-ver': 'para ver', vendo: 'vendo', visto: 'visto' }, livro: { 'para-ver': 'para ler', vendo: 'lendo', visto: 'lido' } };

  function itens() {
    var m = VIVO.m || {};
    var l = [];
    cada(m.filmes, function (f) { l.push({ k: 'filme', d: f }); });
    cada(m.livros, function (x) { l.push({ k: 'livro', d: x }); });
    return l.filter(function (x) { return app().exemplo || !/^[fl]-u00-/.test(x.d.id); });
  }
  function unidadesDe(it) {
    var us = (VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.unidades) || [];
    return (it.d.pedido_por || []).map(function (id) { return us.filter(function (u) { return u.id === id; })[0]; }).filter(function (u) { return u && (!u.exemplo || app().exemplo); });
  }
  function dominioDe(it) { var u = unidadesDe(it)[0]; return u ? u.dominio : null; }
  function paraDebater(it) {
    if (G().casa(it.d.id) !== 'visto') return false;
    return (it.d.pedido_por || []).some(function (u) { return true; });
  }
  function filtra(l, f) {
    if (f === 'filmes') return l.filter(function (x) { return x.k === 'filme'; });
    if (f === 'livros') return l.filter(function (x) { return x.k === 'livro'; });
    if (f === 'debater') return l.filter(paraDebater);
    return l;
  }

  function miniCapa(it) {
    var dom = dominioDe(it);
    if (UI()) return it.k === 'filme' ? UI().cartaz(it.d, null, dom) : UI().capa(it.d, dom);
    return h('span', { class: 'cartaz desenhado' }, txt(it.d.titulo));
  }

  function estante(lista, sel, filtro) {
    var col = h('div', { class: 'casa-estante' });
    col.appendChild(h('h1', null, 'Lição de casa'));
    col.appendChild(h('p', { class: 'pequeno fraco' }, 'Filmes e livros pedidos pelas unidades. A pergunta do debate vem antes; o debate abre depois de ver.'));
    var seg = U.botoes(FILTROS, filtro, function (f) { try { G().ui('casa_filtro', f); } catch (e) { /* nada */ } desenha(); }, 'Mostrar');
    seg.classList.add('casa-filtros');
    col.appendChild(seg);
    var vis = filtra(lista, filtro);
    if (!vis.length) {
      col.appendChild(h('p', { class: 'fraco' }, filtro === 'debater' ? 'Nada para debater ainda. Marque um filme como visto (ou um livro como lido) e o debate abre.' : lista.length ? 'Nada aqui com este filtro.' : 'A estante enche quando as unidades ficarem prontas.'));
      return col;
    }
    var ul = h('ul', { class: 'casa-lista' });
    cada(vis, function (it) {
      var e = G().casa(it.d.id);
      var linha = it.k === 'filme' ? [it.d.ano, it.d.direcao].filter(Boolean).join(' · ') : [it.d.autor, it.d.trecho].filter(Boolean).join(' · ');
      ul.appendChild(h('li', null, h('a', {
        class: 'casa-item' + (sel && sel.d.id === it.d.id ? ' sel' : ''), href: '#/casa?item=' + it.d.id, 'aria-current': sel && sel.d.id === it.d.id ? 'true' : null,
        onclick: function (ev) { ev.preventDefault(); escolhe(it.d.id); }
      },
        h('span', { class: 'casa-mini' }, miniCapa(it)),
        h('span', { class: 'casa-item-t' }, h('strong', null, txt(it.d.titulo)), h('span', { class: 'pequeno fraco' }, linha),
          h('span', { class: 'pequeno' }, (it.k === 'filme' ? 'Filme' : 'Livro') + (e ? ' · ' + ROT[it.k][e] : ''))))));
    });
    col.appendChild(ul);
    return col;
  }

  function detalhe(it) {
    var col = h('section', { class: 'casa-detalhe', 'aria-label': 'Detalhe' });
    if (!it) { col.appendChild(h('p', { class: 'fraco' }, 'Escolha um filme ou livro na estante.')); return col; }
    col.appendChild(h('a', { class: 'link-bt casa-volta', href: '#/casa', 'data-ir': 'casa' }, '‹ Estante'));
    var dom = dominioDe(it);
    if (UI()) col.appendChild(it.k === 'filme' ? UI().cartaFilme(it.d, { grande: true, semLink: true, dominio: dom }) : UI().cartaLivro(it.d, { grande: true, semLink: true, dominio: dom }));
    var us = unidadesDe(it);
    if (us.length) {
      var ul = h('ul', { class: 'casa-pedido' });
      cada(us, function (u) { ul.appendChild(h('li', { 'data-dominio': u.dominio }, U.glifo(u.dominio), ' ', h('a', { href: '#/u/' + u.id, 'data-ir': '#/u/' + u.id }, txt(u.titulo)))); });
      col.appendChild(h('div', { class: 'casa-sec' }, h('p', { class: 'k' }, 'Pedido por'), ul));
    }
    if (it.d.ressalva && it.d.certeza === 'alta') col.appendChild(h('p', { class: 'ressalva' }, txt(it.d.ressalva)));
    return col;
  }

  function colDebate(it) {
    var col = h('aside', { class: 'casa-debate', 'aria-label': 'Debate' }, h('h2', null, 'Debate'));
    if (!it) return col;
    var us = unidadesDe(it);
    if (!us.length) { col.appendChild(h('p', { class: 'fraco' }, 'Sem debate para este título.')); return col; }
    var corpo = h('div', null, h('p', { class: 'pequeno fraco' }, 'Carregando…'));
    col.appendChild(corpo);
    Promise.all(us.map(function (u) { return u.versao ? A.dados('u/' + u.id).then(function (d) { return d; }, function () { return null; }) : Promise.resolve(null); })).then(function (dados) {
      U.limpa(corpo);
      var visto = G().casa(it.d.id) === 'visto';
      var algum = false;
      cada(dados, function (u) {
        if (!u) return;
        var ds = (u.debates || []).filter(function (d) { return d.filme === it.d.id || d.livro === it.d.id; });
        cada(ds, function (d) {
          algum = true;
          if (!visto) {
            corpo.appendChild(h('div', { class: 'deb-antes' },
              h('p', { class: 'k' }, (it.k === 'livro' ? 'Antes de ler' : 'Antes de ver') + ' · ' + txt(u.curto || u.titulo)),
              h('p', { class: 'deb-q' }, txt(d.antes)),
              h('p', { class: 'pequeno fraco' }, 'O debate abre quando você marcar como ' + (it.k === 'livro' ? 'lido.' : 'visto.'))));
            return;
          }
          if (UI()) {
            corpo.appendChild(h('p', { class: 'k' }, 'Debate de ' + txt(u.curto || u.titulo)));
            corpo.appendChild(UI().debate(d, { u: u, atlas: VIVO.ctx.atlas }));
          }
        });
      });
      if (!algum) corpo.appendChild(h('p', { class: 'fraco' }, 'Este título não tem debate nas unidades prontas.'));
    });
    return col;
  }

  function atual() {
    var r = VIVO.ctx && VIVO.ctx.rota;
    return r && r.q ? r.q.item : null;
  }
  function escolhe(id) {
    if (app().ehComputador && app().ehComputador()) {
      if (app().troca) app().troca({ modo: 'casa', partes: [], q: { item: id } });
      VIVO.ctx.rota = { modo: 'casa', partes: [], q: { item: id } };
      desenha();
      var d = VIVO.el.querySelector('.casa-detalhe'); if (d) d.scrollTop = 0;
    } else A.ir({ modo: 'casa', q: { item: id } });
  }

  function desenha() {
    var el = VIVO.el;
    if (!el) return;
    var lista = itens();
    var filtro = G().ui('casa_filtro');
    if (!FILTROS.some(function (f) { return f.id === filtro; })) filtro = 'todos';
    var id = atual();
    var sel = lista.filter(function (x) { return x.d.id === id; })[0] || null;
    var comp = app().ehComputador && app().ehComputador();
    if (!sel && comp) sel = filtra(lista, filtro)[0] || lista[0] || null;
    var pos = el.scrollTop;
    U.limpa(el);
    var grade = h('div', { class: 'casa-grade' + (sel && !comp ? ' com-item' : '') });
    grade.appendChild(estante(lista, sel, filtro));
    grade.appendChild(detalhe(sel));
    grade.appendChild(colDebate(sel));
    el.appendChild(grade);
    el.scrollTop = pos;
    if (sel && app().titulo) app().titulo(sel.d.titulo + ' · Lição de casa');
  }

  function carrega(el, ctx) {
    VIVO.el = el; VIVO.ctx = ctx;
    if (VIVO.m) { desenha(); return; }
    U.limpa(el);
    el.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo a estante…'));
    A.dados('midias').then(function (m) { VIVO.m = m || {}; desenha(); }, function () {
      U.limpa(el);
      el.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', null, 'A estante não carregou.'), h('button', { type: 'button', class: 'bt', onclick: function () { carrega(el, ctx); } }, 'Tentar de novo')));
    });
  }

  APRENDIZ.modo('casa', {
    montar: function (el, ctx) {
      carrega(el, ctx);
      if (!VIVO.ouvinte) {
        VIVO.ouvinte = function (ev) {
          var o = ev.detail && ev.detail.o_que;
          if ((o === 'casa' || o === 'importa' || o === 'apaga') && VIVO.el && !VIVO.el.hidden && VIVO.m) desenha();
        };
        window.addEventListener('aprendiz:guarda', VIVO.ouvinte);
      }
    },
    atualizar: function (el, ctx) { A.modos.casa.montar(el, ctx); },
    desmontar: function () { if (VIVO.ouvinte) { window.removeEventListener('aprendiz:guarda', VIVO.ouvinte); VIVO.ouvinte = null; } }
  });
})();
