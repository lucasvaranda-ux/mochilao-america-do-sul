// Aprendiz: o que fica no aparelho. Único arquivo que mexe no localStorage.
//   aprendiz_v1        estado: preferências, sessões feitas, cartões, lição de casa, último lugar, minutos por dia,
//                      pontos do atlas (pontos: { <id>: { lido_em, secoes } }) e a lista "quero ver depois" (depois: [ids])
//   aprendiz_notas_v1  textos: notas por bloco (de uma unidade, com u, ou de um ponto, com p), apostas, respostas,
//                      fios da pessoa, escolhas nos brinquedos (o lado e as três caixas do Advogado do outro lado)
// Cartões de um verbete ficam em cartoes com a chave "p.<id do cartão>" ("p.v-hecate-c3"); só entram quando a pessoa
// marca o ponto como lido (marcaLido), na mesma fila e nos mesmos degraus dos cartões das unidades.
// Tudo o que entra (da carga ou de uma importação) passa por limpaEstado / limpaNotas: datas válidas,
// degraus de 0 a 6, estados conhecidos, textos com tamanho máximo, chaves próprias (nada de constructor).
// Estado estragado é descartado sem derrubar a página. Nada sai do aparelho.
// No navegador publica APRENDIZ.guarda; no Node (teste) exporta as funções puras e cria(armazem).
(function (g) {
  'use strict';
  var CHAVE = 'aprendiz_v1', CHAVE_NOTAS = 'aprendiz_notas_v1';
  var ANTES = 'aprendiz_v1_antes', ANTES_NOTAS = 'aprendiz_notas_v1_antes';
  var PERIGO = { __proto__: 1, constructor: 1, prototype: 1, hasOwnProperty: 1, toString: 1, valueOf: 1 };
  var ESTADOS_CASA = ['para-ver', 'vendo', 'visto'];
  var TEMAS = ['sistema', 'claro', 'escuro'];
  var MAX_TEXTO = 4000, MAX_NOTAS = 3000, MAX_FIOS = 500, MAX_CARTOES = 6000, MAX_CHAVES = 6000, MAX_ESCOLHAS = 1000;
  var MAX_PLACAR = 1000000, MAX_PONTOS = 4000, MAX_DEPOIS = 600, MAX_SECOES = 40;
  var RE_CARTAO_V = /^v-([a-z0-9][a-z0-9-]*)-c(\d{1,3})$/;

  function tem(o, k) { return o != null && Object.prototype.hasOwnProperty.call(o, k); }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : null; }
  function seguro(k) { return typeof k === 'string' && !tem(PERIGO, k) && k !== '__proto__'; }
  function idOk(t) { return seguro(t) && /^[a-z0-9][a-z0-9-]{0,63}$/.test(t); }
  /** chave composta: "u05-caverna.k1", "u05-caverna.d1.2", "brincar.dois" */
  function chaveOk(t) {
    if (typeof t !== 'string' || t.length > 140 || !/^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*){1,3}$/.test(t)) return false;
    return t.split('.').every(seguro);
  }
  function dataOk(t) {
    if (typeof t !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
    var p = t.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2] && p[0] >= 2000 && p[0] <= 2200;
  }
  /** "AAAA-MM-DD" ou "AAAA-MM-DDTHH:MM[:SS[.mmm]][Z]" */
  function momentoOk(t) {
    if (typeof t !== 'string' || t.length > 30) return false;
    var m = /^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?)?$/.exec(t);
    return !!(m && dataOk(m[1]));
  }
  function hoje(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function agora() { var d = new Date(); return hoje(d) + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'); }
  function texto(t, max) {
    if (typeof t !== 'string') return null;
    t = t.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
    if (t.length > (max || MAX_TEXTO)) t = t.slice(0, max || MAX_TEXTO);
    return t;
  }
  function inteiro(n, a, b) { return typeof n === 'number' && isFinite(n) && Math.round(n) >= a && Math.round(n) <= b ? Math.round(n) : null; }
  /** o ponto de um cartão de verbete: "p.v-hecate-c3" (ou "v-hecate-c3") -> "hecate"; outra chave -> null */
  function pontoDoCartao(k) {
    if (typeof k !== 'string') return null;
    var id = k.indexOf('p.') === 0 ? k.slice(2) : k;
    var m = RE_CARTAO_V.exec(id);
    return m && idOk(m[1]) ? m[1] : null;
  }
  function rotaOk(t) { return typeof t === 'string' && t.length <= 300 && /^#\/[a-z0-9/?=&.,_%-]*$/i.test(t); }

  // ---------- limpeza ----------
  function limpaUi(x) {
    var o = {}, n = 0;
    x = obj(x);
    if (!x) return o;
    Object.keys(x).forEach(function (k) {
      if (n >= 60 || !seguro(k) || !/^[a-z][a-z0-9_-]{0,31}$/.test(k)) return;
      var v = x[k];
      if (k === 'tema') { if (TEMAS.indexOf(v) >= 0) { o.tema = v; n++; } return; }
      if (k === 'teto') { var t = inteiro(v, 5, 100); if (t != null) { o.teto = t; n++; } return; }
      if (k === 'cronometro') { if (typeof v === 'boolean') { o.cronometro = v; n++; } return; }
      // placar do Troque a lente: [trechos vistos, acertos]; não é nota, só conta
      if (k === 'troque') { var pl = limpaPlacar(v); if (pl) { o.troque = pl; n++; } return; }
      if (k === 'dominios') {
        if (Array.isArray(v)) { o.dominios = v.filter(idOk).filter(function (d, i, l) { return l.indexOf(d) === i; }).slice(0, 12); n++; }
        return;
      }
      if (typeof v === 'boolean' || v === null) { o[k] = v; n++; }
      else if (typeof v === 'number' && isFinite(v)) { o[k] = v; n++; }
      else if (typeof v === 'string' && v.length <= 300) { o[k] = v; n++; }
      else if (Array.isArray(v) && v.length <= 60 && v.every(function (e) { return (typeof e === 'string' && e.length <= 80) || (typeof e === 'number' && isFinite(e)); })) { o[k] = v.slice(); n++; }
    });
    return o;
  }
  function limpaPlacar(v) {
    if (!Array.isArray(v) || v.length !== 2) return null;
    var vis = inteiro(v[0], 0, MAX_PLACAR), ac = inteiro(v[1], 0, MAX_PLACAR);
    if (vis == null || ac == null) return null;
    return [vis, Math.min(ac, vis)];
  }
  /** escolha num brinquedo: { lado (id curto), marcas: [3 sim/não], em } */
  function limpaEscolha(e) {
    e = obj(e);
    if (!e) return null;
    var lado = idOk(e.lado) ? e.lado : null;
    var m = Array.isArray(e.marcas) && e.marcas.length <= 3 ? e.marcas.map(function (x) { return x === true || x === 1; }) : [];
    while (m.length < 3) m.push(false);
    if (!lado && !m.some(Boolean)) return null;
    return { lado: lado, marcas: m, em: momentoOk(e.em) ? e.em : hoje() };
  }
  function limpaCartao(c) {
    c = obj(c);
    if (!c || !dataOk(c.prox)) return null;
    var o = { d: inteiro(c.d, 0, 9), prox: c.prox, erros: inteiro(c.erros, 0, 99999), ult: dataOk(c.ult) ? c.ult : null };
    if (o.d == null) return null;
    if (o.erros == null) o.erros = 0;
    if (Array.isArray(c.p)) {
      var p = c.p.map(function (n) { return inteiro(n, 1, 3650); });
      if (p.length && p.length <= 10 && p.every(function (n) { return n != null; })) { o.p = p; if (o.d > p.length - 1) o.d = p.length - 1; }
      else return null;
    } else if (o.d > 6) o.d = 6;
    return o;
  }
  /** um ponto do atlas: { lido_em: momento | null, secoes: [ids das seções abertas] }; sem nada, some */
  function limpaPonto(p) {
    p = obj(p);
    if (!p) return null;
    var ss = Array.isArray(p.secoes) ? p.secoes.filter(idOk).filter(function (s, i, l) { return l.indexOf(s) === i; }).slice(0, MAX_SECOES) : [];
    var lido = momentoOk(p.lido_em) ? p.lido_em : null;
    if (!lido && !ss.length) return null;
    return { lido_em: lido, secoes: ss };
  }
  function limpaEstado(x) {
    x = obj(x) || {};
    var o = { v: 1, inicio: dataOk(x.inicio) ? x.inicio : hoje(), ui: limpaUi(x.ui), feitas: {}, cartoes: {}, casa: {}, ultimo: null, sessoes: [], pontos: {}, depois: [] };
    var f = obj(x.feitas);
    if (f) Object.keys(f).slice(0, 1000).forEach(function (u) {
      if (!idOk(u)) return;
      var e = obj(f[u]);
      if (!e) return;
      var ss = Array.isArray(e.sessoes) ? e.sessoes.filter(idOk).filter(function (s, i, l) { return l.indexOf(s) === i; }).slice(0, 30) : [];
      o.feitas[u] = { sessoes: ss, em: momentoOk(e.em) ? e.em.slice(0, 10) : null };
      if (e.fim === true || e.fim === false) o.feitas[u].fim = e.fim;
    });
    var c = obj(x.cartoes), nc = 0;
    if (c) Object.keys(c).forEach(function (k) {
      if (nc >= MAX_CARTOES || !chaveOk(k)) return;
      var l = limpaCartao(c[k]);
      if (!l) return;
      if (k.indexOf('p.') === 0 && !pontoDoCartao(k)) return;   // "p." só para cartão de verbete (v-<ponto>-c<n>)
      o.cartoes[k] = l; nc++;
    });
    var cs = obj(x.casa);
    if (cs) Object.keys(cs).slice(0, 2000).forEach(function (k) {
      if (!idOk(k)) return;
      var v = cs[k];
      if (v === 'quero' || v === 'para-ler') v = 'para-ver';
      if (v === 'lendo') v = 'vendo';
      if (v === 'lido') v = 'visto';
      if (ESTADOS_CASA.indexOf(v) >= 0) o.casa[k] = v;
    });
    var ul = obj(x.ultimo);
    if (ul && rotaOk(ul.rota)) o.ultimo = { rota: ul.rota, em: momentoOk(ul.em) ? ul.em : null };
    if (Array.isArray(x.sessoes)) {
      var porDia = {};
      x.sessoes.slice(-4000).forEach(function (s) {
        if (!Array.isArray(s) || !dataOk(s[0])) return;
        var m = inteiro(s[1], 0, 1440);
        if (m == null) return;
        porDia[s[0]] = Math.min(1440, (porDia[s[0]] || 0) + m);
      });
      o.sessoes = Object.keys(porDia).sort().slice(-1500).map(function (d) { return [d, porDia[d]]; });
    }
    var ps = obj(x.pontos), np = 0;
    if (ps) Object.keys(ps).forEach(function (k) {
      if (np >= MAX_PONTOS || !idOk(k)) return;
      var l = limpaPonto(ps[k]);
      if (l) { o.pontos[k] = l; np++; }
    });
    if (Array.isArray(x.depois)) o.depois = x.depois.filter(idOk).filter(function (d, i, l) { return l.indexOf(d) === i; }).slice(0, MAX_DEPOIS);
    return o;
  }
  function limpaRegistro(r, max) {
    r = obj(r);
    if (!r) return null;
    var t = texto(r.texto, max);
    if (t == null || !t.trim()) return null;
    return { texto: t, em: momentoOk(r.em) ? r.em : hoje() };
  }
  function limpaNotas(x) {
    x = obj(x) || {};
    var o = { v: 1, notas: [], apostas: {}, respostas: {}, fios_meus: [], escolhas: {} };
    var vistos = {};
    if (Array.isArray(x.notas)) x.notas.forEach(function (n) {
      if (o.notas.length >= MAX_NOTAS) return;
      n = obj(n);
      if (!n || typeof n.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,48}$/.test(n.id) || !seguro(n.id) || tem(vistos, n.id)) return;
      // a nota é de uma unidade (u) ou de um ponto do atlas (p, o verbete); nunca dos dois
      var deU = idOk(n.u), deP = !deU && idOk(n.p);
      if ((!deU && !deP) || typeof n.bloco !== 'string' || !/^[a-z0-9][a-z0-9.-]{0,63}$/.test(n.bloco)) return;
      var t = texto(n.texto);
      if (t == null || !t.trim()) return;
      vistos[n.id] = 1;
      var l = deU ? { id: n.id, u: n.u, bloco: n.bloco, texto: t, em: momentoOk(n.em) ? n.em : hoje() } : { id: n.id, p: n.p, bloco: n.bloco, texto: t, em: momentoOk(n.em) ? n.em : hoje() };
      if (typeof n.trecho === 'string' && n.trecho.length <= 300) l.trecho = texto(n.trecho, 300);
      o.notas.push(l);
    });
    ['apostas', 'respostas'].forEach(function (campo) {
      var a = obj(x[campo]), n = 0;
      if (a) Object.keys(a).forEach(function (k) {
        if (n >= MAX_CHAVES || !chaveOk(k)) return;
        var r = limpaRegistro(a[k]);
        if (r) { o[campo][k] = r; n++; }
      });
    });
    var vf = {};
    if (Array.isArray(x.fios_meus)) x.fios_meus.forEach(function (f) {
      if (o.fios_meus.length >= MAX_FIOS) return;
      f = obj(f);
      if (!f || typeof f.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,48}$/.test(f.id) || !seguro(f.id) || tem(vf, f.id)) return;
      if (!idOk(f.de) || !idOk(f.para) || f.de === f.para) return;
      var t = texto(f.texto, 1000);
      if (t == null) return;
      vf[f.id] = 1;
      o.fios_meus.push({ id: f.id, de: f.de, para: f.para, texto: t, em: momentoOk(f.em) ? f.em : hoje() });
    });
    var es = obj(x.escolhas), ne = 0;
    if (es) Object.keys(es).forEach(function (k) {
      if (ne >= MAX_ESCOLHAS || !chaveOk(k)) return;
      var l = limpaEscolha(es[k]);
      if (l) { o.escolhas[k] = l; ne++; }
    });
    return o;
  }

  // ---------- juntar (importar sem perder nada) ----------
  var ORDEM_CASA = { 'para-ver': 0, vendo: 1, visto: 2 };
  function maisNovo(a, b) { return (a && a.em ? a.em : '') >= (b && b.em ? b.em : '') ? a : b; }
  /** junta dois estados limpos: fica o mais recente de cada item; preferências ficam as de a */
  function junta(a, b) {
    a = limpaEstado(a); b = limpaEstado(b);
    var o = limpaEstado(a);
    o.inicio = a.inicio <= b.inicio ? a.inicio : b.inicio;
    // o placar do Troque a lente não é preferência: fica o que viu mais trechos
    if (b.ui.troque && (!o.ui.troque || b.ui.troque[0] > o.ui.troque[0])) o.ui.troque = b.ui.troque.slice();
    Object.keys(b.feitas).forEach(function (u) {
      var x = o.feitas[u], y = b.feitas[u];
      if (!x) { o.feitas[u] = y; return; }
      y.sessoes.forEach(function (s) { if (x.sessoes.indexOf(s) < 0) x.sessoes.push(s); });
      if ((y.em || '') > (x.em || '')) x.em = y.em;
      if (y.fim) x.fim = true;
    });
    Object.keys(b.cartoes).forEach(function (k) {
      var x = o.cartoes[k], y = b.cartoes[k];
      if (!x || (y.ult || '') > (x.ult || '') || ((y.ult || '') === (x.ult || '') && y.prox > x.prox)) o.cartoes[k] = y;
    });
    Object.keys(b.casa).forEach(function (k) {
      if (!tem(o.casa, k) || ORDEM_CASA[b.casa[k]] > ORDEM_CASA[o.casa[k]]) o.casa[k] = b.casa[k];
    });
    if (b.ultimo && (!o.ultimo || (b.ultimo.em || '') > (o.ultimo.em || ''))) o.ultimo = b.ultimo;
    var dias = {};
    a.sessoes.concat(b.sessoes).forEach(function (s) { dias[s[0]] = Math.max(dias[s[0]] || 0, s[1]); });
    o.sessoes = Object.keys(dias).sort().map(function (d) { return [d, dias[d]]; });
    // pontos: as seções somam; a data de leitura que fica é a mais recente
    Object.keys(b.pontos).forEach(function (k) {
      var x = o.pontos[k], y = b.pontos[k];
      if (!x) { o.pontos[k] = y; return; }
      y.secoes.forEach(function (s) { if (x.secoes.indexOf(s) < 0) x.secoes.push(s); });
      if ((y.lido_em || '') > (x.lido_em || '')) x.lido_em = y.lido_em;
    });
    b.depois.forEach(function (d) { if (o.depois.indexOf(d) < 0) o.depois.push(d); });
    return limpaEstado(o);
  }
  /** junta dois cadernos: nota não se apaga; em cada resposta fica a mais recente */
  function juntaNotas(a, b) {
    a = limpaNotas(a); b = limpaNotas(b);
    var o = limpaNotas(a), ix = {};
    o.notas.forEach(function (n, i) { ix[n.id] = i; });
    b.notas.forEach(function (n) {
      if (tem(ix, n.id)) { if (n.em > o.notas[ix[n.id]].em) o.notas[ix[n.id]] = n; }
      else { ix[n.id] = o.notas.length; o.notas.push(n); }
    });
    ['apostas', 'respostas', 'escolhas'].forEach(function (campo) {
      Object.keys(b[campo]).forEach(function (k) { o[campo][k] = tem(o[campo], k) ? maisNovo(o[campo][k], b[campo][k]) : b[campo][k]; });
    });
    var fx = {};
    o.fios_meus.forEach(function (f) { fx[f.id] = 1; });
    b.fios_meus.forEach(function (f) { if (!tem(fx, f.id)) { fx[f.id] = 1; o.fios_meus.push(f); } });
    return limpaNotas(o);
  }

  /** lê um arquivo exportado (objeto já vindo do JSON). Aceita o formato atual e o antigo (campos soltos). */
  function analisa(arq) {
    arq = obj(arq);
    if (!arq) return { ok: false, erro: 'O arquivo não é um backup do Aprendiz.' };
    if (arq.app != null && arq.app !== 'aprendiz') return { ok: false, erro: 'O arquivo é de outro aplicativo.' };
    var est = obj(arq.estado) || (tem(arq, 'cartoes') || tem(arq, 'feitas') || tem(arq, 'pontos') ? arq : null);
    var nts = obj(arq.notas) ? arq.notas : (Array.isArray(arq.notas) || tem(arq, 'respostas') || tem(arq, 'apostas') || tem(arq, 'fios_meus')
      ? { notas: Array.isArray(arq.notas) ? arq.notas : [], apostas: arq.apostas, respostas: arq.respostas, fios_meus: arq.fios_meus, escolhas: arq.escolhas } : null);
    if (!est && !nts) return { ok: false, erro: 'Não achei nada do Aprendiz neste arquivo.' };
    var e = limpaEstado(est || {}), n = limpaNotas(nts || {});
    var sessoes = 0, lidos = 0;
    Object.keys(e.feitas).forEach(function (u) { sessoes += e.feitas[u].sessoes.length; });
    Object.keys(e.pontos).forEach(function (p) { if (e.pontos[p].lido_em) lidos++; });
    return {
      ok: true, estado: e, notas: n,
      resumo: {
        unidades: Object.keys(e.feitas).length, sessoes: sessoes, cartoes: Object.keys(e.cartoes).length,
        notas: n.notas.length, apostas: Object.keys(n.apostas).length, respostas: Object.keys(n.respostas).length,
        fios: n.fios_meus.length, casa: Object.keys(e.casa).length, escolhas: Object.keys(n.escolhas).length,
        pontos: lidos, depois: e.depois.length,
        exportado_em: momentoOk(arq.exportado_em) ? arq.exportado_em : null
      }
    };
  }

  // ---------- a guarda viva ----------
  /** armazem: { getItem, setItem, removeItem } (localStorage) ou null (só memória) */
  function cria(armazem, avisa) {
    var ok = true;
    function le(k) {
      try { var t = armazem ? armazem.getItem(k) : null; return t ? JSON.parse(t) : null; }
      catch (e) { return null; }
    }
    function grava(k, v) {
      try { if (!armazem) throw new Error('sem armazém'); armazem.setItem(k, JSON.stringify(v)); ok = true; return true; }
      catch (e) { ok = false; return false; }
    }
    function tira(k) { try { if (armazem) armazem.removeItem(k); } catch (e) { /* nada */ } }
    // o armazém funciona? (aba anônima do Safari antigo, armazenamento cheio, bloqueado)
    try { if (armazem) { armazem.setItem('aprendiz_teste', '1'); armazem.removeItem('aprendiz_teste'); } else ok = false; }
    catch (e) { ok = false; }

    var E = limpaEstado(le(CHAVE));
    var N = limpaNotas(le(CHAVE_NOTAS));
    /** outra aba mudou o aparelho: relê, para não gravar por cima do que ela fez */
    function releOutraAba(chave) {
      if (chave === CHAVE) E = limpaEstado(le(CHAVE));
      else if (chave === CHAVE_NOTAS) N = limpaNotas(le(CHAVE_NOTAS));
      else return false;
      if (avisa) try { avisa('importa'); } catch (e) { /* nada */ }
      return true;
    }
    function salva(o_que) { grava(CHAVE, E); if (avisa) try { avisa(o_que || 'estado'); } catch (e) { /* nada */ } }
    function salvaN(o_que) { grava(CHAVE_NOTAS, N); if (avisa) try { avisa(o_que || 'notas'); } catch (e) { /* nada */ } }
    function novoId(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1679616).toString(36); }
    function copia(x) { return JSON.parse(JSON.stringify(x)); }

    var G = {
      CHAVE: CHAVE, CHAVE_NOTAS: CHAVE_NOTAS,
      /** o aparelho está guardando? */
      ok: function () { return ok; },
      /** preferência de tela: ui('atlas') lê; ui('atlas', 'mapa') grava (null apaga) */
      ui: function (k, v) {
        if (!seguro(k) || !/^[a-z][a-z0-9_-]{0,31}$/.test(k)) return undefined;
        if (arguments.length < 2) return tem(E.ui, k) ? copia({ v: E.ui[k] }).v : undefined;
        var t = {}; t[k] = v;
        var l = limpaUi(t);
        if (v === null || v === undefined) delete E.ui[k];
        else if (tem(l, k)) E.ui[k] = l[k];
        else return false;
        salva('ui');
        return true;
      },
      /** texto da pessoa numa unidade ou num brinquedo: resposta('u05-caverna.j1') / resposta(chave, texto) ('' apaga) */
      resposta: function (k, t) {
        if (!chaveOk(k)) return arguments.length < 2 ? null : false;
        if (arguments.length < 2) return tem(N.respostas, k) ? N.respostas[k].texto : null;
        var l = texto(t);
        if (l == null || !l.trim()) delete N.respostas[k];
        else N.respostas[k] = { texto: l, em: agora() };
        salvaN('resposta');
        return true;
      },
      respostaEm: function (k) { return chaveOk(k) && tem(N.respostas, k) ? N.respostas[k].em : null; },
      /** escolha num brinquedo (Advogado do outro lado): escolha('brincar.advogado.u09-umbanda.d1') lê
          { lado, marcas: [3 sim/não], em }; escolha(chave, { lado?, marcas? }) grava juntando ao que havia; null apaga */
      escolha: function (k, v) {
        if (!chaveOk(k)) return arguments.length < 2 ? null : false;
        if (arguments.length < 2) return tem(N.escolhas, k) ? copia(N.escolhas[k]) : null;
        if (v === null) { if (!tem(N.escolhas, k)) return true; delete N.escolhas[k]; salvaN('escolha'); return true; }
        v = obj(v);
        if (!v) return false;
        var antes = tem(N.escolhas, k) ? N.escolhas[k] : { lado: null, marcas: [false, false, false] };
        var l = limpaEscolha({ lado: tem(v, 'lado') ? v.lado : antes.lado, marcas: tem(v, 'marcas') ? v.marcas : antes.marcas, em: agora() });
        if (!l) { delete N.escolhas[k]; salvaN('escolha'); return true; }
        if (!tem(N.escolhas, k) && Object.keys(N.escolhas).length >= MAX_ESCOLHAS) return false;
        N.escolhas[k] = l;
        salvaN('escolha');
        return true;
      },
      escolhas: function () { return copia(N.escolhas); },
      /** aposta da porta: aposta('u05-caverna.ap1') / aposta(chave, texto) */
      aposta: function (k, t) {
        if (!chaveOk(k)) return arguments.length < 2 ? null : false;
        if (arguments.length < 2) return tem(N.apostas, k) ? copia(N.apostas[k]) : null;
        var l = texto(t);
        if (l == null || !l.trim()) delete N.apostas[k];
        else N.apostas[k] = { texto: l, em: agora() };
        salvaN('aposta');
        return true;
      },
      /** notas: notas() todas; notas({ u, bloco }) ou notas({ p, bloco }) filtradas (mais novas por último).
          notas({ p: true }) = todas as de pontos; notas({ u: true }) = todas as de unidades. */
      notas: function (f) {
        f = f || {};
        return N.notas.filter(function (n) {
          return (!f.u || (f.u === true ? !!n.u : n.u === f.u)) && (!f.p || (f.p === true ? !!n.p : n.p === f.p)) && (!f.bloco || n.bloco === f.bloco);
        }).map(copia);
      },
      /** grava uma nota { id?, u, bloco, texto } (unidade) ou { id?, p, bloco, texto } (ponto do atlas); sem id cria.
          Texto vazio apaga. Devolve o id. */
      nota: function (n) {
        n = obj(n);
        var deU = !!(n && idOk(n.u)), deP = !!(n && !deU && idOk(n.p));
        if (!n || (!deU && !deP) || typeof n.bloco !== 'string' || !/^[a-z0-9][a-z0-9.-]{0,63}$/.test(n.bloco)) return null;
        var t = texto(n.texto), i = -1;
        if (n.id) N.notas.forEach(function (x, j) { if (x.id === n.id) i = j; });
        if (t == null || !t.trim()) { if (i >= 0) N.notas.splice(i, 1); salvaN('nota'); return null; }
        if (i >= 0) { N.notas[i].texto = t; N.notas[i].em = agora(); }
        else {
          if (N.notas.length >= MAX_NOTAS) return null;
          N.notas.push(deU ? { id: novoId('n'), u: n.u, bloco: n.bloco, texto: t, em: agora() } : { id: novoId('n'), p: n.p, bloco: n.bloco, texto: t, em: agora() });
          i = N.notas.length - 1;
        }
        salvaN('nota');
        return N.notas[i].id;
      },
      apagaNota: function (id) { var a = N.notas.length; N.notas = N.notas.filter(function (x) { return x.id !== id; }); if (N.notas.length !== a) salvaN('nota'); },
      fiosMeus: function () { return N.fios_meus.map(copia); },
      /** cria um fio da pessoa { de, para, texto } (ids de nó); devolve o id */
      fioMeu: function (f) {
        f = obj(f);
        if (!f || !idOk(f.de) || !idOk(f.para) || f.de === f.para || N.fios_meus.length >= MAX_FIOS) return null;
        var t = texto(f.texto, 1000) || '';
        var id = novoId('f');
        N.fios_meus.push({ id: id, de: f.de, para: f.para, texto: t, em: agora() });
        salvaN('fio');
        return id;
      },
      apagaFio: function (id) { var a = N.fios_meus.length; N.fios_meus = N.fios_meus.filter(function (x) { return x.id !== id; }); if (N.fios_meus.length !== a) salvaN('fio'); },
      /** { <unidade>: { sessoes: [ids], em, fim? } } */
      feitas: function () { return copia(E.feitas); },
      /** marca (ou desmarca, com feita=false) uma sessão */
      marcaSessao: function (u, s, feita) {
        if (!idOk(u) || !idOk(s)) return false;
        var f = E.feitas[u] || (E.feitas[u] = { sessoes: [], em: null });
        var i = f.sessoes.indexOf(s);
        if (feita === false) { if (i >= 0) f.sessoes.splice(i, 1); }
        else if (i < 0) f.sessoes.push(s);
        f.em = hoje();
        if (!f.sessoes.length && !f.fim) delete E.feitas[u];
        salva('feitas');
        return true;
      },
      /** marca a unidade como terminada (fim) */
      fimUnidade: function (u, fim) {
        if (!idOk(u)) return false;
        var f = E.feitas[u] || (E.feitas[u] = { sessoes: [], em: null });
        f.fim = fim !== false; f.em = hoje();
        salva('feitas');
        return true;
      },
      cartoes: function () { return copia(E.cartoes); },
      cartao: function (k, c) {
        if (!chaveOk(k)) return null;
        if (arguments.length < 2) return tem(E.cartoes, k) ? copia(E.cartoes[k]) : null;
        if (c === null) delete E.cartoes[k];
        else { var l = limpaCartao(c); if (!l) return false; E.cartoes[k] = l; }
        salva('cartoes');
        return true;
      },
      /** põe os cartões de uma unidade na revisão (os que ainda não estão). lista = [{ id, plano? }]. Devolve quantos entraram. */
      entraCartoes: function (u, lista, dia, R) {
        if (!idOk(u) || !Array.isArray(lista) || !R) return 0;
        var n = 0;
        lista.forEach(function (x) {
          try {
            var k = u + '.' + x.id;
            if (!chaveOk(k) || tem(E.cartoes, k)) return;
            var c = limpaCartao(R.novo(dia || hoje(), x.plano || null));
            if (c) { E.cartoes[k] = c; n++; }
          } catch (e) { /* um cartão estragado não segura os outros */ }
        });
        if (n) salva('cartoes');
        return n;
      },
      tiraCartoes: function (u) {
        var n = 0;
        Object.keys(E.cartoes).forEach(function (k) { if (k.split('.')[0] === u) { delete E.cartoes[k]; n++; } });
        if (n) salva('cartoes');
        return n;
      },
      // ---------- pontos do atlas (o verbete) ----------
      /** { <id>: { lido_em, secoes } } (cópia) */
      pontos: function () { return copia(E.pontos); },
      /** um ponto: { lido_em, secoes } ou null */
      ponto: function (id) { return idOk(id) && tem(E.pontos, id) ? copia(E.pontos[id]) : null; },
      /** o ponto foi marcado como lido? devolve a data (momento) ou null */
      lido: function (id) { return idOk(id) && tem(E.pontos, id) ? E.pontos[id].lido_em : null; },
      /** a pessoa abriu uma seção do verbete (não marca como lido; só lembra por onde passou) */
      vistaSecao: function (id, secao) {
        if (!idOk(id) || !idOk(secao)) return false;
        var p = E.pontos[id];
        if (p && p.secoes.indexOf(secao) >= 0) return true;
        if (!p) { if (Object.keys(E.pontos).length >= MAX_PONTOS) return false; p = E.pontos[id] = { lido_em: null, secoes: [] }; }
        if (p.secoes.length >= MAX_SECOES) return false;
        p.secoes.push(secao);
        salva('pontos');
        return true;
      },
      /** marca (lido !== false) ou desmarca o ponto como lido. Marcar põe os cartões do verbete na revisão:
          opcoes = { cartoes: [ids "v-<id>-c<n>" ou { id }], R: APRENDIZ.revisao, dia }. Desmarcar tira os cartões dele.
          Devolve { ok, entraram, sairam }. */
      marcaLido: function (id, lido, opcoes) {
        if (!idOk(id)) return { ok: false, entraram: 0, sairam: 0 };
        opcoes = obj(opcoes) || {};
        var res = { ok: true, entraram: 0, sairam: 0 };
        if (lido === false) {
          if (tem(E.pontos, id)) { E.pontos[id].lido_em = null; if (!E.pontos[id].secoes.length) delete E.pontos[id]; }
          Object.keys(E.cartoes).forEach(function (k) { if (k.indexOf('p.') === 0 && pontoDoCartao(k) === id) { delete E.cartoes[k]; res.sairam++; } });
          salva('pontos');
          if (res.sairam) salva('cartoes');
          return res;
        }
        if (!tem(E.pontos, id)) { if (Object.keys(E.pontos).length >= MAX_PONTOS) return { ok: false, entraram: 0, sairam: 0 }; E.pontos[id] = { lido_em: null, secoes: [] }; }
        E.pontos[id].lido_em = agora();
        var R = opcoes.R, dia = dataOk(opcoes.dia) ? opcoes.dia : hoje();
        if (R && typeof R.novo === 'function' && Array.isArray(opcoes.cartoes)) opcoes.cartoes.forEach(function (c) {
          try {
            var cid = typeof c === 'string' ? c : (c && c.id);
            if (pontoDoCartao(cid) !== id) return;
            var k = 'p.' + cid;
            if (!chaveOk(k) || tem(E.cartoes, k) || Object.keys(E.cartoes).length >= MAX_CARTOES) return;
            var l = limpaCartao(R.novo(dia, null));
            if (l) { E.cartoes[k] = l; res.entraram++; }
          } catch (e) { /* um cartão estragado não segura os outros */ }
        });
        // quem marca como lido tira o ponto do "quero ver depois"
        var i = E.depois.indexOf(id);
        if (i >= 0) E.depois.splice(i, 1);
        salva('pontos');
        if (res.entraram) salva('cartoes');
        return res;
      },
      /** "quero ver depois": depois(id) lê (true/false); depois(id, true/false) grava. A lista fica na ordem em que entrou. */
      depois: function (id, v) {
        if (!idOk(id)) return arguments.length < 2 ? false : false;
        var i = E.depois.indexOf(id);
        if (arguments.length < 2) return i >= 0;
        if (v === false || v === null) { if (i < 0) return true; E.depois.splice(i, 1); }
        else { if (i >= 0) return true; if (E.depois.length >= MAX_DEPOIS) return false; E.depois.push(id); }
        salva('depois');
        return true;
      },
      depoisTudo: function () { return E.depois.slice(); },
      /** a chave de revisão de um cartão de verbete ("v-hecate-c3" -> "p.v-hecate-c3") e o ponto de uma chave */
      chaveCartaoPonto: function (cid) { return pontoDoCartao(cid) ? 'p.' + cid : null; },
      pontoDoCartao: pontoDoCartao,
      /** lição de casa: casa(id) lê ('para-ver' | 'vendo' | 'visto' | null); casa(id, estado) grava (null apaga) */
      casa: function (id, v) {
        if (!idOk(id)) return null;
        if (arguments.length < 2) return tem(E.casa, id) ? E.casa[id] : null;
        if (v === null) delete E.casa[id];
        else if (ESTADOS_CASA.indexOf(v) >= 0) E.casa[id] = v;
        else return false;
        salva('casa');
        return true;
      },
      casaTudo: function () { return copia(E.casa); },
      ultimo: function (rota) {
        if (!arguments.length) return E.ultimo ? copia(E.ultimo) : null;
        if (!rotaOk(rota)) return false;
        if (E.ultimo && E.ultimo.rota === rota) return true;
        E.ultimo = { rota: rota, em: agora() };
        salva('ultimo');
        return true;
      },
      /** soma minutos de estudo ao dia de hoje */
      sessao: function (min) {
        var m = inteiro(min, 1, 600);
        if (m == null) return false;
        var d = hoje(), l = E.sessoes;
        if (l.length && l[l.length - 1][0] === d) l[l.length - 1][1] = Math.min(1440, l[l.length - 1][1] + m);
        else l.push([d, m]);
        salva('sessoes');
        return true;
      },
      sessoes: function () { return copia(E.sessoes); },
      inicio: function () { return E.inicio; },
      // ---------- exportar e importar ----------
      exporta: function () { return { app: 'aprendiz', v: 1, exportado_em: agora(), estado: copia(E), notas: copia(N) }; },
      analisa: analisa,
      /** importa um arquivo já analisado (ou cru). modo: 'juntar' | 'substituir'. Guarda a cópia de antes para Desfazer. */
      importa: function (arq, modo) {
        var a = arq && arq.ok && arq.estado ? arq : analisa(arq);
        if (!a.ok) return a;
        grava(ANTES, E); grava(ANTES_NOTAS, N);
        if (modo === 'substituir') { E = limpaEstado(a.estado); E.ui = limpaUi(E.ui); N = limpaNotas(a.notas); }
        else { E = junta(E, a.estado); N = juntaNotas(N, a.notas); }
        salva('importa'); salvaN('importa');
        return { ok: true, resumo: a.resumo, modo: modo === 'substituir' ? 'substituir' : 'juntar' };
      },
      temDesfazer: function () { return !!le(ANTES); },
      desfaz: function () {
        var a = le(ANTES), b = le(ANTES_NOTAS);
        if (!a && !b) return false;
        E = limpaEstado(a); N = limpaNotas(b);
        tira(ANTES); tira(ANTES_NOTAS);
        salva('importa'); salvaN('importa');
        return true;
      },
      /** apaga tudo do aparelho (guarda uma cópia para Desfazer) */
      apagaTudo: function () {
        grava(ANTES, E); grava(ANTES_NOTAS, N);
        var ui = copia(E.ui);
        delete ui.troque;   // o placar do Troque a lente vai junto com as respostas (há Desfazer)
        E = limpaEstado({ ui: ui }); N = limpaNotas({});
        salva('apaga'); salvaN('apaga');
        return true;
      },
      /** cópias (só leitura) */
      estado: function () { return copia(E); },
      cadernoTudo: function () { return copia(N); },
      releOutraAba: releOutraAba,
      // funções puras (também para o teste)
      limpaEstado: limpaEstado, limpaNotas: limpaNotas, junta: junta, juntaNotas: juntaNotas, chaveOk: chaveOk, dataOk: dataOk
    };
    return G;
  }

  var puro = { cria: cria, limpaEstado: limpaEstado, limpaNotas: limpaNotas, junta: junta, juntaNotas: juntaNotas, analisa: analisa, chaveOk: chaveOk, dataOk: dataOk, pontoDoCartao: pontoDoCartao, CHAVE: CHAVE, CHAVE_NOTAS: CHAVE_NOTAS };
  if (typeof module === 'object' && module && module.exports) module.exports = puro;
  if (g && g.APRENDIZ) {
    var arm = null;
    try { arm = g.localStorage; } catch (e) { arm = null; }
    g.APRENDIZ.guarda = cria(arm, function (o_que) { try { g.APRENDIZ.emite('aprendiz:guarda', { o_que: o_que }); } catch (e) { /* nada */ } });
    try { g.addEventListener('storage', function (ev) { if (ev.storageArea === arm) g.APRENDIZ.guarda.releOutraAba(ev.key); }); } catch (e) { /* nada */ }
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
