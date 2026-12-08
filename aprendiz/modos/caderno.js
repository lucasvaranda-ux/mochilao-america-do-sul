// Aprendiz: Caderno (#/caderno[?s=notas|pontos|respostas|viagens|lentes|fios|progresso|guardar][&u=<unidade>]).
// Tudo o que é da pessoa: notas por unidade, os pontos do atlas (os que leu, com a data, os que abriu, a lista
// "quero ver depois" e as notas em cada verbete), apostas e respostas, as viagens (as respostas ao jogo "jv",
// "O que viajou? Por onde? O que virou?", de cada unidade da volta 2, numa lista só), as lentes (volta 3: as respostas
// ao jogo "jl", "O que esta lente vê, e o que ela não vê?", a linha "E você?" da tabela caso × lente da U34, o que a
// pessoa escreveu no Advogado do outro lado e o placar do Troque a lente), fios que ela ligou, o progresso,
// e Guardar e levar (exportar em arquivo ou em texto, importar juntando ou substituindo, Desfazer).
// Nada sai do aparelho. No computador: seções à esquerda, o texto no meio, guardar e levar à direita.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  function G() { return A.guarda || null; }
  function app() { return A.app || {}; }
  function UI() { return A.unidadeUI || {}; }
  function txt(t) { return t == null ? '' : String(t); }
  function cada(l, fn) { (l || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('caderno: item', e); } }); }
  function dataBR(d) { return UI().dataBR ? UI().dataBR(d) : txt(d).slice(0, 10); }

  var SECOES = [{ id: 'notas', rotulo: 'Notas' }, { id: 'pontos', rotulo: 'Pontos' }, { id: 'respostas', rotulo: 'Apostas e respostas' }, { id: 'viagens', rotulo: 'As viagens' }, { id: 'lentes', rotulo: 'As lentes' }, { id: 'fios', rotulo: 'Seus fios' }, { id: 'progresso', rotulo: 'Progresso' }, { id: 'guardar', rotulo: 'Guardar e levar' }];
  var VIVO = { el: null, ctx: null, ouvinte: null, unidades: {}, lentes: undefined };

  function resumoU(id) { return ((VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.unidades) || []).filter(function (u) { return u.id === id; })[0] || null; }
  function tituloU(id) { var u = resumoU(id); return u ? u.titulo : id; }
  function nomeNo(id) { var n = app().no ? app().no(id) : null; return n ? n.titulo : id; }
  function noDe(id) { return app().no ? app().no(id) : null; }
  function secaoAtual() {
    var r = VIVO.ctx && VIVO.ctx.rota, s = r && r.q && r.q.s;
    return SECOES.some(function (x) { return x.id === s; }) ? s : 'notas';
  }
  function filtroU() { return (A.foco && A.foco.unidade) || null; }
  function vai(s) { A.ir({ modo: 'caderno', q: { s: s } }); }

  // rótulos das chaves de resposta: "u05-caverna.d1.2" -> "Debate d1, pergunta 2"
  function rotuloChave(k) {
    var p = k.split('.'), u = VIVO.unidades[p[0]];
    var id = p[1], resto = p.slice(2);
    var nome = id;
    if (u) {
      (u.sessoes || []).forEach(function (s) {
        (s.blocos || []).forEach(function (b) {
          if (b.id === id) nome = b.t === 'aposta' ? 'Aposta: ' + txt(b.pergunta) : b.t === 'exercicio' ? 'Exercício: ' + txt(b.titulo || b.texto).slice(0, 80) : b.t === 'jogo' ? ((VIVO.ctx.atlas.jogos || {})[b.jogo] || 'Jogo') : nome;
        });
      });
      var d = (u.debates || []).filter(function (x) { return x.id === id; })[0];
      if (d) nome = resto.length ? 'Debate: ' + txt((d.depois || [])[+resto[0] - 1] || 'pergunta ' + resto[0]) : 'Debate: a sua posição';
    }
    if (id === 'jv') nome = 'O que viajou? Por onde? O que virou?';
    if (id === 'jl') nome = 'O que esta lente vê, e o que ela não vê?';
    if (p[0] === 'brincar' && id === 'advogado') nome = 'Advogado do outro lado' + (resto.length ? ' (' + resto.join(' · ') + ')' : '');
    if (p[0] === 'u34-boyer' && /^x-/.test(id) && !u) nome = 'E você? (' + id.slice(2) + ')';
    if (id === 'lentes-ordem') nome = 'Ordem em que você virou as lentes';
    if (id === 'lentes-fala') nome = 'Lentes: qual explica mais?';
    if (resto[0] === 'depois') nome += ' (no fim da unidade)';
    if (resto[0] === 'resposta') nome += ' (a resposta)';
    if (/^\d{4}-\d{2}-\d{2}$/.test(resto[0] || '')) nome += ' (na revisão de ' + dataBR(resto[0]) + ')';
    return nome;
  }
  function carregaUnidades(ids) {
    var falta = ids.filter(function (id) { return !(id in VIVO.unidades) && resumoU(id) && resumoU(id).versao; });
    return Promise.all(falta.map(function (id) { return A.dados('u/' + id).then(function (d) { VIVO.unidades[id] = d; }, function () { VIVO.unidades[id] = null; }); }));
  }

  // ---------- seções ----------
  /** de onde é a nota: a seção do verbete ou a sessão da unidade, com o link para lá (nunca o código interno do trecho) */
  function ondeNota(n) {
    var span = h('span', { class: 'cd-onde' });
    try {
      if (n.p && n.bloco === 'geral') { span.textContent = ' · sobre o ponto inteiro'; return span; }
      var nome = n.p ? ((noDe(n.p) || {}).verbete ? 'v/' + n.p : null) : (n.u && resumoU(n.u) ? 'u/' + n.u : null);
      if (!nome || !n.bloco) return span;
      A.dados(nome).then(function (d) {
        try {
          var ls = (d && (n.p ? d.secoes : d.sessoes)) || [];
          ls.forEach(function (s, i) {
            if (span.firstChild || !s) return;
            (s.blocos || []).forEach(function (b, j) {
              if (span.firstChild || !b) return;
              var chave = b.id && /^[a-z0-9][a-z0-9-]*$/.test(b.id) ? b.id : s.id + '-' + (j + 1);
              if (chave !== n.bloco) return;
              var href = n.p ? '#/p/' + n.p + '/' + s.id : '#/u/' + n.u + '/' + s.id;
              span.appendChild(document.createTextNode(n.p ? ' · em ' : ' · na sessão ' + (i + 1) + ', '));
              span.appendChild(h('a', { href: href, 'data-ir': href }, txt(s.titulo)));
            });
          });
        } catch (e) { /* fica sem o lugar */ }
      }, function () { /* sem rede: fica sem o lugar */ });
    } catch (e) { /* segue */ }
    return span;
  }
  /** uma lista de notas (de uma unidade ou de um ponto), cada uma com editar e apagar */
  function listaNotas(ns) {
    var g = G();
    var ul = h('ul', { class: 'cd-notas' });
    cada(ns.slice().reverse(), function (n) {
      var ta = null;
      var li = h('li', { class: 'cd-nota' });
      function ver() {
        U.limpa(li);
        li.appendChild(h('p', { class: 'cd-txt' }, n.texto));
        li.appendChild(h('p', { class: 'pequeno fraco' }, dataBR(n.em), ondeNota(n), ' · ',
          h('button', { type: 'button', class: 'link-bt', onclick: editar }, 'editar'), ' · ',
          h('button', { type: 'button', class: 'link-bt', onclick: function () { g.apagaNota(n.id); desenha(); } }, 'apagar')));
      }
      function editar() {
        U.limpa(li);
        ta = h('textarea', { rows: '4', maxlength: '4000', 'aria-label': 'Editar a nota' });
        ta.value = n.texto;
        li.appendChild(ta);
        li.appendChild(h('div', { class: 'campo-pe' },
          h('button', { type: 'button', class: 'bt', onclick: function () { var x = { id: n.id, bloco: n.bloco, texto: ta.value }; if (n.p) x.p = n.p; else x.u = n.u; g.nota(x); desenha(); } }, 'Guardar'),
          h('button', { type: 'button', class: 'link-bt', onclick: ver }, 'Cancelar')));
        ta.focus();
      }
      ver();
      ul.appendChild(li);
    });
    return ul;
  }
  function secNotas(corpo) {
    var g = G(), f = filtroU();
    var ns = g.notas(f ? { u: f } : { u: true });
    corpo.appendChild(h('h2', null, 'Notas' + (f ? ' · ' + tituloU(f) : '')));
    if (f) corpo.appendChild(h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ unidade: null }, 'caderno'); desenha(); } }, 'Ver as notas de todas as unidades'));
    if (!ns.length) { corpo.appendChild(h('p', { class: 'fraco' }, 'Nenhuma nota ainda. Em cada trecho de uma unidade há um "Anotar". As notas nos pontos do atlas ficam em Pontos.')); return; }
    var porU = {};
    ns.forEach(function (n) { (porU[n.u] = porU[n.u] || []).push(n); });
    Object.keys(porU).forEach(function (u) {
      var r = resumoU(u);
      var sec = h('section', { class: 'cd-u', 'data-dominio': r ? r.dominio : null }, h('h3', null, r ? U.glifo(r.dominio) : null, ' ', h('a', { href: '#/u/' + u, 'data-ir': '#/u/' + u }, tituloU(u))));
      var ul = listaNotas(porU[u]);
      sec.appendChild(ul);
      corpo.appendChild(sec);
    });
  }
  // ---------- Pontos do atlas: lidos (com a data), abertos, para ver depois, notas ----------
  function linhaPonto(id, extra) {
    var n = noDe(id), tp = n && app().tipoPonto ? app().tipoPonto(n) : null;
    var href = n && n.verbete ? '#/p/' + id : null;
    return h('p', { class: 'cd-pt-t', 'data-dominio': n ? n.dominio : null },
      n ? U.glifo(n.dominio) : null, ' ',
      href ? h('a', { href: href, 'data-ir': href }, n ? txt(n.titulo) : id) : h('button', { type: 'button', class: 'link-bt', onclick: function () { if (app().estudar) app().estudar(id); } }, n ? txt(n.titulo) : id),
      tp && tp.rotulo ? h('span', { class: 'pequeno fraco' }, ' · ' + tp.rotulo.toLowerCase() + (tp.tamanho ? ', verbete ' + tp.tamanho : '')) : null,
      extra || null);
  }
  function contaPontos() {
    var ps = G().pontos ? G().pontos() : {};
    return Object.keys(ps).filter(function (k) { return ps[k].lido_em; }).length;
  }
  function secPontos(corpo) {
    var g = G();
    var ps = g.pontos ? g.pontos() : {}, dp = g.depoisTudo ? g.depoisTudo() : [];
    corpo.appendChild(h('h2', null, 'Pontos'));
    corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'Os pontos do atlas que você estudou pela página deles: o que leu (com a data), o que abriu e ainda não terminou, a lista para ver depois e as suas notas em cada um. Os cartões de um ponto entram na revisão quando você o marca como lido.'));
    var grade = h('div', { class: 'cd-pts' });
    corpo.appendChild(grade);
    // para ver depois
    var s1 = h('section', { class: 'cd-sub' }, h('h3', null, 'Quero ver depois', h('span', { class: 'num pequeno fraco' }, ' ' + dp.length)));
    if (!dp.length) s1.appendChild(h('p', { class: 'fraco' }, 'Nada ainda. Na página de um ponto há "Quero ver depois".'));
    else {
      var ul1 = h('ul', { class: 'cd-notas cd-pt-l' });
      cada(dp, function (id) {
        ul1.appendChild(h('li', { class: 'cd-nota' }, linhaPonto(id),
          h('p', { class: 'pequeno fraco' }, h('button', { type: 'button', class: 'link-bt', onclick: function () { g.depois(id, false); desenha(); } }, 'tirar da lista'))));
      });
      s1.appendChild(ul1);
    }
    grade.appendChild(s1);
    // lidos e abertos
    var ids = Object.keys(ps);
    var lidos = ids.filter(function (k) { return ps[k].lido_em; }).sort(function (a, b) { return ps[a].lido_em < ps[b].lido_em ? 1 : -1; });
    var abertos = ids.filter(function (k) { return !ps[k].lido_em; });
    var s2 = h('section', { class: 'cd-sub' }, h('h3', null, 'Lidos', h('span', { class: 'num pequeno fraco' }, ' ' + lidos.length)));
    if (!lidos.length) s2.appendChild(h('p', { class: 'fraco' }, 'Nenhum ainda. No fim da página de um ponto há "Marcar como lido".'));
    else {
      var ul2 = h('ul', { class: 'cd-notas cd-pt-l' });
      cada(lidos, function (id) {
        var bt = h('button', { type: 'button', class: 'link-bt' }, 'desmarcar');
        var armado = false;
        bt.addEventListener('click', function () {
          if (!armado) { armado = true; bt.textContent = 'toque de novo: os cartões dele saem da revisão'; setTimeout(function () { armado = false; bt.textContent = 'desmarcar'; }, 4000); return; }
          var feito = app().marcaLido ? app().marcaLido(id, false) : Promise.resolve(g.marcaLido(id, false));
          feito.then(function () { desenha(); }, function () { desenha(); });
        });
        var nSec = (ps[id].secoes || []).length;
        ul2.appendChild(h('li', { class: 'cd-nota' }, linhaPonto(id),
          h('p', { class: 'pequeno fraco' }, 'Lido em ' + dataBR(ps[id].lido_em) + (nSec ? ' · ' + nSec + (nSec === 1 ? ' seção aberta' : ' seções abertas') : '') + ' · ', bt)));
      });
      s2.appendChild(ul2);
    }
    grade.appendChild(s2);
    if (abertos.length) {
      var s3 = h('section', { class: 'cd-sub' }, h('h3', null, 'Abertos, ainda não lidos', h('span', { class: 'num pequeno fraco' }, ' ' + abertos.length)));
      var ul3 = h('ul', { class: 'cd-notas cd-pt-l' });
      cada(abertos, function (id) {
        var nSec = (ps[id].secoes || []).length;
        ul3.appendChild(h('li', { class: 'cd-nota' }, linhaPonto(id), h('p', { class: 'pequeno fraco' }, nSec + (nSec === 1 ? ' seção aberta' : ' seções abertas'))));
      });
      s3.appendChild(ul3);
      grade.appendChild(s3);
    }
    // notas nos pontos
    var ns = g.notas({ p: true });
    var s4 = h('section', { class: 'cd-sub cd-pt-notas' }, h('h3', null, 'Notas nos pontos', h('span', { class: 'num pequeno fraco' }, ' ' + ns.length)));
    if (!ns.length) s4.appendChild(h('p', { class: 'fraco' }, 'Nenhuma ainda. Em cada trecho de um verbete há um "Anotar"; a nota aparece lá também.'));
    else {
      var porP = {}, ordem = [];
      ns.forEach(function (n) { if (!porP[n.p]) { porP[n.p] = []; ordem.push(n.p); } porP[n.p].push(n); });
      cada(ordem, function (id) {
        var sec = h('section', { class: 'cd-u', 'data-dominio': noDe(id) ? noDe(id).dominio : null }, h('div', { class: 'cd-pt-cab' }, linhaPonto(id)));
        sec.appendChild(listaNotas(porP[id]));
        s4.appendChild(sec);
      });
    }
    corpo.appendChild(s4);
  }
  function secRespostas(corpo) {
    var g = G(), cad = g.cadernoTudo(), f = filtroU();
    corpo.appendChild(h('h2', null, 'Apostas e respostas' + (f ? ' · ' + tituloU(f) : '')));
    var itens = [];
    Object.keys(cad.apostas).forEach(function (k) { itens.push({ k: k, tipo: 'aposta', r: cad.apostas[k] }); });
    Object.keys(cad.respostas).forEach(function (k) {
      if (/\.lentes-ordem$/.test(k)) return;
      itens.push({ k: k, tipo: 'resposta', r: cad.respostas[k] });
    });
    itens = itens.filter(function (x) { return !f || x.k.split('.')[0] === f; });
    if (!itens.length) { corpo.appendChild(h('p', { class: 'fraco' }, 'Ainda nada. As apostas da porta, os jogos, os debates e os exercícios ficam aqui.')); return; }
    var us = [];
    itens.forEach(function (x) { var u = x.k.split('.')[0]; if (us.indexOf(u) < 0) us.push(u); });
    var lista = h('div', { class: 'cd-resp' });
    corpo.appendChild(lista);
    function desenhaLista() {
      U.limpa(lista);
      us.forEach(function (u) {
        var r = resumoU(u);
        var sec = h('section', { class: 'cd-u', 'data-dominio': r ? r.dominio : null }, h('h3', null, r ? U.glifo(r.dominio) : null, ' ', r ? h('a', { href: '#/u/' + u, 'data-ir': '#/u/' + u }, tituloU(u)) : txt(u === 'brincar' ? 'Brincar' : u)));
        var ul = h('ul', { class: 'cd-notas' });
        cada(itens.filter(function (x) { return x.k.split('.')[0] === u; }).sort(function (a, b) { return a.r.em < b.r.em ? 1 : -1; }), function (x) {
          ul.appendChild(h('li', { class: 'cd-nota' }, h('p', { class: 'k' }, x.tipo === 'aposta' ? 'Aposta' : rotuloChave(x.k)), h('p', { class: 'cd-txt' }, x.r.texto), h('p', { class: 'pequeno fraco' }, dataBR(x.r.em))));
        });
        sec.appendChild(ul);
        lista.appendChild(sec);
      });
    }
    desenhaLista();
    carregaUnidades(us).then(desenhaLista);
  }
  // as voltas que têm o jogo "jv" (hoje, a 2): as unidades delas, na ordem da trilha
  function unidadesViagem() {
    var vs = (VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.trilha && VIVO.ctx.atlas.trilha.voltas) || [];
    var v = vs.filter(function (x) { return x.id === 'v2'; })[0];
    return v ? { v: v, us: v.unidades || [] } : { v: null, us: [] };
  }
  function contaViagens() {
    var g = G(), uv = unidadesViagem();
    return uv.us.filter(function (id) { return (g.resposta(id + '.jv') || '').trim(); }).length;
  }
  function secViagens(corpo) {
    var g = G(), uv = unidadesViagem();
    corpo.appendChild(h('h2', null, 'As viagens'));
    corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'A volta ' + (uv.v ? uv.v.n + ', ' + txt(uv.v.titulo) + ',' : '') + ' pergunta como as ideias viajam e mudam de roupa. A última tela de cada unidade pergunta: o que viajou? Por onde? O que virou? Aqui ficam as suas respostas, na ordem da trilha.'));
    if (!uv.us.length) { corpo.appendChild(h('p', { class: 'fraco' }, 'Nenhuma volta com estas perguntas ainda.')); return; }
    var n = contaViagens();
    corpo.appendChild(h('p', { class: 'num' }, n + ' de ' + uv.us.length + ' respondidas.'));
    var ol = h('ol', { class: 'jv-lista cd-viagens' });
    cada(uv.us, function (id) {
      var u = resumoU(id), r = (g.resposta(id + '.jv') || '').trim();
      var ult = u && (u.sessoes || []).length ? u.sessoes[u.sessoes.length - 1].id : null;
      var rr = g.cadernoTudo().respostas[id + '.jv'];
      ol.appendChild(h('li', { class: 'jv-it' + (r ? '' : ' vazio'), 'data-dominio': u ? u.dominio : null },
        h('p', { class: 'jv-u' }, u ? U.glifo(u.dominio) : null, ' ', h('a', { href: '#/u/' + id, 'data-ir': '#/u/' + id }, (u ? u.n + ' · ' + tituloU(id) : id))),
        r ? h('p', { class: 'jv-r' }, r) : h('p', { class: 'pequeno fraco' }, 'Ainda em branco. ', ult ? h('a', { href: '#/u/' + id + '/' + ult, 'data-ir': '#/u/' + id + '/' + ult }, 'Responder na última sessão →') : null),
        r && rr && rr.em ? h('p', { class: 'pequeno fraco' }, dataBR(rr.em)) : null));
    });
    corpo.appendChild(ol);
  }
  // ---------- As lentes (volta 3) ----------
  // os nomes vêm de dados/lentes.json (teorias, casos, posições dos debates) ou, enquanto ele não existe, da volta 3
  // em trilha.json (atlas.trilha); sem nenhum dos dois, a volta aparece como "ainda não aberta".
  function voltaLentes() {
    var vs = (VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.trilha && VIVO.ctx.atlas.trilha.voltas) || [];
    return vs.filter(function (x) { return x.id === 'v3'; })[0] || null;
  }
  function lentesDados() {
    if (VIVO.lentes !== undefined) return Promise.resolve(VIVO.lentes);
    var p;
    try { p = A.dados('lentes'); } catch (e) { p = Promise.reject(e); }
    return p.then(function (d) { VIVO.lentes = d && typeof d === 'object' ? d : null; return VIVO.lentes; }, function () { VIVO.lentes = null; return null; });
  }
  function teoriasLentes() {
    var L = VIVO.lentes, v = voltaLentes();
    var l = (L && Array.isArray(L.teorias) && L.teorias.length ? L.teorias : (v && Array.isArray(v.teorias) ? v.teorias : []));
    return l.filter(function (t) { return t && U.idOk(t.id) && U.idOk(t.unidade); });
  }
  function casosLentes() {
    var L = VIVO.lentes, v = voltaLentes();
    var l = (L && Array.isArray(L.casos) && L.casos.length ? L.casos : (v && Array.isArray(v.casos) ? v.casos : []));
    return l.filter(function (c) { return c && U.idOk(c.id); });
  }
  function unidadesLentes() {
    var v = voltaLentes();
    if (v && Array.isArray(v.unidades) && v.unidades.length) return v.unidades.slice();
    return teoriasLentes().map(function (t) { return t.unidade; });
  }
  function contaLentes() {
    var g = G();
    return unidadesLentes().filter(function (id) { return (g.resposta(id + '.jl') || '').trim(); }).length;
  }
  function chavesAdvogado() {
    var cad = G().cadernoTudo();
    return Object.keys(cad.respostas).filter(function (k) { return /^brincar\.advogado\./.test(k); }).sort(function (a, b) { return cad.respostas[a].em < cad.respostas[b].em ? 1 : -1; });
  }
  /** campo pequeno guardado no aparelho (a linha "E você?" é a mesma chave da tabela da U34) */
  function campoCad(chave, rotulo) {
    var g = G(), id = 'cd-' + chave.replace(/[^a-z0-9]+/g, '-');
    var ta = h('textarea', { id: id, rows: '3', maxlength: '4000', placeholder: 'Escreva aqui. Fica só neste aparelho.' });
    ta.value = g.resposta(chave) || '';
    var st = h('span', { class: 'campo-st pequeno fraco', role: 'status' });
    function grava() { g.resposta(chave, ta.value); st.textContent = ta.value.trim() ? 'Guardado neste aparelho.' : 'Apagado.'; }
    ta.addEventListener('blur', function () { if (ta.value !== (g.resposta(chave) || '')) grava(); });
    return h('div', { class: 'campo' }, h('label', { for: id, class: 'campo-rot' }, rotulo), ta,
      h('div', { class: 'campo-pe' }, h('button', { type: 'button', class: 'bt', onclick: grava }, 'Guardar'), st));
  }
  function nomeTeoria(id) { var t = teoriasLentes().filter(function (x) { return x.id === id; })[0]; return t ? txt(t.nome) : id; }
  function tituloAdvogado(k) {
    var p = k.split('.'), L = VIVO.lentes, a = p[2], b = p[3];
    var esc = G().escolha ? G().escolha(k) : null;
    var caso = casosLentes().filter(function (c) { return c.id === a; })[0];
    if (caso || !/^u\d/.test(a)) {
      var pref = esc && esc.lado && esc.lado !== b ? esc.lado : null;
      return { titulo: caso ? txt(caso.nome) : a, sub: (pref ? 'Te convence mais: ' + nomeTeoria(pref) + '. ' : '') + 'Você defendeu ' + nomeTeoria(b) + '.', ir: 'brincar?j=advogado&v=lentes&p=' + a + (pref ? '.' + pref + '.' + b : '') };
    }
    var d = null, u = VIVO.unidades[a];
    if (L && Array.isArray(L.posicoes)) d = L.posicoes.filter(function (x) { return x && x.unidade === a && x.debate === b; })[0] || null;
    if (!d && u) d = (u.debates || []).filter(function (x) { return x.id === b; })[0] || null;
    var lado = esc && /^p[12]$/.test(esc.lado || '') ? +esc.lado.slice(1) : 0;
    var pos = d && Array.isArray(d.posicoes) ? d.posicoes : [];
    var defendeu = lado && pos[2 - lado] ? txt(pos[2 - lado].titulo) : '';
    return { titulo: d ? txt(d.antes) : (tituloU(a) + ', debate ' + b), sub: (lado && pos[lado - 1] ? 'Você está com "' + txt(pos[lado - 1].titulo) + '". ' : '') + (defendeu ? 'Defendeu "' + defendeu + '".' : ''), ir: 'brincar?j=advogado&p=' + a + '.' + b, u: a };
  }
  var MARCAS = ['citei um fato', 'respondi à objeção mais forte', 'alguém desse lado se reconheceria'];
  function secLentes(corpo) {
    var g = G(), v = voltaLentes();
    corpo.appendChild(h('h2', null, 'As lentes'));
    corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'A volta ' + (v ? v.n + ', ' + txt(v.titulo) + ',' : '3') + ' pergunta por que cada fé é como é, sete vezes, com sete teorias. A última tela de cada unidade pergunta: o que esta lente vê, e o que ela não vê? Aqui ficam as suas respostas, o que você escreveu na tabela da U34 e nos brinquedos.'));
    var box = h('div', { class: 'cd-lentes' });
    corpo.appendChild(box);
    function pinta() {
      U.limpa(box);
      var us = unidadesLentes(), teo = {};
      teoriasLentes().forEach(function (t) { teo[t.unidade] = t; });
      // 1. as sete respostas ao "jl"
      var s1 = h('section', { class: 'cd-sub' }, h('h3', null, 'O que cada lente vê e não vê'));
      if (!us.length) s1.appendChild(h('p', { class: 'fraco' }, 'A volta 3 ainda não está aberta.'));
      else {
        var n = us.filter(function (id) { return (g.resposta(id + '.jl') || '').trim(); }).length;
        var ultimaDe = function (id) { var u = resumoU(id); return u && u.estado !== 'planejada' && (u.sessoes || []).length ? '#/u/' + id + '/' + u.sessoes[u.sessoes.length - 1].id : null; };
        var branca = us.filter(function (id) { return !(g.resposta(id + '.jl') || '').trim() && ultimaDe(id); })[0];
        s1.appendChild(h('p', { class: 'num' }, n + ' de ' + us.length + ' respondidas.', branca ? ' ' : null,
          branca ? h('a', { href: ultimaDe(branca), 'data-ir': ultimaDe(branca) }, 'Responder a próxima em branco →') : null));
        var ol = h('ol', { class: 'jv-lista cd-viagens jl-lista' });
        cada(us, function (id) {
          var u = resumoU(id), r = (g.resposta(id + '.jl') || '').trim(), t = teo[id];
          var ult = u && (u.sessoes || []).length ? u.sessoes[u.sessoes.length - 1].id : null;
          var rr = g.cadernoTudo().respostas[id + '.jl'];
          var aberta = u && u.estado !== 'planejada' && ult;
          ol.appendChild(h('li', { class: 'jv-it' + (r ? '' : ' vazio'), 'data-dominio': u ? u.dominio : 'lente' },
            h('p', { class: 'jv-u' }, U.glifo(u ? u.dominio : 'lente'), ' ', h('span', null,
              t && t.nome ? h('strong', { class: 'jl-teoria' }, txt(t.nome)) : null, t && t.nome ? ' · ' : null,
              u ? h('a', { href: '#/u/' + id, 'data-ir': '#/u/' + id }, u.n + ' · ' + txt(u.curto || u.titulo)) : txt(id))),
            t && t.pergunta ? h('p', { class: 'jl-perg pequeno fraco' }, txt(t.pergunta)) : null,
            r ? h('p', { class: 'jv-r' }, r) : h('p', { class: 'pequeno fraco' }, aberta ? 'Ainda em branco. ' : 'Unidade ainda não aberta.', aberta ? h('a', { href: '#/u/' + id + '/' + ult, 'data-ir': '#/u/' + id + '/' + ult }, 'Responder na última sessão →') : null),
            r && rr && rr.em ? h('p', { class: 'pequeno fraco' }, dataBR(rr.em)) : null));
        });
        s1.appendChild(ol);
      }
      box.appendChild(s1);
      // 2. "E você?": a oitava linha da tabela caso × lente (u34-boyer.x-<caso>)
      var s2 = h('section', { class: 'cd-sub' }, h('h3', null, 'E você?'));
      var casos = casosLentes();
      var soltos = Object.keys(g.cadernoTudo().respostas).filter(function (k) { return /^u34-boyer\.x-[a-z0-9-]+$/.test(k) && k !== 'u34-boyer.x-volta' && !casos.some(function (c) { return 'u34-boyer.x-' + c.id === k; }); });
      if (!casos.length && !soltos.length) s2.appendChild(h('p', { class: 'fraco' }, 'A tabela dos quatro casos fica na U34, ainda não aberta.'));
      else {
        s2.appendChild(h('p', { class: 'pequeno fraco' }, 'A última linha da tabela caso × lente, na U34: a sua leitura de cada caso, depois das sete. O que você escreve aqui aparece lá, e o contrário.'));
        var gr = h('div', { class: 'cd-evoce' });
        cada(casos, function (c) { gr.appendChild(campoCad('u34-boyer.x-' + c.id, txt(c.nome) + (c.onde ? ' · ' + txt(c.onde) : ''))); });
        cada(soltos, function (k) { gr.appendChild(campoCad(k, k.split('.')[1].slice(2))); });
        s2.appendChild(gr);
      }
      box.appendChild(s2);
      // 3. Do outro lado: o Advogado
      var s3 = h('section', { class: 'cd-sub' }, h('h3', null, 'Do outro lado'));
      var ks = chavesAdvogado(), cad = g.cadernoTudo();
      if (!ks.length) s3.appendChild(h('p', { class: 'fraco' }, 'Nada ainda. No Brincar, o ', h('a', { href: '#/brincar?j=advogado', 'data-ir': 'brincar?j=advogado' }, 'Advogado do outro lado'), ' pede que você defenda a posição de que discorda.'));
      else {
        var ul = h('ul', { class: 'cd-notas cd-adv' });
        cada(ks, function (k) {
          var t = tituloAdvogado(k), esc = g.escolha ? g.escolha(k) : null;
          var marcas = esc && Array.isArray(esc.marcas) ? MARCAS.filter(function (m, i) { return esc.marcas[i]; }) : [];
          ul.appendChild(h('li', { class: 'cd-nota' },
            h('p', { class: 'k' }, t.titulo),
            t.sub ? h('p', { class: 'pequeno' }, t.sub) : null,
            h('p', { class: 'cd-txt' }, cad.respostas[k].texto),
            marcas.length ? h('p', { class: 'pequeno fraco' }, 'Você marcou: ' + marcas.join('; ') + '.') : null,
            h('p', { class: 'pequeno fraco' }, dataBR(cad.respostas[k].em), ' · ', h('a', { href: '#/' + t.ir, 'data-ir': t.ir }, 'abrir no brinquedo'))));
        });
        s3.appendChild(ul);
      }
      box.appendChild(s3);
      // 4. o placar do Troque a lente (sem nota, sem ranking)
      var s4 = h('section', { class: 'cd-sub' }, h('h3', null, 'Troque a lente'));
      var pl = g.ui('troque');
      if (Array.isArray(pl) && pl[0] > 0) s4.appendChild(h('p', null, 'Você viu ', h('strong', { class: 'num' }, String(pl[0])), pl[0] === 1 ? ' trecho e reconheceu a lente de ' : ' trechos e reconheceu a lente de ', h('strong', { class: 'num' }, String(pl[1])), '. Não é nota: é só para você ver o caminho.'));
      else s4.appendChild(h('p', { class: 'fraco' }, 'Ainda nenhum trecho.'));
      s4.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/brincar?j=lente', 'data-ir': 'brincar?j=lente' }, 'Jogar Troque a lente →')));
      box.appendChild(s4);
    }
    pinta();
    var advU = chavesAdvogado().map(function (k) { return k.split('.')[2]; }).filter(function (u, i, l) { return /^u\d/.test(u) && l.indexOf(u) === i; });
    Promise.all([lentesDados(), carregaUnidades(advU)]).then(function () { if (document.body.contains(box)) pinta(); });
  }
  function secFios(corpo) {
    var g = G(), l = g.fiosMeus();
    corpo.appendChild(h('h2', null, 'Seus fios'));
    corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'Ligações que você mesmo fez entre dois pontos do atlas, com o porquê. Ficam só aqui.'));
    if (!l.length) { corpo.appendChild(h('p', { class: 'fraco' }, 'Nenhum ainda. No fim de cada unidade há "Ligue você mesmo".')); return; }
    var ul = h('ul', { class: 'cd-notas' });
    cada(l.slice().reverse(), function (f) {
      ul.appendChild(h('li', { class: 'cd-nota' },
        h('p', null, h('strong', null, nomeNo(f.de) + ' ↔ ' + nomeNo(f.para))),
        f.texto ? h('p', { class: 'cd-txt' }, f.texto) : null,
        h('p', { class: 'pequeno fraco' }, dataBR(f.em), ' · ',
          h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: f.de }, 'caderno'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } }, 'ver no atlas'), ' · ',
          h('button', { type: 'button', class: 'link-bt', onclick: function () { g.apagaFio(f.id); desenha(); } }, 'apagar'))));
    });
    corpo.appendChild(ul);
  }
  function secProgresso(corpo) {
    var g = G(), est = g.estado(), R = A.revisao;
    corpo.appendChild(h('h2', null, 'Progresso'));
    var us = app().unidades ? app().unidades() : [];
    var tab = h('ul', { class: 'cd-prog' });
    cada(us, function (u) {
      var f = est.feitas[u.id], n = f ? f.sessoes.length : 0, tot = (u.sessoes || []).length;
      var b = h('span', { class: 'tr-barra' }, h('span', { class: 'tr-barra-f' }));
      b.firstChild.style.setProperty('width', tot ? Math.round(100 * Math.min(n, tot) / tot) + '%' : '0%');
      tab.appendChild(h('li', { 'data-dominio': u.dominio }, U.glifo(u.dominio), h('span', { class: 'cd-prog-t' }, txt(u.curto || u.titulo)), tot ? b : h('span', { class: 'pequeno fraco' }, 'em preparo'), h('span', { class: 'pequeno num' }, tot ? n + '/' + tot : '')));
    });
    corpo.appendChild(tab);
    var cs = est.cartoes, ks = Object.keys(cs);
    var degraus = [0, 0, 0, 0, 0, 0, 0];
    ks.forEach(function (k) { var d = Math.min(6, cs[k].d || 0); degraus[d]++; });
    var minutos = est.sessoes.reduce(function (a, s) { return a + s[1]; }, 0);
    corpo.appendChild(h('div', { class: 'cd-numeros' },
      h('p', null, h('strong', { class: 'num' }, String(ks.length)), ' cartões na revisão'),
      h('p', null, h('strong', { class: 'num' }, String(minutos)), ' minutos com cronômetro'),
      h('p', null, h('strong', { class: 'num' }, String(g.notas().length)), ' notas'),
      h('p', null, h('strong', { class: 'num' }, String(contaPontos())), ' pontos do atlas lidos'),
      h('p', { class: 'pequeno fraco' }, 'Desde ' + dataBR(est.inicio) + '.')));
    if (ks.length && R) corpo.appendChild(U.tabela('Cartões por degrau', ['Volta em', 'Cartões'], R.INTERVALOS.map(function (d, i) { return [d + (d === 1 ? ' dia' : ' dias'), String(degraus[i])]; })));
  }

  // ---------- guardar e levar ----------
  function baixa(nome, tipo, conteudo) {
    try {
      var url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
      var a = h('a', { href: url, download: nome });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      return true;
    } catch (e) { return false; }
  }
  function textoDoCaderno() {
    var g = G(), cad = g.cadernoTudo(), linhas = ['# Caderno do Aprendiz', '', 'Exportado em ' + dataBR(U.hoje()) + '.', ''];
    var porU = {};
    function poe(u, l) { (porU[u] = porU[u] || []).push(l); }
    cad.notas.forEach(function (n) { poe(n.u || ('p:' + n.p), '- Nota (' + dataBR(n.em) + '): ' + n.texto.replace(/\n+/g, ' ')); });
    Object.keys(cad.apostas).forEach(function (k) { poe(k.split('.')[0], '- Aposta (' + dataBR(cad.apostas[k].em) + '): ' + cad.apostas[k].texto.replace(/\n+/g, ' ')); });
    Object.keys(cad.respostas).forEach(function (k) { if (!/\.lentes-ordem$/.test(k)) poe(k.split('.')[0], '- ' + rotuloChave(k) + ' (' + dataBR(cad.respostas[k].em) + '): ' + cad.respostas[k].texto.replace(/\n+/g, ' ')); });
    Object.keys(porU).forEach(function (u) { linhas.push('## ' + (u === 'brincar' ? 'Brincar' : u.indexOf('p:') === 0 ? nomeNo(u.slice(2)) + ' (ponto do atlas)' : tituloU(u)), ''); linhas.push.apply(linhas, porU[u]); linhas.push(''); });
    var ps = g.pontos ? g.pontos() : {}, lidos = Object.keys(ps).filter(function (k) { return ps[k].lido_em; });
    if (lidos.length) {
      linhas.push('## Pontos lidos', '');
      lidos.sort(function (a, b) { return ps[a].lido_em < ps[b].lido_em ? -1 : 1; }).forEach(function (k) { linhas.push('- ' + nomeNo(k) + ' (' + dataBR(ps[k].lido_em) + ')'); });
      linhas.push('');
    }
    var dp = g.depoisTudo ? g.depoisTudo() : [];
    if (dp.length) { linhas.push('## Para ver depois', ''); dp.forEach(function (k) { linhas.push('- ' + nomeNo(k)); }); linhas.push(''); }
    if (cad.fios_meus.length) {
      linhas.push('## Seus fios', '');
      cad.fios_meus.forEach(function (f) { linhas.push('- ' + nomeNo(f.de) + ' e ' + nomeNo(f.para) + (f.texto ? ': ' + f.texto.replace(/\n+/g, ' ') : '')); });
      linhas.push('');
    }
    return linhas.join('\n');
  }
  function painelGuardar(caixa) {
    var g = G();
    caixa.appendChild(h('h2', null, 'Guardar e levar'));
    if (!g.ok()) caixa.appendChild(h('p', { class: 'aviso' }, 'Neste navegador, o que você faz pode não ficar guardado (aba anônima ou armazenamento bloqueado). Exporte antes de fechar.'));
    caixa.appendChild(h('p', { class: 'pequeno fraco' }, 'Tudo fica só neste aparelho. Para levar para outro, exporte aqui e importe lá.'));
    var st = h('p', { class: 'pequeno', role: 'status' });
    caixa.appendChild(h('div', { class: 'cd-acoes' },
      h('button', { type: 'button', class: 'bt pri', onclick: function () {
        var ok = baixa('aprendiz-' + U.hoje() + '.json', 'application/json', JSON.stringify(g.exporta(), null, 1));
        st.textContent = ok ? 'Arquivo baixado. Guarde num lugar seguro.' : 'Não deu para baixar o arquivo neste navegador.';
      } }, 'Exportar (arquivo)'),
      h('button', { type: 'button', class: 'bt', onclick: function () {
        var ok = baixa('aprendiz-caderno-' + U.hoje() + '.md', 'text/markdown;charset=utf-8', textoDoCaderno());
        st.textContent = ok ? 'Texto baixado.' : 'Não deu para baixar o texto.';
      } }, 'Exportar em texto')));
    caixa.appendChild(st);
    // importar
    var entrada = h('input', { type: 'file', accept: 'application/json,.json', class: 'so-leitor', id: 'cd-arquivo' });
    var imp = h('div', { class: 'cd-imp' });
    entrada.addEventListener('change', function () {
      var f = entrada.files && entrada.files[0];
      U.limpa(imp);
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) { imp.appendChild(h('p', { class: 'aviso' }, 'O arquivo é grande demais para ser um backup do Aprendiz.')); return; }
      var leitor = new FileReader();
      leitor.onload = function () {
        var obj = null;
        try { obj = JSON.parse(String(leitor.result)); } catch (e) { obj = null; }
        var a = obj ? g.analisa(obj) : { ok: false, erro: 'O arquivo não é um JSON.' };
        U.limpa(imp);
        if (!a.ok) { imp.appendChild(h('p', { class: 'aviso' }, a.erro)); return; }
        var r = a.resumo;
        imp.appendChild(h('p', null, 'O arquivo tem: ' + [r.unidades + ' unidades com sessões feitas', (r.pontos || 0) + ' pontos lidos', r.cartoes + ' cartões', r.notas + ' notas', r.apostas + ' apostas', r.respostas + ' respostas', r.fios + ' fios'].join(', ') + '.' + (r.exportado_em ? ' Exportado em ' + dataBR(r.exportado_em) + '.' : '')));
        var trocar = h('button', { type: 'button', class: 'bt' }, 'Substituir tudo');
        var confirma = false;
        trocar.addEventListener('click', function () {
          if (!confirma) { confirma = true; trocar.textContent = 'Toque de novo para substituir'; setTimeout(function () { confirma = false; trocar.textContent = 'Substituir tudo'; }, 4000); return; }
          fim(g.importa(a, 'substituir'));
        });
        function fim(res) {
          U.limpa(imp);
          imp.appendChild(h('p', null, res.ok ? (res.modo === 'substituir' ? 'Substituído.' : 'Juntado: nada do que estava aqui se perdeu.') : 'Não deu para importar.'));
          if (res.ok) imp.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { g.desfaz(); U.limpa(imp); imp.appendChild(h('p', null, 'Desfeito: voltou como estava.')); desenha(); } }, 'Desfazer'));
          entrada.value = '';
          desenha(true);
        }
        imp.appendChild(h('div', { class: 'cd-acoes' },
          h('button', { type: 'button', class: 'bt pri', onclick: function () { fim(g.importa(a, 'juntar')); } }, 'Juntar com o que está aqui'),
          trocar,
          h('button', { type: 'button', class: 'link-bt', onclick: function () { U.limpa(imp); entrada.value = ''; } }, 'Cancelar')));
      };
      leitor.onerror = function () { U.limpa(imp); imp.appendChild(h('p', { class: 'aviso' }, 'Não deu para ler o arquivo.')); };
      leitor.readAsText(f);
    });
    caixa.appendChild(h('div', { class: 'cd-sec' },
      h('p', { class: 'k' }, 'Importar'),
      entrada,
      h('label', { for: 'cd-arquivo', class: 'bt' }, 'Escolher um arquivo .json'),
      h('p', { class: 'pequeno fraco' }, 'Juntar fica com o mais recente de cada coisa e nunca apaga uma nota. Substituir troca tudo pelo arquivo. Os dois têm Desfazer.'),
      imp));
    if (g.temDesfazer()) caixa.appendChild(h('p', { class: 'pequeno' }, h('button', { type: 'button', class: 'link-bt', onclick: function () { g.desfaz(); desenha(); } }, 'Desfazer a última importação ou limpeza')));
    // apagar
    var apaga = h('button', { type: 'button', class: 'bt perigo' }, 'Apagar tudo deste aparelho');
    var armado = false;
    apaga.addEventListener('click', function () {
      if (!armado) { armado = true; apaga.textContent = 'Toque de novo para apagar'; setTimeout(function () { armado = false; apaga.textContent = 'Apagar tudo deste aparelho'; }, 4000); return; }
      g.apagaTudo(); desenha(true); U.anuncia('Apagado. Há um Desfazer no Caderno.');
    });
    caixa.appendChild(h('div', { class: 'cd-sec' }, h('p', { class: 'k' }, 'Começar do zero'), apaga, h('p', { class: 'pequeno fraco' }, 'Apaga sessões, pontos lidos, cartões, notas e respostas. Fica uma cópia para Desfazer.')));
  }

  function desenha() {
    var el = VIVO.el;
    if (!el) return;
    var g = G();
    U.limpa(el);
    if (!g) { el.appendChild(h('div', { class: 'erro-carga' }, h('p', null, 'O caderno não abriu neste navegador.'))); return; }
    var s = secaoAtual();
    var nav = h('nav', { class: 'cd-nav', 'aria-label': 'Partes do caderno' }, h('h1', null, 'Caderno'));
    var cad = g.cadernoTudo();
    var conta = { notas: cad.notas.filter(function (n) { return n.u; }).length, pontos: contaPontos(), respostas: Object.keys(cad.apostas).length + Object.keys(cad.respostas).filter(function (k) { return !/\.lentes-ordem$/.test(k); }).length, viagens: contaViagens(), lentes: contaLentes(), fios: cad.fios_meus.length };
    var ul = h('ul', { class: 'cd-secoes' });
    SECOES.forEach(function (x) {
      ul.appendChild(h('li', null, h('a', { href: '#/caderno?s=' + x.id, class: 'cd-s' + (x.id === s ? ' atual' : ''), 'aria-current': x.id === s ? 'page' : null, onclick: function (ev) { ev.preventDefault(); vai(x.id); } },
        h('span', null, x.rotulo), conta[x.id] != null ? h('span', { class: 'num pequeno fraco' }, String(conta[x.id])) : null)));
    });
    nav.appendChild(ul);
    nav.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/casa', 'data-ir': 'casa' }, 'Lição de casa →')));
    var corpo = h('section', { class: 'cd-corpo leitura-col', 'aria-live': 'off' });
    try {
      if (s === 'notas') secNotas(corpo);
      else if (s === 'pontos') secPontos(corpo);
      else if (s === 'respostas') secRespostas(corpo);
      else if (s === 'viagens') secViagens(corpo);
      else if (s === 'lentes') secLentes(corpo);
      else if (s === 'fios') secFios(corpo);
      else if (s === 'progresso') secProgresso(corpo);
      else painelGuardar(corpo);
    } catch (e) { corpo.appendChild(h('p', { class: 'fraco' }, 'Esta parte do caderno não abriu.')); }
    var lado = h('aside', { class: 'cd-lado', 'aria-label': 'Guardar e levar' });
    if (s !== 'guardar') painelGuardar(lado);
    else secProgresso(lado);
    el.appendChild(h('div', { class: 'cd-grade' + (s === 'guardar' ? ' em-guardar' : '') }, nav, corpo, lado));
  }

  APRENDIZ.modo('caderno', {
    montar: function (el, ctx) {
      VIVO.el = el; VIVO.ctx = ctx;
      desenha();
      if (!VIVO.ouvinte) {
        VIVO.ouvinte = function (ev) { var o = ev.detail && ev.detail.o_que; if ((o === 'importa' || o === 'apaga' || ((o === 'pontos' || o === 'depois') && secaoAtual() === 'pontos')) && VIVO.el && !VIVO.el.hidden) desenha(); };
        window.addEventListener('aprendiz:guarda', VIVO.ouvinte);
      }
    },
    atualizar: function (el, ctx) { VIVO.el = el; VIVO.ctx = ctx; desenha(); if (!VIVO.ouvinte) A.modos.caderno.montar(el, ctx); },
    desmontar: function () { if (VIVO.ouvinte) { window.removeEventListener('aprendiz:guarda', VIVO.ouvinte); VIVO.ouvinte = null; } }
  });
})();
