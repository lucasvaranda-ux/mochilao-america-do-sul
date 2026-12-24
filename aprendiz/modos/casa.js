// Aprendiz: Lição de casa (#/casa[?item=<id>]). A estante de filmes e livros pedidos pelas unidades,
// com estado (para ver, vendo, visto), a cena e o trecho, onde assistir (do Whatch, quando houver)
// e o debate, que abre depois de marcar "visto" ou "lido". A estante se agrupa pela unidade que pede
// (na ordem da trilha) e filtra por volta (todas, ou uma das voltas abertas) e por tipo. No computador: estante,
// detalhe e debate lado a lado. No celular: a lista; tocar abre o detalhe (o Voltar volta à lista).
// Os filmes e livros que um verbete pede (midias.json > pedido_por_verbete) entram quando a pessoa lê o ponto:
// ficam no fim, agrupados pelo ponto, e no filtro de volta aparecem como "Pontos lidos".
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  var NADA = { casa: function () { return null; }, casaTudo: function () { return {}; }, resposta: function () { return null; }, ui: function () { return undefined; }, pontos: function () { return {}; } };
  function G() { return A.guarda || NADA; }
  function app() { return A.app || {}; }
  function UI() { return A.unidadeUI || null; }
  function txt(t) { return t == null ? '' : String(t); }
  function cada(l, fn) { (l || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('casa: item', e); } }); }

  var VIVO = { el: null, ctx: null, m: null, ouvinte: null };
  var FILTROS = [{ id: 'todos', rotulo: 'Todos' }, { id: 'filmes', rotulo: 'Filmes' }, { id: 'livros', rotulo: 'Livros' }, { id: 'debater', rotulo: 'Para debater' }];
  var ROT = { filme: { 'para-ver': 'para ver', vendo: 'vendo', visto: 'visto' }, livro: { 'para-ver': 'para ler', vendo: 'lendo', visto: 'lido' } };

  /** os pontos lidos (id -> data), lidos uma vez por desenho */
  function lidos() {
    var ps = {};
    try { ps = G().pontos ? G().pontos() : {}; } catch (e) { ps = {}; }
    var o = {};
    Object.keys(ps).forEach(function (k) { if (ps[k] && ps[k].lido_em) o[k] = ps[k].lido_em; });
    return o;
  }
  /** os pontos lidos que pedem o item, do mais antigo lido ao mais novo */
  function pontosDe(it, L) {
    L = L || VIVO.lidos || {};
    return (it.d.pedido_por_verbete || []).filter(function (id) { return L[id]; }).sort(function (a, b) { return L[a] < L[b] ? -1 : 1; });
  }
  function itens() {
    var m = VIVO.m || {};
    var l = [], L = VIVO.lidos = lidos();
    cada(m.filmes, function (f) { l.push({ k: 'filme', d: f }); });
    cada(m.livros, function (x) { l.push({ k: 'livro', d: x }); });
    // entra o que uma unidade pede, ou o que um verbete já lido pede
    return l.filter(function (x) { return (app().exemplo || !/^[fl]-u00-/.test(x.d.id)) && ((x.d.pedido_por || []).length || pontosDe(x, L).length); });
  }
  function unidadesDe(it) {
    var us = (VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.unidades) || [];
    return (it.d.pedido_por || []).map(function (id) { return us.filter(function (u) { return u.id === id; })[0]; }).filter(function (u) { return u && (!u.exemplo || app().exemplo); });
  }
  function dominioDe(it) {
    var u = unidadesDe(it)[0];
    if (u) return u.dominio;
    var p = pontosDe(it)[0], n = p && app().no ? app().no(p) : null;
    return n ? n.dominio : null;
  }
  function paraDebater(it) {
    if (G().casa(it.d.id) !== 'visto') return false;
    return (it.d.pedido_por || []).some(function (u) { return true; });
  }
  function voltasAbertas() {
    var vs = (VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.trilha && VIVO.ctx.atlas.trilha.voltas) || [];
    return vs.filter(function (v) { return v.aberta && (v.unidades || []).length; });
  }
  function filtroVolta() {
    var vs = voltasAbertas(), f = G().ui('casa_volta');
    if (f === 'pontos' && Object.keys(VIVO.lidos || {}).length) return 'pontos';
    return vs.length > 1 && vs.some(function (v) { return v.id === f; }) ? f : 'todas';
  }
  function ordemU() {
    var o = {};
    ((VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.unidades) || []).forEach(function (u) { o[u.id] = u.n; });
    return o;
  }
  /** a unidade que agrupa o item: a primeira (na ordem da trilha) entre as que pedem, dentro da volta escolhida */
  function grupoDe(it, us) {
    var o = ordemU();
    var l = (it.d.pedido_por || []).filter(function (id) { return id in o && (!us || us.indexOf(id) >= 0); }).sort(function (a, b) { return o[a] - o[b]; });
    return l[0] || null;
  }
  function filtra(l, f) {
    var vf = filtroVolta(), v = voltasAbertas().filter(function (x) { return x.id === vf; })[0];
    var us = v ? v.unidades : null;
    if (us) l = l.filter(function (x) { return grupoDe(x, us); });
    if (vf === 'pontos') l = l.filter(function (x) { return pontosDe(x).length; });
    if (f === 'filmes') l = l.filter(function (x) { return x.k === 'filme'; });
    else if (f === 'livros') l = l.filter(function (x) { return x.k === 'livro'; });
    else if (f === 'debater') l = l.filter(paraDebater);
    // na ordem da trilha (pela unidade que pede); dentro da unidade, filmes antes de livros
    var o = ordemU();
    // o que só um ponto lido pede fica no fim, agrupado pelo ponto (na ordem em que foram lidos)
    var L = VIVO.lidos || {}, ordemP = Object.keys(L).sort(function (a, b) { return L[a] < L[b] ? -1 : 1; });
    return l.map(function (x, i) {
      var g = vf === 'pontos' ? null : grupoDe(x, us), gp = null, k;
      if (!g) { gp = pontosDe(x)[0] || null; }
      k = g ? o[g] * 10000 : gp ? (1000 + ordemP.indexOf(gp)) * 10000 : 9999 * 10000;
      return { x: x, g: g || (gp ? 'p:' + gp : null), k: k + (x.k === 'filme' ? 0 : 5000) + i };
    }).sort(function (a, b) { return a.k - b.k; }).map(function (y) { y.x._g = y.g; return y.x; });
  }

  function miniCapa(it) {
    var dom = dominioDe(it);
    if (UI()) return it.k === 'filme' ? UI().cartaz(it.d, null, dom) : UI().capa(it.d, dom);
    return h('span', { class: 'cartaz desenhado' }, txt(it.d.titulo));
  }

  function estante(lista, sel, filtro) {
    var col = h('div', { class: 'casa-estante' });
    col.appendChild(h('h1', null, 'Lição de casa'));
    col.appendChild(h('p', { class: 'pequeno fraco' }, 'Filmes e livros pedidos pelas unidades e pelos pontos do atlas que você leu. A pergunta do debate vem antes; o debate abre depois de ver.'));
    var vs = voltasAbertas();
    var temP = Object.keys(VIVO.lidos || {}).length && lista.some(function (x) { return pontosDe(x).length; });
    if (vs.length > 1 || temP) {
      // com quatro voltas ou mais, "Volta" fica uma vez só, ao lado, e os botões levam o número (o nome inteiro vai no
      // aria-label e no title): a coluna da estante tem 320 px no computador e o filtro cabe numa linha
      var curto = vs.length >= 4;
      var opV = [{ id: 'todas', rotulo: 'Todas' }].concat(vs.length > 1 ? vs.map(function (v) { return { id: v.id, rotulo: curto ? String(v.n) : 'Volta ' + v.n }; }) : []);
      if (temP) opV.push({ id: 'pontos', rotulo: 'Pontos lidos' });
      var segV = U.botoes(opV, filtroVolta(), function (f) { try { G().ui('casa_volta', f); } catch (e) { /* nada */ } desenha(); }, 'De onde vem');
      segV.classList.add('casa-filtros', 'casa-voltas');
      if (curto) {
        Array.prototype.forEach.call(segV.children, function (bt, i) {
          var v = i > 0 ? vs[i - 1] : null;
          if (!v) return;
          bt.setAttribute('aria-label', 'Volta ' + v.n + ': ' + txt(v.titulo));
          bt.setAttribute('title', 'Volta ' + v.n + ': ' + txt(v.titulo));
        });
        col.appendChild(h('div', { class: 'casa-voltas-l' }, h('span', { class: 'casa-voltas-k pequeno fraco', 'aria-hidden': 'true' }, 'Volta'), segV));
      } else col.appendChild(segV);
    }
    var seg = U.botoes(FILTROS, filtro, function (f) { try { G().ui('casa_filtro', f); } catch (e) { /* nada */ } desenha(); }, 'Mostrar');
    seg.classList.add('casa-filtros');
    col.appendChild(seg);
    var vis = filtra(lista, filtro);
    if (!vis.length) {
      col.appendChild(h('p', { class: 'fraco' }, filtro === 'debater' ? 'Nada para debater ainda. Marque um filme como visto (ou um livro como lido) e o debate abre.' : lista.length ? 'Nada aqui com este filtro.' : 'A estante enche quando as unidades ficarem prontas.'));
      return col;
    }
    var ul = h('ul', { class: 'casa-lista' });
    var porU = {};
    ((VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.unidades) || []).forEach(function (u) { porU[u.id] = u; });
    var grupoAtual;
    cada(vis, function (it) {
      if (it._g !== grupoAtual) {
        grupoAtual = it._g;
        var gu = porU[grupoAtual];
        var gp = !gu && grupoAtual && grupoAtual.indexOf('p:') === 0 && app().no ? app().no(grupoAtual.slice(2)) : null;
        if (gu) ul.appendChild(h('li', { class: 'casa-grupo', 'data-dominio': gu.dominio, role: 'presentation' }, U.glifo(gu.dominio), h('span', null, gu.n + ' · ' + txt(gu.curto || gu.titulo))));
        else if (gp) ul.appendChild(h('li', { class: 'casa-grupo', 'data-dominio': gp.dominio, role: 'presentation' }, U.glifo(gp.dominio), h('span', null, 'Ponto lido · ' + txt(gp.curto || gp.titulo))));
      }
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
    var ps = pontosDe(it);
    if (ps.length) {
      var ulp = h('ul', { class: 'casa-pedido' });
      cada(ps, function (id) { var n = app().no ? app().no(id) : null; ulp.appendChild(h('li', { 'data-dominio': n ? n.dominio : null }, n ? U.glifo(n.dominio) : null, ' ', h('a', { href: '#/p/' + id, 'data-ir': '#/p/' + id }, n ? txt(n.titulo) : id))); });
      col.appendChild(h('div', { class: 'casa-sec' }, h('p', { class: 'k' }, 'Pedido pelos pontos que você leu'), ulp));
    }
    if (it.d.ressalva && it.d.certeza === 'alta') col.appendChild(h('p', { class: 'ressalva' }, txt(it.d.ressalva)));
    return col;
  }

  function colDebate(it) {
    var col = h('aside', { class: 'casa-debate', 'aria-label': 'Debate' }, h('h2', null, 'Debate'));
    if (!it) return col;
    var us = unidadesDe(it), pts = pontosDe(it);
    if (!us.length && !pts.length) { col.appendChild(h('p', { class: 'fraco' }, 'Sem debate para este título.')); return col; }
    var corpo = h('div', null, h('p', { class: 'pequeno fraco' }, 'Carregando…'));
    col.appendChild(corpo);
    // o verbete tem o mesmo formato de debate da unidade; o título dele vem do atlas
    var deVerbete = function (id) {
      return A.dados('v/' + id).then(function (v) {
        var n = app().no ? app().no(id) : null;
        return v ? { id: id, dominio: n ? n.dominio : null, titulo: n ? n.titulo : id, curto: n ? (n.curto || n.titulo) : id, debates: v.debates || [], principios: v.principios || [], midias: v.midias, fontes: v.fontes, conexoes: v.conexoes, afirmacoes: v.afirmacoes, no: id } : null;
      }, function () { return null; });
    };
    Promise.all(us.map(function (u) { return u.versao ? A.dados('u/' + u.id).then(function (d) { return d; }, function () { return null; }) : Promise.resolve(null); }).concat(pts.map(deVerbete))).then(function (dados) {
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
    VIVO.ctx = VIVO.ctx || {};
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
