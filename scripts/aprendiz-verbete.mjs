// Aprendiz, expansão v4: confere o rascunho dos grupos de pesquisa (verbetes, remendos de nós, conexões, mídias, imagens
// e unidades novas) antes de a frente de costura juntar tudo em aprendiz/fonte/. O contrato está em
// rascunho/aprendiz-v4/CONTRATO.md. Não usa rede e não grava nada.
// Rodar: node scripts/aprendiz-verbete.mjs                  (confere a pasta rascunho/aprendiz-v4/ inteira)
//        node scripts/aprendiz-verbete.mjs --lote g01a      (só os arquivos desse lote)
//        node scripts/aprendiz-verbete.mjs --so hecate,zeus (só esses verbetes e os nós deles)
//        node scripts/aprendiz-verbete.mjs --estrito        (os avisos viram erro; é assim que se entrega)
//        node scripts/aprendiz-verbete.mjs --pasta <dir> --lista <arquivo>   (outra pasta; o teste usa)
// Saída: por arquivo, as linhas ERRO e AVISO; no fim, as contagens. Código de saída 1 se houver erro.
// O teste é scripts/aprendiz-verbete.teste.mjs.
import { readFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ---------- o dicionário do verbete ----------
/** os 7 moldes: seções na ordem (id e título fixo); "miolo" = o que o curto sempre tem; "escolha" = de onde o curto tira o resto
 *  (até 4 seções; em fé viva ou refeita, "hoje" entra no miolo); "tipos" = tipos de nó que combinam */
export const MOLDES = {
  cosmovisao: {
    nome: 'Cosmovisão',
    secoes: [['em-uma-frase', 'Em uma frase'], ['como-ve', 'Como vê o mundo'], ['deuses-e-seres', 'Deuses e seres'], ['historias', 'Histórias'], ['ritos-e-festas', 'Ritos e festas'], ['hoje', 'Hoje'], ['encontros', 'Encontros com outras visões'], ['discute', 'O que se discute']],
    miolo: ['em-uma-frase', 'como-ve'], escolha: ['deuses-e-seres', 'historias', 'hoje', 'encontros', 'discute'], tipos: ['tradicao', 'escola', 'periodo']
  },
  deus: {
    nome: 'Deus ou ser',
    secoes: [['em-uma-frase', 'Em uma frase'], ['quem-e', 'Quem é, pela tradição'], ['historias', 'Histórias em que aparece'], ['culto', 'Culto, lugares e festas'], ['outros-povos', 'Nomes e rostos em outros povos'], ['hoje', 'Hoje'], ['discute', 'O que se discute']],
    miolo: ['em-uma-frase', 'quem-e', 'historias'], escolha: ['culto', 'outros-povos', 'hoje', 'discute'], tipos: ['divindade']
  },
  historia: {
    nome: 'Grande história',
    secoes: [['em-uma-frase', 'Em uma frase'], ['cinco-cenas', 'A história em cinco cenas'], ['quem-e-quem', 'Quem é quem'], ['quem-contava', 'Quem contava e como'], ['versoes', 'Versões e recontos'], ['por-onde-viajou', 'Por onde viajou'], ['o-que-tiraram', 'O que cada povo tirou dela'], ['onde-ver', 'Onde ver hoje'], ['discute', 'O que se discute']],
    miolo: ['em-uma-frase', 'cinco-cenas'], escolha: ['quem-e-quem', 'versoes', 'o-que-tiraram', 'discute'], tipos: ['historia', 'obra']
  },
  episodio: {
    nome: 'Episódio',
    secoes: [['em-uma-frase', 'Em uma frase'], ['quem', 'Quem'], ['por-que', 'Por quê'], ['comeco-meio-fim', 'Começo, meio e fim'], ['o-que-ficou', 'O que ficou'], ['quem-conta', 'Quem conta (cada lado)'], ['onde-ver', 'Onde ver hoje']],
    miolo: ['em-uma-frase', 'comeco-meio-fim', 'quem-conta'], escolha: ['quem', 'por-que', 'o-que-ficou'], tipos: ['evento', 'periodo', 'rota']
  },
  pessoa: {
    nome: 'Pessoa',
    secoes: [['em-uma-frase', 'Em uma frase'], ['cinco-datas', 'A vida em cinco datas'], ['o-que-fez', 'O que fez ou pensou'], ['com-quem', 'Com quem conversou'], ['o-que-ficou', 'O que ficou'], ['discute', 'O que se discute']],
    miolo: ['em-uma-frase', 'cinco-datas', 'o-que-fez'], escolha: ['com-quem', 'o-que-ficou', 'discute'], tipos: ['pessoa', 'lente']
  },
  povo: {
    nome: 'Povo ou lugar',
    secoes: [['em-uma-frase', 'Em uma frase'], ['onde-e-quando', 'Onde e quando'], ['como-vive', 'Como vive e crê'], ['historias', 'Histórias'], ['encontro', 'O encontro com os de fora'], ['hoje', 'Hoje, na voz deles'], ['discute', 'O que se discute']],
    miolo: ['em-uma-frase', 'como-vive', 'hoje'], escolha: ['onde-e-quando', 'historias', 'encontro', 'discute'], tipos: ['povo', 'lugar', 'lingua', 'escrita']
  },
  convergencia: {
    nome: 'Convergência',
    secoes: [['pergunta', 'A pergunta'], ['uma-linha-por-povo', 'Uma linha por povo'], ['contato', 'Contato provado ou só semelhança'], ['explicacoes', 'As explicações'], ['objecao', 'A objeção']],
    miolo: ['pergunta', 'uma-linha-por-povo', 'contato', 'objecao'], escolha: [], tipos: ['tema', 'lente']
  }
};
/** quantidades por tamanho: [mín, máx] */
export const TAMANHOS = {
  completo: { secoes: null, afirmacoes: [8, 12], cartoes: [4, 6], imagens: [1, 2], ver_e_ler: [2, 8] },
  curto: { secoes: [3, 4], afirmacoes: [4, 6], cartoes: [2, 3], imagens: [0, 1], ver_e_ler: [0, 4] }
};
export const BLOCOS_VERBETE = ['texto', 'foto', 'olhe', 'peca', 'citacao', 'video', 'filme', 'livro', 'lentes', 'debate', 'fios'];
export const FE_HOJE = ['viva', 'refeita', 'extinta'];
export const PAPEIS_VOZ = ['de_dentro', 'ao_publico', 'de_fora'];
/** tipos de nó e região que a integração acrescenta em base.json (o conferidor já aceita) */
export const TIPOS_NO_NOVOS = ['divindade', 'historia', 'povo', 'tema'];
export const REGIOES_NOVAS = { artico: 'mundo' };
/** peças novas propostas para a frente D (ainda sem arquivo); o verbete já pode usá-las */
export const PECAS_NOVAS = ['cinco-cenas', 'quem-e-quem', 'uma-linha-por-povo', 'linha-do-episodio'];
/** pontos em que o bloco foto (e olhe) só aceita imagem com "sem_figura": true (G7 e os ligados ao Profeta) */
export const SEM_FIGURA = ['muhammad', 'isla', 'corao', 'meca-hajj', 'cinco-pilares', 'sunitas-xiitas', 'suna', 'noite-viagem-ascensao', 'karbala', 'khadija', 'anjos', 'khidr', 'ira-xiita', 'arte-persa', 'ibn-arabi', 'rabia-basra-al-hallaj', 'males', 'layla-majnun', 'conferencia-passaros'];
const RE_PROFETA = /Maom[ée]|Mu[hḥ]amm?ad|Moh?amm?ed|Mi['ʿ’]?r[aā]j|\b[Oo] Profeta\b(?! [A-ZÁÉÍÓÚ])|\b[Tt]he Prophet\b(?! [A-Z])/;
/** fontes que nunca sustentam "alta" sozinhas (enciclopédia aberta: as fontes dela não foram abertas) */
const RE_WIKI = /^https:\/\/[a-z-]+\.(m\.)?wikipedia\.org\//;
/** tira acento e caixa, para comparar nomes */
const normaliza = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const ID = /^[a-z0-9][a-z0-9-]*$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const URL_OK = u => typeof u === 'string' && /^https:\/\/[^\s<>"']+$/.test(u);
const LOTE = /^g(\d{2})[a-z]{0,3}(-[a-z0-9]+)*$/;
const GRAUS = ['alta', 'media', 'baixa'];
const TIPOS_AFIRMACAO = ['fato', 'leitura', 'tradicao', 'disputa'];
const TIPOS_FONTE = ['primaria', 'secundaria', 'museu', 'dados', 'imprensa', 'de-dentro'];
const ORIGENS_IMG = ['commons', 'met', 'aic', 'museu'];
const LICENCA_OK = /^(Domínio público|CC0( 1\.0)?|CC BY(-SA)? [1-4]\.[05]( [A-Za-z]{2,5})?)$/;
const VOZES = ['de_dentro', 'de_fora', 'neutra'];
const TIPOS_CARTAO_V = ['pergunta', 'onde', 'conexao', 'principio'];
const CAMPOS_NO = ['id', 'titulo', 'curto', 'dominio', 'tipo', 'inicio', 'fim', 'quando_txt', 'lugar', 'regiao', 'lat', 'lon', 'resumo', 'perguntas', 'unidade', 'estado', 'fontes', 'certeza', 'ressalva'];
const str = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;
const int = v => Number.isInteger(v);
const seg = t => { const m = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(t || ''); return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : NaN; };
const hojeISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const grupoDoLote = l => { const m = LOTE.exec(l || ''); return m ? 'G' + parseInt(m[1], 10) : null; };

// ---------- regras de texto ----------
/** campos que guardam texto de outra pessoa como veio (título de obra, de fonte, de vídeo): fora das regras de palavras */
const CAMPOS_ALHEIOS = new Set(['titulo_original', 'obra']);
const L = '\\p{L}';
const PROIBIDAS = [
  [new RegExp('(^|[^' + L + '])primitiv[oa]s?(?![' + L + '])', 'iu'), '"primitivo"'],
  [new RegExp('(^|[^' + L + '])pag(ão|ã|ãos|ãs|ões)(?![' + L + '])', 'iu'), '"pagão" (use o nome que o grupo usa para si, ou cite)'],
  [new RegExp('(^|[^' + L + '])seitas?(?![' + L + '])', 'iu'), '"seita" na voz do Aprendiz (só entre aspas e com dono)'],
  [new RegExp('(^|[^' + L + '])tribos?(?![' + L + '])', 'iu'), '"tribo" (diga povo, nação, aldeia, clã)'],
  [new RegExp('(^|[^' + L + '])descobrimentos?(?![' + L + '])', 'iu'), '"descobrimento" sem aspas']
];
const SUSPEITAS = [
  [new RegExp('(^|[^' + L + '])selvage(m|ns)(?![' + L + '])', 'iu'), '"selvagem" falando de gente?'],
  [new RegExp('(^|[^' + L + '])tribal|tribais(?![' + L + '])', 'iu'), '"tribal"'],
  [/\b(acreditavam|criam) que\b/i, '"acreditavam que": diga quem conta, com fonte (culto e crença são coisas diferentes)'],
  [/hor[óo]scopo do dia|seu signo|mapa natal|tiragem/i, 'astrologia como serviço (o app não faz horóscopo, mapa natal nem tiragem)']
];
/** tira os trechos entre aspas (citação): “…”, "…", «…», ‘…’ */
const semAspas = s => s.replace(/“[^”]*”|"[^"]*"|«[^»]*»|‘[^’]*’/g, ' ');

/** varre um objeto: travessão, "<", "de memória"/"conferir" fora da ressalva, endereços https e palavras */
function varreTexto(obj, R, onde, opc = {}) {
  const anda = (o, chave, caminho) => {
    if (typeof o === 'string') {
      const alheio = CAMPOS_ALHEIOS.has(chave) || caminho.includes('citacao') || caminho.includes('/fontes') || (opc.midia && ['titulo', 'canal', 'autor', 'trecho'].includes(chave)) || (/\/(site|texto)\/titulo$/.test(caminho) && chave === 'titulo') || /\/fonte\/titulo$/.test(caminho);
      if (!(chave === 'titulo_original' && opc.video) && /[—–]/.test(o)) R.E(onde + ' (' + chave + '): travessão');
      else if (!alheio && !/url$|^pagina$|^id$|^arquivo$/.test(chave) && /\s-{1,2}\s|--/.test(o)) R.E(onde + ' (' + chave + '): hífen no lugar de travessão (" - "): use ponto, vírgula ou dois-pontos');
      if (o.includes('<')) R.E(onde + ' (' + chave + '): "<" no texto');
      if (chave !== 'ressalva' && chave !== 'sobre' && /de mem[óo]ria|\bconferir\b/i.test(o)) R.E(onde + ' (' + chave + '): "de memória" ou "conferir" fora da ressalva');
      if (/(^|_)url$|^pagina$|^licenca_url$/.test(chave) && o !== '' && !URL_OK(o)) R.E(onde + ' (' + chave + '): endereço só https');
      if (!alheio && chave !== 'ressalva' && !/url$|^pagina$|^id$|^arquivo$|^yt$/.test(chave)) {
        const t = semAspas(o);
        for (const [re, rot] of PROIBIDAS) if (re.test(t)) R.E(onde + ' (' + chave + '): palavra proibida fora de citação: ' + rot);
        for (const [re, rot] of SUSPEITAS) if (re.test(t)) R.A(onde + ' (' + chave + '): ' + rot);
        if (opc.viva && /(^|[^\p{L}])mitologias?(?![\p{L}])/iu.test(t)) R.A(onde + ' (' + chave + '): "mitologia" para uma fé viva (diga "os devotos contam", "a tradição conta")');
        if (/\d[\d.,]*\s*(mil |milhões de |milhão de )?(mortos|mortes|vítimas)/i.test(t) && !/entre|estima|calcul|segundo|de \d[\d.,]* a \d|\d a \d|faixa/i.test(t)) R.A(onde + ' (' + chave + '): número de mortos sem faixa e sem quem estima');
      }
      return;
    }
    if (Array.isArray(o)) { o.forEach(x => anda(x, chave, caminho)); return; }
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) anda(v, k, caminho + '/' + k + (o.t === 'citacao' ? 'citacao' : ''));
  };
  anda(obj, '', '');
}

// ---------- leitura ----------
async function lerJSON(p, erros) { try { return JSON.parse(await readFile(p, 'utf8')); } catch (e) { erros.push(p + ': ' + e.message); return null; } }
async function lista(dir) { try { return (await readdir(dir)).sort(); } catch { return []; } }

/** lê a fonte de hoje (aprendiz/fonte) e o rascunho (pasta) */
export async function leTudo(opc = {}) {
  const raiz = opc.raiz || RAIZ;
  const pasta = opc.pasta || path.join(raiz, 'rascunho/aprendiz-v4');
  const errosLeitura = [];
  const fonte = path.join(raiz, 'aprendiz/fonte');
  const T = {
    raiz, pasta, errosLeitura,
    base: await lerJSON(path.join(fonte, 'base.json'), errosLeitura),
    nosFonte: (await lerJSON(path.join(fonte, 'nos.json'), errosLeitura))?.nos || [],
    trilha: await lerJSON(path.join(fonte, 'trilha.json'), errosLeitura),
    lista: await lerJSON(opc.lista || path.join(pasta, 'lista.json'), errosLeitura) || [],
    unidadesFonte: (await lista(path.join(fonte, 'u'))).filter(n => n.endsWith('.json')).map(n => n.slice(0, -5)),
    conexoesFonte: [], midiasFonte: { filmes: [], livros: [], videos: [], imagens: [] },
    imgFonte: new Set(await lista(path.join(raiz, 'aprendiz/img'))),
    pecasFonte: new Set((await lista(path.join(raiz, 'aprendiz/pecas'))).filter(n => n.endsWith('.js')).map(n => n.slice(0, -3))),
    rasc: { nos: [], verbetes: [], conexoes: [], midias: [], unidades: [], img: [] }
  };
  // um lote já juntado na fonte (conexoes/v4-<lote>.json, midias/v4-<lote>.json, feito por scripts/aprendiz-v4-junta.mjs) que
  // ainda está no rascunho: vale o rascunho (a cópia da fonte é ignorada, com as imagens das fichas dela)
  const noRasc = async sub => new Set((await lista(path.join(pasta, sub))).filter(n => n.endsWith('.json')).map(n => 'v4-' + n));
  const conRasc = await noRasc('conexoes'), midRasc = await noRasc('midias');
  for (const n of await lista(path.join(fonte, 'conexoes'))) {
    if (!n.endsWith('.json') || conRasc.has(n)) continue;
    const d = await lerJSON(path.join(fonte, 'conexoes', n), errosLeitura); if (d) for (const c of d.conexoes || []) T.conexoesFonte.push(c);
  }
  for (const n of await lista(path.join(fonte, 'midias'))) {
    if (!n.endsWith('.json')) continue;
    const d = await lerJSON(path.join(fonte, 'midias', n), errosLeitura); if (!d) continue;
    if (midRasc.has(n)) { for (const i of d.imagens || []) if (i && i.arquivo) for (const w of [640, 1280]) T.imgFonte.delete(i.arquivo + '-' + w + '.webp'); continue; }
    for (const k of Object.keys(T.midiasFonte)) for (const m of d[k] || []) T.midiasFonte[k].push(m);
  }
  const rel = p => path.relative(pasta, p);
  for (const sub of ['nos', 'verbetes', 'conexoes', 'midias', 'u']) {
    for (const n of await lista(path.join(pasta, sub))) {
      const p = path.join(pasta, sub, n);
      if (!n.endsWith('.json')) { T.rasc[sub === 'u' ? 'unidades' : sub].push({ arquivo: rel(p), nome: n, d: null, estranho: true }); continue; }
      const erros = [];
      const d = await lerJSON(p, erros);
      T.rasc[sub === 'u' ? 'unidades' : sub].push({ arquivo: rel(p), nome: n.slice(0, -5), d, erroLeitura: erros[0] ? erros[0].replace(p + ': ', '') : null });
    }
  }
  for (const n of await lista(path.join(pasta, 'img'))) {
    const p = path.join(pasta, 'img', n);
    let tam = 0, dim = null;
    try { tam = (await stat(p)).size; const b = await readFile(p); dim = dimWebp(b); } catch { /* fica sem medida */ }
    T.rasc.img.push({ arquivo: rel(p), nome: n, tam, dim });
  }
  return T;
}

/** largura e altura de um .webp (VP8, VP8L, VP8X), ou null */
export function dimWebp(b) {
  if (!b || b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const tipo = b.toString('ascii', 12, 16);
  if (tipo === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (tipo === 'VP8L') { const b1 = b[21], b2 = b[22], b3 = b[23], b4 = b[24]; return { w: 1 + (((b2 & 0x3f) << 8) | b1), h: 1 + (((b4 & 0xf) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6)) }; }
  if (tipo === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  return null;
}

// ---------- conferência ----------
/** confere tudo. opc: { estrito, lote, so: [ids] }. Devolve { porArquivo: Map(arquivo -> {erros, avisos}), contagens } */
export function confere(T, opc = {}) {
  const porArquivo = new Map();
  const R = arq => {
    if (!porArquivo.has(arq)) porArquivo.set(arq, { erros: [], avisos: [], notas: [] });
    const r = porArquivo.get(arq);
    return { E: m => r.erros.push(m), A: m => (opc.estrito ? r.erros : r.avisos).push(m), N: m => r.notas.push(m) };
  };
  const geral = R('(geral)');
  for (const e of T.errosLeitura) geral.E('leitura: ' + e);
  const B = T.base || {};
  const doms = new Set((B.dominios || []).map(d => d.id));
  const regioes = new Map((B.regioes || []).map(r => [r.id, r.continente]));
  for (const [r, c] of Object.entries(REGIOES_NOVAS)) if (!regioes.has(r)) regioes.set(r, c);
  const perguntas = new Set((B.perguntas || []).map(p => p.id));
  const tiposNo = new Set([...Object.keys(B.tipos_no || {}), ...TIPOS_NO_NOVOS]);
  const tiposCon = B.tipos_conexao || {};
  const lentesBase = (B.lentes || []).map(l => l.id);
  const eras = B.eras || [{ inicio: -200000 }];
  const hoje = B.hoje || 2026;
  const HOJE = hojeISO();

  // a lista: id -> item
  const LISTA = new Map();
  for (const i of Array.isArray(T.lista) ? T.lista : []) if (i && i.id) LISTA.set(i.id, i);
  if (!LISTA.size) geral.E('a lista (lista.json) está vazia ou não foi lida');
  const NOS_FONTE = new Map(T.nosFonte.map(n => [n.id, n]));
  const unidadesConhecidas = new Set([...T.unidadesFonte, ...((T.trilha && T.trilha.unidades) || []).map(u => u.id), ...T.rasc.unidades.map(u => u.nome)]);

  // filtros
  const so = opc.so && opc.so.length ? new Set(opc.so) : null;
  const doLote = (lote) => !opc.lote || lote === opc.lote;

  // ---- remendos de nós ----
  const remendoDe = new Map();      // id -> {lote, arquivo, p}
  const nosNovos = new Map();       // id -> nó completo
  for (const f of T.rasc.nos) {
    const lote = f.nome;
    const vai = doLote(lote);
    const r = vai ? R(f.arquivo) : { E() {}, A() {}, N() {} };
    if (f.estranho) { r.E('arquivo que não é .json na pasta nos/'); continue; }
    if (f.erroLeitura) { r.E('JSON inválido: ' + f.erroLeitura); continue; }
    if (!LOTE.test(lote)) r.E('nome do arquivo não é um lote (g01a, g08c, g01-exemplo...)');
    const d = f.d || {};
    if (d.v !== 1 || d.lote !== lote || !Array.isArray(d.nos)) r.E('o arquivo é { "v": 1, "lote": "' + lote + '", "nos": [...] }');
    for (const k of Object.keys(d)) if (!['v', 'lote', 'nos', 'porta', 'pedidos', 'sobre'].includes(k)) r.A('campo desconhecido no arquivo: ' + k + ' (aceitos: v, lote, nos, porta, pedidos, sobre)');
    if (d.porta != null) {
      if (!Array.isArray(d.porta)) r.E('porta é a lista dos ids "porta" do grupo (importantes que abrem na leva 2)');
      else for (const id of d.porta) {
        const li = LISTA.get(id);
        if (!li) r.E('porta: ' + id + ' não está na lista');
        else if (li.g !== grupoDoLote(lote)) r.E('porta: ' + id + ' é do ' + li.g + ', não do lote ' + lote);
        else if (li.f !== 'I') r.E('porta: ' + id + ' é da faixa ' + li.f + ' (porta só marca importantes, faixa I)');
      }
    }
    for (const pd of Array.isArray(d.pedidos) ? d.pedidos : (d.pedidos == null ? [] : (r.E('pedidos é lista'), []))) {
      if (!pd || !['novo-ponto', 'trocar-id', 'trocar-dono', 'juntar', 'host', 'outro'].includes(pd.tipo) || !str(pd.texto, 10)) r.E('pedido { tipo (novo-ponto, trocar-id, trocar-dono, juntar, host, outro), texto, ids? }');
      else if (pd.ids != null && !(Array.isArray(pd.ids) && pd.ids.every(x => typeof x === 'string'))) r.E('pedido: ids é lista de ids');
    }
    for (const p of Array.isArray(d.nos) ? d.nos : []) {
      if (!p || !ID.test(p.id || '')) { r.E('remendo sem id simples: ' + JSON.stringify(p).slice(0, 60)); continue; }
      if (remendoDe.has(p.id)) { r.E('nó ' + p.id + ': também remendado em ' + remendoDe.get(p.id).arquivo + ' (um ponto, um dono)'); continue; }
      remendoDe.set(p.id, { lote, arquivo: f.arquivo, p, vai });
      if (p.novo) nosNovos.set(p.id, Object.fromEntries(Object.entries(p).filter(([k]) => k !== 'novo')));
    }
  }
  /** o nó como fica depois dos remendos (ou null) */
  const noFinal = id => {
    const rm = remendoDe.get(id);
    if (rm && rm.p.novo) return nosNovos.get(id);
    const base = NOS_FONTE.get(id);
    if (!base) return null;
    if (!rm) return base;
    const { novo, ...campos } = rm.p; return { ...base, ...campos };
  };
  const existeNo = id => NOS_FONTE.has(id) || nosNovos.has(id) || LISTA.has(id);

  const confereNo = (n, r, q, completo) => {
    if (completo) for (const k of CAMPOS_NO) if (!(k in n)) r.E(q + ': falta o campo ' + k);
    for (const k of Object.keys(n)) if (![...CAMPOS_NO, 'rota', 'novo'].includes(k)) r.A(q + ': campo desconhecido ' + k + ' (o verbete mora em verbetes/, não no nó)');
    if (!str(n.titulo) || !str(n.curto)) r.E(q + ': título e curto');
    if (str(n.curto) && n.curto.length > 24) r.E(q + ': curto com mais de 24 letras (' + n.curto.length + ')');
    if (!doms.has(n.dominio)) r.E(q + ': domínio desconhecido ' + n.dominio);
    if (!tiposNo.has(n.tipo)) r.E(q + ': tipo desconhecido ' + n.tipo + ' (aceitos: ' + [...tiposNo].join(', ') + ')');
    if (!int(n.inicio) || !(n.fim === null || int(n.fim))) r.E(q + ': início e fim são anos inteiros com sinal (fim null = vivo hoje)');
    else {
      if (n.fim !== null && n.inicio > n.fim) r.E(q + ': início depois do fim');
      if (n.inicio < eras[0].inicio || n.inicio > hoje || (n.fim !== null && n.fim > hoje)) r.E(q + ': datas fora das eras (' + eras[0].inicio + ' a ' + hoje + ')');
    }
    if (!str(n.quando_txt) || !str(n.lugar) || !str(n.resumo)) r.E(q + ': quando_txt, lugar e resumo');
    if (str(n.resumo) && n.resumo.length > 200) r.E(q + ': resumo com ' + n.resumo.length + ' letras (até 200)');
    if (!regioes.has(n.regiao)) r.E(q + ': região desconhecida ' + n.regiao);
    if (typeof n.lat !== 'number' || typeof n.lon !== 'number' || Math.abs(n.lat) > 90 || Math.abs(n.lon) > 180) r.E(q + ': lat e lon (números)');
    if (!Array.isArray(n.perguntas) || !n.perguntas.every(p => perguntas.has(p))) r.E(q + ': perguntas fora de base.json');
    if (n.unidade != null && !unidadesConhecidas.has(n.unidade)) r.E(q + ': unidade desconhecida ' + n.unidade);
    if (n.rota != null && !(Array.isArray(n.rota) && n.rota.every(p => Array.isArray(p) && p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180))) r.E(q + ': rota é lista de [lat, lon]');
    if (!GRAUS.includes(n.certeza)) r.E(q + ': certeza alta, media ou baixa');
    if (n.estado !== 'aberto') r.E(q + ': estado "aberto" (o rascunho só abre pontos)');
    if (!Array.isArray(n.fontes) || !n.fontes.length) r.E(q + ': ponto aberto pede 1 fonte ou mais');
    for (const f of Array.isArray(n.fontes) ? n.fontes : []) if (!str(f.titulo) || !URL_OK(f.url) || !DATA.test(f.visto_em || '')) r.E(q + ': fonte com título, url https e visto_em (AAAA-MM-DD)');
    if (n.certeza !== 'alta' && !str(n.ressalva, 8)) r.E(q + ': certeza ' + n.certeza + ' pede ressalva');
    if (n.certeza === 'baixa') r.A(q + ': certeza baixa: de preferência, abra a fonte antes de entrar');
    if (n.certeza === 'alta' && Array.isArray(n.fontes) && n.fontes.length && n.fontes.every(f => RE_WIKI.test(f.url || ''))) r.E(q + ': certeza alta só com a Wikipedia: abra uma fonte que ela cita, ou fique em media');
    if (n.fim === null && ['obra', 'historia', 'evento'].includes(n.tipo)) r.A(q + ': fim null quer dizer "vivo hoje"; obra, história e evento têm o ano em que acabaram de ser feitos (seção 2 do contrato)');
  };
  for (const [id, rm] of remendoDe) {
    if (!rm.vai || (so && !so.has(id))) continue;
    const r = R(rm.arquivo), q = 'nó ' + id, p = rm.p;
    const li = LISTA.get(id);
    if (!li) r.E(q + ': fora da lista (lista.json); ponto novo fora da lista só com a frente de costura');
    else {
      if (li.g !== grupoDoLote(rm.lote)) r.E(q + ': o dono é o ' + li.g + ', não o lote ' + rm.lote);
      if (li.est === 'novo' && !p.novo) r.E(q + ': a lista diz "novo": o remendo leva "novo": true e todos os campos');
      if (li.est === 'existe' && p.novo) r.E(q + ': a lista diz que o ponto já existe: o remendo leva só os campos que mudam, sem "novo"');
    }
    if (p.novo) {
      if (NOS_FONTE.has(id)) { r.E(q + ': marcado como novo, mas já existe em nos.json'); continue; }
      confereNo(nosNovos.get(id), r, q, true);
    } else {
      if (!NOS_FONTE.has(id)) { r.E(q + ': não existe em nos.json (para acrescentar, "novo": true)'); continue; }
      if ('id' in p && Object.keys(p).length === 1) r.A(q + ': remendo sem nenhum campo');
      confereNo(noFinal(id), r, q + ' (depois do remendo)', false);
    }
    const n = noFinal(id);
    if (li && n && li.dom && n.dominio !== li.dom) r.N(q + ': domínio ' + n.dominio + ', a lista sugeria ' + li.dom + ' (a lista é provisória; se mudou de propósito, tudo bem)');
    if (li && n && li.reg && n.regiao !== li.reg) r.N(q + ': região ' + n.regiao + ', a lista sugeria ' + li.reg + ' (a lista é provisória; se mudou de propósito, tudo bem)');
    varreTexto(p, r, q);
  }

  // ---- mídias ----
  const MID = { filmes: new Map(), livros: new Map(), videos: new Map(), imagens: new Map() };
  for (const k of Object.keys(MID)) for (const m of T.midiasFonte[k]) if (m && m.id) MID[k].set(m.id, { m, arquivo: null });
  const prefixo = { filmes: 'f-v4-', livros: 'l-v4-', videos: 'v-v4-', imagens: 'i-v4-' };
  const ytVisto = new Map();
  for (const k of Object.keys(MID)) for (const v of MID[k].values()) if (k === 'videos' && v.m.yt) ytVisto.set(v.m.yt, { id: v.m.id, lote: null });
  const imgRasc = new Map(T.rasc.img.map(i => [i.nome, i]));
  const imgComFicha = new Set();
  for (const f of T.rasc.midias) {
    const lote = f.nome, vai = doLote(lote) && !so;
    const r = vai ? R(f.arquivo) : { E() {}, A() {}, N() {} };
    if (f.estranho) { r.E('arquivo que não é .json na pasta midias/'); continue; }
    if (f.erroLeitura) { r.E('JSON inválido: ' + f.erroLeitura); continue; }
    const d = f.d || {};
    if (!LOTE.test(lote) || d.v !== 1 || d.lote !== lote) r.E('o arquivo é { "v": 1, "lote": "' + lote + '", "filmes": [], "livros": [], "videos": [], "imagens": [] }, com nome de lote');
    for (const k of Object.keys(MID)) for (const m of Array.isArray(d[k]) ? d[k] : []) {
      const q = { filmes: 'filme', livros: 'livro', videos: 'vídeo', imagens: 'imagem' }[k] + ' ' + (m && m.id);
      if (!m || !ID.test(m.id || '') || !m.id.startsWith(prefixo[k])) { r.E(q + ': id começa com ' + prefixo[k]); continue; }
      if (MID.filmes.has(m.id) || MID.livros.has(m.id) || MID.videos.has(m.id) || MID.imagens.has(m.id)) { r.E(q + ': id repetido (já existe em ' + (([...Object.values(MID)].find(x => x.has(m.id)).get(m.id).arquivo) || 'aprendiz/fonte/midias') + ')'); continue; }
      MID[k].set(m.id, { m, arquivo: f.arquivo });
      { // o id leva o ponto do grupo: i-v4-<no>-<nome> (assim dois lotes nunca inventam o mesmo id)
        const resto = m.id.slice(prefixo[k].length), g = grupoDoLote(lote);
        const dono = [...LISTA.values()].filter(i => resto.startsWith(i.id + '-')).sort((a, b) => b.id.length - a.id.length)[0];
        if (!dono) r.E(q + ': o id é ' + prefixo[k] + '<id de um ponto do ' + g + '>-<nome>');
        else if (dono.g !== g) r.E(q + ': o id começa com o ponto ' + dono.id + ', que é do ' + dono.g + ' (use um ponto do ' + g + ')');
      }
      if (!GRAUS.includes(m.certeza || (k === 'imagens' ? 'alta' : ''))) r.E(q + ': certeza');
      if (m.certeza && m.certeza !== 'alta' && !str(m.ressalva, 8)) r.E(q + ': certeza ' + m.certeza + ' pede ressalva');
      if (k === 'filmes') {
        if (!str(m.titulo) || !str(m.direcao) || !int(m.ano) || m.ano < 1888 || m.ano > hoje) r.E(q + ': título, direção e ano');
        if (!/^tt\d{7,8}$/.test(m.imdb || '')) r.E(q + ': imdb no formato tt0000000');
        if (!m.cena || !(seg(m.cena.de) < seg(m.cena.ate)) || !str(m.cena.descricao)) r.E(q + ': cena com de < ate (H:MM:SS) e descrição');
        if (!DATA.test(m.conferido_em || '')) r.E(q + ': conferido_em');
      } else if (k === 'livros') {
        if (!str(m.autor) || !str(m.titulo) || !str(m.trecho) || !str(m.lingua_original)) r.E(q + ': autor, título, trecho e língua original');
        if (!m.edicao || typeof m.edicao !== 'object') r.E(q + ': edição');
        else if (m.lingua_original !== 'pt' && !str(m.edicao.tradutor)) r.E(q + ': tradução pede tradutor');
        if (m.texto_livre && m.texto_livre.url && !URL_OK(m.texto_livre.url)) r.E(q + ': texto livre só https');
        if (!VOZES.includes(m.voz)) r.E(q + ': voz de_dentro, de_fora ou neutra');
        if (!DATA.test(m.conferido_em || '')) r.E(q + ': conferido_em');
      } else if (k === 'videos') {
        if (!/^[A-Za-z0-9_-]{11}$/.test(m.yt || '')) r.E(q + ': yt com 11 caracteres');
        else {
          const ja = ytVisto.get(m.yt);
          if (ja && ja.lote === lote) r.E(q + ': o mesmo vídeo já tem ficha neste lote (' + ja.id + ')');
          else if (ja && !ja.lote) r.A(q + ': o mesmo vídeo já tem ficha em aprendiz/fonte/midias (' + ja.id + '): use aquele id');
          else if (ja) r.N(q + ': o mesmo vídeo também tem ficha no lote ' + ja.lote + ' (' + ja.id + '); a costura junta as duas');
          if (!ja) ytVisto.set(m.yt, { id: m.id, lote });
        }
        if (!str(m.titulo) || !str(m.canal) || !str(m.resumo, 20) || !str(m.por_que, 10)) r.E(q + ': título, canal, resumo e por que');
        if (m.titulo_original != null && !str(m.titulo_original)) r.E(q + ': titulo_original vazio');
        if (!int(m.de) || !int(m.ate) || !(m.de >= 0 && m.de < m.ate)) r.E(q + ': de < ate (segundos)');
        if (!DATA.test(m.oembed_em || '')) r.E(q + ': oembed_em (o oEmbed respondeu 200 nesse dia)');
        if (!VOZES.includes(m.voz)) r.E(q + ': voz de_dentro, de_fora ou neutra');
        if (!(m.reservas || []).every(x => /^[A-Za-z0-9_-]{11}$/.test(x) || (ID.test(x) && x.startsWith('v-')))) r.E(q + ': reservas são ids do YouTube ou de vídeo');
        varreTexto(m, r, q, { video: true, midia: true }); continue;
      } else if (k === 'imagens') {
        if (!/^[a-z0-9-]+$/.test(m.arquivo || '')) r.E(q + ': arquivo simples (sem extensão)');
        else {
          if (m.arquivo !== m.id) r.A(q + ': arquivo diferente do id (o costume é o mesmo nome)');
          imgComFicha.add(m.arquivo);
          const a640 = imgRasc.get(m.arquivo + '-640.webp'), a1280 = imgRasc.get(m.arquivo + '-1280.webp');
          const naFonte = T.imgFonte.has(m.arquivo + '-640.webp') && T.imgFonte.has(m.arquivo + '-1280.webp');
          if (!naFonte && (!a640 || !a1280)) r.E(q + ': faltam img/' + m.arquivo + '-640.webp e -1280.webp');
          if (a640 && a1280) {
            if (!a640.dim || !a1280.dim) r.E(q + ': os arquivos não são .webp que se leiam');
            else {
              if (a640.dim.w > 640 || a1280.dim.w > 1280) r.E(q + ': larguras passam de 640 e 1280 (' + a640.dim.w + ', ' + a1280.dim.w + ')');
              if (a640.dim.w > a1280.dim.w) r.E(q + ': a de 640 é maior que a de 1280');
              if (m.largura !== a1280.dim.w || m.altura !== a1280.dim.h) r.E(q + ': largura e altura da ficha (' + m.largura + '×' + m.altura + ') diferentes da de 1280 (' + a1280.dim.w + '×' + a1280.dim.h + ')');
            }
            if (a640.tam > 250000 || a1280.tam > 700000) r.E(q + ': arquivo grande demais (até 250 KB a de 640 e 700 KB a de 1280; está ' + Math.round(a640.tam / 1000) + ' e ' + Math.round(a1280.tam / 1000) + ' KB)');
            else if (a640.tam > 150000 || a1280.tam > 450000) r.A(q + ': arquivo pesado (meta: até 150 KB a de 640 e 450 KB a de 1280); baixe a qualidade');
          }
        }
        if (!int(m.largura) || !int(m.altura) || m.largura <= 0 || m.altura <= 0) r.E(q + ': largura e altura');
        if (!str(m.alt, 15) || !str(m.legenda) || !str(m.autor) || !URL_OK(m.pagina)) r.E(q + ': alt, legenda, autor e página https');
        if (!LICENCA_OK.test(m.licenca || '')) r.E(q + ': licença fora da lista (Domínio público, CC0, CC BY x.x, CC BY-SA x.x): ' + m.licenca);
        if (m.licenca_url && !URL_OK(m.licenca_url)) r.E(q + ': licenca_url https');
        if (!['commons', 'met', 'aic'].includes(m.origem)) r.E(q + ': origem commons, met ou aic (a v4 só aceita essas três)');
        if (m.origem === 'commons' && !/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(m.pagina || '')) r.E(q + ': página do arquivo no Commons (https://commons.wikimedia.org/wiki/File:...)');
        if (m.sem_figura != null && typeof m.sem_figura !== 'boolean') r.E(q + ': sem_figura é true ou false');
        if (grupoDoLote(lote) === 'G7' && typeof m.sem_figura !== 'boolean') r.E(q + ': no G7 toda imagem diz "sem_figura": true (sem figura humana) ou false');
        if (RE_PROFETA.test([m.alt, m.legenda, m.pagina].join(' ')) && m.sem_figura !== true) r.E(q + ': imagem ligada ao Profeta pede "sem_figura": true (caligrafia, arquitetura, mapa; nunca figura)');
        if (/cad[áa]ver|corpos? (mortos?|empilhados)|transe|tjurunga|churinga/i.test([m.alt, m.legenda].join(' '))) r.A(q + ': imagem de corpo, transe ou objeto restrito? (seção 5 do plano)');
        if (!DATA.test(m.conferido_em || '')) r.E(q + ': conferido_em');
      }
      varreTexto(m, r, q, { midia: true });
    }
  }
  if (!opc.lote && !so) for (const i of T.rasc.img) {
    const r = R(i.arquivo);
    const m = /^(.+)-(640|1280)\.webp$/.exec(i.nome);
    if (!m) r.E('nome de imagem fora do padrão <arquivo>-640.webp ou -1280.webp');
    else if (!imgComFicha.has(m[1])) r.E('imagem sem ficha (crédito) em midias/<lote>.json');
  }

  // ---- conexões ----
  const CON = new Map(T.conexoesFonte.filter(c => c && c.id).map(c => [c.id, { c, arquivo: null }]));
  const pares = new Map();
  const paresSoltos = new Map();    // o mesmo par, qualquer tipo
  for (const c of T.conexoesFonte) if (c && c.de) { pares.set([c.de, c.para].sort().join('|') + '|' + c.tipo, c.id); paresSoltos.set([c.de, c.para].sort().join('|'), c.id); }
  const semContato = c => [c.tipo, ...(c.tipos2 || [])].some(t => tiposCon[t] && tiposCon[t].sem_contato);
  for (const f of T.rasc.conexoes) {
    const lote = f.nome, vai = doLote(lote) && !so;
    const r = vai ? R(f.arquivo) : { E() {}, A() {}, N() {} };
    if (f.estranho) { r.E('arquivo que não é .json na pasta conexoes/'); continue; }
    if (f.erroLeitura) { r.E('JSON inválido: ' + f.erroLeitura); continue; }
    const d = f.d || {};
    if (!LOTE.test(lote) || d.v !== 1 || d.lote !== lote || !Array.isArray(d.conexoes)) r.E('o arquivo é { "v": 1, "lote": "' + lote + '", "conexoes": [...] }, com nome de lote');
    const g = grupoDoLote(lote);
    for (const c of Array.isArray(d.conexoes) ? d.conexoes : []) {
      const q = 'conexão ' + (c && c.id);
      if (!c || !new RegExp('^c-v4-' + lote + '-[a-z0-9][a-z0-9-]*$').test(c.id || '')) { r.E(q + ': id no formato c-v4-' + lote + '-<nome>'); continue; }
      if (CON.has(c.id)) { r.E(q + ': id repetido'); continue; }
      CON.set(c.id, { c, arquivo: f.arquivo });
      if (!existeNo(c.de) || !existeNo(c.para) || c.de === c.para) r.E(q + ': de e para são pontos diferentes que existem (nos.json, um remendo do rascunho ou a lista)');
      else if (![c.de, c.para].some(id => LISTA.get(id)?.g === g)) r.A(q + ': nenhuma das pontas é do ' + g + ' (cada grupo liga os seus pontos)');
      if (!tiposCon[c.tipo]) r.E(q + ': tipo desconhecido ' + c.tipo);
      if (c.tipos2 != null && !(Array.isArray(c.tipos2) && c.tipos2.every(t => tiposCon[t]))) r.E(q + ': tipos2');
      if (!['documentada', 'leitura'].includes(c.base)) r.E(q + ': base é documentada ou leitura');
      if (typeof c.dirigida !== 'boolean') r.E(q + ': dirigida é true ou false');
      if (!str(c.titulo) || !str(c.texto, 20)) r.E(q + ': título e texto');
      if (!GRAUS.includes(c.certeza)) r.E(q + ': certeza');
      if (c.certeza !== 'alta' && !str(c.ressalva, 8)) r.E(q + ': certeza ' + c.certeza + ' pede ressalva');
      if (c.base === 'leitura' && c.certeza === 'alta') r.E(q + ': leitura nunca é alta');
      if (c.base === 'leitura' && !str(c.de_quem)) r.E(q + ': leitura pede de_quem ("Leitura do Aprendiz", ou o estudioso)');
      if (c.base === 'documentada' && !(c.fonte && str(c.fonte.titulo) && URL_OK(c.fonte.url))) r.E(q + ': documentada pede fonte com título e url https');
      if (c.fonte && c.fonte.url && !URL_OK(c.fonte.url)) r.E(q + ': url só https');
      if (c.certeza === 'alta' && c.fonte && RE_WIKI.test(c.fonte.url || '')) r.E(q + ': alta com a Wikipedia como fonte: abra a fonte que ela cita, ou fique em media');
      if (semContato(c) && !/sem contato provado/i.test(c.texto || '')) r.E(q + ': ' + c.tipo + ' precisa dizer "sem contato provado" no texto');
      if (c.base === 'leitura' && !/sem contato provado|não há prova|sem prova/i.test(c.texto || '') && !semContato(c)) r.A(q + ': leitura do Aprendiz: diga no texto o que é parecido, o que é diferente e se houve contato');
      for (const p of c.passa_por || []) if (!existeNo(p)) r.E(q + ': passa_por cita ponto inexistente ' + p);
      if (c.rota != null && !(Array.isArray(c.rota) && c.rota.length >= 2 && c.rota.every(p => Array.isArray(p) && p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180))) r.E(q + ': rota é lista de [lat, lon]');
      if (c.aposta != null && !str(c.aposta, 8)) r.E(q + ': aposta é uma pergunta');
      const par = [c.de, c.para].sort().join('|') + '|' + c.tipo;
      const parSolto = [c.de, c.para].sort().join('|');
      if (pares.has(par)) r.E(q + ': duplicada (mesmo par e mesmo tipo que ' + pares.get(par) + '); fica a que veio primeiro (aprendiz/fonte, depois o grupo de número menor); cite aquela');
      else if (paresSoltos.has(parSolto)) r.A(q + ': o par ' + c.de + ' e ' + c.para + ' já tem a conexão ' + paresSoltos.get(parSolto) + ': um par, uma conexão (o segundo tipo vai em tipos2)');
      pares.set(par, c.id); if (!paresSoltos.has(parSolto)) paresSoltos.set(parSolto, c.id);
      varreTexto(c, r, q);
    }
    for (const fio of Array.isArray(d.fios) ? d.fios : []) r.A('fio ' + (fio && fio.id) + ': fios prontos são da frente de costura; descreva a ideia no texto de uma conexão');
  }

  // ---- afirmações, fontes, cartões, blocos: o mesmo jeito das unidades ----
  const conferePartes = (V, r, q, ctx) => {
    const ids = (lista, nome) => { const s = new Set(); for (const x of Array.isArray(lista) ? lista : []) { if (!x || !ID.test(x.id || '')) r.E(q + ': ' + nome + ' sem id simples'); else if (s.has(x.id)) r.E(q + ': ' + nome + ' com id repetido ' + x.id); else s.add(x.id); } return s; };
    const fontes = ids(V.fontes, 'fonte'), afirm = ids(V.afirmacoes, 'afirmação'), princ = ids(V.principios, 'princípio'), debs = ids(V.debates, 'debate');
    ids(V.cartoes, 'cartão');
    const fonteTipo = new Map((V.fontes || []).map(f => [f && f.id, f && f.tipo]));
    const fonteUrl = new Map((V.fontes || []).map(f => [f && f.id, (f && f.url) || '']));
    for (const f of Array.isArray(V.fontes) ? V.fontes : []) {
      if (!f) continue;
      if (!str(f.titulo) || !TIPOS_FONTE.includes(f.tipo)) r.E(q + ': fonte ' + f.id + ' com título e tipo (' + TIPOS_FONTE.join(', ') + ')');
      if (f.url != null && f.url !== '' && !URL_OK(f.url)) r.E(q + ': fonte ' + f.id + ' só https');
      if (!f.url) r.A(q + ': fonte ' + f.id + ' sem endereço (quem lê não consegue abrir)');
      if (!DATA.test(f.visto_em || '')) r.E(q + ': fonte ' + f.id + ' sem visto_em');
      else if (f.visto_em > HOJE) r.E(q + ': fonte ' + f.id + ' com visto_em no futuro');
    }
    for (const a of Array.isArray(V.afirmacoes) ? V.afirmacoes : []) {
      if (!a) continue;
      const qa = q + ': afirmação ' + a.id;
      if (!TIPOS_AFIRMACAO.includes(a.tipo)) r.E(qa + ': tipo é fato, leitura, tradicao ou disputa');
      if (!str(a.texto, 10)) r.E(qa + ': texto');
      if (!fontes.has(a.fonte)) r.E(qa + ': fonte que não está em "fontes"');
      if (!GRAUS.includes(a.certeza)) r.E(qa + ': certeza');
      if (a.certeza !== 'alta' && !str(a.ressalva, 8)) r.E(qa + ': certeza ' + a.certeza + ' pede ressalva');
      if (a.certeza === 'alta' && fontes.has(a.fonte) && !fonteUrl.get(a.fonte)) r.E(qa + ': alta pede uma fonte que se possa abrir (com url)');
      if (a.certeza === 'alta' && [a.fonte, ...(Array.isArray(a.lados) ? a.lados.map(l => l && l.fonte) : [])].some(id => RE_WIKI.test(fonteUrl.get(id) || ''))) r.E(qa + ': alta com a Wikipedia como fonte: abra a fonte que ela cita, ou fique em media');
      if (a.certeza === 'baixa') { r.A(qa + ': certeza baixa: de preferência, nem entra'); if (!/de mem[óo]ria/i.test(a.ressalva || '')) r.E(qa + ': baixa leva a ressalva "de memória, sem fonte conferida"'); }
      if (['leitura', 'tradicao', 'disputa'].includes(a.tipo) && !str(a.de_quem)) r.E(qa + ': ' + a.tipo + ' pede de_quem (quem lê, que tradição conta, que versão)');
      if (a.tipo === 'disputa' && !(Array.isArray(a.lados) && a.lados.length >= 2 && a.lados.every(l => str(l.texto) && str(l.de_quem) && fontes.has(l.fonte)))) r.E(qa + ': disputa pede 2 lados ou mais, cada um com texto, de_quem e fonte');
      if (a.certeza !== 'baixa' && !DATA.test(a.conferido_em || '')) r.E(qa + ': conferido_em');
      if (DATA.test(a.conferido_em || '') && a.conferido_em > HOJE) r.E(qa + ': conferido_em no futuro');
    }
    for (const l of Array.isArray(V.lentes) ? V.lentes : []) {
      const ql = q + ': lente ' + (l && l.id);
      if (!l || !lentesBase.includes(l.id)) { r.E(ql + ': id fora das seis lentes'); continue; }
      if (!str(l.diz, 20) || !str(l.quem) || !str(l.objecao, 10)) r.E(ql + ': diz, quem e objeção');
      if (!fontes.has(l.fonte)) r.E(ql + ': fonte que não está em "fontes"');
      if (!GRAUS.includes(l.certeza) || (l.certeza !== 'alta' && !str(l.ressalva, 8))) r.E(ql + ': certeza e ressalva');
    }
    if (Array.isArray(V.lentes) && V.lentes.length && V.lentes[0].id !== 'tradicao' && ctx.fe) r.E(q + ': em fé, a primeira lente é a da tradição');
    for (const p of Array.isArray(V.principios) ? V.principios : []) if (!str(p.texto) || !str(p.origem) || !str(p.objecao, 10)) r.E(q + ': princípio ' + p.id + ' com texto, origem e objeção');
    for (const d of Array.isArray(V.debates) ? V.debates : []) {
      if (!(d.filme ? MID.filmes.has(d.filme) : d.livro ? MID.livros.has(d.livro) : false)) r.E(q + ': debate ' + d.id + ' sobre um filme ou livro que existe');
      if (!str(d.antes) || !Array.isArray(d.depois) || d.depois.length !== 3 || !d.depois.every(x => str(x))) r.E(q + ': debate ' + d.id + ' com "antes" e três "depois"');
      if (!Array.isArray(d.posicoes) || d.posicoes.length !== 2 || !d.posicoes.every(p => str(p.titulo) && str(p.argumento, 20))) r.E(q + ': debate ' + d.id + ' com duas posições');
      if (d.principio != null && !princ.has(d.principio)) r.E(q + ': debate ' + d.id + ' com princípio inexistente');
    }
    return { fontes, afirm, princ, debs, fonteTipo, fonteUrl };
  };

  /** confere os args de uma peça; devolve as afirmações e blocos citados */
  const confereArgs = (b, r, qb, P, blocoIds) => {
    const citadas = [];
    if (b.args != null && (typeof b.args !== 'object' || Array.isArray(b.args))) { r.E(qb + ': args é objeto'); return citadas; }
    const cf = (v, rot, ok) => { for (const x of [].concat(v)) if (!ok(x)) r.E(qb + ': args.' + rot + ' inexistente: ' + x); };
    const anda = o => {
      if (!o || typeof o !== 'object') return;
      for (const [k, v] of Object.entries(o)) {
        if (k === 'fonte' || k === 'fontes') cf(v, k, x => P.fontes.has(x));
        else if (k === 'no' || k === 'nos') cf(v, k, x => existeNo(x));
        else if (k === 'conexao' || k === 'conexoes') cf(v, k, x => CON.has(x));
        else if (k === 'afirma') { cf(v, k, x => P.afirm.has(x)); citadas.push(...[].concat(v)); }
        else if (k === 'img') { cf(v, k, x => MID.imagens.has(x)); for (const x of [].concat(v)) if (P.semFigura && MID.imagens.has(x) && MID.imagens.get(x).m.sem_figura !== true) r.E(qb + ': neste ponto a imagem ' + x + ' só entra com "sem_figura": true'); }
        else if (k === 'bloco' || k === 'blocos') cf(v, k, x => blocoIds.has(x));
        else if (typeof v === 'object') anda(v);
      }
    };
    anda(b.args);
    const a = b.args || {};
    const af = id => (P.lista.afirmacoes || []).find(x => x.id === id);
    if (b.peca === 'cinco-cenas') {
      if (!Array.isArray(a.cenas) || a.cenas.length !== 5 || !a.cenas.every(c => c && str(c.bloco) && str(c.titulo) && c.titulo.length <= 40)) r.E(qb + ': cinco-cenas pede args.cenas com 5 itens { bloco, titulo (até 40 letras), img? }');
    } else if (b.peca === 'quem-e-quem') {
      if (!Array.isArray(a.pessoas) || a.pessoas.length < 2 || a.pessoas.length > 16 || !a.pessoas.every(p => p && str(p.nome) && str(p.linha) && p.linha.length <= 140)) r.E(qb + ': quem-e-quem pede args.pessoas com 2 a 16 itens { nome, linha (até 140 letras), outros_nomes?, no?, afirma? }');
      else for (const p of a.pessoas) if (!String(b.descricao || '').includes(p.nome)) r.E(qb + ': a descrição (o texto gêmeo) não cita ' + p.nome);
    } else if (b.peca === 'uma-linha-por-povo') {
      if (!str(a.pergunta) || !Array.isArray(a.linhas) || a.linhas.length < 2 || a.linhas.length > 12) r.E(qb + ': uma-linha-por-povo pede args.pergunta e args.linhas com 2 a 12 itens');
      for (const l of Array.isArray(a.linhas) ? a.linhas : []) {
        if (!l || !str(l.povo) || !str(l.afirma) || !['provado', 'leitura', 'nao-se-sabe'].includes(l.contato)) { r.E(qb + ': linha { povo, afirma, contato (provado | leitura | nao-se-sabe), no?, parecido?, diferente?, conexao? }'); continue; }
        const x = af(l.afirma); if (x && x.tipo !== 'tradicao') r.E(qb + ': a linha de ' + l.povo + ' começa pela voz de dentro: afirmação do tipo tradicao');
        if (l.contato === 'provado' && !l.conexao) r.E(qb + ': linha de ' + l.povo + ' com contato provado aponta a conexão documentada');
      }
    } else if (b.peca === 'linha-do-episodio') {
      if (!int(a.de) || !int(a.ate) || a.de > a.ate || !Array.isArray(a.marcos) || a.marcos.length < 3 || a.marcos.length > 12) r.E(qb + ': linha-do-episodio pede args.de, args.ate (anos) e 3 a 12 marcos');
      let ant = -Infinity;
      for (const m of Array.isArray(a.marcos) ? a.marcos : []) {
        if (!m || !int(m.ano) || !str(m.titulo) || m.titulo.length > 60) { r.E(qb + ': marco { ano, titulo (até 60 letras), data?, afirma?, no? }'); continue; }
        if (m.ano < ant) r.E(qb + ': marcos em ordem de data'); ant = m.ano;
        if (int(a.de) && int(a.ate) && (m.ano < a.de || m.ano > a.ate)) r.E(qb + ': marco ' + m.ano + ' fora de de..ate');
      }
      for (const l of Array.isArray(a.lados) ? a.lados : []) if (!str(l.titulo) || !Array.isArray(l.afirma) || !l.afirma.length) r.E(qb + ': lado { titulo, afirma: [ids] }');
    }
    return citadas;
  };

  /** confere blocos de uma lista; devolve o que usam */
  const confereBlocos = (blocos, r, q, P, uso, permitidos, blocoIds) => {
    for (const b of Array.isArray(blocos) ? blocos : []) {
      const qb = q + ' bloco ' + (b && (b.id || b.t));
      if (!b || !permitidos.includes(b.t)) { r.E(qb + ': tipo de bloco fora dos aceitos aqui (' + permitidos.join(', ') + ')'); continue; }
      switch (b.t) {
        case 'texto':
          if (!Array.isArray(b.texto) || !b.texto.length || !b.texto.every(p => str(p))) r.E(qb + ': texto é lista de parágrafos');
          if (!Array.isArray(b.afirma) || !b.afirma.length) r.E(qb + ': todo bloco de texto se apoia em afirmações (afirma: [ids])');
          for (const a of b.afirma || []) { if (!P.afirm.has(a)) r.E(qb + ': afirmação inexistente ' + a); uso.afirmacoes.push(a); }
          if (b.margem) {
            for (const n of b.margem.ao_mesmo_tempo || []) if (!existeNo(n)) r.E(qb + ': margem cita ponto inexistente ' + n);
            for (const c of b.margem.fios || []) if (!CON.has(c)) r.E(qb + ': margem cita conexão inexistente ' + c);
          }
          break;
        case 'foto': case 'olhe':
          if (!MID.imagens.has(b.img)) r.E(qb + ': imagem inexistente ' + b.img);
          else {
            uso.imagens.add(b.img);
            const m = MID.imagens.get(b.img).m;
            if (uso.semFigura && m.sem_figura !== true) r.E(qb + ': neste ponto a imagem só entra com "sem_figura": true (nenhuma figura do Profeta)');
          }
          if (b.t === 'olhe' && (!Array.isArray(b.pontos) || !b.pontos.length || !b.pontos.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 && str(p.titulo) && str(p.texto)))) r.E(qb + ': pontos com x e y de 0 a 1, título e texto');
          break;
        case 'peca':
          if (!ID.test(b.peca || '')) { r.E(qb + ': nome de peça simples'); break; }
          if (!T.pecasFonte.has(b.peca) && !PECAS_NOVAS.includes(b.peca)) r.E(qb + ': peça desconhecida ' + b.peca + ' (as que existem em aprendiz/pecas/ e as novas: ' + PECAS_NOVAS.join(', ') + ')');
          uso.afirmacoes.push(...confereArgs(b, r, qb, P, blocoIds));
          if (!str(b.descricao, 20)) r.E(qb + ': descrição para quem não vê o desenho');
          uso.pecas.push(b.peca);
          break;
        case 'citacao':
          if (!str(b.texto) || !str(b.obra) || !str(b.onde)) r.E(qb + ': citação com texto, obra e onde');
          if (!P.fontes.has(b.fonte)) r.E(qb + ': citação com fonte do verbete');
          break;
        case 'video': if (!MID.videos.has(b.video)) r.E(qb + ': vídeo inexistente ' + b.video); break;
        case 'filme': if (!MID.filmes.has(b.filme)) r.E(qb + ': filme inexistente ' + b.filme); break;
        case 'livro': if (!MID.livros.has(b.livro)) r.E(qb + ': livro inexistente ' + b.livro); break;
        case 'lentes': if (!(P.lista.lentes || []).length) r.E(qb + ': bloco de lentes sem "lentes"'); break;
        case 'debate': if (!P.debs.has(b.debate)) r.E(qb + ': debate inexistente ' + b.debate); break;
        case 'fios':
          if (permitidos === BLOCOS_VERBETE && !(Array.isArray(b.conexoes) && b.conexoes.length)) r.E(qb + ': no verbete, o bloco fios lista as conexões (as outras já aparecem em "Daqui para onde")');
          for (const c of b.conexoes || []) if (!CON.has(c)) r.E(qb + ': conexão inexistente ' + c);
          break;
        case 'verbete': if (!VERB.has(b.no) || !(VERB.get(b.no).secoes || []).some(s => s.id === b.secao)) r.E(qb + ': verbete ' + b.no + ' sem a seção ' + b.secao); break;
        default: break;
      }
    }
  };

  // ---- verbetes ----
  const VERB = new Map();
  for (const f of T.rasc.verbetes) if (f.d && f.d.no) VERB.set(f.d.no, f.d);
  const contagens = { verbetes: { completo: 0, curto: 0 }, afirmacoes: 0, cartoes: 0, nos: 0, conexoes: 0, imagens: 0 };
  const cartaoIds = new Map();
  for (const f of T.rasc.verbetes) {
    const V = f.d || {};
    const vai = (!opc.lote || V.lote === opc.lote) && (!so || so.has(f.nome));
    if (!vai) continue;
    const r = R(f.arquivo), q = 'verbete ' + f.nome;
    if (f.estranho) { r.E('arquivo que não é .json na pasta verbetes/'); continue; }
    if (f.erroLeitura) { r.E('JSON inválido: ' + f.erroLeitura); continue; }
    if (V.v !== 1) r.E(q + ': v 1');
    if (V.no !== f.nome) r.E(q + ': "no" igual ao nome do arquivo');
    const li = LISTA.get(V.no);
    if (!LOTE.test(V.lote || '')) r.E(q + ': lote no formato g01a, g08c, g01-exemplo');
    if (!li) r.E(q + ': o ponto não está na lista');
    else if (li.g !== grupoDoLote(V.lote)) r.E(q + ': o ponto é do ' + li.g + ', não do lote ' + V.lote);
    const n = noFinal(V.no);
    if (!n) r.E(q + ': o ponto precisa do nó num remendo do lote (nos/' + V.lote + '.json)');
    else if (n.estado !== 'aberto') r.E(q + ': o nó ainda é esqueleto: abra-o no remendo do lote');
    const M = MOLDES[V.molde];
    if (!M) { r.E(q + ': molde desconhecido ' + V.molde + ' (' + Object.keys(MOLDES).join(', ') + ')'); continue; }
    if (n && !M.tipos.includes(n.tipo)) r.A(q + ': molde ' + V.molde + ' com nó do tipo ' + n.tipo + ' (combina com ' + M.tipos.join(', ') + ')');
    const TM = TAMANHOS[V.tamanho];
    if (!TM) { r.E(q + ': tamanho completo ou curto (resumo não tem arquivo de verbete)'); continue; }
    contagens.verbetes[V.tamanho]++;
    if (li && ({ E: 'completo', I: 'curto' }[li.f] || 'resumo') !== V.tamanho) r.A(q + ': a faixa ' + li.f + ' pede ' + ({ E: 'completo', I: 'curto', B: 'só o resumo no nó, sem verbete' }[li.f]));
    const fe = ['cosmovisao', 'deus'].includes(V.molde);
    if (fe && !FE_HOJE.includes(V.fe_hoje)) r.E(q + ': fe_hoje é viva, refeita ou extinta (molde ' + V.molde + ')');
    if (!fe && V.fe_hoje != null && !FE_HOJE.includes(V.fe_hoje)) r.E(q + ': fe_hoje é viva, refeita, extinta ou fica fora');
    const viva = V.fe_hoje === 'viva', refeita = V.fe_hoje === 'refeita';
    if (!Array.isArray(V.nomes) || !V.nomes.every(x => str(x) && x.length <= 60)) r.E(q + ': nomes é lista de nomes e grafias (até 60 letras cada)');
    else {
      const vistosN = new Set(n ? [normaliza(n.titulo), normaliza(n.curto)] : []);
      for (const x of V.nomes) { const k = normaliza(x); if (!k || vistosN.has(k)) r.E(q + ': nome "' + x + '" repete o título, o curto ou outro nome (a busca já ignora acento e caixa)'); vistosN.add(k); }
    }
    if (Array.isArray(V.nomes) && V.nomes.length > 12) r.A(q + ': mais de 12 nomes (' + V.nomes.length + '): fique com os que alguém digitaria para buscar');
    else if (!V.nomes.length && ['deus', 'historia', 'pessoa', 'povo', 'cosmovisao'].includes(V.molde)) r.A(q + ': nomes vazio: ponha os outros nomes e grafias (a busca acha por eles)');
    if (!Array.isArray(V.perguntas) || !V.perguntas.every(p => perguntas.has(p)) || V.perguntas.length > 3) r.E(q + ': perguntas são 1 a 3 ids de base.json');
    else if (!V.perguntas.length) r.A(q + ': nenhuma pergunta de base.json');
    if (!(V.revisao_externa === null || (V.revisao_externa && typeof V.revisao_externa.pendente === 'boolean' && str(V.revisao_externa.texto)))) r.E(q + ': revisao_externa é null ou { pendente, texto }');
    else if (V.revisao_externa && V.revisao_externa.pendente && !/^Ainda não lida por .+\.$/.test(V.revisao_externa.texto)) r.E(q + ': o selo diz "Ainda não lida por <quem>." (com ponto final)');
    if ((viva && fe) || V.molde === 'povo') if (!V.revisao_externa) r.E(q + ': ' + (V.molde === 'povo' ? 'povo' : 'fé viva') + ' sai com o selo { "pendente": true, "texto": "Ainda não lida por ..." }');
    if (li && li.g === 'G11' && n && n.dominio === 'fe' && !/^africa/.test(n.regiao || '') && !(V.revisao_externa && /terreiro/.test(V.revisao_externa.texto || ''))) r.A(q + ': no G11 afro-brasileiro o selo é "Ainda não lida por alguém de terreiro." (se o ponto for da África, diga o leitor certo)');

    const P = { ...conferePartes(V, r, q, { fe: fe && (viva || refeita) }), lista: V, semFigura: SEM_FIGURA.includes(V.no) };
    contagens.afirmacoes += (V.afirmacoes || []).length; contagens.cartoes += (V.cartoes || []).length;

    // seções
    const ordem = M.secoes.map(s => s[0]);
    const secs = Array.isArray(V.secoes) ? V.secoes : [];
    if (!secs.length) r.E(q + ': secoes vazia');
    const vistos = [];
    for (const s of secs) {
      if (!s || !ordem.includes(s.id)) { r.E(q + ': seção ' + (s && s.id) + ' fora do molde ' + V.molde + ' (' + ordem.join(', ') + ')'); continue; }
      if (vistos.includes(s.id)) r.E(q + ': seção ' + s.id + ' repetida');
      if (vistos.length && ordem.indexOf(s.id) < ordem.indexOf(vistos[vistos.length - 1])) r.E(q + ': seção ' + s.id + ' fora da ordem do molde');
      vistos.push(s.id);
      const tituloMolde = (M.secoes.find(x => x[0] === s.id) || [])[1];
      if (s.titulo !== tituloMolde) r.E(q + ': seção ' + s.id + ' tem o título fixo do molde: "' + tituloMolde + '" (dois verbetes do mesmo molde se leem lado a lado)');
      if (!Array.isArray(s.blocos) || !s.blocos.length) r.E(q + ': seção ' + s.id + ' sem blocos');
    }
    const tem = id => vistos.includes(id);
    if (V.tamanho === 'completo') { for (const id of ordem) if (!tem(id)) r.E(q + ': completo tem todas as seções do molde; falta ' + id); }
    else {
      const miolo = [...M.miolo, ...(fe && (viva || refeita) && !M.miolo.includes('hoje') ? ['hoje'] : [])];
      for (const id of miolo) if (!tem(id)) r.E(q + ': curto sempre tem ' + id + ' (o miolo do molde ' + V.molde + ': ' + miolo.join(', ') + ')');
      for (const id of vistos) if (!miolo.includes(id) && !M.escolha.includes(id)) r.E(q + ': no curto, a seção ' + id + ' não entra (além do miolo, só ' + (M.escolha.join(', ') || 'nenhuma') + ')');
      if (vistos.length < TM.secoes[0] || vistos.length > TM.secoes[1]) r.E(q + ': curto tem 3 ou 4 seções (' + vistos.length + ')');
    }
    if (fe && (viva || refeita) && !tem('hoje')) r.E(q + ': fé ' + V.fe_hoje + ' tem a seção hoje, no presente');

    // blocos
    const blocoIds = new Set(), blocoSecao = new Map();
    for (const s of secs) for (const b of (s && Array.isArray(s.blocos)) ? s.blocos : []) if (b && b.id != null) {
      if (!ID.test(b.id)) r.E(q + ': bloco com id fora do padrão ' + b.id);
      else if (blocoIds.has(b.id)) r.E(q + ': bloco com id repetido ' + b.id);
      blocoIds.add(b.id); blocoSecao.set(b.id, s.id);
    }
    const uso = { afirmacoes: [], imagens: new Set(), pecas: [], semFigura: SEM_FIGURA.includes(V.no) };
    const leitura = [];   // afirmações na ordem de leitura
    for (const s of secs) {
      if (!s || !ordem.includes(s.id)) continue;
      for (const b of Array.isArray(s.blocos) ? s.blocos : []) if (b && b.t === 'texto' && !b.id) r.E(q + ': ' + s.id + ': bloco de texto sem id (o progresso e as notas dependem dele)');
      const antes = uso.afirmacoes.length;
      confereBlocos(s.blocos, r, q + ': ' + s.id, P, uso, BLOCOS_VERBETE, blocoIds);
      const daSecao = uso.afirmacoes.slice(antes);
      leitura.push(...daSecao);
      const tiposDa = daSecao.map(id => (V.afirmacoes || []).find(a => a.id === id)).filter(Boolean);
      // regras por seção
      if (V.molde === 'historia' && s.id === 'cinco-cenas') {
        const textos = s.blocos.filter(b => b && b.t === 'texto');
        if (textos.length !== 5) r.E(q + ': cinco-cenas tem exatamente 5 blocos de texto, um por cena (' + textos.length + ')');
        for (const b of textos) {
          const letras = (b.texto || []).join(' ').length;
          if (letras > 700) r.A(q + ': cena ' + b.id + ' com ' + letras + ' letras (cena curta: até 700)');
          const as = (b.afirma || []).map(id => (V.afirmacoes || []).find(a => a.id === id)).filter(Boolean);
          if (n && n.tipo === 'historia') { if (!as.some(a => a.tipo === 'tradicao')) r.E(q + ': cena ' + b.id + ' de uma história contada (tipo historia) se apoia numa afirmação tradicao, com a versão em de_quem'); }
          else if (!as.some(a => a.tipo === 'tradicao' || (a.tipo === 'fato' && P.fonteTipo.get(a.fonte) === 'primaria'))) r.E(q + ': cena ' + b.id + ' se apoia numa afirmação tradicao (mito, com a versão em de_quem) ou num fato cuja fonte é a própria obra (primaria)');
        }
        const pc = s.blocos.find(b => b && b.t === 'peca' && b.peca === 'cinco-cenas');
        if (pc && pc.args && Array.isArray(pc.args.cenas) && pc.args.cenas.some(c => blocoSecao.get(c.bloco) !== 'cinco-cenas')) r.E(q + ': a peça cinco-cenas aponta os blocos de texto desta seção');
      }
      if (V.molde === 'deus' && s.id === 'historias' && !tiposDa.some(a => a.tipo === 'tradicao')) r.E(q + ': em "Histórias em que aparece", o enredo é "a tradição conta" (afirmação tradicao, com a fonte antiga)');
      if (V.molde === 'episodio' && s.id === 'quem-conta' && !(tiposDa.some(a => a.tipo === 'disputa') || new Set(tiposDa.map(a => a.de_quem || a.fonte)).size >= 2)) r.E(q + ': "Quem conta" traz os dois lados: uma disputa, ou afirmações de dois lados (de_quem ou fonte diferentes)');
      if (V.molde === 'convergencia' && s.id === 'uma-linha-por-povo' && !s.blocos.some(b => b && b.t === 'peca' && b.peca === 'uma-linha-por-povo') && s.blocos.filter(b => b && b.t === 'texto').length < 2) r.E(q + ': "Uma linha por povo" usa a peça uma-linha-por-povo ou 2 blocos de texto ou mais');
      if ((V.molde === 'povo' || (fe && (viva || refeita))) && s.id === 'hoje' && !daSecao.length) r.E(q + ': a seção hoje se apoia em afirmações (no presente)');
      if (V.molde === 'historia' && s.id === 'quem-e-quem' && !s.blocos.some(b => b && ((b.t === 'peca' && b.peca === 'quem-e-quem') || b.t === 'texto'))) r.E(q + ': "Quem é quem" usa a peça quem-e-quem (com a descrição citando todos) ou um bloco de texto');
    }
    // voz de dentro primeiro
    const tipoDe = id => (V.afirmacoes || []).find(a => a.id === id)?.tipo;
    if (fe && viva) {
      const iT = leitura.findIndex(id => tipoDe(id) === 'tradicao'), iL = leitura.findIndex(id => tipoDe(id) === 'leitura');
      if (iT < 0) r.E(q + ': fé viva: o verbete abre com a voz de dentro (uma afirmação tradicao, com fonte de dentro)');
      else if (iL >= 0 && iL < iT) r.E(q + ': fé viva: a primeira tradicao vem antes da primeira leitura, na ordem de leitura');
    }
    if (V.no === 'yeshua' && !['tradicao', 'fato', 'disputa'].every(t => (V.afirmacoes || []).some(a => a.tipo === t))) r.E(q + ': yeshua tem o que é fé (tradicao), o consenso dos historiadores (fato) e o resto (disputa)');
    // afirmações usadas
    const usadas = new Set(uso.afirmacoes);
    for (const a of V.afirmacoes || []) if (a && a.id && !usadas.has(a.id)) r.A(q + ': afirmação ' + a.id + ' não aparece em nenhum bloco (afirma) nem em args.afirma');
    // contagens
    const nA = (V.afirmacoes || []).length, nC = (V.cartoes || []).length, nI = uso.imagens.size;
    if (nA < TM.afirmacoes[0] || nA > TM.afirmacoes[1]) r.E(q + ': ' + V.tamanho + ' tem ' + TM.afirmacoes.join(' a ') + ' afirmações (' + nA + ')');
    if (nC < TM.cartoes[0] || nC > TM.cartoes[1]) r.E(q + ': ' + V.tamanho + ' tem ' + TM.cartoes.join(' a ') + ' cartões (' + nC + ')');
    const genericas = uso.pecas.filter(p => T.pecasFonte.has(p) && !PECAS_NOVAS.includes(p));
    if (V.tamanho === 'completo') {
      if (nI === 0) { if (!(str(V.sem_imagem, 10) && genericas.length)) r.E(q + ': completo tem 1 ou 2 imagens; sem imagem livre, "sem_imagem" (o motivo) e uma peça genérica que já exista (mapa-mundo, linha-local, dois-lados...)'); }
      else if (nI > TM.imagens[1]) r.A(q + ': mais de 2 imagens (' + nI + ')');
      if (!uso.pecas.length) r.A(q + ': completo pede uma peça (mapa local, linha do tempo, dois lados ou uma das novas)');
    } else if (nI > 1) r.A(q + ': curto tem no máximo 1 imagem (' + nI + ')');
    if (V.sem_imagem != null && nI > 0) r.A(q + ': tem imagem e "sem_imagem"');
    contagens.imagens += nI;
    // cartões
    for (const k of Array.isArray(V.cartoes) ? V.cartoes : []) {
      if (!k) continue;
      const qk = q + ': cartão ' + k.id;
      if (!new RegExp('^v-' + V.no + '-c\\d+$').test(k.id || '')) r.E(qk + ': id v-' + V.no + '-c<n> (nunca muda depois de publicado)');
      if (cartaoIds.has(k.id)) r.E(qk + ': id repetido em ' + cartaoIds.get(k.id)); cartaoIds.set(k.id, f.arquivo);
      if (!TIPOS_CARTAO_V.includes(k.tipo)) { r.E(qk + ': tipo ' + TIPOS_CARTAO_V.join(', ')); continue; }
      if (k.tipo === 'pergunta' && (!str(k.frente) || !str(k.verso))) r.E(qk + ': frente e verso');
      if (k.tipo === 'onde' && (!str(k.frente) || !existeNo(k.no))) r.E(qk + ': frente e ponto');
      if (k.tipo === 'conexao' && !CON.has(k.conexao)) r.E(qk + ': conexão inexistente');
      if (k.tipo === 'principio' && !P.princ.has(k.principio)) r.E(qk + ': princípio inexistente');
      if (k.img != null && !MID.imagens.has(k.img)) r.E(qk + ': imagem inexistente');
      else if (k.img != null && P.semFigura && MID.imagens.get(k.img).m.sem_figura !== true) r.E(qk + ': neste ponto a imagem do cartão só entra com "sem_figura": true');
    }
    // vozes
    const vz = Array.isArray(V.vozes) ? V.vozes : (V.vozes == null ? [] : (r.E(q + ': vozes é lista'), []));
    let ultimo = -1;
    for (const v of vz) {
      const qv = q + ': voz ' + (v && v.papel);
      if (!v || !PAPEIS_VOZ.includes(v.papel)) { r.E(qv + ': papel de_dentro, ao_publico ou de_fora'); continue; }
      const i = PAPEIS_VOZ.indexOf(v.papel); if (i < ultimo) r.E(qv + ': ordem: de dentro, a que leva ao público, de fora'); ultimo = i;
      const qts = ['video', 'livro', 'texto'].filter(k => v[k] != null);
      if (qts.length !== 1) { r.E(qv + ': uma coisa só: video, livro ou texto'); continue; }
      if (v.video != null) { if (!MID.videos.has(v.video)) r.E(qv + ': vídeo inexistente ' + v.video); else { const m = MID.videos.get(v.video).m; if ((v.papel === 'de_dentro' && m.voz !== 'de_dentro') || (v.papel === 'de_fora' && m.voz === 'de_dentro')) r.A(qv + ': a ficha do vídeo diz voz ' + m.voz); } }
      if (v.livro != null && !MID.livros.has(v.livro)) r.E(qv + ': livro inexistente ' + v.livro);
      if (v.texto != null && !(str(v.texto.titulo) && str(v.texto.autor) && URL_OK(v.texto.url) && DATA.test(v.texto.visto_em || ''))) r.E(qv + ': texto { titulo, autor, url https, visto_em }');
      if (!str(v.por_que, 10)) r.E(qv + ': por_que (por que ouvir esta voz)');
    }
    {
      const d = vz.some(v => v && v.papel === 'de_dentro'), fo = vz.some(v => v && v.papel === 'de_fora');
      if (fe && (viva || refeita)) { if (vz.length && !(d && fo)) r.E(q + ': em fé viva ou refeita, vozes fica vazia ou tem pelo menos uma de dentro e uma de fora (a que leva ao público não substitui nenhuma das duas)'); }
      else if (d && !fo) r.E(q + ': a voz de dentro só entra com uma de fora (escola com doutrina, tradição, autor sobre a própria obra)');
    }
    // ver e ler
    const vl = Array.isArray(V.ver_e_ler) ? V.ver_e_ler : (r.E(q + ': ver_e_ler é lista'), []);
    for (const x of vl) {
      const qx = q + ': ver_e_ler';
      const qts = ['filme', 'livro', 'video', 'site'].filter(k => x && x[k] != null);
      if (qts.length !== 1) { r.E(qx + ': cada item tem uma coisa só: filme, livro, video ou site'); continue; }
      if (x.filme && !MID.filmes.has(x.filme)) r.E(qx + ': filme inexistente ' + x.filme);
      if (x.livro && !MID.livros.has(x.livro)) r.E(qx + ': livro inexistente ' + x.livro);
      if (x.video && !MID.videos.has(x.video)) r.E(qx + ': vídeo inexistente ' + x.video);
      if (x.site && !(str(x.site.titulo) && URL_OK(x.site.url) && DATA.test(x.site.visto_em || ''))) r.E(qx + ': site { titulo, url https, visto_em }');
      if (!str(x.por_que, 10)) r.E(qx + ': por_que');
    }
    if (vl.length < TM.ver_e_ler[0] || vl.length > TM.ver_e_ler[1]) (V.tamanho === 'completo' ? r.E : r.A)(q + ': ' + V.tamanho + ' tem ' + TM.ver_e_ler.join(' a ') + ' itens em ver_e_ler (' + vl.length + ')');
    // campos
    const CAMPOS_V = ['v', 'no', 'lote', 'molde', 'tamanho', 'fe_hoje', 'nomes', 'secoes', 'afirmacoes', 'cartoes', 'vozes', 'ver_e_ler', 'perguntas', 'revisao_externa', 'fontes', 'lentes', 'principios', 'debates', 'sem_imagem', 'sobre'];
    for (const k of Object.keys(V)) if (!CAMPOS_V.includes(k)) r.A(q + ': campo desconhecido ' + k);
    varreTexto(V, r, q, { viva: fe && viva });
  }

  // ---- unidades novas (o esquema das unidades; a validação inteira é a do gerador, na costura) ----
  for (const f of T.rasc.unidades) {
    const U = f.d || {};
    if ((opc.lote && U.lote !== opc.lote) || so) continue;
    const r = R(f.arquivo), q = 'unidade ' + f.nome;
    if (f.estranho) { r.E('arquivo que não é .json na pasta u/'); continue; }
    if (f.erroLeitura) { r.E('JSON inválido: ' + f.erroLeitura); continue; }
    if (U.id !== f.nome || !/^u\d{2}-[a-z0-9-]+$/.test(U.id || '')) r.E(q + ': id igual ao nome do arquivo, no formato u00-nome');
    if (U.v !== 1 || !int(U.n) || !str(U.titulo) || !str(U.pergunta) || !Array.isArray(U.sessoes)) r.E(q + ': v 1, n, título, pergunta e sessões (o esquema de aprendiz/fonte/u/)');
    if (U.lote != null && !LOTE.test(U.lote)) r.E(q + ': lote no formato g01a');
    for (const id of U.nos || []) if (!existeNo(id)) r.E(q + ': ponto inexistente ' + id);
    const P = { ...conferePartes(U, r, q, { fe: U.dominio === 'fe' }), lista: U };
    const blocoIds = new Set();
    for (const s of U.sessoes || []) for (const b of s.blocos || []) if (b && b.id) blocoIds.add(b.id);
    const uso = { afirmacoes: [], imagens: new Set(), pecas: [], semFigura: false };
    for (const s of U.sessoes || []) confereBlocos(s.blocos, r, q + ': ' + s.id, P, uso, [...BLOCOS_VERBETE, 'aposta', 'jogo', 'exercicio', 'enquanto', 'verbete'], blocoIds);
    for (const k of U.cartoes || []) if (k && !/^[a-z0-9][a-z0-9-]*$/.test(k.id || '')) r.E(q + ': cartão sem id simples');
    varreTexto(U, r, q);
  }

  contagens.nos = [...remendoDe.values()].filter(x => x.vai).length;
  contagens.conexoes = [...CON.values()].filter(x => x.arquivo).length;
  return { porArquivo, contagens };
}

// ---------- linha de comando ----------
async function principal() {
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const estrito = process.argv.includes('--estrito');
  const pasta = arg('--pasta') ? path.resolve(arg('--pasta')) : undefined;
  const T = await leTudo({ pasta, lista: arg('--lista') ? path.resolve(arg('--lista')) : undefined });
  const so = arg('--so') ? arg('--so').split(',').map(s => s.trim()).filter(Boolean) : null;
  const { porArquivo, contagens } = confere(T, { estrito, lote: arg('--lote'), so });
  let nE = 0, nA = 0, nN = 0, nArq = 0;
  for (const [arq, { erros, avisos, notas }] of [...porArquivo.entries()].sort()) {
    if (!erros.length && !avisos.length && !notas.length) continue;
    nArq++;
    console.log('\n' + arq);
    for (const e of erros) console.log('  ERRO   ' + e);
    for (const a of avisos) console.log('  AVISO  ' + a);
    for (const a of notas) console.log('  NOTA   ' + a);
    nE += erros.length; nA += avisos.length; nN += notas.length;
  }
  console.log('\nconferido: ' + contagens.verbetes.completo + ' verbete(s) completo(s), ' + contagens.verbetes.curto + ' curto(s), ' + contagens.nos + ' nó(s) no rascunho, ' + contagens.conexoes + ' conexão(ões), ' + contagens.afirmacoes + ' afirmações, ' + contagens.cartoes + ' cartões, ' + contagens.imagens + ' imagem(ns) em verbetes.');
  console.log(nE + ' erro(s), ' + nA + ' aviso(s), ' + nN + ' nota(s) em ' + nArq + ' arquivo(s)' + (estrito ? ' (estrito: avisos contam como erro)' : '') + '.');
  if (nE) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
