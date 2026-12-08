// Banco de prova das cenas da volta 3 (frentes D5 e D6; juntado pela frente F1 da volta 3 em 08/12/2026).
// aprendiz/pecas/teste.html carrega este arquivo depois de banco2.js e antes de banco.js: os exemplos entram na lista
// do banco2.js (APRENDIZ_BANCO2.ex e .ordem), que banco.js junta aos da volta 1, e ficam também em APRENDIZ_BANCO3.
// Os args abaixo são EXEMPLOS de forma: textos, nomes, datas e números não são conteúdo conferido e nunca vão para uma
// unidade. As fontes s1 a s14 são as fontes de exemplo do banco2.js. Os args de verdade: teste.html?p=<cena>&u=<unidade>.
// A tabela-lentes lê APRENDIZ.dados('lentes'). Sem u, este arquivo lhe dá uma tabela de EXEMPLO, montada aqui (as sete
// teorias, os quatro casos e as células, todas com "Exemplo:"); com u, vale o que a página tiver de verdade (sem os
// dados, a peça some, como na unidade). ?aqui=<id de unidade> troca o id da unidade de mentira (para ver a tabela como
// se estivesse na U34, onde nada fica fechado).
(function () {
  'use strict';
  var A = window.APRENDIZ;
  if (!A) return;
  var EX = {
    // ---------- D5 (U28 a U31) ----------
    'frase-inteira': { dominio: 'lente', era: 'moderna', args: {
      titulo: 'Exemplo: a frase e o parágrafo',
      frases: [
        { texto: 'Exemplo: uma primeira frase do parágrafo, mais longa, que prepara o terreno e dá o tom de tudo o que vem depois.', nota: 'Exemplo: com ela, a frase famosa deixa de ser um ataque solto e vira parte de um raciocínio.' },
        { texto: 'Exemplo: uma segunda frase, que diz ao mesmo tempo uma coisa e o contrário dela.', nota: 'Exemplo: aqui aparece o outro lado, que a citação curta apaga.' },
        { texto: 'Exemplo: a terceira frase, cheia de imagens, uma depois da outra, todas sobre quem sofre.', nota: 'Exemplo: as imagens mudam o tom: não é desprezo, é pena.' },
        { texto: 'Exemplo: a frase famosa, curta e fácil de citar.' },
        { texto: 'Exemplo: a frase de depois, que diz o que fazer com tudo isso.', nota: 'Exemplo: o alvo não é quem sente, é o que faz sentir.' },
        { texto: 'Exemplo: a última frase, que fecha o parágrafo com uma exigência.', nota: 'Exemplo: o parágrafo termina pedindo outra coisa, não zombando.' }
      ],
      famosa: 3,
      obra: 'Exemplo: uma obra de 1844', onde: 'Exemplo: a introdução, primeiro parágrafo', tradutor: 'Exemplo: quem traduziu',
      fonte: 's1',
      perguntas: ['Exemplo: com o parágrafo inteiro, o que muda?', 'Exemplo: por que só uma frase viajou?']
    } },
    elos: { dominio: 'lente', era: 'moderna', args: {
      titulo: 'Exemplo: da doutrina ao escritório',
      elos: [
        { id: 'doutrina', titulo: 'Exemplo: a doutrina', texto: 'Exemplo: o primeiro passo, dito em palavras nossas, com a fonte de onde vem.', fonte: 's1' },
        { id: 'duvida', titulo: 'Exemplo: a dúvida que não passa', texto: 'Exemplo: o segundo passo, um pouco mais longo, para ver a quebra de linha dentro do painel ao lado.', fonte: 's2' },
        { id: 'sinal', titulo: 'Exemplo: procurar um sinal', texto: 'Exemplo: o terceiro passo.', fonte: 's2' },
        { id: 'metodo', titulo: 'Exemplo: a vida com método', texto: 'Exemplo: o quarto passo.', fonte: 's3' },
        { id: 'escritorio', titulo: 'Exemplo: o escritório', texto: 'Exemplo: o último passo.', fonte: 's3' }
      ],
      juntas: [
        { entre: ['doutrina', 'duvida'], objecao: 'Exemplo: uma objeção a este passo, com quem a fez.', de_quem: 'Exemplo: um historiador, num livro de 1926', fonte: 's4' },
        { entre: ['sinal', 'duvida'], objecao: 'Exemplo: outra objeção, à junta de baixo.', de_quem: 'Exemplo: um economista', fonte: 's5' },
        { entre: ['duvida', 'sinal'], objecao: 'Exemplo: uma segunda objeção à mesma junta.', de_quem: 'Exemplo: um pastor', fonte: 's6' },
        { entre: ['metodo', 'escritorio'], objecao: 'Exemplo: a ordem pode ser a inversa.', de_quem: 'Exemplo: um crítico', fonte: 's4' }
      ],
      fim: 'Exemplo: no fim, o escritório continua, mas ninguém lembra da doutrina.',
      id: 'corrente'
    } },
    efervescencia: { dominio: 'lente', era: 'moderna', args: {
      titulo: 'Exemplo: os dias comuns e o dia de festa',
      estados: [
        { id: 'disperso', titulo: 'Exemplo: os dias comuns', texto: 'Exemplo: cada um na sua casa, no seu ritmo, cuidando da sua vida.', fonte: 's1' },
        { id: 'junto', titulo: 'Exemplo: a festa', texto: 'Exemplo: o grupo junto sente uma força maior que cada um, e dá a ela um nome e uma forma.', fonte: 's2' },
        { id: 'depois', titulo: 'Exemplo: a volta para casa', texto: 'Exemplo: cada um volta para casa levando um pouco daquilo.', fonte: 's3' }
      ],
      gente: 36,
      pergunta: 'Exemplo: quando foi a última vez que você sentiu isso?'
    } },
    limiar: { dominio: 'lente', era: 'moderna', args: {
      titulo: 'Exemplo: o plano, o limiar e o centro',
      polos: {
        tremendum: { titulo: 'Exemplo: faz tremer', texto: 'Exemplo: o que assusta e manda manter distância.' },
        fascinans: { titulo: 'Exemplo: atrai', texto: 'Exemplo: o que chama para perto.' },
        fonte: 's1'
      },
      partes: [
        { id: 'fora', titulo: 'Exemplo: fora', texto: 'Exemplo: o espaço de todo dia, todo igual.', fonte: 's1' },
        { id: 'limiar', titulo: 'Exemplo: o limiar', texto: 'Exemplo: a linha que separa e a porta que deixa passar.', fonte: 's2' },
        { id: 'dentro', titulo: 'Exemplo: dentro', texto: 'Exemplo: outro espaço, que não é igual ao de fora.', fonte: 's2' },
        { id: 'centro', titulo: 'Exemplo: o centro', texto: 'Exemplo: o ponto onde tudo se ordena em volta.', fonte: 's3' }
      ],
      exemplos: [
        { id: 'terreiro', nome: 'Exemplo: um terreiro', no: 'umbanda', rotulos: { limiar: 'Exemplo: a porteira', centro: 'Exemplo: o congá' }, fonte: 's4' },
        { id: 'eleusis', nome: 'Exemplo: Elêusis', no: 'eleusis', rotulos: { limiar: 'Exemplo: o portão', centro: 'Exemplo: o telestério' }, fonte: 's5' },
        { id: 'pulpito', nome: 'Exemplo: uma igreja reformada', no: 'lutero', rotulos: { limiar: 'Exemplo: a porta', centro: 'Exemplo: o púlpito' }, fonte: 's6' }
      ]
    } },
    // ---------- D6 (U32 a U34) ----------
    piscadela: { dominio: 'lente', era: 'agora', args: {
      titulo: 'Exemplo: tique ou piscadela?',
      camadas: ['Quem vê', 'O que houve antes', 'O combinado'],
      fonte: 's1',
      leituras: [
        { id: 'tique', nome: 'Tique', contexto: ['Exemplo: ninguém está olhando para ele.', 'Exemplo: o olho fecha assim desde a infância.', 'Exemplo: não há combinado nenhum.'], texto: 'Exemplo: um movimento sem intenção. Não quer dizer nada para ninguém.' },
        { id: 'piscadela', nome: 'Piscadela', contexto: ['Exemplo: um amigo do outro lado da sala.', 'Exemplo: os dois ouviram a mesma piada.', 'Exemplo: piscar quer dizer "eu sei".'], texto: 'Exemplo: um sinal de propósito, para uma pessoa, num código que os dois conhecem.' },
        { id: 'imitacao', nome: 'Imitação', contexto: ['Exemplo: uma roda de colegas.', 'Exemplo: alguém piscou mal antes.'], texto: 'Exemplo: zombaria da piscadela malfeita de outro.' },
        { id: 'ensaio', nome: 'Ensaio', contexto: ['Exemplo: ninguém, só o espelho.', 'Exemplo: amanhã ele quer imitar alguém.', 'Exemplo: está treinando.'], texto: 'Exemplo: o treino da imitação, sozinho.' }
      ],
      depois: { gesto: 'Exemplo: tirar o sapato antes de entrar.', leituras: [
        { onde: 'Exemplo: numa casa', quer_dizer: 'Exemplo: respeito pela casa e por quem limpa.', fonte: 's2' },
        { onde: 'Exemplo: num lugar de oração', quer_dizer: 'Exemplo: o chão é de outra ordem; o que vem da rua fica fora.', fonte: 's3' },
        { onde: 'Exemplo: num consultório', quer_dizer: 'Exemplo: uma regra de higiene, sem nada além disso.', fonte: 's4' }
      ] }
    } },
    'conta-da-vaca': { dominio: 'lente', era: 'agora', args: {
      titulo: 'Exemplo: a conta da vaca',
      viva: [
        { rotulo: 'Exemplo: puxa o arado', texto: 'Exemplo: sem tração, não se ara antes da chuva.', fonte: 's1', por_ano: { seca: 'Exemplo: magra, mas viva para arar quando a chuva voltar.' } },
        { rotulo: 'Exemplo: dá esterco', texto: 'Exemplo: adubo e combustível para cozinhar.', valor: 700, unidade: 'exemplos por ano', fonte: 's1' },
        { rotulo: 'Exemplo: dá leite', texto: 'Exemplo: pouco, mas todo dia.', fonte: 's2', por_ano: { seca: 'Exemplo: quase nada.' } },
        { rotulo: 'Exemplo: dá bezerros', texto: 'Exemplo: os bois de amanhã.', fonte: 's2' }
      ],
      morta: [
        { rotulo: 'Exemplo: carne', texto: 'Exemplo: comida por alguns dias.', fonte: 's1' },
        { rotulo: 'Exemplo: couro', texto: 'Exemplo: vendido uma vez.', valor: 1, unidade: 'couro', fonte: 's3' }
      ],
      anos: [
        { id: 'chuva', titulo: 'Chuva boa', texto: 'Exemplo: pasto e água; a tentação de comer a vaca é pequena.', fonte: 's1' },
        { id: 'seca', titulo: 'Seca', texto: 'Exemplo: fome; a vaca magra parece mais útil morta, mas a chuva vai voltar.', fonte: 's1' }
      ],
      fora_da_conta: { texto: 'Exemplo: o que ela é para quem a protege, com as palavras de quem a protege.', de_quem: 'Exemplo: uma voz de dentro', fonte: 's4' },
      critica: { texto: 'Exemplo: a conta também pode dar o contrário.', de_quem: 'Exemplo: um economista', fonte: 's5' }
    } },
    'quase-comum': { dominio: 'lente', era: 'agora', args: {
      titulo: 'Exemplo: quase comum',
      tipos: [
        { id: 'pessoa', nome: 'Uma pessoa', regras: [ { id: 'corpo', texto: 'tem corpo' }, { id: 'morre', texto: 'morre' }, { id: 'sabe', texto: 'sabe só o que viu' }, { id: 'lugar', texto: 'fica onde está' } ] },
        { id: 'bicho', nome: 'Um bicho', regras: [ { id: 'nasce', texto: 'nasce de outro bicho' }, { id: 'morre', texto: 'morre' }, { id: 'fala', texto: 'não fala' } ] },
        { id: 'planta', nome: 'Uma planta', regras: [ { id: 'cresce', texto: 'cresce' }, { id: 'parada', texto: 'não anda' } ] },
        { id: 'objeto', nome: 'Um objeto', regras: [ { id: 'feito', texto: 'foi feito por alguém' }, { id: 'ouve', texto: 'não ouve' }, { id: 'cresce', texto: 'não cresce' } ] }
      ],
      exemplos: [
        { id: 'espirito', nome: 'Exemplo: um espírito', tipo: 'pessoa', quebra: ['corpo'], texto: 'Exemplo: uma pessoa sem corpo.', fonte: 's6' },
        { id: 'estatua', nome: 'Exemplo: uma estátua que ouve', tipo: 'objeto', quebra: ['ouve'], texto: 'Exemplo: um objeto que escuta.', fonte: 's6' },
        { id: 'leao', nome: 'Exemplo: o homem-leão', tipo: 'pessoa', quebra: ['corpo', 'morre'], texto: 'Exemplo: corpo de gente, cabeça de bicho.', no: 'homem-leao', fonte: 's7' }
      ],
      faixas: { zero: 'Exemplo: comum. Esquece-se.', uma: 'Exemplo: quase comum. Gruda na memória.', muitas: 'Exemplo: confuso. Esquece-se de novo.' },
      fonte: 's6'
    } },
    'tabela-lentes': { dominio: 'lente', era: 'agora', args: { titulo: 'Exemplo: sete lentes, quatro casos', id: 'tabela' } }
  };
  var ORDEM = ['frase-inteira', 'elos', 'efervescencia', 'limiar', 'piscadela', 'conta-da-vaca', 'quase-comum', 'tabela-lentes'];

  // a tabela de EXEMPLO para a tabela-lentes (a forma de dados/lentes.json, seções 5.1 e 5.4 do desenho da volta 3)
  function lentesExemplo() {
    var teorias = [['marx', 'Exemplo: teoria 1', 'u28-marx', 'ecologia'], ['weber', 'Exemplo: teoria 2', 'u29-weber', 'sociologia'],
      ['durkheim', 'Exemplo: teoria 3', 'u30-durkheim', 'sociologia'], ['otto-eliade', 'Exemplo: teoria 4', 'u31-eliade-otto', 'historia'],
      ['geertz', 'Exemplo: teoria 5', 'u32-geertz', 'antropologia'], ['harris', 'Exemplo: teoria 6', 'u33-harris', 'ecologia'],
      ['boyer', 'Exemplo: teoria 7', 'u34-boyer', 'cognitiva']].map(function (t) {
      return { id: t[0], nome: t[1], unidade: t[2], lente: t[3], pergunta: 'Exemplo: a pergunta curta da teoria?' };
    });
    var casos = [['terreiro', 'Exemplo: caso 1'], ['reforma', 'Exemplo: caso 2'], ['vaca', 'Exemplo: caso 3'], ['tanna', 'Exemplo: caso 4']].map(function (c) {
      return { id: c[0], nome: c[1], onde: 'Exemplo: um lugar, uma data', voz_de: 'u34-boyer' };
    });
    var origens = ['autor', 'herdeiro', 'aprendiz'], tabela = {};
    casos.forEach(function (c, i) {
      tabela[c.id] = {};
      teorias.forEach(function (t, j) {
        var o = origens[(i + j) % 3];
        tabela[c.id][t.unidade] = {
          voz: { texto: 'Exemplo: o que quem pratica diz deste caso, diante desta teoria. Um texto do tamanho de uma voz de verdade, para ver a quebra de linha.', de_quem: 'Exemplo: quem pratica', certeza: 'alta', ressalva: '' },
          diz: { texto: 'Exemplo: a leitura desta teoria sobre este caso, com o tamanho parecido, para ver como a célula corta quando o texto é comprido.', de_quem: 'Exemplo: de quem é a leitura', certeza: o === 'aprendiz' ? 'media' : 'alta', ressalva: o === 'aprendiz' ? 'Exemplo: uma ressalva.' : '' },
          origem: o, nao_ve: 'Exemplo: o que esta lente deixa no escuro neste caso.', nao_ve_de: o === 'aprendiz' ? '' : 'a1'
        };
      });
    });
    return { teorias: teorias, casos: casos, tabela: tabela, cartas: [], posicoes: [] };
  }

  var q = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; }); } catch (e) {}
  try {
    var orig = A.dados;
    if (!A.util.idOk(q.u)) A.dados = function (n) { return n === 'lentes' ? Promise.resolve(lentesExemplo()) : orig.apply(A, arguments); };
    var om = A.montaPeca;
    if (A.util.idOk(q.aqui)) A.montaPeca = function (el, nome, args, ctx) { if (ctx && ctx.unidade) ctx.unidade.id = q.aqui; return om.apply(A, arguments); };
  } catch (e) { /* o banco segue sem a tabela de exemplo */ }

  window.APRENDIZ_BANCO3 = { ex: EX, ordem: ORDEM };
  try {
    var B = window.APRENDIZ_BANCO2;
    if (B && B.ex) { ORDEM.forEach(function (k) { B.ex[k] = EX[k]; }); B.ordem = (B.ordem || []).concat(ORDEM); }
  } catch (e) { /* sem o banco2.js, os exemplos da volta 3 não entram na lista */ }
})();
