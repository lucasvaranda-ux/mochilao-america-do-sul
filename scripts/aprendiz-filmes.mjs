// Aprendiz: cartaz e onde assistir dos filmes das unidades, tirados do Whatch (telas/posteres.json e telas/streaming.json).
// Grava aprendiz/dados/filmes-onde.json só com os filmes que alguma unidade pede (bloco "filme" ou debate sobre filme).
// Rodar: node scripts/aprendiz-filmes.mjs            (grava se mudou)
//        node scripts/aprendiz-filmes.mjs --conferir (não grava; diz se o arquivo está em dia)
// Sem rede. A saída não depende do relógio (as datas vêm dos arquivos do Telas), então rodar de novo sem mudança não muda nada.
// O cartaz é a cópia local do Whatch (/telas/cartazes/<hash>.webp), porque a página do Aprendiz só aceita imagem do próprio site.
import { readFile, writeFile, access } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { leFonte } from './aprendiz-atlas.mjs';

const RAIZ = new URL('../', import.meta.url);
const existe = async (p, raiz) => access(new URL(p, raiz)).then(() => true, () => false);
const lista = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()).slice(0, 12) : []);
const LOCAL = /^\/telas\/cartazes\/[a-f0-9]{16}\.(webp|jpg|jpeg|png)$/;
// filmes que nunca ganham o cartaz do Whatch, mesmo que o robô de pôsteres ache um: o de Dez Canoas (U30) é foto de
// atores yolŋu e o de Geração Roubada (U46), de atrizes aborígines, e o Aprendiz não mostra foto de povos aborígenes.
// Sem cartaz, a página desenha um (título e ano).
export const SEM_CARTAZ = new Set(['f-u30-dez-canoas', 'f-v4-povos-aborigines-geracao-roubada']);
const IMDB = /^tt\d{7,8}$/;

/** os filmes que as unidades pedem: [{ id, imdb, telas_id, titulo, unidades }] */
export function filmesDasUnidades(F) {
  const porId = new Map(F.midias.filmes.map(({ m }) => [m.id, m]));
  const pede = new Map();
  const marca = (id, u) => { if (!porId.has(id)) return; if (!pede.has(id)) pede.set(id, new Set()); pede.get(id).add(u); };
  for (const { u } of F.unidades) {
    if (u.exemplo) continue;
    for (const se of u.sessoes || []) for (const b of se.blocos || []) if (b.t === 'filme') marca(b.filme, u.id);
    for (const d of u.debates || []) if (d.filme) marca(d.filme, u.id);
  }
  return [...pede.entries()].map(([id, us]) => ({ ...porId.get(id), unidades: [...us].sort() })).sort((a, b) => (a.imdb < b.imdb ? -1 : a.imdb > b.imdb ? 1 : 0));
}

/** monta o texto de aprendiz/dados/filmes-onde.json */
export async function geraFilmesOnde(raiz = RAIZ) {
  const F = await leFonte(raiz);
  const P = JSON.parse(await readFile(new URL('telas/posteres.json', raiz), 'utf8'));
  const S = JSON.parse(await readFile(new URL('telas/streaming.json', raiz), 'utf8'));
  const itensP = P.itens || {}, titulos = S.titulos || {};
  // índices por IMDb; entre várias entradas com o mesmo IMDb, a do próprio filme vence a da saga ("saga-…")
  const porImdb = (obj) => {
    const m = new Map();
    for (const k of Object.keys(obj).sort()) {
      const v = obj[k]; if (!v || !IMDB.test(v.imdb || '')) continue;
      const atual = m.get(v.imdb);
      if (!atual || (atual[0].startsWith('saga-') && !k.startsWith('saga-'))) m.set(v.imdb, [k, v]);
    }
    return m;
  };
  const pI = porImdb(itensP), sI = porImdb(titulos);
  const itens = {};
  const resumo = { filmes: 0, com_cartaz: 0, com_onde: 0, sem_nada: [] };
  for (const f of filmesDasUnidades(F)) {
    if (!IMDB.test(f.imdb || '')) continue;
    resumo.filmes++;
    const p = (f.telas_id && itensP[f.telas_id] && [f.telas_id, itensP[f.telas_id]]) || pI.get(f.imdb) || null;
    const s = (f.telas_id && titulos[f.telas_id] && [f.telas_id, titulos[f.telas_id]]) || sI.get(f.imdb) || null;
    const it = { filme: f.id, telas_id: (s && s[0]) || (p && !p[0].startsWith('saga-') && p[0]) || f.telas_id || null, unidades: f.unidades };
    if (p && !SEM_CARTAZ.has(f.id) && LOCAL.test(p[1].local || '') && await existe(p[1].local.slice(1), raiz)) {
      it.cartaz = p[1].local;
      if (Number.isInteger(p[1].w) && Number.isInteger(p[1].h)) { it.w = p[1].w; it.h = p[1].h; }
      it.cartaz_de = p[1].fonte === 'tmdb' ? 'TMDB' : 'Wikipedia';
      resumo.com_cartaz++;
    }
    if (s) {
      for (const k of ['assinatura', 'gratis', 'anuncios', 'aluguel', 'compra']) it[k] = lista(s[1][k]);
      if (typeof s[1].link === 'string' && /^https:\/\/www\.themoviedb\.org\/[^\s<>"']+$/.test(s[1].link)) it.link = s[1].link;
      it.atualizado_em = S.atualizado_em || null;
      if (['assinatura', 'gratis', 'anuncios', 'aluguel', 'compra'].some(k => it[k].length)) resumo.com_onde++;
    }
    if (!it.cartaz && !s) resumo.sem_nada.push(f.id);
    itens[f.imdb] = it;
  }
  const saida = {
    v: 1,
    sobre: 'Cartaz e onde assistir no Brasil dos filmes das unidades, tirados do Whatch (telas/posteres.json e telas/streaming.json) por scripts/aprendiz-filmes.mjs. Não editar à mão.',
    fonte: 'Cartazes: ' + (P.fonte || 'Whatch') + '. Onde assistir: ' + (S.fonte || 'JustWatch') + ' (' + (S.pais || 'BR') + ').',
    cartazes_em: typeof P.gerado_em === 'string' ? P.gerado_em.slice(0, 10) : null,
    atualizado_em: S.atualizado_em || null,
    itens
  };
  const texto = '{\n' + Object.entries(saida).map(([k, v]) => k === 'itens'
    ? '  "itens": {\n' + Object.entries(v).map(([i, x]) => '    ' + JSON.stringify(i) + ': ' + JSON.stringify(x)).join(',\n') + '\n  }'
    : '  ' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n';
  return { texto, resumo };
}

async function principal() {
  const conferir = process.argv.includes('--conferir');
  const { texto, resumo } = await geraFilmesOnde();
  const alvo = new URL('aprendiz/dados/filmes-onde.json', RAIZ);
  const antes = await readFile(alvo, 'utf8').catch(() => null);
  const igual = antes === texto;
  if (!conferir && !igual) await writeFile(alvo, texto);
  console.log((conferir ? (igual ? 'em dia' : 'DIFERENTE') : (igual ? 'sem mudança' : 'gravado')) + ': ' + resumo.filmes + ' filmes, ' + resumo.com_cartaz + ' com cartaz, ' + resumo.com_onde + ' com onde assistir' + (resumo.sem_nada.length ? '; sem nada do Whatch: ' + resumo.sem_nada.join(', ') : ''));
  if (conferir && !igual) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
