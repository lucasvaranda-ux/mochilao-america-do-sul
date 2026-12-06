// Aprendiz: a agenda dos cartões de revisão espaçada. Funções puras, sem página e sem relógio:
// quem chama passa o dia de hoje ("AAAA-MM-DD", dia local). O teste em Node usa este mesmo arquivo
// (module.exports); no navegador ele publica APRENDIZ.revisao.
//
// Degraus: 1, 3, 7, 21, 60, 180, 365 dias. O cartão entra com prox = hoje + 1 (degrau 0).
// Lembrei sobe um degrau (até o último, que se repete uma vez por ano); Quase repete o degrau;
// Esqueci volta ao primeiro. Teto de 20 por dia (ajustável); o resto fica para amanhã.
// Cartão "a sua resposta antiga" pode ter um plano próprio (dias contados da entrada, ex.: [21, 365]).
(function (g) {
  'use strict';
  var INTERVALOS = [1, 3, 7, 21, 60, 180, 365];
  var TETO = 20;
  var DIA = 86400000;
  var RESPOSTAS = ['lembrei', 'quase', 'esqueci'];

  /** "AAAA-MM-DD" válido (inclusive 29 de fevereiro só em ano bissexto) */
  function dataOk(t) {
    if (typeof t !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
    var p = t.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
  }
  function emMs(t) { var p = t.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function deMs(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  /** dia + n dias (conta em UTC, sem hora: fuso e horário de verão não mexem) */
  function somaDias(dia, n) {
    if (!dataOk(dia)) throw new Error('dia inválido: ' + dia);
    return deMs(emMs(dia) + Math.round(n) * DIA);
  }
  /** quantos dias de a até b (b - a) */
  function diasEntre(a, b) { return Math.round((emMs(b) - emMs(a)) / DIA); }

  /** plano em dias contados da entrada ([21, 365]) -> intervalos entre as voltas ([21, 344]) */
  function planoDe(dias) {
    if (!Array.isArray(dias)) return null;
    var l = dias.map(Number).filter(function (n) { return isFinite(n) && n >= 1 && n <= 3650; }).map(Math.round);
    l = l.filter(function (n, i) { return l.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
    if (!l.length) return null;
    return l.map(function (n, i) { return i ? n - l[i - 1] : n; });
  }
  function intervalosDe(c) {
    return c && Array.isArray(c.p) && c.p.length && c.p.every(function (n) { return n >= 1; }) ? c.p : INTERVALOS;
  }

  /** cartão novo: entra no degrau 0, volta em hoje + o primeiro intervalo (1 dia, ou o do plano) */
  function novo(hoje, plano) {
    var I = Array.isArray(plano) && plano.length ? plano : INTERVALOS;
    var c = { d: 0, prox: somaDias(hoje, I[0]), erros: 0, ult: null };
    if (I !== INTERVALOS) c.p = I.slice();
    return c;
  }

  /** resposta da pessoa: 'lembrei' | 'quase' | 'esqueci'. Devolve um cartão novo (não mexe no que recebeu). */
  function responde(c, resposta, hoje) {
    if (RESPOSTAS.indexOf(resposta) < 0) throw new Error('resposta desconhecida: ' + resposta);
    var I = intervalosDe(c);
    var d = c && isFinite(c.d) ? Math.max(0, Math.min(I.length - 1, Math.round(c.d))) : 0;
    var erros = c && isFinite(c.erros) ? Math.max(0, Math.round(c.erros)) : 0;
    if (resposta === 'lembrei') d = Math.min(d + 1, I.length - 1);
    else if (resposta === 'esqueci') { d = 0; erros++; }
    var n = { d: d, prox: somaDias(hoje, I[d]), erros: erros, ult: hoje };
    if (I !== INTERVALOS) n.p = I.slice();
    return n;
  }

  /** o cartão vence hoje (ou já venceu)? */
  function vence(c, hoje) { return !!(c && dataOk(c.prox) && c.prox <= hoje); }

  /** fila do dia: os vencidos, os mais antigos primeiro, intercalando domínios; no máximo `teto`.
      cartoes = { "<unidade>.<id>": estado }. opcoes = { teto, dominioDe: function (chave) -> domínio }.
      Devolve { fila: [chaves], resto: quantos ficaram para amanhã, total: vencidos } */
  function fila(cartoes, hoje, opcoes) {
    opcoes = opcoes || {};
    var teto = isFinite(opcoes.teto) && opcoes.teto > 0 ? Math.round(opcoes.teto) : TETO;
    var dom = typeof opcoes.dominioDe === 'function' ? opcoes.dominioDe : function () { return ''; };
    var venc = [];
    Object.keys(cartoes || {}).forEach(function (k) {
      try { if (vence(cartoes[k], hoje)) venc.push(k); } catch (e) { /* cartão estragado fica de fora */ }
    });
    venc.sort(function (a, b) {
      var pa = cartoes[a].prox, pb = cartoes[b].prox;
      return pa < pb ? -1 : pa > pb ? 1 : a < b ? -1 : a > b ? 1 : 0;
    });
    // intercala domínios, mantendo a ordem de antiguidade dentro de cada um
    var grupos = [], porDom = {};
    venc.forEach(function (k) {
      var d = '';
      try { d = String(dom(k) || ''); } catch (e) { d = ''; }
      if (!Object.prototype.hasOwnProperty.call(porDom, d)) { porDom[d] = []; grupos.push(porDom[d]); }
      porDom[d].push(k);
    });
    var saida = [], i = 0, sobrou = true;
    while (sobrou) {
      sobrou = false;
      for (var j = 0; j < grupos.length; j++) if (i < grupos[j].length) { saida.push(grupos[j][i]); sobrou = true; }
      i++;
    }
    return { fila: saida.slice(0, teto), resto: Math.max(0, saida.length - teto), total: saida.length };
  }

  /** quantos cartões vencem em cada um dos próximos n dias (o dia 0 é hoje, com os atrasados) */
  function previsao(cartoes, hoje, n) {
    n = n || 30;
    var l = [];
    for (var i = 0; i < n; i++) l.push(0);
    Object.keys(cartoes || {}).forEach(function (k) {
      var c = cartoes[k];
      if (!c || !dataOk(c.prox)) return;
      var d = diasEntre(hoje, c.prox);
      if (d < 0) d = 0;
      if (d < n) l[d]++;
    });
    return l;
  }

  var R = {
    INTERVALOS: INTERVALOS, TETO: TETO, RESPOSTAS: RESPOSTAS,
    dataOk: dataOk, somaDias: somaDias, diasEntre: diasEntre, planoDe: planoDe,
    novo: novo, responde: responde, vence: vence, fila: fila, previsao: previsao
  };
  if (typeof module === 'object' && module && module.exports) module.exports = R;
  if (g) {
    g.APRENDIZ_REVISAO = R;
    if (g.APRENDIZ) g.APRENDIZ.revisao = R;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
