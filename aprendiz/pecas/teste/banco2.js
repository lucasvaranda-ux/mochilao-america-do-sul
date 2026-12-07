// Banco de prova das cenas da volta 2 (frentes D2, D3 e D4; juntado pela frente F1 da volta 2 em 07/12/2026).
// aprendiz/pecas/teste.html carrega este arquivo antes de banco.js, que junta estes exemplos aos da volta 1.
// Os args abaixo são EXEMPLOS de forma: textos, datas, nomes, lugares, coordenadas e números não são conteúdo conferido
// e nunca vão para uma unidade. As fotos da "buda-muda" são duas da U14 (mídia publicada, com crédito); os pontos
// de "olhe" sobre elas são de exemplo. Os args de verdade de cada cena: teste.html?p=<cena>&u=<unidade>.
(function () {
  'use strict';
  if (!window.APRENDIZ) return;
  var EX = {
    'porta-fechada': { dominio: 'fe', era: 'mestres', args: {
      titulo: 'Exemplo: da rua até a porta',
      tradicoes: [
        { id: 'eleusis', nome: 'Exemplo: Elêusis', no: 'eleusis', quando_txt: 'exemplo: séc. 6 a.C. a 4 d.C.',
          soleiras: [
            { onde: 'rua', rotulo: 'Exemplo: a procissão', texto: 'Exemplo: o que qualquer um via passar na estrada, com a data e a fonte que a pesquisa trouxer. Um texto um pouco mais longo para ver a quebra de linha.', fonte: 's1' },
            { onde: 'patio', rotulo: 'Exemplo: o que o hino diz', texto: 'Exemplo: o que a tradição conta de si em público.', fonte: 's2' }
          ],
          guardado: { texto: 'Exemplo: o que acontecia aqui não foi escrito por ninguém de dentro.', fonte: 's3' },
          motivo: { texto: 'Exemplo: por que se guarda, na voz de dentro.', fonte: 's2' },
          de_dentro: { texto: 'Exemplo: uma frase de quem olha de dentro para fora.', fonte: 's2' } },
        { id: 'cabala', nome: 'Exemplo: a cabala', no: 'cabala', quando_txt: 'exemplo',
          soleiras: [ { onde: 'patio', rotulo: 'Exemplo: o livro impresso', texto: 'Exemplo: o que a tradição diz em público.', fonte: 's4' } ],
          guardado: { texto: 'Exemplo: o ensino de boca a ouvido.', fonte: 's5' } },
        { id: 'sufismo', nome: 'Exemplo: as ordens sufis', no: 'sufismo',
          soleiras: [ { onde: 'rua', rotulo: 'Exemplo: a cerimônia pública', texto: 'Exemplo: o que se vê.', fonte: 's6' }, { onde: 'patio', rotulo: 'Exemplo: a corrente de mestres', texto: 'Exemplo: o que se conta.', fonte: 's6' } ],
          guardado: { texto: 'Exemplo: o que só o iniciado recebe.', fonte: 's6' }, de_dentro: { texto: 'Exemplo: frase de dentro.', fonte: 's6' } },
        { id: 'maconaria', nome: 'Exemplo: a maçonaria', no: 'maconaria-rosacruz',
          soleiras: [ { onde: 'rua', rotulo: 'Exemplo: a fachada da loja', texto: 'Exemplo: o prédio que todos veem.', fonte: 's7' } ],
          guardado: { texto: 'Exemplo: o que se faz na reunião.', fonte: 's7' }, motivo: { texto: 'Exemplo: discreta, não secreta, na voz dela.', fonte: 's7' } }
      ],
      id: 'porta'
    } },
    'regra-do-dia': { dominio: 'fe', era: 'medios', args: {
      titulo: 'Exemplo: dois dias com regra',
      dias: [
        { id: 'bento', nome: 'Exemplo: um mosteiro', no: 'regra-sao-bento', quando_txt: 'exemplo',
          blocos: [
            { de: '02:00', ate: '03:30', tipo: 'oracao', rotulo: 'Exemplo: vigílias', texto: 'Exemplo: texto curto.' },
            { de: '03:30', ate: '05:00', tipo: 'estudo', rotulo: 'Exemplo: leitura' },
            { de: '05:00', ate: '05:30', tipo: 'oracao', rotulo: 'Exemplo: laudes' },
            { de: '06:00', ate: '11:00', tipo: 'trabalho', rotulo: 'Exemplo: trabalho' },
            { de: '11:00', ate: '12:00', tipo: 'refeicao', rotulo: 'Exemplo: refeição' },
            { de: '12:00', ate: '14:00', tipo: 'descanso', rotulo: 'Exemplo: descanso' },
            { de: '14:00', ate: '17:00', tipo: 'trabalho', rotulo: 'Exemplo: trabalho' },
            { de: '19:00', ate: '19:30', tipo: 'oracao', rotulo: 'Exemplo: completas' },
            { de: '19:30', ate: '02:00', tipo: 'silencio', rotulo: 'Exemplo: silêncio e sono' }
          ],
          nota: 'Exemplo: as horas variam com a estação; este é um dia de exemplo.', fonte: 's2' },
        { id: 'cartuxa', nome: 'Exemplo: uma cartuxa', no: 'monaquismo',
          blocos: [
            { de: '23:30', ate: '02:30', tipo: 'oracao', rotulo: 'Exemplo: ofício da noite' },
            { de: '02:30', ate: '06:30', tipo: 'descanso', rotulo: 'Exemplo: sono' },
            { de: '07:00', ate: '08:00', tipo: 'estudo', rotulo: 'Exemplo: leitura na cela' },
            { de: '09:00', ate: '12:00', tipo: 'trabalho', rotulo: 'Exemplo: trabalho manual' },
            { de: '12:00', ate: '12:30', tipo: 'refeicao', rotulo: 'Exemplo: refeição' },
            { de: '13:00', ate: '17:00', tipo: 'silencio', rotulo: 'Exemplo: cela' }
          ], fonte: 's6' },
        { id: 'jaina', nome: 'Exemplo: uma regra sem relógio', no: 'jainismo',
          blocos: [ { ordem: 1, tipo: 'oracao', rotulo: 'Exemplo: primeiro passo', texto: 'Exemplo.' }, { ordem: 2, tipo: 'estudo', rotulo: 'Exemplo: segundo passo' }, { ordem: 3, tipo: 'refeicao', rotulo: 'Exemplo: só antes do pôr do sol' } ],
          fonte: 's5' }
      ],
      meu: true, pergunta: 'Quanto do seu dia você escolheu?', id: 'regra'
    } },
    'livro-viaja': { dominio: 'filosofia', era: 'medios', args: {
      titulo: 'Exemplo: por quantas mãos',
      obras: [
        { obra: 'Exemplo: Almagesto', autor: 'Ptolomeu', no: 'geo-alexandria',
          paradas: [
            { lingua: 'grego', escrita: 'grega', titulo_na_lingua: 'Μαθηματικὴ σύνταξις', quem: 'Exemplo: o autor', lugar: 'Alexandria', lat: 31.2, lon: 29.9, ano: 150, quando_txt: 'c. 150 (exemplo)' },
            { lingua: 'árabe', escrita: 'arabe', titulo_na_lingua: 'المجسطي', quem: 'Exemplo: um tradutor', lugar: 'Bagdá', lat: 33.34, lon: 44.4, ano: 827, quando_txt: 'exemplo' },
            { lingua: 'latim', escrita: 'latina', titulo_na_lingua: 'Almagestum', quem: 'Exemplo: outro tradutor', lugar: 'Toledo', lat: 39.86, lon: -4.02, ano: 1175, quando_txt: 'exemplo' },
            { lingua: 'latim', escrita: 'latina', quem: 'Exemplo: quem leu', lugar: 'Paris', lat: 48.85, lon: 2.35, quando_txt: 'sem ano (exemplo)' }
          ], nota: 'Exemplo: uma nota sobre a obra.', fonte: 's4' },
        { obra: 'Exemplo: Galeno', autor: 'Galeno', no: 'geo-alexandria',
          paradas: [
            { lingua: 'grego', escrita: 'grega', titulo_na_lingua: 'Περὶ αἱρέσεων', lugar: 'Pérgamo', lat: 39.12, lon: 27.18, ano: 170 },
            { lingua: 'siríaco', escrita: 'siriaca', titulo_na_lingua: 'ܥܠ ܐܣܘܬܐ', quem: 'Exemplo: tradutor', lugar: 'Jundishapur', lat: 32.28, lon: 48.52, ano: 850 },
            { lingua: 'árabe', escrita: 'arabe', quem: 'Exemplo: tradutor', lugar: 'Bagdá', lat: 33.34, lon: 44.4, ano: 860 },
            { lingua: 'hebraico', escrita: 'hebraica', titulo_na_lingua: 'ספר', quem: 'Exemplo', lugar: 'Montpellier', lat: 43.61, lon: 3.88, ano: 1250 }
          ], fonte: 's5' },
        { obra: 'Exemplo: obra curta', autor: 'Exemplo',
          paradas: [ { lingua: 'grego', escrita: 'grega', lugar: 'Atenas', ano: -340 }, { lingua: 'latim', escrita: 'latina', lugar: 'Roma', ano: 510 } ], fonte: 's6' }
      ]
    } },
    'buda-muda': { dominio: 'fe', era: 'mestres', args: {
      titulo: 'Exemplo: das pegadas à estátua',
      paradas: [
        { id: 'sanchi', lugar: 'Exemplo: Sanchi', no: 'maurya-ashoka', lat: 23.48, lon: 77.74, quando_txt: 'exemplo', forma: 'sinais', sinais: ['pegadas', 'roda', 'arvore', 'trono'], o_que_mudou: 'Exemplo: sem figura, só sinais.', fonte: 's3' },
        { id: 'gandara', lugar: 'Exemplo: Gandara', no: 'arte-gandara', lat: 34.0, lon: 71.5, quando_txt: 'exemplo', forma: 'figura', img: 'i-u14-buda-caminhando',
          olhe: [ { x: 0.5, y: 0.45, titulo: 'Exemplo: o peito', texto: 'Exemplo: o que a ficha do museu diz.' }, { x: 0.5, y: 0.88, titulo: 'Exemplo: a base', texto: 'Exemplo: figuras pequenas.' } ],
          o_que_mudou: 'Exemplo: o corpo aparece, com drapeado.', fonte: 's5' },
        { id: 'pala', lugar: 'Exemplo: Bengala', no: 'budismo', lat: 24.0, lon: 88.0, quando_txt: 'exemplo', forma: 'figura', img: 'i-u14-buda-pregando',
          olhe: [ { x: 0.42, y: 0.62, titulo: 'Exemplo: a mão', texto: 'Exemplo: toca o chão.' } ], o_que_mudou: 'Exemplo: bronze pequeno.', fonte: 's5' },
        { id: 'sem', lugar: 'Exemplo: parada sem foto', lat: 34.27, lon: 108.94, quando_txt: 'exemplo', forma: 'figura', o_que_mudou: 'Exemplo: sem foto, só o cartão.', fonte: 's9' }
      ],
      nomes: [ { figura: 'Exemplo: o bodisatva da compaixão', formas: [ { lingua: 'sânscrito', nome: 'Avalokiteśvara', fonte: 's9' }, { lingua: 'chinês', nome: 'Guanyin', fonte: 's9' }, { lingua: 'japonês', nome: 'Kannon', fonte: 's9' } ] } ]
    } },
    'tres-respostas': { dominio: 'filosofia', era: 'mestres', args: {
      titulo: 'Exemplo: a mesma pergunta, quatro escolas',
      casos: [
        { id: 'ovelha', pergunta: 'Exemplo: se o seu pai roubasse uma ovelha, você o denunciaria?',
          respostas: [
            { escola: 'Confúcio', no: 'confucio', diz: 'Exemplo: paráfrase do que a escola diz.', onde: 'Analectos 13.18 (exemplo)', fonte: 's2' },
            { escola: 'Legalistas', no: 'mozi-legalistas', diz: 'Exemplo: outra paráfrase.', onde: 'Han Feizi 49 (exemplo)', fonte: 's5' },
            { escola: 'Mêncio', no: 'mencio-xunzi', diz: 'Exemplo: mais uma.', onde: '7A35 (exemplo)', fonte: 's6' },
            { escola: 'Laozi', no: 'laozi-zhuangzi', cala: true, perto: 'Exemplo: o mais perto disso é o cap. 18.', onde: 'Daodejing 18 (exemplo)', fonte: 's7' }
          ] },
        { id: 'luto', pergunta: 'Exemplo: quanto tempo dura o luto?',
          respostas: [
            { escola: 'Confúcio', diz: 'Exemplo.', onde: '17.21 (exemplo)', fonte: 's2' },
            { escola: 'Mozi', diz: 'Exemplo.', onde: 'cap. 25 (exemplo)', fonte: 's3' },
            { escola: 'Zhuangzi', diz: 'Exemplo.', onde: 'cap. 18 (exemplo)', fonte: 's4' }
          ] }
      ],
      id: 'mesa'
    } },
    'o-que-depende': { dominio: 'filosofia', era: 'mestres', args: {
      titulo: 'Exemplo: o que depende de você',
      exemplos: ['Exemplo: o trânsito', 'Exemplo: a minha resposta', 'Exemplo: a chuva', 'Exemplo: o que eu penso disso'],
      manual: { onde: 'Enchiridion 1 (exemplo)', meu: ['Exemplo: o juízo', 'Exemplo: o impulso', 'Exemplo: o desejo'], nao_meu: ['Exemplo: o corpo', 'Exemplo: os bens', 'Exemplo: a fama', 'Exemplo: o cargo'], fonte: 's3' },
      vozes: [
        { nome: 'Epicteto', no: 'epicteto', condicao: 'Exemplo: nasceu escravizado', quando_txt: 'exemplo',
          sobre: [ { item: 'Exemplo: o corpo', diz: 'Exemplo: paráfrase.', onde: 'Discursos 1.1 (exemplo)', fonte: 's3' } ], fonte: 's3' },
        { nome: 'Sêneca', no: 'seneca', condicao: 'Exemplo: ministro rico', quando_txt: 'exemplo',
          sobre: [ { item: 'Exemplo: os bens', diz: 'Exemplo: paráfrase.', onde: 'Carta 18 (exemplo)', fonte: 's7' }, { item: 'Exemplo: o corpo', diz: 'Exemplo: outra.', onde: 'Carta 65 (exemplo)', fonte: 's7' } ], fonte: 's7' },
        { nome: 'Marco Aurélio', no: 'marco-aurelio', condicao: 'Exemplo: imperador', quando_txt: 'exemplo',
          sobre: [ { item: 'Exemplo: a fama', diz: 'Exemplo: paráfrase.', onde: 'Meditações 4.3 (exemplo)', fonte: 's8' } ], fonte: 's8' }
      ],
      pergunta: 'Exemplo: e você, o que faria com isso?', id: 'cestos'
    } }
  };

  EX['troca-1492'] = { dominio: 'historia', era: 'travessias', args: {
    margens: { oeste: 'Américas', leste: 'África, Europa e Ásia' },
    itens: [
      { nome: 'batata', tipo: 'planta', de: 'oeste', nota: 'Exemplo: a nota desta planta, em uma ou duas frases, com a fonte.', fonte: 's9' },
      { nome: 'cavalo', tipo: 'animal', de: 'leste', nota: 'Exemplo: nota do bicho.', fonte: 's9' },
      { nome: 'milho', tipo: 'planta', de: 'oeste', nota: 'Exemplo: nota.', fonte: 's9' },
      { nome: 'trigo', tipo: 'planta', de: 'leste', nota: 'Exemplo: nota.', fonte: 's9' },
      { nome: 'varíola', tipo: 'doenca', de: 'leste', nota: 'Exemplo: nota sóbria sobre a doença.', fonte: 's8' },
      { nome: 'tabaco', tipo: 'planta', de: 'oeste', comida: false, nota: 'Exemplo: nota.', fonte: 's9' },
      { nome: 'sífilis', tipo: 'doenca', de: 'disputa', nota: 'Exemplo: a origem é discutida; a nota diz quem defende o quê.', fonte: 's10' },
      { nome: 'batata-doce', tipo: 'planta', de: 'oeste', surpresa: true, nota: 'Exemplo: a nota do cartão de surpresa, com a fonte.', fonte: 's11' },
      { nome: 'roda de oleiro', tipo: 'tecnica', de: 'leste', nota: 'Exemplo: nota.', fonte: 's9' },
      { nome: 'canoa', tipo: 'palavra', de: 'oeste', nota: 'Exemplo: nota sobre a palavra.', fonte: 's12' },
      { nome: 'cacau', tipo: 'planta', de: 'oeste', nota: 'Exemplo: nota.', fonte: 's9' },
      { nome: 'coco', tipo: 'planta', de: 'disputa', nota: 'Exemplo: já estava dos dois lados.', fonte: 's9' }
    ],
    id: 'troca'
  } };

  EX.lampioes = { dominio: 'filosofia', era: 'luzes', args: {
    luzes: [
      { id: 'kant', nome: 'Kant', no: 'kant', quando_txt: '1784', ideia: 'Exemplo: a ideia do lampião, em palavras nossas, com a passagem da obra ao lado.', onde: 'Exemplo: obra, parágrafo 1', fonte: 's1', sombra: { texto: 'Exemplo: um fato com fonte sobre o que esta ideia deixou de fora, sem juízo.', fonte: 's13' } },
      { id: 'enciclopedia', nome: 'A Enciclopédia', no: 'enciclopedia', quando_txt: '1751', ideia: 'Exemplo: outra ideia.', onde: 'Exemplo: verbete', fonte: 's2' },
      { id: 'locke', nome: 'Locke', no: 'empiristas', quando_txt: '1689', ideia: 'Exemplo: liberdade natural e propriedade pelo trabalho.', onde: 'Exemplo: Segundo Tratado, § 4', fonte: 's5', sombra: { texto: 'Exemplo: uma ação do autor, com data e fonte.', fonte: 's5' } },
      { id: 'declaracao', nome: 'A Declaração de 1789', no: 'revolucoes', quando_txt: '1789', ideia: 'Exemplo: os homens nascem livres e iguais em direitos.', onde: 'Exemplo: artigo 1', fonte: 's8', sombra: { texto: 'Exemplo: o que o texto não incluiu, dito como fato.', fonte: 's8' } },
      { id: 'gouges', nome: 'Olympe de Gouges', no: 'direitos-da-mulher', quando_txt: '1791', ideia: 'Exemplo: a cobrança da palavra todos.', onde: 'Exemplo: Declaração de 1791, art. 1', fonte: 's9', responde_a: 'declaracao' },
      { id: 'toussaint', nome: 'Toussaint Louverture', no: 'revolucao-haitiana', quando_txt: '1791 a 1803', ideia: 'Exemplo: a liberdade levada ao pé da letra.', onde: 'Exemplo: carta', fonte: 's11', responde_a: 'locke' },
      { id: 'salvador', nome: 'Os de Salvador', quando_txt: '1798', ideia: 'Exemplo: papéis nas esquinas pedem igualdade.', onde: 'Exemplo: autos', fonte: 's12', responde_a: 'kant' }
    ],
    id: 'sombra'
  } };

  EX['seita-a-imperio'] = { dominio: 'fe', era: 'medios', args: {
    de: 30, ate: 400, ano: 50,
    lugares: [
      { nome: 'Antioquia', lat: 36.2, lon: 36.16, desde: 45, quando_txt: 'c. 45 (ex.)', nota: 'Exemplo: a nota do lugar, com a fonte.', fonte: 's2' },
      { nome: 'Corinto', lat: 37.9, lon: 22.9, desde: 51, quando_txt: 'c. 51 (ex.)', nota: 'Exemplo.', fonte: 's2' },
      { nome: 'Tessalônica', lat: 40.64, lon: 22.94, desde: 50, nota: 'Exemplo.', fonte: 's2' },
      { nome: 'Filipos', lat: 41.01, lon: 24.28, desde: 50, nota: 'Exemplo.', fonte: 's2' },
      { nome: 'Éfeso', lat: 37.94, lon: 27.34, desde: 53, nota: 'Exemplo.', fonte: 's2' },
      { nome: 'Roma', lat: 41.9, lon: 12.5, desde: 57, nota: 'Exemplo.', fonte: 's2' },
      { nome: 'Bitínia', lat: 40.7, lon: 31.0, desde: 112, nota: 'Exemplo.', fonte: 's5' },
      { nome: 'Lyon', lat: 45.76, lon: 4.84, desde: 177, nota: 'Exemplo.', fonte: 's6' },
      { nome: 'Cartago', lat: 36.85, lon: 10.32, desde: 180, nota: 'Exemplo.', fonte: 's7' },
      { nome: 'Alexandria', lat: 31.2, lon: 29.9, desde: 180, nota: 'Exemplo.', fonte: 's7' },
      { nome: 'Edessa', lat: 37.16, lon: 38.79, desde: 200, nota: 'Exemplo.', fonte: 's7' },
      { nome: 'Dura-Europos', lat: 34.75, lon: 40.73, desde: 240, nota: 'Exemplo.', fonte: 's7' },
      { nome: 'Armênia', lat: 40.0, lon: 44.5, desde: 314, nota: 'Exemplo.', fonte: 's9' },
      { nome: 'Axum', lat: 14.13, lon: 38.72, desde: 340, nota: 'Exemplo.', fonte: 's9' }
    ],
    marcos: [
      { ano: 50, quando_txt: 'déc. 50', titulo: 'Exemplo: as cartas', texto: 'Exemplo: o texto do marco, com a fonte.', fonte: 's1' },
      { ano: 70, quando_txt: '70', titulo: 'Exemplo: o Templo', texto: 'Exemplo.', fonte: 's3' },
      { ano: 112, quando_txt: 'c. 112', titulo: 'Exemplo: uma carta de governador', texto: 'Exemplo.', fonte: 's5' },
      { ano: 250, quando_txt: '250', titulo: 'Exemplo: perseguição geral', texto: 'Exemplo.', fonte: 's6' },
      { ano: 303, quando_txt: '303', titulo: 'Exemplo: a grande perseguição', texto: 'Exemplo.', fonte: 's6' },
      { ano: 313, quando_txt: '313', titulo: 'Exemplo: a carta de 313', texto: 'Exemplo.', fonte: 's8' },
      { ano: 325, quando_txt: '325', titulo: 'Exemplo: o concílio', texto: 'Exemplo.', fonte: 's10' },
      { ano: 380, quando_txt: '380', titulo: 'Exemplo: a fé do império', texto: 'Exemplo.', fonte: 's12' }
    ],
    fases: [
      { de: 30, ate: 311, nome: 'À margem', texto: 'Exemplo: o texto da fase.' },
      { de: 311, ate: 380, nome: 'Tolerada', texto: 'Exemplo.' },
      { de: 380, ate: 400, nome: 'Oficial', texto: 'Exemplo.' }
    ],
    estimativas: [ { ano: 300, valor: 'Exemplo: um número como a fonte dá', de_quem: 'Exemplo: um autor', fonte: 's12' } ]
  } };

  EX.prensa = { dominio: 'historia', era: 'travessias', args: {
    frase: 'Ad fontes',
    cidades: [
      { nome: 'Mainz', lat: 50.0, lon: 8.27, ano: 1450, fonte: 's4' }, { nome: 'Bamberg', lat: 49.89, lon: 10.89, ano: 1459, fonte: 's4' },
      { nome: 'Estrasburgo', lat: 48.58, lon: 7.75, ano: 1460, fonte: 's4' }, { nome: 'Colônia', lat: 50.94, lon: 6.96, ano: 1465, fonte: 's4' },
      { nome: 'Subiaco', lat: 41.92, lon: 13.09, ano: 1465, fonte: 's4' }, { nome: 'Roma', lat: 41.9, lon: 12.5, ano: 1467, fonte: 's4' },
      { nome: 'Veneza', lat: 45.44, lon: 12.33, ano: 1469, fonte: 's4' }, { nome: 'Paris', lat: 48.85, lon: 2.35, ano: 1470, fonte: 's4' },
      { nome: 'Nuremberg', lat: 49.45, lon: 11.08, ano: 1470, fonte: 's4' }, { nome: 'Florença', lat: 43.77, lon: 11.25, ano: 1471, fonte: 's4' },
      { nome: 'Milão', lat: 45.46, lon: 9.19, ano: 1471, fonte: 's4' }, { nome: 'Lyon', lat: 45.76, lon: 4.84, ano: 1473, fonte: 's4' },
      { nome: 'Valência', lat: 39.47, lon: -0.38, ano: 1473, fonte: 's4' }, { nome: 'Cracóvia', lat: 50.06, lon: 19.94, ano: 1473, fonte: 's4' },
      { nome: 'Bruges', lat: 51.21, lon: 3.22, ano: 1474, fonte: 's4' }, { nome: 'Westminster', lat: 51.5, lon: -0.13, ano: 1476, fonte: 's4' },
      { nome: 'Lisboa', lat: 38.72, lon: -9.14, ano: 1489, fonte: 's4' }, { nome: 'Wittenberg', lat: 51.87, lon: 12.65, ano: 1502, fonte: 's4' }
    ],
    marcos: [ { ano: 1455, quando_txt: 'c. 1455', titulo: 'Exemplo: a Bíblia de Mainz', texto: 'Exemplo: texto do marco.', fonte: 's4' }, { ano: 1517, quando_txt: '1517', titulo: 'Exemplo: as teses', texto: 'Exemplo.', fonte: 's7' } ],
    numeros: [ { rotulo: 'Exemplo: cidades com prensa até 1500', valor: 'Exemplo: mais de 200', fonte: 's4' }, { rotulo: 'Exemplo: sem fonte, não entra', valor: '999' } ],
    de: 1450, ate: 1520, id: 'prensa'
  } };

  EX['pedra-e-barro'] = { dominio: 'historia', era: 'medios', args: {
    de: 1100, ate: 1400,
    esquerda: { titulo: 'Pedra e luz', etapas: [
      { ano: 1110, quando_txt: 'c. 1110', forma: 'arco-redondo', titulo: 'Exemplo: o arco redondo', texto: 'Exemplo: a parede grossa segura o peso.', no: 'romanico-gotico', fonte: 's1' },
      { ano: 1144, quando_txt: '1144', forma: 'ogiva', titulo: 'Exemplo: a ogiva', texto: 'Exemplo: o arco quebrado.', no: 'romanico-gotico', fonte: 's1' },
      { ano: 1194, quando_txt: '1194', forma: 'arcobotante', titulo: 'Exemplo: o arcobotante', texto: 'Exemplo: o peso sai pelo arco de fora.', no: 'chartres', fonte: 's3' },
      { ano: 1220, quando_txt: 'c. 1220', forma: 'vitral', titulo: 'Exemplo: o vitral', texto: 'Exemplo: a parede vira vidro.', fonte: 's3' }
    ] },
    direita: { titulo: 'Barro, ouro e palavra', etapas: [
      { ano: 1235, quando_txt: 'c. 1235', forma: 'griot', titulo: 'Exemplo: a palavra do griô', texto: 'Exemplo: a história passa de boca em boca.', no: 'epopeia-sundiata', fonte: 's6' },
      { ano: 1300, quando_txt: 'c. 1300', forma: 'mesquita-barro', titulo: 'Exemplo: a mesquita de barro', texto: 'Exemplo.', fonte: 's12' },
      { ano: 1324, quando_txt: '1324', forma: 'caravana', titulo: 'Exemplo: a caravana', texto: 'Exemplo: o ouro atravessa o deserto.', no: 'mansa-musa', fonte: 's8' },
      { ano: 1340, quando_txt: 'c. 1340', forma: 'ouro', titulo: 'Exemplo: o ouro', texto: 'Exemplo.', fonte: 's8' },
      { ano: 1352, quando_txt: '1352', forma: 'manuscrito', titulo: 'Exemplo: o manuscrito', texto: 'Exemplo.', fonte: 's11' }
    ] }
  } };

  EX['claro-escuro'] = { dominio: 'arte', era: 'travessias', args: {
    modos: [
      { id: 'igual', titulo: 'Luz por igual', texto: 'Exemplo: o texto do modo por igual, em duas ou três frases, vindo da pesquisa com fonte. Tudo aparece, nada se esconde.' },
      { id: 'teatro', titulo: 'Luz de teatro', texto: 'Exemplo: o texto do modo de teatro. Um foco só acende o que importa e o resto cai no escuro.' }
    ],
    viagem: [
      { lugar: 'Roma', no: 'barroco', lat: 41.9, lon: 12.5, quando_txt: 'exemplo', forma: 'pedra-reta', tracos: ['frontao', 'colunas', 'volutas'], o_que_mudou: 'Exemplo: o que a fonte diz desta fachada, em uma ou duas frases.', fonte: 's2' },
      { lugar: 'Lisboa', quando_txt: 'exemplo', forma: 'pedra-reta', tracos: ['frontao', 'colunas', 'madeira-dourada'], o_que_mudou: 'Exemplo: o que mudou aqui, com a fonte.', fonte: 's3' },
      { lugar: 'Salvador', quando_txt: 'exemplo', forma: 'pedra-reta', tracos: ['frontao', 'portada-esculpida', 'madeira-dourada'], o_que_mudou: 'Exemplo: uma frase mais longa para ver como o cartão quebra a linha quando o texto passa de duas linhas no celular estreito.', fonte: 's4' },
      { lugar: 'Vila Rica', no: 'barroco-mineiro', quando_txt: 'exemplo', forma: 'pedra-curva', tracos: ['torres-redondas', 'parede-curva', 'pedra-sabao', 'portada-esculpida'], o_que_mudou: 'Exemplo: torres, frente que ondula e pedra-sabão.', fonte: 's9' }
    ],
    fonte: 's1'
  } };

  EX.devorar = { dominio: 'arte', era: 'moderna', args: {
    de_fora: [
      { id: 'verso-livre', nome: 'Exemplo: o verso livre', de_onde: 'exemplo: Paris', quando_txt: 'exemplo' },
      { id: 'cubismo', nome: 'Exemplo: o cubismo', de_onde: 'exemplo: Paris', quando_txt: 'exemplo' },
      { id: 'cinema', nome: 'Exemplo: a montagem de cinema', de_onde: 'exemplo: Moscou' },
      { id: 'guitarra', nome: 'Exemplo: a guitarra elétrica', de_onde: 'exemplo: Estados Unidos' }
    ],
    de_dentro: [
      { id: 'mito', nome: 'Exemplo: um mito do Roraima', de_onde: 'exemplo: povos do Roraima' },
      { id: 'barroco', nome: 'Exemplo: o barroco de Minas', de_onde: 'exemplo: Minas' },
      { id: 'samba', nome: 'Exemplo: o samba', de_onde: 'exemplo: Rio' }
    ],
    pratos: [
      { fora: 'verso-livre', dentro: 'mito', virou: { obra: 'Exemplo: um romance', autor: 'Exemplo: um autor', ano: 1928, texto: 'Exemplo: uma frase nossa sobre o que saiu daí.' }, fonte: 's9' },
      { fora: 'cubismo', dentro: 'barroco', virou: { obra: 'Exemplo: uma viagem de pintores', autor: 'Exemplo: um grupo', ano: 1924, texto: 'Exemplo: outra frase.' }, fonte: 's7' },
      { fora: 'guitarra', dentro: 'samba', virou: { obra: 'Exemplo: um disco', autor: 'Exemplo: músicos', ano: 1968, texto: 'Exemplo: mais uma frase, um pouco mais longa, para ver a quebra de linha.' }, fonte: 's13' }
    ],
    id: 'panela'
  } };

  EX['tres-roupas'] = { dominio: 'fe', era: 'moderna', args: {
    livro: 'Exemplo: o livro',
    paradas: [
      { lugar: 'Hydesville', quando_txt: 'exemplo', roupa: 'casa', livro: false, chamavam_de: 'Exemplo: como se chamava ali.', fazia_se: 'Exemplo: o que se fazia ali.', fonte: 's1' },
      { lugar: 'Paris', no: 'kardec', quando_txt: 'exemplo', roupa: 'salao', chamavam_de: 'Exemplo: outro nome.', fazia_se: 'Exemplo: outra prática.', fonte: 's2' },
      { lugar: 'Paris', quando_txt: 'exemplo', roupa: 'gabinete', chamavam_de: 'Exemplo.', fazia_se: 'Exemplo.', fonte: 's4' },
      { lugar: 'Salvador', quando_txt: 'exemplo', roupa: 'centro', chamavam_de: 'Exemplo.', fazia_se: 'Exemplo: uma frase mais longa sobre o que se fazia, para ver como o cartão quebra a linha.', fonte: 's8' },
      { lugar: 'Rio de Janeiro', quando_txt: 'exemplo', roupa: 'hospital', chamavam_de: 'Exemplo.', fazia_se: 'Exemplo.', fonte: 's9' },
      { lugar: 'Minas', quando_txt: 'exemplo', roupa: 'livraria', chamavam_de: 'Exemplo.', fazia_se: 'Exemplo.', fonte: 's11' }
    ],
    comparar: { la: 'França', aqui: 'Brasil', linhas: [
      { pergunta: 'Exemplo: o que é?', la: 'Exemplo: a resposta de lá.', aqui: 'Exemplo: a resposta daqui.', fonte: 's9' },
      { pergunta: 'Exemplo: quem frequenta?', la: 'Exemplo.', aqui: 'Exemplo.', fonte: 's10' },
      { pergunta: 'Exemplo: onde se reúnem?', la: 'Exemplo.', aqui: 'Exemplo.', fonte: 's10' },
      { pergunta: 'Exemplo: o que se faz?', la: 'Exemplo.', aqui: 'Exemplo.', fonte: 's9' }
    ] },
    numeros: [ { rotulo: 'Exemplo: um número de censo, com o ano', valor: 'exemplo', fonte: 's13' }, { rotulo: 'Exemplo: outro número', valor: 'exemplo', fonte: 's13' } ]
  } };

  EX['fazer-nacao'] = { dominio: 'letras', era: 'luzes', args: {
    de: 1750, ate: 1930,
    nacoes: [
      { id: 'brasil', nome: 'Brasil', no: 'brasil-imperio-abolicao', itens: [
        { tipo: 'lingua', titulo: 'Exemplo: a língua', ano: 1872, quando_txt: 'exemplo', quem: 'Exemplo: quem', texto: 'Exemplo: o texto da gaveta, com a fonte.', fonte: 's3' },
        { tipo: 'livro', titulo: 'Exemplo: um romance', ano: 1865, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's10' },
        { tipo: 'heroi', titulo: 'Exemplo: um herói', ano: 1890, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's12' },
        { tipo: 'hino', titulo: 'Exemplo: o hino', ano: 1831, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's11' },
        { tipo: 'bandeira', titulo: 'Exemplo: a bandeira', ano: 1889, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's11' },
        { tipo: 'paisagem', titulo: 'Exemplo: uma paisagem', ano: 1846, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's9' },
        { tipo: 'data', titulo: 'Exemplo: uma data', ano: 1822, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's8' }
      ] },
      { id: 'alemanha', nome: 'Alemanha', itens: [
        { tipo: 'lingua', titulo: 'Exemplo', ano: 1822, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's4' },
        { tipo: 'livro', titulo: 'Exemplo: contos', ano: 1812, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's2' }
      ] },
      { id: 'escocia', nome: 'Escócia', itens: [
        { tipo: 'livro', titulo: 'Exemplo: um poeta inventado', ano: 1760, quando_txt: 'exemplo', quem: 'Exemplo', texto: 'Exemplo.', fonte: 's5' },
        { tipo: 'paisagem', titulo: 'Exemplo: sem ano', quando_txt: 'exemplo sem ano', quem: 'Exemplo', texto: 'Exemplo: item sem ano fica fora da régua.', fonte: 's12' }
      ] }
    ],
    id: 'nacao'
  } };

  EX.exilios = { dominio: 'filosofia', era: 'moderna', args: {
    de: 1933, ate: 1945, ano: 1940,
    pessoas: [
      { nome: 'Exemplo A', no: 'arendt', paradas: [
        { lugar: 'Berlim', lat: 52.52, lon: 13.4, ano: 1933, quando_txt: 'exemplo', texto: 'Exemplo: o que a fonte diz desta parada.' },
        { lugar: 'Paris', lat: 48.85, lon: 2.35, ano: 1933, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Gurs', lat: 43.28, lon: -0.73, ano: 1940, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Lisboa', lat: 38.72, lon: -9.14, ano: 1941, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Nova York', lat: 40.71, lon: -74.0, ano: 1941, quando_txt: 'exemplo', texto: 'Exemplo.' }
      ], escreveu: [ { obra: 'Exemplo: um livro', ano: 1951 }, { obra: 'Exemplo: um ensaio', ano: 1943 } ], chegou: true, brasil: false, fonte: 's2' },
      { nome: 'Exemplo B', paradas: [
        { lugar: 'Berlim', lat: 52.52, lon: 13.4, ano: 1933, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Paris', lat: 48.85, lon: 2.35, ano: 1933, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Portbou', lat: 42.43, lon: 3.16, ano: 1940, quando_txt: 'exemplo', texto: 'Exemplo: a linha para aqui.' }
      ], escreveu: [ { obra: 'Exemplo: teses', ano: 1940 } ], chegou: false, brasil: false, fonte: 's8' },
      { nome: 'Exemplo C', paradas: [
        { lugar: 'Marburgo', lat: 50.8, lon: 8.77, ano: 1935, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Istambul', lat: 41.01, lon: 28.98, ano: 1936, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Nova York', lat: 40.71, lon: -74.0, ano: 1947, quando_txt: 'exemplo', texto: 'Exemplo.' }
      ], escreveu: [ { obra: 'Exemplo: um livro', ano: 1946 } ], chegou: true, brasil: false, fonte: 's10' },
      { nome: 'Exemplo D', paradas: [
        { lugar: 'Viena', lat: 48.21, lon: 16.37, ano: 1934, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Londres', lat: 51.51, lon: -0.13, ano: 1934, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Nova York', lat: 40.71, lon: -74.0, ano: 1940, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Petrópolis', lat: -22.51, lon: -43.18, ano: 1941, quando_txt: 'exemplo', texto: 'Exemplo.' }
      ], escreveu: [ { obra: 'Exemplo: um livro sobre o país', ano: 1941 } ], chegou: true, brasil: true, fonte: 's9' },
      { nome: 'Exemplo E', paradas: [
        { lugar: 'Viena', lat: 48.21, lon: 16.37, ano: 1938, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Antuérpia', lat: 51.22, lon: 4.4, ano: 1938, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Rio de Janeiro', lat: -22.91, lon: -43.17, ano: 1939, quando_txt: 'exemplo', texto: 'Exemplo.' }
      ], escreveu: [], chegou: true, brasil: true, fonte: 's11' },
      { nome: 'Exemplo F', paradas: [
        { lugar: 'Paris', lat: 48.85, lon: 2.35, ano: 1935, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'São Paulo', lat: -23.55, lon: -46.63, ano: 1935, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Marselha', lat: 43.3, lon: 5.37, ano: 1941, quando_txt: 'exemplo', texto: 'Exemplo.' },
        { lugar: 'Nova York', lat: 40.71, lon: -74.0, ano: 1941, quando_txt: 'exemplo', texto: 'Exemplo.' }
      ], escreveu: [ { obra: 'Exemplo: um livro de viagem', ano: 1955 } ], chegou: true, brasil: true, fonte: 's12' }
    ],
    nota_brasil: { texto: 'Exemplo: a linha de texto sobre a circular que fechou a porta, com a fonte.', fonte: 's13' }
  } };

  EX.roda = { dominio: 'filosofia', era: 'agora', args: {
    perguntas: [ { id: 'junto', texto: 'Como viver junto?' }, { id: 'eu', texto: 'Quem sou eu?' }, { id: 'mundo', texto: 'De onde veio o mundo?' } ],
    vozes: [
      { id: 'a', nome: 'Exemplo: voz A', no: 'filosofia-no-brasil', de_onde: 'Exemplo: de onde a pessoa diz que fala, na obra.',
        raizes: [ { rotulo: 'quilombo', no: 'palmares' }, { rotulo: 'terreiro', no: 'candomble' } ],
        falas: [ { pergunta: 'junto', texto: 'Exemplo: a paráfrase nossa da fala, começando pela obra.', obra: 'Exemplo: um livro', onde: 'cap. 1', fonte: 's12' },
                 { pergunta: 'mundo', texto: 'Exemplo: outra paráfrase.', obra: 'Exemplo: um livro', onde: 'p. 10', fonte: 's12' } ] },
      { id: 'b', nome: 'Exemplo: voz B', de_onde: 'Exemplo: outro lugar de fala.', raizes: [ { rotulo: 'universidade' } ],
        falas: [ { pergunta: 'eu', texto: 'Exemplo.', obra: 'Exemplo: um artigo', onde: 'p. 3', fonte: 's7' } ] },
      { id: 'c', nome: 'Exemplo: voz C com um nome bem comprido', de_onde: 'Exemplo.', raizes: [],
        falas: [ { pergunta: 'junto', texto: 'Exemplo.', obra: 'Exemplo: conferência', onde: 'p. 20', fonte: 's9' } ] },
      { id: 'd', nome: 'Exemplo: voz D', de_onde: 'Exemplo.', raizes: [ { rotulo: 'xamanismo', no: 'xamanismo-amazonico' } ],
        falas: [ { pergunta: 'mundo', texto: 'Exemplo.', obra: 'Exemplo: um livro', onde: 'cap. 2', fonte: 's9' }, { pergunta: 'junto', texto: 'Exemplo.', obra: 'Exemplo', onde: 'p. 1', fonte: 's9' } ] },
      { id: 'e', nome: 'Exemplo: voz E', de_onde: 'Exemplo.', raizes: [ { rotulo: 'Espinosa', no: 'espinosa' } ],
        falas: [ { pergunta: 'eu', texto: 'Exemplo.', obra: 'Exemplo', onde: 'p. 5', fonte: 's5' } ] },
      { id: 'f', nome: 'Exemplo: voz F', de_onde: 'Exemplo.', raizes: [],
        falas: [ { pergunta: 'junto', texto: 'Exemplo.', obra: 'Exemplo', onde: 'p. 8', fonte: 's6' } ] }
    ],
    id: 'roda'
  } };

  var fontes = [];
  for (var i = 1; i <= 14; i++) fontes.push({ id: 's' + i, titulo: 'Fonte de exemplo ' + i + ' (não é uma fonte real)', tipo: 'secundaria' });
  window.APRENDIZ_BANCO2 = {
    ex: EX,
    ordem: ['porta-fechada', 'regra-do-dia', 'livro-viaja', 'buda-muda', 'tres-respostas', 'o-que-depende', 'seita-a-imperio', 'pedra-e-barro',
      'prensa', 'troca-1492', 'claro-escuro', 'lampioes', 'fazer-nacao', 'devorar', 'tres-roupas', 'exilios', 'roda'],
    fontes: fontes,
    imagens: ['i-u14-buda-caminhando', 'i-u14-buda-pregando']
  };
})();
