// Aprendiz: Caderno (#/caderno[?s=notas|respostas|viagens|fios|progresso|guardar][&u=<unidade>]).
// Tudo o que é da pessoa: notas por unidade, apostas e respostas, as viagens (as respostas ao jogo "jv",
// "O que viajou? Por onde? O que virou?", de cada unidade da volta 2, numa lista só), fios que ela ligou, o progresso,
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

  var SECOES = [{ id: 'notas', rotulo: 'Notas' }, { id: 'respostas', rotulo: 'Apostas e respostas' }, { id: 'viagens', rotulo: 'As viagens' }, { id: 'fios', rotulo: 'Seus fios' }, { id: 'progresso', rotulo: 'Progresso' }, { id: 'guardar', rotulo: 'Guardar e levar' }];
  var VIVO = { el: null, ctx: null, ouvinte: null, unidades: {} };

  function resumoU(id) { return ((VIVO.ctx && VIVO.ctx.atlas && VIVO.ctx.atlas.unidades) || []).filter(function (u) { return u.id === id; })[0] || null; }
  function tituloU(id) { var u = resumoU(id); return u ? u.titulo : id; }
  function nomeNo(id) { var n = app().no ? app().no(id) : null; return n ? n.titulo : id; }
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
  function secNotas(corpo) {
    var g = G(), f = filtroU();
    var ns = g.notas(f ? { u: f } : null);
    corpo.appendChild(h('h2', null, 'Notas' + (f ? ' · ' + tituloU(f) : '')));
    if (f) corpo.appendChild(h('button', { type: 'button', class: 'link-bt', onclick: function () { A.focar({ unidade: null }, 'caderno'); desenha(); } }, 'Ver as notas de todas as unidades'));
    if (!ns.length) { corpo.appendChild(h('p', { class: 'fraco' }, 'Nenhuma nota ainda. Em cada trecho de uma unidade há um "Anotar".')); return; }
    var porU = {};
    ns.forEach(function (n) { (porU[n.u] = porU[n.u] || []).push(n); });
    Object.keys(porU).forEach(function (u) {
      var r = resumoU(u);
      var sec = h('section', { class: 'cd-u', 'data-dominio': r ? r.dominio : null }, h('h3', null, r ? U.glifo(r.dominio) : null, ' ', h('a', { href: '#/u/' + u, 'data-ir': '#/u/' + u }, tituloU(u))));
      var ul = h('ul', { class: 'cd-notas' });
      cada(porU[u].slice().reverse(), function (n) {
        var ta = null;
        var li = h('li', { class: 'cd-nota' });
        function ver() {
          U.limpa(li);
          li.appendChild(h('p', { class: 'cd-txt' }, n.texto));
          li.appendChild(h('p', { class: 'pequeno fraco' }, dataBR(n.em) + ' · trecho ' + n.bloco + ' · ',
            h('button', { type: 'button', class: 'link-bt', onclick: editar }, 'editar'), ' · ',
            h('button', { type: 'button', class: 'link-bt', onclick: function () { g.apagaNota(n.id); desenha(); } }, 'apagar')));
        }
        function editar() {
          U.limpa(li);
          ta = h('textarea', { rows: '4', maxlength: '4000', 'aria-label': 'Editar a nota' });
          ta.value = n.texto;
          li.appendChild(ta);
          li.appendChild(h('div', { class: 'campo-pe' },
            h('button', { type: 'button', class: 'bt', onclick: function () { g.nota({ id: n.id, u: n.u, bloco: n.bloco, texto: ta.value }); desenha(); } }, 'Guardar'),
            h('button', { type: 'button', class: 'link-bt', onclick: ver }, 'Cancelar')));
          ta.focus();
        }
        ver();
        ul.appendChild(li);
      });
      sec.appendChild(ul);
      corpo.appendChild(sec);
    });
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
    cad.notas.forEach(function (n) { poe(n.u, '- Nota (' + dataBR(n.em) + '): ' + n.texto.replace(/\n+/g, ' ')); });
    Object.keys(cad.apostas).forEach(function (k) { poe(k.split('.')[0], '- Aposta (' + dataBR(cad.apostas[k].em) + '): ' + cad.apostas[k].texto.replace(/\n+/g, ' ')); });
    Object.keys(cad.respostas).forEach(function (k) { if (!/\.lentes-ordem$/.test(k)) poe(k.split('.')[0], '- ' + rotuloChave(k) + ' (' + dataBR(cad.respostas[k].em) + '): ' + cad.respostas[k].texto.replace(/\n+/g, ' ')); });
    Object.keys(porU).forEach(function (u) { linhas.push('## ' + (u === 'brincar' ? 'Brincar' : tituloU(u)), ''); linhas.push.apply(linhas, porU[u]); linhas.push(''); });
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
        imp.appendChild(h('p', null, 'O arquivo tem: ' + [r.unidades + ' unidades com sessões feitas', r.cartoes + ' cartões', r.notas + ' notas', r.apostas + ' apostas', r.respostas + ' respostas', r.fios + ' fios'].join(', ') + '.' + (r.exportado_em ? ' Exportado em ' + dataBR(r.exportado_em) + '.' : '')));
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
    caixa.appendChild(h('div', { class: 'cd-sec' }, h('p', { class: 'k' }, 'Começar do zero'), apaga, h('p', { class: 'pequeno fraco' }, 'Apaga sessões, cartões, notas e respostas. Fica uma cópia para Desfazer.')));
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
    var conta = { notas: cad.notas.length, respostas: Object.keys(cad.apostas).length + Object.keys(cad.respostas).filter(function (k) { return !/\.lentes-ordem$/.test(k); }).length, viagens: contaViagens(), fios: cad.fios_meus.length };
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
      else if (s === 'respostas') secRespostas(corpo);
      else if (s === 'viagens') secViagens(corpo);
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
        VIVO.ouvinte = function (ev) { var o = ev.detail && ev.detail.o_que; if ((o === 'importa' || o === 'apaga') && VIVO.el && !VIVO.el.hidden) desenha(); };
        window.addEventListener('aprendiz:guarda', VIVO.ouvinte);
      }
    },
    atualizar: function (el, ctx) { VIVO.el = el; VIVO.ctx = ctx; desenha(); if (!VIVO.ouvinte) A.modos.caderno.montar(el, ctx); },
    desmontar: function () { if (VIVO.ouvinte) { window.removeEventListener('aprendiz:guarda', VIVO.ouvinte); VIVO.ouvinte = null; } }
  });
})();
