// Peça "tabela-lentes" (U34, Com Boyer; volta 3): os quatro casos que voltam (colunas) lidos pelas sete teorias (linhas).
// A primeira linha é a voz de quem pratica, com a mesma altura de texto das outras; depois as sete teorias na ordem da
// trilha; a última linha é "E você?", um campo por caso. Cada célula traz a marca de origem (o autor escreveu, um
// herdeiro usou a lente, aplicação do Aprendiz) e o grau. Tocar numa célula abre o detalhe ao lado: o texto inteiro, a
// voz daquela unidade antes, de quem é a leitura, a origem, o grau, o que a lente não vê e a ligação para a unidade.
// Com menos de 720 px de largura, um caso por vez (os quatro num segmentado), a voz no alto e as sete leituras em lista.
// "Abrir em tela cheia" abre a tabela num <dialog> com a largura toda. "Ver como lista" é o gêmeo em texto.
// Célula de unidade que a pessoa ainda não abriu aparece fechada ("Abra a U30 para ler"), a não ser dentro da U34.
// Nada aqui é texto novo: tudo vem de APRENDIZ.dados('lentes'), que o gerador monta a partir das unidades.
//
// args:
//   {
//     "titulo": "texto curto (opcional)",
//     "id": "tabela",                      (o id do bloco; a tabela não guarda nada com ele)
//     "abre": "boyer"                      (opcional: id da teoria que abre escolhida; sem ele, a da unidade aberta ou a última)
//   }
// Exemplo: { "id": "tabela" }
// Lê dados/lentes.json (nome 'lentes' em APRENDIZ.dados), na forma das seções 5.1 e 5.4 de docs/aprendiz/desenho-volta3.md:
//   teorias [{ id, nome, unidade, lente, no, pergunta, ano? }] (na ordem), casos [{ id, nome, no, onde, voz_de }],
//   tabela { <caso>: { <unidade>: { voz: {texto, de_quem, certeza, ressalva}, diz: {texto, de_quem, certeza, ressalva},
//            origem: "autor" | "herdeiro" | "aprendiz", nao_ve: texto, nao_ve_de?: id, nao_ve_aprendiz?: true } } }
//   ("origem" também é aceito dentro de "diz"; "nao_ve" sem fonte na unidade leva a marca "leitura do Aprendiz" quando a
//   célula traz "nao_ve_aprendiz": true ou "nao_ve_de" vazio). O ano de cada teoria sai da âncora da unidade no atlas.
// Guarda: os campos "E você?" em APRENDIZ.guarda.resposta('u34-boyer.x-<caso>') (ids fixos de exercício); as unidades
// abertas vêm de APRENDIZ.guarda.feitas(). Sem os dados, a peça some. Movimento reduzido: nada anima.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;

  var U34 = 'u34-boyer';
  var CONTA = 0;
  var ORIGENS = {
    autor: { curto: 'autor', longo: 'O próprio autor escreveu sobre este caso.' },
    herdeiro: { curto: 'herdeiro', longo: 'Outro estudioso usou a lente neste caso (um herdeiro).' },
    aprendiz: { curto: 'Aprendiz', longo: 'Aplicação do Aprendiz: ninguém achado escreveu isto com esta lente. Leitura do Aprendiz.' }
  };
  function txt(v) { return v == null ? '' : String(v).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function tem(o, k) { return o != null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k); }
  function lado(x) {
    if (!x) return null;
    if (typeof x === 'string') return txt(x) ? { texto: txt(x), de_quem: '', certeza: 'alta', ressalva: '' } : null;
    if (typeof x !== 'object' || !txt(x.texto)) return null;
    return { texto: txt(x.texto), de_quem: txt(x.de_quem), certeza: x.certeza === 'media' || x.certeza === 'baixa' ? x.certeza : 'alta', ressalva: txt(x.ressalva) };
  }
  function celula(L, caso, uni) {
    var t = tem(L.tabela, caso) ? L.tabela[caso] : null;
    var c = t && tem(t, uni) ? t[uni] : null;
    if (!c || typeof c !== 'object') return null;
    var nv = c.nao_ve, nvT = typeof nv === 'string' ? txt(nv) : nv && typeof nv === 'object' ? txt(nv.texto) : '';
    var o = txt(c.origem) || (c.diz && typeof c.diz === 'object' ? txt(c.diz.origem) : '');
    return {
      voz: lado(c.voz), diz: lado(c.diz), origem: tem(ORIGENS, o) ? o : '', nao_ve: nvT.slice(0, 400),
      nao_ve_aprendiz: c.nao_ve_aprendiz === true || (nv && typeof nv === 'object' && nv.aprendiz === true) || (tem(c, 'nao_ve_de') && !c.nao_ve_de)
    };
  }

  APRENDIZ.peca('tabela-lentes', function (el, dados, U, args) {
    args = args || {};
    var A = window.APRENDIZ, h = U.h;
    if (!A || typeof A.dados !== 'function') return;
    return A.dados('lentes').then(function (L) {
      if (!L || typeof L !== 'object') return;
      monta(L);
    }, function () { /* sem os dados, a peça some */ });

    function monta(L) {
      var atlas = dados && dados.atlas;
      var aqui = dados && dados.unidade && U.idOk(dados.unidade.id) ? dados.unidade.id : null;
      var porUni = {};
      try { lista(atlas && atlas.unidades).forEach(function (u) { if (u && u.id) porUni[u.id] = u; }); } catch (e) {}
      var teorias = lista(L.teorias).filter(function (t) { return t && U.idOk(t.id) && txt(t.nome) && U.idOk(t.unidade); }).slice(0, 9).map(function (t) {
        var un = porUni[t.unidade], m = /^u(\d+)-/.exec(t.unidade);
        var ano = typeof t.ano === 'number' ? t.ano : un && un.ancora && typeof un.ancora.ano === 'number' ? un.ancora.ano : null;
        return { id: t.id, nome: txt(t.nome), unidade: t.unidade, pergunta: txt(t.pergunta), ano: ano, n: un && un.n ? un.n : m ? +m[1] : null };
      });
      var casos = lista(L.casos).filter(function (c) { return c && U.idOk(c.id) && txt(c.nome); }).slice(0, 6).map(function (c) {
        return { id: c.id, nome: txt(c.nome), onde: txt(c.onde), voz_de: U.idOk(c.voz_de) ? c.voz_de : U34 };
      });
      if (!teorias.length || !casos.length || !L.tabela || typeof L.tabela !== 'object') return;
      var G = A.guarda;
      var tudoAberto = aqui === U34;

      // a voz de cada caso: a da unidade que fecha (voz_de); sem ela, a primeira que houver
      casos.forEach(function (c) {
        var cv = celula(L, c.id, c.voz_de);
        c.voz = cv && cv.voz;
        c.vozDe = c.voz ? c.voz_de : null;
        if (!c.voz) teorias.some(function (t) { var x = celula(L, c.id, t.unidade); if (x && x.voz) { c.voz = x.voz; c.vozDe = t.unidade; return true; } return false; });
      });
      // as células (r = 1..T; a linha 0 é a voz)
      var C = teorias.map(function (t) { return casos.map(function (c) { return celula(L, c.id, t.unidade); }); });
      function feita(uni) {
        if (tudoAberto || uni === aqui) return true;
        try { var f = G && G.feitas ? G.feitas()[uni] : null; return !!(f && ((f.sessoes && f.sessoes.length) || f.fim)); } catch (e) { return false; }
      }
      function rotU(t) { return t.n ? 'U' + t.n : 'a unidade'; }

      // estado comum à tabela da página e à da tela cheia
      var ini = -1;
      teorias.forEach(function (t, i) { if (U.idOk(args.abre) && t.id === args.abre) ini = i; });
      if (ini < 0) teorias.forEach(function (t, i) { if (t.unidade === aqui) ini = i; });
      if (ini < 0) ini = teorias.length - 1;
      var S = { r: ini + 1, c: 0, caso: casos[0].id, uid: 'pc-tl-' + (++CONTA) };
      try { var cs = G && G.ui ? G.ui('tabela-lentes-caso') : null; if (casos.some(function (c) { return c.id === cs; })) { S.caso = cs; casos.forEach(function (c, j) { if (c.id === cs) S.c = j; }); } } catch (e) {}

      var raiz = h('div', { class: 'pc-c pc-tl' + (U.reduz ? ' pc-reduz' : '') });
      if (args.titulo) raiz.appendChild(h('p', { class: 'pc-c-tit' }, txt(args.titulo)));
      var instr = h('p', { class: 'pc-c-instr' });
      raiz.appendChild(instr);
      var acoes = h('div', { class: 'pc-c-ctl pc-tl-acoes' });
      raiz.appendChild(acoes);
      var corpo = h('div', { class: 'pc-tl-corpo' });
      raiz.appendChild(corpo);

      // ---------- contas para a legenda (das células de verdade, não de um texto pronto) ----------
      var conta = { autor: 0, herdeiro: 0, aprendiz: 0, total: 0 };
      C.forEach(function (l) { l.forEach(function (x) { if (x && x.diz) { conta.total++; if (x.origem) conta[x.origem]++; } }); });

      // ---------- campos "E você?" (as duas tabelas e o caderno usam a mesma chave) ----------
      var campos = [];
      function chaveX(caso) { return U34 + '.x-' + caso; }
      function campo(caso, rotulo) {
        var k = chaveX(caso.id), v = '';
        try { v = G && G.resposta ? (G.resposta(k) || '') : ''; } catch (e) {}
        var ta = h('textarea', { class: 'pc-tl-campo', rows: 3, maxlength: 1500, 'aria-label': rotulo || ('E você? ' + caso.nome), placeholder: 'A sua leitura deste caso' });
        ta.value = v;
        var t = 0;
        ta.addEventListener('input', function () {
          campos.forEach(function (o) { if (o.k === k && o.el !== ta) o.el.value = ta.value; });
          clearTimeout(t);
          t = setTimeout(function () { try { if (G && G.resposta) G.resposta(k, ta.value); } catch (e) {} }, 400);
        });
        ta.addEventListener('focus', function () { raiz.classList.add('pc-tl-escrevendo'); });
        ta.addEventListener('blur', function () { raiz.classList.remove('pc-tl-escrevendo'); try { if (G && G.resposta) G.resposta(k, ta.value); } catch (e) {} });
        campos.push({ k: k, el: ta });
        return ta;
      }
      function aoGuardar() {
        if (!document.documentElement.contains(raiz)) { window.removeEventListener('aprendiz:guarda', aoGuardar); return; }
        campos = campos.filter(function (o) { return document.documentElement.contains(o.el); });
        campos.forEach(function (o) {
          if (document.activeElement === o.el) return;
          try { var v = G && G.resposta ? (G.resposta(o.k) || '') : ''; if (v !== o.el.value) o.el.value = v; } catch (e) {}
        });
      }
      window.addEventListener('aprendiz:guarda', aoGuardar);

      // ---------- pedaços ----------
      function selos(cel) {
        var p = h('span', { class: 'pc-tl-selos' });
        if (cel.origem) p.appendChild(h('span', { class: 'selo pc-tl-or pc-tl-or-' + cel.origem, title: ORIGENS[cel.origem].longo }, ORIGENS[cel.origem].curto));
        if (cel.diz && cel.diz.certeza !== 'alta') p.appendChild(h('span', { class: 'selo ' + cel.diz.certeza }, cel.diz.certeza === 'media' ? 'em parte' : 'sem fonte'));
        return p;
      }
      function grau(l) {
        if (!l || l.certeza === 'alta') return null;
        return h('p', { class: 'pc-tl-grau' }, h('span', { class: 'selo ' + l.certeza }, l.certeza === 'media' ? 'conferido em parte' : 'sem fonte conferida'), l.ressalva ? ' ' + l.ressalva : '');
      }
      function cabTeoria(t, tag) {
        return h(tag || 'span', { class: 'pc-tl-teo' },
          h('span', { class: 'pc-tl-teo-n' }, U.glifo('lente'), ' ', t.nome),
          h('span', { class: 'pc-tl-teo-a num' }, [t.ano != null ? U.ano(t.ano) : null, t.n ? 'U' + t.n : null].filter(Boolean).join(' · ')),
          t.pergunta ? h('span', { class: 'pc-tl-teo-p' }, t.pergunta) : null);
      }
      function vaiUnidade(uni) {
        fechaTela();
        try { A.ir('#/u/' + uni); } catch (e) {}
      }
      function btUnidade(t, rot) { return h('button', { type: 'button', class: 'pc-c-bt pc-tl-ir', onclick: function () { vaiUnidade(t.unidade); } }, rot || ('Abrir a ' + rotU(t))); }
      function blocoVoz(v, onde, cls) {
        var b = h('div', { class: 'pc-tl-voz ' + (cls || ''), 'data-dominio': 'fe' });
        b.appendChild(h('p', { class: 'pc-tl-voz-k' }, U.glifo('fe'), ' Quem pratica diz' + (onde ? ' ' + onde : '')));
        b.appendChild(h('p', { class: 'pc-tl-voz-t' }, v.texto));
        if (v.de_quem) b.appendChild(h('p', { class: 'pc-tl-quem' }, 'Quem diz: ' + v.de_quem));
        var gr = grau(v); if (gr) b.appendChild(gr);
        return b;
      }
      function blocoLeitura(t, cel) {
        var b = h('div', { class: 'pc-tl-le', 'data-dominio': 'lente' });
        b.appendChild(h('p', { class: 'pc-tl-le-k' }, U.glifo('lente'), ' Com ' + t.nome + (t.pergunta ? ': ' + t.pergunta : '')));
        b.appendChild(h('p', { class: 'pc-tl-le-t' }, cel.diz.texto));
        if (cel.diz.de_quem) b.appendChild(h('p', { class: 'pc-tl-quem' }, 'Leitura de: ' + cel.diz.de_quem));
        if (cel.origem) b.appendChild(h('p', { class: 'pc-tl-orl' }, h('span', { class: 'selo pc-tl-or pc-tl-or-' + cel.origem }, ORIGENS[cel.origem].curto), ' ', ORIGENS[cel.origem].longo));
        var gr = grau(cel.diz); if (gr) b.appendChild(gr);
        if (cel.nao_ve) b.appendChild(h('div', { class: 'pc-tl-naove' }, h('p', { class: 'pc-tl-naove-k' }, 'O que esta lente não vê aqui'), h('p', null, cel.nao_ve), cel.nao_ve_aprendiz ? h('span', { class: 'selo leitura' }, 'leitura do Aprendiz') : null));
        return b;
      }

      // ---------- o detalhe de uma célula ----------
      function detalhe(alvo, r, c) {
        U.limpa(alvo);
        var caso = casos[c];
        if (r === 0) {
          alvo.appendChild(h('p', { class: 'pc-c-k' }, caso.nome + (caso.onde ? ' · ' + caso.onde : '')));
          if (caso.voz) {
            var tv = null; teorias.forEach(function (t) { if (t.unidade === caso.vozDe) tv = t; });
            alvo.appendChild(blocoVoz(caso.voz, tv ? '(na ' + rotU(tv) + ')' : ''));
            alvo.appendChild(h('p', { class: 'pc-c-nota' }, 'A voz de quem pratica vem antes das teorias, com o mesmo tamanho. Ela não é uma teoria entre as outras.'));
          } else alvo.appendChild(h('p', { class: 'pc-tl-vazio' }, 'A voz deste caso ainda não foi escrita.'));
          return;
        }
        var t = teorias[r - 1], cel = C[r - 1][c];
        alvo.appendChild(h('p', { class: 'pc-c-k' }, caso.nome + ' · ' + t.nome + (t.ano != null ? ', ' + U.ano(t.ano) : '')));
        if (!feita(t.unidade)) {
          alvo.appendChild(h('p', { class: 'pc-tl-fechada-t' }, 'Abra a ' + rotU(t) + ' para ler.'));
          alvo.appendChild(btUnidade(t));
          return;
        }
        if (!cel || !cel.diz) {
          alvo.appendChild(h('p', { class: 'pc-tl-vazio' }, 'Esta célula ainda não foi escrita.'));
          return;
        }
        if (cel.voz) alvo.appendChild(blocoVoz(cel.voz, '(na ' + rotU(t) + ')'));
        alvo.appendChild(blocoLeitura(t, cel));
        if (t.unidade !== aqui) alvo.appendChild(h('div', { class: 'pc-c-ctl' }, btUnidade(t, 'Abrir na ' + rotU(t))));
      }

      // ---------- a tabela (largura de 720 px ou mais) ----------
      function grade(alvo, w, naTela) {
        var aoLado = w >= 1040;
        var g = h('div', { class: 'pc-tl-g' + (aoLado ? ' pc-tl-lado' : '') });
        var tab = h('table', { class: 'pc-tl-tab', role: 'grid', 'aria-label': 'Casos e lentes', 'aria-describedby': S.uid + (naTela ? '-lt' : '-lp') });
        var cg = h('colgroup', null, h('col', { class: 'pc-tl-col0' }));
        casos.forEach(function () { cg.appendChild(h('col')); });
        tab.appendChild(cg);
        var th = h('thead');
        var tr0 = h('tr', { class: 'pc-tl-casos' }, h('td', { class: 'pc-tl-canto' }));
        casos.forEach(function (c, j) { tr0.appendChild(h('th', { scope: 'col', 'data-c': j, class: 'pc-tl-caso' }, h('span', { class: 'pc-tl-caso-n' }, c.nome), c.onde ? h('span', { class: 'pc-tl-caso-o' }, c.onde) : null)); });
        th.appendChild(tr0);
        var trV = h('tr', { class: 'pc-tl-lin pc-tl-lin-voz', 'data-r': 0, 'data-dominio': 'fe' }, h('th', { scope: 'row', class: 'pc-tl-rot' }, h('span', { class: 'pc-tl-teo' }, h('span', { class: 'pc-tl-teo-n' }, U.glifo('fe'), ' Quem pratica diz'), h('span', { class: 'pc-tl-teo-p' }, 'antes de qualquer teoria'))));
        casos.forEach(function (c, j) {
          var b = h('button', { type: 'button', class: 'pc-tl-cel pc-tl-cel-voz', 'data-r': 0, 'data-c': j, tabindex: '-1', 'aria-label': 'Quem pratica diz, ' + c.nome + (c.voz ? ': ' + c.voz.texto : ': ainda não escrita') },
            h('span', { class: 'pc-tl-txt' }, c.voz ? c.voz.texto : 'Ainda não escrita.'));
          trV.appendChild(h('td', { 'data-c': j, class: 'pc-tl-td' }, b));
        });
        th.appendChild(trV);
        tab.appendChild(th);
        var tb = h('tbody');
        teorias.forEach(function (t, i) {
          var r = i + 1;
          var tr = h('tr', { class: 'pc-tl-lin' + (t.unidade === aqui ? ' pc-tl-nova' : ''), 'data-r': r, 'data-dominio': 'lente' }, h('th', { scope: 'row', class: 'pc-tl-rot' }, cabTeoria(t)));
          casos.forEach(function (c, j) {
            var cel = C[i][j], aberta = feita(t.unidade), b;
            if (!aberta) b = h('button', { type: 'button', class: 'pc-tl-cel pc-tl-fechada', 'data-r': r, 'data-c': j, tabindex: '-1', 'aria-label': t.nome + ', ' + c.nome + ': fechada. Abra a ' + rotU(t) + ' para ler.' }, h('span', { class: 'pc-tl-cad', 'aria-hidden': 'true' }), h('span', { class: 'pc-tl-txt' }, 'Abra a ' + rotU(t) + ' para ler'));
            else if (!cel || !cel.diz) b = h('button', { type: 'button', class: 'pc-tl-cel pc-tl-sem', 'data-r': r, 'data-c': j, tabindex: '-1', 'aria-label': t.nome + ', ' + c.nome + ': ainda não escrita.' }, h('span', { class: 'pc-tl-txt' }, 'Ainda não escrita.'));
            else b = h('button', { type: 'button', class: 'pc-tl-cel', 'data-r': r, 'data-c': j, tabindex: '-1', 'aria-label': t.nome + ', ' + c.nome + (cel.origem ? ' (' + ORIGENS[cel.origem].curto + ')' : '') + ': ' + cel.diz.texto },
              selos(cel), h('span', { class: 'pc-tl-txt' }, cel.diz.texto));
            tr.appendChild(h('td', { 'data-c': j, class: 'pc-tl-td' }, b));
          });
          tb.appendChild(tr);
        });
        tab.appendChild(tb);
        var tf = h('tfoot');
        var trE = h('tr', { class: 'pc-tl-eu' }, h('th', { scope: 'row', class: 'pc-tl-rot' }, h('span', { class: 'pc-tl-teo' }, h('span', { class: 'pc-tl-teo-n' }, 'E você?'), h('span', { class: 'pc-tl-teo-p' }, 'a oitava linha é sua'))));
        casos.forEach(function (c) { trE.appendChild(h('td', null, campo(c, 'E você? ' + c.nome))); });
        tf.appendChild(trE);
        tab.appendChild(tf);
        g.appendChild(h('div', { class: 'pc-tl-tabcx' }, tab));
        var det = h('div', { class: 'pc-tl-det', 'aria-live': 'polite', tabindex: '-1' });
        g.appendChild(det);
        alvo.appendChild(g);

        // roving tabindex: uma célula só entra no Tab; as setas andam
        function botao(r, c) { return tab.querySelector('.pc-tl-cel[data-r="' + r + '"][data-c="' + c + '"]'); }
        function marca(r, c) {
          Array.prototype.forEach.call(tab.querySelectorAll('.pc-tl-on-l, .pc-tl-on-c'), function (x) { x.classList.remove('pc-tl-on-l', 'pc-tl-on-c'); });
          var tr = tab.querySelector('tr[data-r="' + r + '"]'); if (tr) tr.classList.add('pc-tl-on-l');
          Array.prototype.forEach.call(tab.querySelectorAll('[data-c="' + c + '"]'), function (x) { x.classList.add('pc-tl-on-c'); });
        }
        function escolhe(r, c, foca) {
          var b = botao(r, c); if (!b) return;
          Array.prototype.forEach.call(tab.querySelectorAll('.pc-tl-cel[tabindex="0"]'), function (x) { x.setAttribute('tabindex', '-1'); });
          b.setAttribute('tabindex', '0');
          marca(r, c);
          if (foca) try { b.focus({ preventScroll: false }); } catch (e) {}
        }
        function abre(r, c, quieto) {
          S.r = r; S.c = c; S.caso = casos[c].id;
          Array.prototype.forEach.call(tab.querySelectorAll('td[aria-selected="true"]'), function (x) { x.removeAttribute('aria-selected'); });
          var b = botao(r, c); if (b && b.parentNode) b.parentNode.setAttribute('aria-selected', 'true');
          escolhe(r, c, false);
          detalhe(det, r, c);
          if (!quieto) {
            U.anuncia(det.textContent.slice(0, 280));
            if (!aoLado) try { det.scrollIntoView({ block: 'nearest', behavior: U.reduz ? 'auto' : 'smooth' }); } catch (e) {}
          }
        }
        tab.addEventListener('click', function (ev) {
          var b = ev.target && ev.target.closest ? ev.target.closest('.pc-tl-cel') : null;
          if (b) abre(+b.getAttribute('data-r'), +b.getAttribute('data-c'));
        });
        tab.addEventListener('focusin', function (ev) {
          var b = ev.target && ev.target.closest ? ev.target.closest('.pc-tl-cel') : null;
          if (b) escolhe(+b.getAttribute('data-r'), +b.getAttribute('data-c'), false);
        });
        tab.addEventListener('keydown', function (ev) {
          var b = ev.target && ev.target.closest ? ev.target.closest('.pc-tl-cel') : null;
          if (!b) return;
          var r = +b.getAttribute('data-r'), c = +b.getAttribute('data-c'), R = teorias.length, K = casos.length - 1, nr = r, nc = c;
          if (ev.key === 'ArrowRight') nc = Math.min(K, c + 1);
          else if (ev.key === 'ArrowLeft') nc = Math.max(0, c - 1);
          else if (ev.key === 'ArrowDown') nr = Math.min(R, r + 1);
          else if (ev.key === 'ArrowUp') nr = Math.max(0, r - 1);
          else if (ev.key === 'Home') { nc = 0; if (ev.ctrlKey) nr = 0; }
          else if (ev.key === 'End') { nc = K; if (ev.ctrlKey) nr = R; }
          else return;
          ev.preventDefault();
          if (nr !== r || nc !== c) escolhe(nr, nc, true);
        });
        abre(S.r, S.c, true);
      }

      // ---------- um caso por vez (menos de 720 px) ----------
      function lista1(alvo, naTela) {
        var c = 0; casos.forEach(function (x, j) { if (x.id === S.caso) c = j; });
        var caso = casos[c];
        alvo.appendChild(h('p', { class: 'pc-c-k' }, 'O caso'));
        alvo.appendChild(U.botoes(casos.map(function (x) { return { id: x.id, rotulo: x.nome }; }), caso.id, function (id) {
          S.caso = id; casos.forEach(function (x, j) { if (x.id === id) S.c = j; });
          try { if (G && G.ui) G.ui('tabela-lentes-caso', id); } catch (e) {}
          redesenha(alvo, 0, naTela);
          var x = null; casos.forEach(function (y) { if (y.id === id) x = y; });
          U.anuncia(x ? x.nome + '. ' + (x.voz ? 'Quem pratica diz: ' + x.voz.texto : '') : '');
        }, 'O caso'));
        if (caso.voz) alvo.appendChild(blocoVoz(caso.voz, '', 'pc-tl-voz-fixa')); else alvo.appendChild(h('p', { class: 'pc-tl-vazio' }, 'A voz deste caso ainda não foi escrita.'));
        var ol = h('ol', { class: 'pc-tl-lista' });
        teorias.forEach(function (t, i) {
          var cel = C[i][c], li = h('li', { class: 'pc-tl-item' + (t.unidade === aqui ? ' pc-tl-nova' : ''), 'data-dominio': 'lente' });
          li.appendChild(cabTeoria(t, 'p'));
          if (!feita(t.unidade)) {
            li.appendChild(h('p', { class: 'pc-tl-fechada-t' }, h('span', { class: 'pc-tl-cad', 'aria-hidden': 'true' }), 'Abra a ' + rotU(t) + ' para ler.'));
            li.appendChild(btUnidade(t));
          } else if (!cel || !cel.diz) li.appendChild(h('p', { class: 'pc-tl-vazio' }, 'Ainda não escrita.'));
          else {
            li.appendChild(h('p', { class: 'pc-tl-le-t' }, cel.diz.texto));
            var pe = h('p', { class: 'pc-tl-quem' }, cel.diz.de_quem ? 'Leitura de: ' + cel.diz.de_quem + ' ' : '', cel.origem ? h('span', { class: 'selo pc-tl-or pc-tl-or-' + cel.origem, title: ORIGENS[cel.origem].longo }, ORIGENS[cel.origem].curto) : null);
            li.appendChild(pe);
            var gr = grau(cel.diz); if (gr) li.appendChild(gr);
            if (cel.nao_ve) li.appendChild(h('details', { class: 'pc-tl-naove-d' }, h('summary', null, 'O que esta lente não vê aqui'), h('p', null, cel.nao_ve), cel.nao_ve_aprendiz ? h('span', { class: 'selo leitura' }, 'leitura do Aprendiz') : null));
            if (t.unidade !== aqui) li.appendChild(h('button', { type: 'button', class: 'pc-tl-link', onclick: function () { vaiUnidade(t.unidade); } }, 'Abrir na ' + rotU(t)));
          }
          ol.appendChild(li);
        });
        var eu = h('li', { class: 'pc-tl-item pc-tl-eu-item' });
        eu.appendChild(h('p', { class: 'pc-tl-teo' }, h('span', { class: 'pc-tl-teo-n' }, 'E você?'), h('span', { class: 'pc-tl-teo-p' }, 'A sua leitura de ' + caso.nome + '.')));
        eu.appendChild(campo(caso, 'E você? ' + caso.nome));
        ol.appendChild(eu);
        alvo.appendChild(ol);
      }

      // ---------- desenhar conforme a largura ----------
      function legenda(sufixo) {
        var p = h('p', { class: 'pc-tl-legenda', id: S.uid + sufixo });
        p.appendChild(document.createTextNode('Marcas: '));
        p.appendChild(h('span', { class: 'selo pc-tl-or pc-tl-or-autor' }, 'autor'));
        p.appendChild(document.createTextNode(' o próprio autor escreveu; '));
        p.appendChild(h('span', { class: 'selo pc-tl-or pc-tl-or-herdeiro' }, 'herdeiro'));
        p.appendChild(document.createTextNode(' outro estudioso usou a lente; '));
        p.appendChild(h('span', { class: 'selo pc-tl-or pc-tl-or-aprendiz' }, 'Aprendiz'));
        p.appendChild(document.createTextNode(' aplicação do Aprendiz.'));
        if (conta.total) p.appendChild(document.createTextNode(' Das ' + conta.total + ' leituras escritas, ' + conta.autor + ' são do próprio autor, ' + conta.herdeiro + ' de herdeiros e ' + conta.aprendiz + ' do Aprendiz.'));
        return p;
      }
      function redesenha(alvo, w, naTela) {
        w = w || Math.round(alvo.getBoundingClientRect().width) || 0;
        U.limpa(alvo);
        var largo = w >= 720;
        alvo.classList.toggle('pc-tl-largo', largo);
        if (largo) { grade(alvo, w, naTela); alvo.appendChild(legenda(naTela ? '-lt' : '-lp')); }
        else { lista1(alvo, naTela); alvo.appendChild(legenda(naTela ? '-lt' : '-lp')); }
        if (!naTela) {
          instr.textContent = largo
            ? 'A primeira linha é a voz de quem pratica. As outras são as teorias, na ordem da trilha. Toque numa célula para ler inteira; no teclado, as setas andam entre as células.'
            : 'Escolha um caso. A voz de quem pratica fica no alto; embaixo, o que cada teoria lê nele.';
        }
        try { raiz.style.setProperty('--pc-tl-topo', topoDe(raiz) + 'px'); } catch (e) {}
      }
      function topoDe(x) {
        var t = 0, p = x.parentElement, rolo = null;
        while (p && p !== document.body && p !== document.documentElement) {
          var oy = getComputedStyle(p).overflowY;
          if (oy === 'auto' || oy === 'scroll') { rolo = p; break; }
          p = p.parentElement;
        }
        var md = x.closest ? x.closest('.modo') : null, ut = md ? md.querySelector('.un-topo') : null;
        if (ut) t += ut.getBoundingClientRect().height;
        if (!rolo) { var tp = document.getElementById('topo'); if (tp && /sticky|fixed/.test(getComputedStyle(tp).position)) t += tp.getBoundingClientRect().height; }
        return Math.round(t);
      }

      // ---------- tela cheia ----------
      var dlg = null, corpoD = null, medeD = null, btTela = null;
      function abreTela() {
        if (!dlg) {
          corpoD = h('div', { class: 'pc-tl-corpo pc-tl-corpo-tela' });
          var fecha = h('button', { type: 'button', class: 'pc-c-bt pc-tl-fecha', onclick: fechaTela }, 'Fechar');
          dlg = h('dialog', { class: 'pc-c pc-tl pc-tl-dlg' + (U.reduz ? ' pc-reduz' : ''), 'aria-label': 'Tabela das lentes em tela cheia' },
            h('div', { class: 'pc-tl-dlg-topo' }, h('p', { class: 'pc-tl-dlg-t' }, txt(args.titulo) || 'Os casos e as lentes'), fecha),
            corpoD);
          dlg.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fechaTela(); } });
          dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); fechaTela(); });
          raiz.appendChild(dlg);
        }
        if (typeof dlg.showModal === 'function') { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); dlg.classList.add('pc-tl-dlg-sem'); } }
        else { dlg.setAttribute('open', ''); dlg.classList.add('pc-tl-dlg-sem'); }
        document.documentElement.classList.add('pc-tl-tela-aberta');
        redesenha(corpoD, Math.round(dlg.getBoundingClientRect().width) - 32, true);
        if (medeD) medeD.parar();
        var primeira = true;
        medeD = U.aoMedir(corpoD, function (w) { if (primeira) { primeira = false; return; } redesenha(corpoD, w, true); });
        try { var b = corpoD.querySelector('.pc-tl-cel[tabindex="0"]') || corpoD.querySelector('.pc-tl-fecha') || dlg.querySelector('.pc-tl-fecha'); if (b) b.focus(); } catch (e) {}
      }
      function fechaTela() {
        if (!dlg || !dlg.hasAttribute('open')) return;
        if (medeD) { medeD.parar(); medeD = null; }
        if (typeof dlg.close === 'function' && !dlg.classList.contains('pc-tl-dlg-sem')) { try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } }
        else dlg.removeAttribute('open');
        dlg.classList.remove('pc-tl-dlg-sem');
        document.documentElement.classList.remove('pc-tl-tela-aberta');
        redesenha(corpo, 0, false);
        try { if (btTela) btTela.focus({ preventScroll: true }); } catch (e) {}
      }

      // ---------- ações e gêmeo em texto ----------
      btTela = h('button', { type: 'button', class: 'pc-c-bt pc-tl-btela', onclick: abreTela }, 'Abrir em tela cheia');
      acoes.appendChild(btTela);
      var gemeo = h('details', { class: 'pc-tabela pc-tl-gemeo' }, h('summary', null, 'Ver como lista'));
      casos.forEach(function (c, j) {
        var sec = h('section', { class: 'pc-tl-g-caso' }, h('h4', null, c.nome + (c.onde ? ' (' + c.onde + ')' : '')));
        sec.appendChild(h('p', null, h('strong', null, 'Quem pratica diz: '), c.voz ? c.voz.texto + (c.voz.de_quem ? ' (' + c.voz.de_quem + ')' : '') : 'ainda não escrita.'));
        var ol = h('ol');
        teorias.forEach(function (t, i) {
          var cel = C[i][j], li = h('li', null, h('strong', null, t.nome + (t.ano != null ? ', ' + U.ano(t.ano) : '') + (t.pergunta ? '. ' + t.pergunta + ' ' : '. ')));
          if (!feita(t.unidade)) li.appendChild(document.createTextNode('Abra a ' + rotU(t) + ' para ler.'));
          else if (!cel || !cel.diz) li.appendChild(document.createTextNode('Ainda não escrita.'));
          else {
            li.appendChild(document.createTextNode(cel.diz.texto + (cel.diz.de_quem ? ' Leitura de ' + cel.diz.de_quem + '.' : '') + (cel.origem ? ' Origem: ' + ORIGENS[cel.origem].curto + '.' : '') + (cel.diz.certeza === 'media' ? ' Conferido em parte.' : cel.diz.certeza === 'baixa' ? ' Sem fonte conferida.' : '')));
            if (cel.nao_ve) li.appendChild(document.createTextNode(' O que não vê: ' + cel.nao_ve));
          }
          ol.appendChild(li);
        });
        sec.appendChild(ol);
        gemeo.appendChild(sec);
      });
      raiz.appendChild(gemeo);
      el.appendChild(raiz);

      var cat = null;
      U.aoMedir(raiz, function (w) {
        var nova = w >= 1040 ? 'lado' : w >= 720 ? 'largo' : 'estreito';
        // tela cheia só quando a janela é mais larga que a peça
        btTela.hidden = !(window.innerWidth >= 720 && window.innerWidth - w > 120);
        if (nova === cat) return;
        cat = nova;
        redesenha(corpo, w, false);
      });
      if (cat === null) { cat = 'estreito'; redesenha(corpo, 0, false); }
    }
  });
})();
