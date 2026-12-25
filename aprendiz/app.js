// Aprendiz: a casca viva. Rotas no # (o # vence o guardado), foco compartilhado, navegação
// (barra de baixo no celular, destinos no topo no computador), tema Sistema · Claro · Escuro,
// busca local, sobretelas presas ao botão, o visor (ver maior: foto, peça, mapa, ficha), cronômetro de 30 minutos
// (5 / 15 / 10) e o service worker.
// O painel ao lado (no computador) ou por cima (no celular) mostra a unidade (#/u/<id>[/<sessão>], modo "unidade")
// ou o ponto do atlas com o verbete (#/p/<id>[/<seção>], modo "ponto"); os dois entram no histórico e o Voltar fecha.
// A busca acha por título, outros nomes (busca.json > o), lugar e ano, sem acento e com uma letra errada; quando
// o nome não basta, procura no texto (busca-texto.json, sob demanda). Vazia, sugere um deus, uma história, um povo.
// Contrato em aprendiz/CONTRATO.md (seções 4 a 7 e 13). Texto na página só por textContent (U.h).
(function (g) {
  'use strict';
  var A = g.APRENDIZ;
  if (!A) return;
  var U = A.util, h = U.h, doc = document, html = doc.documentElement;

  var MQ_COMP = g.matchMedia('(min-width: 900px)');
  var MQ_LADO = g.matchMedia('(min-width: 1100px)');
  var MQ_ESCURO = g.matchMedia('(prefers-color-scheme: dark)');
  var ROTULO = { trilha: 'Trilha', atlas: 'Atlas', brincar: 'Brincar', casa: 'Lição de casa', revisar: 'Revisar', caderno: 'Caderno', sobre: 'Sobre', u: 'Unidade', p: 'Ponto' };
  // modos que abrem no painel: a rota -> o nome do modo (arquivo modos/<nome>.js)
  var NO_PAINEL = { u: 'unidade', p: 'ponto' };
  var EXEMPLO = /[?&]exemplo=1(&|$)/.test(g.location.search);

  var ATLAS = null;
  var est = { rota: null, base: 'trilha', baseRota: { modo: 'trilha', partes: [], q: {} }, podeVoltar: false, montados: {}, ativos: {}, primeira: true };
  var conteudo, painel;

  // guarda pode faltar (arquivo não carregou): tudo segue, só não guarda
  var NADA = { ok: function () { return false; }, ui: function () { return undefined; }, ultimo: function () { return null; }, cartoes: function () { return {}; }, sessao: function () {}, feitas: function () { return {}; },
    pontos: function () { return {}; }, lido: function () { return null; }, depois: function () { return false; }, depoisTudo: function () { return []; }, marcaLido: function () { return { ok: false, entraram: 0, sairam: 0 }; } };
  function G() { return A.guarda || NADA; }

  // ---------- utilidades da casca ----------
  function ehComputador() { return MQ_COMP.matches; }
  function ladoALado() { return MQ_LADO.matches; }
  function noCampo(el) { el = el || doc.activeElement; return !!(el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)); }
  function focaveis(el) {
    return Array.prototype.filter.call(el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.hidden && x.offsetParent !== null; });
  }
  function erroCarga(el, texto, tentar) {
    U.limpa(el);
    el.appendChild(h('div', { class: 'erro-carga', role: 'alert' },
      h('p', null, texto),
      tentar ? h('button', { type: 'button', class: 'bt', onclick: tentar }, 'Tentar de novo') : null));
  }

  // ---------- tema ----------
  function temaGuardado() { var t = G().ui('tema'); return t === 'claro' || t === 'escuro' ? t : 'sistema'; }
  function temaResolvido() { var t = temaGuardado(); return t === 'sistema' ? (MQ_ESCURO.matches ? 'escuro' : 'claro') : t; }
  var temaAntes = null;
  function aplicaTema() {
    try {
      var t = temaGuardado();
      if (t === 'claro') html.setAttribute('data-theme', 'light');
      else if (t === 'escuro') html.setAttribute('data-theme', 'dark');
      else html.removeAttribute('data-theme');
      var r = temaResolvido();
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', getComputedStyle(html).getPropertyValue('--fundo').trim() || (r === 'escuro' ? '#1e1416' : '#f7f2e8'));
      var bt = doc.getElementById('bt-tema');
      if (bt) bt.setAttribute('aria-label', 'Tema: ' + (t === 'sistema' ? 'o do sistema' : t));
      if (r !== temaAntes) { temaAntes = r; A.emite('aprendiz:tema', { tema: r }); }
    } catch (e) { /* o tema não é essencial */ }
  }
  function menuTema(bt) {
    sobretela(bt, function (el, fecha) {
      el.appendChild(h('p', { class: 'sob-tit' }, 'Tema'));
      var atual = temaGuardado();
      [['sistema', 'O do sistema'], ['claro', 'Claro (papel)'], ['escuro', 'Escuro (noite)']].forEach(function (o) {
        el.appendChild(h('button', {
          type: 'button', class: 'sob-item', role: 'menuitemradio', 'aria-checked': o[0] === atual ? 'true' : 'false',
          onclick: function () { G().ui('tema', o[0]); aplicaTema(); fecha(); }
        }, o[1]));
      });
    }, { rotulo: 'Tema', role: 'menu' });
  }

  // ---------- sobretela presa ao botão (no celular, folha de baixo) ----------
  var SOB = null;
  function fechaSobretela(semFoco) {
    if (!SOB) return;
    var s = SOB; SOB = null;
    try { s.el.remove(); s.veu.remove(); } catch (e) { /* nada */ }
    doc.removeEventListener('keydown', s.tecla, true);
    g.removeEventListener('resize', s.pos);
    if (s.botao) { s.botao.setAttribute('aria-expanded', 'false'); if (!semFoco && s.botao.isConnected) try { s.botao.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
    if (s.aoFechar) try { s.aoFechar(); } catch (e) { /* nada */ }
  }
  /** abre uma sobretela presa ao botão: montar(el, fecha). opcoes: { rotulo, role, largura, aoFechar, folha } */
  function sobretela(botao, montar, opcoes) {
    opcoes = opcoes || {};
    if (SOB && SOB.botao === botao) { fechaSobretela(); return null; }
    fechaSobretela(true);
    var folha = opcoes.folha === true || (opcoes.folha !== false && !ehComputador());
    var el = h('div', { class: 'sobretela' + (folha ? ' folha' : ''), role: opcoes.role || 'dialog', 'aria-label': opcoes.rotulo || 'Opções', tabindex: '-1' });
    var veu = h('div', { class: 'sobretela-veu' + (folha ? ' folha' : '') });
    veu.addEventListener('click', function () { fechaSobretela(); });
    if (folha) el.appendChild(h('div', { class: 'folha-pega', 'aria-hidden': 'true' }));
    doc.body.appendChild(veu); doc.body.appendChild(el);
    try { montar(el, function () { fechaSobretela(); }); } catch (e) { el.appendChild(h('p', { class: 'fraco' }, 'Não deu para abrir isto agora.')); }
    function pos() {
      if (folha || !botao) return;
      var r = botao.getBoundingClientRect(), w = el.offsetWidth, vw = doc.documentElement.clientWidth;
      var esq = Math.max(8, Math.min(r.right - w, vw - w - 8));
      if (opcoes.alinha === 'esquerda') esq = Math.max(8, Math.min(r.left, vw - w - 8));
      el.style.setProperty('top', Math.round(r.bottom + 8) + 'px');
      el.style.setProperty('left', Math.round(esq) + 'px');
      el.style.setProperty('max-height', Math.max(200, g.innerHeight - r.bottom - 24) + 'px');
    }
    // a largura é da sobretela presa ao botão; a folha de baixo (celular) vai de borda a borda
    if (opcoes.largura && !folha) el.style.setProperty('width', opcoes.largura);
    pos();
    function tecla(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fechaSobretela(); return; }
      if (ev.key === 'Tab') {
        var l = focaveis(el); if (!l.length) return;
        if (ev.shiftKey && doc.activeElement === l[0]) { ev.preventDefault(); l[l.length - 1].focus(); }
        else if (!ev.shiftKey && doc.activeElement === l[l.length - 1]) { ev.preventDefault(); l[0].focus(); }
      }
    }
    doc.addEventListener('keydown', tecla, true);
    g.addEventListener('resize', pos);
    if (botao) botao.setAttribute('aria-expanded', 'true');
    SOB = { el: el, veu: veu, botao: botao, tecla: tecla, pos: pos, aoFechar: opcoes.aoFechar };
    var f = focaveis(el);
    try { (f[0] || el).focus({ preventScroll: true }); } catch (e) { /* nada */ }
    return el;
  }

  // ---------- visor: ver maior ----------
  // Uma janela só (dialog.visor), criada na primeira vez: no celular a tela inteira, no computador uma janela larga no
  // meio. Abre com showModal (o resto da página fica inerte e o foco preso dentro) e entra no histórico na mesma URL
  // (pushState): o Voltar do navegador fecha sem trocar de tela, porque o roteador só ouve hashchange. Fechar pelo X, Esc,
  // véu ou "cancel" faz history.back() e ignora o popstate que vem. A página de trás fica parada e o foco volta à origem.
  // visor({ titulo, montar(palco, fecha), aoFechar(), origem (o botão que abriu), de (elemento da página de onde vêm a cor
  //   do domínio e a da era), classe, acoes: [{ rotulo, fn, pri }] (no rodapé; fn roda depois de o visor fechar) })
  // visor.leva(els, opcoes): leva elementos já montados (a peça, o quadro do "Olhe de perto") para o visor e, ao fechar,
  //   devolve cada um ao seu lugar (fica um espaço da mesma altura enquanto isso). A peça se redesenha pela largura.
  // visor.foto({ src, largura, altura, alt, legenda, credito (nó), titulo, origem, de }): a imagem inteira; tocar nela
  //   alterna entre inteira e o tamanho real (rola dentro do visor).
  var VIS = { dlg: null, tit: null, palco: null, pe: null, aberto: false, op: null, hist: false, ignora: false, depois: null, t: null, y: 0, py: 0, focoPend: false };
  function txtV(t) { return t == null ? '' : String(t); }
  function sinalMaior() {
    return U.s('svg', { class: 'vm-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
      U.s('path', { d: 'M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6' }));
  }
  function visorCria() {
    if (VIS.dlg) return VIS.dlg;
    VIS.tit = h('h2', { id: 'visor-t', class: 'visor-t' });
    var fecha = h('button', { type: 'button', class: 'bt visor-fecha', onclick: function () { visorFecha(); } },
      U.s('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' }, U.s('path', { d: 'M6 6l12 12M18 6L6 18' })),
      h('span', null, 'Fechar'));
    VIS.palco = h('div', { class: 'visor-palco' });
    VIS.pe = h('div', { class: 'visor-pe', hidden: true });
    var dlg = h('dialog', { class: 'visor', 'aria-labelledby': 'visor-t' },
      h('div', { class: 'visor-caixa' }, h('div', { class: 'visor-topo' }, VIS.tit, fecha), VIS.palco, VIS.pe));
    dlg.addEventListener('keydown', function (ev) {
      try {
        if (ev.key === 'Escape') {
          // o Esc é do visor: não chega ao app (que fecharia o painel do ponto). Se a peça usou o Esc, ela fica com ele.
          ev.stopPropagation();
          if (ev.defaultPrevented) return;
          ev.preventDefault(); visorFecha(); return;
        }
        if (ev.key === 'Tab' && dlg.classList.contains('visor-sem')) {
          var l = focaveis(dlg); if (!l.length) return;
          if (ev.shiftKey && doc.activeElement === l[0]) { ev.preventDefault(); l[l.length - 1].focus(); }
          else if (!ev.shiftKey && doc.activeElement === l[l.length - 1]) { ev.preventDefault(); l[0].focus(); }
        }
      } catch (e) { /* nada */ }
    });
    // o "cancel" do navegador (Esc sem foco dentro, o voltar do Android): fecha pelo mesmo caminho
    dlg.addEventListener('cancel', function (ev) { try { ev.preventDefault(); visorFecha(); } catch (e) { /* nada */ } });
    // o arrasto que começa dentro da janela e termina no véu não fecha (o click cai no dialog, o ancestral comum)
    dlg.addEventListener('pointerdown', function (ev) { VIS.baixoNoVeu = ev.target === dlg; });
    dlg.addEventListener('click', function (ev) {
      try {
        // o clique no véu cai no próprio dialog (a caixa de dentro ocupa tudo)
        if (ev.target === dlg) { if (VIS.baixoNoVeu !== false) visorFecha(); VIS.baixoNoVeu = null; return; }
        // link do app sem data-ir dentro do visor: o visor fecha antes de trocar de tela (data-ir passa por A.ir)
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="#/"]') : null;
        if (a && !a.hasAttribute('data-ir') && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && !ev.button) { ev.preventDefault(); A.ir(a.getAttribute('href')); }
      } catch (e) { /* nada */ }
    });
    doc.body.appendChild(dlg);
    VIS.dlg = dlg;
    return dlg;
  }
  /** tira o conteúdo do visor (devolve o que foi levado) sem fechar */
  function visorEsvazia() {
    var op = VIS.op; VIS.op = null;
    if (op && op.aoFechar) try { op.aoFechar(); } catch (e) { /* nada */ }
    if (VIS.palco) U.limpa(VIS.palco);
    if (VIS.pe) { U.limpa(VIS.pe); VIS.pe.hidden = true; }
    return op;
  }
  function visor(op) {
    op = op || {};
    try {
      var dlg = visorCria();
      fechaSobretela(true);
      var jaAberto = VIS.aberto;
      if (jaAberto) visorEsvazia();
      VIS.op = op;
      VIS.tit.textContent = txtV(op.titulo) || 'Ver maior';
      // a cor do domínio e a da era seguem a página de onde a coisa veio
      var de = op.de || op.origem;
      ['data-dominio', 'data-era'].forEach(function (k) {
        var x = de && de.closest ? de.closest('[' + k + ']') : null;
        if (x) dlg.setAttribute(k, x.getAttribute(k)); else dlg.removeAttribute(k);
      });
      dlg.setAttribute('class', 'visor' + (op.classe ? ' ' + op.classe : '') + (dlg.classList.contains('visor-sem') ? ' visor-sem' : ''));
      var acoes = Array.isArray(op.acoes) ? op.acoes.filter(function (x) { return x && x.rotulo; }) : [];
      acoes.forEach(function (x) {
        VIS.pe.appendChild(h('button', { type: 'button', class: 'bt' + (x.pri ? ' pri' : ''), onclick: function () { visorFecha({ depois: typeof x.fn === 'function' ? x.fn : null, semFoco: true }); } }, txtV(x.rotulo)));
      });
      VIS.pe.hidden = !acoes.length;
      if (!jaAberto) {
        VIS.y = g.scrollY || 0; VIS.py = painel ? painel.scrollTop : 0;
        var modal = false;
        if (typeof dlg.showModal === 'function') { try { dlg.showModal(); modal = true; } catch (e) { modal = false; } }
        if (!modal) { dlg.setAttribute('open', ''); dlg.classList.add('visor-sem'); }
        VIS.aberto = true;
        html.classList.add('visor-aberto');
        // uma entrada no histórico na mesma URL: o Voltar fecha o visor (com um back pendente, não empilha outra)
        if (!VIS.ignora) { try { g.history.pushState({ visor: 1 }, '', g.location.href); VIS.hist = true; } catch (e) { VIS.hist = false; } }
        else VIS.hist = false;
      }
      try { if (typeof op.montar === 'function') op.montar(VIS.palco, function () { visorFecha(); }); }
      catch (e) { if (g.console) console.warn('visor:', e); VIS.palco.appendChild(h('p', { class: 'fraco' }, 'Não deu para mostrar isto maior agora.')); }
      VIS.palco.scrollTop = 0; VIS.palco.scrollLeft = 0;
      var f = dlg.querySelector('.visor-fecha');
      try { if (f) f.focus({ preventScroll: true }); } catch (e) { /* nada */ }
      U.anuncia('Aberto maior: ' + (txtV(op.titulo) || 'ver maior') + '. Esc fecha.');
      return { fecha: function () { visorFecha(); }, palco: VIS.palco };
    } catch (e) {
      if (g.console) console.warn('visor:', e);
      return null;
    }
  }
  /** fecha o visor. o = { depois (roda já fechado, com o histórico de volta), semHistoria (o Voltar já tirou a entrada,
      ou a tela trocou), semFoco } */
  function visorFecha(o) {
    o = o || {};
    if (!VIS.aberto) { if (o.depois) try { o.depois(); } catch (e) { /* nada */ } return; }
    VIS.aberto = false;
    var op = null, dlg = VIS.dlg;
    try { op = visorEsvazia(); } catch (e) { /* nada */ }
    try { if (!dlg.classList.contains('visor-sem') && typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); } catch (e) { dlg.removeAttribute('open'); }
    dlg.classList.remove('visor-sem');
    html.classList.remove('visor-aberto');
    // a página de trás fica onde estava
    try {
      if (Math.abs((g.scrollY || 0) - VIS.y) > 1) g.scrollTo(0, VIS.y);
      if (painel && Math.abs(painel.scrollTop - VIS.py) > 1) painel.scrollTop = VIS.py;
    } catch (e) { /* nada */ }
    var org = op && op.origem;
    if (!o.semFoco && org && org.isConnected) try { org.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    var depois = typeof o.depois === 'function' ? o.depois : null;
    if (VIS.hist && !o.semHistoria) {
      VIS.hist = false; VIS.ignora = true; VIS.depois = depois;
      clearTimeout(VIS.t);
      // se o popstate não vier (navegador sem histórico), segue assim mesmo
      VIS.t = setTimeout(visorVoltou, 700);
      try { g.history.back(); } catch (e) { visorVoltou(); }
    } else {
      VIS.hist = false;
      visorAcerta();
      if (depois) try { depois(); } catch (e) { /* nada */ }
    }
  }
  /** o back pedido ao fechar chegou (ou o tempo acabou) */
  function visorVoltou() {
    if (!VIS.ignora) return;
    VIS.ignora = false; clearTimeout(VIS.t);
    var d = VIS.depois; VIS.depois = null;
    visorAcerta();
    if (d) try { d(); } catch (e) { /* nada */ }
  }
  /** o foco mudou com o visor aberto: o # da tela é reescrito agora (antes, iria para a entrada do visor) */
  function visorAcerta() {
    if (!VIS.focoPend) return;
    VIS.focoPend = false;
    try { if (est.rota) { var hash = montaHash(est.rota, A.foco); if (hash !== g.location.hash) g.history.replaceState(g.history.state, '', hash); } } catch (e) { /* nada */ }
  }
  g.addEventListener('popstate', function () {
    try {
      if (BUSCA.ignora) { buscaVoltou(); return; }
      if (VIS.ignora) { visorVoltou(); return; }
      if (VIS.aberto) { visorFecha({ semHistoria: true }); return; }
      if (BUSCA.hist && html.classList.contains('busca-aberta')) { BUSCA.hist = false; fechaBusca(); return; }
      // o Avançar (ou o gesto da borda) caiu numa entrada de visor ou de busca que já fechou: mesma tela, então volta
      // na hora para a de baixo, sem deixar um passo morto no histórico
      var st = g.history.state;
      if (st && (st.visor || st.busca)) { try { g.history.back(); } catch (e) { /* nada */ } }
    } catch (e) { /* nada */ }
  });
  /** leva elementos já montados para o visor e os devolve ao fechar */
  function visorLeva(els, op) {
    op = op || {};
    var lista = (els || []).filter(function (e) { return e && e.parentNode; });
    if (!lista.length) return null;
    var lugares = [];
    return visor({
      titulo: op.titulo, origem: op.origem, de: op.de || lista[0], classe: op.classe, acoes: op.acoes,
      montar: function (palco) {
        lista.forEach(function (e) {
          try {
            var alto = Math.round(e.getBoundingClientRect().height);
            var lugar = h('div', { class: 'visor-lugar', 'aria-hidden': 'true' });
            lugar.style.setProperty('height', alto + 'px');
            e.parentNode.insertBefore(lugar, e);
            lugares.push([e, lugar]);
            palco.appendChild(e);
          } catch (x) { /* fica onde está */ }
        });
        if (typeof op.aoAbrir === 'function') try { op.aoAbrir(palco); } catch (x) { /* nada */ }
      },
      aoFechar: function () {
        lugares.forEach(function (x) {
          try { if (x[1].parentNode) x[1].parentNode.replaceChild(x[0], x[1]); else if (x[0].parentNode) x[0].parentNode.removeChild(x[0]); } catch (e) { /* nada */ }
        });
        lugares = [];
        if (typeof op.aoFechar === 'function') try { op.aoFechar(); } catch (e) { /* nada */ }
      }
    });
  }
  /** a imagem inteira, com legenda e crédito; tocar nela alterna entre inteira e o tamanho real */
  function visorFoto(o) {
    o = o || {};
    if (typeof o.src !== 'string' || !o.src) return null;
    // o título é a primeira frase da legenda (a legenda inteira fica embaixo da imagem)
    var tit = String(o.titulo || o.legenda || o.alt || 'Imagem'), ponto = tit.indexOf('. ');
    if (ponto > 12) tit = tit.slice(0, ponto + 1);
    if (tit.length > 90) tit = tit.slice(0, 88).replace(/\s+\S*$/, '') + '…';
    return visor({
      titulo: tit, origem: o.origem, de: o.de, classe: 'visor-de-foto',
      montar: function (palco) {
        var img = h('img', { src: o.src, alt: txtV(o.alt), width: String(+o.largura || 1280), height: String(+o.altura || 860), decoding: 'async' });
        var q = h('button', { type: 'button', class: 'visor-foto-q', 'aria-pressed': 'false', 'aria-label': 'Ver no tamanho real' }, img);
        var fig = h('figure', { class: 'visor-foto' }, q,
          h('figcaption', null, o.legenda ? h('span', { class: 'legenda' }, txtV(o.legenda)) : null, o.credito || null));
        q.addEventListener('click', function (ev) {
          try {
            var real = !fig.classList.contains('real');
            // o ponto tocado fica perto do mesmo lugar ao ampliar
            var r = img.getBoundingClientRect(), fx = r.width ? (ev.clientX - r.left) / r.width : 0.5, fy = r.height ? (ev.clientY - r.top) / r.height : 0.5;
            fig.classList.toggle('real', real);
            q.setAttribute('aria-pressed', real ? 'true' : 'false');
            if (real) {
              var w = img.getBoundingClientRect();
              palco.scrollLeft = Math.max(0, fx * w.width - palco.clientWidth / 2);
              palco.scrollTop = Math.max(0, fy * w.height - palco.clientHeight / 2);
            } else { palco.scrollLeft = 0; palco.scrollTop = 0; }
          } catch (e) { /* nada */ }
        });
        palco.appendChild(fig);
      }
    });
  }
  visor.fecha = function () { visorFecha(); };
  visor.aberto = function () { return VIS.aberto; };
  visor.leva = visorLeva;
  visor.foto = visorFoto;
  visor.sinal = sinalMaior;
  /** o botão de ver maior no canto (36 px à vista, 44 de toque) */
  visor.botao = function (rotulo, fn) {
    return h('button', { type: 'button', class: 'vm-bt', 'aria-label': rotulo || 'Ver maior', title: rotulo || 'Ver maior', onclick: function (ev) { ev.stopPropagation(); fn(this); } }, sinalMaior());
  };

  // ---------- rotas ----------
  /** escreve o # de uma rota com o foco (sem repetir a unidade da própria rota) */
  function montaHash(r, foco) {
    var f = foco || A.foco;
    if (r.modo === 'u' && f.unidade && f.unidade === r.partes[0]) f = { no: f.no, unidade: null, anos: f.anos, dominios: f.dominios };
    // no ponto, o foco no=<id> é o próprio ponto: não vai no #
    if (r.modo === 'p' && f.no) f = { no: null, unidade: f.unidade, anos: f.anos, dominios: f.dominios };
    return A.montaRota({ modo: r.modo, partes: r.partes, q: r.q }, f);
  }
  // A.ir passa por aqui: trocar de tela mantém o foco (se o destino não diz outro)
  g.addEventListener('aprendiz:ir', function (ev) {
    try {
      ev.preventDefault();
      var alvo = ev.detail && ev.detail.rota ? String(ev.detail.rota) : '#/trilha';
      var r = A.lerRota(alvo);
      var vai = function () {
        var hash = /[?&](no|u|anos|dom)=/.test(alvo) ? alvo : montaHash(r, A.foco);
        if (g.location.hash === hash) trata();
        else g.location.hash = hash;
      };
      // com o visor aberto, ele fecha primeiro (e tira a entrada dele do histórico); a troca de tela vem depois
      if (VIS.aberto || VIS.ignora) { if (VIS.aberto) visorFecha({ depois: vai, semFoco: true }); else { var d0 = VIS.depois; VIS.depois = function () { if (d0) d0(); vai(); }; } return; }
      vai();
    } catch (e) { /* sem cancelar, o base.js troca o # sozinho */ }
  });
  // o foco mudou em algum modo: reescreve o # sem entrar no histórico
  g.addEventListener('aprendiz:foco', function (ev) {
    try {
      if (!est.rota || (ev.detail && ev.detail.origem === 'rota')) return;
      // com o visor aberto, a entrada de cima é a dele: o # da tela é reescrito quando ele fechar
      if (VIS.aberto || VIS.ignora) { VIS.focoPend = true; return; }
      var hash = montaHash(est.rota, A.foco);
      if (hash !== g.location.hash) g.history.replaceState(g.history.state, '', hash);
    } catch (e) { /* nada */ }
  });
  g.addEventListener('hashchange', function () { trata(); });

  function trata() {
    if (!ATLAS) return;
    var r = A.lerRota();
    var f = r.foco;
    if (r.modo === 'u' && r.partes[0]) f = { no: f.no, unidade: r.partes[0], anos: f.anos, dominios: f.dominios };
    // abrir um ponto acende o mesmo ponto no atlas ao lado (o # não repete o no=)
    if (r.modo === 'p' && r.partes[0]) f = { no: r.partes[0], unidade: f.unidade, anos: f.anos, dominios: f.dominios };
    A.focar(f, 'rota');
    mostra(r);
  }

  function secao(nome, onde) {
    var s = doc.getElementById('modo-' + nome);
    if (!s) { s = h('section', { id: 'modo-' + nome, class: 'modo', 'data-modo': nome, 'aria-label': ROTULO[nome === 'unidade' ? 'u' : nome === 'ponto' ? 'p' : nome] || nome }); onde.appendChild(s); }
    else if (s.parentNode !== onde) onde.appendChild(s);
    return s;
  }
  function desmonta(nome) {
    var s = doc.getElementById('modo-' + nome);
    if (s) s.hidden = true;
    if (!est.ativos[nome]) return;
    est.ativos[nome] = false;
    var def = A.modos[nome];
    if (def && def.desmontar) try { def.desmontar(s); } catch (e) { /* nada */ }
  }
  function ctxDe(r) { return { atlas: ATLAS, rota: r, foco: A.foco }; }
  /** mostra o modo `nome` dentro de `onde`, com a rota r */
  function abreModo(nome, onde, r) {
    Array.prototype.forEach.call(onde.querySelectorAll(':scope > section.modo'), function (s) {
      if (s.getAttribute('data-modo') !== nome) desmonta(s.getAttribute('data-modo'));
    });
    var vazia = onde.querySelector(':scope > .carregando-app');
    if (vazia) vazia.remove();
    var s = secao(nome, onde);
    s.hidden = false;
    var pronto = A.modos[nome] ? Promise.resolve(A.modos[nome]) : A.carregaModo(nome);
    return pronto.then(function (def) {
      if (s.hidden) return;
      var ctx = ctxDe(r);
      try {
        if (!est.montados[nome]) { est.montados[nome] = true; est.ativos[nome] = true; U.limpa(s); def.montar(s, ctx); }
        else if (def.atualizar) { est.ativos[nome] = true; def.atualizar(s, ctx); }
        else {
          if (est.ativos[nome] && def.desmontar) try { def.desmontar(s); } catch (e) { /* nada */ }
          est.ativos[nome] = true; U.limpa(s); def.montar(s, ctx);
        }
      } catch (e) {
        if (g.console) console.warn('modo ' + nome + ':', e);
        erroCarga(s, 'Esta tela teve um problema ao abrir.', function () { est.montados[nome] = false; abreModo(nome, onde, r); });
      }
    }, function () {
      if (nome === 'ponto' && pontoReserva(s, r)) return;
      erroCarga(s, 'Esta parte do Aprendiz ainda não está pronta ou não carregou.', function () { abreModo(nome, onde, r); });
    });
  }
  /** quando o modo "ponto" não carrega (sem internet antes de guardar, ou arquivo ausente): o ponto pelo atlas,
      que está sempre carregado (título, data, lugar, resumo), e o caminho para o atlas */
  function pontoReserva(s, r) {
    try {
      var n = A.app.no(r.partes[0]);
      U.limpa(s);
      if (!n) { s.appendChild(h('div', { class: 'erro-carga', role: 'alert' }, h('p', null, 'Este ponto não está no atlas.'), h('a', { class: 'bt', href: '#/atlas', 'data-ir': 'atlas' }, 'Abrir o atlas'))); return true; }
      var dom = A.app.dominio(n.dominio), tp = tipoPonto(n);
      s.appendChild(h('article', { class: 'pr-reserva leitura-col', 'data-dominio': n.dominio, 'data-era': n.era || null },
        h('p', { class: 'k' }, U.glifo(n.dominio), ' ', (dom ? dom.nome : '') + (tp.rotulo ? ' · ' + tp.rotulo : '')),
        h('h1', { tabindex: '-1' }, n.titulo || n.id),
        (n.nomes || []).length ? h('p', { class: 'pequeno fraco' }, 'Outros nomes: ' + n.nomes.join(', ')) : null,
        h('p', { class: 'pequeno' }, [n.quando_txt, n.lugar].filter(Boolean).join(' · ')),
        n.resumo ? h('p', null, n.resumo) : null,
        h('p', { class: 'pequeno fraco' }, n.verbete ? 'O resto deste ponto abre com internet.' : 'Este ponto ainda tem só o resumo.'),
        h('div', { class: 'pr-reserva-acoes' },
          h('button', { type: 'button', class: 'bt', onclick: function () { est.montados.ponto = false; abreModo('ponto', painel, r); } }, 'Tentar de novo'),
          h('button', { type: 'button', class: 'bt', onclick: function () { A.focar({ no: n.id }, 'ponto'); A.ir({ modo: 'atlas', q: {} }); } }, 'Ver no atlas'))));
      A.app.titulo(n.titulo);
      return true;
    } catch (e) { return false; }
  }

  function noPainel(r) { return !!(r && NO_PAINEL[r.modo]); }
  function mostra(r) {
    var antes = est.rota;
    var ehU = noPainel(r);
    if (ehU && !r.partes[0]) { g.location.replace(r.modo === 'p' ? '#/atlas' : '#/trilha'); return; }
    est.vez = (est.vez || 0) + 1;   // trocou de tela (a busca aberta não volta a rolagem de antes)
    // a tela trocou com o visor aberto (um link de fora do app.js): ele fecha, sem voltar no histórico
    if (VIS.aberto) visorFecha({ semHistoria: true, semFoco: true });
    est.rota = r;
    html.setAttribute('data-modo', r.modo);
    fechaSobretela(true);
    fechaBusca(); BUSCA.hist = false;
    if (ehU) {
      // de uma tela de base para o painel: o Voltar do navegador fecha. Trocar de unidade para ponto (ou de um ponto
      // para outro) dentro do painel mantém o que havia: o Voltar volta ao anterior e, no fim, à base.
      if (antes && !noPainel(antes)) est.podeVoltar = true;
      else if (!antes) {
        est.podeVoltar = false;
        // link mandado direto para um ponto: a base ao lado é o atlas
        if (r.modo === 'p') { est.base = 'atlas'; est.baseRota = { modo: 'atlas', partes: [], q: {} }; }
      }
      painel.hidden = false;
      painel.setAttribute('aria-label', r.modo === 'p' ? 'Ponto aberto' : 'Unidade aberta');
      html.classList.add('com-painel');
      html.setAttribute('data-painel', NO_PAINEL[r.modo]);
      abreModo(NO_PAINEL[r.modo], painel, r);
      if (ladoALado()) abreBase();
      marcaDestinos(est.base);
      if (!antes || antes.modo !== r.modo || antes.partes[0] !== r.partes[0]) {
        if (!ladoALado()) g.scrollTo(0, 0);
        if (!antes || antes.modo !== r.modo || r.modo === 'p') painel.scrollTop = 0;
      }
    } else {
      est.base = r.modo; est.baseRota = r; est.podeVoltar = false;
      if (!painel.hidden) { desmonta('unidade'); desmonta('ponto'); painel.hidden = true; }
      html.classList.remove('com-painel', 'painel-cheio');
      html.removeAttribute('data-painel');
      abreModo(r.modo, conteudo, r);
      marcaDestinos(r.modo);
      if (antes && antes.modo !== r.modo) g.scrollTo(0, 0);
    }
    if (!ehU) doc.title = (ROTULO[r.modo] || 'Aprendiz') + ' · Aprendiz';
    // a tela de base (com o painel aberto, a de antes): o CSS mostra a régua só onde ela filtra ou acende
    html.setAttribute('data-base', est.base);
    try { G().ultimo(g.location.hash); } catch (e) { /* nada */ }
    A.emite('aprendiz:modo', { modo: r.modo, antes: antes ? antes.modo : null });
    // foco para leitores de tela (não na primeira carga)
    if (!est.primeira && (!antes || antes.modo !== r.modo || ehU)) {
      setTimeout(function () {
        var alvo = ehU ? painel : conteudo;
        var t = alvo.querySelector('section.modo:not([hidden]) h1');
        if (t) { if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
      }, 120);
    }
    est.primeira = false;
  }
  function abreBase() {
    var s = doc.getElementById('modo-' + est.base);
    if (s && !s.hidden && est.ativos[est.base]) return;
    abreModo(est.base, conteudo, est.baseRota);
  }
  function marcaDestinos(modo) {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-destino]'), function (a) {
      if (a.getAttribute('data-destino') === modo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  /** fecha a unidade (ou o ponto) aberta no painel: Voltar do navegador se ela foi aberta de dentro do app */
  function fechaUnidade() {
    if (est.podeVoltar && g.history.length > 1) { g.history.back(); return; }
    g.location.replace(montaHash(est.baseRota, A.foco));
  }
  function telaCheia(liga) {
    if (liga == null) liga = !html.classList.contains('painel-cheio');
    html.classList.toggle('painel-cheio', !!liga);
    try { G().ui('tela_cheia', !!liga); } catch (e) { /* nada */ }
    if (!liga && ladoALado() && noPainel(est.rota)) abreBase();
    return !!liga;
  }
  /** troca a rota sem recarregar o modo (ex.: a sessão dentro da unidade) */
  function troca(r) {
    try {
      est.rota = { modo: r.modo, partes: (r.partes || []).slice(), q: r.q || {} , foco: A.foco };
      var hash = montaHash(est.rota, A.foco);
      if (hash !== g.location.hash) g.history.replaceState(g.history.state, '', hash);
      G().ultimo(hash);
    } catch (e) { /* nada */ }
  }
  MQ_LADO.addEventListener('change', function () {
    try { if (noPainel(est.rota) && ladoALado()) abreBase(); } catch (e) { /* nada */ }
  });

  // ---------- contagem da revisão (selo no destino) ----------
  function atualizaContas() {
    try {
      var R = A.revisao;
      if (!R || !A.guarda) return;
      var teto = G().ui('teto') || R.TETO;
      var f = R.fila(G().cartoes(), U.hoje(), { teto: teto });
      Array.prototype.forEach.call(doc.querySelectorAll('[data-conta="revisar"]'), function (c) {
        c.hidden = !f.fila.length;
        c.textContent = f.fila.length ? String(f.fila.length) : '';
        c.setAttribute('aria-label', f.fila.length + (f.fila.length === 1 ? ' cartão para hoje' : ' cartões para hoje'));
      });
    } catch (e) { /* nada */ }
  }
  g.addEventListener('aprendiz:guarda', function (ev) {
    var o = ev.detail && ev.detail.o_que;
    if (o === 'cartoes' || o === 'importa' || o === 'apaga' || o === 'ui') atualizaContas();
    if (o === 'importa' || o === 'apaga') aplicaTema();
  });

  // ---------- busca ----------
  // Itens de dados/busca.json (k: no, unidade, fio, filme, livro, video). Cada item ganha, na carga, as palavras
  // do seu n (texto normalizado), o título e os outros nomes normalizados: a busca de cada tecla só compara palavras.
  // Uma palavra da busca casa com uma palavra do item pelo começo, por dentro (como antes) ou, com 4 letras ou mais,
  // com uma letra errada, a mais, a menos ou trocada de lugar. O texto dos pontos (busca-texto.json) vem sob demanda.
  var BUSCA = { itens: null, sel: -1, res: [], porId: {}, texto: null, pedindoTexto: false, q: '', hist: false, ignora: false, depois: null, t: null };
  var ORDEM_K = { unidade: 0, no: 1, fio: 2, filme: 3, livro: 3, video: 3 };
  var ROT_K = { unidade: 'Unidade', no: 'Atlas', fio: 'Fio', filme: 'Filme', livro: 'Livro', video: 'Vídeo' };
  // o rótulo curto do molde (o que a pessoa lê no resultado: deus, história, povo, pessoa, episódio, tema)
  var ROT_MOLDE = { cosmovisao: 'Cosmovisão', deus: 'Deus ou ser', historia: 'História', episodio: 'Episódio', pessoa: 'Pessoa', povo: 'Povo', convergencia: 'Tema' };
  function limpaQ(t) { return U.norm(t).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  /** o tipo de um ponto, para mostrar: { molde, rotulo, tamanho ("completo" | "curto" | null), tempo ("15 a 20 min") } */
  function tipoPonto(n) {
    var o = { molde: null, rotulo: '', tamanho: null, tempo: '' };
    if (!n) return o;
    var m = n.molde || n.m || null, tp = n.tipo || n.tp || null, vb = n.verbete || n.vb || null;
    var ATL = ATLAS || {};
    if (!m && tp && ATL.molde_do_tipo) m = ATL.molde_do_tipo[tp] || null;
    o.molde = m;
    // com verbete, o nome do molde; sem verbete, o nome do tipo do nó (uma obra não é "história")
    if (vb && m && ROT_MOLDE[m]) o.rotulo = ROT_MOLDE[m];
    else if (tp && ATL.tipos_no && ATL.tipos_no[tp]) { var t = String(ATL.tipos_no[tp]); o.rotulo = t.charAt(0).toUpperCase() + t.slice(1); }
    else if (m && ROT_MOLDE[m]) o.rotulo = ROT_MOLDE[m];
    if (vb === 'completo' || vb === 'curto') {
      o.tamanho = vb;
      var tv = ATL.tamanhos_verbete && ATL.tamanhos_verbete[vb];
      o.tempo = tv && tv.minutos ? tv.minutos + ' min' : '';
    }
    return o;
  }
  /** a e b diferem em no máximo uma letra (trocada, a mais, a menos, ou duas vizinhas de lugar trocado) */
  function umErro(a, b) {
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    if (a === b) return true;
    var i = 0;
    while (i < la && i < lb && a.charCodeAt(i) === b.charCodeAt(i)) i++;
    if (la === lb) {
      if (a.slice(i + 1) === b.slice(i + 1)) return true;
      return i + 1 < la && a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2);
    }
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  /** uma palavra da busca contra as palavras do item: 0 começo de palavra, 1 por dentro, 2 com um erro; -1 nada */
  function casaPalavra(p, ws, n) {
    var i, w;
    for (i = 0; i < ws.length; i++) if (ws[i].lastIndexOf(p, 0) === 0) return 0;
    if (n.indexOf(p) >= 0) return 1;
    if (p.length < 4) return -1;
    for (i = 0; i < ws.length; i++) {
      w = ws[i];
      if (Math.abs(w.length - p.length) <= 1 && umErro(p, w)) return 2;
      // ainda digitando: o começo da palavra com um erro ("atne" acha "atenas")
      if (w.length > p.length + 1 && (umErro(p, w.slice(0, p.length)) || umErro(p, w.slice(0, p.length + 1)))) return 2;
    }
    return -1;
  }
  /** todas as palavras da busca casam com palavras do texto? 2.2 sim, com as erradas casando palavras inteiras;
   *  2.3 sim, mas alguma errada só casa o começo de uma palavra mais longa; 3 não */
  function casaNoTexto(pal, txt) {
    var ws = txt.split(' '), pior = 2.2;
    for (var i = 0; i < pal.length; i++) {
      var p = pal[i], c = casaPalavra(p, ws, txt);
      if (c < 0) return 3;
      if (c === 2 && !ws.some(function (w) { return Math.abs(w.length - p.length) <= 1 && umErro(p, w); })) pior = 2.3;
    }
    return pior;
  }
  function preparaItens(l) {
    var out = [];
    (l || []).forEach(function (it) {
      try {
        if (!it || typeof it.id !== 'string') return;
        if (it.k === 'unidade' || it.k === 'filme' || it.k === 'livro' || it.k === 'video') { if (!EXEMPLO && /^(u00-|[flv]-u00-)/.test(it.id)) return; }
        if (it.k === 'fio' && !EXEMPLO && /u00/.test(it.id)) return;
        var n = typeof it.n === 'string' ? it.n : limpaQ(it.t);
        var x = { it: it, n: n, ws: n.split(' ').filter(function (w, i, l) { return w && l.indexOf(w) === i; }), t: limpaQ(it.t), c: typeof it.c === 'string' ? limpaQ(it.c) : '', o: Array.isArray(it.o) ? it.o.map(function (o) { return { cru: String(o), n: limpaQ(o) }; }).filter(function (o) { return o.n; }) : [] };
        out.push(x);
        if (it.k === 'no') BUSCA.porId[it.id] = x;
      } catch (e) { /* item estragado fica de fora */ }
    });
    return out;
  }
  function anoDaBusca(q) {
    var m = /^(-?\d{1,6})\s*(a\.?\s*c\.?)?$/i.exec(q.trim());
    if (!m) return null;
    var n = +m[1];
    if (m[2]) n = -Math.abs(n);
    if (n === 0 || n > U.HOJE || n < -250000) return null;
    return n;
  }
  /** nota de quanto o texto (título ou um nome) bate com a busca inteira: 0 igual, 1 começa, 2 contém, 3 não */
  function notaTexto(t, q) { return t === q ? 0 : t.lastIndexOf(q, 0) === 0 ? 1 : t.indexOf(q) >= 0 ? 2 : 3; }
  function procura(q) {
    var t = limpaQ(q);
    if (!t || !BUSCA.itens) return [];
    var pal = t.split(' ').filter(Boolean);
    var out = [], vistos = {};
    BUSCA.itens.forEach(function (x) {
      try {
        var erros = 0, dentro = 0;
        for (var i = 0; i < pal.length; i++) {
          var c = casaPalavra(pal[i], x.ws, x.n);
          if (c < 0) return;
          if (c === 2) erros++; else if (c === 1) dentro++;
        }
        // o nome curto ("Cruzadas", "Edison") vale como o título do ponto; o de uma unidade vem logo depois do título
        // exato de um ponto ("Umbanda" traz o ponto, depois a unidade) e antes de filmes e livros de mesmo título.
        // Quando o título não tem o que se buscou, o nome curto aparece como "Também"
        var nota = notaTexto(x.t, t), viaNome = null;
        if (x.c) { var nc = notaTexto(x.c, t) + (x.it.k === 'unidade' ? 0.06 : 0); if (nc < nota) { if (x.t.indexOf(t) < 0) viaNome = x.it.c; nota = nc; } }
        x.o.forEach(function (o) { var k = notaTexto(o.n, t); if (k < nota) { nota = k; viaNome = o.cru; } });
        // com um erro, o que casa no título (ou no nome curto, ou num outro nome) vem antes do que casa só no
        // texto do item, e a palavra inteira antes do começo de uma palavra mais longa ("taihti" acha o Taiti,
        // pelo nome Tahiti, antes da Guerra do Pacífico, pelo começo de Taiheiyō, e das unidades que falam do Taiti).
        // Isso só reordena o que tem erro: tudo o que casa sem erro continua antes (o desconto é menor que 60).
        var desconto = 0;
        if (nota === 3 && erros) {
          var k2 = casaNoTexto(pal, x.c ? x.t + ' ' + x.c : x.t);
          x.o.forEach(function (o) { var k = casaNoTexto(pal, o.n); if (k < k2) k2 = k; });
          desconto = k2 === 2.2 ? 25 : k2 === 2.3 ? 15 : 0;
        }
        if (nota === 3 && !erros && !dentro) nota = 2.5;   // todas as palavras começam palavras do item
        var it = x.it, vb = it.vb === 'completo' ? 0 : it.vb === 'curto' ? 1 : 2;
        var pontos = nota * 100 + erros * 60 - desconto + dentro * 10 + (ORDEM_K[it.k] || 0) * 3 + (it.k === 'no' ? vb : 0);
        vistos[it.k + ':' + it.id] = 1;
        out.push({ it: it, nota: pontos, via: viaNome, erro: erros > 0 });
      } catch (e) { /* item estragado fica de fora */ }
    });
    // o texto dos pontos (resumo e começo do verbete), quando já veio: só o que ainda não apareceu, depois do resto
    if (BUSCA.texto && t.length >= 3) {
      BUSCA.texto.forEach(function (y) {
        try {
          if (vistos['no:' + y.id] || !BUSCA.porId[y.id]) return;
          if (!pal.every(function (p) { return y.n.indexOf(p) >= 0; })) return;
          var it = BUSCA.porId[y.id].it;
          out.push({ it: it, nota: 900 + (it.vb === 'completo' ? 0 : it.vb === 'curto' ? 1 : 2), via: null, erro: false, texto: true });
        } catch (e) { /* segue */ }
      });
    }
    out.sort(function (a, b) { return a.nota - b.nota || (a.it.t < b.it.t ? -1 : a.it.t > b.it.t ? 1 : 0); });
    return out.slice(0, 14).map(function (x) { return { k: x.it.k, it: x.it, via: x.via, erro: x.erro, texto: !!x.texto }; });
  }
  function caixaBusca() { return doc.getElementById('busca-res'); }
  // No celular a busca aberta é uma tela própria. A altura dela segue a parte da página que está à vista
  // (window.visualViewport): com o teclado aberto, a lista termina onde o teclado começa e não fica atrás dele.
  // Guarda onde a página estava, para "Fechar" voltar ao mesmo ponto da rolagem.
  var VV = { liga: false, fn: null, y: 0, vez: 0 };
  function vvMede() {
    try {
      var v = g.visualViewport;
      if (!v) return;
      html.style.setProperty('--vvh', Math.round(v.height) + 'px');
      html.style.setProperty('--vvt', Math.round(v.offsetTop) + 'px');
    } catch (e) { /* sem visualViewport: a tela inteira (100dvh) */ }
  }
  function vvLiga() {
    try {
      if (VV.liga) { vvMede(); return; }
      VV.liga = true; VV.y = g.scrollY || 0; VV.vez = est.vez;
      VV.fn = function () { vvMede(); };
      if (g.visualViewport) { g.visualViewport.addEventListener('resize', VV.fn); g.visualViewport.addEventListener('scroll', VV.fn); }
      vvMede();
    } catch (e) { /* segue sem acompanhar o teclado */ }
  }
  function vvDesliga() {
    try {
      if (!VV.liga) return;
      VV.liga = false;
      if (g.visualViewport && VV.fn) { g.visualViewport.removeEventListener('resize', VV.fn); g.visualViewport.removeEventListener('scroll', VV.fn); }
      VV.fn = null;
      html.style.removeProperty('--vvh'); html.style.removeProperty('--vvt');
      // fechou sem trocar de tela: a página volta ao ponto em que estava
      if (est.vez === VV.vez && Math.abs((g.scrollY || 0) - VV.y) > 1) g.scrollTo(0, VV.y);
    } catch (e) { /* nada */ }
  }
  /** abre a busca como tela própria (celular) */
  function abreTelaBusca() {
    var ja = html.classList.contains('busca-aberta');
    html.classList.add('busca-aberta');
    var b = doc.getElementById('bt-busca'); if (b) b.setAttribute('aria-expanded', 'true');
    vvLiga();
    if (!ehComputador()) {
      buscaInerte(true);
      // a busca do celular é uma tela: entra no histórico na mesma URL, e o Voltar a fecha sem trocar a tela de baixo
      if (!ja && !BUSCA.hist && !BUSCA.ignora) { try { g.history.pushState({ busca: 1 }, '', g.location.href); BUSCA.hist = true; } catch (e) { BUSCA.hist = false; } }
    }
  }
  /** com a busca em tela própria (celular), o resto da página fica inerte e a caixa vira um diálogo */
  function buscaInerte(sim) {
    try {
      var lista = ['conteudo', 'painel', 'barra', 'regua'].map(function (id) { return doc.getElementById(id); });
      lista.push(doc.querySelector('.pula'));
      var topo = doc.getElementById('topo');
      if (topo) Array.prototype.forEach.call(topo.querySelectorAll(':scope > .marca, :scope > #destinos, :scope > .topo-acoes > :not(.busca-caixa)'), function (e) { lista.push(e); });
      lista.forEach(function (e) { if (!e) return; if (sim) e.setAttribute('inert', ''); else e.removeAttribute('inert'); });
      var c = doc.querySelector('.busca-caixa');
      if (c) {
        if (sim) { c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Buscar no Aprendiz'); }
        else { c.setAttribute('role', 'search'); c.removeAttribute('aria-modal'); c.removeAttribute('aria-label'); }
      }
    } catch (e) { /* nada */ }
  }
  /** tira a entrada da busca do histórico (history.back) e roda depois o que vier */
  function buscaSaiHistoria(depois) {
    if (!BUSCA.hist) { if (depois) try { depois(); } catch (e) { /* nada */ } return; }
    BUSCA.hist = false; BUSCA.ignora = true; BUSCA.depois = depois || null;
    clearTimeout(BUSCA.t);
    BUSCA.t = setTimeout(buscaVoltou, 700);
    try { g.history.back(); } catch (e) { buscaVoltou(); }
  }
  function buscaVoltou() {
    if (!BUSCA.ignora) return;
    BUSCA.ignora = false; clearTimeout(BUSCA.t);
    var d = BUSCA.depois; BUSCA.depois = null;
    if (d) try { d(); } catch (e) { /* nada */ }
  }
  /** fechar pela própria busca (Fechar, Esc, a lupa de novo): também sai do histórico */
  function fechaBuscaVolta() { fechaBusca(); buscaSaiHistoria(); }
  function focaBusca(i) { try { i.focus({ preventScroll: true }); } catch (e) { try { i.focus(); } catch (e2) { /* nada */ } } }
  function fechaBusca() {
    var c = caixaBusca(), i = doc.getElementById('busca');
    if (c) { c.hidden = true; U.limpa(c); }
    if (i) { i.setAttribute('aria-expanded', 'false'); i.removeAttribute('aria-activedescendant'); }
    html.classList.remove('busca-aberta');
    buscaInerte(false);
    var b = doc.getElementById('bt-busca'); if (b) b.setAttribute('aria-expanded', 'false');
    vvDesliga();
  }
  // ---------- sugestões com a busca vazia ----------
  var SUGESTOES = [
    { id: 'deus', rotulo: 'Um deus', molde: 'deus', tipos: ['divindade'] },
    { id: 'historia', rotulo: 'Uma história', molde: 'historia', tipos: ['historia'] },
    { id: 'povo', rotulo: 'Um povo', molde: 'povo', tipos: ['povo'] },
    { id: 'acaso', rotulo: 'Ao acaso', molde: null, tipos: null }
  ];
  /** os pontos de uma sugestão: os que têm verbete daquele molde; sem nenhum, os nós abertos dos tipos que combinam */
  function poolSugestao(sg) {
    var nos = (ATLAS && ATLAS.nos) || [];
    var comV = nos.filter(function (n) { return n.verbete && (!sg.molde || n.molde === sg.molde); });
    if (comV.length) return comV;
    if (!sg.tipos) return [];
    return nos.filter(function (n) { return n.estado === 'aberto' && sg.tipos.indexOf(n.tipo) >= 0; });
  }
  /** um ponto ao acaso da sugestão, de preferência ainda não lido */
  function sorteiaSugestao(sg) {
    var l = poolSugestao(sg);
    if (!l.length) return null;
    var nao = l.filter(function (n) { try { return !G().lido(n.id); } catch (e) { return true; } });
    var p = nao.length ? nao : l;
    return p[Math.floor(Math.random() * p.length)];
  }
  /** vai ao ponto: com verbete, à página dele; sem verbete, ao atlas com o ponto em foco */
  function estudar(id) {
    var n = A.app.no(id);
    if (n && n.verbete) { A.ir('#/p/' + id); return; }
    A.focar({ no: id }, 'busca');
    A.ir({ modo: 'atlas', q: {} });
  }
  function opcaoBusca(it, j) {
    var tp = it.k === 'no' ? tipoPonto(it.it) : null;
    var dado = it.it || it;
    var sub = it.k === 'sug' ? it.s : (it.via ? 'Também: ' + it.via + ' · ' : '') + (it.texto ? 'achado no texto · ' : '') + (dado.s || '');
    var rotK = it.k === 'ano' ? 'Ano' : it.k === 'sug' ? (it.rotK || '') : it.k === 'no' ? (tp.rotulo || ROT_K.no) : ROT_K[it.k] || '';
    return h('div', {
      class: 'busca-op' + (it.k === 'sug' ? ' busca-sug' : ''), role: 'option', id: 'busca-op-' + j, 'aria-selected': 'false', 'data-dominio': dado.d || null,
      onmousedown: function (ev) { ev.preventDefault(); },
      onclick: function () { escolhe(it); }
    },
      dado.d ? U.glifo(dado.d) : h('span', { class: 'busca-k-ic', 'aria-hidden': 'true' }, it.k === 'sug' ? '✦' : ''),
      h('span', { class: 'busca-op-t' }, h('span', { class: 'busca-op-tit' }, it.k === 'sug' ? it.t : dado.t), sub ? h('span', { class: 'busca-op-s' }, sub) : null),
      h('span', { class: 'busca-k' }, h('span', null, rotK),
        tp && tp.tamanho ? h('span', { class: 'busca-tam ' + tp.tamanho }, (tp.tamanho === 'completo' ? 'completo' : 'curto') + (tp.tempo ? ' · ' + tp.tempo : '')) : null));
  }
  function desenhaSugestoes(c) {
    var lista = [];
    SUGESTOES.forEach(function (sg) {
      try { if (poolSugestao(sg).length) lista.push({ k: 'sug', id: sg.id, t: sg.rotulo, s: sg.id === 'acaso' ? 'Um ponto qualquer do atlas, para começar por ele' : 'Sorteia um e abre a página dele', rotK: 'Sortear' }); } catch (e) { /* segue */ }
    });
    lista.push({ k: 'sug', id: 'estante', t: 'A estante inteira', s: 'Tudo o que existe, por tipo, continente e era', rotK: 'Atlas' });
    c.appendChild(h('p', { class: 'busca-dica', role: 'presentation' }, 'Digite um nome (Hécate, Atena, Gilgamesh), um lugar ou um ano. Ou:'));
    BUSCA.res = lista;
    lista.forEach(function (it, j) { c.appendChild(opcaoBusca(it, j)); });
  }
  function desenhaBusca() {
    var i = doc.getElementById('busca'), c = caixaBusca();
    if (!i || !c) return;
    var q = i.value;
    BUSCA.q = q;
    U.limpa(c);
    BUSCA.res = [];
    BUSCA.sel = -1;
    if (!q.trim()) {
      // vazia: as sugestões, só com a caixa em foco
      if (doc.activeElement !== i || !ATLAS) { c.hidden = true; i.setAttribute('aria-expanded', 'false'); return; }
      desenhaSugestoes(c);
      c.hidden = false; i.setAttribute('aria-expanded', 'true');
      return;
    }
    if (!BUSCA.itens) { c.appendChild(h('p', { class: 'busca-vazio' }, 'Carregando a busca…')); c.hidden = false; return; }
    var ano = anoDaBusca(q);
    if (ano != null) BUSCA.res.push({ k: 'ano', id: String(ano), t: 'Naquele ano: ' + U.ano(ano), s: 'Ver quem estava vivo e o que se fazia em ' + U.ano(ano) });
    var achados = procura(q);
    BUSCA.res = BUSCA.res.concat(achados);
    // pouca coisa pelo nome: pede o texto dos pontos (uma vez) e refaz quando chegar
    if (achados.length < 6 && limpaQ(q).length >= 3) carregaTexto();
    if (!BUSCA.res.length) c.appendChild(h('p', { class: 'busca-vazio' }, BUSCA.pedindoTexto ? 'Procurando também no texto dos pontos…' : 'Nada com "' + q.trim().slice(0, 40) + '". Tente outro nome, um lugar ou um ano.'));
    BUSCA.res.forEach(function (it, j) {
      try { c.appendChild(opcaoBusca(it.k === 'ano' ? { k: 'ano', id: it.id, t: it.t, it: it } : it, j)); } catch (e) { /* segue */ }
    });
    c.hidden = false;
    i.setAttribute('aria-expanded', 'true');
    U.anuncia(BUSCA.res.length ? BUSCA.res.length + (BUSCA.res.length === 1 ? ' resultado' : ' resultados') : 'Nenhum resultado');
  }
  function marcaSel(j) {
    var c = caixaBusca(), i = doc.getElementById('busca');
    var ops = c ? c.querySelectorAll('.busca-op') : [];
    if (!ops.length) return;
    BUSCA.sel = (j + ops.length) % ops.length;
    Array.prototype.forEach.call(ops, function (o, k) { o.setAttribute('aria-selected', k === BUSCA.sel ? 'true' : 'false'); });
    i.setAttribute('aria-activedescendant', 'busca-op-' + BUSCA.sel);
    try { ops[BUSCA.sel].scrollIntoView({ block: 'nearest' }); } catch (e) { /* nada */ }
  }
  function escolhe(it) {
    var i = doc.getElementById('busca');
    if (i) { i.value = ''; i.blur(); }
    fechaBusca();
    // a busca do celular entrou no histórico: sai dela antes de trocar de tela (senão sobra um passo morto no Voltar)
    if (BUSCA.hist) { buscaSaiHistoria(function () { escolheVai(it); }); return; }
    escolheVai(it);
  }
  function escolheVai(it) {
    try {
      if (it.k === 'sug') {
        if (it.id === 'estante') { A.ir({ modo: 'atlas', q: { v: 'estante' } }); return; }
        var sg = SUGESTOES.filter(function (x) { return x.id === it.id; })[0], n = sg ? sorteiaSugestao(sg) : null;
        if (n) estudar(n.id);
        return;
      }
      if (it.k === 'ano') { A.ir('#/brincar?j=ano&ano=' + encodeURIComponent(it.id)); return; }
      var d = it.it || it;
      if (it.k === 'unidade') { A.ir('#/u/' + d.id); return; }
      if (it.k === 'no') { estudar(d.id); return; }
      if (it.k === 'fio') { A.ir({ modo: 'atlas', q: { v: 'fios', fio: d.id } }); return; }
      if (it.k === 'filme' || it.k === 'livro') { A.ir({ modo: 'casa', q: { item: d.id } }); return; }
      if (it.k === 'video') {
        A.dados('midias').then(function (m) {
          var v = (m.videos || []).filter(function (x) { return x.id === d.id; })[0];
          var u = v && v.pedido_por && v.pedido_por[0];
          var p = v && v.pedido_por_verbete && v.pedido_por_verbete[0];
          if (u) A.ir('#/u/' + u); else if (p) A.ir('#/p/' + p); else A.ir('trilha');
        }, function () { A.ir('trilha'); });
      }
    } catch (e) { /* nada */ }
  }
  function carregaBusca() {
    if (BUSCA.itens || BUSCA.pedindo) return;
    BUSCA.pedindo = true;
    A.dados('busca').then(function (b) { BUSCA.itens = preparaItens(b && b.itens); BUSCA.pedindo = false; desenhaBusca(); },
      function () { BUSCA.pedindo = false; var c = caixaBusca(); if (c && !c.hidden) { U.limpa(c); c.appendChild(h('p', { class: 'busca-vazio' }, 'A busca não carregou. Tente de novo daqui a pouco.')); } });
  }
  function carregaTexto() {
    if (BUSCA.texto || BUSCA.pedindoTexto || BUSCA.semTexto) return;
    BUSCA.pedindoTexto = true;
    A.dados('busca-texto').then(function (b) {
      BUSCA.texto = ((b && b.itens) || []).filter(function (y) { return y && typeof y.id === 'string' && typeof y.n === 'string'; });
      BUSCA.pedindoTexto = false;
      var i = doc.getElementById('busca');
      if (i && i.value.trim() && doc.activeElement === i) desenhaBusca();
    }, function () { BUSCA.pedindoTexto = false; BUSCA.semTexto = true; });
  }
  /** abre a busca (no celular, a caixa por cima), com um texto já escrito, se vier */
  function abreBusca(texto) {
    var i = doc.getElementById('busca');
    if (!i) return;
    if (!ehComputador()) abreTelaBusca();
    carregaBusca();
    if (texto != null) i.value = String(texto);
    focaBusca(i);
    desenhaBusca();
  }
  function ligaBusca() {
    var i = doc.getElementById('busca'), bt = doc.getElementById('bt-busca');
    if (!i) return;
    var espera = null;
    i.setAttribute('placeholder', 'Buscar nome, lugar ou ano');
    i.addEventListener('focus', function () { carregaBusca(); desenhaBusca(); });
    i.addEventListener('input', function () { clearTimeout(espera); espera = setTimeout(desenhaBusca, i.value.trim() ? 90 : 0); });
    i.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); marcaSel(BUSCA.sel + 1); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcaSel(BUSCA.sel - 1); }
      else if (ev.key === 'Enter') {
        ev.preventDefault();
        if (BUSCA.q !== i.value) { clearTimeout(espera); desenhaBusca(); }
        var it = BUSCA.res[BUSCA.sel >= 0 ? BUSCA.sel : 0];
        if (it) escolhe(it);
      }
      else if (ev.key === 'Escape') { ev.preventDefault(); i.value = ''; fechaBuscaVolta(); i.blur(); }
    });
    i.addEventListener('blur', function () {
      setTimeout(function () {
        if (doc.activeElement === i) return;
        // no celular a busca é uma tela própria: baixar o teclado (o "OK" do iPhone) não fecha a lista; quem fecha é "Fechar"
        if (html.classList.contains('busca-aberta') && !ehComputador()) return;
        var c = caixaBusca(); if (c) c.hidden = true; i.setAttribute('aria-expanded', 'false');
        if (!i.value) html.classList.remove('busca-aberta');
      }, 150);
    });
    if (bt) bt.addEventListener('click', function () {
      try {
        if (html.classList.contains('busca-aberta')) { fechaBuscaVolta(); return; }
        abreTelaBusca(); carregaBusca(); focaBusca(i); desenhaBusca();
      } catch (e) { /* nada */ }
    });
    var fecha = doc.getElementById('busca-fecha');
    if (fecha) fecha.addEventListener('click', function () {
      try { i.value = ''; fechaBuscaVolta(); i.blur(); if (bt && !ehComputador()) bt.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    });
  }

  // ---------- cronômetro de 30 minutos (aquecer 5, núcleo 15, fixar 10) ----------
  var FASES = [{ nome: 'Aquecer', min: 5, dica: 'os cartões do dia' }, { nome: 'Núcleo', min: 15, dica: 'a sessão da unidade' }, { nome: 'Fixar', min: 10, dica: 'debate e cartões novos' }];
  var CRON = { inicio: null, timer: null, fase: -1 };
  function faseDe(seg) {
    var acc = 0;
    for (var i = 0; i < FASES.length; i++) { acc += FASES[i].min * 60; if (seg < acc) return { i: i, resta: acc - seg }; }
    return null;
  }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function desenhaCron() {
    var el = doc.getElementById('cron');
    if (!el) return;
    if (!CRON.inicio) { el.hidden = true; U.limpa(el); html.classList.remove('cron-ligado'); return; }
    var seg = (Date.now() - CRON.inicio) / 1000, f = faseDe(seg);
    if (!f) { paraCron(true, 'Fim dos 30 minutos. Bom estudo.'); return; }
    if (f.i !== CRON.fase) {
      if (CRON.fase >= 0) U.anuncia('Cronômetro: agora ' + FASES[f.i].nome.toLowerCase() + ', ' + FASES[f.i].dica + '.');
      CRON.fase = f.i;
    }
    var total = 30 * 60, p = Math.min(1, seg / total), R = 9, C = 2 * Math.PI * R;
    U.limpa(el);
    el.hidden = false;
    html.classList.add('cron-ligado');
    el.setAttribute('data-fase', String(f.i));
    el.appendChild(h('button', {
      type: 'button', class: 'cron-bt', 'aria-label': 'Cronômetro: ' + FASES[f.i].nome + ', faltam ' + mmss(f.resta) + ' nesta parte. Abrir opções.',
      'aria-haspopup': 'true', 'aria-expanded': 'false',
      onclick: function () { menuCron(this); }
    },
      U.s('svg', { class: 'cron-anel', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
        U.s('circle', { cx: 12, cy: 12, r: R, class: 'cron-fundo' }),
        U.s('circle', { cx: 12, cy: 12, r: R, class: 'cron-feito', 'stroke-dasharray': (C * p).toFixed(2) + ' ' + C.toFixed(2), transform: 'rotate(-90 12 12)' })),
      h('span', { class: 'cron-fase' }, FASES[f.i].nome),
      h('span', { class: 'cron-tempo num' }, mmss(f.resta))));
  }
  function iniciaCron() {
    if (CRON.inicio) return;
    CRON.inicio = Date.now(); CRON.fase = -1;
    try { G().ui('cron_inicio', CRON.inicio); } catch (e) { /* nada */ }
    clearInterval(CRON.timer);
    CRON.timer = setInterval(desenhaCron, 1000);
    desenhaCron();
    U.anuncia('Cronômetro ligado: 5 minutos para aquecer, 15 de núcleo e 10 para fixar.');
  }
  function paraCron(grava, aviso) {
    if (!CRON.inicio) return;
    var min = Math.round((Date.now() - CRON.inicio) / 60000);
    if (grava && min >= 1) try { G().sessao(Math.min(min, 30)); } catch (e) { /* nada */ }
    CRON.inicio = null; CRON.fase = -1;
    clearInterval(CRON.timer); CRON.timer = null;
    try { G().ui('cron_inicio', null); } catch (e) { /* nada */ }
    desenhaCron();
    U.anuncia(aviso || 'Cronômetro parado.');
    A.emite('aprendiz:cronometro', { ligado: false, minutos: min });
  }
  function menuCron(bt) {
    sobretela(bt, function (el, fecha) {
      var seg = (Date.now() - CRON.inicio) / 1000, f = faseDe(seg);
      el.appendChild(h('p', { class: 'sob-tit' }, 'Sessão de 30 minutos'));
      var ol = h('ol', { class: 'cron-lista' });
      FASES.forEach(function (x, i) { ol.appendChild(h('li', { class: f && f.i === i ? 'agora' : '' }, h('strong', null, x.nome + ' · ' + x.min + ' min'), h('span', { class: 'fraco' }, ' ' + x.dica))); });
      el.appendChild(ol);
      el.appendChild(h('button', { type: 'button', class: 'bt pri', onclick: function () { fecha(); paraCron(true, 'Cronômetro parado. Os minutos ficaram guardados.'); } }, 'Parar e guardar ' + Math.max(1, Math.round(seg / 60)) + ' min'));
      el.appendChild(h('button', { type: 'button', class: 'bt', onclick: function () { fecha(); paraCron(false); } }, 'Parar sem guardar'));
    }, { rotulo: 'Cronômetro' });
  }
  function retomaCron() {
    try {
      var i = G().ui('cron_inicio');
      if (typeof i === 'number' && Date.now() - i < 30 * 60 * 1000 && Date.now() >= i) { CRON.inicio = i; CRON.timer = setInterval(desenhaCron, 1000); desenhaCron(); }
      else if (i != null) G().ui('cron_inicio', null);
    } catch (e) { /* nada */ }
  }

  // ---------- guardar sem internet ----------
  function ehApp() { return /^aprendiz([.-]|$)/.test(g.location.hostname); }
  function registraSw() {
    try {
      if (!('serviceWorker' in navigator)) return;
      if (!g.isSecureContext) return;   // https, localhost e *.localhost (o navegador só aceita service worker nesses)
      navigator.serviceWorker.register('/aprendiz/sw.js', { scope: ehApp() ? '/' : '/aprendiz' }).catch(function () { /* sem cópia no aparelho: o site segue */ });
    } catch (e) { /* nada */ }
  }
  /** os verbetes que a pessoa já abriu, leu ou quer ver depois (guardar os 1.030 de uma vez pesa demais) */
  function pontosParaGuardar() {
    var ids = [];
    try {
      var ps = G().pontos() || {};
      Object.keys(ps).concat(G().depoisTudo() || []).forEach(function (id) { var n = A.app.no(id); if (n && n.verbete && ids.indexOf(id) < 0) ids.push(id); });
    } catch (e) { /* sem guarda, nada */ }
    return ids;
  }
  function listaParaGuardar() {
    var r = A.raiz, l = [r + 'dados/atlas.json', r + 'dados/conexoes.json', r + 'dados/midias.json', r + 'dados/busca.json', r + 'dados/busca-texto.json', r + 'dados/estante.json', r + 'dados/lentes.json', r + 'mapa/mundo.json'];
    var vs = pontosParaGuardar();
    (ATLAS && ATLAS.unidades || []).forEach(function (u) {
      if (!u.versao || (u.exemplo && !EXEMPLO)) return;
      l.push(r + 'dados/u/' + u.id + '.json');
      // os verbetes que as sessões da unidade mostram (volta 4, blocos "verbete") vão junto com a trilha
      (Array.isArray(u.verbetes) ? u.verbetes : []).forEach(function (id) { if (U.idOk(id) && vs.indexOf(id) < 0) vs.push(id); });
    });
    vs.forEach(function (id) { l.push(r + 'dados/v/' + id + '.json'); });
    return l;
  }
  function menuGuardar(bt) {
    sobretela(bt, function (el, fecha) {
      el.appendChild(h('p', { class: 'sob-tit' }, 'Ler sem internet'));
      var sw = 'serviceWorker' in navigator ? navigator.serviceWorker.controller : null;
      el.appendChild(h('p', { class: 'pequeno' }, sw
        ? 'Este aparelho já guarda o app e o que você abre. Para levar todas as unidades prontas e os pontos que você abriu, guarde a trilha inteira.'
        : 'Este navegador ainda não guardou o app. Abra de novo com internet, ou instale na tela de início.'));
      var est2 = h('p', { class: 'pequeno fraco', role: 'status' });
      el.appendChild(h('button', {
        type: 'button', class: 'bt pri', disabled: sw ? null : true,
        onclick: function () {
          try {
            var lista = listaParaGuardar();
            var canal = new MessageChannel();
            canal.port1.onmessage = function (ev) {
              var d = ev.data || {};
              est2.textContent = d.erro ? 'Não deu para guardar tudo: ' + String(d.erro).slice(0, 80) : 'Guardado: ' + (d.n || 0) + ' de ' + (d.total || lista.length) + ' arquivos.';
            };
            navigator.serviceWorker.controller.postMessage({ tipo: 'guardar', urls: lista }, [canal.port2]);
            est2.textContent = 'Guardando ' + lista.length + ' arquivos…';
          } catch (e) { est2.textContent = 'Não deu para guardar agora.'; }
        }
      }, 'Guardar a trilha inteira' + (pontosParaGuardar().length ? ' e os pontos que abri' : '')));
      el.appendChild(est2);
      el.appendChild(h('p', { class: 'pequeno fraco' }, 'Vídeos nunca ficam guardados: precisam de internet. As letras do Google também não: sem rede, entram as do aparelho.'));
    }, { rotulo: 'Ler sem internet', largura: '340px' });
  }

  // ---------- as palavras do Aprendiz (a abertura da Trilha e o topo do Sobre) ----------
  var PALAVRAS = [
    { t: 'Volta', d: 'Uma das quatro etapas da trilha. Cada uma faz uma pergunta nova.' },
    { t: 'Unidade', d: 'Um tema, com 5 a 7 sessões.' },
    { t: 'Sessão', d: 'Uma parte de 15 a 30 minutos.' },
    { t: 'Ponto', d: 'Um lugar do mapa: um deus, um povo, uma ideia, um fato. O Atlas também chama de nó.' },
    { t: 'Ligação ou fio', d: 'O que liga dois pontos.' },
    { t: 'Página de estudo', d: 'O texto de um ponto. Também se chama verbete.' },
    { t: 'Cartões', d: 'Perguntas curtas que voltam no Revisar, para você não esquecer.' }
  ];
  /** as palavras numa lista de definições (dl.palavras), pronta para pôr na página */
  function listaPalavras() {
    var dl = h('dl', { class: 'palavras' });
    PALAVRAS.forEach(function (p) {
      try { dl.appendChild(h('div', { class: 'palavra' }, h('dt', null, p.t), h('dd', null, p.d))); } catch (e) { /* nada */ }
    });
    return dl;
  }

  // ---------- menu "Mais" ----------
  // "Como funciona" primeiro. No computador, Lição de casa e Caderno já estão no topo e saem daqui.
  function menuMais(bt) {
    sobretela(bt, function (el, fecha) {
      function item(rotulo, fn, extra) { el.appendChild(h('button', { type: 'button', class: 'sob-item', role: 'menuitem', onclick: function () { fecha(); fn(); } }, rotulo, extra ? h('span', { class: 'fraco pequeno' }, ' ' + extra) : null)); }
      item('Como funciona', function () { A.ir('sobre'); }, 'o que é o Aprendiz e cada palavra');
      if (!ehComputador()) {
        item('Lição de casa', function () { A.ir('casa'); }, 'filmes e livros');
        item('Caderno', function () { A.ir('caderno'); }, 'notas, exportar e importar');
      }
      if (CRON.inicio) item('Parar o cronômetro', function () { paraCron(true); });
      else item('Estudar 30 minutos com relógio', function () { iniciaCron(); }, '5 de cartões, 15 de leitura, 10 para fixar');
      item('Guardar para ler sem internet', function () { menuGuardar(bt); }, 'a trilha e os pontos que abri');
      el.appendChild(h('div', { class: 'sob-sep', role: 'separator' }));
      el.appendChild(h('p', { class: 'sob-tit' }, 'Tema'));
      var atual = temaGuardado();
      el.appendChild(U.botoes([{ id: 'sistema', rotulo: 'Sistema' }, { id: 'claro', rotulo: 'Claro' }, { id: 'escuro', rotulo: 'Escuro' }], atual, function (t) { G().ui('tema', t); aplicaTema(); }, 'Tema'));
    }, { rotulo: 'Mais', role: 'menu', largura: '300px' });
  }

  // ---------- teclado ----------
  var gAgora = 0;
  doc.addEventListener('keydown', function (ev) {
    try {
      // com o visor aberto, o Esc é dele e os atalhos do app esperam
      if (VIS.aberto) { if (ev.key === 'Escape' && !ev.defaultPrevented) { ev.preventDefault(); visorFecha(); } return; }
      if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        if (SOB) { fechaSobretela(); return; }
        if (html.classList.contains('busca-aberta')) { fechaBuscaVolta(); return; }
        if (!noCampo() && noPainel(est.rota)) { fechaUnidade(); }
        return;
      }
      if (noCampo()) return;
      if (ev.key === '/') {
        ev.preventDefault();
        abreBusca();
        return;
      }
      if (ev.key === 'g') { gAgora = Date.now(); return; }
      if (Date.now() - gAgora < 1200) {
        var mapa = { t: 'trilha', a: 'atlas', b: 'brincar', l: 'casa', r: 'revisar', c: 'caderno', s: 'sobre', e: 'atlas?v=estante' };
        if (mapa[ev.key]) { ev.preventDefault(); gAgora = 0; A.ir(mapa[ev.key]); }
      }
    } catch (e) { /* nada */ }
  });

  // ---------- régua (peça da frente C) ----------
  function montaRegua() {
    var el = doc.getElementById('regua');
    if (!el || el.getAttribute('data-montada')) return;
    el.setAttribute('data-montada', '1');
    A.montaPeca(el, 'regua', {}, { atlas: ATLAS }).then(function () { mede(); });
    function mede() {
      var hgt = el.classList.contains('vazia') ? 0 : Math.round(el.getBoundingClientRect().height);
      html.style.setProperty('--regua-h', hgt + 'px');
    }
    try { if ('ResizeObserver' in g) new ResizeObserver(mede).observe(el); } catch (e) { /* nada */ }
    // a régua some e volta conforme a tela (data-base, no CSS): mede de novo a cada troca, caso o observador não avise
    g.addEventListener('aprendiz:modo', function () { try { g.requestAnimationFrame(mede); } catch (e) { mede(); } });
    mede();
  }

  // ---------- partida ----------
  function carregaAtlas() {
    A.dados('atlas').then(function (a) {
      ATLAS = a;
      html.classList.add('ja-dados');
      A.emite('aprendiz:dados', { atlas: a });
      montaRegua();
      atualizaContas();
      if (!g.location.hash || g.location.hash === '#') {
        g.history.replaceState(g.history.state, '', '#/trilha');
      }
      trata();
    }, function (e) {
      erroCarga(conteudo, 'O mapa do Aprendiz não carregou' + (e && e.status ? ' (erro ' + e.status + ')' : '') + '. Confira a internet e tente de novo.', function () {
        U.limpa(conteudo); conteudo.appendChild(h('p', { class: 'carregando-app' }, 'Abrindo o Aprendiz…')); carregaAtlas();
      });
    });
  }
  function liga() {
    conteudo = doc.getElementById('conteudo');
    painel = doc.getElementById('painel');
    if (!conteudo || !painel) return;
    aplicaTema();
    MQ_ESCURO.addEventListener('change', aplicaTema);
    if (G().ui('tela_cheia') === true) html.classList.add('painel-cheio');
    // links de navegação passam por A.ir (o foco vai junto)
    doc.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('[data-ir]') : null;
      if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
      ev.preventDefault();
      A.ir(a.getAttribute('data-ir'));
    });
    var bt;
    if ((bt = doc.getElementById('bt-tema'))) bt.addEventListener('click', function () { menuTema(this); });
    if ((bt = doc.getElementById('bt-guardar'))) bt.addEventListener('click', function () { menuGuardar(this); });
    if ((bt = doc.getElementById('bt-mais'))) bt.addEventListener('click', function () { menuMais(this); });
    ligaBusca();
    retomaCron();
    registraSw();
    carregaAtlas();
    // virou o dia com a página aberta: recontar a revisão
    setInterval(atualizaContas, 5 * 60 * 1000);
  }

  // o que os modos podem usar
  A.app = {
    exemplo: EXEMPLO,
    atlas: function () { return ATLAS; },
    rota: function () { return est.rota; },
    base: function () { return est.base; },
    troca: troca,
    fechaUnidade: fechaUnidade,
    telaCheia: telaCheia,
    ehComputador: ehComputador,
    ladoALado: ladoALado,
    sobretela: sobretela,
    fechaSobretela: fechaSobretela,
    /** ver maior: visor({ titulo, montar(palco, fecha), aoFechar, origem, de, classe, acoes }); visor.leva, visor.foto */
    visor: visor,
    tema: temaResolvido,
    /** as unidades que aparecem para a pessoa (a de exemplo só com ?exemplo=1), na ordem da trilha */
    unidades: function () {
      var l = (ATLAS && ATLAS.unidades) || [];
      return l.filter(function (u) { return !u.exemplo || EXEMPLO; }).sort(function (a, b) { return (a.exemplo ? 1 : 0) - (b.exemplo ? 1 : 0) || a.n - b.n; });
    },
    /** um nó do atlas pelo id */
    no: (function () {
      var ix = null;
      return function (id) {
        if (!ATLAS) return null;
        if (!ix) { ix = {}; (ATLAS.nos || []).forEach(function (n) { ix[n.id] = n; }); }
        return Object.prototype.hasOwnProperty.call(ix, id) ? ix[id] : null;
      };
    })(),
    dominio: function (id) { return ((ATLAS && ATLAS.dominios) || []).filter(function (d) { return d.id === id; })[0] || null; },
    titulo: function (t) { doc.title = (t ? t + ' · ' : '') + 'Aprendiz'; },
    contas: atualizaContas,
    /** fecha o painel (unidade ou ponto); o mesmo que fechaUnidade */
    fechaPainel: fechaUnidade,
    /** abre a busca do topo (no celular, por cima), com um texto já escrito se vier */
    abreBusca: abreBusca,
    /** o glossário curto: [{ t: palavra, d: o que quer dizer }], na ordem em que a pessoa encontra cada uma */
    palavras: PALAVRAS,
    /** as palavras numa dl.palavras (a abertura da Trilha e o topo do Sobre usam) */
    listaPalavras: listaPalavras,
    /** vai ao ponto: com verbete, a página dele (#/p/<id>); sem verbete, o atlas com o ponto em foco */
    estudar: estudar,
    /** o tipo de um ponto para mostrar (nó do atlas ou item da busca): { molde, rotulo, tamanho, tempo } */
    tipoPonto: tipoPonto,
    /** marca (lido !== false) ou desmarca o ponto como lido. Marcar busca o verbete e põe os cartões dele na revisão.
        Devolve Promise de { ok, entraram, sairam }. */
    marcaLido: function (id, lido) {
      if (lido === false) return Promise.resolve(G().marcaLido(id, false));
      var n = A.app.no(id);
      var pega = n && n.verbete ? A.dados('v/' + id).catch(function () { return null; }) : Promise.resolve(null);
      return pega.then(function (v) {
        var r = G().marcaLido(id, true, { cartoes: v && Array.isArray(v.cartoes) ? v.cartoes.map(function (c) { return c && c.id; }) : [], R: A.revisao, dia: U.hoje() });
        atualizaContas();
        return r;
      });
    }
  };
  A.sobretela = sobretela;
  A.fechaSobretela = fechaSobretela;
  A.visor = visor;
  A.cronometro = { inicia: iniciaCron, para: paraCron, ativo: function () { return !!CRON.inicio; }, FASES: FASES };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', liga); else liga();
})(window);
