// Aprendiz: valida aprendiz/fonte/ e gera aprendiz/dados/ (atlas.json, conexoes.json, midias.json, busca.json, busca-texto.json,
// estante.json, lentes.json, u/<id>.json e, desde a expansão v4, v/<id>.json: um verbete por ponto). O formato de saída do
// verbete, da busca e da Estante está em aprendiz/CONTRATO.md, seção 13.
// Rodar: node scripts/aprendiz-atlas.mjs            (grava só se não houver erro; mostra os avisos)
//        node scripts/aprendiz-atlas.mjs --estrito  (os avisos de "mínimo de conteúdo" e as unidades planejadas viram erro)
//        node scripts/aprendiz-atlas.mjs --conferir (não grava; diz se dados/ está igual ao que sairia)
//        node scripts/aprendiz-atlas.mjs --notas    (lista também as notas: as conexões pendentes, à espera do outro ponto)
// O teste (scripts/aprendiz.teste.mjs) importa leFonte, valida e gera daqui. Nada aqui usa rede.
// Não mexe em aprendiz/dados/filmes-onde.json (é do robô aprendiz-filmes.mjs).
import { readFile, readdir, writeFile, mkdir, unlink, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { confere as confereVerbetes } from './aprendiz-verbete.mjs';

const RAIZ = new URL('../', import.meta.url);
const ler = async (p, raiz) => readFile(new URL(p, raiz), 'utf8');
const existe = async (p, raiz) => access(new URL(p, raiz)).then(() => true, () => false);
const lista = async (p, raiz) => (await existe(p, raiz)) ? (await readdir(new URL(p, raiz))).sort() : [];

// ---------- leitura ----------
/** lê fonte/ inteira. Erros de JSON vão para F.erros_leitura (o resto continua). */
export async function leFonte(raiz = RAIZ) {
  const F = { erros_leitura: [], unidades: [], conexoes: [], fios: [], midias: { filmes: [], livros: [], videos: [], imagens: [] }, remendos: [], verbetes: [], previstos: null, brutos: { conexoes: [], midias: [] }, arquivos: new Set() };
  const json = async (p) => { try { return JSON.parse(await ler(p, raiz)); } catch (e) { F.erros_leitura.push(p + ': ' + e.message); return null; } };
  F.base = await json('aprendiz/fonte/base.json');
  F.nosFonte = await json('aprendiz/fonte/nos.json');
  F.trilha = await json('aprendiz/fonte/trilha.json');
  for (const n of await lista('aprendiz/fonte/u/', raiz)) {
    if (!n.endsWith('.json')) continue;
    const d = await json('aprendiz/fonte/u/' + n); if (d) F.unidades.push({ arquivo: n, u: d });
  }
  for (const n of await lista('aprendiz/fonte/conexoes/', raiz)) {
    if (!n.endsWith('.json')) continue;
    const d = await json('aprendiz/fonte/conexoes/' + n); if (!d) continue;
    const grupo = n.replace(/\.json$/, '');
    F.brutos.conexoes.push({ grupo, d });
    for (const c of d.conexoes || []) F.conexoes.push({ grupo, c });
    for (const f of d.fios || []) F.fios.push({ grupo, f });
  }
  for (const n of await lista('aprendiz/fonte/midias/', raiz)) {
    if (!n.endsWith('.json')) continue;
    const d = await json('aprendiz/fonte/midias/' + n); if (!d) continue;
    const grupo = n.replace(/\.json$/, '');
    F.brutos.midias.push({ grupo, d });
    for (const k of ['filmes', 'livros', 'videos', 'imagens']) for (const m of d[k] || []) F.midias[k].push({ grupo, m });
  }
  for (const n of await lista('aprendiz/fonte/nos-abertos/', raiz)) {
    if (!n.endsWith('.json')) continue;
    const d = await json('aprendiz/fonte/nos-abertos/' + n); if (d) F.remendos.push({ grupo: n.replace(/\.json$/, ''), nos: d.nos || [], d });
  }
  // expansão v4: os verbetes (um por ponto) e a lista dos pontos previstos (para aceitar conexão com ponto que ainda não chegou)
  for (const n of await lista('aprendiz/fonte/verbetes/', raiz)) {
    if (!n.endsWith('.json')) continue;
    const d = await json('aprendiz/fonte/verbetes/' + n); if (d) F.verbetes.push({ arquivo: n, d });
  }
  if (await existe('aprendiz/fonte/previstos.json', raiz)) F.previstos = await json('aprendiz/fonte/previstos.json');
  for (const n of await lista('aprendiz/pecas/', raiz)) F.arquivos.add('aprendiz/pecas/' + n);
  for (const n of await lista('aprendiz/img/', raiz)) F.arquivos.add('aprendiz/img/' + n);
  return F;
}

// ---------- regras ----------
const ID = /^[a-z0-9][a-z0-9-]*$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const URL_OK = u => typeof u === 'string' && /^https:\/\/[^\s<>"']+$/.test(u);
const GRAUS = ['alta', 'media', 'baixa'];
const TIPOS_AFIRMACAO = ['fato', 'leitura', 'tradicao', 'disputa'];
const TIPOS_BLOCO = ['texto', 'foto', 'peca', 'citacao', 'video', 'filme', 'livro', 'aposta', 'jogo', 'lentes', 'debate', 'exercicio', 'enquanto', 'fios', 'olhe', 'verbete'];
/** lote da expansão v4 (g01a, g08c, g01-exemplo): nome dos arquivos de nos-abertos/ e, com "v4-" na frente, de conexoes/ e midias/ */
const LOTE = /^g\d{2}[a-z]{0,3}(-[a-z0-9]+)*$/;
const ehLoteV4 = g => /^v4-/.test(g) && LOTE.test(g.slice(3));
/** os pontos previstos da expansão (fonte/previstos.json): id -> item */
const previstosDe = F => new Map(((F.previstos && F.previstos.itens) || []).filter(i => i && ID.test(i.id || '')).map(i => [i.id, i]));
const TIPOS_FONTE = ['primaria', 'secundaria', 'museu', 'dados', 'imprensa', 'de-dentro'];
const ORIGENS_IMG = ['commons', 'met', 'aic', 'museu'];
export const LICENCA_OK = /^(Domínio público|CC0( 1\.0)?|CC BY(-SA)? [1-4]\.[05]( [A-Za-z]{2,5})?)$/;
const VOZES = ['de_dentro', 'de_fora', 'neutra'];
const EIXOS = ['divino', 'morte', 'poder', 'beleza', 'palavra'];
const str = (v, min = 1) => typeof v === 'string' && v.trim().length >= min;
const int = v => Number.isInteger(v);
const seg = t => { const m = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(t || ''); return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : NaN; };

/** valida tudo. Devolve { erros: [{cat, msg}], avisos: [{cat, msg}], notas: [{cat, msg}] }. opcoes.estrito: avisos viram erro.
 *  Notas não viram erro nunca (hoje: as conexões pendentes, com uma ponta que ainda não chegou). */
export function valida(F, opcoes = {}) {
  const erros = [], avisos = [], notas = [];
  const E = (cat, msg) => erros.push({ cat, msg });
  const A = (cat, msg) => (opcoes.estrito ? erros : avisos).push({ cat, msg });
  const N = (cat, msg) => notas.push({ cat, msg });
  for (const e of F.erros_leitura) E('leitura', e);
  const B = F.base, T = F.trilha;
  if (!B || !F.nosFonte || !T) { E('leitura', 'faltam base.json, nos.json ou trilha.json'); return { erros, avisos, notas }; }
  const PREV = previstosDe(F);
  if (F.previstos && (F.previstos.v !== 1 || !Array.isArray(F.previstos.itens))) E('leitura', 'previstos.json é { "v": 1, "itens": [{ id, t, dom, reg, est, g, f }] }');

  // --- base ---
  const doms = new Set((B.dominios || []).map(d => d.id));
  const eras = B.eras || [];
  const regioes = new Map((B.regioes || []).map(r => [r.id, r]));
  const continentes = new Set((B.continentes || []).map(c => c.id));
  const perguntas = new Set((B.perguntas || []).map(p => p.id));
  const tiposCon = B.tipos_conexao || {};
  const lentesBase = (B.lentes || []).map(l => l.id);
  const tiposNo = new Set(Object.keys(B.tipos_no || {}));
  const tiposSessao = new Set(Object.keys(B.tipos_sessao || {}));
  const jogos = new Set(Object.keys(B.jogos || {}));
  const tiposCartao = new Set(Object.keys(B.tipos_cartao || {}));
  if (B.v !== 1) E('base', 'base.json sem v: 1');
  if (doms.size !== 7 || ![...doms].every(d => ID.test(d))) E('base', 'são 7 domínios com id simples');
  if (!(B.dominios || []).every(d => str(d.nome) && str(d.glifo))) E('base', 'domínio sem nome ou glifo');
  if (new Set((B.dominios || []).map(d => d.glifo)).size !== doms.size) E('base', 'cada domínio tem um glifo próprio');
  if (eras.length !== 8) E('base', 'são 8 eras (' + eras.length + ')');
  eras.forEach((e, i) => {
    if (!ID.test(e.id) || !str(e.nome) || !int(e.inicio) || !int(e.fim) || e.inicio >= e.fim) E('base', 'era ' + e.id + ' mal formada');
    if (i > 0 && e.inicio !== eras[i - 1].fim) E('base', 'era ' + e.id + ' não começa onde a anterior termina');
  });
  if (eras.length && eras[eras.length - 1].fim !== B.hoje) E('base', 'a última era termina em "hoje"');
  for (const r of regioes.values()) if (!ID.test(r.id) || !str(r.nome) || !continentes.has(r.continente)) E('base', 'região ' + r.id + ' mal formada');
  if (perguntas.size !== 10) E('base', 'são 10 perguntas');
  if (Object.keys(tiposCon).length !== 15) E('base', 'são 15 tipos de conexão (' + Object.keys(tiposCon).length + ')');
  for (const [k, t] of Object.entries(tiposCon)) if (!ID.test(k) || !str(t.nome) || !(B.tracos || {})[t.traco]) E('base', 'tipo de conexão ' + k + ' sem nome ou com traço desconhecido');
  if (lentesBase.join() !== 'tradicao,historia,antropologia,sociologia,ecologia,cognitiva') E('base', 'as seis lentes, nesta ordem: tradição, história, antropologia, sociologia, ecologia, cognitiva');
  if (!B.escala || B.escala.hoje !== B.hoje || !(B.escala.min > 0) || !(B.escala.max > B.escala.min)) E('base', 'escala do tempo mal formada');

  // --- nós (com os remendos de nos-abertos/) ---
  const { nos, errosRemendo } = aplicaRemendos(F);
  errosRemendo.forEach(m => E('remendos', m));
  const porNo = new Map();
  for (const n of nos) {
    const q = 'nó ' + (n && n.id);
    if (!n || !ID.test(n.id || '')) { E('nos', 'nó sem id simples: ' + JSON.stringify(n).slice(0, 80)); continue; }
    if (porNo.has(n.id)) E('nos', q + ' repetido');
    porNo.set(n.id, n);
    if (!str(n.titulo) || !str(n.curto)) E('nos', q + ': título e curto');
    if (str(n.curto) && n.curto.length > 24) E('nos', q + ': curto com mais de 24 letras');
    if (!doms.has(n.dominio)) E('nos', q + ': domínio desconhecido ' + n.dominio);
    if (!tiposNo.has(n.tipo)) E('nos', q + ': tipo desconhecido ' + n.tipo);
    if (!int(n.inicio) || !(n.fim === null || int(n.fim))) E('nos', q + ': início e fim são anos inteiros (fim null = viva)');
    else if (n.fim !== null && n.inicio > n.fim) E('nos', q + ': início depois do fim');
    if (int(n.inicio) && (n.inicio < eras[0]?.inicio || n.inicio > B.hoje)) E('nos', q + ': início fora das eras');
    if (!str(n.quando_txt) || !str(n.lugar) || !str(n.resumo)) E('nos', q + ': quando_txt, lugar e resumo');
    if (str(n.resumo) && n.resumo.length > 200) A('nos', q + ': resumo com mais de 200 letras');
    if (!regioes.has(n.regiao)) E('nos', q + ': região desconhecida ' + n.regiao);
    if (typeof n.lat !== 'number' || typeof n.lon !== 'number' || Math.abs(n.lat) > 90 || Math.abs(n.lon) > 180) E('nos', q + ': lat e lon');
    if (!Array.isArray(n.perguntas) || !n.perguntas.every(p => perguntas.has(p))) E('nos', q + ': perguntas fora da lista');
    if (n.rota != null && !(Array.isArray(n.rota) && n.rota.every(p => Array.isArray(p) && p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180))) E('nos', q + ': rota é lista de [lat, lon]');
    if (!GRAUS.includes(n.certeza)) E('nos', q + ': certeza');
    if (!Array.isArray(n.fontes)) E('nos', q + ': fontes é lista');
    if (n.estado === 'esqueleto') {
      if (n.certeza !== 'baixa' || !str(n.ressalva) || (n.fontes || []).length) E('nos', q + ': esqueleto é baixa, com ressalva e sem fontes');
    } else if (n.estado === 'aberto') {
      if (!(n.fontes || []).length) E('nos', q + ': nó aberto precisa de fonte');
      for (const f of n.fontes || []) if (!str(f.titulo) || (f.url != null && f.url !== '' && !URL_OK(f.url)) || !DATA.test(f.visto_em || '')) E('nos', q + ': fonte com título, url https e visto_em');
      if (n.certeza !== 'alta' && !str(n.ressalva, 8)) E('nos', q + ': certeza ' + n.certeza + ' pede ressalva');
    } else E('nos', q + ': estado é aberto ou esqueleto');
  }
  if (porNo.size < 240) E('nos', 'o atlas tem pelo menos 240 nós (' + porNo.size + ')');

  // --- trilha ---
  const trilhaU = new Map();
  // quatro voltas desde a volta 4 (24/12/2026): as cosmovisões e as grandes histórias, um caminho entre os verbetes
  const VOLTAS = [1, 2, 3, 4];
  if (T.v !== 1 || !Array.isArray(T.voltas) || T.voltas.length !== VOLTAS.length) E('trilha', 'trilha.json: v 1 e quatro voltas');
  for (const u of T.unidades || []) {
    const q = 'trilha ' + u.id;
    if (!/^u\d{2}-[a-z0-9-]+$/.test(u.id || '')) { E('trilha', q + ': id no formato u00-nome'); continue; }
    if (trilhaU.has(u.id)) E('trilha', q + ' repetida');
    trilhaU.set(u.id, u);
    if (!int(u.n) || !VOLTAS.includes(u.volta) || !str(u.titulo) || !str(u.curto) || !str(u.pergunta)) E('trilha', q + ': n, volta, título, curto e pergunta');
    if (str(u.curto) && u.curto.length > 24) E('trilha', q + ': curto com mais de 24 letras');
    if (!doms.has(u.dominio) || !(u.dominios2 || []).every(d => doms.has(d))) E('trilha', q + ': domínios');
    if (!porNo.has(u.ancora)) E('trilha', q + ': âncora não é nó');
  }
  const naTrilha = new Set();
  T.voltas?.forEach((v, i) => {
    if (!ID.test(v.id || '') || v.n !== i + 1 || !str(v.titulo) || !str(v.pergunta) || typeof v.aberta !== 'boolean') E('trilha', 'volta ' + v.id + ' mal formada (id, n na ordem, título, pergunta e aberta)');
    for (const id of v.unidades || []) if (trilhaU.has(id) && trilhaU.get(id).volta !== v.n) E('trilha', 'volta ' + v.id + ': a unidade ' + id + ' diz que é da volta ' + trilhaU.get(id).volta);
    // opcional (aberta ou fechada): "previstas", os títulos provisórios das unidades que ainda vão chegar, na ordem
    if (v.previstas != null && !(Array.isArray(v.previstas) && v.previstas.length && v.previstas.every(x => str(x)) && new Set(v.previstas).size === v.previstas.length)) E('trilha', 'volta ' + v.id + ': previstas é uma lista de títulos, sem repetir');
    for (const id of v.unidades || []) { if (!trilhaU.has(id)) E('trilha', 'volta ' + v.id + ' cita unidade sem ficha: ' + id); if (naTrilha.has(id)) E('trilha', id + ' em duas voltas'); naTrilha.add(id); }
    // opcionais (volta 2): "nota" (texto curto da abertura) e "jeitos" (os jeitos de viajar, cada um com as unidades da volta onde aparece)
    if (v.nota != null && !str(v.nota)) E('trilha', 'volta ' + v.id + ': nota vazia');
    if (v.jeitos != null) {
      if (!Array.isArray(v.jeitos) || !v.jeitos.length) E('trilha', 'volta ' + v.id + ': jeitos é uma lista');
      const vistos = new Set();
      for (const j of Array.isArray(v.jeitos) ? v.jeitos : []) {
        if (!ID.test(j.id || '') || vistos.has(j.id) || !str(j.nome) || !str(j.texto) || !Array.isArray(j.unidades) || !j.unidades.length) E('trilha', 'volta ' + v.id + ': jeito mal formado (' + j.id + ')');
        vistos.add(j.id);
        for (const id of j.unidades || []) if (!(v.unidades || []).includes(id)) E('trilha', 'volta ' + v.id + ': o jeito ' + j.id + ' cita unidade de fora da volta: ' + id);
      }
    }
  });
  for (const n of porNo.values()) if (n.unidade != null && !trilhaU.has(n.unidade) && !F.unidades.some(x => x.u.id === n.unidade)) E('nos', 'nó ' + n.id + ': unidade desconhecida ' + n.unidade);

  // --- mídias ---
  const midia = { filmes: new Map(), livros: new Map(), videos: new Map(), imagens: new Map() };
  const prefixo = { filmes: 'f-', livros: 'l-', videos: 'v-', imagens: 'i-' };
  const todasMidias = new Set();
  for (const k of Object.keys(midia)) for (const { grupo, m } of F.midias[k]) {
    const q = { filmes: 'filme', livros: 'livro', videos: 'vídeo', imagens: 'imagem' }[k] + ' ' + (m && m.id) + ' (' + grupo + ')';
    if (!m || !ID.test(m.id || '') || !m.id.startsWith(prefixo[k])) { E('midias', q + ': id começa com ' + prefixo[k]); continue; }
    if (todasMidias.has(m.id)) E('midias', q + ': id repetido');
    todasMidias.add(m.id); midia[k].set(m.id, m);
    if (!GRAUS.includes(m.certeza || (k === 'imagens' ? 'alta' : ''))) E('midias', q + ': certeza');
    if (m.no != null && !porNo.has(m.no) && !PREV.has(m.no)) E('midias', q + ': "no" cita ponto que não existe nem está previsto: ' + m.no);
    if (m.certeza && m.certeza !== 'alta' && !str(m.ressalva, 8)) E('midias', q + ': certeza ' + m.certeza + ' pede ressalva');
    if (k === 'filmes') {
      if (!str(m.titulo) || !str(m.direcao) || !int(m.ano) || m.ano < 1888 || m.ano > B.hoje) E('midias', q + ': título, direção e ano');
      if (!/^tt\d{7,8}$/.test(m.imdb || '')) E('midias', q + ': imdb no formato tt0000000');
      if (!m.cena || !(seg(m.cena.de) < seg(m.cena.ate)) || !str(m.cena.descricao)) E('midias', q + ': cena com de < ate (H:MM:SS) e descrição');
      if (!DATA.test(m.conferido_em || '')) E('midias', q + ': conferido_em');
    } else if (k === 'livros') {
      if (!str(m.autor) || !str(m.titulo) || !str(m.trecho) || !str(m.lingua_original)) E('midias', q + ': autor, título, trecho e língua original');
      if (!m.edicao || typeof m.edicao !== 'object') E('midias', q + ': edição');
      else if (m.lingua_original !== 'pt' && !str(m.edicao.tradutor)) E('midias', q + ': tradução pede tradutor');
      if (m.texto_livre && m.texto_livre.url && !URL_OK(m.texto_livre.url)) E('midias', q + ': texto livre só https');
      if (!VOZES.includes(m.voz)) E('midias', q + ': voz');
      if (!DATA.test(m.conferido_em || '')) E('midias', q + ': conferido_em');
    } else if (k === 'videos') {
      if (!/^[A-Za-z0-9_-]{11}$/.test(m.yt || '')) E('midias', q + ': yt com 11 caracteres');
      if (!str(m.titulo) || !str(m.canal) || !str(m.resumo, 20) || !str(m.por_que, 10)) E('midias', q + ': título, canal, resumo e por que');
      if (!int(m.de) || !int(m.ate) || !(m.de >= 0 && m.de < m.ate)) E('midias', q + ': de < ate (segundos)');
      if (!DATA.test(m.oembed_em || '')) E('midias', q + ': oembed_em (o oEmbed respondeu 200 nesse dia)');
      if (!VOZES.includes(m.voz)) E('midias', q + ': voz');
      if (!(m.reservas || []).every(r => /^[A-Za-z0-9_-]{11}$/.test(r) || (ID.test(r) && r.startsWith('v-')))) E('midias', q + ': reservas são ids do YouTube ou de vídeo');
    } else if (k === 'imagens') {
      if (!/^[a-z0-9-]+$/.test(m.arquivo || '')) E('midias', q + ': arquivo simples (sem extensão)');
      else for (const w of [640, 1280]) if (!F.arquivos.has('aprendiz/img/' + m.arquivo + '-' + w + '.webp')) E('midias', q + ': falta aprendiz/img/' + m.arquivo + '-' + w + '.webp');
      if (!int(m.largura) || !int(m.altura) || m.largura <= 0 || m.altura <= 0) E('midias', q + ': largura e altura');
      if (!str(m.alt, 15) || !str(m.legenda) || !str(m.autor) || !URL_OK(m.pagina)) E('midias', q + ': alt, legenda, autor e página https');
      if (!LICENCA_OK.test(m.licenca || '')) E('midias', q + ': licença fora da lista (domínio público, CC0, CC BY, CC BY-SA): ' + m.licenca);
      if (m.licenca_url && !URL_OK(m.licenca_url)) E('midias', q + ': licenca_url https');
      if (!ORIGENS_IMG.includes(m.origem)) E('midias', q + ': origem ' + m.origem);
      if (!DATA.test(m.conferido_em || '')) E('midias', q + ': conferido_em');
    }
  }
  const imgUsadas = new Set([...midia.imagens.values()].map(m => m.arquivo));
  for (const a of F.arquivos) {
    const m = /^aprendiz\/img\/(.+)-(640|1280)\.webp$/.exec(a);
    if (a.startsWith('aprendiz/img/') && (!m || !imgUsadas.has(m[1]))) E('midias', 'arquivo sem ficha de imagem (crédito): ' + a);
  }

  // --- conexões e fios ---
  // conexões prontas (as duas pontas no atlas) em "conexoes"; pendentes (uma ponta ainda só em previstos.json) à parte
  const conexoes = new Map(), pendentes = new Map(), todasCon = new Set(), pares = new Set();
  for (const { grupo, c } of F.conexoes) {
    const q = 'conexão ' + (c && c.id) + ' (' + grupo + ')';
    if (!c || !ID.test(c.id || '') || !c.id.startsWith('c-')) { E('conexoes', q + ': id começa com c-'); continue; }
    if (todasCon.has(c.id)) E('conexoes', q + ': id repetido');
    todasCon.add(c.id);
    const faltam = [c.de, c.para].filter(id => !porNo.has(id));
    if (c.de === c.para || faltam.some(id => !PREV.has(id))) E('conexoes', q + ': de e para são nós diferentes que existem (ou pontos previstos em previstos.json)');
    else if (faltam.length) { pendentes.set(c.id, { ...c, grupo }); N('pendentes', q + ': pendente até chegar ' + faltam.join(' e ')); }
    else conexoes.set(c.id, { ...c, grupo });
    if (!tiposCon[c.tipo]) E('conexoes', q + ': tipo desconhecido ' + c.tipo);
    if (c.tipos2 != null && !(Array.isArray(c.tipos2) && c.tipos2.every(t => tiposCon[t]))) E('conexoes', q + ': tipos2');
    if (!['documentada', 'leitura'].includes(c.base)) E('conexoes', q + ': base é documentada ou leitura');
    if (typeof c.dirigida !== 'boolean') E('conexoes', q + ': dirigida é true ou false');
    if (!str(c.titulo) || !str(c.texto, 20)) E('conexoes', q + ': título e texto');
    if (!GRAUS.includes(c.certeza)) E('conexoes', q + ': certeza');
    if (c.certeza !== 'alta' && !str(c.ressalva, 8)) E('conexoes', q + ': certeza ' + c.certeza + ' pede ressalva');
    if (c.base === 'leitura' && c.certeza === 'alta') E('conexoes', q + ': leitura nunca é alta');
    if (c.base === 'documentada' && !(c.fonte && str(c.fonte.titulo) && (!c.fonte.url || URL_OK(c.fonte.url)))) E('conexoes', q + ': documentada pede fonte (título e url https)');
    if (c.fonte && c.fonte.url && !URL_OK(c.fonte.url)) E('conexoes', q + ': url só https');
    const semContato = [c.tipo, ...(c.tipos2 || [])].some(t => tiposCon[t] && tiposCon[t].sem_contato);
    if (semContato && c.base === 'documentada' && !/sem contato provado/i.test(c.texto || '')) E('conexoes', q + ': ' + c.tipo + ' documentada precisa dizer "sem contato provado" no texto');
    for (const p of c.passa_por || []) if (!porNo.has(p) && !PREV.has(p)) E('conexoes', q + ': passa_por cita nó inexistente ' + p);
    if (c.rota != null && !(Array.isArray(c.rota) && c.rota.length >= 2 && c.rota.every(p => Array.isArray(p) && p.length === 2 && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180))) E('conexoes', q + ': rota é lista de [lat, lon]');
    const par = [c.de, c.para].sort().join('|') + '|' + c.tipo;
    if (pares.has(par)) E('conexoes', q + ': duplicada (mesmo par e mesmo tipo)');
    pares.add(par);
  }
  const fios = new Set();
  for (const { grupo, f } of F.fios) {
    const q = 'fio ' + (f && f.id) + ' (' + grupo + ')';
    if (!f || !ID.test(f.id || '') || !f.id.startsWith('fio-')) { E('conexoes', q + ': id começa com fio-'); continue; }
    if (fios.has(f.id)) E('conexoes', q + ': repetido');
    fios.add(f.id);
    if (!str(f.titulo) || !str(f.pergunta) || !Array.isArray(f.passos) || f.passos.length < 2) E('conexoes', q + ': título, pergunta e 2 passos ou mais');
    (f.passos || []).forEach((p, i) => {
      if (!porNo.has(p.no)) E('conexoes', q + ': passo com nó inexistente ' + p.no);
      if (i < f.passos.length - 1 && !str(p.ponte, 10)) E('conexoes', q + ': passo ' + (i + 1) + ' sem ponte para o próximo');
      if (p.unidade != null && !trilhaU.has(p.unidade) && !F.unidades.some(x => x.u.id === p.unidade)) E('conexoes', q + ': unidade desconhecida ' + p.unidade);
    });
  }

  // --- verbetes (expansão v4): o mesmo conferidor dos grupos de pesquisa (scripts/aprendiz-verbete.mjs) ---
  const VERB = new Map();
  for (const { arquivo, d } of F.verbetes) {
    if (!d || !ID.test(d.no || '') || arquivo !== d.no + '.json') { E('verbetes', 'verbetes/' + arquivo + ': "no" igual ao nome do arquivo'); continue; }
    VERB.set(d.no, d);
    if (!porNo.has(d.no)) E('verbetes', 'verbetes/' + arquivo + ': o ponto ' + d.no + ' não está no atlas (falta o remendo em nos-abertos/)');
  }
  for (const r of conferidorV4(F, opcoes)) (r.aviso ? A : E)('verbetes', r.msg);

  // --- unidades ---
  const numeros = new Set();
  const continenteDe = id => { const n = porNo.get(id); return n && regioes.get(n.regiao) ? regioes.get(n.regiao).continente : null; };
  for (const { arquivo, u } of F.unidades) {
    const q = 'unidade ' + (u && u.id);
    const cat = 'unidades';
    if (!u || arquivo !== u.id + '.json' || !/^u\d{2}-[a-z0-9-]+$/.test(u.id || '')) { E(cat, arquivo + ': id igual ao nome do arquivo, no formato u00-nome'); continue; }
    if (u.v !== 1) E(cat, q + ': v 1');
    if (!int(u.n) || numeros.has(u.n)) E(cat, q + ': n inteiro e único'); numeros.add(u.n);
    if (!VOLTAS.includes(u.volta)) E(cat, q + ': volta de 1 a ' + VOLTAS.length);
    if (!['pronta', 'rascunho'].includes(u.estado)) E(cat, q + ': estado é pronta ou rascunho');
    if (u.exemplo != null && typeof u.exemplo !== 'boolean') E(cat, q + ': exemplo é true ou false');
    if (u.curta != null && typeof u.curta !== 'boolean') E(cat, q + ': curta é true ou false');
    if (!u.exemplo && !trilhaU.has(u.id)) E(cat, q + ': unidade fora da trilha (ou marque "exemplo": true)');
    const tr = trilhaU.get(u.id);
    if (tr && (tr.n !== u.n || tr.volta !== u.volta)) A(cat, q + ': n ou volta diferente da trilha');
    if (!str(u.titulo) || !str(u.curto) || !str(u.pergunta) || !str(u.resumo)) E(cat, q + ': título, curto, pergunta e resumo');
    if (str(u.curto) && u.curto.length > 24) E(cat, q + ': curto com mais de 24 letras');
    if (!doms.has(u.dominio) || !Array.isArray(u.dominios2) || !u.dominios2.every(d => doms.has(d))) E(cat, q + ': domínio e dominios2');
    if (!u.ancora || !porNo.has(u.ancora.no) || !str(u.ancora.lugar) || !int(u.ancora.ano) || !str(u.ancora.quando_txt)) E(cat, q + ': âncora com nó, lugar, ano e quando_txt');
    if (!Array.isArray(u.nos) || !u.nos.length) E(cat, q + ': lista de nós');
    for (const id of u.nos || []) if (!porNo.has(id)) E(cat, q + ': nó inexistente ' + id);
    if (new Set(u.nos || []).size !== (u.nos || []).length) E(cat, q + ': nó repetido na lista');
    // enquanto isso
    const contA = u.ancora && continenteDe(u.ancora.no);
    const ei = Array.isArray(u.enquanto_isso) ? u.enquanto_isso : [];
    for (const x of ei) if (!porNo.has(x.no) || !str(x.texto, 10)) E(cat, q + ': enquanto_isso com nó que existe e texto');
    const fora = ei.filter(x => { const c = continenteDe(x.no); return c && c !== 'mundo' && c !== contA; });
    if (fora.length < 2) E(cat, q + ': "enquanto isso" pede 2 nós de outro continente que a âncora (' + contA + ')');
    if (!(u.revisao_externa === null || (u.revisao_externa && typeof u.revisao_externa.pendente === 'boolean' && str(u.revisao_externa.texto)))) E(cat, q + ': revisao_externa é null ou { pendente, texto }');

    // ids internos
    const ids = (lista, nome) => { const s = new Set(); for (const x of lista || []) { if (!x || !ID.test(x.id || '')) E(cat, q + ': ' + nome + ' sem id simples'); else if (s.has(x.id)) E(cat, q + ': ' + nome + ' com id repetido ' + x.id); else s.add(x.id); } return s; };
    const fontes = ids(u.fontes, 'fonte');
    const afirm = ids(u.afirmacoes, 'afirmação');
    const princ = ids(u.principios, 'princípio');
    const debs = ids(u.debates, 'debate');
    ids(u.cartoes, 'cartão');
    ids(u.sessoes, 'sessão');
    for (const f of u.fontes || []) {
      if (!str(f.titulo) || !TIPOS_FONTE.includes(f.tipo)) E(cat, q + ': fonte ' + f.id + ' com título e tipo (' + TIPOS_FONTE.join(', ') + ')');
      if (f.url != null && f.url !== '' && !URL_OK(f.url)) E(cat, q + ': fonte ' + f.id + ' só https');
      if (!DATA.test(f.visto_em || '')) E(cat, q + ': fonte ' + f.id + ' sem visto_em');
    }
    for (const a of u.afirmacoes || []) {
      const qa = q + ': afirmação ' + a.id;
      if (!TIPOS_AFIRMACAO.includes(a.tipo)) E(cat, qa + ': tipo é fato, leitura, tradicao ou disputa');
      if (!str(a.texto, 10)) E(cat, qa + ': texto');
      if (!fontes.has(a.fonte)) E(cat, qa + ': fonte que não está em "fontes"');
      if (!GRAUS.includes(a.certeza)) E(cat, qa + ': certeza');
      if (a.certeza !== 'alta' && !str(a.ressalva, 8)) E(cat, qa + ': certeza ' + a.certeza + ' pede ressalva');
      if (['leitura', 'tradicao', 'disputa'].includes(a.tipo) && !str(a.de_quem)) E(cat, qa + ': ' + a.tipo + ' pede de_quem');
      if (a.tipo === 'leitura' && a.certeza === 'alta' && !str(a.de_quem)) E(cat, qa + ': leitura sem dono');
      if (a.tipo === 'disputa' && !(Array.isArray(a.lados) && a.lados.length >= 2 && a.lados.every(l => str(l.texto) && str(l.de_quem) && fontes.has(l.fonte)))) E(cat, qa + ': disputa pede 2 lados, cada um com texto, de_quem e fonte');
      if (a.certeza !== 'baixa' && !DATA.test(a.conferido_em || '')) E(cat, qa + ': conferido_em');
    }
    const lentesU = new Set();
    for (const l of u.lentes || []) {
      const ql = q + ': lente ' + l.id;
      if (!lentesBase.includes(l.id)) E(cat, ql + ': id fora das seis lentes');
      if (lentesU.has(l.id)) E(cat, ql + ' repetida'); lentesU.add(l.id);
      if (!str(l.diz, 20) || !str(l.quem) || !str(l.objecao, 10)) E(cat, ql + ': diz, quem e objeção');
      if (!fontes.has(l.fonte)) E(cat, ql + ': fonte que não está em "fontes"');
      if (!GRAUS.includes(l.certeza) || (l.certeza !== 'alta' && !str(l.ressalva, 8))) E(cat, ql + ': certeza e ressalva');
    }
    for (const p of u.principios || []) if (!str(p.texto) || !str(p.origem) || !str(p.objecao, 10)) E(cat, q + ': princípio ' + p.id + ' com texto, origem e objeção');
    for (const d of u.debates || []) {
      if (!(d.filme ? midia.filmes.has(d.filme) : d.livro ? midia.livros.has(d.livro) : false)) E(cat, q + ': debate ' + d.id + ' sobre um filme ou livro que existe');
      if (!str(d.antes) || !Array.isArray(d.depois) || d.depois.length !== 3 || !d.depois.every(x => str(x))) E(cat, q + ': debate ' + d.id + ' com "antes" e três "depois"');
      if (!Array.isArray(d.posicoes) || d.posicoes.length !== 2 || !d.posicoes.every(p => str(p.titulo) && str(p.argumento, 20))) E(cat, q + ': debate ' + d.id + ' com duas posições');
      if (d.principio != null && !princ.has(d.principio)) E(cat, q + ': debate ' + d.id + ' com princípio inexistente');
    }
    if (!u.eixos || !EIXOS.every(k => str(u.eixos[k]))) E(cat, q + ': eixos ' + EIXOS.join(', '));

    // sessões e blocos
    const apostas = new Set(), jogosU = [], blocoIds = new Set(), pecasU = [];
    const usados = { filmes: new Set(), livros: new Set(), videos: new Set(), imagens: new Set() };
    let nBlocos = 0;
    for (const se of u.sessoes || []) {
      if (!tiposSessao.has(se.tipo) || !str(se.titulo) || !Array.isArray(se.blocos) || !se.blocos.length) E(cat, q + ': sessão ' + se.id + ' com tipo, título e blocos');
      if (se.minutos != null && !(int(se.minutos) && se.minutos > 0 && se.minutos <= 60)) E(cat, q + ': sessão ' + se.id + ' com minutos de 1 a 60');
      for (const b of se.blocos || []) {
        nBlocos++;
        const qb = q + ': ' + se.id + ' bloco ' + (b && (b.id || b.t));
        if (!b || !TIPOS_BLOCO.includes(b.t)) { E(cat, qb + ': tipo de bloco desconhecido'); continue; }
        if (b.id != null) { if (!ID.test(b.id)) E(cat, qb + ': id simples'); else if (blocoIds.has(b.id)) E(cat, qb + ': id repetido na unidade'); else blocoIds.add(b.id); }
        const precisaId = ['aposta', 'jogo', 'exercicio', 'texto'];
        if (precisaId.includes(b.t) && !b.id) E(cat, qb + ': ' + b.t + ' precisa de id (o progresso depende dele)');
        switch (b.t) {
          case 'texto':
            if (!Array.isArray(b.texto) || !b.texto.length || !b.texto.every(p => str(p))) E(cat, qb + ': texto é lista de parágrafos');
            for (const a of b.afirma || []) if (!afirm.has(a)) E(cat, qb + ': afirmação inexistente ' + a);
            if (b.margem) {
              for (const n of b.margem.ao_mesmo_tempo || []) if (!porNo.has(n)) E(cat, qb + ': margem cita nó inexistente ' + n);
              for (const c of b.margem.fios || []) if (!conexoes.has(c)) E(cat, qb + ': margem cita conexão inexistente ' + c);
            }
            break;
          case 'foto': if (!midia.imagens.has(b.img)) E(cat, qb + ': imagem inexistente ' + b.img); else usados.imagens.add(b.img); break;
          case 'olhe':
            if (!midia.imagens.has(b.img)) E(cat, qb + ': imagem inexistente ' + b.img); else usados.imagens.add(b.img);
            if (!Array.isArray(b.pontos) || !b.pontos.length || !b.pontos.every(p => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 && str(p.titulo) && str(p.texto))) E(cat, qb + ': pontos com x e y de 0 a 1, título e texto');
            break;
          case 'peca':
            if (!ID.test(b.peca || '')) E(cat, qb + ': nome de peça simples');
            else if (!F.arquivos.has('aprendiz/pecas/' + b.peca + '.js')) E(cat, qb + ': falta o arquivo aprendiz/pecas/' + b.peca + '.js');
            if (b.args != null && (typeof b.args !== 'object' || Array.isArray(b.args))) E(cat, qb + ': args é objeto');
            else if (b.args) {
              // convenções dos args (CONTRATO.md): "fonte"/"fontes" são ids de fonte da unidade; "no"/"nos" são ids de nó; "conexoes" são ids de conexão
              const cf = (v, rot, ok) => { for (const x of [].concat(v)) if (!ok(x)) E(cat, qb + ': args.' + rot + ' inexistente: ' + x); };
              const anda = (o) => { if (!o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) {
                if (k === 'fonte' || k === 'fontes') cf(v, k, x => fontes.has(x));
                else if (k === 'no' || k === 'nos') cf(v, k, x => porNo.has(x));
                else if (k === 'conexoes') cf(v, k, x => conexoes.has(x));
                else if (typeof v === 'object') anda(v);
              } };
              anda(b.args);
            }
            if (!str(b.descricao, 20)) E(cat, qb + ': descrição para quem não vê o desenho');
            pecasU.push(b.peca);
            break;
          case 'citacao':
            if (!str(b.texto) || !str(b.obra) || !str(b.onde)) E(cat, qb + ': citação com texto, obra e onde');
            if (!fontes.has(b.fonte)) E(cat, qb + ': citação com fonte da unidade');
            break;
          case 'video': if (!midia.videos.has(b.video)) E(cat, qb + ': vídeo inexistente ' + b.video); else usados.videos.add(b.video); break;
          case 'filme': if (!midia.filmes.has(b.filme)) E(cat, qb + ': filme inexistente ' + b.filme); else usados.filmes.add(b.filme); break;
          case 'livro': if (!midia.livros.has(b.livro)) E(cat, qb + ': livro inexistente ' + b.livro); else usados.livros.add(b.livro); break;
          case 'aposta': if (!str(b.pergunta, 8)) E(cat, qb + ': aposta com pergunta'); apostas.add(b.id); break;
          case 'jogo':
            jogosU.push(b);
            if (!jogos.has(b.jogo)) E(cat, qb + ': jogo desconhecido ' + b.jogo);
            else if (b.jogo === 'aposta') { const c = conexoes.get(b.conexao); if (!c || !str(c.aposta)) E(cat, qb + ': jogo de aposta pede conexão com "aposta"'); }
            else if (b.jogo === 'imagine') { if (!str(b.texto, 20) || !str(b.decisao)) E(cat, qb + ': imagine pede texto e decisão'); }
            else if (b.jogo === 'cartas') { if (!porNo.has(b.de) || !porNo.has(b.para) || !str(b.texto)) E(cat, qb + ': cartas pede de, para (nós) e texto'); }
            else if (!str(b.texto, 10)) E(cat, qb + ': jogo pede texto');
            break;
          case 'lentes':
            if (!(u.lentes || []).length) E(cat, qb + ': bloco de lentes numa unidade sem lentes');
            if (b.ordem != null && !(Array.isArray(b.ordem) && b.ordem.every(l => lentesU.has(l)))) E(cat, qb + ': ordem com lentes da unidade');
            break;
          case 'debate': if (!debs.has(b.debate)) E(cat, qb + ': debate inexistente ' + b.debate); break;
          case 'exercicio': if (!str(b.texto, 20)) E(cat, qb + ': exercício com texto'); break;
          case 'fios': for (const c of b.conexoes || []) if (!conexoes.has(c)) E(cat, qb + ': conexão inexistente ' + c); break;
          case 'enquanto': if (b.nos != null && !(Array.isArray(b.nos) && b.nos.every(n => ei.some(x => x.no === n)))) E(cat, qb + ': nós do "enquanto isso"'); break;
          case 'verbete': { const V = VERB.get(b.no); if (!V || !(V.secoes || []).some(s => s && s.id === b.secao)) E(cat, qb + ': verbete ' + b.no + ' sem a seção ' + b.secao); break; }
        }
      }
    }
    for (const d of u.debates || []) { if (d.filme) usados.filmes.add(d.filme); if (d.livro) usados.livros.add(d.livro); }
    for (const k of u.cartoes || []) {
      const qk = q + ': cartão ' + k.id;
      if (!tiposCartao.has(k.tipo)) { E(cat, qk + ': tipo desconhecido'); continue; }
      if (k.tipo === 'pergunta' && (!str(k.frente) || !str(k.verso))) E(cat, qk + ': frente e verso');
      if (k.tipo === 'onde' && (!str(k.frente) || !porNo.has(k.no))) E(cat, qk + ': frente e nó');
      if (k.tipo === 'conexao' && !conexoes.has(k.conexao)) E(cat, qk + ': conexão inexistente');
      if (k.tipo === 'principio' && !princ.has(k.principio)) E(cat, qk + ': princípio inexistente');
      if (k.tipo === 'sua-resposta' && !apostas.has(k.aposta)) E(cat, qk + ': aposta inexistente na unidade');
      if (k.dias != null && !(Array.isArray(k.dias) && k.dias.every(d => int(d) && d > 0))) E(cat, qk + ': dias é lista de inteiros');
      if (k.img != null && !midia.imagens.has(k.img)) E(cat, qk + ': imagem inexistente');
    }

    // conexões que tocam a unidade: 3 ou mais, uma para outro domínio, uma para outra era
    const nosU = new Set(u.nos || []);
    const toca = [...conexoes.values()].filter(c => nosU.has(c.de) || nosU.has(c.para));
    const eraNo = id => { const n = porNo.get(id); return n && int(n.inicio) ? eraDe(n.inicio, eras).id : null; };
    if (toca.length < 3) E('ilhadas', q + ': menos de 3 conexões (' + toca.length + ')');
    if (!toca.some(c => porNo.get(c.de)?.dominio !== porNo.get(c.para)?.dominio)) E('ilhadas', q + ': nenhuma conexão para outro domínio');
    if (!toca.some(c => eraNo(c.de) !== eraNo(c.para))) E('ilhadas', q + ': nenhuma conexão para outra era');

    // fé: lentes lado a lado, a da tradição primeiro e do mesmo tamanho
    const midiasU = [...usados.videos].map(id => midia.videos.get(id)).concat([...usados.livros].map(id => midia.livros.get(id)));
    if (u.dominio === 'fe') {
      const L = u.lentes || [];
      if (L.length < 3) E('fe', q + ': unidade de fé pede 3 lentes ou mais (' + L.length + ')');
      else {
        if (L[0].id !== 'tradicao') E('fe', q + ': a primeira lente é a da tradição');
        const tam = l => (l.diz || '').length;
        const outras = L.filter(l => l.id !== 'tradicao'), trad = L.find(l => l.id === 'tradicao');
        const media = outras.reduce((s, l) => s + tam(l), 0) / Math.max(1, outras.length);
        if (trad && tam(trad) < 0.8 * media) E('fe', q + ': a lente da tradição tem ' + tam(trad) + ' letras, menos de 80% da média das outras (' + Math.round(media) + ')');
      }
      if (u.id === 'u09-umbanda' && L.length !== 6) E('fe', q + ': a U9 tem as seis lentes');
      if (!midiasU.some(m => m.voz === 'de_dentro') || !midiasU.some(m => m.voz === 'de_fora')) E('fe', q + ': em fé, um vídeo ou livro de dentro e um de fora');
    }

    // mínimo de conteúdo (aviso; erro com --estrito), menos na unidade de exemplo
    if (!u.exemplo) {
      const curta = !!(u.curta || (tr && tr.curta));
      const cenas = pecasU.filter(p => (B.cenas || []).includes(p));
      const genericas = pecasU.filter(p => (B.pecas_genericas || []).includes(p));
      const conta = (rot, v, min, max) => { if (v < min || (max != null && v > max)) A('minimo', q + ': ' + rot + ' ' + v + ' (pede ' + (max != null ? min + ' a ' + max : min + ' ou mais') + ')'); };
      if (curta) {
        conta('sessões', (u.sessoes || []).length, 1, 2); conta('afirmações', (u.afirmacoes || []).length, 3);
        conta('filmes', usados.filmes.size, 1); conta('livros', usados.livros.size, 1); conta('vídeos', usados.videos.size, 1); conta('imagens', usados.imagens.size, 2);
        conta('peças', pecasU.length, 1); conta('exercícios', (u.sessoes || []).flatMap(s => s.blocos || []).filter(b => b.t === 'exercicio').length, 1);
      } else {
        conta('sessões', (u.sessoes || []).length, 5, 7); conta('afirmações', (u.afirmacoes || []).length, 10, 15);
        conta('princípios', (u.principios || []).length, 1, 3); conta('filmes', usados.filmes.size, 2); conta('livros', usados.livros.size, 2, 4);
        conta('vídeos', usados.videos.size, 2, 4); conta('imagens', usados.imagens.size, 4, 6);
        // a volta 4 é um roteiro entre verbetes: em vez da cena própria das voltas 1 a 3, só peças genéricas e blocos
        // "verbete" (duas seções de verbete ou mais); o jogo de fim de unidade ("escreva") o teste confere
        if (u.volta === 4) conta('blocos "verbete"', (u.sessoes || []).flatMap(s => s.blocos || []).filter(b => b.t === 'verbete').length, 2);
        else conta('cenas próprias', cenas.length, 1);
        conta('peças genéricas', genericas.length, 1); conta('exercícios', (u.sessoes || []).flatMap(s => s.blocos || []).filter(b => b.t === 'exercicio').length, 1);
        conta('cartões', (u.cartoes || []).length, 6, 10); conta('jogos', jogosU.length + apostas.size, 4);
        if (u.estado !== 'pronta') A('minimo', q + ': ainda em rascunho');
      }
    }
  }
  for (const id of trilhaU.keys()) if (!F.unidades.some(x => x.u.id === id)) A('planejadas', 'unidade ' + id + ' ainda sem arquivo (aparece como planejada)');

  // --- texto: sem travessão, sem "<", "de memória" e "conferir" só na ressalva; endereços só https ---
  // o travessão é aceito só em titulo_original de vídeo (o título como o oEmbed devolveu); o "titulo" do vídeo vem limpo
  const varre = (obj, onde, chave = '', video = false) => {
    if (typeof obj === 'string') {
      if (/[—–]/.test(obj) && !(video && chave === 'titulo_original')) E('texto', onde + ' (' + chave + '): travessão');
      if (obj.includes('<')) E('texto', onde + ' (' + chave + '): "<" no texto');
      if (chave !== 'ressalva' && /de mem[óo]ria|\bconferir\b/i.test(obj)) E('texto', onde + ' (' + chave + '): "de memória" ou "conferir" fora da ressalva');
      if (/(^|_)url$|^pagina$/.test(chave) && obj !== '' && !URL_OK(obj)) E('texto', onde + ' (' + chave + '): endereço só https');
      return;
    }
    if (Array.isArray(obj)) { obj.forEach(x => varre(x, onde, chave, video)); return; }
    if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) varre(v, onde, k, video);
  };
  varre(F.nosFonte, 'nos.json');
  for (const r of F.remendos) varre(r.nos, 'nos-abertos/' + r.grupo);
  for (const { u, arquivo } of F.unidades) varre(u, 'u/' + arquivo);
  for (const { grupo, c } of F.conexoes) varre(c, 'conexoes/' + grupo);
  for (const { grupo, f } of F.fios) varre(f, 'conexoes/' + grupo);
  for (const k of Object.keys(F.midias)) for (const { grupo, m } of F.midias[k]) varre(m, 'midias/' + grupo, '', k === 'videos');
  varre(F.trilha, 'trilha.json');
  return { erros, avisos, notas };
}

/** aplica fonte/nos-abertos/*.json sobre nos.json: campos do remendo substituem os do nó; "novo": true acrescenta um nó */
export function aplicaRemendos(F) {
  const errosRemendo = [];
  const nos = ((F.nosFonte && F.nosFonte.nos) || []).map(n => ({ ...n }));
  const idx = new Map(nos.map((n, i) => [n.id, i]));
  const visto = new Map();
  for (const r of F.remendos || []) for (const p of r.nos) {
    if (!p || !ID.test(p.id || '')) { errosRemendo.push(r.grupo + ': remendo sem id'); continue; }
    if (visto.has(p.id)) { errosRemendo.push(r.grupo + ': o nó ' + p.id + ' também é remendado em ' + visto.get(p.id)); continue; }
    visto.set(p.id, r.grupo);
    const { novo, ...campos } = p;
    if (novo) {
      if (idx.has(p.id)) { errosRemendo.push(r.grupo + ': nó ' + p.id + ' marcado como novo, mas já existe'); continue; }
      idx.set(p.id, nos.length); nos.push(campos);
    } else {
      if (!idx.has(p.id)) { errosRemendo.push(r.grupo + ': nó ' + p.id + ' não existe (para acrescentar, "novo": true)'); continue; }
      nos[idx.get(p.id)] = { ...nos[idx.get(p.id)], ...campos };
    }
  }
  return { nos, errosRemendo };
}

/** roda o conferidor dos grupos (scripts/aprendiz-verbete.mjs) sobre a fonte: os verbetes de fonte/verbetes/, os remendos dos
 *  lotes (nos-abertos/<lote>.json) e as conexões e mídias dos lotes (conexoes/v4-<lote>.json, midias/v4-<lote>.json), com
 *  previstos.json no lugar da lista. Devolve [{ msg, aviso }]. Sem nada da v4 na fonte, não roda. */
export function conferidorV4(F, opcoes = {}) {
  const remV4 = F.remendos.filter(r => LOTE.test(r.grupo));
  const conV4 = F.brutos.conexoes.filter(x => ehLoteV4(x.grupo)), midV4 = F.brutos.midias.filter(x => ehLoteV4(x.grupo));
  if (!F.verbetes.length && !remV4.length && !conV4.length && !midV4.length) return [];
  const { nos: nosBase } = aplicaRemendos({ nosFonte: F.nosFonte, remendos: F.remendos.filter(r => !LOTE.test(r.grupo)) });
  const midiasFonte = {};
  for (const k of ['filmes', 'livros', 'videos', 'imagens']) midiasFonte[k] = F.midias[k].filter(x => !ehLoteV4(x.grupo)).map(x => x.m);
  const T = {
    errosLeitura: [], base: F.base, nosFonte: nosBase, trilha: F.trilha,
    lista: (F.previstos && F.previstos.itens) || [],
    unidadesFonte: F.unidades.map(x => x.u && x.u.id).filter(Boolean),
    conexoesFonte: F.conexoes.filter(x => !ehLoteV4(x.grupo)).map(x => x.c), midiasFonte,
    imgFonte: new Set([...F.arquivos].filter(a => a.startsWith('aprendiz/img/')).map(a => a.slice('aprendiz/img/'.length))),
    pecasFonte: new Set([...F.arquivos].filter(a => /^aprendiz\/pecas\/[^/]+\.js$/.test(a)).map(a => a.slice('aprendiz/pecas/'.length, -3))),
    rasc: {
      nos: remV4.map(r => ({ arquivo: 'nos-abertos/' + r.grupo + '.json', nome: r.grupo, d: r.d })),
      verbetes: F.verbetes.map(v => ({ arquivo: 'verbetes/' + v.arquivo, nome: v.arquivo.replace(/\.json$/, ''), d: v.d })),
      conexoes: conV4.map(x => ({ arquivo: 'conexoes/' + x.grupo + '.json', nome: x.grupo.slice(3), d: x.d })),
      midias: midV4.map(x => ({ arquivo: 'midias/' + x.grupo + '.json', nome: x.grupo.slice(3), d: x.d })),
      unidades: [], img: []
    }
  };
  const saida = [];
  try {
    const { porArquivo } = confereVerbetes(T, { estrito: false });
    for (const [arq, r] of porArquivo) {
      for (const m of r.erros) saida.push({ msg: arq + ': ' + m, aviso: false });
      for (const m of r.avisos) saida.push({ msg: arq + ': ' + m, aviso: true });
    }
  } catch (e) { saida.push({ msg: 'o conferidor dos verbetes parou: ' + e.message, aviso: false }); }
  return saida;
}

// ---------- geração ----------
export function eraDe(ano, eras) {
  for (const e of eras) if (ano >= e.inicio && ano < e.fim) return e;
  return ano < eras[0].inicio ? eras[0] : eras[eras.length - 1];
}
/** ano -> x de 0 (o mais antigo) a 1 (agora), na escala logarítmica de anos atrás. Igual a APRENDIZ.util.xTempo. */
export function xTempo(ano, esc) {
  let d = esc.hoje - ano - (ano < 0 ? 1 : 0);
  d = Math.min(esc.max, Math.max(esc.min, d));
  return (Math.log(esc.max) - Math.log(d)) / (Math.log(esc.max) - Math.log(esc.min));
}
const r4 = v => Math.round(v * 10000) / 10000;
const sha8 = t => createHash('sha1').update(t).digest('hex').slice(0, 8);
const norm = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
/** norm sem palavra repetida (a busca procura cada palavra da consulta dentro do texto; repetir não ajuda e pesa) */
const normU = t => [...new Set(norm(t).split(' '))].filter(Boolean).join(' ');

/** posição na constelação: x = tempo; y = raia do domínio, com sub-raias para os nós não se encostarem */
function posicoes(nos, B) {
  const L = B.dominios.length, alturaRaia = 1 / L, K = 7, passo = alturaRaia / (K + 1), largura = 0.03;
  const desloc = [0, 1, -1, 2, -2, 3, -3];
  const xy = new Map();
  B.dominios.forEach((d, i) => {
    const centro = (i + 0.5) * alturaRaia;
    const daRaia = nos.filter(n => n.dominio === d.id).map(n => ({ id: n.id, x: xTempo(n.inicio, B.escala) })).sort((a, b) => a.x - b.x || (a.id < b.id ? -1 : 1));
    const fim = new Array(K).fill(-1);
    for (const n of daRaia) {
      let k = fim.findIndex(f => f < n.x - largura);
      if (k < 0) { let menor = 0; for (let j = 1; j < K; j++) if (fim[j] < fim[menor]) menor = j; k = menor; }
      fim[k] = n.x;
      xy.set(n.id, [r4(n.x), r4(centro + desloc[k] * passo)]);
    }
  });
  return xy;
}

/** JSON com uma linha por item de lista de topo (diffs pequenos no git) */
function serializa(obj) {
  const partes = Object.entries(obj).map(([k, v]) => {
    if (Array.isArray(v) && v.length && typeof v[0] === 'object') return '  ' + JSON.stringify(k) + ': [\n' + v.map(x => '    ' + JSON.stringify(x)).join(',\n') + '\n  ]';
    return '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v);
  });
  return '{\n' + partes.join(',\n') + '\n}\n';
}
const comVersao = (obj) => { const corpo = serializa(obj); return serializa({ v: obj.v, versao: sha8(corpo), ...Object.fromEntries(Object.entries(obj).filter(([k]) => k !== 'v')) }); };

/** gera os arquivos de dados/ a partir da fonte (já validada). Devolve { 'atlas.json': texto, 'u/<id>.json': texto, ... } */
export function gera(F) {
  const B = F.base, T = F.trilha;
  const { nos } = aplicaRemendos(F);
  const regioes = new Map(B.regioes.map(r => [r.id, r]));
  const unidades = F.unidades.map(x => x.u);
  const porNo = new Map(nos.map(n => [n.id, n]));
  // só as conexões com as duas pontas no atlas; as pendentes (uma ponta só em previstos.json) vão para o verbete da outra ponta
  const conexoes = F.conexoes.filter(({ c }) => porNo.has(c.de) && porNo.has(c.para)).map(({ grupo, c }) => ({ ...c, grupo, era_de: eraDe(porNo.get(c.de).inicio, B.eras).id, era_para: eraDe(porNo.get(c.para).inicio, B.eras).id }));
  const PREV = previstosDe(F);
  const VERB = F.verbetes.map(x => x.d).filter(V => V && porNo.has(V.no)).sort((a, b) => (a.no < b.no ? -1 : 1));
  const verbeteDe = new Map(VERB.map(V => [V.no, V]));
  const fios = F.fios.map(({ grupo, f }) => ({ ...f, grupo }));
  const nCon = new Map();
  for (const c of conexoes) for (const id of [c.de, c.para]) nCon.set(id, (nCon.get(id) || 0) + 1);

  // ordem das unidades: as da trilha na ordem das voltas, depois as que só existem em arquivo (exemplo)
  const ordem = [...T.voltas.flatMap(v => v.unidades), ...T.unidades.map(u => u.id)].filter((id, i, l) => l.indexOf(id) === i);
  for (const u of unidades) if (!ordem.includes(u.id)) ordem.push(u.id);
  const arquivoDe = new Map(unidades.map(u => [u.id, u]));

  // mídias: quem pede cada uma
  const pedido = new Map();
  const marca = (id, u) => { if (!pedido.has(id)) pedido.set(id, []); if (!pedido.get(id).includes(u)) pedido.get(id).push(u); };
  for (const u of unidades) {
    for (const se of u.sessoes) for (const b of se.blocos) {
      if (b.t === 'foto' || b.t === 'olhe') marca(b.img, u.id);
      if (b.t === 'video') marca(b.video, u.id);
      if (b.t === 'filme') marca(b.filme, u.id);
      if (b.t === 'livro') marca(b.livro, u.id);
    }
    for (const d of u.debates || []) { if (d.filme) marca(d.filme, u.id); if (d.livro) marca(d.livro, u.id); }
    for (const k of u.cartoes || []) if (k.img) marca(k.img, u.id);
  }
  const pedidoV = new Map();
  for (const V of VERB) for (const id of midiasDoVerbete(V)) { if (!pedidoV.has(id)) pedidoV.set(id, []); pedidoV.get(id).push(V.no); }
  const midias = {};
  for (const k of ['filmes', 'livros', 'videos', 'imagens']) midias[k] = F.midias[k].map(({ grupo, m }) => ({ ...m, grupo, pedido_por: pedido.get(m.id) || [], ...(pedidoV.has(m.id) ? { pedido_por_verbete: pedidoV.get(m.id) } : {}) }));
  const midiaPorId = new Map(Object.values(midias).flat().map(m => [m.id, m]));

  const toca = u => { const s = new Set(u.nos); return conexoes.filter(c => s.has(c.de) || s.has(c.para)); };
  const ancoraDe = (id, extra) => { const n = porNo.get(id); return { no: id, lugar: extra?.lugar ?? n.lugar, ano: extra?.ano ?? n.inicio, quando_txt: extra?.quando_txt ?? n.quando_txt, lat: n.lat, lon: n.lon }; };
  const resumoU = [];
  const unidadesDoNo = new Map();
  for (const id of ordem) {
    const tr = T.unidades.find(u => u.id === id), u = arquivoDe.get(id);
    if (u) {
      for (const n of u.nos) { if (!unidadesDoNo.has(n)) unidadesDoNo.set(n, []); unidadesDoNo.get(n).push(id); }
      const blocos = u.sessoes.flatMap(s => s.blocos);
      const pecas = [...new Set(blocos.filter(b => b.t === 'peca').map(b => b.peca))];
      // os verbetes que os blocos "verbete" da unidade mostram (volta 4): "Guardar a trilha inteira" leva estes também
      const verbs = [...new Set(blocos.filter(b => b.t === 'verbete' && verbeteDe.has(b.no)).map(b => b.no))];
      const graus = { alta: 0, media: 0, baixa: 0 }; for (const a of u.afirmacoes || []) graus[a.certeza]++;
      const ancora = ancoraDe(u.ancora.no, u.ancora);
      resumoU.push({
        id, n: u.n, volta: u.volta, titulo: u.titulo, curto: u.curto, pergunta: u.pergunta, resumo: u.resumo,
        dominio: u.dominio, dominios2: u.dominios2, estado: u.estado, curta: !!(u.curta || tr?.curta), exemplo: !!u.exemplo,
        revisao_externa: u.revisao_externa, ancora, era: eraDe(ancora.ano, B.eras).id, nos: u.nos,
        sessoes: u.sessoes.map(s => ({ id: s.id, tipo: s.tipo, titulo: s.titulo, minutos: s.minutos ?? null })),
        minutos: u.sessoes.reduce((t, s) => t + (s.minutos || 0), 0),
        tem: {
          filmes: blocos.filter(b => b.t === 'filme').length, livros: blocos.filter(b => b.t === 'livro').length, videos: blocos.filter(b => b.t === 'video').length,
          imagens: new Set(blocos.filter(b => b.t === 'foto' || b.t === 'olhe').map(b => b.img)).size, lentes: (u.lentes || []).length,
          cenas: pecas.filter(p => (B.cenas || []).includes(p)), pecas, jogos: blocos.filter(b => b.t === 'jogo').length + blocos.filter(b => b.t === 'aposta').length,
          cartoes: (u.cartoes || []).length, afirmacoes: (u.afirmacoes || []).length, graus
        },
        n_conexoes: toca(u).length, ...(verbs.length ? { verbetes: verbs } : {}), versao: sha8(JSON.stringify(u))
      });
    } else if (tr) {
      const ancora = ancoraDe(tr.ancora);
      resumoU.push({
        id, n: tr.n, volta: tr.volta, titulo: tr.titulo, curto: tr.curto, pergunta: tr.pergunta, resumo: tr.pergunta,
        dominio: tr.dominio, dominios2: tr.dominios2 || [], estado: 'planejada', curta: !!tr.curta, exemplo: false,
        revisao_externa: null, ancora, era: eraDe(ancora.ano, B.eras).id, nos: nos.filter(n => n.unidade === id).map(n => n.id),
        sessoes: [], minutos: 0, tem: null, n_conexoes: 0, versao: null
      });
    }
  }
  for (const n of nos) if (n.unidade && !arquivoDe.has(n.unidade)) { if (!unidadesDoNo.has(n.id)) unidadesDoNo.set(n.id, []); if (!unidadesDoNo.get(n.id).includes(n.unidade)) unidadesDoNo.get(n.id).push(n.unidade); }

  const xy = posicoes(nos, B);
  // "unidade" é a primeira unidade da trilha que lista o nó. Os nós dos lotes da v4 chegam sem ela (são dos verbetes);
  // quando uma unidade da trilha passa a listá-los (a U35, da volta 4), o gerador a preenche aqui, sem mexer no lote.
  const naTrilhaU = new Set(T.voltas.flatMap(v => v.unidades || []));
  const nosSaida = nos.map(n => {
    const V = verbeteDe.get(n.id);
    const dono = n.unidade != null ? n.unidade : ((unidadesDoNo.get(n.id) || []).find(id => naTrilhaU.has(id)) || null);
    return {
      ...n, unidade: dono, era: eraDe(n.inicio, B.eras).id, continente: regioes.get(n.regiao).continente, xy: xy.get(n.id),
      unidades: unidadesDoNo.get(n.id) || [], n_conexoes: nCon.get(n.id) || 0,
      ...(V ? { verbete: V.tamanho, molde: V.molde, nomes: V.nomes || [] } : {})
    };
  });
  const noSaida = new Map(nosSaida.map(n => [n.id, n]));

  const baseSaida = Object.fromEntries(Object.entries(B).filter(([k]) => !['v', 'sobre'].includes(k)));
  const atlas = {
    v: 1, ...baseSaida,
    trilha: { voltas: T.voltas },
    unidades: resumoU,
    nos: nosSaida
  };
  const saida = {};
  saida['atlas.json'] = comVersao(atlas);
  saida['conexoes.json'] = comVersao({ v: 1, tipos: B.tipos_conexao, tracos: B.tracos, bases: B.bases_conexao, conexoes, fios });
  saida['midias.json'] = comVersao({ v: 1, ...midias });

  const itens = [];
  const dom = new Map(B.dominios.map(d => [d.id, d.nome]));
  // busca.json leva o leve (título, nomes, lugar, quando); o resumo e o texto do verbete vão em busca-texto.json, sob demanda
  for (const n of nosSaida) itens.push({
    k: 'no', id: n.id, t: n.titulo, s: dom.get(n.dominio) + ' · ' + n.quando_txt + ' · ' + n.lugar, d: n.dominio, tp: n.tipo,
    ...(n.verbete ? { m: n.molde, vb: n.verbete, ...(n.nomes.length ? { o: n.nomes } : {}) } : {}),
    // o nome curto vale como o título na ordem dos resultados ("Cruzadas" traz primeiro o ponto das Cruzadas)
    ...(n.curto && norm(n.curto) !== norm(n.titulo) ? { c: n.curto } : {}),
    n: normU([n.titulo, n.curto, ...(n.nomes || []), n.lugar, n.quando_txt].join(' '))
  });
  for (const u of resumoU) if (!u.exemplo) itens.push({ k: 'unidade', id: u.id, t: u.titulo, s: 'Unidade ' + u.n + ' · ' + u.pergunta, d: u.dominio, ...(u.curto && norm(u.curto) !== norm(u.titulo) ? { c: u.curto } : {}), n: norm([u.titulo, u.curto, u.pergunta, u.ancora.lugar].join(' ')) });
  for (const m of midias.filmes) itens.push({ k: 'filme', id: m.id, t: m.titulo, s: 'Filme · ' + m.ano + ' · ' + m.direcao, n: norm([m.titulo, m.titulo_original, m.direcao, m.ano].join(' ')) });
  for (const m of midias.livros) itens.push({ k: 'livro', id: m.id, t: m.titulo, s: 'Livro · ' + m.autor + ' · ' + m.trecho, n: norm([m.titulo, m.autor, m.trecho].join(' ')) });
  for (const m of midias.videos) itens.push({ k: 'video', id: m.id, t: m.titulo, s: 'Vídeo · ' + m.canal, n: norm([m.titulo, m.canal].join(' ')) });
  for (const f of fios) itens.push({ k: 'fio', id: f.id, t: f.titulo, s: 'Fio · ' + f.pergunta, n: norm([f.titulo, f.pergunta].join(' ')) });
  saida['busca.json'] = comVersao({ v: 1, itens });
  saida['busca-texto.json'] = comVersao({ v: 1, itens: nosSaida.map(n => ({ id: n.id, n: normU([n.resumo, textoDeBusca(verbeteDe.get(n.id))].join(' ')) })) });
  saida['estante.json'] = comVersao(estante(nosSaida, B));

  // lentes.json (volta 3): o que as unidades já dizem, junto num lugar, para a tabela caso × lente da U34 e para os
  // brinquedos "Troque a lente" e "Advogado do outro lado". Nada aqui é texto novo.
  const v3 = T.voltas.find(v => Array.isArray(v.teorias) && v.teorias.length) || null;
  const teorias = v3 ? v3.teorias.map(t => ({ id: t.id, nome: t.nome, unidade: t.unidade, lente: t.lente, no: t.no, pergunta: t.pergunta, esconde: t.esconde || [], ano: (() => { const r = resumoU.find(x => x.id === t.unidade); return r && r.ancora ? r.ancora.ano : null; })() })) : [];
  const casosV = v3 && Array.isArray(v3.casos) ? v3.casos.map(c => ({ id: c.id, nome: c.nome, no: c.no, onde: c.onde, voz_de: c.voz_de })) : [];
  const lado = a => a ? { texto: a.texto, de_quem: a.de_quem || '', certeza: a.certeza, ressalva: a.ressalva || '' } : null;
  const tabela = {}, cartas = [], posicoesDeb = [];
  for (const id of ordem) {
    const u = arquivoDe.get(id);
    if (!u || u.exemplo) continue;
    const af = x => (u.afirmacoes || []).find(a => a.id === x) || null;
    const t = teorias.find(x => x.unidade === u.id);
    let deu = false;
    for (const l of u.lentes || []) {
      const eh = !!(t && !deu && l.id === t.lente);
      if (eh) deu = true;
      cartas.push({ unidade: u.id, lente: l.id, teoria: eh ? t.id : null, diz: l.diz, quem: l.quem || '', objecao: l.objecao || '', certeza: l.certeza, ressalva: l.ressalva || '' });
    }
    for (const d of u.debates || []) {
      const m = midiaPorId.get(d.filme || d.livro);
      posicoesDeb.push({ unidade: u.id, debate: d.id, antes: d.antes, midia: m ? m.titulo : '', posicoes: (d.posicoes || []).map(p => ({ titulo: p.titulo, argumento: p.argumento })) });
    }
    for (const c of u.casos || []) {
      const cel = { voz: lado(af(c.voz)), diz: lado(af(c.diz)), origem: c.origem, nao_ve: c.nao_ve || '' };
      if (c.nao_ve_de !== undefined) cel.nao_ve_de = c.nao_ve_de || null;
      (tabela[c.caso] = tabela[c.caso] || {})[u.id] = cel;
    }
  }
  saida['lentes.json'] = comVersao({ v: 1, teorias, casos: casosV, tabela, cartas, posicoes: posicoesDeb });

  for (const u of unidades) {
    const usa = new Set(pedido.size ? [...pedido.entries()].filter(([, us]) => us.includes(u.id)).map(([id]) => id) : []);
    const res = { filmes: [], livros: [], videos: [], imagens: [] };
    for (const id of usa) { const m = midiaPorId.get(id); if (m) res[{ f: 'filmes', l: 'livros', v: 'videos', i: 'imagens' }[id[0]]].push(m); }
    for (const k of Object.keys(res)) res[k].sort((a, b) => (a.id < b.id ? -1 : 1));
    const conU = toca(u);
    saida['u/' + u.id + '.json'] = JSON.stringify({ ...u, versao: sha8(JSON.stringify(u)), midias: res, conexoes: conU }) + '\n';
  }

  // os verbetes (dados/v/<id>.json): o verbete da fonte, as mídias resolvidas, as conexões (com as pendentes), os fios e o "Daqui para onde"
  const prontaPorId = new Map(conexoes.map(c => [c.id, c]));
  const todasCon = F.conexoes.map(({ grupo, c }) => ({ ...c, grupo }));
  const abertos = nosSaida.filter(n => n.estado === 'aberto');
  for (const V of VERB) {
    const id = V.no, p = noSaida.get(id);
    const usa = midiasDoVerbete(V);
    const res = { filmes: [], livros: [], videos: [], imagens: [] };
    for (const mid of [...usa].sort()) { const m = midiaPorId.get(mid); if (m) res[{ f: 'filmes', l: 'livros', v: 'videos', i: 'imagens' }[mid[0]]].push(m); }
    const conV = todasCon.filter(c => c.de === id || c.para === id).sort((a, b) => (a.id < b.id ? -1 : 1)).map(c => {
      const outro = c.de === id ? c.para : c.de, pronta = prontaPorId.get(c.id);
      return pronta ? { ...pronta, outro, outro_titulo: noSaida.get(outro).titulo, pendente: false } : { ...c, outro, outro_titulo: (PREV.get(outro) || {}).t || outro, pendente: true };
    });
    const fiosV = [];
    for (const f of fios) (f.passos || []).forEach((ps, i) => {
      if (ps.no !== id) return;
      const ant = f.passos[i - 1], dep = f.passos[i + 1];
      fiosV.push({ id: f.id, titulo: f.titulo, pergunta: f.pergunta, passo: i, total: f.passos.length,
        antes: ant ? { no: ant.no, titulo: noSaida.get(ant.no)?.titulo || ant.no, ponte: ant.ponte || '' } : null,
        depois: dep ? { no: dep.no, titulo: noSaida.get(dep.no)?.titulo || dep.no, ponte: ps.ponte || '' } : null });
    });
    const corpo = {
      no: id, molde: V.molde, tamanho: V.tamanho, fe_hoje: V.fe_hoje || null, nomes: V.nomes || [],
      secoes: V.secoes || [], afirmacoes: V.afirmacoes || [], cartoes: V.cartoes || [], vozes: V.vozes || [], ver_e_ler: V.ver_e_ler || [],
      perguntas: V.perguntas || [], revisao_externa: V.revisao_externa || null, fontes: V.fontes || [],
      lentes: V.lentes || [], principios: V.principios || [], debates: V.debates || [], sem_imagem: V.sem_imagem || null,
      midias: res, conexoes: conV, fios: fiosV,
      daqui: {
        documentadas: conV.filter(c => !c.pendente && c.base === 'documentada').map(c => c.id),
        leituras: conV.filter(c => !c.pendente && c.base === 'leitura').map(c => c.id),
        fios: [...new Set(fiosV.map(f => f.id))],
        ao_mesmo_tempo: aoMesmoTempo(p, abertos),
        unidades: p.unidades
      }
    };
    saida['v/' + id + '.json'] = JSON.stringify({ v: 1, versao: sha8(JSON.stringify(corpo)), ...corpo }) + '\n';
  }
  return saida;
}

/** ids das mídias que um verbete cita: blocos, img dos cartões e dos args das peças, vozes, ver e ler, debates */
export function midiasDoVerbete(V) {
  const s = new Set();
  const poe = x => { if (typeof x === 'string' && x) s.add(x); };
  const imgs = o => { if (!o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (k === 'img') [].concat(v).forEach(poe); else if (typeof v === 'object') imgs(v); } };
  for (const se of V.secoes || []) for (const b of (se && se.blocos) || []) {
    if (!b) continue;
    if (b.t === 'foto' || b.t === 'olhe') poe(b.img);
    if (b.t === 'video') poe(b.video);
    if (b.t === 'filme') poe(b.filme);
    if (b.t === 'livro') poe(b.livro);
    if (b.t === 'peca') imgs(b.args);
  }
  for (const k of V.cartoes || []) if (k) poe(k.img);
  for (const v of V.vozes || []) if (v) { poe(v.video); poe(v.livro); }
  for (const x of V.ver_e_ler || []) if (x) { poe(x.filme); poe(x.livro); poe(x.video); }
  for (const d of V.debates || []) if (d) { poe(d.filme); poe(d.livro); }
  return s;
}

/** o texto do verbete que entra em busca-texto.json: títulos dos blocos e a seção de abertura, até 600 letras */
function textoDeBusca(V) {
  if (!V) return '';
  const partes = [];
  for (const se of V.secoes || []) for (const b of (se && se.blocos) || []) if (b && b.titulo) partes.push(b.titulo);
  const abre = (V.secoes || [])[0];
  for (const b of (abre && abre.blocos) || []) if (b && b.t === 'texto') partes.push(...(b.texto || []));
  return partes.join(' ').slice(0, 600);
}

/** "no mesmo tempo, em outro lugar": dois pontos abertos de outro continente (nunca "mundo"), de início mais perto;
 *  no empate, o que tem verbete e depois o id; os dois de continentes diferentes quando dá (entre os 10 mais perto) */
function aoMesmoTempo(p, abertos) {
  const cand = abertos.filter(n => n.id !== p.id && n.continente !== 'mundo' && n.continente !== p.continente)
    .map(n => ({ n, d: Math.abs(n.inicio - p.inicio) }))
    .sort((a, b) => a.d - b.d || (b.n.verbete ? 1 : 0) - (a.n.verbete ? 1 : 0) || (a.n.id < b.n.id ? -1 : 1)).map(x => x.n);
  if (!cand.length) return [];
  const seg = cand.slice(1, 10).find(n => n.continente !== cand[0].continente) || cand[1];
  return seg ? [cand[0].id, seg.id] : [cand[0].id];
}

/** a Estante (dados/estante.json): todos os pontos abertos, por prateleira (molde), continente e era */
function estante(nosSaida, B) {
  const moldes = Object.entries(B.moldes || {});
  const ordemP = new Map(moldes.map(([id], i) => [id, i]));
  const ordemC = new Map((B.continentes || []).map((c, i) => [c.id, i]));
  const itens = nosSaida.filter(n => n.estado === 'aberto').map(n => ({
    id: n.id, t: n.titulo, p: n.molde || (B.molde_do_tipo || {})[n.tipo] || 'cosmovisao', m: n.molde || null, vb: n.verbete || null,
    tp: n.tipo, d: n.dominio, c: n.continente, r: n.regiao, e: n.era, a: n.inicio, q: n.quando_txt, u: n.unidades.length
  })).sort((a, b) => (ordemP.get(a.p) ?? 99) - (ordemP.get(b.p) ?? 99) || (ordemC.get(a.c) ?? 99) - (ordemC.get(b.c) ?? 99) || a.a - b.a || (a.id < b.id ? -1 : 1));
  const conta = f => itens.filter(f).length;
  return {
    v: 1,
    prateleiras: moldes.map(([id, M]) => ({ id, nome: M.prateleira || M.nome, n: conta(x => x.p === id), completos: conta(x => x.p === id && x.vb === 'completo'), curtos: conta(x => x.p === id && x.vb === 'curto'), sem_verbete: conta(x => x.p === id && !x.vb) })),
    continentes: (B.continentes || []).map(c => ({ id: c.id, nome: c.nome, n: conta(x => x.c === c.id) })),
    eras: (B.eras || []).map(e => ({ id: e.id, nome: e.nome, n: conta(x => x.e === e.id) })),
    itens
  };
}

// ---------- linha de comando ----------
async function principal() {
  const estrito = process.argv.includes('--estrito'), conferir = process.argv.includes('--conferir');
  const F = await leFonte();
  const { erros, avisos, notas } = valida(F, { estrito });
  for (const a of avisos) console.log('aviso  [' + a.cat + '] ' + a.msg);
  if (process.argv.includes('--notas')) for (const a of notas) console.log('nota   [' + a.cat + '] ' + a.msg);
  if (erros.length) {
    for (const e of erros) console.log('ERRO   [' + e.cat + '] ' + e.msg);
    console.log('\n' + erros.length + ' erro(s): nada foi gravado.');
    process.exit(1);
  }
  const saida = gera(F);
  const dir = new URL('aprendiz/dados/', RAIZ);
  let mudou = 0, iguais = 0, apagados = 0;
  if (!conferir) { await mkdir(new URL('u/', dir), { recursive: true }); await mkdir(new URL('v/', dir), { recursive: true }); }
  for (const [nome, texto] of Object.entries(saida)) {
    const alvo = new URL(nome, dir);
    const antes = await readFile(alvo, 'utf8').catch(() => null);
    if (antes === texto) { iguais++; continue; }
    mudou++;
    if (conferir) console.log('diferente: dados/' + nome);
    else await writeFile(alvo, texto);
  }
  for (const sub of ['u/', 'v/']) for (const n of await lista('aprendiz/dados/' + sub, RAIZ)) {
    if (n.endsWith('.json') && !saida[sub + n]) { apagados++; if (conferir) console.log('sobrando: dados/' + sub + n); else await unlink(new URL(sub + n, dir)); }
  }
  const nNos = JSON.parse(saida['atlas.json']).nos.length;
  const nV = Object.keys(saida).filter(k => k.startsWith('v/')).length, nPend = notas.filter(x => x.cat === 'pendentes').length;
  console.log((conferir ? 'conferido: ' : 'gerado: ') + Object.keys(saida).length + ' arquivos (' + mudou + ' ' + (conferir ? 'diferentes' : 'gravados') + ', ' + iguais + ' iguais, ' + apagados + (conferir ? ' sobrando' : ' apagados') + '); ' + nNos + ' nós, ' + F.unidades.length + ' unidade(s) com arquivo, ' + nV + ' verbete(s), ' + F.conexoes.length + ' conexões (' + nPend + ' pendente(s), à espera do outro ponto; --notas lista), ' + avisos.length + ' aviso(s).');
  if (conferir && (mudou || apagados)) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
