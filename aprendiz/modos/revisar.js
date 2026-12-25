// Aprendiz: Revisar (#/revisar). Os cartões do dia, um por vez: virar (espaço) e responder
// Esqueci · Quase · Lembrei (1, 2, 3). Degraus de 1, 3, 7, 21, 60, 180 e 365 dias (revisao.js);
// teto de 20 por dia (ajustável), o resto fica para amanhã. No computador: a fila e os próximos
// 30 dias à esquerda, o cartão no meio, o contexto (unidade, lugar, fio) à direita depois de virar.
// Os cartões de um verbete (chave "p.v-<ponto>-c<n>") entram na mesma fila quando a pessoa marca o ponto como lido;
// o cartão vem de dados/v/<ponto>.json e o contexto é o ponto (com o link para a página dele).
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h;

  var NADA = { cartoes: function () { return {}; }, cartao: function () { return null; }, aposta: function () { return null; }, ui: function () { return undefined; } };
  function G() { return A.guarda || NADA; }
  function app() { return A.app || {}; }
  function UI() { return A.unidadeUI || {}; }
  function txt(t) { return t == null ? '' : String(t); }
  function por(l, id) { return (l || []).filter(function (x) { return x && x.id === id; })[0] || null; }

  var S = { el: null, ctx: null, fila: [], i: 0, virado: false, feitos: 0, unidades: {}, pontos: {}, tecla: null, resto: 0, respostas: { lembrei: 0, quase: 0, esqueci: 0 } };

  /** de onde vem a chave: { p: true, id: <ponto>, kid: <id do cartão> } ou { p: false, id: <unidade>, kid } */
  function origem(k) {
    var no = G().pontoDoCartao ? G().pontoDoCartao(k) : null;
    if (k.indexOf('p.') === 0) return { p: true, id: no, kid: k.slice(2) };
    var u = k.split('.')[0];
    return { p: false, id: u, kid: k.slice(u.length + 1) };
  }
  function dominioDe(chave) {
    var o = origem(chave);
    if (o.p) { var n = o.id && app().no ? app().no(o.id) : null; return n ? n.dominio : ''; }
    var r = ((S.ctx && S.ctx.atlas && S.ctx.atlas.unidades) || []).filter(function (x) { return x.id === o.id; })[0];
    return r ? r.dominio : '';
  }
  /** a fonte do cartão: o JSON da unidade ou do verbete (undefined = ainda carregando, null = não veio) */
  function fonteDe(k) { var o = origem(k); return o.p ? (o.id ? S.pontos[o.id] : null) : S.unidades[o.id]; }
  function nomeDe(id, c) {
    var n = app().no ? app().no(id) : null;
    if (n) return n.titulo || id;
    return c && c.outro === id && c.outro_titulo ? c.outro_titulo : id;
  }
  function resumoUnidade(id) { return ((S.ctx && S.ctx.atlas && S.ctx.atlas.unidades) || []).filter(function (x) { return x.id === id; })[0] || null; }

  function novaFila() {
    var R = A.revisao;
    if (!R) { S.fila = []; S.resto = 0; return; }
    var teto = G().ui('teto') || R.TETO;
    var f = R.fila(G().cartoes(), U.hoje(), { teto: teto, dominioDe: dominioDe });
    S.fila = f.fila; S.resto = f.resto; S.i = 0; S.virado = false; S.feitos = 0;
    S.respostas = { lembrei: 0, quase: 0, esqueci: 0 };
  }
  function carregaUnidades() {
    var ids = [], ps = [];
    S.fila.forEach(function (k) {
      var o = origem(k);
      if (o.p) { if (o.id && ps.indexOf(o.id) < 0 && !S.pontos[o.id]) ps.push(o.id); else if (!o.id) S.pontos[''] = null; }
      else if (ids.indexOf(o.id) < 0 && !S.unidades[o.id]) ids.push(o.id);
    });
    return Promise.all(ids.map(function (u) { return A.dados('u/' + u).then(function (d) { S.unidades[u] = d; }, function () { S.unidades[u] = null; }); })
      .concat(ps.map(function (p) { return A.dados('v/' + p).then(function (d) { S.pontos[p] = d; }, function () { S.pontos[p] = null; }); })));
  }

  /** nenhum cartão guardado ainda (a primeira vez): a tela explica, em vez de mostrar gráfico, limite e teclas sem dado */
  function semCartoes() { try { return Object.keys(G().cartoes() || {}).length === 0; } catch (e) { return true; } }

  function colFila() {
    var R = A.revisao, col = h('aside', { class: 'rv-fila', 'aria-label': 'A fila de hoje' });
    var tot = S.fila.length;
    col.appendChild(h('h1', null, 'Revisar'));
    if (semCartoes()) return col;
    col.appendChild(h('p', { class: 'rv-hoje num' }, tot ? 'Hoje: ' + Math.min(S.i + (S.i < tot ? 1 : 0), tot) + ' de ' + tot : 'Hoje: nada'));
    var barra = h('div', { class: 'rv-barra', 'aria-hidden': 'true' });
    S.fila.forEach(function (k, j) { barra.appendChild(h('span', { class: 'rv-b' + (j < S.i ? ' feito' : j === S.i ? ' agora' : '') })); });
    if (tot) col.appendChild(barra);
    if (S.resto) col.appendChild(h('p', { class: 'pequeno fraco' }, S.resto + ' ficaram para amanhã, sem pressa.'));
    if (R) {
      var prev = R.previsao(G().cartoes(), U.hoje(), 30), max = Math.max.apply(null, prev.concat([1]));
      var bars = h('div', { class: 'rv-30', role: 'img', 'aria-label': 'Cartões nos próximos 30 dias: ' + prev.reduce(function (a, b) { return a + b; }, 0) });
      prev.forEach(function (n, j) { var b = h('span', { class: 'rv-30-b' + (j === 0 ? ' hoje' : '') }); b.style.setProperty('height', (n ? Math.max(4, Math.round(44 * n / max)) : 2) + 'px'); bars.appendChild(b); });
      col.appendChild(h('div', { class: 'rv-sec' }, h('p', { class: 'k' }, 'Próximos 30 dias'), bars,
        U.tabela('Ver por dia', ['Dia', 'Cartões'], prev.map(function (n, j) { return [j === 0 ? 'hoje' : '+' + j, String(n)]; }).filter(function (l) { return l[1] !== '0'; }))));
      var porDom = {};
      S.fila.forEach(function (k) { var d = dominioDe(k) || 'outro'; porDom[d] = (porDom[d] || 0) + 1; });
      var dl = h('ul', { class: 'rv-dom' });
      Object.keys(porDom).forEach(function (d) { var dom = app().dominio ? app().dominio(d) : null; dl.appendChild(h('li', { 'data-dominio': d }, U.glifo(d), ' ', (dom ? dom.nome : d) + ': ' + porDom[d])); });
      if (tot) col.appendChild(h('div', { class: 'rv-sec' }, h('p', { class: 'k' }, 'Por domínio'), dl));
    }
    var teto = G().ui('teto') || 20;
    col.appendChild(h('div', { class: 'rv-sec' }, h('p', { class: 'k' }, 'Cartões por dia, no máximo'),
      U.botoes([{ id: 10, rotulo: '10' }, { id: 20, rotulo: '20' }, { id: 30, rotulo: '30' }], teto, function (n) { G().ui('teto', n); novaFila(); comeca(); }, 'Teto por dia')));
    col.appendChild(h('p', { class: 'pequeno fraco' }, 'Teclado: espaço vira; 1 esqueci, 2 quase, 3 lembrei.'));
    return col;
  }

  function frente(k, def, u) {
    var C = { u: u, atlas: S.ctx.atlas };
    var el = h('div', { class: 'rv-frente' });
    if (def.tipo === 'pergunta' || def.tipo === 'onde') el.appendChild(h('p', { class: 'rv-q' }, txt(def.frente)));
    else if (def.tipo === 'conexao') {
      var c = por(u.conexoes, def.conexao);
      var liga = c && u.no && UI().comPrep ? 'O que liga ' + UI().comPrep('', nomeDe(c.de, c)) + ' ' + UI().comPrep('a', nomeDe(c.para, c)) + '?' : null;
      el.appendChild(h('p', { class: 'rv-q' }, c ? (liga || (UI().oQueLiga ? UI().oQueLiga(c.de, c.para) : 'O que liga ' + nomeDe(c.de, c) + ' a ' + nomeDe(c.para, c) + '?')) : (u.no ? 'Uma ligação deste ponto.' : 'Uma conexão desta unidade.')));
    } else if (def.tipo === 'principio') {
      var p = por(u.principios, def.principio);
      el.appendChild(h('p', { class: 'rv-pr' }, p ? '"' + txt(p.texto) + '"' : ''));
      el.appendChild(h('p', { class: 'rv-q' }, 'Qual é a melhor objeção a isto?'));
    }
    if (def.img && u.midias && UI().foto) { var f = UI().foto(por(u.midias.imagens, def.img)); if (f) el.appendChild(f); }
    return el;
  }
  function verso(k, def, u) {
    var C = { u: u, atlas: S.ctx.atlas };
    var el = h('div', { class: 'rv-verso' });
    if (def.tipo === 'pergunta') el.appendChild(h('p', { class: 'rv-r' }, txt(def.verso)));
    else if (def.tipo === 'onde') {
      var n = app().no ? app().no(def.no) : null;
      if (n) el.appendChild(h('div', { class: 'rv-r' }, h('p', null, h('strong', null, txt(n.lugar))), h('p', { class: 'pequeno' }, txt(n.titulo) + ' · ' + txt(n.quando_txt)), n.resumo ? h('p', { class: 'pequeno fraco' }, txt(n.resumo)) : null));
    } else if (def.tipo === 'conexao') {
      var c = por(u.conexoes, def.conexao);
      if (c && u.no) el.appendChild(conexaoDoPonto(c));
      else if (c && UI().conexaoCartao) el.appendChild(h('ul', { class: 'cxs' }, UI().conexaoCartao(c, C, { semPuxar: true })));
    } else if (def.tipo === 'principio') {
      var p = por(u.principios, def.principio);
      if (p) el.appendChild(h('div', { class: 'rv-r' }, h('p', null, txt(p.objecao)), p.origem ? h('p', { class: 'pequeno fraco' }, 'O princípio vem de: ' + txt(p.origem)) : null));
    }
    return el;
  }
  /** a ligação de um verbete no verso: o título, o texto, a leitura do Aprendiz e, se o outro ponto ainda não chegou, isso */
  function conexaoDoPonto(c) {
    var t = S.ctx.atlas && S.ctx.atlas.tipos_conexao && S.ctx.atlas.tipos_conexao[c.tipo];
    return h('ul', { class: 'cxs' }, h('li', { class: 'cx' + (c.base === 'leitura' ? ' leitura' : '') },
      h('p', { class: 'cx-tipo' }, UI().traco ? UI().traco(c.tipo, S.ctx.atlas) : null, h('span', null, t ? t.nome : txt(c.tipo)),
        c.base === 'leitura' ? h('span', { class: 'selo leitura' }, 'leitura do Aprendiz') : null),
      h('h4', { class: 'cx-t' }, txt(c.titulo)),
      h('p', { class: 'cx-nos' }, nomeDe(c.de, c), c.dirigida ? ' → ' : ' ↔ ', nomeDe(c.para, c)),
      c.texto ? h('p', null, txt(c.texto)) : null,
      c.pendente ? h('p', { class: 'pequeno fraco' }, 'O outro ponto ainda está por abrir no atlas.') : null));
  }
  function contextoPonto(k, def, v) {
    var col = h('aside', { class: 'rv-contexto', 'aria-label': 'De onde vem este cartão' });
    if (!S.virado || !v) { col.appendChild(h('p', { class: 'pequeno fraco' }, 'O contexto aparece depois de virar.')); return col; }
    var n = app().no ? app().no(v.no) : null;
    col.appendChild(h('p', { class: 'k' }, 'De onde vem'));
    col.appendChild(h('p', { 'data-dominio': n ? n.dominio : null }, n ? U.glifo(n.dominio) : null, ' ', h('a', { href: '#/p/' + v.no, 'data-ir': '#/p/' + v.no }, n ? txt(n.titulo) : v.no)));
    if (n) col.appendChild(h('p', { class: 'pequeno fraco' }, [n.lugar, n.quando_txt].filter(Boolean).join(' · ')));
    var no = def.tipo === 'onde' && def.no ? def.no : v.no;
    var acoes = h('p', { class: 'rv-ctx-acoes' }, h('a', { class: 'link-bt', href: '#/p/' + v.no, 'data-ir': '#/p/' + v.no }, 'Reler o ponto →'));
    if (no) {
      var mapa = h('div', { class: 'rv-mapa' });
      A.vigiaPeca(mapa, 'mapa-mundo', { nos: [no], recorte: 'mundo' }, { atlas: S.ctx.atlas, verbete: v });
      col.appendChild(mapa);
      acoes.appendChild(h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: no }, 'revisar'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } }, 'Ver no atlas →'));
    }
    col.appendChild(acoes);
    return col;
  }
  function contexto(k, def, u) {
    if (u && u.no) return contextoPonto(k, def, u);
    var col = h('aside', { class: 'rv-contexto', 'aria-label': 'De onde vem este cartão' });
    if (!S.virado || !u) { col.appendChild(h('p', { class: 'pequeno fraco' }, 'O contexto aparece depois de virar.')); return col; }
    var r = resumoUnidade(u.id);
    col.appendChild(h('p', { class: 'k' }, 'De onde vem'));
    col.appendChild(h('p', { 'data-dominio': u.dominio }, U.glifo(u.dominio), ' ', h('a', { href: '#/u/' + u.id, 'data-ir': '#/u/' + u.id }, txt(u.titulo))));
    if (r && r.ancora) col.appendChild(h('p', { class: 'pequeno fraco' }, [r.ancora.lugar, r.ancora.quando_txt].filter(Boolean).join(' · ')));
    var no = def.tipo === 'onde' ? def.no : (u.ancora && u.ancora.no);
    if (no) {
      var mapa = h('div', { class: 'rv-mapa' });
      A.vigiaPeca(mapa, 'mapa-mundo', { nos: [no], recorte: 'mundo' }, { atlas: S.ctx.atlas, unidade: u });
      col.appendChild(mapa);
      col.appendChild(h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: no }, 'revisar'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } }, 'Ver no atlas →'));
    }
    if (def.tipo === 'conexao') {
      var c = por(u.conexoes, def.conexao);
      if (c) col.appendChild(h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: c.de }, 'revisar'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } }, 'Puxar este fio →'));
    }
    return col;
  }

  function responde(r) {
    var R = A.revisao, k = S.fila[S.i];
    if (!R || !k) return;
    var c = G().cartao(k);
    if (c) { try { G().cartao(k, R.responde(c, r, U.hoje())); } catch (e) { /* cartão estragado: segue */ } }
    S.respostas[r] = (S.respostas[r] || 0) + 1;
    S.i++; S.virado = false; S.feitos++;
    U.anuncia(r === 'lembrei' ? 'Lembrei. Volta mais tarde.' : r === 'quase' ? 'Quase. Volta no mesmo intervalo.' : 'Esqueci. Volta amanhã.');
    desenha(true);
  }

  // ---------- a primeira vez: o que são os cartões, com um de exemplo ----------
  // O exemplo é um cartão de verdade da primeira unidade (uma pergunta), só para mostrar: virar não conta na revisão.
  var EXEMPLO = { pronto: false, def: null };
  function pegaExemplo() {
    if (EXEMPLO.pronto || EXEMPLO.pedindo) return;
    var us = app().unidades ? app().unidades() : [];
    var u = us[0];
    if (!u || !A.dados) { EXEMPLO.pronto = true; return; }
    EXEMPLO.pedindo = true;
    A.dados('u/' + u.id).then(function (d) {
      var ks = ((d && d.cartoes) || []).filter(function (c) { return c && c.tipo === 'pergunta' && c.frente && c.verso; });
      ks.sort(function (a, b) { return txt(a.verso).length - txt(b.verso).length; });
      EXEMPLO.def = ks[0] ? { frente: txt(ks[0].frente), verso: txt(ks[0].verso), de: txt(d.curto || d.titulo), dominio: d.dominio } : null;
      EXEMPLO.pronto = true; EXEMPLO.pedindo = false;
      if (S.el && !S.el.hidden && semCartoes()) desenha(false);
    }, function () { EXEMPLO.pronto = true; EXEMPLO.pedindo = false; if (S.el && !S.el.hidden && semCartoes()) desenha(false); });
  }
  function colExplica() {
    var col = h('section', { class: 'rv-centro rv-ola', 'aria-labelledby': 'rv-ola-t' });
    col.appendChild(h('h2', { id: 'rv-ola-t' }, 'Ainda não há cartões'));
    // os cartões entram no fim de uma unidade (ou quando a pessoa pede, no bloco dos cartões) e ao marcar um ponto como lido
    col.appendChild(h('p', null, 'Quando você termina uma unidade ou marca um ponto do atlas como lido, o Aprendiz guarda perguntas curtas sobre o que você leu. Elas voltam aqui em 1, 3, 7, 21, 60, 180 e 365 dias, para você não esquecer.'));
    // os degraus, desenhados: cada vez que você lembra, o cartão sobe um
    var ints = (A.revisao && A.revisao.INTERVALOS) || [1, 3, 7, 21, 60, 180, 365];
    var ol = h('ol', { class: 'rv-degraus', 'aria-label': 'Os degraus: depois de quantos dias o cartão volta' });
    ints.forEach(function (d) { ol.appendChild(h('li', null, h('strong', { class: 'num' }, String(d)), h('span', { class: 'pequeno' }, d === 1 ? 'dia' : 'dias'))); });
    col.appendChild(ol);
    col.appendChild(h('p', null, 'Você vira o cartão e diz como foi. Lembrei: ele sobe um degrau. Quase: fica no mesmo. Esqueci: volta amanhã.'));
    col.appendChild(h('div', { class: 'rv-bts rv-ola-bts' },
      h('a', { class: 'bt pri', href: '#/trilha', 'data-ir': 'trilha' }, 'Começar pela trilha'),
      h('button', { type: 'button', class: 'bt', onclick: function () { try { if (app().abreBusca) app().abreBusca(); } catch (e) { /* nada */ } } }, 'Procurar um nome')));
    return col;
  }
  function colExemplo() {
    pegaExemplo();
    var col = h('aside', { class: 'rv-exemplo', 'aria-label': 'Um cartão de exemplo' });
    var d = EXEMPLO.def;
    if (!EXEMPLO.pronto) { col.appendChild(h('p', { class: 'carregando-app' }, 'Carregando o exemplo…')); return col; }
    var frente = d ? d.frente : 'Uma pergunta curta sobre o que você leu.';
    var resp = d ? d.verso : 'A resposta, para você ver se lembrou.';
    var card = h('article', { class: 'rv-cartao rv-ex-cartao cartao', 'data-dominio': d && d.dominio ? d.dominio : null });
    card.appendChild(h('p', { class: 'k' }, d && d.dominio ? U.glifo(d.dominio) : null, d && d.dominio ? ' ' : null, 'Exemplo' + (d && d.de ? ' · ' + d.de : '')));
    card.appendChild(h('p', { class: 'rv-q' }, frente));
    var verso = h('div', { class: 'rv-verso', id: 'rv-ex-verso', hidden: true }, h('p', { class: 'rv-r' }, resp));
    card.appendChild(verso);
    var bt = h('button', { type: 'button', class: 'bt pri rv-ex-virar', 'aria-controls': 'rv-ex-verso', 'aria-expanded': 'false' }, 'Virar');
    bt.addEventListener('click', function () {
      try {
        var abre = verso.hidden;
        verso.hidden = !abre;
        bt.setAttribute('aria-expanded', abre ? 'true' : 'false');
        bt.textContent = abre ? 'Virar de volta' : 'Virar';
      } catch (e) { /* nada */ }
    });
    card.appendChild(h('div', { class: 'rv-bts' }, bt));
    card.appendChild(h('p', { class: 'pequeno fraco' }, 'Só um exemplo: virar aqui não conta na revisão. Nos cartões de verdade, depois de virar, você diz se esqueceu, quase lembrou ou lembrou.'));
    col.appendChild(card);
    return col;
  }

  function colCartao() {
    var col = h('section', { class: 'rv-centro', 'aria-label': 'O cartão' });
    var k = S.fila[S.i];
    if (!S.fila.length) {
      if (semCartoes()) return colExplica();
      col.appendChild(h('div', { class: 'rv-vazio cartao' },
        h('h2', null, 'Nada para rever hoje'),
        h('p', null, 'Os próximos aparecem nos dias marcados ao lado.'),
        h('a', { class: 'bt', href: '#/trilha', 'data-ir': 'trilha' }, 'Ir para a trilha')));
      return col;
    }
    if (!k) {
      var rs = S.respostas;
      col.appendChild(h('div', { class: 'rv-vazio cartao' },
        h('h2', null, 'Pronto por hoje'),
        h('p', null, S.feitos + (S.feitos === 1 ? ' cartão revisto' : ' cartões revistos') + ': ' + rs.lembrei + ' lembrei, ' + rs.quase + ' quase, ' + rs.esqueci + ' esqueci.'),
        S.resto ? h('p', { class: 'pequeno fraco' }, S.resto + ' ficaram para amanhã.') : null,
        h('a', { class: 'bt', href: '#/trilha', 'data-ir': 'trilha' }, 'Voltar à trilha')));
      return col;
    }
    var og = origem(k), uid = og.id, kid = og.kid;
    var u = fonteDe(k);
    if (u === undefined) { col.appendChild(h('p', { class: 'carregando-app' }, 'Carregando o cartão…')); return col; }
    var def = u ? por(u.cartoes, kid) : null;
    var tipos = (S.ctx.atlas && S.ctx.atlas.tipos_cartao) || {};
    var noP = og.p && app().no ? app().no(uid) : null;
    var dom = og.p ? (noP ? noP.dominio : null) : (u ? u.dominio : null);
    var card = h('article', { class: 'rv-cartao cartao', tabindex: '-1', 'data-dominio': dom });
    if (!def) {
      card.appendChild(h('p', null, og.p ? 'Este cartão saiu do ponto (ou o ponto não carregou).' : 'Este cartão saiu da unidade (ou ela não carregou).'));
      card.appendChild(h('div', { class: 'rv-bts' },
        h('button', { type: 'button', class: 'bt', onclick: function () { G().cartao(k, null); S.fila.splice(S.i, 1); desenha(true); } }, 'Tirar da revisão'),
        h('button', { type: 'button', class: 'bt', onclick: function () { S.i++; desenha(true); } }, 'Pular')));
      col.appendChild(card);
      return col;
    }
    card.appendChild(h('p', { class: 'k' }, U.glifo(dom), ' ', (tipos[def.tipo] || def.tipo) + ' · ' + (og.p ? (noP ? txt(noP.curto || noP.titulo) : uid) : txt(u.curto || u.titulo))));
    if (def.tipo === 'sua-resposta') {
      var ap = G().aposta(uid + '.' + def.aposta);
      var bloco = null;
      (u.sessoes || []).forEach(function (s) { (s.blocos || []).forEach(function (b) { if (b.t === 'aposta' && b.id === def.aposta) bloco = b; }); });
      if (bloco) card.appendChild(h('p', { class: 'rv-q' }, txt(bloco.pergunta)));
      if (ap && ap.texto) {
        card.appendChild(h('p', { class: 'pequeno fraco' }, 'Em ' + (UI().dataBR ? UI().dataBR(ap.em) : ap.em) + ' você escreveu:'));
        card.appendChild(h('blockquote', { class: 'minha' }, h('p', null, ap.texto)));
        card.appendChild(h('p', null, 'Ainda concorda? O que você diria hoje?'));
        if (UI().campo) card.appendChild(UI().campo({ chave: uid + '.' + def.aposta + '.' + U.hoje(), linhas: 3 }));
      } else card.appendChild(h('p', { class: 'fraco' }, 'Você não apostou na porta desta unidade. A aposta está na primeira sessão.'));
      card.appendChild(h('div', { class: 'rv-bts' }, h('button', { type: 'button', class: 'bt pri', onclick: function () { responde('lembrei'); } }, 'Seguir')));
      col.appendChild(card);
      return col;
    }
    card.appendChild(frente(k, def, u));
    if (!S.virado) {
      card.appendChild(h('div', { class: 'rv-bts' }, h('button', { type: 'button', class: 'bt pri rv-virar', onclick: function () { S.virado = true; desenha(true); } }, 'Virar', h('kbd', null, 'espaço'))));
    } else {
      card.appendChild(verso(k, def, u));
      card.appendChild(h('div', { class: 'rv-bts rv-tres', role: 'group', 'aria-label': 'Como foi?' },
        h('button', { type: 'button', class: 'bt', onclick: function () { responde('esqueci'); } }, h('kbd', null, '1'), 'Esqueci'),
        h('button', { type: 'button', class: 'bt', onclick: function () { responde('quase'); } }, h('kbd', null, '2'), 'Quase'),
        h('button', { type: 'button', class: 'bt pri', onclick: function () { responde('lembrei'); } }, h('kbd', null, '3'), 'Lembrei')));
    }
    col.appendChild(card);
    return col;
  }

  function desenha(focar) {
    var el = S.el;
    if (!el) return;
    U.limpa(el);
    var k = S.fila[S.i], u = k ? fonteDe(k) : null;
    var def = u && k ? por(u.cartoes, origem(k).kid) : null;
    // sem nenhum cartão guardado: o título, a explicação e um cartão de exemplo (no computador, lado a lado)
    if (!S.fila.length && semCartoes()) { el.appendChild(h('div', { class: 'rv-grade vazia' }, colFila(), colCartao(), colExemplo())); return; }
    el.appendChild(h('div', { class: 'rv-grade' }, colFila(), colCartao(), def ? contexto(k, def, u) : h('aside', { class: 'rv-contexto' })));
    if (focar) {
      var b = el.querySelector('.rv-cartao') || el.querySelector('.rv-centro .bt');
      if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    }
  }
  function comeca() {
    novaFila();
    desenha(false);
    carregaUnidades().then(function () { desenha(false); });
  }

  APRENDIZ.modo('revisar', {
    montar: function (el, ctx) {
      S.el = el; S.ctx = ctx;
      comeca();
      if (!S.tecla) {
        S.tecla = function (ev) {
          if (!S.el || S.el.hidden || ev.ctrlKey || ev.metaKey || ev.altKey || ev.defaultPrevented) return;
          // com o visor ou uma sobretela (o Mais) por cima, as teclas são deles, não do cartão de trás
          if (A.visor && A.visor.aberto && A.visor.aberto()) return;
          var t = ev.target;
          if (t && t.closest && t.closest('dialog, .sobretela')) return;
          var a = document.activeElement;
          if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
          if (!S.fila[S.i]) return;
          if (ev.key === ' ' && !S.virado) { ev.preventDefault(); S.virado = true; desenha(true); }
          else if (S.virado && (ev.key === '1' || ev.key === '2' || ev.key === '3')) { ev.preventDefault(); responde(['esqueci', 'quase', 'lembrei'][+ev.key - 1]); }
        };
        document.addEventListener('keydown', S.tecla);
      }
      // os primeiros cartões entraram com o Revisar à vista (no computador, de base, com um ponto aberto ao lado):
      // a tela vazia, com o exemplo, dá lugar à fila. Só quando a tela vazia está à mostra, para não mexer na revisão.
      if (!S.guarda) {
        S.guarda = function (ev) {
          try {
            var q = ev && ev.detail && ev.detail.o_que;
            if (q !== 'cartoes' && q !== 'pontos' && q !== 'importa' && q !== 'apaga') return;
            if (!S.el || S.el.hidden || !S.el.isConnected || S.fila.length) return;
            comeca();
          } catch (e) { /* nada */ }
        };
        window.addEventListener('aprendiz:guarda', S.guarda);
      }
    },
    atualizar: function (el, ctx) { A.modos.revisar.montar(el, ctx); },
    desmontar: function () {
      if (S.tecla) { document.removeEventListener('keydown', S.tecla); S.tecla = null; }
      if (S.guarda) { window.removeEventListener('aprendiz:guarda', S.guarda); S.guarda = null; }
    }
  });
})();
