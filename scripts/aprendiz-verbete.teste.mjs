// Teste do conferidor do rascunho v4 (scripts/aprendiz-verbete.mjs): copia os exemplos de rascunho/aprendiz-v4/
// (Hécate, completo; Deméter, curto) para uma pasta temporária, confere que passam com --estrito e estraga uma coisa
// de cada vez para ver o erro certo aparecer. Não usa rede e não grava nada no repositório.
// Rodar: node scripts/aprendiz-verbete.teste.mjs
import { mkdtemp, cp, readFile, writeFile, rm, unlink, readdir, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leTudo, confere, dimWebp, MOLDES, grupoDoLote } from './aprendiz-verbete.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGEM = path.join(RAIZ, 'rascunho/aprendiz-v4');
const EX = 'g01-exemplo';
let falhas = 0, total = 0;
const ok = (c, m) => { total++; if (!c) falhas++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); return c; };

const base = await mkdtemp(path.join(tmpdir(), 'aprendiz-v4-'));
let n = 0;
/** prepara uma cópia limpa dos exemplos, aplica a mudança e confere */
async function caso(muda, opc = { estrito: true }) {
  const pasta = path.join(base, 'c' + (++n));
  // só os arquivos do lote de exemplo: os outros lotes estão sendo escritos ao mesmo tempo e não entram aqui
  for (const sub of ['nos', 'conexoes', 'midias']) await cp(path.join(ORIGEM, sub, EX + '.json'), path.join(pasta, sub, EX + '.json'));
  for (const n of await readdir(path.join(ORIGEM, 'verbetes'))) {
    const d = JSON.parse(await readFile(path.join(ORIGEM, 'verbetes', n), 'utf8').catch(() => '{}') || '{}');
    if (d.lote === EX) await cp(path.join(ORIGEM, 'verbetes', n), path.join(pasta, 'verbetes', n));
  }
  await mkdir(path.join(pasta, 'verbetes'), { recursive: true });
  const mEx = JSON.parse(await readFile(path.join(ORIGEM, 'midias', EX + '.json'), 'utf8'));
  for (const i of mEx.imagens || []) for (const w of [640, 1280]) await cp(path.join(ORIGEM, 'img', i.arquivo + '-' + w + '.webp'), path.join(pasta, 'img', i.arquivo + '-' + w + '.webp'));
  await cp(path.join(ORIGEM, 'lista.json'), path.join(pasta, 'lista.json'));
  const J = {
    ler: async p => JSON.parse(await readFile(path.join(pasta, p), 'utf8')),
    gravar: async (p, o) => writeFile(path.join(pasta, p), JSON.stringify(o, null, 1)),
    mexe: async (p, fn) => { const o = await J.ler(p); fn(o); await J.gravar(p, o); },
    apaga: async p => unlink(path.join(pasta, p)),
    pasta
  };
  if (muda) await muda(J);
  const T = await leTudo({ pasta });
  const { porArquivo } = confere(T, opc);
  const erros = [], avisos = [];
  for (const [arq, r] of porArquivo) { r.erros.forEach(e => erros.push(arq + ': ' + e)); r.avisos.forEach(a => avisos.push(arq + ': ' + a)); }
  return { erros, avisos, tem: re => erros.some(e => re.test(e)), temAviso: re => avisos.some(e => re.test(e)) };
}
const sec = (v, id) => v.secoes.find(s => s.id === id);
const afi = (v, id) => v.afirmacoes.find(a => a.id === id);

try {
  // ---- os exemplos passam ----
  const limpo = await caso(null);
  ok(limpo.erros.length === 0, 'os exemplos (Hécate completo, Deméter curto) passam com --estrito' + (limpo.erros.length ? '\n        ' + limpo.erros.slice(0, 8).join('\n        ') : ''));
  ok(grupoDoLote('g08c') === 'G8' && grupoDoLote('g01-exemplo') === 'G1' && grupoDoLote('x1') === null, 'o grupo sai do nome do lote');
  ok(Object.keys(MOLDES).length === 7 && MOLDES.historia.secoes.some(s => s[0] === 'cinco-cenas'), 'os 7 moldes, com as seções');
  const w = dimWebp(await readFile(path.join(ORIGEM, 'img/i-v4-hecate-hekataion-1280.webp')));
  ok(w && w.w === 1280 && w.h === 1692, 'lê largura e altura do webp (' + (w && w.w + '×' + w.h) + ')');

  // ---- texto e palavras ----
  let r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'quem-e').blocos[0].texto[0] += ' Ela é antiga — muito antiga.'; }));
  ok(r.tem(/travessão/), 'travessão no texto é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'quem-e').blocos[0].texto[0] += ' Era cultuada por uma tribo da Cária.'; }));
  ok(r.tem(/palavra proibida.*tribo/), '"tribo" na voz do Aprendiz é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'quem-e').blocos[0].texto[0] += ' Um viajante falou da “tribo” dos cários.'; }));
  ok(!r.tem(/palavra proibida/), '"tribo" entre aspas é citação e passa');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'hoje').blocos[0].texto[0] += ' Os pagãos de hoje a cultuam.'; }));
  ok(r.tem(/palavra proibida.*pagão/), '"pagãos" é erro (e "neopagã" do exemplo passa)');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'hoje').blocos[0].texto[0] += ' Uma seita a cultua; o descobrimento do culto foi recente; o rito é primitivo.'; }));
  ok(r.tem(/seita/) && r.tem(/descobrimento/) && r.tem(/primitivo/), '"seita", "descobrimento" e "primitivo" são erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'culto').blocos[1].texto = 'a seita da noite, primitiva e pagã'; }));
  ok(!r.tem(/palavra proibida/), 'dentro de um bloco citacao, as palavras passam (é a voz de outro)');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'quem-e').blocos[0].texto[0] += ' Isto vai de memória.'; }));
  ok(r.tem(/de memória/), '"de memória" fora da ressalva é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'quem-e').blocos[0].texto[0] += ' 2 < 3.'; }));
  ok(r.tem(/"<"/), '"<" no texto é erro');

  // ---- afirmações ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { afi(v, 'f4').certeza = 'media'; }));
  ok(r.tem(/afirmação f4: certeza media pede ressalva/), 'media sem ressalva é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { afi(v, 'f9').lados.pop(); }));
  ok(r.tem(/disputa pede 2 lados/), 'disputa com um lado só é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { afi(v, 'f1').de_quem = ''; }));
  ok(r.tem(/tradicao pede de_quem/), 'tradicao sem de_quem é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { afi(v, 'f4').fonte = 's99'; }));
  ok(r.tem(/fonte que não está em "fontes"/), 'afirmação com fonte que não existe é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.fontes[0].url = 'http://www.perseus.tufts.edu/'; }));
  ok(r.tem(/só https/), 'fonte sem https é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { afi(v, 'f4').certeza = 'baixa'; afi(v, 'f4').ressalva = 'Não achei a fonte desta frase.'; }));
  ok(r.tem(/baixa leva a ressalva "de memória/), 'baixa sem "de memória" na ressalva é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.afirmacoes.push({ ...afi(v, 'f4'), id: 'f13' }); sec(v, 'culto').blocos[0].afirma.push('f13'); }));
  ok(r.tem(/completo tem 8 a 12 afirmações \(13\)/), 'completo com 13 afirmações é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'culto').blocos[0].afirma = []; }));
  ok(r.tem(/todo bloco de texto se apoia em afirmações/), 'bloco de texto sem afirma é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'quem-e').blocos[0].afirma = ['f1', 'f77']; }));
  ok(r.tem(/afirmação inexistente f77/), 'bloco que cita afirmação inexistente é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'em-uma-frase').blocos[0].afirma = ['f1', 'f2', 'f5']; sec(v, 'outros-povos').blocos[1].afirma = ['f8']; }));
  ok(r.tem(/afirmação f9 não aparece/), 'afirmação que nenhum bloco usa: aviso (erro com --estrito)');

  // ---- molde, seções, tamanho ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.secoes = v.secoes.filter(s => s.id !== 'discute'); }));
  ok(r.tem(/completo tem todas as seções do molde; falta discute/), 'completo sem uma seção do molde é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { const a = v.secoes[1]; v.secoes[1] = v.secoes[2]; v.secoes[2] = a; }));
  ok(r.tem(/fora da ordem do molde/), 'seções fora da ordem são erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.molde = 'heroi'; }));
  ok(r.tem(/molde desconhecido/), 'molde desconhecido é erro');
  r = await caso(J => J.mexe('verbetes/demeter.json', v => { v.secoes = v.secoes.filter(s => s.id !== 'hoje'); }));
  ok(r.tem(/fé refeita tem a seção hoje/), 'deus de fé refeita sem a seção hoje é erro');
  r = await caso(J => J.mexe('verbetes/demeter.json', v => { v.secoes = v.secoes.filter(s => s.id === 'em-uma-frase' || s.id === 'quem-e'); v.fe_hoje = 'extinta'; }));
  ok(r.tem(/curto tem 3 ou 4 seções/), 'curto com 2 seções é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'historias').blocos = sec(v, 'historias').blocos.map(b => b); afi(v, 'f2').tipo = 'fato'; afi(v, 'f3').tipo = 'fato'; }));
  ok(r.tem(/Histórias em que aparece", o enredo é "a tradição conta"/), 'deus: Histórias sem afirmação tradicao é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { delete v.fe_hoje; }));
  ok(r.tem(/fe_hoje é viva, refeita ou extinta/), 'deus sem fe_hoje é erro');

  // ---- voz de dentro primeiro (fé viva) e o selo ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.fe_hoje = 'viva'; sec(v, 'em-uma-frase').blocos[0].afirma = ['f8']; sec(v, 'outros-povos').blocos[0].afirma = ['f8']; sec(v, 'quem-e').blocos[0].afirma = ['f1', 'f2', 'f5', 'f9']; }));
  ok(r.tem(/a primeira tradicao vem antes da primeira leitura/), 'fé viva: leitura antes da primeira tradicao é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.fe_hoje = 'viva'; v.revisao_externa = null; }));
  ok(r.tem(/fé viva sai com o selo/), 'fé viva sem o selo de revisão externa é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.revisao_externa.texto = 'Falta ler.'; }));
  ok(r.tem(/Ainda não lida por/), 'selo fora da forma "Ainda não lida por ..." é erro');

  // ---- vozes ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.vozes = [{ papel: 'de_dentro', texto: { titulo: 'Um texto de dentro', autor: 'Alguém', url: 'https://example.org/', visto_em: '2026-12-08' }, por_que: 'A voz de quem cultua.' }]; }));
  ok(r.tem(/pelo menos uma de dentro e uma de fora/), 'fé refeita: voz de dentro sem a de fora é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.vozes = [{ papel: 'de_fora', texto: { titulo: 'Um', autor: 'A', url: 'https://example.org/a', visto_em: '2026-12-08' }, por_que: 'A voz de fora, de quem estuda.' }, { papel: 'de_dentro', texto: { titulo: 'Dois', autor: 'B', url: 'https://example.org/b', visto_em: '2026-12-08' }, por_que: 'A voz de quem cultua hoje.' }]; }));
  ok(r.tem(/ordem: de dentro, a que leva ao público, de fora/), 'vozes fora da ordem são erro');

  // ---- cartões e ver e ler ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.cartoes[0].id = 'k1'; }));
  ok(r.tem(/id v-hecate-c<n>/), 'cartão com id fora do padrão v-<no>-c<n> é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.cartoes = v.cartoes.slice(0, 3); }));
  ok(r.tem(/completo tem 4 a 6 cartões/), 'completo com 3 cartões é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.ver_e_ler = v.ver_e_ler.slice(0, 1); }));
  ok(r.tem(/ver_e_ler/), 'completo com um item em ver e ler é erro');

  // ---- imagens e peças ----
  const semFotos = v => { for (const s of v.secoes) s.blocos = s.blocos.filter(b => b.t !== 'foto'); };
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { semFotos(v); v.cartoes[2].img = undefined; sec(v, 'culto').blocos = sec(v, 'culto').blocos.filter(b => b.t !== 'peca'); }));
  ok(r.tem(/completo tem 1 ou 2 imagens/), 'completo sem imagem e sem peça genérica é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { semFotos(v); v.sem_imagem = 'Nenhuma imagem livre de Hécate foi achada.'; }));
  ok(!r.tem(/completo tem 1 ou 2 imagens/), 'completo sem imagem, com sem_imagem e uma peça genérica, passa');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'culto').blocos.find(b => b.t === 'peca').peca = 'peca-inventada'; }));
  ok(r.tem(/peça desconhecida peca-inventada/), 'peça que não existe é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'culto').blocos.find(b => b.t === 'peca').args.nos.push('ninguem-aqui'); }));
  ok(r.tem(/args\.nos inexistente: ninguem-aqui/), 'args.nos com ponto que não existe é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'outros-povos').blocos.push({ t: 'peca', peca: 'quem-e-quem', args: { pessoas: [{ nome: 'Hécate', linha: 'a deusa' }, { nome: 'Medeia', linha: 'a sacerdotisa' }] }, descricao: 'Uma lista de quem é quem: só Hécate aparece aqui.' }); }));
  ok(r.tem(/não cita Medeia/), 'quem-e-quem: a descrição tem de citar todos os nomes');
  r = await caso(J => J.apaga('img/i-v4-hecate-hekataion-1280.webp'));
  ok(r.tem(/faltam img\/i-v4-hecate-hekataion-640\.webp e -1280\.webp/), 'imagem sem o arquivo de 1280 é erro');
  r = await caso(J => J.mexe('midias/g01-exemplo.json', m => { m.imagens[0].licenca = 'CC BY-NC-SA 4.0'; }));
  ok(r.tem(/licença fora da lista/), 'licença não comercial é erro');
  r = await caso(J => J.mexe('midias/g01-exemplo.json', m => { m.imagens[0].altura = 1000; }));
  ok(r.tem(/largura e altura da ficha/), 'ficha com medida diferente do arquivo é erro');
  r = await caso(async J => { await writeFile(path.join(J.pasta, 'img/i-v4-sem-ficha-640.webp'), await readFile(path.join(ORIGEM, 'img/i-v4-hecate-hekataion-640.webp'))); });
  ok(r.tem(/imagem sem ficha/), 'arquivo de imagem sem ficha (crédito) é erro');
  r = await caso(J => J.mexe('midias/g01-exemplo.json', m => { m.imagens[0].legenda = 'Uma miniatura com o Profeta Muhammad.'; }));
  ok(r.tem(/sem_figura/), 'imagem ligada ao Profeta sem "sem_figura": true é erro');
  r = await caso(J => J.mexe('midias/g01-exemplo.json', m => { m.videos.push({ id: 'v-v4-hecate-teste', yt: 'oZJMGdrFiWM', titulo: 'Um título — com travessão', titulo_original: 'Um título — com travessão', canal: 'Canal', lingua: 'pt', minutos: 5, de: 0, ate: 300, por_que: 'Para testar a regra.', observe: '', resumo: 'Um vídeo de teste para a regra do travessão.', voz: 'neutra', reservas: [], certeza: 'media', ressalva: 'Não assistido.', oembed_em: '2026-12-08' }); }));
  ok(r.tem(/\(titulo\): travessão/) && !r.tem(/\(titulo_original\): travessão/), 'vídeo: travessão só vale em titulo_original');
  ok(r.temAviso(/o mesmo vídeo já tem ficha/) || r.tem(/o mesmo vídeo já tem ficha/), 'vídeo do YouTube que já tem ficha em outro lugar: aviso para reaproveitar o id');

  // ---- regra do Profeta no verbete ----
  r = await caso(async J => {
    await J.gravar('nos/g07z.json', { v: 1, lote: 'g07z', nos: [{ novo: true, id: 'muhammad', titulo: 'O Profeta Muhammad', curto: 'Muhammad', dominio: 'fe', tipo: 'pessoa', inicio: 570, fim: 632, quando_txt: 'c. 570 a 632', lugar: 'Meca e Medina', regiao: 'oriente-medio', lat: 21.42, lon: 39.83, resumo: 'Um resumo de teste.', perguntas: [], unidade: null, estado: 'aberto', fontes: [{ titulo: 'Uma fonte', url: 'https://example.org/', visto_em: '2026-12-08' }], certeza: 'alta', ressalva: '' }] });
    const v = await J.ler('verbetes/demeter.json');
    Object.assign(v, { no: 'muhammad', lote: 'g07z', molde: 'pessoa', fe_hoje: undefined });
    v.secoes = [{ id: 'em-uma-frase', titulo: 'Em uma frase', blocos: [{ t: 'foto', img: 'i-v4-demeter-cratera' }, { t: 'texto', id: 'b1', texto: ['Teste.'], afirma: ['f1', 'f2', 'f3', 'f4', 'f5'] }] }, { id: 'o-que-fez', titulo: 'O que fez', blocos: [{ t: 'texto', id: 'b2', texto: ['Teste.'], afirma: ['f1'] }] }, { id: 'discute', titulo: 'O que se discute', blocos: [{ t: 'texto', id: 'b3', texto: ['Teste.'], afirma: ['f1'] }] }];
    v.cartoes = v.cartoes.map((k, i) => ({ ...k, id: 'v-muhammad-c' + (i + 1) }));
    await J.gravar('verbetes/muhammad.json', v);
  });
  ok(r.tem(/verbetes\/muhammad\.json.*sem_figura/), 'no ponto muhammad, foto sem "sem_figura": true é erro');

  // ---- história: cinco cenas ----
  r = await caso(async J => {
    const d = await J.ler('verbetes/demeter.json');
    await J.mexe('nos/g01-exemplo.json', o => { o.nos.push({ ...o.nos[1], id: 'hera', titulo: 'Hera', curto: 'Hera' }); });
    const cenas = ['c1', 'c2', 'c3', 'c4'].map(id => ({ t: 'texto', id, texto: ['Uma cena.'], afirma: ['f2'] }));
    const v = { ...d, no: 'hera', molde: 'historia', fe_hoje: undefined, secoes: [{ id: 'em-uma-frase', titulo: 'Em uma frase', blocos: [{ t: 'texto', id: 'b1', texto: ['x.'], afirma: ['f1', 'f3', 'f4', 'f5'] }] }, { id: 'cinco-cenas', titulo: 'A história em cinco cenas', blocos: cenas }, { id: 'discute', titulo: 'O que se discute', blocos: [{ t: 'texto', id: 'b2', texto: ['x.'], afirma: ['f5'] }] }], cartoes: d.cartoes.map((k, i) => ({ ...k, id: 'v-hera-c' + (i + 1) })) };
    await J.gravar('verbetes/hera.json', v);
  });
  ok(r.tem(/cinco-cenas tem exatamente 5 blocos de texto/), 'história com 4 cenas é erro');
  ok(r.tem(/verbetes\/hera\.json.*molde historia com nó do tipo divindade/), 'molde que não combina com o tipo do nó: aviso (erro com --estrito)');

  // ---- remendos de nós ----
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos[0].resumo = 'x'.repeat(201); o.nos[0].curto = 'Um nome curto que passa de vinte e quatro'; o.nos[0].regiao = 'lua'; }));
  ok(r.tem(/resumo com 201 letras/) && r.tem(/curto com mais de 24 letras/) && r.tem(/região desconhecida lua/), 'nó: resumo acima de 200, curto acima de 24, região desconhecida');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos.push({ novo: true, ...o.nos[1], id: 'religiao-grega' }); }));
  ok(r.tem(/marcado como novo, mas já existe/), 'nó novo que já existe em nos.json é erro');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos.push({ id: 'zeus', resumo: 'Só o resumo.' }); }));
  ok(r.tem(/a lista diz "novo"/), 'nó que a lista diz novo, remendado sem "novo", é erro');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos.push({ ...o.nos[1], id: 'ponto-fora-da-lista' }); }));
  ok(r.tem(/fora da lista/), 'nó fora da lista é erro');
  r = await caso(async J => { const o = await J.ler('nos/g01-exemplo.json'); await J.gravar('nos/g02a.json', { v: 1, lote: 'g02a', nos: [{ ...o.nos[1], id: 'artemis' }] }); });
  ok(r.tem(/o dono é o G1, não o lote g02a/), 'nó de outro grupo é erro');
  r = await caso(async J => { const o = await J.ler('nos/g01-exemplo.json'); await J.gravar('nos/g01b.json', { v: 1, lote: 'g01b', nos: [o.nos[0]] }); });
  ok(r.tem(/também remendado em/), 'o mesmo nó em dois lotes é erro');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos.push({ id: 'religiao-grega', estado: 'aberto', resumo: 'Os deuses da Grécia.', fontes: [{ titulo: 'Uma fonte', url: 'https://example.org/', visto_em: '2026-12-08' }], certeza: 'alta', ressalva: '' }); }));
  ok(!r.erros.some(e => /religiao-grega/.test(e)), 'remendo de um ponto que já existe, só com os campos que mudam, passa');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos[0].fim = -800; o.nos[0].tipo = 'deusa'; o.nos[0].lat = 'norte'; }));
  ok(r.tem(/início depois do fim/) && r.tem(/tipo desconhecido deusa/) && r.tem(/lat e lon/), 'nó: datas, tipo e lat/lon');

  // ---- conexões ----
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes[2].certeza = 'alta'; o.conexoes[2].ressalva = ''; }));
  ok(r.tem(/leitura nunca é alta/), 'conexão leitura alta é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes[2].texto = o.conexoes[2].texto.replace('sem contato provado', 'sem prova'); }));
  ok(r.tem(/precisa dizer "sem contato provado"/), 'forma sem "sem contato provado" é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes[0].para = 'ninguem-aqui'; }));
  ok(r.tem(/de e para são pontos diferentes que existem/), 'conexão com ponta inexistente é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes[0].id = 'c-hecate-shakespeare'; }));
  ok(r.tem(/id no formato c-v4-g01-exemplo-/), 'conexão com id fora do padrão é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes.push({ ...o.conexoes[0], id: 'c-v4-g01-exemplo-repetida' }); }));
  ok(r.tem(/duplicada/), 'conexão duplicada (mesmo par, mesmo tipo) é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes[2].de_quem = ''; }));
  ok(r.tem(/leitura pede de_quem/), 'leitura sem de_quem é erro');


  // ---- crítica de 08/12/2026: o que o conferidor não pegava ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'hoje').blocos[0].texto[0] += ' Ela volta - e fica.'; }));
  ok(r.tem(/hífen no lugar de travessão/), 'hífen entre espaços no lugar de travessão é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { const a = afi(v, 'f10'); a.certeza = 'alta'; a.ressalva = ''; }));
  ok(r.tem(/afirmação f10: alta com a Wikipedia/), 'afirmação alta apoiada só na Wikipedia é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.fontes.find(f => f.id === 's4').url = ''; }));
  ok(r.tem(/afirmação f4: alta pede uma fonte que se possa abrir/), 'afirmação alta com fonte sem endereço é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes[1].certeza = 'alta'; o.conexoes[1].ressalva = ''; }));
  ok(r.tem(/alta com a Wikipedia como fonte/), 'conexão documentada alta pela Wikipedia é erro');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos[0].certeza = 'alta'; o.nos[0].fontes = [o.nos[0].fontes[1]]; }));
  ok(r.tem(/certeza alta só com a Wikipedia/), 'nó alta só com a Wikipedia é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'culto').titulo = 'Onde e como era cultuada'; }));
  ok(r.tem(/título fixo do molde: "Culto, lugares e festas"/), 'título de seção diferente do molde é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.nomes.push('Hecate'); }));
  ok(r.tem(/nome "Hecate" repete o título/), 'nome que só difere do título no acento é erro');
  r = await caso(J => J.mexe('verbetes/demeter.json', v => { const h = sec(v, 'historias'); h.id = 'discute'; h.titulo = 'O que se discute'; v.secoes = [v.secoes[0], v.secoes[1], v.secoes[3], h]; }));
  ok(r.tem(/curto sempre tem historias/), 'deus curto sem "Histórias em que aparece" é erro (miolo fixo)');
  r = await caso(J => J.mexe('verbetes/demeter.json', v => { v.fe_hoje = 'extinta'; const h = sec(v, 'hoje'); h.id = 'culto'; h.titulo = 'Culto, lugares e festas'; }));
  ok(!r.tem(/curto/), 'deus curto extinto com uma seção da escolha (culto) passa');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.vozes = [{ papel: 'ao_publico', texto: { titulo: 'Uma palestra', autor: 'Alguém', url: 'https://example.org/', visto_em: '2026-12-08' }, por_que: 'Leva o tema ao grande público.' }]; }));
  ok(r.tem(/pelo menos uma de dentro e uma de fora/), 'fé refeita: só a voz que leva ao público, sem o par, é erro');
  r = await caso(J => J.mexe('midias/g01-exemplo.json', m => { m.imagens[1].id = 'i-v4-exu-cratera'; m.imagens[1].arquivo = 'i-v4-exu-cratera'; }));
  ok(r.tem(/começa com o ponto exu, que é do G11/), 'mídia com id de ponto de outro grupo é erro');
  r = await caso(J => J.mexe('conexoes/g01-exemplo.json', o => { o.conexoes.push({ ...o.conexoes[0], id: 'c-v4-g01-exemplo-outra', tipo: 'influencia' }); }));
  ok(r.tem(/um par, uma conexão/), 'o mesmo par com outro tipo: aviso (erro com --estrito)');
  r = await caso(async J => {
    const o = await J.ler('conexoes/g01-exemplo.json');
    await J.gravar('conexoes/g11a.json', { v: 1, lote: 'g11a', conexoes: [{ ...o.conexoes[2], id: 'c-v4-g11a-exu-hecate', de: 'exu', para: 'hecate' }] });
  });
  ok(r.tem(/conexoes\/g11a\.json.*duplicada/) && !r.tem(/conexoes\/g01-exemplo\.json.*duplicada/), 'par repetido entre dois lotes: fica a do grupo de número menor, o erro vai para o outro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { sec(v, 'outros-povos').blocos.find(b => b.t === 'fios').conexoes = []; }));
  ok(r.tem(/bloco fios lista as conexões/), 'bloco fios vazio no verbete é erro');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.porta = ['demeter', 'hecate', 'exu']; o.pedidos = [{ tipo: 'novo-ponto', texto: 'Falta Perséfone como ponto próprio.', ids: ['persefone'] }]; }));
  ok(r.tem(/porta: hecate é da faixa E/) && r.tem(/porta: exu é do G11/) && !r.tem(/pedido/) && !r.tem(/porta: demeter/), 'porta só marca importantes do grupo; pedidos à costura passam');
  r = await caso(J => J.mexe('nos/g01-exemplo.json', o => { o.nos[1].tipo = 'obra'; }));
  ok(r.tem(/fim null quer dizer "vivo hoje"/), 'obra com fim null: aviso (erro com --estrito)');
  r = await caso(async J => {
    const o = await J.ler('nos/g01-exemplo.json');
    await J.gravar('nos/g07z.json', { v: 1, lote: 'g07z', nos: [{ ...o.nos[1], id: 'muhammad', titulo: 'O Profeta Muhammad', curto: 'Muhammad', tipo: 'pessoa', inicio: 570, fim: 632 }] });
    const v = await J.ler('verbetes/demeter.json');
    Object.assign(v, { no: 'muhammad', lote: 'g07z', molde: 'pessoa', tamanho: 'completo' }); delete v.fe_hoje;
    v.secoes = [{ id: 'em-uma-frase', titulo: 'Em uma frase', blocos: [{ t: 'texto', id: 'b1', texto: ['Teste.'], afirma: ['f1', 'f2', 'f3', 'f4', 'f5'] }] }];
    v.cartoes = [{ id: 'v-muhammad-c1', tipo: 'pergunta', frente: 'Uma pergunta?', verso: 'Uma resposta.', img: 'i-v4-demeter-cratera' }];
    await J.gravar('verbetes/muhammad.json', v);
  });
  ok(r.tem(/muhammad.*cartão v-muhammad-c1: neste ponto a imagem do cartão só entra com "sem_figura": true/), 'no ponto muhammad, a imagem do cartão também precisa de "sem_figura": true');
  r = await caso(async J => {
    const m = await J.ler('midias/g01-exemplo.json');
    await J.gravar('midias/g07a.json', { v: 1, lote: 'g07a', filmes: [], livros: [], videos: [], imagens: [{ ...m.imagens[1], id: 'i-v4-corao-cratera', arquivo: 'i-v4-demeter-cratera' }] });
  });
  ok(r.tem(/no G7 toda imagem diz "sem_figura"/), 'no G7, imagem sem "sem_figura" declarado é erro');
  r = await caso(J => J.mexe('midias/g01-exemplo.json', m => { m.imagens[0].legenda = 'Os profetas Jeremias e Isaías num afresco.'; }));
  ok(!r.tem(/sem_figura/), '"profetas" da Bíblia na legenda não disparam a regra do Profeta');

  r = await caso(async J => {
    const d = await J.ler('verbetes/demeter.json');
    await J.mexe('nos/g01-exemplo.json', o => { o.nos.push({ ...o.nos[1], id: 'hera', titulo: 'Hera', curto: 'Hera', tipo: 'historia', fim: -600 }); });
    d.afirmacoes.find(x => x.id === 'f2').tipo = 'fato';
    const cenas = ['c1', 'c2', 'c3', 'c4', 'c5'].map(id => ({ t: 'texto', id, texto: ['Uma cena.'], afirma: ['f2'] }));
    const v = { ...d, no: 'hera', molde: 'historia', secoes: [{ id: 'em-uma-frase', titulo: 'Em uma frase', blocos: [{ t: 'texto', id: 'b1', texto: ['x.'], afirma: ['f1', 'f3', 'f4', 'f5'] }] }, { id: 'cinco-cenas', titulo: 'A história em cinco cenas', blocos: cenas }, { id: 'discute', titulo: 'O que se discute', blocos: [{ t: 'texto', id: 'b2', texto: ['x.'], afirma: ['f5'] }] }], cartoes: d.cartoes.map((k, i) => ({ ...k, id: 'v-hera-c' + (i + 1) })) };
    delete v.fe_hoje;
    await J.gravar('verbetes/hera.json', v);
  });
  ok(r.tem(/cena c1 de uma história contada \(tipo historia\) se apoia numa afirmação tradicao/), 'história contada (nó tipo historia) com cena apoiada só em fato é erro');

  // ---- dono do verbete e filtros ----
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.lote = 'g02a'; }));
  ok(r.tem(/o ponto é do G1, não do lote g02a/), 'verbete escrito por lote de outro grupo é erro');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.secoes[0].blocos[0].texto[0] += ' — '; }), { estrito: true, so: ['demeter'] });
  ok(r.erros.length === 0, '--so demeter não olha o verbete de Hécate');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.secoes[0].blocos[0].texto[0] += ' — '; }), { estrito: true, lote: 'g08a' });
  ok(r.erros.length === 0, '--lote g08a não olha os arquivos do g01-exemplo');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.secoes[0].blocos[0].texto[0] += ' — '; }), { estrito: true, lote: 'g01-exemplo' });
  ok(r.tem(/travessão/), '--lote g01-exemplo olha os arquivos do lote');
  r = await caso(J => J.mexe('verbetes/hecate.json', v => { v.secoes[0].blocos[0].texto[0] += ' Os gregos acreditavam que ela voava.'; }), { estrito: false });
  ok(!r.tem(/acreditavam/) && r.temAviso(/acreditavam/), 'sem --estrito, "acreditavam que" é só aviso');
} finally {
  await rm(base, { recursive: true, force: true });
}
console.log('\n' + (total - falhas) + ' de ' + total + ' checagens passaram.');
if (falhas) process.exit(1);
