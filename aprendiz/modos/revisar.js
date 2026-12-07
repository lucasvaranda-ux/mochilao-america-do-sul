// Aprendiz: Revisar (#/revisar). Os cartões do dia, um por vez: virar (espaço) e responder
// Esqueci · Quase · Lembrei (1, 2, 3). Degraus de 1, 3, 7, 21, 60, 180 e 365 dias (revisao.js);
// teto de 20 por dia (ajustável), o resto fica para amanhã. No computador: a fila e os próximos
// 30 dias à esquerda, o cartão no meio, o contexto (unidade, lugar, fio) à direita depois de virar.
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

  var S = { el: null, ctx: null, fila: [], i: 0, virado: false, feitos: 0, unidades: {}, tecla: null, resto: 0, respostas: { lembrei: 0, quase: 0, esqueci: 0 } };

  function dominioDe(chave) {
    var u = chave.split('.')[0];
    var r = ((S.ctx && S.ctx.atlas && S.ctx.atlas.unidades) || []).filter(function (x) { return x.id === u; })[0];
    return r ? r.dominio : '';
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
    var ids = [];
    S.fila.forEach(function (k) { var u = k.split('.')[0]; if (ids.indexOf(u) < 0 && !S.unidades[u]) ids.push(u); });
    return Promise.all(ids.map(function (u) { return A.dados('u/' + u).then(function (d) { S.unidades[u] = d; }, function () { S.unidades[u] = null; }); }));
  }

  function colFila() {
    var R = A.revisao, col = h('aside', { class: 'rv-fila', 'aria-label': 'A fila de hoje' });
    var tot = S.fila.length;
    col.appendChild(h('h1', null, 'Revisar'));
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
      el.appendChild(h('p', { class: 'rv-q' }, c ? (UI().oQueLiga ? UI().oQueLiga(c.de, c.para) : 'O que liga ' + UI().nomeNo(c.de) + ' a ' + UI().nomeNo(c.para) + '?') : 'Uma conexão desta unidade.'));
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
      if (c && UI().conexaoCartao) el.appendChild(h('ul', { class: 'cxs' }, UI().conexaoCartao(c, C, { semPuxar: true })));
    } else if (def.tipo === 'principio') {
      var p = por(u.principios, def.principio);
      if (p) el.appendChild(h('div', { class: 'rv-r' }, h('p', null, txt(p.objecao)), p.origem ? h('p', { class: 'pequeno fraco' }, 'O princípio vem de: ' + txt(p.origem)) : null));
    }
    return el;
  }
  function contexto(k, def, u) {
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

  function colCartao() {
    var col = h('section', { class: 'rv-centro', 'aria-label': 'O cartão' });
    var k = S.fila[S.i];
    if (!S.fila.length) {
      var tem = Object.keys(G().cartoes()).length;
      col.appendChild(h('div', { class: 'rv-vazio cartao' },
        h('h2', null, tem ? 'Nada para rever hoje' : 'Ainda não há cartões'),
        h('p', null, tem ? 'Os próximos aparecem nos dias marcados ao lado.' : 'Os cartões entram quando você termina uma unidade (ou pede no fim dela). Eles voltam em 1, 3, 7, 21, 60, 180 e 365 dias.'),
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
    var uid = k.split('.')[0], kid = k.slice(uid.length + 1);
    var u = S.unidades[uid];
    if (u === undefined) { col.appendChild(h('p', { class: 'carregando-app' }, 'Carregando o cartão…')); return col; }
    var def = u ? por(u.cartoes, kid) : null;
    var tipos = (S.ctx.atlas && S.ctx.atlas.tipos_cartao) || {};
    var card = h('article', { class: 'rv-cartao cartao', tabindex: '-1', 'data-dominio': u ? u.dominio : null });
    if (!def) {
      card.appendChild(h('p', null, 'Este cartão saiu da unidade (ou ela não carregou).'));
      card.appendChild(h('div', { class: 'rv-bts' },
        h('button', { type: 'button', class: 'bt', onclick: function () { G().cartao(k, null); S.fila.splice(S.i, 1); desenha(true); } }, 'Tirar da revisão'),
        h('button', { type: 'button', class: 'bt', onclick: function () { S.i++; desenha(true); } }, 'Pular')));
      col.appendChild(card);
      return col;
    }
    card.appendChild(h('p', { class: 'k' }, U.glifo(u.dominio), ' ', (tipos[def.tipo] || def.tipo) + ' · ' + txt(u.curto || u.titulo)));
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
    var k = S.fila[S.i], uid = k ? k.split('.')[0] : null, u = uid ? S.unidades[uid] : null;
    var def = u && k ? por(u.cartoes, k.slice(uid.length + 1)) : null;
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
          var a = document.activeElement;
          if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
          if (!S.fila[S.i]) return;
          if (ev.key === ' ' && !S.virado) { ev.preventDefault(); S.virado = true; desenha(true); }
          else if (S.virado && (ev.key === '1' || ev.key === '2' || ev.key === '3')) { ev.preventDefault(); responde(['esqueci', 'quase', 'lembrei'][+ev.key - 1]); }
        };
        document.addEventListener('keydown', S.tecla);
      }
    },
    atualizar: function (el, ctx) { A.modos.revisar.montar(el, ctx); },
    desmontar: function () { if (S.tecla) { document.removeEventListener('keydown', S.tecla); S.tecla = null; } }
  });
})();
