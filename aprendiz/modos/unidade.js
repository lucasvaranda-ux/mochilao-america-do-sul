// Aprendiz: a unidade aberta (#/u/<unidade>[/<sessão>]). No celular, tela inteira; no computador,
// painel ao lado da lista (com "Tela cheia" para ler em colunas), margem viva que acompanha a leitura.
// Sessões: porta, chão, ideias, lição de casa, debate, mão na massa, fios. Blocos: texto, foto, olhe,
// peca, citacao, video, filme, livro, aposta, jogo, lentes, debate, exercicio, enquanto, fios.
// Toda afirmação mostra fonte e grau (como no Egito). Vídeo: cartão nosso; nada do YouTube antes do toque.
// Publica APRENDIZ.unidadeUI (cartaz, capa, filme, livro, debate, vídeo, grau...) para a Lição de casa e a Revisão.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var A = window.APRENDIZ, U = A.util, h = U.h, doc = document;

  var NADA = { resposta: function () { return null; }, aposta: function () { return null; }, notas: function () { return []; }, nota: function () {}, apagaNota: function () {}, feitas: function () { return {}; }, marcaSessao: function () {}, fimUnidade: function () {}, casa: function () { return null; }, cartao: function () { return null; }, entraCartoes: function () { return 0; }, fiosMeus: function () { return []; }, fioMeu: function () { return null; }, apagaFio: function () {}, ui: function () { return undefined; } };
  function G() { return A.guarda || NADA; }
  function app() { return A.app || {}; }
  function tem(o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); }
  function por(lista, id) { return (lista || []).filter(function (x) { return x && x.id === id; })[0] || null; }
  function txt(t) { return t == null ? '' : String(t); }
  function dataBR(d) {
    if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(d)) return '';
    var p = d.slice(0, 10).split('-').map(Number);
    try { return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d.slice(0, 10); }
  }
  function tempo(s) {
    s = Math.max(0, Math.round(+s || 0));
    var hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return (hh ? hh + ':' + String(mm).padStart(2, '0') : String(mm)) + ':' + String(ss).padStart(2, '0');
  }
  function nomeNo(id) { var n = app().no ? app().no(id) : null; return n ? (n.titulo || n.curto || id) : id; }
  // título com artigo depois de preposição: "a O Zohar" vira "ao Zohar", "de A Regra" vira "da Regra"; sem preposição, o artigo fica minúsculo
  var CONTRAI = { de: { o: 'do', a: 'da', os: 'dos', as: 'das' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' }, em: { o: 'no', a: 'na', os: 'nos', as: 'nas' }, por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas' } };
  function comPrep(prep, t) {
    t = txt(t); var m = /^(O|A|Os|As) (\S.*)$/.exec(t);
    if (!m) return prep ? prep + ' ' + t : t;
    var art = m[1].toLowerCase();
    return (prep ? (CONTRAI[prep] ? CONTRAI[prep][art] : prep + ' ' + art) : art) + ' ' + m[2];
  }
  function oQueLiga(de, para) { return 'O que liga ' + comPrep('', nomeNo(de)) + ' ' + comPrep('a', nomeNo(para)) + '?'; }
  function cada(lista, fn) { (lista || []).forEach(function (x, i) { try { fn(x, i); } catch (e) { if (window.console) console.warn('unidade: item', e); } }); }

  // ---------- grau, fonte, afirmação ----------
  var ROT_GRAU = { media: 'conferido em parte', baixa: 'de memória, sem fonte conferida' };
  function grau(o, atlas) {
    if (!o || !o.certeza || o.certeza === 'alta') return null;
    var g = atlas && atlas.graus && atlas.graus[o.certeza];
    var rot = (g && g.rotulo) || ROT_GRAU[o.certeza] || o.certeza;
    return h('span', { class: 'grau' }, h('span', { class: 'selo ' + (o.certeza === 'media' ? 'media' : 'baixa') }, rot), o.ressalva ? h('span', { class: 'ressalva' }, ' ' + o.ressalva) : null);
  }
  function fonteDe(u, id) { return por(u && u.fontes, id); }
  function linkFonte(f) {
    if (!f) return null;
    var extra = [f.autor, f.ano].filter(Boolean).join(', ');
    return h('span', { class: 'fonte-l' }, U.link(txt(f.titulo), f.url), extra ? ' (' + extra + ')' : '');
  }
  function rotuloTipo(a, atlas) {
    var t = atlas && atlas.tipos_afirmacao && atlas.tipos_afirmacao[a.tipo];
    if (a.tipo === 'leitura') return 'Leitura' + (a.de_quem ? ' · ' + a.de_quem : '');
    if (a.tipo === 'tradicao') return 'A tradição conta' + (a.de_quem ? ' · ' + a.de_quem : '');
    if (a.tipo === 'disputa') return 'Em discussão' + (a.de_quem ? ' · ' + a.de_quem : '');
    return t && t.nome ? t.nome : '';
  }
  function afirmacao(a, C) {
    var f = fonteDe(C.u, a.fonte);
    var li = h('li', { class: 'afm afm-' + txt(a.tipo) },
      a.tipo && a.tipo !== 'fato' ? h('span', { class: 'selo leitura afm-tipo' }, rotuloTipo(a, C.atlas)) : null,
      h('span', { class: 'afm-txt' }, txt(a.texto)));
    if (Array.isArray(a.lados) && a.lados.length) {
      var ul = h('ul', { class: 'afm-lados' });
      cada(a.lados, function (l) {
        var fl = fonteDe(C.u, l.fonte);
        ul.appendChild(h('li', null, h('strong', null, txt(l.de_quem) + ': '), txt(l.texto), fl ? h('span', { class: 'afm-fonte' }, ' Fonte: ', linkFonte(fl)) : null));
      });
      li.appendChild(ul);
    }
    li.appendChild(h('span', { class: 'afm-pe' }, f ? h('span', { class: 'afm-fonte' }, 'Fonte: ', linkFonte(f)) : h('span', { class: 'afm-fonte' }, 'Sem fonte indicada.'), grau(a, C.atlas)));
    return li;
  }

  // ---------- campos de texto da pessoa ----------
  /** campo guardado no aparelho. o = { chave, tipo: 'resposta'|'aposta', rotulo, linhas, dica, botao, aoGuardar, auto } */
  function campo(o) {
    var id = 'c-' + o.chave.replace(/[^a-z0-9]+/g, '-');
    var atual = o.tipo === 'aposta' ? (G().aposta(o.chave) || {}).texto : G().resposta(o.chave);
    var ta = h('textarea', { id: id, rows: String(o.linhas || 3), maxlength: '4000', placeholder: o.dica || 'Escreva aqui. Fica só neste aparelho.' });
    ta.value = atual || '';
    var st = h('span', { class: 'campo-st pequeno fraco', role: 'status' });
    function grava() {
      var v = ta.value;
      if (o.tipo === 'aposta') G().aposta(o.chave, v); else G().resposta(o.chave, v);
      st.textContent = v.trim() ? 'Guardado neste aparelho.' : 'Apagado.';
      if (o.aoGuardar) try { o.aoGuardar(v); } catch (e) { /* nada */ }
    }
    var espera = null;
    if (o.auto !== false) ta.addEventListener('input', function () { clearTimeout(espera); st.textContent = ''; espera = setTimeout(function () { if (o.tipo !== 'aposta') grava(); }, 1200); });
    ta.addEventListener('blur', function () { if (o.auto !== false && o.tipo !== 'aposta' && ta.value !== (G().resposta(o.chave) || '')) grava(); });
    // a aposta só vale com o botão (ela fica registrada com a data); quem escreve e segue adiante precisa saber que não guardou
    if (o.auto === false) ta.addEventListener('input', function () {
      var antes = (o.tipo === 'aposta' ? (G().aposta(o.chave) || {}).texto : G().resposta(o.chave)) || '';
      st.textContent = ta.value.trim() && ta.value !== antes ? 'Ainda não guardada: toque em "' + (o.botao || 'Guardar') + '".' : '';
    });
    return h('div', { class: 'campo' },
      o.rotulo ? h('label', { for: id, class: 'campo-rot' }, o.rotulo) : null,
      ta,
      h('div', { class: 'campo-pe' }, h('button', { type: 'button', class: 'bt' + (o.pri ? ' pri' : ''), onclick: grava }, o.botao || 'Guardar'), st));
  }

  // ---------- a pergunta do fim da volta: "jv" na volta 2, "jl" na volta 3 (ids fixos, a última tela de cada unidade) ----------
  // jv: "O que viajou? Por onde? O que virou?" (vai para Caderno › As viagens).
  // jl: "O que esta lente vê, e o que ela não vê?" (vai para Caderno › As lentes).
  // Na última unidade da volta, abaixo do campo, a lista das respostas de todas as unidades da volta, na ordem da
  // trilha (no jl, cada uma com o nome da teoria), refeita enquanto a pessoa escreve.
  function voltaDaUnidade(atlas, id) {
    var vs = (atlas && atlas.trilha && atlas.trilha.voltas) || [];
    return vs.filter(function (v) { return (v.unidades || []).indexOf(id) >= 0 || (v.teorias || []).some(function (t) { return t && t.unidade === id; }); })[0] || null;
  }
  function unidadesDaVolta(v) {
    if (!v) return [];
    if (Array.isArray(v.unidades) && v.unidades.length) return v.unidades.slice();
    return (v.teorias || []).map(function (t) { return t && t.unidade; }).filter(function (id) { return typeof id === 'string'; });
  }
  var FIM_VOLTA = {
    jv: { dica: 'O que viajou?\nPor onde?\nO que virou?', secao: 'viagens', nomeSecao: 'As viagens', titulo: 'As suas viagens', unidades: 'unidades respondidas',
      frase: 'É assim que a volta responde à própria pergunta: com as suas palavras.' },
    jl: { dica: 'O que esta lente vê?\nO que ela não vê?', secao: 'lentes', nomeSecao: 'As lentes', titulo: 'As sete lentes, nas suas palavras', unidades: 'lentes respondidas',
      frase: 'O mesmo mundo, sete vezes: o que cada lente acende e o que deixa no escuro.' }
  };
  function fimDaVolta(el, b, C, k) {
    var cfg = FIM_VOLTA[b.id];
    el.classList.add('bl-' + b.id);
    var cx = campo({ chave: k, linhas: 4, dica: cfg.dica });
    el.appendChild(cx);
    var v = voltaDaUnidade(C.atlas, C.u.id);
    var us = unidadesDaVolta(v);
    var ultima = us.length > 1 && us[us.length - 1] === C.u.id;
    var irCaderno = 'caderno?s=' + cfg.secao;
    if (!ultima) {
      el.appendChild(h('p', { class: 'pequeno fraco' }, 'Esta resposta vai para o Caderno, em ', h('a', { href: '#/' + irCaderno, 'data-ir': irCaderno }, cfg.nomeSecao), ', junto com as das outras unidades da volta.'));
      return el;
    }
    var porId = {}, teoria = {};
    ((C.atlas && C.atlas.unidades) || []).forEach(function (u) { porId[u.id] = u; });
    ((v && v.teorias) || []).forEach(function (t) { if (t && t.unidade) teoria[t.unidade] = t; });
    var ta = cx.querySelector('textarea');
    var caixa = h('div', { class: 'jv-todas' + (b.id === 'jl' ? ' jl-todas' : '') });
    function resp(id) { return (id === C.u.id && ta ? ta.value : (G().resposta(id + '.' + b.id) || '')).trim(); }
    function lista() {
      U.limpa(caixa);
      var feitas = us.filter(function (id) { return resp(id); }).length;
      caixa.appendChild(h('h3', null, cfg.titulo));
      caixa.appendChild(h('p', { class: 'pequeno fraco' }, feitas + ' de ' + us.length + ' ' + cfg.unidades + '. ' + cfg.frase));
      var ol = h('ol', { class: 'jv-lista' + (b.id === 'jl' ? ' jl-lista' : '') });
      cada(us, function (id) {
        var u = porId[id], r = resp(id), t = teoria[id];
        var rot = u ? u.n + ' · ' + txt(u.curto || u.titulo) : id;
        ol.appendChild(h('li', { class: 'jv-it' + (r ? '' : ' vazio'), 'data-dominio': u ? u.dominio : null },
          h('p', { class: 'jv-u' }, u ? U.glifo(u.dominio) : null, ' ', h('span', null,
            t && t.nome ? h('strong', { class: 'jl-teoria' }, txt(t.nome)) : null, t && t.nome ? ' · ' : null,
            h('a', { href: '#/u/' + id, 'data-ir': '#/u/' + id }, rot))),
          t && t.pergunta ? h('p', { class: 'jl-perg pequeno fraco' }, txt(t.pergunta)) : null,
          r ? h('p', { class: 'jv-r' }, r) : h('p', { class: 'pequeno fraco' }, u && u.estado === 'planejada' ? 'Unidade ainda não aberta.' : 'Ainda em branco.')));
      });
      caixa.appendChild(ol);
      caixa.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/' + irCaderno, 'data-ir': irCaderno }, 'Ver no Caderno →')));
    }
    lista();
    el.appendChild(caixa);
    var espera = null;
    if (ta) ta.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(function () { try { lista(); } catch (e) { /* nada */ } }, 250); });
    var ouve = function (ev) {
      if (!document.body.contains(el)) { window.removeEventListener('aprendiz:guarda', ouve); return; }
      var o = ev.detail && ev.detail.o_que;
      if (!o || /resposta|importa|apaga/.test(o)) { try { lista(); } catch (e) { /* nada */ } }
    };
    window.addEventListener('aprendiz:guarda', ouve);
    return el;
  }
  function jv(el, b, C, k) { return fimDaVolta(el, b, C, k); }
  function jl(el, b, C, k) { return fimDaVolta(el, b, C, k); }

  // ---------- o fecho da trilha (trilha.json > fecho): a última unidade volta à primeira ----------
  // Na porta da U34, a aposta que a pessoa fez na U1 (e o que disse depois dela); no fim da última sessão, o texto
  // do fecho e o botão "Voltar à mão na parede".
  function fechoDe(atlas, id) {
    var vs = (atlas && atlas.trilha && atlas.trilha.voltas) || [];
    for (var i = 0; i < vs.length; i++) { var f = vs[i] && vs[i].fecho; if (f && f.unidade === id && U.idOk(f.volta_a)) return f; }
    return null;
  }
  function resumoDe(atlas, id) { return por(atlas && atlas.unidades, id); }
  function fechoPorta(C, f) {
    var alvo = resumoDe(C.atlas, f.volta_a);
    var nome = alvo ? txt(alvo.curto || alvo.titulo) : f.volta_a;
    var ir = '#/u/' + f.volta_a;
    var caixa = h('div', { class: 'bl-fecho' }, h('p', { class: 'k' }, alvo ? 'Lá na unidade ' + alvo.n + ', ' + nome : 'Lá no começo'));
    var corpo = h('div', { class: 'fecho-corpo' }, h('p', { class: 'pequeno fraco' }, 'Procurando a sua resposta…'));
    caixa.appendChild(corpo);
    function nada() {
      U.limpa(corpo);
      corpo.appendChild(h('p', null, 'Você ainda não passou ' + comPrep('por', nome) + '. Dá para começar por aqui e voltar lá depois.'));
      corpo.appendChild(h('p', null, h('a', { href: ir, 'data-ir': ir }, 'Abrir ' + comPrep('', nome) + ' →')));
    }
    A.dados('u/' + f.volta_a).then(function (u1) {
      var achou = false;
      U.limpa(corpo);
      cada(u1 && u1.sessoes, function (s) {
        cada(s.blocos, function (b) {
          if (!b || b.t !== 'aposta' || !U.idOk(b.id)) return;
          var ap = G().aposta(f.volta_a + '.' + b.id), dep = (G().resposta(f.volta_a + '.' + b.id + '.depois') || '').trim();
          if (!(ap && ap.texto) && !dep) return;
          achou = true;
          corpo.appendChild(h('h3', null, txt(b.pergunta)));
          if (ap && ap.texto) corpo.appendChild(h('blockquote', { class: 'minha' }, h('p', null, ap.texto), h('p', { class: 'pequeno fraco' }, 'Você escreveu em ' + dataBR(ap.em) + '.')));
          if (dep) corpo.appendChild(h('div', { class: 'fecho-dep' }, h('p', { class: 'pequeno' }, 'No fim daquela unidade, você disse:'), h('blockquote', { class: 'minha' }, h('p', null, dep))));
        });
      });
      if (!achou) { nada(); return; }
      corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'Guarde esta resposta por perto: no fim desta unidade, sete lentes olham de novo para a mesma parede.'));
    }, nada);
    return caixa;
  }
  function fechoFim(C, f) {
    var alvo = resumoDe(C.atlas, f.volta_a);
    var nome = alvo ? txt(alvo.curto || alvo.titulo) : f.volta_a;
    var ir = '#/u/' + f.volta_a;
    // a próxima unidade da trilha, numa volta que vem depois (desde a volta 4, a trilha segue depois da U34)
    var us = ((C.atlas && C.atlas.unidades) || []).filter(function (x) { return x && !x.exemplo; });
    var i = us.map(function (x) { return x.id; }).indexOf(f.unidade), prox = i >= 0 ? us[i + 1] : null;
    var irP = prox ? '#/u/' + prox.id : null;
    return h('div', { class: 'bl-fecho bl-fecho-fim', 'data-dominio': alvo ? alvo.dominio : null },
      h('p', { class: 'k' }, prox ? 'O fim da volta ' + (resumoDe(C.atlas, f.unidade) || {}).volta : 'O fim da trilha'),
      f.texto ? h('p', { class: 'fecho-t' }, txt(f.texto)) : null,
      h('a', { class: 'bt pri fecho-bt', href: ir, 'data-ir': ir }, U.glifo(alvo ? alvo.dominio : 'arte'), h('span', null, 'Voltar ' + comPrep('a', nome))),
      prox ? h('p', { class: 'fecho-seg' }, h('a', { href: irP, 'data-ir': irP }, 'Ou siga para a volta ' + prox.volta + ': U' + prox.n + ', ' + txt(prox.curto || prox.titulo) + ' →')) : null);
  }

  // ---------- mídia: cartaz, capa, onde assistir ----------
  var FO = null;
  function carregaFO() {
    if (FO) return FO;
    FO = A.dados('filmes-onde').then(function (d) { return d && typeof d === 'object' ? d : null; }, function () { FO = null; return null; });
    return FO;
  }
  function itemFO(d, imdb) {
    if (!d || !imdb) return null;
    var it = (d.itens && tem(d.itens, imdb) && d.itens[imdb]) || (tem(d, imdb) && d[imdb]) || null;
    return it && typeof it === 'object' ? it : null;
  }
  function cartazOk(c) { return typeof c === 'string' && /^\/[a-z0-9/_.-]+\.(webp|jpg|jpeg|png)$/i.test(c) && c.indexOf('..') < 0; }
  // título com palavra longa ("camponeses", "Weltgeschichte") na capa ou no cartaz desenhado: a letra diminui, em vez de
  // a palavra partir no meio
  function palavraLonga(t) {
    var maior = 0;
    txt(t).split(/\s+/).forEach(function (w) { maior = Math.max(maior, w.length); });
    return maior >= 13 ? ' lw2' : maior >= 9 ? ' lw' : '';
  }
  /** cartaz do filme: o do Whatch (cópia local) se houver; senão, desenhado (título e ano) */
  function cartaz(f, fo, dominio) {
    var c = fo && (fo.cartaz || fo.local);
    var caixa = h('div', { class: 'cartaz', 'data-dominio': dominio || null });
    function desenhado() {
      U.limpa(caixa);
      caixa.classList.add('desenhado');
      caixa.appendChild(h('span', { class: 'cartaz-t' + palavraLonga(f.titulo) }, txt(f.titulo)));
      if (f.ano) caixa.appendChild(h('span', { class: 'cartaz-a num' }, String(f.ano)));
      caixa.setAttribute('role', 'img');
      caixa.setAttribute('aria-label', 'Cartaz desenhado: ' + txt(f.titulo) + (f.ano ? ', ' + f.ano : ''));
    }
    if (cartazOk(c)) {
      var img = h('img', { src: c, alt: 'Cartaz de ' + txt(f.titulo), loading: 'lazy', decoding: 'async', width: String(fo.w || 300), height: String(fo.h || 450) });
      img.addEventListener('error', desenhado);
      caixa.appendChild(img);
    } else desenhado();
    return caixa;
  }
  /** capa de livro desenhada por nós */
  function capa(l, dominio) {
    return h('div', { class: 'capa', 'data-dominio': dominio || null, role: 'img', 'aria-label': 'Capa desenhada: ' + txt(l.titulo) + ', de ' + txt(l.autor) },
      h('span', { class: 'capa-autor' }, txt(l.autor)),
      h('span', { class: 'capa-t' + palavraLonga(l.titulo) }, txt(l.titulo)),
      l.trecho ? h('span', { class: 'capa-trecho' }, txt(l.trecho)) : null);
  }
  var ROT_ONDE = [['assinatura', 'Assinatura'], ['gratis', 'Grátis'], ['anuncios', 'Com anúncios'], ['aluguel', 'Aluguel'], ['compra', 'Compra']];
  function ondeAssistir(fo, d) {
    var caixa = h('div', { class: 'onde' });
    var base = fo && (fo.onde && typeof fo.onde === 'object' ? fo.onde : fo);
    var linhas = [];
    if (base) ROT_ONDE.forEach(function (r) {
      var l = Array.isArray(base[r[0]]) ? base[r[0]].filter(function (x) { return typeof x === 'string'; }).slice(0, 8) : [];
      if (l.length) linhas.push(h('li', null, h('strong', null, r[1] + ': '), l.join(', ')));
    });
    if (!linhas.length) { caixa.appendChild(h('p', { class: 'pequeno fraco' }, 'Sem informação de onde assistir.')); return caixa; }
    caixa.appendChild(h('p', { class: 'onde-t' }, 'Onde assistir no Brasil'));
    caixa.appendChild(h('ul', { class: 'onde-l' }, linhas));
    var quando = (fo && (fo.atualizado_em || fo.data)) || (d && (d.atualizado_em || d.gerado_em));
    caixa.appendChild(h('p', { class: 'pequeno fraco' }, 'Dado do JustWatch, pelo Whatch' + (quando ? ', de ' + dataBR(String(quando)) : '') + '. ', fo && fo.link ? U.link('Ver ofertas', fo.link) : null));
    return caixa;
  }
  function estadoCasa(item, tipo) {
    var rot = tipo === 'livro' ? [['para-ver', 'Para ler'], ['vendo', 'Lendo'], ['visto', 'Lido']] : [['para-ver', 'Para ver'], ['vendo', 'Vendo'], ['visto', 'Visto']];
    var atual = G().casa(item.id);
    var caixa = h('div', { class: 'pc-botoes estado-casa', role: 'group', 'aria-label': 'Como está ' + txt(item.titulo) });
    rot.forEach(function (r) {
      caixa.appendChild(h('button', {
        type: 'button', 'aria-pressed': atual === r[0] ? 'true' : 'false',
        onclick: function () {
          var novo = this.getAttribute('aria-pressed') === 'true' ? null : r[0];
          G().casa(item.id, novo);
          Array.prototype.forEach.call(caixa.children, function (b) { b.setAttribute('aria-pressed', 'false'); });
          if (novo) this.setAttribute('aria-pressed', 'true');
          U.anuncia(novo ? txt(item.titulo) + ': ' + r[1].toLowerCase() : txt(item.titulo) + ': sem estado');
        }
      }, r[1]));
    });
    return caixa;
  }
  /** ficha de filme. opcoes = { dominio, grande, semLink } */
  function cartaFilme(f, opcoes) {
    opcoes = opcoes || {};
    var ondeEl = h('div', { class: 'onde-caixa' }, h('p', { class: 'pequeno fraco' }, 'Procurando onde assistir…'));
    var ref = { el: estadoCasa(f, 'filme') };
    var caixa = h('div', { class: 'midia midia-filme' + (opcoes.grande ? ' grande' : '') });
    // a ficha pequena abre a grande no visor (pelo cartaz ou pelo título)
    var abre = opcoes.grande ? null : fichaMaior(f, 'filme', opcoes, caixa, ref);
    var capaEl = abre ? capaBotao(cartaz(f, null, opcoes.dominio), f, abre) : h('div', { class: 'midia-capa' }, cartaz(f, null, opcoes.dominio));
    carregaFO().then(function (d) {
      var fo = itemFO(d, f.imdb);
      U.limpa(ondeEl); ondeEl.appendChild(ondeAssistir(fo, d));
      if (fo && cartazOk(fo.cartaz || fo.local)) { var velho = capaEl.querySelector('.cartaz'); if (velho) capaEl.replaceChild(cartaz(f, fo, opcoes.dominio), velho); }
    });
    var cena = f.cena || {};
    var ficha = [f.ano, f.direcao, f.minutos ? f.minutos + ' min' : null].filter(Boolean).join(' · ');
    caixa.appendChild(capaEl);
    caixa.appendChild(
      h('div', { class: 'midia-corpo' },
        h('p', { class: 'k' }, 'Filme'),
        abre ? tituloBotao('h3', f, abre) : h(opcoes.grande ? 'h2' : 'h3', { class: 'midia-t' }, txt(f.titulo)),
        f.titulo_original && f.titulo_original !== f.titulo ? h('p', { class: 'pequeno fraco' }, txt(f.titulo_original)) : null,
        h('p', { class: 'pequeno' }, ficha),
        f.aviso ? h('p', { class: 'pequeno aviso' }, 'Aviso: ' + txt(f.aviso)) : null,
        cena.descricao || cena.de ? h('div', { class: 'cena' },
          h('p', { class: 'cena-t' }, 'A cena' + (cena.de && cena.ate ? ': de ' + txt(cena.de) + ' a ' + txt(cena.ate) : '')),
          cena.descricao ? h('p', null, txt(cena.descricao)) : null,
          cena.versao ? h('p', { class: 'pequeno fraco' }, 'Na ' + txt(cena.versao) + '.') : null) : null,
        grau(f, A.app && A.app.atlas ? A.app.atlas() : null),
        ondeEl,
        ref.el,
        opcoes.semLink ? null : h('p', { class: 'pequeno' }, h('a', { href: '#/casa?item=' + f.id, 'data-ir': 'casa?item=' + f.id }, 'Abrir na Lição de casa'))));
    return caixa;
  }
  function cartaLivro(l, opcoes) {
    opcoes = opcoes || {};
    var ed = l.edicao || {};
    var edTxt = [ed.editora, ed.tradutor ? 'tradução de ' + ed.tradutor : null, ed.ano ? String(ed.ano) : null, ed.isbn ? 'ISBN ' + ed.isbn : null].filter(Boolean).join(' · ');
    var livre = l.texto_livre || {};
    var vozes = A.app && A.app.atlas && A.app.atlas() ? A.app.atlas().vozes : null;
    var ref = { el: estadoCasa(l, 'livro') };
    var caixa = h('div', { class: 'midia midia-livro' + (opcoes.grande ? ' grande' : '') });
    var abre = opcoes.grande ? null : fichaMaior(l, 'livro', opcoes, caixa, ref);
    var capaEl = abre ? capaBotao(capa(l, opcoes.dominio), l, abre) : h('div', { class: 'midia-capa' }, capa(l, opcoes.dominio));
    caixa.appendChild(capaEl);
    caixa.appendChild(
      h('div', { class: 'midia-corpo' },
        h('p', { class: 'k' }, 'Livro'),
        abre ? tituloBotao('h3', l, abre) : h(opcoes.grande ? 'h2' : 'h3', { class: 'midia-t' }, txt(l.titulo)),
        h('p', { class: 'pequeno' }, txt(l.autor) + (l.titulo_original && l.titulo_original !== l.titulo ? ' · ' + txt(l.titulo_original) : '')),
        h('div', { class: 'cena' },
          h('p', { class: 'cena-t' }, 'O trecho: ' + txt(l.trecho) + (l.minutos ? ' · cerca de ' + l.minutos + ' min' : '')),
          l.resumo_trecho ? h('p', null, txt(l.resumo_trecho)) : null),
        edTxt ? h('p', { class: 'pequeno fraco' }, 'Edição: ' + edTxt) : null,
        livre.url ? h('p', { class: 'pequeno' }, 'Texto livre: ', U.link(txt(livre.situacao) || 'abrir', livre.url)) : null,
        l.voz && l.voz !== 'neutra' && vozes && vozes[l.voz] ? h('span', { class: 'selo' }, vozes[l.voz]) : null,
        grau(l, A.app && A.app.atlas ? A.app.atlas() : null),
        ref.el,
        opcoes.semLink ? null : h('p', { class: 'pequeno' }, h('a', { href: '#/casa?item=' + l.id, 'data-ir': 'casa?item=' + l.id }, 'Abrir na Lição de casa'))));
    return caixa;
  }

  // ---------- vídeo: cartão nosso, iframe só depois do toque ----------
  var LINGUA = { pt: 'em português', en: 'em inglês', es: 'em espanhol', fr: 'em francês', it: 'em italiano', de: 'em alemão' };
  function cartaoVideo(v, C) {
    if (!v || !U.ytOk(v.yt)) return null;
    var vozes = C.atlas && C.atlas.vozes;
    var de = +v.de || 0, ate = +v.ate || 0;
    var trecho = ate > de ? 'O trecho: de ' + tempo(de) + ' a ' + tempo(ate) : (de ? 'Começa em ' + tempo(de) : null);
    var leg = Array.isArray(v.legendas) && v.legendas.indexOf('pt') >= 0 && v.lingua !== 'pt' ? ', com legenda em português' : '';
    var meta = [txt(v.canal), v.minutos ? v.minutos + ' min' : null, (LINGUA[v.lingua] || txt(v.lingua)) + leg].filter(Boolean).join(' · ');
    var tela = h('div', { class: 'cv-tela' },
      U.s('svg', { class: 'cv-desenho', viewBox: '0 0 160 90', 'aria-hidden': 'true', focusable: 'false', preserveAspectRatio: 'xMidYMid slice' },
        U.s('rect', { x: 0, y: 0, width: 160, height: 90, class: 'cv-fundo' }),
        U.s('path', { d: 'M0 70 C30 58 50 78 80 66 S130 52 160 62 L160 90 L0 90Z', class: 'cv-onda' }),
        U.s('circle', { cx: 80, cy: 40, r: 17, class: 'cv-play-c' }),
        U.s('path', { d: 'M74 31 L91 40 L74 49Z', class: 'cv-play' })),
      h('span', { class: 'cv-canal' }, txt(v.canal)),
      v.minutos ? h('span', { class: 'cv-dur num' }, v.minutos + ' min') : null);
    var aviso = h('p', { class: 'cv-aviso pequeno fraco' }, 'O vídeo vem do YouTube, que passa a saber que você assistiu.');
    var urlYt = 'https://www.youtube.com/watch?v=' + v.yt + (de ? '&t=' + Math.round(de) + 's' : '');
    var bt = h('button', { type: 'button', class: 'bt pri' }, 'Ver aqui');
    var caixa = h('div', { class: 'cartao-video', 'data-dominio': C.u ? C.u.dominio : null },
      tela,
      h('div', { class: 'cv-corpo' },
        h('p', { class: 'k' }, 'Vídeo · ' + meta),
        h('h3', { class: 'cv-t' }, txt(v.titulo)),
        v.por_que ? h('p', null, h('strong', null, 'Por que este: '), txt(v.por_que)) : null,
        trecho ? h('p', { class: 'cv-trecho' }, trecho) : null,
        v.observe ? h('p', null, h('strong', null, 'Observe: '), txt(v.observe)) : null,
        v.resumo ? h('p', { class: 'pequeno' }, h('strong', null, 'Em resumo: '), txt(v.resumo)) : null,
        h('p', { class: 'selos' }, v.voz && vozes && vozes[v.voz] && v.voz !== 'neutra' ? h('span', { class: 'selo' }, vozes[v.voz]) : null, grau(v, C.atlas)),
        h('div', { class: 'cv-acoes' }, bt, h('a', { class: 'bt', href: urlYt, target: '_blank', rel: 'noopener noreferrer' }, 'Abrir no YouTube ↗')),
        aviso));
    bt.addEventListener('click', function () {
      if (navigator.onLine === false) { aviso.textContent = 'O vídeo precisa de internet. O resumo acima diz o que ele mostra.'; return; }
      var q = ['rel=0', 'hl=pt-BR', 'cc_lang_pref=pt', 'autoplay=1'];
      if (de) q.push('start=' + Math.round(de));
      if (ate > de) q.push('end=' + Math.round(ate));
      if (leg) q.push('cc_load_policy=1');
      var fr = h('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + v.yt + '?' + q.join('&'),
        title: 'Vídeo: ' + txt(v.titulo), loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin',
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      });
      U.limpa(tela); tela.classList.add('tocando'); caixa.classList.add('tocando'); tela.appendChild(fr);
      bt.remove();
      aviso.textContent = 'Tocando pelo YouTube (youtube-nocookie).';
    });
    return caixa;
  }

  // ---------- foto ----------
  function srcImg(arq, w) { return A.raiz + 'img/' + arq + '-' + w + '.webp'; }
  function credito(im) {
    var partes = [];
    partes.push(h('span', null, txt(im.autor) || 'Autor desconhecido'));
    if (im.obra_data) partes.push(h('span', null, ', ' + txt(im.obra_data)));
    if (im.museu) partes.push(h('span', null, ' · ' + txt(im.museu)));
    partes.push(h('span', null, ' · '), U.link(txt(im.licenca) || 'licença', im.licenca_url));
    if (im.pagina) partes.push(h('span', null, ' · '), U.link(im.origem === 'commons' ? 'página no Commons' : 'página da obra', im.pagina));
    if (im.modificada) partes.push(h('span', null, ' · ' + txt(im.modificada)));
    return h('span', { class: 'credito' }, partes);
  }
  // a coluna larga do computador pede a de 1280 (antes, 720px fazia a página ficar com a de 640 esticada)
  var SIZES = '(min-width: 1100px) min(1100px, 60vw), 100vw';
  function foto(im, opcoes) {
    if (!im || !U.idOk(im.arquivo)) return null;
    opcoes = opcoes || {};
    var w = +im.largura || 1280, hh = +im.altura || Math.round(w * 0.66);
    var img = h('img', {
      src: srcImg(im.arquivo, 640), srcset: srcImg(im.arquivo, 640) + ' 640w, ' + srcImg(im.arquivo, 1280) + ' 1280w',
      sizes: SIZES, width: String(w), height: String(hh), alt: txt(im.alt), loading: 'lazy', decoding: 'async'
    });
    if (opcoes.classeImg) img.classList.add(opcoes.classeImg);
    var fig = h('figure', { class: 'bl-foto' });
    fig.appendChild(opcoes.dentro || fotoAbre(im, img, fig));
    fig.appendChild(h('figcaption', null, im.legenda ? h('span', { class: 'legenda' }, txt(im.legenda)) : null, credito(im)));
    return fig;
  }

  // ---------- ver maior (o visor da casca, A.visor em app.js) ----------
  function V() { return typeof A.visor === 'function' && A.visor.leva && A.visor.foto ? A.visor : null; }
  /** a imagem vira um botão: tocar abre a de 1280 inteira no visor, com legenda e crédito (os links ficam fora do botão) */
  function fotoAbre(im, img, fig) {
    var v = V();
    if (!v) return img;
    var bt = h('button', { type: 'button', class: 'foto-abre', 'aria-label': 'Ver maior: ' + (txt(im.alt) || txt(im.legenda) || 'imagem') },
      img, h('span', { class: 'vm-sinal', 'aria-hidden': 'true' }, v.sinal()));
    bt.addEventListener('click', function () {
      try { v.foto({ src: srcImg(im.arquivo, 1280), largura: +im.largura || 1280, altura: +im.altura || 860, alt: im.alt, legenda: im.legenda, credito: credito(im), origem: bt, de: fig || bt }); } catch (e) { /* nada */ }
    });
    return bt;
  }
  /** o título do visor: o do bloco, senão o da sessão ou da seção em que ele está */
  function tituloPerto(el, t) {
    if (t) return txt(t);
    try {
      var s = el.closest('.bl-verbete, section, article');
      var x = s && s.querySelector('h2, h3');
      return x ? x.textContent.trim() : 'Ver maior';
    } catch (e) { return 'Ver maior'; }
  }
  /** "Ver maior" do "Olhe de perto": no canto do quadro; o visor leva o quadro (com os pontos) e a fala */
  function olheMaior(quadro, fala, de) {
    var v = V();
    if (!v) return;
    quadro.appendChild(v.botao('Ver maior: olhe de perto', function (bt) {
      // no visor, a imagem de 1280 (a página pode ter pedido a de 640); ao fechar, volta a escolha da página
      var img = quadro.querySelector('img'), antes = img ? img.getAttribute('sizes') : null;
      v.leva([quadro, fala], {
        titulo: 'Olhe de perto', origem: bt, de: de || quadro, classe: 'visor-de-olhe',
        aoAbrir: function () { if (img) img.setAttribute('sizes', '1280px'); },
        aoFechar: function () { if (img && antes) img.setAttribute('sizes', antes); }
      });
    }));
  }
  /** a linha de cima de uma peça, com "Ver maior": leva a peça já montada para o visor e a devolve ao fechar (a peça se
      redesenha pela largura, U.aoMedir). A tabela das lentes tem a tela cheia dela. Some se a peça ficar vazia. */
  function pecaTopo(nome, alvo, caixa, titulo, pronta) {
    var v = V();
    if (!v || nome === 'tabela-lentes') return null;
    var bt = h('button', { type: 'button', class: 'bt bt-p vm-peca' }, v.sinal(), h('span', null, 'Ver maior'));
    var topo = h('div', { class: 'bl-peca-topo' }, bt);
    bt.addEventListener('click', function () {
      try { if (!alvo.classList.contains('vazia')) v.leva([alvo], { titulo: tituloPerto(caixa, titulo), origem: bt, de: caixa, classe: 'visor-de-peca' }); } catch (e) { /* nada */ }
    });
    if (pronta && typeof pronta.then === 'function') pronta.then(function () { if (alvo.classList.contains('vazia')) topo.hidden = true; }, function () { /* nada */ });
    return topo;
  }
  /** a ficha pequena (de filme ou de livro) abre a grande no visor; ao fechar, o "Para ver · Vendo · Visto" da página
      é refeito, para mostrar o que mudou lá */
  function fichaMaior(item, tipo, opcoes, caixa, ref) {
    var v = V();
    if (!v) return null;
    return function (bt) {
      try {
        v({
          titulo: txt(item.titulo), origem: bt, de: caixa, classe: 'visor-de-ficha',
          montar: function (palco) { palco.appendChild(tipo === 'livro' ? cartaLivro(item, { grande: true, dominio: opcoes.dominio, semLink: opcoes.semLink }) : cartaFilme(item, { grande: true, dominio: opcoes.dominio, semLink: opcoes.semLink })); },
          aoFechar: function () {
            try { var novo = estadoCasa(item, tipo); if (ref.el && ref.el.parentNode) ref.el.parentNode.replaceChild(novo, ref.el); ref.el = novo; } catch (e) { /* nada */ }
          }
        });
      } catch (e) { /* nada */ }
    };
  }
  /** o cartaz ou a capa como botão de ver maior; o título também */
  function capaBotao(conteudo, item, abre) {
    var bt = h('button', { type: 'button', class: 'midia-capa midia-abre', 'aria-label': 'Ver maior: ' + txt(item.titulo) }, conteudo,
      h('span', { class: 'midia-abre-r', 'aria-hidden': 'true' }, V().sinal(), 'Ver maior'));
    bt.addEventListener('click', function () { abre(bt); });
    return bt;
  }
  function tituloBotao(tag, item, abre) {
    var bt = h('button', { type: 'button', class: 'midia-t-bt', 'aria-label': 'Ver maior: ' + txt(item.titulo) }, txt(item.titulo));
    bt.addEventListener('click', function () { abre(bt); });
    return h(tag, { class: 'midia-t' }, bt);
  }

  // ---------- traço de conexão ----------
  function traco(tipo, atlas) {
    var t = atlas && atlas.tipos_conexao && atlas.tipos_conexao[tipo];
    var estilo = t ? t.traco : 'tracejada';
    var svg = U.s('svg', { class: 'traco traco-' + estilo, viewBox: '0 0 36 10', 'aria-hidden': 'true', focusable: 'false' },
      U.s('line', { x1: 3, y1: 5, x2: 33, y2: 5 }));
    if (estilo === 'cheia-dupla') { svg.appendChild(U.s('path', { d: 'M8 1.5 3 5l5 3.5M28 1.5 33 5l-5 3.5' })); }
    return svg;
  }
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
  function conexaoCartao(c, C, opcoes) {
    opcoes = opcoes || {};
    var atlas = C.atlas || {};
    var t = atlas.tipos_conexao && atlas.tipos_conexao[c.tipo];
    var base = atlas.bases_conexao && atlas.bases_conexao[c.base];
    var f = c.fonte && typeof c.fonte === 'object' ? c.fonte : null;
    return h('li', { class: 'cx' + (c.base === 'leitura' ? ' leitura' : '') },
      h('p', { class: 'cx-tipo' }, traco(c.tipo, atlas), h('span', null, t ? t.nome : txt(c.tipo)),
        c.base === 'leitura' ? h('span', { class: 'selo leitura' }, 'leitura do Aprendiz') : null),
      h('h4', { class: 'cx-t' }, txt(c.titulo)),
      h('p', { class: 'cx-nos' }, nomeNo(c.de), c.dirigida ? ' → ' : ' ↔ ', nomeNo(c.para)),
      c.texto ? h('p', null, txt(c.texto)) : null,
      c.de_quem ? h('p', { class: 'pequeno fraco' }, leituraDe(c.de_quem)) : null,
      h('p', { class: 'cx-pe pequeno' }, f ? h('span', null, 'Fonte: ', U.link(txt(f.titulo), f.url), ' ') : (base && c.base === 'leitura' ? h('span', { class: 'fraco' }, 'Aproximação nossa, sem fonte que a defenda. ') : null), grau(c, atlas)),
      opcoes.semPuxar ? null : h('button', {
        type: 'button', class: 'bt bt-p', onclick: function () { A.focar({ no: c.de }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); }
      }, 'Puxar este fio'));
  }

  // ---------- debate (também na Lição de casa) ----------
  function debate(d, C) {
    if (!d) return null;
    var u = C.u, k = u.id + '.' + d.id;
    var m = u.midias || {};
    var obra = d.filme ? por(m.filmes, d.filme) : d.livro ? por(m.livros, d.livro) : null;
    var pr = d.principio ? por(u.principios, d.principio) : null;
    var lados = h('div', { class: 'deb-lados' });
    function desenhaLados() {
      U.limpa(lados);
      var minha = G().resposta(k);
      if (!minha || !minha.trim()) {
        lados.appendChild(h('div', { class: 'deb-tranca' },
          U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'deb-cadeado' }, U.s('rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }), U.s('path', { d: 'M8 11V8a4 4 0 0 1 8 0v3' })),
          h('p', null, 'As duas posições abrem depois que você escrever a sua.'),
          h('p', { class: 'pequeno fraco' }, 'Assim a sua não fica parecida com a delas.')));
        return;
      }
      lados.appendChild(h('p', { class: 'k' }, 'Duas posições fortes'));
      var g2 = h('div', { class: 'deb-pos' });
      cada(d.posicoes, function (p, i) { g2.appendChild(h('div', { class: 'cartao deb-p' }, h('p', { class: 'k' }, 'Posição ' + (i + 1)), h('h4', null, txt(p.titulo)), h('p', null, txt(p.argumento)))); });
      lados.appendChild(g2);
      if (pr) lados.appendChild(h('div', { class: 'principio' },
        h('p', { class: 'k' }, 'Princípio'), h('p', { class: 'pr-t' }, txt(pr.texto)),
        pr.origem ? h('p', { class: 'pequeno fraco' }, 'De onde vem: ' + txt(pr.origem)) : null,
        pr.objecao ? h('p', null, h('strong', null, 'A melhor objeção: '), txt(pr.objecao)) : null));
      lados.appendChild(h('p', { class: 'pequeno fraco' }, 'Nenhuma das duas é a resposta certa. Se mudou de ideia, reescreva a sua.'));
    }
    var voce = h('div', { class: 'deb-voce' });
    if (obra) voce.appendChild(h('p', { class: 'pequeno' }, 'Sobre ' + (d.filme ? 'o filme ' : 'o livro ') + txt(obra.titulo) + (obra.ano ? ' (' + obra.ano + ')' : '')));
    if (d.antes) voce.appendChild(h('div', { class: 'deb-antes' }, h('p', { class: 'k' }, 'Antes de ' + (d.livro ? 'ler' : 'ver')), h('p', { class: 'deb-q' }, txt(d.antes))));
    if (Array.isArray(d.depois) && d.depois.length) {
      voce.appendChild(h('p', { class: 'k' }, 'Depois de ' + (d.livro ? 'ler' : 'ver')));
      var ol = h('ol', { class: 'deb-depois' });
      var ROT = ['de fato', 'de interpretação', 'para a vida'];
      cada(d.depois, function (q, i) { ol.appendChild(h('li', null, campo({ chave: k + '.' + (i + 1), rotulo: txt(q) + (ROT[i] ? ' (' + ROT[i] + ')' : ''), linhas: 2 }))); });
      voce.appendChild(ol);
    }
    voce.appendChild(campo({ chave: k, rotulo: 'A sua posição', linhas: 4, pri: true, auto: false, botao: 'Guardar e abrir as duas posições', aoGuardar: desenhaLados }));
    desenhaLados();
    return h('div', { class: 'bl-debate' }, h('div', { class: 'deb-grade' }, voce, lados));
  }

  // ---------- blocos ----------
  var BLOCOS = {
    texto: function (b, C) {
      var el = h('div', { class: 'bl-texto' });
      if (b.titulo) el.appendChild(h('h3', null, txt(b.titulo)));
      cada(b.texto, function (p) { el.appendChild(h('p', null, txt(p))); });
      var afs = (b.afirma || []).map(function (id) { return por(C.u.afirmacoes, id); }).filter(Boolean);
      if (afs.length) {
        var ul = h('ul', { class: 'afms' });
        cada(afs, function (a) { ul.appendChild(afirmacao(a, C)); });
        el.appendChild(h('div', { class: 'de-onde' }, h('p', { class: 'k' }, 'De onde vem'), ul));
      }
      return el;
    },
    foto: function (b, C) { return foto(por((C.u.midias || {}).imagens, b.img)); },
    olhe: function (b, C) {
      var im = por((C.u.midias || {}).imagens, b.img);
      if (!im || !U.idOk(im.arquivo) || !Array.isArray(b.pontos) || !b.pontos.length) return BLOCOS.foto({ img: b.img }, C);
      var w = +im.largura || 1280, hh = +im.altura || 860;
      var quadro = h('div', { class: 'olhe-quadro' },
        h('img', { src: srcImg(im.arquivo, 1280), srcset: srcImg(im.arquivo, 640) + ' 640w, ' + srcImg(im.arquivo, 1280) + ' 1280w', sizes: SIZES, width: String(w), height: String(hh), alt: txt(im.alt), loading: 'lazy', decoding: 'async' }));
      var fala = h('div', { class: 'olhe-fala', 'aria-live': 'polite' }, h('p', { class: 'pequeno fraco' }, 'Toque nos pontos numerados para olhar de perto.'));
      var lista = h('ol', { class: 'olhe-lista' });
      var bts = [];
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
      var fig = foto(im, { dentro: quadro });
      var caixaO = h('div', { class: 'bl-olhe' }, h('p', { class: 'k' }, 'Olhe de perto'), fig, fala, lista);
      olheMaior(quadro, fala, caixaO);
      return caixaO;
    },
    peca: function (b, C) {
      var el = h('div', { class: 'bl-peca-alvo' });
      var pr = A.vigiaPeca(el, b.peca, b.args || {}, { atlas: C.atlas, unidade: C.u });
      var caixa = h('div', { class: 'bl-peca' });
      var topo = pecaTopo(b.peca, el, caixa, b.titulo || (b.args && b.args.titulo), pr);
      if (topo) caixa.appendChild(topo);
      caixa.appendChild(el);
      if (b.descricao) caixa.appendChild(h('details', { class: 'pc-texto' }, h('summary', null, 'Em texto'), h('p', null, txt(b.descricao))));
      return caixa;
    },
    citacao: function (b, C) {
      var f = fonteDe(C.u, b.fonte);
      var quem = b.autor;
      return h('figure', { class: 'bl-cita' },
        h('blockquote', null, h('p', null, txt(b.texto))),
        h('figcaption', null,
          quem ? h('span', null, txt(b.autor) + ', ') : null,
          b.obra ? h('cite', null, txt(b.obra)) : null,
          b.onde ? h('span', null, ', ' + txt(b.onde)) : null,
          b.tradutor ? h('span', { class: 'fraco' }, '. Tradução: ' + txt(b.tradutor)) : null,
          f ? h('span', { class: 'fonte-cita' }, ' · ', linkFonte(f)) : null));
    },
    video: function (b, C) { return cartaoVideo(por((C.u.midias || {}).videos, b.video), C); },
    filme: function (b, C) { var f = por((C.u.midias || {}).filmes, b.filme); return f ? cartaFilme(f, { dominio: C.u.dominio }) : null; },
    livro: function (b, C) { var l = por((C.u.midias || {}).livros, b.livro); return l ? cartaLivro(l, { dominio: C.u.dominio }) : null; },
    aposta: function (b, C) {
      var k = C.u.id + '.' + b.id;
      var el = h('div', { class: 'bl-aposta' });
      function desenha() {
        U.limpa(el);
        el.appendChild(h('p', { class: 'k' }, 'Aposta antes de ver'));
        el.appendChild(h('h3', null, txt(b.pergunta)));
        var ap = G().aposta(k);
        if (ap && ap.texto) {
          el.appendChild(h('blockquote', { class: 'minha' }, h('p', null, ap.texto)));
          el.appendChild(h('p', { class: 'pequeno fraco' }, 'Sua aposta, de ' + dataBR(ap.em) + '. Ela volta no fim da unidade e daqui a algumas semanas.',
            ' ', h('button', { type: 'button', class: 'link-bt', onclick: function () { editar(); } }, 'Mudar')));
        } else editar();
      }
      function editar() {
        U.limpa(el);
        el.appendChild(h('p', { class: 'k' }, 'Aposta antes de ver'));
        el.appendChild(h('h3', null, txt(b.pergunta)));
        el.appendChild(campo({ chave: k, tipo: 'aposta', linhas: 3, dica: b.dica || 'Duas linhas bastam. Errar a aposta ensina mais do que ler a resposta.', pri: true, botao: 'Guardar a aposta', auto: false, aoGuardar: function (v) { if (v.trim()) desenha(); } }));
      }
      desenha();
      return el;
    },
    jogo: function (b, C) {
      var k = C.u.id + '.' + b.id;
      var nome = b.id === 'jv' ? 'As três perguntas da viagem' : b.id === 'jl' ? 'As duas perguntas da lente' : (C.atlas.jogos && C.atlas.jogos[b.jogo]) || 'Jogo';
      var el = h('div', { class: 'bl-jogo jogo-' + txt(b.jogo) }, h('p', { class: 'k' }, nome));
      if (b.jogo === 'aposta') {
        var c = por(C.u.conexoes, b.conexao);
        if (!c) return null;
        el.appendChild(h('p', { class: 'cx-nos' }, h('span', { class: 'chip' }, nomeNo(c.de)), ' e ', h('span', { class: 'chip' }, nomeNo(c.para))));
        el.appendChild(h('h3', null, txt(c.aposta || 'Qual é a ligação?')));
        var res = h('ul', { class: 'cxs' });
        var abre = function () { U.limpa(res); res.appendChild(conexaoCartao(c, C)); revela.hidden = true; };
        var revela = h('button', { type: 'button', class: 'link-bt', onclick: abre }, 'Não sei. Quero ver.');
        el.appendChild(campo({ chave: k, linhas: 2, pri: true, auto: false, botao: 'Guardar e ver a ligação', aoGuardar: function (v) { if (v.trim()) abre(); } }));
        el.appendChild(revela);
        el.appendChild(res);
        if (G().resposta(k)) abre();
        return el;
      }
      if (b.jogo === 'cartas') {
        el.appendChild(h('p', { class: 'cx-nos' }, 'De ', h('span', { class: 'chip' }, nomeNo(b.de)), ' para ', h('span', { class: 'chip' }, nomeNo(b.para))));
        el.appendChild(h('p', null, txt(b.texto)));
        el.appendChild(campo({ chave: k, rotulo: 'A carta', linhas: 6 }));
        el.appendChild(campo({ chave: k + '.resposta', rotulo: 'A resposta', linhas: 4 }));
        return el;
      }
      if (b.jogo === 'imagine') {
        el.appendChild(h('div', { class: 'cena-imagine' }, h('p', null, txt(b.texto)), b.decisao ? h('p', { class: 'decisao' }, txt(b.decisao)) : null));
        el.appendChild(campo({ chave: k, rotulo: 'O que você faz?', linhas: 4 }));
        return el;
      }
      if (b.jogo === 'desenhe') {
        el.appendChild(h('p', null, txt(b.texto)));
        el.appendChild(h('p', { class: 'pequeno fraco' }, 'É no papel, com lápis. Quando terminar, se quiser, conte aqui em uma linha o que saiu.'));
        el.appendChild(campo({ chave: k, linhas: 2 }));
        return el;
      }
      el.appendChild(h('p', null, txt(b.texto)));
      if (b.id === 'jv') return jv(el, b, C, k);
      if (b.id === 'jl') return jl(el, b, C, k);
      el.appendChild(campo({ chave: k, linhas: 6 }));
      return el;
    },
    lentes: function (b, C) {
      var lentes = (C.u.lentes || []).filter(function (l) { return l && l.id; });
      if (!lentes.length) return null;
      var base = (C.atlas.lentes || []).map(function (l) { return l.id; });
      var nomes = {};
      (C.atlas.lentes || []).forEach(function (l) { nomes[l.id] = l.nome; });
      var ordemIni = Array.isArray(b.ordem) && b.ordem.length ? b.ordem : base;
      lentes.sort(function (a, c) { var x = ordemIni.indexOf(a.id), y = ordemIni.indexOf(c.id); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
      var kOrdem = C.u.id + '.lentes-ordem';
      var viradas = (G().resposta(kOrdem) || '').split(',').filter(function (id) { return lentes.some(function (l) { return l.id === id; }); });
      var mesa = h('div', { class: 'lentes-mesa', role: 'list' });
      var fala = h('div', { class: 'lentes-fim' });
      function grava() { G().resposta(kOrdem, viradas.join(',')); }
      function desenha() {
        U.limpa(mesa);
        var ordem = viradas.slice().concat(lentes.map(function (l) { return l.id; }).filter(function (id) { return viradas.indexOf(id) < 0; }));
        ordem.forEach(function (id) {
          var l = por(lentes, id); if (!l) return;
          var n = viradas.indexOf(id);
          if (n < 0) {
            mesa.appendChild(h('div', { class: 'lente virada', role: 'listitem' },
              h('button', { type: 'button', class: 'lente-bt', 'aria-label': 'Virar a carta: ' + (nomes[id] || id), onclick: function () { viradas.push(id); grava(); desenha(); U.anuncia('Carta virada: ' + (nomes[id] || id)); } },
                U.glifo('hexagono'), h('span', { class: 'lente-nome' }, nomes[id] || id), h('span', { class: 'pequeno fraco' }, 'Virar'))));
            return;
          }
          var f = fonteDe(C.u, l.fonte);
          mesa.appendChild(h('article', { class: 'lente aberta' + (id === 'tradicao' ? ' tradicao' : ''), role: 'listitem' },
            h('p', { class: 'lente-ordem num' }, (n + 1) + 'ª'),
            h('h4', null, nomes[id] || id),
            h('p', { class: 'lente-diz' }, txt(l.diz)),
            l.quem ? h('p', { class: 'pequeno' }, h('strong', null, 'Quem: '), txt(l.quem)) : null,
            h('div', { class: 'lente-obj' }, h('p', { class: 'k' }, 'O que ela não explica'), h('p', null, txt(l.objecao))),
            h('p', { class: 'pequeno' }, f ? h('span', null, 'Fonte: ', linkFonte(f), ' ') : null, grau(l, C.atlas))));
        });
        U.limpa(fala);
        if (viradas.length === lentes.length) {
          fala.appendChild(h('p', null, 'Nenhuma fecha a questão. Qual explica mais? De qual você sentiu falta?'));
          fala.appendChild(campo({ chave: C.u.id + '.lentes-fala', linhas: 3 }));
        }
        acoes.hidden = false;
        virarTodas.hidden = viradas.length === lentes.length;
        recomecar.hidden = !viradas.length;
      }
      var virarTodas = h('button', { type: 'button', class: 'bt', onclick: function () { lentes.forEach(function (l) { if (viradas.indexOf(l.id) < 0) viradas.push(l.id); }); grava(); desenha(); } }, 'Virar todas');
      var recomecar = h('button', { type: 'button', class: 'bt', onclick: function () { viradas = []; grava(); desenha(); } }, 'Recomeçar');
      var acoes = h('div', { class: 'lentes-acoes' }, virarTodas, recomecar);
      desenha();
      return h('div', { class: 'bl-lentes' },
        h('p', { class: 'k' }, 'Lentes lado a lado'),
        h('h3', null, 'Por que é assim? ' + lentes.length + (lentes.length === 1 ? ' explicação' : ' explicações')),
        h('p', { class: 'pequeno fraco' }, 'Vire as cartas na ordem que quiser. Cada uma diz o que explica e o que deixa de fora.'),
        mesa, acoes, fala);
    },
    debate: function (b, C) { return debate(por(C.u.debates, b.debate), C); },
    exercicio: function (b, C) {
      var k = C.u.id + '.' + b.id;
      return h('div', { class: 'bl-exercicio' },
        h('p', { class: 'k' }, 'Mão na massa'),
        b.titulo ? h('h3', null, txt(b.titulo)) : null,
        h('p', null, txt(b.texto)),
        campo({ chave: k, linhas: 5, dica: 'Pode ser no papel. Se quiser, anote aqui o que saiu.' }));
    },
    enquanto: function (b, C) {
      var l = (C.u.enquanto_isso || []).filter(function (e) { return !Array.isArray(b.nos) || !b.nos.length || b.nos.indexOf(e.no) >= 0; });
      if (!l.length) return null;
      var ul = h('ul', { class: 'enquanto' });
      cada(l, function (e) {
        var n = app().no ? app().no(e.no) : null;
        ul.appendChild(h('li', { 'data-dominio': n ? n.dominio : null },
          h('p', { class: 'enq-t' }, n ? U.glifo(n.dominio) : null, h('strong', null, n ? txt(n.titulo) : txt(e.no))),
          n ? h('p', { class: 'pequeno fraco' }, [n.lugar, n.quando_txt].filter(Boolean).join(' · ')) : null,
          h('p', null, txt(e.texto)),
          h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: e.no }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } }, 'Ver no mapa')));
      });
      return h('div', { class: 'bl-enquanto' }, h('p', { class: 'k' }, 'Enquanto isso, em outro lugar'), ul);
    },
    fios: function (b, C) {
      var l = Array.isArray(b.conexoes) && b.conexoes.length ? b.conexoes.map(function (id) { return por(C.u.conexoes, id); }).filter(Boolean) : (C.u.conexoes || []);
      var el = h('div', { class: 'bl-fios' }, h('p', { class: 'k' }, 'Fios desta unidade'));
      // Sem lista própria, entram todos os fios que tocam os nós da unidade: na volta 3 são 30 a 60 (os casos passam
      // por todas). Os escritos para esta unidade vêm primeiro; os que só passam por um nó dela ficam recolhidos, para
      // a última tela não virar um muro e o que vem depois (o jl) não sumir lá embaixo.
      var resto = [];
      if (!(Array.isArray(b.conexoes) && b.conexoes.length) && l.length > 8) {
        var proprios = l.filter(function (c) { return c && c.grupo === C.u.id; });
        if (proprios.length < 3) proprios = l.slice(0, 6);
        resto = l.filter(function (c) { return proprios.indexOf(c) < 0; });
        l = proprios;
      }
      if (l.length) {
        var ul = h('ul', { class: 'cxs' });
        cada(l, function (c) { ul.appendChild(conexaoCartao(c, C)); });
        el.appendChild(ul);
      }
      if (resto.length) {
        var ul2 = h('ul', { class: 'cxs' });
        var mais = h('details', { class: 'fios-mais' },
          h('summary', null, h('span', null, 'Mais ' + resto.length + ' fios que passam por esta unidade'), h('span', { class: 'pequeno fraco' }, 'escritos em outras unidades')),
          ul2);
        // os cartões só nascem ao abrir (são dezenas)
        mais.addEventListener('toggle', function () { if (mais.open && !ul2.childNodes.length) cada(resto, function (c) { ul2.appendChild(conexaoCartao(c, C)); }); });
        el.appendChild(mais);
      }
      el.appendChild(fioProprio(C));
      return el;
    }
  };

  // ---------- bloco "verbete" (volta 4): uma seção de um verbete dentro da sessão ----------
  // A unidade da volta 4 é um roteiro entre verbetes: { t: 'verbete', no, secao } busca dados/v/<no>.json (o mesmo
  // arquivo da página do ponto; fica na memória e no cache dos verbetes) e desenha aquela seção com os blocos das
  // unidades, num contexto em que afirmações, fontes e mídias são as do verbete. O que a unidade não desenha aqui
  // (fios, lentes, debate) fica para o verbete inteiro. Sem rede e sem cópia: o resumo do ponto pelo atlas e "Tentar de
  // novo". Sempre com o caminho para o verbete inteiro, aberto na mesma seção.
  var VB_SEC = { texto: 1, foto: 1, olhe: 1, citacao: 1, video: 1, filme: 1, livro: 1, peca: 1 };
  function contextoVerbete(C, n, v) {
    return { atlas: C.atlas, verbete: v, u: { id: n.id, dominio: n.dominio, titulo: n.titulo, fontes: v.fontes || [], afirmacoes: v.afirmacoes || [], midias: v.midias || {}, lentes: v.lentes || [], principios: v.principios || [], debates: v.debates || [], conexoes: v.conexoes || [], sessoes: [] } };
  }
  function pecaDoVerbete(x, CV) {
    if (!U.idOk(x.peca)) return null;
    var alvo = h('div', { class: 'bl-peca-alvo' });
    var caixa = h('div', { class: 'bl-peca' }, alvo,
      x.descricao ? h('details', { class: 'pc-texto' }, h('summary', null, 'Em texto'), h('p', null, txt(x.descricao))) : null);
    var pr = A.vigiaPeca(alvo, x.peca, x.args || {}, { atlas: CV.atlas, verbete: CV.verbete, unidade: CV.u });
    var topo = pecaTopo(x.peca, alvo, caixa, x.titulo || (x.args && x.args.titulo), pr);
    if (topo) caixa.insertBefore(topo, alvo);
    // peça que não monta: o quadro some e a descrição fica aberta, como texto
    if (pr && typeof pr.then === 'function') pr.then(function () { if (alvo.classList.contains('vazia')) { var d = caixa.querySelector('details'); if (d) d.open = true; } }, function () { /* nada */ });
    return caixa;
  }
  function blocoVerbete(b, C) {
    if (!U.idOk(b.no) || !U.idOk(b.secao)) return null;
    var n = app().no ? app().no(b.no) : null;
    if (!n) return null;
    var ir = '#/p/' + b.no + '/' + b.secao;
    var m = C.atlas.moldes && n.molde ? C.atlas.moldes[n.molde] : null;
    var sm = m ? por(m.secoes, b.secao) : null;
    var tp = app().tipoPonto ? app().tipoPonto(n) : null;
    var cab = h('h3', { class: 'vb-sec' }, sm ? txt(sm.titulo) : '');
    var corpo = h('div', { class: 'vb-corpo' });
    var pe = h('p', { class: 'vb-pe' }, h('a', { class: 'bt', href: ir, 'data-ir': ir }, 'Abrir o verbete inteiro'));
    var el = h('section', { class: 'bl-verbete', 'data-dominio': n.dominio, 'data-no': n.id, 'data-secao': b.secao, 'aria-label': 'Do verbete ' + txt(n.titulo) },
      h('div', { class: 'vb-cab' },
        h('p', { class: 'k' }, 'Do verbete'),
        h('p', { class: 'vb-no' }, h('a', { href: ir, 'data-ir': ir }, U.glifo(n.dominio), h('span', null, txt(n.titulo)))),
        h('p', { class: 'pequeno fraco' }, [tp && tp.rotulo, tp && tp.tempo, n.quando_txt].filter(Boolean).join(' · '))),
      cab, corpo, pe);
    function carrega() {
      U.limpa(corpo);
      corpo.setAttribute('aria-busy', 'true');
      corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'Abrindo a seção do verbete…'));
      A.dados('v/' + b.no).then(function (v) {
        var s = v && por(v.secoes, b.secao);
        if (!s) throw new Error('sem a seção ' + b.secao);
        if (!sm) cab.textContent = txt(s.titulo);
        U.limpa(corpo);
        corpo.removeAttribute('aria-busy');
        var CV = contextoVerbete(C, n, v), fora = 0;
        cada(s.blocos, function (x) {
          if (!x || !VB_SEC[x.t]) { fora++; return; }
          var d = x.t === 'peca' ? pecaDoVerbete(x, CV) : BLOCOS[x.t](x, CV);
          if (d) corpo.appendChild(h('div', { class: 'vb-b vb-t-' + x.t }, d));
        });
        if (fora) corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'No verbete inteiro, esta seção tem mais: os fios, as lentes ou o debate dela.'));
      }).catch(function () {
        U.limpa(corpo);
        corpo.removeAttribute('aria-busy');
        if (n.resumo) corpo.appendChild(h('p', null, txt(n.resumo)));
        corpo.appendChild(h('p', { class: 'pequeno fraco' }, 'A seção do verbete não abriu agora. Sem internet, ela abre se o verbete já foi aberto ou guardado antes.'));
        corpo.appendChild(h('button', { type: 'button', class: 'bt', onclick: carrega }, 'Tentar de novo'));
      });
    }
    carrega();
    return el;
  }
  BLOCOS.verbete = blocoVerbete;

  // a pessoa liga dois nós e escreve o porquê
  function fioProprio(C) {
    var caixa = h('div', { class: 'fio-meu' });
    var nosU = (C.u.nos || []).filter(function (id) { return app().no && app().no(id); });
    function lista() {
      var meus = G().fiosMeus().filter(function (f) { return nosU.indexOf(f.de) >= 0 || nosU.indexOf(f.para) >= 0; });
      var ul = h('ul', { class: 'fios-meus' });
      cada(meus, function (f) {
        ul.appendChild(h('li', null, h('strong', null, nomeNo(f.de) + ' ↔ ' + nomeNo(f.para)), f.texto ? h('span', null, ': ' + f.texto) : null, ' ',
          h('button', { type: 'button', class: 'link-bt', onclick: function () { G().apagaFio(f.id); desenha(); } }, 'apagar')));
      });
      return meus.length ? ul : null;
    }
    function desenha() {
      U.limpa(caixa);
      caixa.appendChild(h('p', { class: 'k' }, 'Ligue você mesmo'));
      var lm = lista();
      if (lm) caixa.appendChild(lm);
      var de = h('select', { 'aria-label': 'Ligar de' });
      cada(nosU, function (id) { de.appendChild(h('option', { value: id }, nomeNo(id))); });
      var para = h('select', { 'aria-label': 'com' });
      var grupos = {};
      var atl = C.atlas || {};
      (atl.dominios || []).forEach(function (d) { grupos[d.id] = h('optgroup', { label: d.nome }); para.appendChild(grupos[d.id]); });
      (atl.nos || []).slice().sort(function (a, b) { return a.titulo < b.titulo ? -1 : 1; }).forEach(function (n) {
        try { (grupos[n.dominio] || para).appendChild(h('option', { value: n.id }, txt(n.titulo))); } catch (e) { /* nada */ }
      });
      var porque = h('textarea', { rows: '2', maxlength: '1000', placeholder: 'Por que liga? Uma frase.', 'aria-label': 'Por que liga' });
      var st = h('span', { class: 'pequeno fraco', role: 'status' });
      caixa.appendChild(h('div', { class: 'fio-form' },
        h('label', null, h('span', { class: 'pequeno' }, 'Ligar '), de), h('label', null, h('span', { class: 'pequeno' }, 'com '), para), porque,
        h('div', { class: 'campo-pe' }, h('button', {
          type: 'button', class: 'bt', onclick: function () {
            if (de.value === para.value) { st.textContent = 'Escolha dois pontos diferentes.'; return; }
            var id = G().fioMeu({ de: de.value, para: para.value, texto: porque.value });
            if (id) { desenha(); U.anuncia('Fio guardado no seu caderno.'); } else st.textContent = 'Não deu para guardar.';
          }
        }, 'Guardar o meu fio'), st)));
    }
    if (nosU.length) desenha();
    return caixa;
  }

  // ---------- notas por bloco ----------
  var COM_NOTA = { texto: 1, foto: 1, olhe: 1, peca: 1, citacao: 1, video: 1, lentes: 1, enquanto: 1, fios: 1, filme: 1, livro: 1, verbete: 1 };
  function notasDoBloco(C, bloco, aoMudar) {
    var caixa = h('div', { class: 'bl-notas' });
    var aberto = false;
    function desenha() {
      U.limpa(caixa);
      var l = G().notas({ u: C.u.id, bloco: bloco });
      var bt = h('button', { type: 'button', class: 'nota-bt', 'aria-expanded': aberto ? 'true' : 'false', onclick: function () { aberto = !aberto; desenha(); if (aberto) { var t = caixa.querySelector('textarea'); if (t) t.focus(); } } },
        U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: 'M4 20h4L19 9l-4-4L4 16z' })),
        h('span', null, l.length ? (l.length === 1 ? '1 nota' : l.length + ' notas') : 'Anotar'));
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
        h('button', { type: 'button', class: 'bt', onclick: function () { if (!ta.value.trim()) return; G().nota({ u: C.u.id, bloco: bloco, texto: ta.value }); desenha(); if (aoMudar) aoMudar(); U.anuncia('Nota guardada.'); } }, 'Guardar a nota'),
        h('button', { type: 'button', class: 'link-bt', onclick: function () { aberto = false; desenha(); } }, 'Fechar')));
    }
    desenha();
    return caixa;
  }

  // ---------- a unidade ----------
  var VIVO = { el: null, u: null, C: null, sessao: null, obs: null, margem: null, blocoAtual: null };

  function chaveBloco(s, b, i) { return b && b.id && /^[a-z0-9][a-z0-9-]*$/.test(b.id) ? b.id : s.id + '-' + (i + 1); }
  function feitasDe(u) { var f = G().feitas()[u.id]; return f && Array.isArray(f.sessoes) ? f.sessoes : []; }
  function proximaSessao(u) {
    var f = feitasDe(u);
    var s = (u.sessoes || []).filter(function (x) { return f.indexOf(x.id) < 0; })[0];
    return s ? s.id : (u.sessoes && u.sessoes[0] ? u.sessoes[0].id : null);
  }
  function cartoesDa(u) {
    return (u.cartoes || []).map(function (k) {
      var plano = k.tipo === 'sua-resposta' && A.revisao ? A.revisao.planoDe(k.dias || [21, 365]) : null;
      return { id: k.id, plano: plano };
    });
  }
  function frenteCartao(k, C) {
    if (k.tipo === 'pergunta' || k.tipo === 'onde') return txt(k.frente);
    if (k.tipo === 'conexao') { var c = por(C.u.conexoes, k.conexao); return c ? oQueLiga(c.de, c.para) : 'Uma conexão'; }
    if (k.tipo === 'principio') { var p = por(C.u.principios, k.principio); return p ? '"' + txt(p.texto) + '" Qual é a melhor objeção?' : 'Um princípio'; }
    if (k.tipo === 'sua-resposta') return 'A sua aposta volta daqui a ' + (k.dias || [21, 365]).join(' e ') + ' dias.';
    return '';
  }

  function cabecalho(u, C, resumo) {
    var dom = app().dominio ? app().dominio(u.dominio) : null;
    var era = (C.atlas.eras || []).filter(function (e) { return e.id === (resumo && resumo.era); })[0];
    var selos = h('p', { class: 'un-selos' });
    if (u.exemplo) selos.appendChild(h('span', { class: 'selo baixa' }, 'unidade de exemplo'));
    else if (u.estado === 'rascunho') selos.appendChild(h('span', { class: 'selo baixa' }, 'rascunho'));
    if (u.curta) selos.appendChild(h('span', { class: 'selo' }, 'unidade curta'));
    if (u.revisao_externa && u.revisao_externa.pendente) selos.appendChild(h('span', { class: 'selo pendente' }, txt(u.revisao_externa.texto) || 'Ainda não lida por alguém de terreiro.'));
    var anc = u.ancora || {};
    var saidas = h('nav', { class: 'un-saidas', 'aria-label': 'Ver esta unidade em outro lugar' },
      h('button', { type: 'button', class: 'chip', onclick: function () { A.focar({ unidade: u.id, no: anc.no || null }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'tempo' } }); } }, 'Ver no tempo'),
      h('button', { type: 'button', class: 'chip', onclick: function () { A.focar({ unidade: u.id, no: anc.no || null }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'mapa' } }); } }, 'Ver no mapa'),
      h('button', { type: 'button', class: 'chip', onclick: function () { A.focar({ unidade: u.id, no: anc.no || null }, 'unidade'); A.ir({ modo: 'atlas', q: { v: 'fios' } }); } }, 'Puxar o fio'),
      anc.no ? h('button', { type: 'button', class: 'chip', onclick: function () { A.ir({ modo: 'brincar', q: { j: 'dois', a: anc.no } }); } }, 'Comparar com…') : null);
    var feitas = feitasDe(u).length, total = (u.sessoes || []).length;
    var barra = h('div', { class: 'un-progresso', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(feitas), 'aria-label': 'Sessões feitas' },
      h('span', { class: 'un-prog-barra' }, h('span', { class: 'un-prog-feito' })),
      h('span', { class: 'pequeno fraco' }, feitas + ' de ' + total + ' sessões feitas'));
    barra.querySelector('.un-prog-feito').style.setProperty('width', total ? Math.round(100 * feitas / total) + '%' : '0%');
    var h1 = h('h1', { tabindex: '-1' }, txt(u.titulo));
    return {
      h1: h1, barra: barra,
      el: h('header', { class: 'un-cab', 'data-era': resumo && resumo.era || null, 'data-dominio': u.dominio },
        h('p', { class: 'un-k' }, dom ? U.glifo(u.dominio) : null, h('span', null, (dom ? dom.nome + ' · ' : '') + (u.exemplo ? 'Exemplo' : 'Volta ' + (u.volta || 1) + ' · Unidade ' + u.n))),
        h1,
        u.pergunta ? h('p', { class: 'un-pergunta' }, txt(u.pergunta)) : null,
        h('p', { class: 'un-ancora pequeno' }, [anc.lugar, anc.quando_txt, era ? era.nome : null].filter(Boolean).join(' · ')),
        selos.childNodes.length ? selos : null,
        barra, saidas)
    };
  }

  function indiceSessoes(u, atual, aoEscolher) {
    var f = feitasDe(u);
    var tipos = (VIVO.C && VIVO.C.atlas.tipos_sessao) || {};
    var ol = h('ol', { class: 'un-sessoes-l' });
    cada(u.sessoes, function (s, i) {
      var feita = f.indexOf(s.id) >= 0;
      ol.appendChild(h('li', null, h('button', {
        type: 'button', class: 'un-s-bt' + (feita ? ' feita' : ''), 'aria-current': s.id === atual ? 'step' : null,
        onclick: function () { aoEscolher(s.id); }
      },
        h('span', { class: 'un-s-n num', 'aria-hidden': 'true' }, feita ? '✓' : String(i + 1)),
        h('span', { class: 'un-s-txt' }, h('span', { class: 'un-s-t' }, txt(s.titulo)), h('span', { class: 'un-s-k' }, (tipos[s.tipo] || s.tipo) + (s.minutos ? ' · ' + s.minutos + ' min' : '') + (feita ? ' · feita' : ''))))));
    });
    return ol;
  }

  function fimDaUnidade(C) {
    var u = C.u;
    var el = h('div', { class: 'un-fim' });
    // a aposta volta
    var apostas = [];
    cada(u.sessoes, function (s) { cada(s.blocos, function (b) { if (b.t === 'aposta') apostas.push(b); }); });
    if (apostas.length) {
      var caixa = h('div', { class: 'bl-volta' }, h('p', { class: 'k' }, 'A sua aposta do começo'));
      cada(apostas, function (b) {
        var ap = G().aposta(u.id + '.' + b.id);
        caixa.appendChild(h('h3', null, txt(b.pergunta)));
        caixa.appendChild(ap && ap.texto ? h('blockquote', { class: 'minha' }, h('p', null, ap.texto), h('p', { class: 'pequeno fraco' }, 'Você escreveu em ' + dataBR(ap.em) + '.')) : h('p', { class: 'pequeno fraco' }, 'Você não apostou na porta. Ainda dá: a aposta está na primeira sessão.'));
        caixa.appendChild(campo({ chave: u.id + '.' + b.id + '.depois', rotulo: 'E agora, o que você diria?', linhas: 3 }));
      });
      el.appendChild(caixa);
    }
    // cartões
    var ks = u.cartoes || [];
    if (ks.length) {
      var dentro = ks.filter(function (k) { return G().cartao(u.id + '.' + k.id); }).length;
      var cx = h('div', { class: 'bl-cartoes' }, h('p', { class: 'k' }, 'Cartões desta unidade'));
      var ul = h('ul', { class: 'cartoes-l' });
      cada(ks, function (k) { ul.appendChild(h('li', null, h('span', { class: 'selo' }, (C.atlas.tipos_cartao || {})[k.tipo] || k.tipo), ' ', frenteCartao(k, C))); });
      cx.appendChild(ul);
      var st = h('p', { class: 'pequeno', role: 'status' }, dentro ? dentro + ' de ' + ks.length + ' já estão na sua revisão.' : 'Eles voltam em 1, 3, 7, 21, 60, 180 e 365 dias.');
      cx.appendChild(st);
      if (dentro < ks.length) cx.appendChild(h('button', {
        type: 'button', class: 'bt', onclick: function () {
          var n = G().entraCartoes(u.id, cartoesDa(u), U.hoje(), A.revisao);
          st.textContent = n ? n + ' cartões entraram na revisão. O primeiro volta amanhã.' : 'Eles já estavam na revisão.';
          this.remove();
          if (A.app && A.app.contas) A.app.contas();
        }
      }, 'Pôr os cartões na revisão'));
      el.appendChild(cx);
    }
    return el;
  }

  function fontesECreditos(C) {
    var u = C.u, el = h('section', { class: 'un-fontes', 'aria-label': 'Fontes e créditos' });
    var afs = u.afirmacoes || [];
    if (afs.length) {
      var n = { alta: 0, media: 0, baixa: 0 };
      afs.forEach(function (a) { if (tem(n, a.certeza)) n[a.certeza]++; });
      var ul = h('ul', { class: 'afms' });
      cada(afs, function (a) { ul.appendChild(afirmacao(a, C)); });
      el.appendChild(h('details', null, h('summary', null, 'Tudo o que esta unidade afirma (' + afs.length + '): ' + n.alta + ' conferidas, ' + n.media + ' em parte, ' + n.baixa + ' de memória'), ul));
    }
    if ((u.fontes || []).length) {
      var ol = h('ol', { class: 'fontes-l' });
      cada(u.fontes, function (f) {
        ol.appendChild(h('li', null, linkFonte(f), h('span', { class: 'pequeno fraco' }, [f.tipo, f.visto_em ? 'visto em ' + dataBR(f.visto_em) : null].filter(Boolean).map(function (x) { return ' · ' + x; }).join(''))));
      });
      el.appendChild(h('details', null, h('summary', null, 'Fontes (' + u.fontes.length + ')'), ol));
    }
    var ims = (u.midias && u.midias.imagens) || [];
    if (ims.length) {
      var cl = h('ul', { class: 'creditos-l' });
      cada(ims, function (im) { cl.appendChild(h('li', null, h('strong', null, txt(im.legenda) || txt(im.alt)), ' ', credito(im))); });
      el.appendChild(h('details', null, h('summary', null, 'Créditos das imagens (' + ims.length + ')'), cl));
    }
    el.appendChild(h('p', { class: 'pequeno fraco' }, 'Sem marca: a fonte confirma. "Conferido em parte": a ressalva diz o que faltou. "De memória": é o que os manuais dizem, mas não foi visto numa fonte. ', h('a', { href: '#/sobre', 'data-ir': 'sobre' }, 'Como o Aprendiz confere')));
    return el;
  }

  // ---------- margem viva ----------
  function desenhaMargem(C, bloco) {
    var el = VIVO.margem;
    if (!el) return;
    U.limpa(el);
    var u = C.u, anc = u.ancora || {};
    var m = (bloco && bloco.dados && bloco.dados.margem) || {};
    el.appendChild(h('div', { class: 'mg-sec' }, h('p', { class: 'k' }, 'Onde e quando'),
      h('p', null, h('strong', null, txt(anc.lugar))), h('p', { class: 'pequeno fraco' }, txt(anc.quando_txt))));
    if (!VIVO.mapa) {
      VIVO.mapa = h('div', { class: 'mg-mapa' });
      if (anc.no) A.vigiaPeca(VIVO.mapa, 'mapa-mundo', { nos: [anc.no].concat((u.enquanto_isso || []).map(function (e) { return e.no; })).slice(0, 6), recorte: 'mundo' }, { atlas: C.atlas, unidade: u });
    }
    el.appendChild(VIVO.mapa);
    var mesmo = Array.isArray(m.ao_mesmo_tempo) && m.ao_mesmo_tempo.length ? m.ao_mesmo_tempo : (u.enquanto_isso || []).map(function (e) { return e.no; });
    if (mesmo.length) {
      var ul = h('ul', { class: 'mg-l' });
      cada(mesmo, function (id) {
        var n = app().no ? app().no(id) : null; if (!n) return;
        ul.appendChild(h('li', { 'data-dominio': n.dominio }, h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: id }, 'unidade'); } }, U.glifo(n.dominio), ' ', txt(n.titulo)), h('span', { class: 'pequeno fraco' }, ' ' + txt(n.quando_txt))));
      });
      el.appendChild(h('div', { class: 'mg-sec' }, h('p', { class: 'k' }, 'Ao mesmo tempo'), ul));
    }
    var fios = (Array.isArray(m.fios) ? m.fios : []).map(function (id) { return por(u.conexoes, id); }).filter(Boolean);
    if (fios.length) {
      var fl = h('ul', { class: 'mg-l' });
      cada(fios, function (c) { fl.appendChild(h('li', null, traco(c.tipo, C.atlas), ' ', h('span', null, txt(c.titulo)), c.base === 'leitura' ? h('span', { class: 'pequeno fraco' }, ' (leitura)') : null)); });
      el.appendChild(h('div', { class: 'mg-sec' }, h('p', { class: 'k' }, 'Fios deste trecho'), fl));
    }
    if (bloco) {
      var ns = G().notas({ u: u.id, bloco: bloco.chave });
      if (ns.length) {
        var nl = h('ul', { class: 'mg-l mg-notas' });
        cada(ns, function (n) { nl.appendChild(h('li', null, n.texto.length > 160 ? n.texto.slice(0, 160) + '…' : n.texto)); });
        el.appendChild(h('div', { class: 'mg-sec' }, h('p', { class: 'k' }, 'Suas notas aqui'), nl));
      }
    }
    var todas = G().notas({ u: u.id }).length;
    if (todas) el.appendChild(h('p', { class: 'pequeno' }, h('a', { href: '#/caderno?u=' + u.id, 'data-ir': 'caderno?u=' + u.id }, todas === 1 ? '1 nota nesta unidade' : todas + ' notas nesta unidade')));
  }
  function vigiaMargem(C, art) {
    if (VIVO.obs) { VIVO.obs.disconnect(); VIVO.obs = null; }
    if (!('IntersectionObserver' in window)) return;
    var blocos = art.querySelectorAll('.bl[data-bloco]');
    var atual = null;
    VIVO.obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (atual === el) return;
        atual = el;
        Array.prototype.forEach.call(blocos, function (b) { b.classList.toggle('na-margem', b === el); });
        desenhaMargem(C, el._bloco);
      });
    }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    Array.prototype.forEach.call(blocos, function (b) { VIVO.obs.observe(b); });
  }

  var PECA_LARGA = { 'tabela-lentes': 1 };
  function desenhaSessao(sid, rolar) {
    var C = VIVO.C, u = C.u;
    var s = por(u.sessoes, sid) || (u.sessoes || [])[0];
    if (!s) return;
    VIVO.sessao = s.id;
    var art = VIVO.art;
    U.limpa(art);
    var i = (u.sessoes || []).indexOf(s), tot = (u.sessoes || []).length;
    var tipos = C.atlas.tipos_sessao || {};
    var fecho = fechoDe(C.atlas, u.id);
    art.appendChild(h('header', { class: 'un-s-cab' },
      h('p', { class: 'k' }, 'Sessão ' + (i + 1) + ' de ' + tot + ' · ' + (tipos[s.tipo] || s.tipo) + (s.minutos ? ' · ' + s.minutos + ' min' : '')),
      h('h2', { tabindex: '-1' }, txt(s.titulo))));
    cada(s.blocos, function (b, j) {
      var fn = BLOCOS[b.t];
      if (!fn) return;
      var corpo = fn(b, C);
      if (!corpo) return;
      var chave = chaveBloco(s, b, j);
      var bl = h('div', { class: 'bl bl-t-' + b.t + (b.t === 'peca' && U.idOk(b.peca) ? ' bl-p-' + b.peca : ''), 'data-bloco': chave }, corpo);
      bl._bloco = { chave: chave, dados: b };
      if (COM_NOTA[b.t]) bl.appendChild(notasDoBloco(C, chave, function () { if (bl.classList.contains('na-margem')) desenhaMargem(C, bl._bloco); }));
      art.appendChild(bl);
      if (fecho && i === 0 && j === 0) art.appendChild(h('div', { class: 'bl bl-t-fecho' }, fechoPorta(C, fecho)));
    });
    // sessão com uma peça larga (a tabela caso × lente da U34): no computador, a sessão usa a largura do painel e a
    // margem desce para depois dela; o texto continua na medida de leitura (css/b3.css, .sessao-larga)
    var gradeS = VIVO.el && VIVO.el.querySelector('.un-grade');
    if (gradeS) gradeS.classList.toggle('sessao-larga', (s.blocos || []).some(function (b) { return b && b.t === 'peca' && PECA_LARGA[b.peca]; }));
    var ultima = i === tot - 1;
    if (ultima) art.appendChild(fimDaUnidade(C));
    if (ultima && fecho) art.appendChild(h('div', { class: 'bl bl-t-fecho' }, fechoFim(C, fecho)));
    // concluir
    var feitas = feitasDe(u), feita = feitas.indexOf(s.id) >= 0;
    var st = h('p', { class: 'pequeno', role: 'status' });
    var marca = h('button', {
      type: 'button', class: 'bt' + (feita ? '' : ' pri'), 'aria-pressed': feita ? 'true' : 'false',
      onclick: function () {
        var agora = this.getAttribute('aria-pressed') !== 'true';
        G().marcaSessao(u.id, s.id, agora);
        var f2 = feitasDe(u);
        var todas = (u.sessoes || []).every(function (x) { return f2.indexOf(x.id) >= 0; });
        if (agora && todas) {
          G().fimUnidade(u.id, true);
          var n = G().entraCartoes(u.id, cartoesDa(u), U.hoje(), A.revisao);
          st.textContent = 'Unidade terminada.' + (n ? ' ' + n + ' cartões entraram na revisão: o primeiro volta amanhã.' : '');
          var bc = art.querySelector('.bl-cartoes');
          if (bc && n) { var bb = bc.querySelector('.bt'); if (bb) bb.remove(); var bs = bc.querySelector('[role="status"]'); if (bs) bs.textContent = 'Já estão na sua revisão.'; }
          if (A.app && A.app.contas) A.app.contas();
        } else st.textContent = agora ? 'Sessão marcada como feita.' : 'Sessão desmarcada.';
        U.anuncia(st.textContent);
        refazIndice();
        this.setAttribute('aria-pressed', agora ? 'true' : 'false');
        this.classList.toggle('pri', !agora);
        this.textContent = agora ? 'Feita ✓' : 'Marcar a sessão como feita';
      }
    }, feita ? 'Feita ✓' : 'Marcar a sessão como feita');
    var prev = i > 0 ? u.sessoes[i - 1] : null, prox = i < tot - 1 ? u.sessoes[i + 1] : null;
    art.appendChild(h('footer', { class: 'un-s-pe' },
      h('div', { class: 'un-s-marca' }, marca, st),
      h('nav', { class: 'un-s-nav', 'aria-label': 'Sessões' },
        prev ? h('button', { type: 'button', class: 'bt', onclick: function () { vaiSessao(prev.id); } }, '‹ ' + txt(prev.titulo)) : h('span'),
        prox ? h('button', { type: 'button', class: 'bt pri', onclick: function () { if (feitasDe(u).indexOf(s.id) < 0) G().marcaSessao(u.id, s.id, true); vaiSessao(prox.id); } }, txt(prox.titulo) + ' ›') : null)));
    art.appendChild(fontesECreditos(C));
    refazIndice();
    desenhaMargem(C, null);
    vigiaMargem(C, art);
    if (rolar) {
      var p = doc.getElementById('painel'), grade = VIVO.el.querySelector('.un-grade'), ut = VIVO.el.querySelector('.un-topo');
      var folga = (ut ? ut.getBoundingClientRect().height : 52) + 8;
      if (grade && p && A.app && A.app.ladoALado && A.app.ladoALado() && getComputedStyle(p).overflowY === 'auto') {
        p.scrollTop = Math.max(0, p.scrollTop + grade.getBoundingClientRect().top - p.getBoundingClientRect().top - folga);
      } else if (grade) {
        var topo = doc.getElementById('topo');
        window.scrollTo(0, Math.max(0, grade.getBoundingClientRect().top + window.scrollY - folga - (topo ? topo.getBoundingClientRect().height : 56)));
      }
      var t = art.querySelector('h2'); if (t) try { t.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    }
  }
  function refazIndice() {
    var C = VIVO.C; if (!C) return;
    if (VIVO.indice) { U.limpa(VIVO.indice); VIVO.indice.appendChild(h('p', { class: 'k' }, 'Nesta unidade')); VIVO.indice.appendChild(indiceSessoes(C.u, VIVO.sessao, vaiSessao)); }
    if (VIVO.botaoS) {
      var s = por(C.u.sessoes, VIVO.sessao), i = (C.u.sessoes || []).indexOf(s);
      VIVO.botaoS.textContent = 'Sessão ' + (i + 1) + ' de ' + (C.u.sessoes || []).length + ' ▾';
    }
    if (VIVO.cab) {
      var f = feitasDe(C.u).length, tot = (C.u.sessoes || []).length;
      var b = VIVO.cab.barra;
      b.setAttribute('aria-valuenow', String(f));
      var fe = b.querySelector('.un-prog-feito'); if (fe) fe.style.setProperty('width', tot ? Math.round(100 * f / tot) + '%' : '0%');
      var t = b.querySelector('.pequeno'); if (t) t.textContent = f + ' de ' + tot + ' sessões feitas';
    }
  }
  function vaiSessao(sid) {
    if (!VIVO.C) return;
    if (A.fechaSobretela) A.fechaSobretela(true);
    desenhaSessao(sid, true);
    if (A.app && A.app.troca) A.app.troca({ modo: 'u', partes: [VIVO.C.u.id, sid], q: {} });
  }

  function planejada(el, resumo, C) {
    U.limpa(el);
    var topo = barraTopo(resumo || { titulo: 'Unidade', curto: 'Unidade' }, C);
    el.appendChild(topo);
    var corpo = h('div', { class: 'un-vazia' });
    if (!resumo) {
      corpo.appendChild(h('h1', { tabindex: '-1' }, 'Esta unidade não existe'));
      corpo.appendChild(h('p', null, 'O endereço pode estar errado. ', h('a', { href: '#/trilha', 'data-ir': 'trilha' }, 'Voltar à trilha')));
    } else {
      var dom = app().dominio ? app().dominio(resumo.dominio) : null;
      corpo.appendChild(h('p', { class: 'un-k', 'data-dominio': resumo.dominio }, dom ? U.glifo(resumo.dominio) : null, ' ', (dom ? dom.nome + ' · ' : '') + 'Volta ' + (resumo.volta || 1) + ' · Unidade ' + resumo.n));
      corpo.appendChild(h('h1', { tabindex: '-1' }, txt(resumo.titulo)));
      if (resumo.pergunta) corpo.appendChild(h('p', { class: 'un-pergunta' }, txt(resumo.pergunta)));
      corpo.appendChild(h('p', null, h('span', { class: 'selo baixa' }, 'em preparo'), ' Esta unidade ainda está sendo escrita e conferida. Enquanto isso, os pontos que ela vai tocar já estão no atlas.'));
      var ul = h('ul', { class: 'un-nos' });
      cada(resumo.nos, function (id) {
        var n = app().no ? app().no(id) : null; if (!n) return;
        ul.appendChild(h('li', { 'data-dominio': n.dominio }, h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ no: id }, 'unidade'); A.ir({ modo: 'atlas', q: {} }); } }, U.glifo(n.dominio), ' ', txt(n.titulo)), h('span', { class: 'pequeno fraco' }, ' ' + txt(n.quando_txt))));
      });
      corpo.appendChild(ul);
    }
    el.appendChild(corpo);
    if (A.app && A.app.titulo) A.app.titulo(resumo ? resumo.titulo : 'Unidade');
  }

  function barraTopo(u, C) {
    var lado = A.app && A.app.ladoALado && A.app.ladoALado();
    var dom = app().dominio ? app().dominio(u.dominio) : null;
    var botaoS = h('button', { type: 'button', class: 'bt bt-p un-bt-s', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: function () {
      var bt = this;
      A.sobretela(bt, function (el) { el.appendChild(h('p', { class: 'sob-tit' }, 'Sessões')); el.appendChild(indiceSessoes(VIVO.C.u, VIVO.sessao, vaiSessao)); }, { rotulo: 'Sessões da unidade' });
    } }, 'Sessões ▾');
    VIVO.botaoS = u.sessoes ? botaoS : null;
    var cheia = h('button', { type: 'button', class: 'ic-bt un-cheia', 'aria-pressed': doc.documentElement.classList.contains('painel-cheio') ? 'true' : 'false', 'aria-label': 'Tela cheia',
      onclick: function () { var v = A.app.telaCheia(); this.setAttribute('aria-pressed', v ? 'true' : 'false'); } },
      U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5' })));
    return h('div', { class: 'un-topo', 'data-dominio': u.dominio || null },
      h('button', { type: 'button', class: 'ic-bt un-fecha', 'aria-label': 'Fechar a unidade', onclick: function () { A.app.fechaUnidade(); } },
        U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: lado ? 'M6 6l12 12M18 6 6 18' : 'M15 5l-7 7 7 7' }))),
      h('p', { class: 'un-topo-t' }, dom ? U.glifo(u.dominio) : null, h('span', null, txt(u.curto || u.titulo))),
      u.sessoes ? botaoS : null,
      cheia);
  }

  function monta(el, ctx) {
    var r = ctx.rota || {}, id = r.partes && r.partes[0];
    var atlas = ctx.atlas || {};
    var resumo = por(atlas.unidades, id);
    VIVO.el = el; VIVO.mapa = null;
    U.limpa(el);
    el.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo a unidade…'));
    if (!resumo || (resumo.exemplo && !(A.app && A.app.exemplo))) { planejada(el, resumo && !resumo.exemplo ? resumo : null, ctx); VIVO.u = id; return; }
    if (!resumo.versao) { planejada(el, resumo, ctx); VIVO.u = id; return; }
    VIVO.u = id;
    A.dados('u/' + id).then(function (u) {
      if (VIVO.u !== id || VIVO.el !== el) return;
      var C = { u: u, atlas: atlas };
      VIVO.C = C;
      U.limpa(el);
      el.setAttribute('data-dominio', u.dominio || '');
      el.appendChild(barraTopo(u, C));
      var cab = cabecalho(u, C, resumo);
      VIVO.cab = cab;
      el.appendChild(cab.el);
      VIVO.indice = h('nav', { class: 'un-indice', 'aria-label': 'Sessões da unidade' });
      VIVO.art = h('article', { class: 'un-sessao leitura-col' });
      VIVO.margem = h('aside', { class: 'un-margem', 'aria-label': 'Margem: onde, quando, ao mesmo tempo, fios e notas' });
      el.appendChild(h('div', { class: 'un-grade' }, VIVO.indice, VIVO.art, VIVO.margem));
      var sid = r.partes[1] && por(u.sessoes, r.partes[1]) ? r.partes[1] : proximaSessao(u);
      desenhaSessao(sid, false);
      if (sid !== r.partes[1] && A.app && A.app.troca) A.app.troca({ modo: 'u', partes: [id, sid], q: {} });
      if (A.app && A.app.titulo) A.app.titulo(u.titulo);
      setTimeout(function () { try { cab.h1.focus({ preventScroll: true }); } catch (e) { /* nada */ } }, 30);
    }, function (e) {
      if (VIVO.u !== id) return;
      if (e && e.status === 404) { planejada(el, resumo, ctx); return; }
      U.limpa(el);
      el.appendChild(barraTopo(resumo, ctx));
      el.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', null, 'A unidade não carregou. Confira a internet.'),
        h('button', { type: 'button', class: 'bt', onclick: function () { monta(el, ctx); } }, 'Tentar de novo')));
    });
  }

  APRENDIZ.modo('unidade', {
    montar: monta,
    atualizar: function (el, ctx) {
      var r = ctx.rota || {}, id = r.partes && r.partes[0];
      if (VIVO.C && VIVO.C.u.id === id && VIVO.el === el) {
        var sid = r.partes[1];
        if (sid && sid !== VIVO.sessao && por(VIVO.C.u.sessoes, sid)) desenhaSessao(sid, true);
        return;
      }
      VIVO.C = null;
      monta(el, ctx);
    },
    desmontar: function () {
      if (VIVO.obs) { VIVO.obs.disconnect(); VIVO.obs = null; }
      VIVO.C = null; VIVO.u = null; VIVO.mapa = null;
    }
  });

  // o que a Lição de casa e a Revisão reaproveitam
  A.unidadeUI = {
    grau: grau, linkFonte: linkFonte, afirmacao: afirmacao, campo: campo,
    cartaz: cartaz, capa: capa, cartaFilme: cartaFilme, cartaLivro: cartaLivro, ondeAssistir: ondeAssistir, carregaFO: carregaFO, itemFO: itemFO,
    estadoCasa: estadoCasa, debate: debate, cartaoVideo: cartaoVideo, foto: foto, credito: credito, traco: traco, conexaoCartao: conexaoCartao,
    fotoAbre: fotoAbre, olheMaior: olheMaior, pecaTopo: pecaTopo, SIZES: SIZES,
    nomeNo: nomeNo, comPrep: comPrep, oQueLiga: oQueLiga, dataBR: dataBR, frenteCartao: frenteCartao, cartoesDa: cartoesDa, por: por
  };
})();
