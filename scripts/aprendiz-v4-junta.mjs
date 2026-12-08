// Aprendiz, expansão v4: copia o rascunho dos grupos de pesquisa (rascunho/aprendiz-v4/) para a fonte (aprendiz/fonte/),
// sem mexer no que já está igual. Depois, rodar node scripts/aprendiz-atlas.mjs e o teste.
// Rodar: node scripts/aprendiz-v4-junta.mjs                    (todos os lotes do rascunho)
//        node scripts/aprendiz-v4-junta.mjs --lote g01a,g08c   (só esses lotes)
//        node scripts/aprendiz-v4-junta.mjs --so-prontos       (só os lotes que passam em scripts/aprendiz-verbete.mjs --estrito)
//        node scripts/aprendiz-v4-junta.mjs --conferir         (não grava; diz o que mudaria e sai com 1 se algo mudaria)
//        --pasta <dir> e --raiz <dir>                          (outra pasta de rascunho e outra raiz; o teste usa)
// O que vai para onde (aprendiz/CONTRATO.md, seção 13.8):
//   nos/<lote>.json                  -> aprendiz/fonte/nos-abertos/<lote>.json
//   verbetes/<id>.json (pelo "lote") -> aprendiz/fonte/verbetes/<id>.json   (verbete do lote que saiu do rascunho sai da fonte)
//   conexoes/<lote>.json             -> aprendiz/fonte/conexoes/v4-<lote>.json
//   midias/<lote>.json               -> aprendiz/fonte/midias/v4-<lote>.json
//   img/<arquivo>-640|1280.webp      -> aprendiz/img/   (as imagens das fichas do lote)
//   u/<id>.json (pelo "lote")        -> aprendiz/fonte/u/<id>.json
//   lista.json                       -> aprendiz/fonte/previstos.json (sempre; enxuta: id, t, dom, reg, est, g, f)
// Não usa rede. Não faz commit.
import { readFile, readdir, writeFile, mkdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { leTudo, confere } from './aprendiz-verbete.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LOTE = /^g\d{2}[a-z]{0,3}(-[a-z0-9]+)*$/;
const ID = /^[a-z0-9][a-z0-9-]*$/;
const lista = async d => { try { return (await readdir(d)).sort(); } catch { return []; } };
const lerJSON = async p => { try { return JSON.parse(await readFile(p, 'utf8')); } catch { return null; } };

/** a lista enxuta que a fonte guarda (aprendiz/fonte/previstos.json) */
export function previstosDaLista(l) {
  const itens = (Array.isArray(l) ? l : []).filter(i => i && ID.test(i.id || '')).map(i => ({ id: i.id, t: i.t, dom: i.dom, reg: i.reg, est: i.est, g: i.g, f: i.f }));
  return JSON.stringify({ v: 1, sobre: 'Os pontos previstos da expansão v4 (cópia enxuta de rascunho/aprendiz-v4/lista.json, feita por scripts/aprendiz-v4-junta.mjs). O gerador aceita conexão com um ponto daqui que ainda não chegou (fica pendente) e confere dono e faixa dos verbetes.', itens }, null, 0).replace('"itens":[', '"itens":[\n').replace(/\},\{"id"/g, '},\n{"id"').replace(/\]\}$/, '\n]}') + '\n';
}

/** monta o plano: [{ de, para, tipo: 'copia' | 'texto' | 'apaga', texto? }] para os lotes escolhidos */
export async function plano(opc = {}) {
  const raiz = opc.raiz || RAIZ, pasta = opc.pasta || path.join(raiz, 'rascunho/aprendiz-v4');
  const fonte = path.join(raiz, 'aprendiz/fonte');
  const p = [], avisos = [];
  // os lotes que existem no rascunho
  const verbetes = [];
  for (const n of await lista(path.join(pasta, 'verbetes'))) if (n.endsWith('.json')) { const d = await lerJSON(path.join(pasta, 'verbetes', n)); verbetes.push({ n, d }); if (!d) avisos.push('verbetes/' + n + ': JSON inválido (fica de fora)'); }
  const unidades = [];
  for (const n of await lista(path.join(pasta, 'u'))) if (n.endsWith('.json')) { const d = await lerJSON(path.join(pasta, 'u', n)); unidades.push({ n, d }); }
  const lotes = new Set();
  for (const sub of ['nos', 'conexoes', 'midias']) for (const n of await lista(path.join(pasta, sub))) if (n.endsWith('.json') && LOTE.test(n.slice(0, -5))) lotes.add(n.slice(0, -5));
  for (const { d } of [...verbetes, ...unidades]) if (d && LOTE.test(d.lote || '')) lotes.add(d.lote);
  let escolhidos = [...lotes].sort();
  if (opc.lotes) {
    for (const l of opc.lotes) if (!lotes.has(l)) avisos.push('lote ' + l + ' não existe no rascunho');
    escolhidos = escolhidos.filter(l => opc.lotes.includes(l));
  }
  if (opc.soProntos) {
    const T = await leTudo({ raiz, pasta });
    const prontos = [];
    for (const l of escolhidos) {
      const { porArquivo } = confere(T, { estrito: true, lote: l });
      const nErros = [...porArquivo.values()].reduce((s, r) => s + r.erros.length, 0);
      if (nErros) avisos.push('lote ' + l + ': ' + nErros + ' erro(s) no conferidor (fica de fora; rode node scripts/aprendiz-verbete.mjs --lote ' + l + ' --estrito)');
      else prontos.push(l);
    }
    escolhidos = prontos;
  }
  const vai = new Set(escolhidos);
  // a lista, sempre
  const l = await lerJSON(path.join(pasta, 'lista.json'));
  if (l) p.push({ de: 'lista.json', para: path.join(fonte, 'previstos.json'), tipo: 'texto', texto: previstosDaLista(l) });
  else avisos.push('lista.json ausente ou inválida: previstos.json fica como está');
  // por lote
  for (const lote of escolhidos) {
    for (const [sub, destino] of [['nos', path.join(fonte, 'nos-abertos', lote + '.json')], ['conexoes', path.join(fonte, 'conexoes', 'v4-' + lote + '.json')], ['midias', path.join(fonte, 'midias', 'v4-' + lote + '.json')]]) {
      const origem = path.join(pasta, sub, lote + '.json');
      if ((await lista(path.join(pasta, sub))).includes(lote + '.json')) p.push({ de: path.relative(pasta, origem), para: destino, tipo: 'copia', origem });
    }
    // imagens das fichas do lote
    const m = await lerJSON(path.join(pasta, 'midias', lote + '.json'));
    const arqImg = new Set(await lista(path.join(pasta, 'img')));
    for (const i of (m && Array.isArray(m.imagens)) ? m.imagens : []) for (const w of [640, 1280]) {
      const nome = (i && i.arquivo) + '-' + w + '.webp';
      if (i && ID.test(i.arquivo || '') && arqImg.has(nome)) p.push({ de: 'img/' + nome, para: path.join(raiz, 'aprendiz/img', nome), tipo: 'copia', origem: path.join(pasta, 'img', nome) });
      else if (i && ID.test(i.arquivo || '') && !(await lista(path.join(raiz, 'aprendiz/img'))).includes(nome)) avisos.push('lote ' + lote + ': falta img/' + nome);
    }
  }
  for (const { n, d } of verbetes) if (d && vai.has(d.lote)) p.push({ de: 'verbetes/' + n, para: path.join(fonte, 'verbetes', n), tipo: 'copia', origem: path.join(pasta, 'verbetes', n) });
  for (const { n, d } of unidades) if (d && vai.has(d.lote)) p.push({ de: 'u/' + n, para: path.join(fonte, 'u', n), tipo: 'copia', origem: path.join(pasta, 'u', n) });
  // verbete de um lote levado que saiu do rascunho: sai da fonte
  const noRasc = new Set(verbetes.map(x => x.n));
  for (const n of await lista(path.join(fonte, 'verbetes'))) {
    if (!n.endsWith('.json') || noRasc.has(n)) continue;
    const d = await lerJSON(path.join(fonte, 'verbetes', n));
    if (d && vai.has(d.lote)) p.push({ de: '(saiu do rascunho)', para: path.join(fonte, 'verbetes', n), tipo: 'apaga' });
  }
  return { passos: p, lotes: escolhidos, avisos };
}

/** aplica o plano (ou só confere). Devolve [{ para, acao: 'novo' | 'muda' | 'apaga' }] do que mudou (ou mudaria). */
export async function aplica(passos, opc = {}) {
  const mudou = [];
  for (const s of passos) {
    const antes = await readFile(s.para).catch(() => null);
    if (s.tipo === 'apaga') { if (antes) { mudou.push({ para: s.para, acao: 'apaga' }); if (!opc.conferir) await unlink(s.para); } continue; }
    const novo = s.tipo === 'texto' ? Buffer.from(s.texto, 'utf8') : await readFile(s.origem);
    if (antes && Buffer.compare(antes, novo) === 0) continue;
    mudou.push({ para: s.para, acao: antes ? 'muda' : 'novo' });
    if (!opc.conferir) { await mkdir(path.dirname(s.para), { recursive: true }); await writeFile(s.para, novo); }
  }
  return mudou;
}

async function principal() {
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const conferir = process.argv.includes('--conferir');
  const raiz = arg('--raiz') ? path.resolve(arg('--raiz')) : RAIZ;
  const opc = { raiz, pasta: arg('--pasta') ? path.resolve(arg('--pasta')) : undefined, lotes: arg('--lote') ? arg('--lote').split(',').map(s => s.trim()).filter(Boolean) : null, soProntos: process.argv.includes('--so-prontos') };
  const { passos, lotes, avisos } = await plano(opc);
  for (const a of avisos) console.log('aviso  ' + a);
  const mudou = await aplica(passos, { conferir });
  for (const m of mudou) console.log((conferir ? 'mudaria (' + m.acao + '): ' : m.acao + ': ') + path.relative(raiz, m.para));
  console.log((conferir ? 'conferido: ' : 'juntado: ') + lotes.length + ' lote(s) (' + (lotes.join(', ') || 'nenhum') + '), ' + passos.length + ' arquivo(s) olhado(s), ' + mudou.length + (conferir ? ' mudaria(m).' : ' gravado(s) ou apagado(s).') + (mudou.length && !conferir ? ' Agora: node scripts/aprendiz-atlas.mjs e node scripts/aprendiz.teste.mjs --estrito.' : ''));
  if (conferir && mudou.length) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
