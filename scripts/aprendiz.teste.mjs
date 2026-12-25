// Teste do Aprendiz: esquema e referências da fonte (aprendiz/fonte/), os dados gerados (aprendiz/dados/),
// o código (sem montar HTML a partir de texto, sem endereço de fora), as cores (contraste nos dois temas),
// a base (aprendiz/base.js) e o mapa (aprendiz/mapa/mundo.json). Não usa rede.
// Rodar: node scripts/aprendiz.teste.mjs            (unidade planejada sem arquivo e falta de conteúdo mínimo só avisam)
//        node scripts/aprendiz.teste.mjs --estrito  (para a entrega: os avisos viram falha)
// Frente A escreveu a primeira parte; a frente F1 (encaixe e dados) escreveu a seção "resto" (dados gerados, fortes, fios, mídias,
// filmes-onde, cores das frentes, revisão e guarda). A frente F2 (entrega) escreveu a hospedagem: middleware.js, vercel.json,
// o service worker, o manifesto, os ícones e a imagem da prévia.
// A frente F1 da volta 2 (encaixe) acrescentou a seção "volta 2": as 15 fortes e os 6 fios do desenho da volta 2, as 17 cenas
// (arquivo, base.json, service worker, banco de prova e args no formato documentado), o jv, os selos e o mínimo de cada unidade.
// A frente F1 da volta 3 (encaixe) acrescentou a seção "volta 3" (docs/aprendiz/desenho-volta3.md): a volta na trilha (teorias,
// casos, fecho), o mínimo de cada unidade, os quatro casos com a voz antes e do mesmo tamanho, as lentes, os selos, o jl, as 8
// cenas, as 14 fortes, os 3 fios, os nós novos, os CSS novos, os cuidados de conteúdo que dá para conferir por texto e as
// chaves novas da guarda (o jl, o "E você?" da U34, o Advogado e o placar do Troque a lente).
import { readFile, readdir, access } from 'node:fs/promises';
import vm from 'node:vm';
import { leFonte, valida, gera, xTempo as xTempoRobo, LICENCA_OK, midiasDoVerbete } from './aprendiz-atlas.mjs';
import { MOLDES, TAMANHOS, BLOCOS_VERBETE, FE_HOJE, PAPEIS_VOZ, PECAS_NOVAS, SEM_FIGURA, TIPOS_NO_NOVOS } from './aprendiz-verbete.mjs';
import { plano as planoJunta, aplica as aplicaJunta } from './aprendiz-v4-junta.mjs';
import { projeta as projetaMapa, PROJ as PROJ_MAPA } from './aprendiz-mapa.mjs';
import { confereCena, CENAS_V2, CENAS_V3 } from './aprendiz-cenas.mjs';

const estrito = process.argv.includes('--estrito');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); return c; };
const info = m => console.log('     ' + m);
const raiz = new URL('..', import.meta.url);
const le = async p => readFile(new URL(p, raiz), 'utf8');
const existe = async p => access(new URL(p, raiz)).then(() => true, () => false);
async function arvore(dir) {
  const fora = [];
  if (!(await existe(dir))) return fora;
  for (const e of await readdir(new URL(dir, raiz), { withFileTypes: true })) {
    const p = dir + e.name;
    if (e.isDirectory()) fora.push(...await arvore(p + '/')); else fora.push(p);
  }
  return fora.sort();
}

// ---------- fonte: esquema, referências e regras ----------
const F = await leFonte(raiz);
const { erros, avisos } = valida(F, { estrito });
const CATS = [
  ['leitura', 'arquivos de fonte/ são JSON válido'],
  ['base', 'base.json: 7 domínios, 8 eras sem buraco, regiões, 10 perguntas, 15 tipos de conexão, 6 lentes'],
  ['nos', 'nós: esquema, datas (início antes do fim), regiões, esqueleto "baixa" com ressalva, aberto com fonte, 240 ou mais'],
  ['remendos', 'remendos em fonte/nos-abertos/: só nós que existem (ou "novo": true), um grupo por nó'],
  ['trilha', 'trilha.json: quatro voltas, unidades com ficha e âncora que existe'],
  ['midias', 'mídias: vídeo com id do YouTube, título, canal, trecho e oEmbed; filme com ano e IMDb; livro com tradutor; imagem com licença livre e os dois arquivos'],
  ['conexoes', 'conexões e fios: tipo conhecido, leitura nunca "alta", documentada com fonte, "sem contato provado", sem duplicata'],
  ['unidades', 'unidades: esquema, sessões e blocos, afirmações com fonte, grau e tipo, referências (nó, mídia, peça, conexão, princípio, aposta)'],
  ['ilhadas', 'toda unidade com 3 conexões ou mais, uma para outro domínio e uma para outra era'],
  ['fe', 'fé: 3 lentes ou mais, a da tradição primeiro e com 80% do tamanho; voz de dentro e de fora'],
  ['texto', 'texto: sem travessão, sem "<", "de memória" e "conferir" só na ressalva, endereços só https'],
  ['verbetes', 'verbetes (v4): o conferidor dos grupos (scripts/aprendiz-verbete.mjs) sobre fonte/verbetes, os remendos dos lotes e as conexões e mídias v4']
];
const porCat = c => erros.filter(e => e.cat === c);
for (const [c, rot] of CATS) {
  const l = porCat(c);
  ok(l.length === 0, rot + (l.length ? '\n        ' + l.slice(0, 6).map(e => e.msg).join('\n        ') + (l.length > 6 ? '\n        (e mais ' + (l.length - 6) + ')' : '') : ''));
}
const minimos = (estrito ? erros : avisos).filter(e => e.cat === 'minimo');
const planejadas = (estrito ? erros : avisos).filter(e => e.cat === 'planejadas');
if (estrito) {
  ok(minimos.length === 0, 'cada unidade com o mínimo de conteúdo da seção 2 do plano' + (minimos.length ? '\n        ' + minimos.slice(0, 8).map(e => e.msg).join('\n        ') : ''));
  ok(planejadas.length === 0, 'as unidades da trilha têm arquivo' + (planejadas.length ? ' (faltam ' + planejadas.length + ')' : ''));
} else {
  if (minimos.length) info('aviso: ' + minimos.length + ' falta(s) de conteúdo mínimo (vira falha com --estrito)');
  if (planejadas.length) info('aviso: ' + planejadas.length + ' unidade(s) da trilha ainda sem arquivo (vira falha com --estrito)');
}
const outrasCats = erros.filter(e => !CATS.some(([c]) => c === e.cat) && !['minimo', 'planejadas'].includes(e.cat));
ok(outrasCats.length === 0, 'nenhum outro erro de validação' + (outrasCats.length ? ': ' + outrasCats[0].msg : ''));

// ---------- dados gerados ----------
if (erros.every(e => ['minimo', 'planejadas'].includes(e.cat))) {
  const saida = gera(F);
  const dif = [];
  for (const [nome, texto] of Object.entries(saida)) {
    const disco = await readFile(new URL('aprendiz/dados/' + nome, raiz), 'utf8').catch(() => null);
    if (disco !== texto) dif.push(nome);
  }
  ok(dif.length === 0, 'aprendiz/dados/ é igual ao que scripts/aprendiz-atlas.mjs gera' + (dif.length ? ' (rode o script; diferentes: ' + dif.slice(0, 4).join(', ') + ')' : ''));
  const noDisco = (await arvore('aprendiz/dados/')).map(p => p.replace('aprendiz/dados/', ''));
  const conhecidos = new Set([...Object.keys(saida), 'filmes-onde.json', 'videos-estado.json']);
  const sobra = noDisco.filter(p => !conhecidos.has(p));
  ok(sobra.length === 0, 'nada sobrando em aprendiz/dados/' + (sobra.length ? ': ' + sobra.join(', ') : ''));
  const atlas = JSON.parse(saida['atlas.json']);
  ok(atlas.nos.every(n => Array.isArray(n.xy) && n.xy.every(v => v >= 0 && v <= 1) && n.era && n.continente), 'todo nó do atlas tem era, continente e posição na constelação (0 a 1)');
  ok(atlas.unidades.filter(u => !u.exemplo).length === F.trilha.unidades.length, 'o atlas lista as ' + F.trilha.unidades.length + ' unidades da trilha (com arquivo ou planejadas)');
  const abertos = atlas.nos.filter(n => n.estado === 'aberto').length;
  info(atlas.nos.length + ' nós (' + abertos + ' abertos), ' + F.unidades.length + ' unidade(s) com arquivo, ' + F.conexoes.length + ' conexões, ' + F.fios.length + ' fio(s); atlas.json com ' + (saida['atlas.json'].length / 1024).toFixed(0) + ' KB');
} else ok(false, 'aprendiz/dados/ não foi comparado: a fonte tem erros');

// ---------- código ----------
const codigo = (await arvore('aprendiz/')).filter(p => /\.(js|html|css)$/.test(p) && !p.startsWith('aprendiz/lib/'));
if (await existe('aprendiz.html')) codigo.push('aprendiz.html');
const textos = {};
for (const p of codigo) textos[p] = await le(p);
const perigo = codigo.filter(p => /\.(js|html)$/.test(p) && /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\s*\(|new\s+Function\s*\(/.test(textos[p]));
ok(perigo.length === 0, 'nenhum innerHTML, insertAdjacentHTML, document.write ou eval em aprendiz/ (' + codigo.length + ' arquivos)' + (perigo.length ? ': ' + perigo.join(', ') : ''));
const HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com', 'www.youtube-nocookie.com', 'www.youtube.com', 'www.w3.org', 'egito.madeinbr.app', 'aprendiz.madeinbr.app']);
const forasteiros = [];
for (const p of codigo) for (const m of textos[p].matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) if (!HOSTS.has(m[1].toLowerCase())) forasteiros.push(p + ': ' + m[1]);
ok(forasteiros.length === 0, 'nenhum endereço de fora no código além das fontes do Google e do YouTube (link e youtube-nocookie)' + (forasteiros.length ? ': ' + forasteiros.slice(0, 4).join('; ') : ''));
const iife = codigo.filter(p => /^aprendiz\/(base\.js|modos\/.+\.js|pecas\/.+\.js)$/.test(p)).filter(p => {
  const t = textos[p].replace(/^\s*(\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*/, '').trim();
  return !(/^\(function\b/.test(t) && /\}\)\([^)]*\);?$/.test(t));
});
ok(iife.length === 0, 'base.js, modos e peças: um IIFE por arquivo' + (iife.length ? ': ' + iife.join(', ') : ''));
const pecasArq = codigo.filter(p => /^aprendiz\/pecas\/[a-z0-9-]+\.js$/.test(p));
const semRegistro = pecasArq.filter(p => { const nome = p.slice(15, -3); return !new RegExp("APRENDIZ\\.peca\\(\\s*'" + nome + "'").test(textos[p]); });
ok(semRegistro.length === 0, 'cada aprendiz/pecas/<nome>.js registra a peça com o próprio nome (' + pecasArq.length + ' peças)' + (semRegistro.length ? ': ' + semRegistro.join(', ') : ''));
const semArgs = pecasArq.filter(p => !/^\s*(\/\/|\*).*\bargs\b/m.test(textos[p].split('\n').slice(0, 40).join('\n')));
ok(semArgs.length === 0, 'cada peça documenta os args no comentário do começo do arquivo' + (semArgs.length ? ': ' + semArgs.join(', ') : ''));
const modosArq = codigo.filter(p => /^aprendiz\/modos\/[a-z0-9-]+\.js$/.test(p));
const modoSem = modosArq.filter(p => { const nome = p.slice(15, -3); return !new RegExp("APRENDIZ\\.modo\\(\\s*'" + nome + "'").test(textos[p]); });
ok(modoSem.length === 0, 'cada aprendiz/modos/<nome>.js registra o modo com o próprio nome (' + modosArq.length + ' modos)' + (modoSem.length ? ': ' + modoSem.join(', ') : ''));
const styleInline = codigo.filter(p => /\.(html)$/.test(p) && /\sstyle\s*=\s*["']|<style[\s>]/i.test(textos[p]));
ok(styleInline.length === 0, 'nenhum style="..." nem <style> nas páginas (a CSP só aceita estilo de arquivo)' + (styleInline.length ? ': ' + styleInline.join(', ') : ''));

// ---------- base.js num navegador de mentira ----------
const eventos = [];
class EvFalso { constructor(tipo, o) { this.type = tipo; this.detail = o && o.detail; this.cancelable = !!(o && o.cancelable); this.defaultPrevented = false; } preventDefault() { if (this.cancelable) this.defaultPrevented = true; } }
const janela = { location: { hash: '' }, matchMedia: () => ({ matches: false }), dispatchEvent(ev) { eventos.push(ev); (janela._ouvintes[ev.type] || []).forEach(f => f(ev)); return !ev.defaultPrevented; }, _ouvintes: {}, addEventListener(t, f) { (janela._ouvintes[t] = janela._ouvintes[t] || []).push(f); } };
const ctx = vm.createContext({ window: janela, CustomEvent: EvFalso, console, setTimeout, document: {} });
let A = null;
try { vm.runInContext(await le('aprendiz/base.js'), ctx, { filename: 'base.js' }); A = janela.APRENDIZ; } catch (e) { console.log('     ' + e.message); }
if (ok(!!A, 'aprendiz/base.js carrega e publica window.APRENDIZ')) {
  const api = ['peca', 'carregaPeca', 'montaPeca', 'vigiaPeca', 'modo', 'carregaModo', 'dados', 'carregaScript', 'focar', 'limpaFoco', 'noRecorte', 'domLigado', 'ir', 'lerRota', 'montaRota', 'emite'];
  const ut = ['h', 's', 'limpa', 'link', 'urlOk', 'ano', 'atras', 'xTempo', 'anoDeX', 'eraDe', 'hoje', 'projeta', 'norm', 'sorteio', 'glifo', 'aoVer', 'aoMedir', 'tabela', 'fonte', 'botoes', 'escala', 'escalaLog'];
  ok(api.every(k => typeof A[k] === 'function') && ut.every(k => typeof A.util[k] === 'function') && A.foco && 'no' in A.foco, 'a API da base tem tudo o que o contrato promete');
  const esc = F.base.escala;
  const anos = [-200000, -40000, -3500, -428, -1, 1, 500, 1500, 1900, 2000, 2026];
  ok(anos.every(a => Math.abs(A.util.xTempo(a, esc) - xTempoRobo(a, esc)) < 1e-12) && anos.every(a => Math.abs(A.util.xTempo(a) - xTempoRobo(a, esc)) < 1e-12), 'a escala do tempo da página é a mesma do robô');
  ok([-40000, -428, 500, 1900].every(a => Math.abs(A.util.anoDeX(A.util.xTempo(a)) - a) <= Math.max(1, Math.abs(a) * 1e-6)), 'anoDeX desfaz xTempo');
  const pts = [[37.97, 23.73], [-22.9, -43.2], [64, -150], [-33.9, 151.2], [0, 0]];
  ok(pts.every(([la, lo]) => { const a = A.util.projeta(la, lo), b = projetaMapa(la, lo); return Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9; }), 'a projeção da página é a mesma do mapa (Equal Earth)');
  const r = A.lerRota('#/atlas?v=mapa&no=platao&anos=-800..-200&dom=filosofia,fe&__proto__=x');
  ok(r.modo === 'atlas' && r.q.v === 'mapa' && r.foco.no === 'platao' && String(r.foco.anos) === '-800,-200' && r.foco.dominios.join() === 'filosofia,fe' && Object.keys(r.q).join() === 'v,no,anos,dom', 'lerRota lê modo, consulta e foco do #');
  ok(A.montaRota({ modo: 'atlas', q: { v: 'mapa' } }, r.foco) === '#/atlas?v=mapa&no=platao&anos=-800..-200&dom=filosofia,fe', 'montaRota escreve o mesmo # que lerRota lê');
  ok(A.lerRota('#/u/u00-exemplo/s3').modo === 'u' && A.lerRota('#/u/u00-exemplo/s3').partes.join() === 'u00-exemplo,s3' && A.lerRota('#/qualquer').modo === 'trilha', 'rota da unidade e rota desconhecida (vai para a trilha)');
  const lixo = A.limpaFoco({ no: '<b>', unidade: 'constructor x', anos: ['a', 3], dominios: ['fe', 'fe', '../x'] });
  ok(lixo.no === null && lixo.unidade === null && lixo.anos === null && lixo.dominios.join() === 'fe', 'limpaFoco joga fora o que não é id, ano ou domínio');
  eventos.length = 0;
  const mudou = A.focar({ no: 'platao', anos: [-200, -800] }, 'teste'), repetiu = A.focar({ no: 'platao' }, 'teste');
  ok(mudou && !repetiu && eventos.length === 1 && eventos[0].type === 'aprendiz:foco' && eventos[0].detail.foco.anos.join() === '-800,-200' && eventos[0].detail.origem === 'teste', 'focar muda o foco, ordena os anos e emite "aprendiz:foco" uma vez');
  eventos.length = 0;
  A.ir('atlas?v=fios');
  ok(janela.location.hash === '#/atlas?v=fios' && eventos[0].type === 'aprendiz:ir', 'ir() emite "aprendiz:ir" e troca o #');
  janela.addEventListener('aprendiz:ir', ev => ev.preventDefault());
  A.ir('casa');
  ok(janela.location.hash === '#/atlas?v=fios', 'quem cancela "aprendiz:ir" fica com a navegação');
  const s1 = A.util.sorteio('abc'), s2 = A.util.sorteio('abc');
  ok([1, 2, 3].every(() => s1() === s2()) && A.util.norm('Ação  Égua') === 'acao egua', 'sorteio reproduzível e busca sem acento');
}

// ---------- mapa ----------
let mundo = null;
try { mundo = JSON.parse(await le('aprendiz/mapa/mundo.json')); } catch (e) { /* falha abaixo */ }
if (ok(!!mundo, 'aprendiz/mapa/mundo.json existe e é JSON')) {
  ok(mundo.proj && mundo.proj.nome === 'equal-earth' && Math.abs(mundo.proj.k - PROJ_MAPA.k) < 1e-5 && Math.abs(mundo.proj.cy - PROJ_MAPA.cy) < 1e-5 && mundo.viewBox === '0 0 ' + PROJ_MAPA.largura + ' ' + PROJ_MAPA.altura, 'mundo.json na projeção Equal Earth, com o mesmo viewBox do script');
  ok(typeof mundo.terra === 'string' && /^M[\d. ]+l/.test(mundo.terra) && mundo.terra.length > 10000 && !/[^Mlz\d. -]/.test(mundo.terra), 'terra como caminho SVG simples');
  const rios = new Set((mundo.rios || []).map(r => r.id));
  ok(['nilo', 'eufrates', 'tigre', 'indo', 'ganges', 'amarelo', 'yangtze', 'amazonas', 'sao_francisco', 'niger', 'congo'].every(r => rios.has(r)) && mundo.rios.every(r => r.nome && /^M/.test(r.d)), 'os grandes rios estão lá, com nome');
  const tam = JSON.stringify(mundo).length;
  ok(tam < 80 * 1024, 'mundo.json leve (' + (tam / 1024).toFixed(0) + ' KB)');
  ok(/Natural Earth/.test(JSON.stringify(mundo.fonte)), 'mundo.json diz a fonte (Natural Earth)');
}

// ---------- cores (contraste a partir do CSS, nos dois temas) ----------
const css = await le('aprendiz/aprendiz.css');
const bloco = (inicio) => { const i = css.indexOf(inicio); if (i < 0) return null; const a = css.indexOf('{', i), b = css.indexOf('}', a); return css.slice(a + 1, b); };
const vars = t => Object.fromEntries([...(t || '').matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map(m => [m[1], m[2].toLowerCase()]));
const claro = vars(bloco(':root {')), escuro = vars(bloco(':root[data-theme="dark"] {'));
const escuroMidia = vars(bloco(':root:not([data-theme="light"]) {'));
ok(Object.keys(escuro).length > 20 && JSON.stringify(escuro) === JSON.stringify(escuroMidia), 'o tema escuro é o mesmo no prefers-color-scheme e no data-theme="dark"');
const lum = hx => { const c = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const DOMS = F.base.dominios.map(d => 'd-' + d.id), ERAS = F.base.eras.map(e => 'e-' + e.id);
for (const [nome, T] of [['claro', claro], ['escuro', escuro]]) {
  const faltam = ['fundo', 's1', 's2', 'tinta', 'tinta2', 'linha', 'sobre-acento', ...DOMS, ...ERAS].filter(k => !T[k]);
  if (!ok(faltam.length === 0, 'tema ' + nome + ': todos os tokens existem' + (faltam.length ? ' (faltam ' + faltam.join(', ') + ')' : ''))) continue;
  const sup = ['fundo', 's1', 's2'];
  const pior = (cores, fundos) => Math.min(...cores.flatMap(c => fundos.map(f => contraste(T[c], T[f]))));
  const p1 = pior(['tinta', 'tinta2'], [...sup, ...ERAS]);
  ok(p1 >= 4.5, 'tema ' + nome + ': tinta e tinta2 sobre fundo, s1, s2 e as eras passam de 4,5 (pior ' + p1.toFixed(2) + ')');
  const p2 = pior(DOMS, sup);
  ok(p2 >= 4.5, 'tema ' + nome + ': as 7 cores de domínio como texto sobre fundo, s1 e s2 passam de 4,5 (pior ' + p2.toFixed(2) + ')');
  const p3 = pior(DOMS, ERAS);
  ok(p3 >= 3, 'tema ' + nome + ': as cores de domínio como marca sobre os tons de era passam de 3 (pior ' + p3.toFixed(2) + ')');
  const p4 = Math.min(...DOMS.map(d => contraste(T['sobre-acento'], T[d])));
  ok(p4 >= 4.5, 'tema ' + nome + ': texto sobre botão da cor do domínio passa de 4,5 (pior ' + p4.toFixed(2) + ')');
}
ok(F.base.dominios.every(d => new RegExp('\\[data-dominio="' + d.id + '"\\]\\s*\\{\\s*--acento:\\s*var\\(--d-' + d.id + '\\)').test(css)) && F.base.eras.every(e => new RegExp('\\[data-era="' + e.id + '"\\]\\s*\\{\\s*--era:\\s*var\\(--e-' + e.id + '\\)').test(css)), 'data-dominio e data-era trocam --acento e --era');
ok(/Fraunces/.test(css) && /Plus Jakarta Sans/.test(css), 'tipografia: Fraunces e Plus Jakarta Sans');

// ---------- resto (frente F1, encaixe e dados): conferência independente dos dados, das conexões fortes e dos fios,
// das mídias, da página sem a unidade de exemplo, das cores das frentes, de revisao.js e de guarda.js.
const lerJ = async p => JSON.parse(await le(p));
const DADOS = { atlas: await lerJ('aprendiz/dados/atlas.json').catch(() => null), conexoes: await lerJ('aprendiz/dados/conexoes.json').catch(() => null), midias: await lerJ('aprendiz/dados/midias.json').catch(() => null) };
const US = [];
for (const p of (await arvore('aprendiz/dados/u/')).filter(p => p.endsWith('.json'))) US.push(await lerJ(p));
if (ok(DADOS.atlas && DADOS.conexoes && DADOS.midias && US.length, 'dados gerados: atlas, conexões, mídias e ' + US.length + ' unidades')) {
  const NO = new Map(DADOS.atlas.nos.map(n => [n.id, n]));
  const B = F.base, eras = B.eras;
  const regiao = new Map(B.regioes.map(r => [r.id, r.continente]));
  const eraDe = a => (eras.find(e => a >= e.inicio && a < e.fim) || (a < eras[0].inicio ? eras[0] : eras[eras.length - 1])).id;
  const httpsOk = u => u == null || u === '' || /^https:\/\/[^\s<>"']+$/.test(u);
  const DATA = /^\d{4}-\d{2}-\d{2}$/;
  const ordem = F.trilha.voltas.flatMap(v => v.unidades);
  const UM = new Map(US.map(u => [u.id, u]));

  // --- a unidade de exemplo não é publicada ---
  const restosEx = [...(await arvore('aprendiz/fonte/')), ...(await arvore('aprendiz/dados/')), ...(await arvore('aprendiz/img/')), ...(await arvore('aprendiz/pecas/'))].filter(p => /u00|pecas\/exemplo\.js$/.test(p));
  ok(restosEx.length === 0 && !DADOS.atlas.unidades.some(u => u.exemplo) && !DADOS.conexoes.conexoes.some(c => /u00/.test(c.grupo)) && !DADOS.midias.imagens.some(m => /u00/.test(m.id)), 'a unidade de exemplo (u00) saiu de fonte/, dados/, img/ e pecas/' + (restosEx.length ? ': ' + restosEx.slice(0, 4).join(', ') : ''));
  const remAntigos = (await arvore('aprendiz/fonte/nos-abertos/')).filter(p => !/^aprendiz\/fonte\/nos-abertos\/g\d{2}[a-z]{0,3}(-[a-z0-9]+)*\.json$/.test(p));
  ok(remAntigos.length === 0, 'os remendos antigos de nos-abertos/ foram juntados em nos.json (a pasta só tem os lotes da v4, g01a, g08c...)' + (remAntigos.length ? ': ' + remAntigos.join(', ') : ''));

  // --- afirmações (de novo, sobre os dados gerados) ---
  const probA = [], contagem = [];
  for (const id of ordem) {
    const u = UM.get(id); if (!u) { if (estrito) probA.push(id + ': sem dados'); continue; } // unidade planejada (sem arquivo) só falha na entrega
    const fontes = new Set(u.fontes.map(f => f.id)); const g = { alta: 0, media: 0, baixa: 0 };
    for (const f of u.fontes) if (!httpsOk(f.url) || !DATA.test(f.visto_em || '')) probA.push(u.id + ' fonte ' + f.id + ': url https e visto_em');
    for (const a of u.afirmacoes) {
      g[a.certeza] = (g[a.certeza] || 0) + 1;
      if (!fontes.has(a.fonte) || !['alta', 'media', 'baixa'].includes(a.certeza) || !['fato', 'leitura', 'tradicao', 'disputa'].includes(a.tipo)) probA.push(u.id + ' ' + a.id + ': fonte, grau e tipo');
      if (a.certeza !== 'alta' && !(a.ressalva || '').trim()) probA.push(u.id + ' ' + a.id + ': ' + a.certeza + ' sem ressalva');
      if (['leitura', 'tradicao', 'disputa'].includes(a.tipo) && !(a.de_quem || '').trim()) probA.push(u.id + ' ' + a.id + ': ' + a.tipo + ' sem de_quem');
      if (a.tipo === 'disputa' && !((a.lados || []).length >= 2 && a.lados.every(l => fontes.has(l.fonte) && l.de_quem))) probA.push(u.id + ' ' + a.id + ': disputa sem dois lados com fonte');
      if (a.certeza !== 'baixa' && !DATA.test(a.conferido_em || '')) probA.push(u.id + ' ' + a.id + ': sem conferido_em');
    }
    contagem.push(u.id.slice(0, 3).toUpperCase() + ' ' + g.alta + '/' + g.media + '/' + g.baixa);
  }
  ok(probA.length === 0, 'afirmações: fonte da unidade, grau, tipo, ressalva em media e baixa, de_quem, disputa com dois lados, data da conferência' + (probA.length ? '\n        ' + probA.slice(0, 6).join('\n        ') : ''));
  info('afirmações alta/media/baixa: ' + contagem.join(' · '));

  // --- nós ---
  const probN = [];
  for (const n of DADOS.atlas.nos) {
    if (n.fim !== null && n.inicio > n.fim) probN.push(n.id + ': início depois do fim');
    if (n.estado === 'aberto' && !(n.fontes.length && n.fontes.every(f => f.titulo && httpsOk(f.url) && DATA.test(f.visto_em || '')))) probN.push(n.id + ': aberto sem fonte completa');
    if (n.estado === 'esqueleto' && (n.certeza !== 'baixa' || !n.ressalva || n.fontes.length)) probN.push(n.id + ': esqueleto fora da regra');
  }
  ok(DADOS.atlas.nos.length >= 240 && probN.length === 0, 'nós: ' + DADOS.atlas.nos.length + ' no atlas, datas em ordem, aberto com fonte, esqueleto "baixa"' + (probN.length ? '\n        ' + probN.slice(0, 6).join('\n        ') : ''));
  const fechados = US.flatMap(u => u.nos.filter(id => NO.get(id)?.estado !== 'aberto').map(id => u.id + ' > ' + id));
  ok(fechados.length === 0, 'todo nó que uma unidade lista está aberto, com texto e fonte' + (fechados.length ? ': ' + fechados.slice(0, 6).join(', ') : ''));
  const donoErrado = DADOS.atlas.nos.filter(n => (n.unidade || null) !== (ordem.find(id => UM.get(id)?.nos.includes(n.id)) || null));
  ok(donoErrado.length === 0, 'o campo "unidade" de cada nó é a primeira unidade da trilha que o lista' + (donoErrado.length ? ': ' + donoErrado.slice(0, 5).map(n => n.id).join(', ') : ''));
  const semOutro = US.filter(u => { const c = regiao.get(NO.get(u.ancora.no)?.regiao); return (u.enquanto_isso || []).filter(x => { const k = regiao.get(NO.get(x.no)?.regiao); return k && k !== 'mundo' && k !== c; }).length < 2; });
  ok(semOutro.length === 0, 'toda unidade tem "enquanto isso" com 2 nós de outro continente que a âncora' + (semOutro.length ? ': ' + semOutro.map(u => u.id).join(', ') : ''));

  // --- conexões ---
  const C = DADOS.conexoes.conexoes, TIPOS = B.tipos_conexao, CID = new Map(C.map(c => [c.id, c]));
  const probC = [], pares = new Set();
  for (const c of C) {
    if (!TIPOS[c.tipo] || !(c.tipos2 || []).every(t => TIPOS[t])) probC.push(c.id + ': tipo desconhecido');
    if (c.base === 'leitura' && c.certeza === 'alta') probC.push(c.id + ': leitura alta');
    if (c.base === 'documentada' && !(c.fonte && c.fonte.titulo && /^https:\/\//.test(c.fonte.url || ''))) probC.push(c.id + ': documentada sem fonte com endereço');
    if (c.certeza !== 'alta' && !(c.ressalva || '').trim()) probC.push(c.id + ': ' + c.certeza + ' sem ressalva');
    if ([c.tipo, ...(c.tipos2 || [])].some(t => ['forma', 'mesma-pergunta', 'contemporaneos'].includes(t)) && c.base === 'documentada' && !/sem contato provado/i.test(c.texto)) probC.push(c.id + ': ' + c.tipo + ' documentada sem "sem contato provado"');
    const par = [c.de, c.para].sort().join('|') + '|' + c.tipo; if (pares.has(par)) probC.push(c.id + ': duplicada'); pares.add(par);
    if (!NO.has(c.de) || !NO.has(c.para) || !(c.passa_por || []).every(p => NO.has(p))) probC.push(c.id + ': nó inexistente');
  }
  ok(probC.length === 0, 'conexões: tipo conhecido, leitura nunca "alta", documentada com fonte, "sem contato provado", sem duplicata' + (probC.length ? '\n        ' + probC.slice(0, 6).join('\n        ') : ''));
  const ilhas = US.map(u => { const s = new Set(u.nos); const t = C.filter(c => s.has(c.de) || s.has(c.para)); const dom = t.some(c => NO.get(c.de).dominio !== NO.get(c.para).dominio), era = t.some(c => eraDe(NO.get(c.de).inicio) !== eraDe(NO.get(c.para).inicio)); return { id: u.id, n: t.length, dom, era }; });
  ok(ilhas.every(x => x.n >= 3 && x.dom && x.era), 'toda unidade com 3 conexões ou mais, uma para outro domínio e uma para outra era' + (ilhas.some(x => !(x.n >= 3 && x.dom && x.era)) ? ': ' + ilhas.filter(x => !(x.n >= 3 && x.dom && x.era)).map(x => x.id).join(', ') : ''));
  info('conexões: ' + C.length + ' no total (' + C.filter(c => c.base === 'documentada').length + ' documentadas, ' + C.filter(c => c.base === 'leitura').length + ' leituras); por unidade: ' + ilhas.map(x => x.id.slice(0, 3).toUpperCase() + ' ' + x.n).join(' · '));
  // volta 1: de 60 a 90 (folga até 120), como o plano pede; o atlas inteiro: de 6 a 12 por unidade com arquivo
  const V1 = new Set(F.trilha.voltas[0].unidades);
  const FORTES_V1_IDS = ['c-forte-buda-de-toga', 'c-forte-aristoteles-deserto', 'c-forte-cinco-vozes', 'c-forte-paraiso', 'c-forte-prensa-teses', 'c-forte-onda-arles', 'c-forte-vulcao-frankenstein', 'c-forte-dezesseis', 'c-forte-schopenhauer-upanixades', 'c-forte-kandinsky-teosofia'];
  const nV1 = C.filter(c => V1.has(c.grupo) || FORTES_V1_IDS.includes(c.id)).length;
  ok(nV1 >= 60 && nV1 <= 120, 'a volta 1 tem de 60 a 90 conexões, como o plano pede (folga até 120): ' + nV1);
  { const CU = C.filter(c => !/^c-v4-/.test(c.id)), U3 = US.filter(u => u.volta <= 3); ok(CU.length >= 6 * U3.length && CU.length <= 12 * U3.length, 'as conexões das unidades das voltas 1 a 3 (sem as da volta 4, que vêm dos verbetes) são de 6 a 12 por unidade com arquivo (' + U3.length + ' unidades): ' + CU.length); }
  // as 15 fortes da trilha (desenho da trilha, seção 3): a 10 caiu na conferência e as reservas entraram
  const FORTES = { 1: 'c-u02-cabeca-de-boi', 2: 'c-forte-buda-de-toga', 3: 'c-forte-aristoteles-deserto', 4: 'c-forte-cinco-vozes', 5: 'c-u02-diluvio', 6: 'c-u07-jones-familia', 7: 'c-forte-paraiso', 8: 'c-forte-prensa-teses', 9: 'c-forte-onda-arles', 10: 'c-forte-schopenhauer-upanixades', 11: 'c-u09-kardec-umbanda', 12: 'c-u09-umbanda-quimbundo', 13: 'c-u01-gobekli-agricultura', 14: 'c-forte-vulcao-frankenstein', 15: 'c-forte-dezesseis', reserva: 'c-forte-kandinsky-teosofia' };
  const faltaF = Object.entries(FORTES).filter(([, id]) => !CID.has(id));
  ok(faltaF.length === 0, 'as 15 conexões fortes estão no atlas (com a reserva no lugar da que caiu)' + (faltaF.length ? ': faltam ' + faltaF.map(([k, id]) => k + ' ' + id).join(', ') : ''));
  const fortesArq = C.filter(c => c.grupo === 'fortes');
  ok(fortesArq.length >= 8 && fortesArq.every(c => c.aposta && c.titulo) && fortesArq.filter(c => c.base === 'documentada').every(c => c.certeza !== 'baixa'), 'fortes.json: cada forte tem título e aposta; as documentadas não são "baixa" (' + fortesArq.length + ' no arquivo)');
  // os cinco fios prontos do plano (seção 2)
  const FIOS = { 'Luz e sombra': ['u01', 'u05', 'u06'], 'A palavra que fica': ['u02', 'u05', 'u07'], 'Quem pode falar com o invisível': ['u01', 'u03', 'u08', 'u09'], 'Como viver': ['u04', 'u05', 'u10'], 'O que atravessa o mar': ['u07', 'u08', 'u09'] };
  const fios = DADOS.conexoes.fios, probF = [];
  for (const [tit, us] of Object.entries(FIOS)) {
    const f = fios.find(x => x.titulo === tit);
    if (!f) { probF.push('falta "' + tit + '"'); continue; }
    const usF = [...new Set(f.passos.map(p => (p.unidade || '').slice(0, 3)))].sort();
    if (usF.join() !== us.join()) probF.push(tit + ': passa por ' + usF.join(',') + ' (o plano pede ' + us.join(',') + ')');
    f.passos.forEach((p, i) => { if (!NO.has(p.no)) probF.push(tit + ': nó ' + p.no); if (p.unidade && !UM.get(p.unidade)?.nos.includes(p.no)) probF.push(tit + ': ' + p.no + ' não está na lista de ' + p.unidade); if (i < f.passos.length - 1 && !(p.ponte || '').trim()) probF.push(tit + ': passo ' + (i + 1) + ' sem ponte'); });
  }
  ok(probF.length === 0, 'os 5 fios prontos do plano, cada um pelas unidades pedidas, com ponte entre os passos' + (probF.length ? ': ' + probF.slice(0, 4).join('; ') : ''));

  // --- volta 2 (desenho da volta 2): as 15 fortes, os 6 fios, as 17 cenas, o jv, os selos e o mínimo de cada unidade ---
  const V2 = F.trilha.voltas[1].unidades;
  // as 15 fortes da seção 5; sete já estavam como conexão de unidade (a 3 com outro destino, porque era-digital segue esqueleto)
  const FORTES_V2 = { 1: 'c-forte-ashoka-grego', 2: 'c-forte-buda-josafa', 3: 'c-u13-khwarizmi-algarismo', 4: 'c-forte-estoicos-areopago', 5: 'c-forte-exercicios-monge', 6: 'c-forte-papel-bagda', 7: 'c-forte-mansa-musa-atlas', 8: 'c-u20-aristoteles-valladolid', 9: 'c-forte-trento-minas', 10: 'c-u22-confucio-paris', 11: 'c-u22-luzes-haiti', 12: 'c-u23-grimm-lei', 13: 'c-forte-canibal-montaigne-oswald', 14: 'c-u26-agostinho-arendt', 15: 'c-u27-levi-strauss-usp' };
  const faltaF2 = Object.entries(FORTES_V2).filter(([, id]) => !CID.has(id));
  const semAposta2 = Object.values(FORTES_V2).filter(id => CID.has(id) && !(CID.get(id).aposta || '').trim());
  ok(faltaF2.length === 0 && semAposta2.length === 0, 'volta 2: as 15 conexões fortes estão no atlas, cada uma com aposta' + (faltaF2.length ? ': faltam ' + faltaF2.map(([k, id]) => k + ' ' + id).join(', ') : '') + (semAposta2.length ? '; sem aposta: ' + semAposta2.join(', ') : ''));
  // os seis fios prontos, na ordem dos nós do desenho, cada passo numa unidade que lista o nó, com ponte
  const FIOS_V2 = {
    'fio-o-livro-da-a-volta': ['aristoteles', 'geo-alexandria', 'geo-bagda-cordoba', 'averrois-maimonides', 'escola-toledo', 'tomas-aquino', 'valladolid-1550'],
    'fio-a-porta-fechada': ['chauvet', 'eleusis', 'gnosticismo', 'sufismo', 'cabala', 'maconaria-rosacruz', 'candomble'],
    'fio-apertar-a-vida': ['jainismo', 'cinicos', 'epicteto', 'monaquismo', 'regra-sao-bento', 'puritanos-amish', 'lente-weber'],
    'fio-o-rosto-do-sagrado': ['arte-gandara', 'dunhuang', 'arte-bizantina', 'arte-islamica', 'contrarreforma-trento', 'aleijadinho'],
    'fio-o-que-o-brasil-fez-com-paris': ['iluminismo', 'inconfidencia', 'kardec', 'feb', 'semana-de-22', 'antropofagia', 'missao-francesa-usp', 'filosofia-no-brasil'],
    'fio-a-africa-no-centro': ['etiopia-crista', 'expansao-isla', 'mansa-musa', 'tombuctu', 'navegacoes', 'trafico-atlantico', 'revolucao-haitiana', 'lelia-gonzalez']
  };
  const probF2 = [];
  for (const [id, nos] of Object.entries(FIOS_V2)) {
    const f = fios.find(x => x.id === id);
    if (!f) { probF2.push('falta ' + id); continue; }
    if (f.passos.map(p => p.no).join() !== nos.join()) probF2.push(id + ': passos fora da ordem do desenho');
    if (!f.passos.some(p => V2.includes(p.unidade))) probF2.push(id + ': nenhum passo numa unidade da volta 2');
    f.passos.forEach((p, i) => { if (!p.unidade || !UM.get(p.unidade)?.nos.includes(p.no)) probF2.push(id + ': ' + p.no + ' sem unidade que o liste'); if (i < f.passos.length - 1 && !(p.ponte || '').trim()) probF2.push(id + ': passo ' + (i + 1) + ' sem ponte'); });
  }
  ok(probF2.length === 0 && fios.length >= 11, 'volta 2: os 6 fios prontos do desenho (11 no atlas com as voltas 1 e 2), na ordem dos nós, cada passo numa unidade que o lista, com ponte' + (probF2.length ? ': ' + probF2.slice(0, 4).join('; ') : ' (' + fios.length + ')'));
  // as 17 cenas: arquivo, base.json, service worker, exemplo no banco de prova, e os args de verdade no formato documentado
  const CENA_DE = { 'u11-segredo': 'porta-fechada', 'u12-regra': 'regra-do-dia', 'u13-bagda-cordoba': 'livro-viaja', 'u14-buda-viaja': 'buda-muda', 'u15-china': 'tres-respostas', 'u16-roma-estoicos': 'o-que-depende', 'u17-seita-a-imperio': 'seita-a-imperio', 'u18-catedrais-mali': 'pedra-e-barro', 'u19-renascimento-reforma': 'prensa', 'u20-americas-1492': 'troca-1492', 'u21-barroco-minas': 'claro-escuro', 'u22-luzes': 'lampioes', 'u23-romantismo-nacao': 'fazer-nacao', 'u24-modernismo-22': 'devorar', 'u25-kardec-brasil': 'tres-roupas', 'u26-seculo-guerras': 'exilios', 'u27-filosofia-brasil': 'roda' };
  const swTxt = await le('aprendiz/sw.js');
  const swPecas = ((swTxt.match(/var PECAS = \[([^\]]*)\]/) || [])[1] || '').match(/'[a-z0-9-]+'/g) || [];
  let banco2 = null;
  try { const jan = { APRENDIZ: {} }; vm.runInNewContext(await le('aprendiz/pecas/teste/banco2.js'), { window: jan }); banco2 = jan.APRENDIZ_BANCO2; } catch (e) { banco2 = null; }
  const bancoTxt = await le('aprendiz/pecas/teste.html').catch(() => '');
  const probCena = [];
  if (JSON.stringify(Object.values(CENA_DE).sort()) !== JSON.stringify([...CENAS_V2].sort())) probCena.push('a tabela de cenas não bate com scripts/aprendiz-cenas.mjs');
  for (const nome of CENAS_V2) {
    if (!(await existe('aprendiz/pecas/' + nome + '.js'))) probCena.push(nome + ': sem arquivo');
    if (!(B.cenas || []).includes(nome)) probCena.push(nome + ': fora de base.json > cenas');
    if (!swPecas.includes("'" + nome + "'")) probCena.push(nome + ': fora de PECAS no sw.js');
    if (!(banco2 && banco2.ex && banco2.ex[nome] && banco2.ordem.includes(nome) && /Exemplo/.test(JSON.stringify(banco2.ex[nome].args)))) probCena.push(nome + ': sem exemplo marcado no banco de prova');
  }
  if (!/banco2\.js[\s\S]*banco\.js/.test(bancoTxt)) probCena.push('teste.html não carrega banco2.js antes de banco.js');
  for (const [uid, nome] of Object.entries(CENA_DE)) {
    const u = UM.get(uid); if (!u) { probCena.push(uid + ': sem dados'); continue; }
    const blocos = u.sessoes.flatMap(s => s.blocos).filter(b => b.t === 'peca' && b.peca === nome);
    if (!blocos.length) { probCena.push(uid + ': sem a cena ' + nome); continue; }
    const ctx = { fontes: new Set(u.fontes.map(f => f.id)), nos: new Set(NO.keys()), imagens: new Set(u.midias.imagens.map(i => i.id)) };
    for (const b of blocos) probCena.push(...confereCena(nome, b.args, ctx).map(m => uid + ' > ' + m));
  }
  ok(probCena.length === 0, 'volta 2: as 17 cenas com arquivo, base.json, service worker e exemplo no banco de prova; os args de cada unidade no formato documentado na cena' + (probCena.length ? '\n        ' + probCena.slice(0, 8).join('\n        ') : ''));
  // o jv (as três perguntas da viagem), os jogos, os selos e as lentes
  const JV = 'O que viajou? Por onde? O que virou?';
  const SELOS = { 'u11-segredo': 'Ainda não lida por praticantes das tradições que aparecem aqui.', 'u12-regra': 'Ainda não lida por quem vive estas regras: um monge, um jaina, um amish, um haredi, um muçulmano salafi.', 'u13-bagda-cordoba': 'Ainda não lida por um estudioso muçulmano.', 'u14-buda-viaja': 'Ainda não lida por um praticante budista.', 'u17-seita-a-imperio': 'Ainda não lida por um teólogo cristão nem por um estudioso judeu.', 'u19-renascimento-reforma': 'Ainda não lida por um teólogo luterano e por um católico.', 'u20-americas-1492': 'Ainda não lida por um pensador indígena.', 'u25-kardec-brasil': 'Ainda não lida por um estudioso espírita.', 'u27-filosofia-brasil': 'Ainda não lida por um pensador indígena, um de terreiro e um quilombola.' };
  const probV2 = [];
  for (const uid of V2) {
    const u = UM.get(uid); if (!u) { probV2.push(uid + ': sem dados'); continue; }
    const ult = u.sessoes[u.sessoes.length - 1], todos = u.sessoes.flatMap(s => s.blocos);
    const jv = todos.filter(b => b.id === 'jv');
    if (jv.length !== 1 || !ult.blocos.includes(jv[0]) || jv[0].t !== 'jogo' || jv[0].jogo !== 'escreva' || jv[0].texto !== JV) probV2.push(uid + ': o jv na última sessão, escreva, com "' + JV + '"');
    const nJogos = todos.filter(b => (b.t === 'jogo' && b.id !== 'jv') || b.t === 'aposta').length;
    if (nJogos < 4) probV2.push(uid + ': ' + nJogos + ' jogos e apostas sem contar o jv (pede 4)');
    if (SELOS[uid] && !(u.revisao_externa && u.revisao_externa.pendente === true && u.revisao_externa.texto === SELOS[uid])) probV2.push(uid + ': selo "' + SELOS[uid] + '"');
    const L = u.lentes || [];
    if (L.length && (L[0].id !== 'tradicao' || !L.every(l => (l.objecao || '').trim()))) probV2.push(uid + ': lentes com a da tradição primeiro e objeção em todas');
    if (u.dominio === 'fe' && L.length < 3) probV2.push(uid + ': fé com 3 lentes ou mais');
  }
  ok(probV2.length === 0, 'volta 2: cada unidade com o jv na última sessão, 4 jogos ou mais além dele, o selo que o desenho pede, e lentes com a da tradição primeiro' + (probV2.length ? '\n        ' + probV2.slice(0, 8).join('\n        ') : ''));
  // a casca da volta 2: os oito jeitos de viajar cobrem as 17, a Trilha desenha as voltas abertas, o jv vai ao Caderno e a U27 junta
  const V2T = F.trilha.voltas[1], jeitosU = new Set((V2T.jeitos || []).flatMap(j => j.unidades));
  const tTrilha = await le('aprendiz/modos/trilha.js'), tCad = await le('aprendiz/modos/caderno.js'), tUn = await le('aprendiz/modos/unidade.js'), tRegua = await le('aprendiz/pecas/regua.js');
  const casca2 = [];
  if ((V2T.jeitos || []).length !== 8 || V2.some(id => !jeitosU.has(id))) casca2.push('os oito jeitos não cobrem as 17 (' + V2.filter(id => !jeitosU.has(id)).join(', ') + ')');
  if (!(V2T.nota || '').includes('13 a 17')) casca2.push('a nota da ordem de 13 a 17');
  if (!/voltas\.filter\(function \(v\) \{ return v\.aberta; \}\)/.test(tTrilha) || !/tr-vseg/.test(tTrilha) || !/proxima\(lista\)/.test(tTrilha)) casca2.push('trilha.js: as voltas abertas e a da próxima sessão');
  if (!/id: 'viagens'/.test(tCad) || !/'\.jv'/.test(tCad)) casca2.push('caderno.js: a seção As viagens');
  if (!/b\.id === 'jv'/.test(tUn) || !/jv-todas/.test(tUn)) casca2.push('unidade.js: o jv e a lista da última unidade');
  if (!/aprendiz:acende/.test(tTrilha) || !/aprendiz:acende/.test(tRegua) || !/rg-un/.test(tRegua)) casca2.push('a régua acende o trecho da unidade');
  ok(casca2.length === 0, 'volta 2 na casca: os oito jeitos de viajar cobrem as 17, a Trilha mostra as voltas abertas e escolhe a próxima sessão entre elas, As viagens no Caderno e no fim da U27, a régua acende o trecho de cada unidade' + (casca2.length ? ': ' + casca2.join('; ') : ''));
  // os CSS das cenas novas: na casca, no banco de prova e na casca do service worker
  const cssNovos = ['d2', 'd3', 'd4'];
  const htmlCasca = await le('aprendiz.html');
  const faltaCss = cssNovos.filter(c => !new RegExp('href="/aprendiz/css/' + c + '\\.css"').test(htmlCasca) || !new RegExp('href="/aprendiz/css/' + c + '\\.css"').test(bancoTxt) || !swTxt.includes("R + 'css/" + c + ".css'"));
  ok(faltaCss.length === 0 && /css\/d\.css[\s\S]*css\/d2\.css[\s\S]*css\/d3\.css[\s\S]*css\/d4\.css/.test(htmlCasca), 'css/d2.css, d3.css e d4.css ligados na casca (depois de d.css), no banco de prova e na casca do service worker' + (faltaCss.length ? ': faltam ' + faltaCss.join(', ') : ''));

  // --- volta 3 (docs/aprendiz/desenho-volta3.md): a volta na trilha, o mínimo de cada unidade, os quatro casos, as lentes,
  //     os selos, o jl, as 8 cenas, as 14 fortes, os 3 fios, os CSS novos e os cuidados de conteúdo ---
  const V3T = F.trilha.voltas[2], V3 = V3T.unidades || [];
  const IDS_V3 = ['u28-marx', 'u29-weber', 'u30-durkheim', 'u31-eliade-otto', 'u32-geertz', 'u33-harris', 'u34-boyer'];
  const TEORIAS = { 'u28-marx': ['marx', 'ecologia', 'lente-marx'], 'u29-weber': ['weber', 'sociologia', 'lente-weber'], 'u30-durkheim': ['durkheim', 'sociologia', 'lente-durkheim'], 'u31-eliade-otto': ['otto-eliade', 'historia', 'lente-eliade-otto'], 'u32-geertz': ['geertz', 'antropologia', 'lente-geertz'], 'u33-harris': ['harris', 'ecologia', 'lente-harris'], 'u34-boyer': ['boyer', 'cognitiva', 'lente-cognitiva'] };
  const CASOS = { terreiro: 'umbanda', reforma: 'reforma', vaca: 'vaca-sagrada', tanna: 'john-frum' };
  const probT3 = [];
  if (V3T.id !== 'v3' || V3T.aberta !== true || V3T.titulo !== 'Os porquês' || V3T.pergunta !== 'Por que cada uma é como é?' || 'previstas' in V3T) probT3.push('a volta 3 aberta, "Os porquês", com a pergunta do desenho e sem "previstas"');
  if (V3.join() !== IDS_V3.join()) probT3.push('as 7 unidades na ordem do desenho (' + V3.join(', ') + ')');
  const teo = V3T.teorias || [];
  if (teo.map(t => t.unidade).join() !== IDS_V3.join()) probT3.push('teorias: as sete, na ordem das unidades');
  for (const t of teo) {
    const esp = TEORIAS[t.unidade] || [];
    if (t.id !== esp[0] || t.lente !== esp[1] || t.no !== esp[2] || !NO.has(t.no) || !(t.nome || '').trim() || !(t.pergunta || '').trim() || !Array.isArray(t.esconde) || !t.esconde.length || !B.lentes.some(l => l.id === t.lente)) probT3.push('teoria ' + t.id + ': id, lente de base, nó, nome, pergunta e esconde');
  }
  const casosT = V3T.casos || [];
  if (casosT.map(c => c.id).join() !== Object.keys(CASOS).join() || !casosT.every(c => c.no === CASOS[c.id] && NO.has(c.no) && (c.nome || '').trim() && (c.onde || '').trim() && c.voz_de === 'u34-boyer')) probT3.push('casos: terreiro, reforma, vaca e tanna, com o nó, o nome, onde e voz_de u34-boyer');
  if ((casosT.find(c => c.id === 'tanna') || {}).nome !== 'John Frum, em Tanna') probT3.push('o caso de Tanna se chama "John Frum, em Tanna" (não "culto da carga")');
  if (!(V3T.fecho && V3T.fecho.unidade === 'u34-boyer' && V3T.fecho.volta_a === 'u01-mao-na-parede' && (V3T.fecho.texto || '').trim())) probT3.push('fecho: a U34 volta à U1');
  ok(probT3.length === 0, 'volta 3 na trilha: aberta, as 7 unidades na ordem, as sete teorias (lente de base, nó, pergunta, palavras a esconder), os quatro casos e o laço da U34 para a U1' + (probT3.length ? '\n        ' + probT3.slice(0, 8).join('\n        ') : ''));

  // cada unidade: o mínimo do desenho (seção 3), os quatro casos, as lentes, o selo e o jl
  const JL = 'O que esta lente vê, e o que ela não vê?';
  const SELOS3 = {
    'u28-marx': 'Ainda não lida por alguém de terreiro nem por um teólogo da libertação.',
    'u29-weber': 'Ainda não lida por alguém de terreiro nem por um pastor reformado.',
    'u30-durkheim': 'Ainda não lida por alguém de um povo aborígene da Austrália central nem por alguém de terreiro.',
    'u31-eliade-otto': 'Ainda não lida por alguém de terreiro nem por um historiador das religiões.',
    'u32-geertz': 'Ainda não lida por um hindu de Bali nem por alguém de terreiro.',
    'u33-harris': 'Ainda não lida por um hindu, um judeu e um muçulmano praticantes.',
    'u34-boyer': 'Ainda não lida por alguém de terreiro, por um luterano, por um hindu praticante nem por alguém de Tanna.'
  };
  const probU3 = [], graus3 = [];
  for (const uid of IDS_V3) {
    const u = UM.get(uid); if (!u) { probU3.push(uid + ': sem dados'); continue; }
    const q = uid.slice(0, 3).toUpperCase() + ': ';
    const A = new Map(u.afirmacoes.map(a => [a.id, a])), todos = u.sessoes.flatMap(s => s.blocos), ult = u.sessoes[u.sessoes.length - 1];
    if (u.volta !== 3 || u.dominio !== 'lente' || !(u.dominios2 || []).includes('fe') || u.estado !== 'pronta') probU3.push(q + 'volta 3, domínio lente, fé entre os outros, pronta');
    if (u.sessoes.length !== 7 || ult.tipo !== 'mao' || u.sessoes[0].tipo !== 'porta') probU3.push(q + '7 sessões, da porta à mão na massa');
    if (u.afirmacoes.length < 13 || u.afirmacoes.length > 15) probU3.push(q + u.afirmacoes.length + ' afirmações (pede 13 a 15)');
    const nk = t => u.cartoes.filter(k => k.tipo === t).length;
    if (u.cartoes.length < 8 || u.cartoes.length > 10 || nk('onde') !== 2 || nk('conexao') !== 2 || nk('principio') < 1 || nk('sua-resposta') !== 1 || nk('pergunta') < 2 || nk('pergunta') > 4) probU3.push(q + 'cartões (8 a 10: dois onde, dois conexão, um princípio, a sua resposta, 2 a 4 perguntas)');
    const m = u.midias;
    if (m.filmes.length !== 2 || m.livros.length < 2 || m.livros.length > 4 || m.videos.length < 2 || m.videos.length > 4 || m.imagens.length < 4 || m.imagens.length > 6) probU3.push(q + 'mídias: 2 filmes, 2 a 4 livros, 2 a 4 vídeos, 4 a 6 imagens');
    const vozes = [...m.videos, ...m.livros].map(x => x.voz);
    if (!vozes.includes('de_dentro') || !vozes.includes('de_fora')) probU3.push(q + 'um vídeo ou livro de dentro e um de fora');
    if (!m.livros.some(l => l.lingua_original === 'pt' || (l.edicao && (l.edicao.tradutor || '').trim()))) probU3.push(q + 'um livro com tradutor');
    // os quatro casos: voz (tradição) antes do diz (leitura), do mesmo tamanho, origem e o que a lente não vê
    const cs = u.casos || [];
    if (cs.map(c => c.caso).sort().join() !== Object.keys(CASOS).sort().join()) probU3.push(q + 'os quatro casos, uma vez cada');
    const seqs = u.sessoes.map(s => s.blocos.flatMap(b => b.afirma || []));
    const antes = (a, b) => seqs.some(sq => sq.includes(a) && sq.includes(b) && sq.indexOf(a) < sq.indexOf(b));
    for (const c of cs) {
      const v = A.get(c.voz), d = A.get(c.diz), qc = q + c.caso + ': ';
      if (!v || v.tipo !== 'tradicao' || !d || d.tipo !== 'leitura' || !(d.de_quem || '').trim()) { probU3.push(qc + 'voz é tradição e diz é leitura com de_quem'); continue; }
      if (v.texto.length < 0.8 * d.texto.length) probU3.push(qc + 'a voz tem ' + v.texto.length + ' letras, menos de 80% do diz (' + d.texto.length + ')');
      if (!antes(c.voz, c.diz)) probU3.push(qc + 'na sessão, a voz vem antes do diz');
      if (!['autor', 'herdeiro', 'aprendiz'].includes(c.origem)) probU3.push(qc + 'origem autor, herdeiro ou aprendiz');
      if (c.origem === 'aprendiz' && (d.certeza === 'alta' || !/Aprendiz/.test(d.de_quem))) probU3.push(qc + 'aplicação do Aprendiz nunca é alta e diz que é do Aprendiz');
      if (!(c.nao_ve || '').trim() || c.nao_ve.length > 200) probU3.push(qc + 'nao_ve com até 200 letras');
      if (c.nao_ve_de != null && !A.has(c.nao_ve_de) && !(u.lentes || []).some(l => l.id === c.nao_ve_de)) probU3.push(qc + 'nao_ve_de é afirmação ou lente da unidade');
    }
    // vozes_antes (o porco da U33): a voz antes da leitura, com 80% do tamanho
    for (const x of u.vozes_antes || []) {
      const v = A.get(x.voz), l = A.get(x.lente);
      if (!v || v.tipo !== 'tradicao' || !l || !antes(x.voz, x.lente) || v.texto.length < 0.8 * l.texto.length) probU3.push(q + 'vozes_antes ' + x.voz + ' antes de ' + x.lente + ', do mesmo tamanho');
    }
    // lentes: três ou mais, a tradição primeiro e do mesmo tamanho, objeção em todas, a lente da teoria entre elas
    const L = u.lentes || [], trad = L[0], outras = L.slice(1), med = outras.reduce((s, l) => s + l.diz.length, 0) / Math.max(1, outras.length);
    if (L.length < 3 || !trad || trad.id !== 'tradicao' || trad.diz.length < 0.8 * med || !L.every(l => (l.objecao || '').trim()) || !L.some(l => l.id === TEORIAS[uid][1])) probU3.push(q + 'lentes: 3 ou mais, a da tradição primeiro e do mesmo tamanho, objeção em todas, a lente da teoria');
    if (!(u.revisao_externa && u.revisao_externa.pendente === true && u.revisao_externa.texto === SELOS3[uid])) probU3.push(q + 'selo "' + SELOS3[uid] + '"');
    const jl = todos.filter(b => b.id === 'jl'), jogosUlt = ult.blocos.filter(b => b.t === 'jogo');
    if (jl.length !== 1 || jl[0].t !== 'jogo' || jl[0].jogo !== 'escreva' || jl[0].texto !== JL || jogosUlt[jogosUlt.length - 1] !== jl[0]) probU3.push(q + 'o jl, escreva, "' + JL + '", último jogo da última sessão');
    const nJ = todos.filter(b => (b.t === 'jogo' && b.id !== 'jl') || b.t === 'aposta').length;
    if (nJ < 4) probU3.push(q + nJ + ' jogos e apostas sem contar o jl (pede 4)');
    if (!todos.some(b => b.t === 'aposta') || !u.cartoes.some(k => k.tipo === 'sua-resposta' && (k.dias || []).includes(21))) probU3.push(q + 'a aposta da porta e o cartão da sua resposta aos 21 dias');
    if (!(u.principios || []).length || !(u.principios || []).every(p => (p.objecao || '').trim()) || !(u.debates || []).length) probU3.push(q + 'princípios com objeção e um debate');
    if (!u.afirmacoes.some(a => a.tipo === 'disputa')) probU3.push(q + 'a objeção principal como disputa');
    const g = { alta: 0, media: 0, baixa: 0 }; u.afirmacoes.forEach(a => g[a.certeza]++); graus3.push(q + g.alta + '/' + g.media + '/' + g.baixa);
  }
  ok(probU3.length === 0, 'volta 3: cada unidade com 7 sessões, 13 a 15 afirmações, cartões, mídias de dentro e de fora, os quatro casos (voz antes e do mesmo tamanho, origem, o que não vê), lentes com a tradição primeiro, o selo do desenho, o jl e 4 jogos além dele' + (probU3.length ? '\n        ' + probU3.slice(0, 10).join('\n        ') : ''));
  info('volta 3, afirmações alta/media/baixa: ' + graus3.join(' · '));

  // a U34 volta à U1: a mesma foto de Chauvet na porta, a tabela, o exercício x-volta no fim
  {
    const u = UM.get('u34-boyer'), ult = u ? u.sessoes[u.sessoes.length - 1] : null, s1 = u ? u.sessoes[0] : null;
    const tem = (s, f) => s && s.blocos.some(f);
    ok(u && tem(s1, b => b.t === 'foto' && b.img === 'i-u01-cavalos-chauvet') && tem(ult, b => b.t === 'peca' && b.peca === 'tabela-lentes') && tem(ult, b => b.t === 'exercicio' && b.id === 'x-volta' && /Chauvet/.test(b.texto)) && u.nos.includes('chauvet') && u.nos.includes('homem-leao'),
      'a U34 fecha a trilha: abre com a foto de Chauvet da U1, termina na tabela das sete lentes, no jl e no exercício x-volta, de volta à parede');
  }

  // as 8 cenas: arquivo, base.json, service worker, exemplo no banco3.js, e os args de verdade no formato documentado
  const CENA_V3 = { 'u28-marx': ['frase-inteira'], 'u29-weber': ['elos'], 'u30-durkheim': ['efervescencia'], 'u31-eliade-otto': ['limiar'], 'u32-geertz': ['piscadela'], 'u33-harris': ['conta-da-vaca'], 'u34-boyer': ['quase-comum', 'tabela-lentes'] };
  let banco3 = null;
  try { const jan = { APRENDIZ: { util: { idOk: x => /^[a-z0-9][a-z0-9-]*$/.test(x || '') }, dados: () => Promise.reject(new Error('x')), montaPeca: () => null }, APRENDIZ_BANCO2: { ex: {}, ordem: [] } }; vm.runInNewContext(await le('aprendiz/pecas/teste/banco3.js'), { window: jan, location: { search: '' }, URLSearchParams, Promise, JSON }); banco3 = jan.APRENDIZ_BANCO3; } catch (e) { banco3 = null; }
  const probC3 = [];
  if (JSON.stringify(Object.values(CENA_V3).flat().sort()) !== JSON.stringify([...CENAS_V3].sort())) probC3.push('a tabela de cenas não bate com scripts/aprendiz-cenas.mjs');
  for (const nome of CENAS_V3) {
    if (!(await existe('aprendiz/pecas/' + nome + '.js'))) probC3.push(nome + ': sem arquivo');
    if (!(B.cenas || []).includes(nome)) probC3.push(nome + ': fora de base.json > cenas');
    if (!swPecas.includes("'" + nome + "'")) probC3.push(nome + ': fora de PECAS no sw.js');
    if (!(banco3 && banco3.ex && banco3.ex[nome] && banco3.ordem.includes(nome) && /Exemplo/.test(JSON.stringify(banco3.ex[nome].args)))) probC3.push(nome + ': sem exemplo marcado no banco de prova');
    else if (nome !== 'tabela-lentes') probC3.push(...confereCena(nome, banco3.ex[nome].args, { fontes: new Set(Array.from({ length: 14 }, (_, i) => 's' + (i + 1))), nos: new Set(NO.keys()) }).map(m => 'banco3 > ' + m));
  }
  if (!/banco2\.js[\s\S]*banco3\.js[\s\S]*banco\.js/.test(bancoTxt)) probC3.push('teste.html não carrega banco3.js entre banco2.js e banco.js');
  for (const [uid, nomes] of Object.entries(CENA_V3)) {
    const u = UM.get(uid); if (!u) { probC3.push(uid + ': sem dados'); continue; }
    for (const nome of nomes) {
      const blocos = u.sessoes.flatMap(s => s.blocos).filter(b => b.t === 'peca' && b.peca === nome);
      if (!blocos.length) { probC3.push(uid + ': sem a cena ' + nome); continue; }
      const ctx = { fontes: new Set(u.fontes.map(f => f.id)), nos: new Set(NO.keys()), imagens: new Set(u.midias.imagens.map(i => i.id)) };
      for (const b of blocos) probC3.push(...confereCena(nome, b.args, ctx).map(m => uid + ' > ' + m));
    }
  }
  ok(probC3.length === 0, 'volta 3: as 8 cenas com arquivo, base.json, service worker e exemplo marcado no banco de prova (banco3.js); os args de cada unidade e dos exemplos no formato documentado na cena' + (probC3.length ? '\n        ' + probC3.slice(0, 8).join('\n        ') : ''));

  // as 14 fortes da seção 7 (nos arquivos das unidades das lentes, como o desenho pede), cada uma com aposta
  const FORTES_V3 = ['c-forte-weber-responde-marx', 'c-forte-engels-camponeses', 'c-forte-marx-libertacao', 'c-forte-taiping-marx', 'c-forte-franklin-weber', 'c-forte-weber-china', 'c-forte-australia-paris', 'c-forte-revolucao-efervescencia', 'c-forte-tylor-boyer', 'c-forte-lutero-otto', 'c-forte-eleusis-misterio', 'c-forte-teias-weber-geertz', 'c-forte-marx-harris', 'c-forte-homem-leao-boyer'];
  const PAR_V3 = { 'c-forte-franklin-weber': ['iluminismo', 'lente-weber'], 'c-forte-homem-leao-boyer': ['homem-leao', 'lente-cognitiva'], 'c-forte-tylor-boyer': ['lente-tylor-frazer', 'lente-cognitiva'], 'c-forte-eleusis-misterio': ['eleusis', 'lente-eliade-otto'] };
  const probF3 = FORTES_V3.filter(id => !CID.has(id) || !(CID.get(id).aposta || '').trim()).map(id => id + ': falta ou sem aposta');
  for (const [id, par] of Object.entries(PAR_V3)) { const c = CID.get(id); if (c && (c.de !== par[0] || c.para !== par[1])) probF3.push(id + ': de ' + par[0] + ' para ' + par[1]); }
  if (CID.get('c-forte-eleusis-misterio')?.base !== 'leitura') probF3.push('c-forte-eleusis-misterio é leitura do Aprendiz');
  if (FORTES_V3.some(id => CID.has(id) && CID.get(id).grupo === 'fortes')) probF3.push('as fortes da volta 3 ficam nos arquivos das unidades, não em fortes.json');
  ok(probF3.length === 0, 'volta 3: as 14 conexões fortes estão no atlas, cada uma com aposta, nos arquivos das unidades das lentes' + (probF3.length ? ': ' + probF3.slice(0, 6).join('; ') : ''));

  // os três fios prontos da seção 7
  const FIOS_V3 = {
    'fio-sete-jeitos-de-olhar': ['chauvet', 'lente-marx', 'lente-weber', 'lente-durkheim', 'lente-eliade-otto', 'lente-geertz', 'lente-harris', 'lente-cognitiva', 'homem-leao'],
    'fio-a-fe-segura-ou-levanta': ['guerra-camponeses', 'lente-marx', 'taiping', 'canudos', 'john-frum', 'teologia-libertacao', 'paulo-freire'],
    'fio-o-terreiro-sete-vezes': ['umbanda', 'lente-marx', 'lente-weber', 'lente-durkheim', 'lente-eliade-otto', 'lente-geertz', 'lente-harris', 'lente-cognitiva', 'lente-brasil']
  };
  const probFi3 = [];
  for (const [id, nos] of Object.entries(FIOS_V3)) {
    const f = fios.find(x => x.id === id);
    if (!f) { probFi3.push('falta ' + id); continue; }
    if (f.passos.map(p => p.no).join() !== nos.join()) probFi3.push(id + ': passos fora da ordem do desenho');
    if (!f.passos.some(p => V3.includes(p.unidade))) probFi3.push(id + ': nenhum passo numa unidade da volta 3');
    f.passos.forEach((p, i) => { if (!p.unidade || !UM.get(p.unidade)?.nos.includes(p.no)) probFi3.push(id + ': ' + p.no + ' sem unidade que o liste'); if (i < f.passos.length - 1 && !(p.ponte || '').trim()) probFi3.push(id + ': passo ' + (i + 1) + ' sem ponte'); });
  }
  const fioT = fios.find(x => x.id === 'fio-o-terreiro-sete-vezes');
  if (fioT && !fioT.passos.slice(1, 8).every(p => /^Com .+(herdeiro|aplicação do Aprendiz|o próprio autor)/.test(p.ponte || ''))) probFi3.push('fio-o-terreiro-sete-vezes: cada ponte de lente diz a marca de origem da célula');
  if (fioT && fioT.pergunta !== 'Quem tem o direito de explicar?') probFi3.push('fio-o-terreiro-sete-vezes: a pergunta do desenho');
  ok(probFi3.length === 0 && fios.length >= 14, 'volta 3: os 3 fios prontos do desenho (14 ou mais no atlas), na ordem dos nós, cada passo numa unidade que o lista, com ponte; o do terreiro com a marca de origem de cada célula' + (probFi3.length ? ': ' + probFi3.slice(0, 4).join('; ') : ' (' + fios.length + ')'));
  // etapa 1 da expansão: os 17 fios dos temas essenciais (24/12/2026)
  const FIOS_E1 = ['fio-o-comeco-contado', 'fio-procurando-noe', 'fio-quem-le-o-ceu', 'fio-a-arvore-do-meio', 'fio-a-terra-chamada-mae', 'fio-o-malandro-sagrado', 'fio-as-mascaras-do-diabo', 'fio-matar-casar-ou-rezar', 'fio-o-santo-guerreiro', 'fio-para-onde-vao-os-mortos', 'fio-fim-do-mundo', 'fio-sacrificio', 'fio-ritos-de-passagem', 'fio-viajar-ou-receber', 'fio-a-planta-que-mostra', 'fio-uma-palavra-para-muitos', 'fio-a-outra-face'];
  const probFiE1 = [];
  for (const id of FIOS_E1) {
    const f = fios.find(x => x.id === id);
    if (!f) { probFiE1.push(id + ' falta'); continue; }
    if (f.passos.length < 5 || f.passos.length > 8) probFiE1.push(id + ': 5 a 8 passos');
    f.passos.forEach((ps, i) => {
      if (i < f.passos.length - 1 && !/contato (é )?provado/i.test(ps.ponte || '')) probFiE1.push(id + ' passo ' + (i + 1) + ': a ponte diz se há contato provado');
      if (i === f.passos.length - 1 && ps.ponte) probFiE1.push(id + ': o último passo sem ponte');
    });
  }
  ok(probFiE1.length === 0 && fios.length >= 14 + FIOS_E1.length, 'etapa 1: os 17 fios dos temas essenciais (31 ou mais no atlas), de 5 a 8 passos, cada ponte dizendo se há contato provado' + (probFiE1.length ? ': ' + probFiE1.slice(0, 4).join('; ') : ' (' + fios.length + ')'));
  // todo fio que não é um dos 14 primeiros (os 5 do plano, os 6 da volta 2 e os 3 da volta 3): os 17 da etapa 1 e os que
  // vierem depois (etapa 2 em diante), com a mesma regra: 5 a 8 passos, o último sem ponte, cada ponte dizendo se há contato provado
  const FIOS_14 = new Set([...Object.keys(FIOS).map(t => (fios.find(x => x.titulo === t) || {}).id), ...Object.keys(FIOS_V2), ...Object.keys(FIOS_V3)].filter(Boolean));
  const novosFios = fios.filter(f => !FIOS_14.has(f.id)), probFiN = [];
  for (const f of novosFios) {
    const ps = f.passos || [];
    if (ps.length < 5 || ps.length > 8) probFiN.push(f.id + ': 5 a 8 passos (' + ps.length + ')');
    ps.forEach((p, i) => {
      if (i < ps.length - 1 && !/contato (é )?provado/i.test(p.ponte || '')) probFiN.push(f.id + ' passo ' + (i + 1) + ': a ponte diz se há contato provado');
      if (i === ps.length - 1 && p.ponte) probFiN.push(f.id + ': o último passo sem ponte');
    });
  }
  ok(FIOS_14.size === 14 && probFiN.length === 0 && novosFios.length >= FIOS_E1.length, 'os fios novos (todos fora dos 14 primeiros: ' + novosFios.length + ', de ' + [...new Set(novosFios.map(f => f.grupo))].join(', ') + '), de 5 a 8 passos, o último sem ponte, cada ponte dizendo se há contato provado' + (FIOS_14.size !== 14 ? ': os 14 primeiros não foram achados (' + FIOS_14.size + ')' : '') + (probFiN.length ? ': ' + probFiN.slice(0, 4).join('; ') + (probFiN.length > 4 ? ' (e mais ' + (probFiN.length - 4) + ')' : '') : ''));

  // os nós novos (seção 4): abertos, com fonte; os que saem de esqueleto, abertos
  const NOS_V3 = ['vaca-sagrada', 'john-frum', 'tabu-do-porco', 'hinduismo-bali', 'taiping', 'canudos', 'teologia-libertacao', 'guerra-camponeses', 'azande-oraculo', 'lente-geertz', 'lente-harris', 'lente-tylor-frazer', 'sonho-aborigine', 'hinduismo-bhakti', 'revolucao-industrial'];
  const fechadosV3 = NOS_V3.filter(id => NO.get(id)?.estado !== 'aberto');
  ok(fechadosV3.length === 0, 'volta 3: os 9 nós novos e os 6 que saíram de esqueleto estão abertos, com fonte' + (fechadosV3.length ? ': ' + fechadosV3.join(', ') : ''));

  // os cuidados de conteúdo que dá para conferir por texto
  const probK = [];
  // (1) a frase do ópio nunca anda sozinha: todo texto com "ópio do povo" traz "suspiro" (a guerra do ópio e o ópio como droga não contam) (as frases da cena frase-inteira contam juntas)
  const semSuspiro = [];
  const anda = (o, onde) => {
    if (typeof o === 'string') { if (/ópio d[oa] povo/i.test(o) && !/suspiro/i.test(o)) semSuspiro.push(onde + ': ' + o.slice(0, 60)); return; }
    if (Array.isArray(o)) return o.forEach((x, i) => anda(x, onde));
    if (o && typeof o === 'object') {
      if (Array.isArray(o.frases) && typeof o.famosa === 'number') { const j = o.frases.map(f => (f && f.texto) || '').join(' '); if (/ópio d[oa] povo/i.test(j) && !/suspiro/i.test(j)) semSuspiro.push(onde + ': frases da frase-inteira'); for (const [k, v] of Object.entries(o)) if (k !== 'frases') anda(v, onde); return; }
      for (const v of Object.values(o)) anda(v, onde);
    }
  };
  US.forEach(u => anda(u, 'u/' + u.id)); anda(DADOS.atlas.nos, 'atlas.json (nós)'); anda(DADOS.atlas.unidades, 'atlas.json (unidades)'); anda(DADOS.conexoes, 'conexoes.json'); anda(DADOS.midias, 'midias.json');
  anda(JSON.parse(await le('aprendiz/dados/busca.json')), 'busca.json'); anda(F.trilha, 'trilha.json');
  if (semSuspiro.length) probK.push('"ópio" sem "suspiro": ' + semSuspiro.slice(0, 3).join('; '));
  const u28 = UM.get('u28-marx');
  if (u28) {
    const cit = u28.sessoes.flatMap(s => s.blocos).filter(b => b.t === 'citacao' && /ópio/.test(b.texto || ''));
    if (!cit.length || !cit.every(b => /suspiro da criatura oprimida/.test(b.texto) && /1844/.test(b.onde + b.obra))) probK.push('U28: a citação do parágrafo inteiro de 1844, com o suspiro');
    const fi = u28.sessoes[0].blocos.find(b => b.t === 'peca' && b.peca === 'frase-inteira');
    if (!fi || !(fi.args.tradutor || '').trim()) probK.push('U28: a cena frase-inteira na mesma sessão da porta, com tradutor');
  }
  // (2) nenhuma foto de Spencer e Gillen, de objeto secreto ou de povo aborígene; nenhuma figura do Profeta
  for (const uid of IDS_V3) for (const i of (UM.get(uid)?.midias.imagens || [])) {
    const s = [i.alt, i.legenda, i.autor, i.pagina, i.titulo].join(' ');
    if (/Spencer|Gillen|tjurunga|churinga|abor[ií]gen|Aborigin/i.test(s)) probK.push(uid + ' ' + i.id + ': imagem de Spencer e Gillen, objeto secreto ou povo aborígene');
    if (/Maom[ée]|Muhammad|Mu[hḥ]ammad|Profeta/i.test(s)) probK.push(uid + ' ' + i.id + ': imagem ligada ao Profeta');
  }
  // (3) Eliade e a Legião, com fonte, como fato e como disputa
  const u31 = UM.get('u31-eliade-otto');
  if (u31 && !(u31.afirmacoes.some(a => a.tipo === 'fato' && /Legião/.test(a.texto) && a.certeza !== 'baixa') && u31.afirmacoes.some(a => a.tipo === 'disputa' && /Legião/.test(a.texto + JSON.stringify(a.lados))))) probK.push('U31: os laços de Eliade com a Legião, num fato com fonte e numa disputa');
  // (4) U33: as vozes hindu, judaica e muçulmana antes de Harris (vozes_antes, conferido acima), e a vaca com a voz antes
  const u33 = UM.get('u33-harris');
  if (u33 && (u33.vozes_antes || []).length < 3) probK.push('U33: vozes_antes com a voz hindu, a judaica e a muçulmana');
  // (5) U30: aviso sobre o vocabulário dos livros de época e os objetos que não se mostram
  const u30t = UM.get('u30-durkheim') ? JSON.stringify(UM.get('u30-durkheim').sessoes) : '';
  if (!/não (se )?mostr/i.test(u30t)) probK.push('U30: os objetos que não se mostram a quem não é iniciado, ditos como tais');
  // (6) a objeção à volta inteira, na última tela da U34
  const u34u = UM.get('u34-boyer');
  if (u34u && !/homens da Europa e da América do Norte/.test(JSON.stringify(u34u.sessoes[u34u.sessoes.length - 1]))) probK.push('U34: a objeção à volta inteira (as sete lentes são de homens da Europa e da América do Norte)');
  ok(probK.length === 0, 'volta 3, cuidados: o ópio sempre com o suspiro (em todo texto, cartão, busca e nó), sem foto de Spencer e Gillen, de objeto secreto, de povo aborígene ou ligada ao Profeta, Eliade e a Legião com fonte, as vozes antes de Harris, a objeção à volta inteira' + (probK.length ? '\n        ' + probK.slice(0, 8).join('\n        ') : ''));

  // os CSS da volta 3 ligados na casca, no banco de prova e no service worker; a VERSAO do service worker
  const cssV3 = ['d5', 'd6', 'b3'];
  const faltaCss3 = cssV3.filter(c => !new RegExp('href="/aprendiz/css/' + c + '\\.css"').test(htmlCasca) || !new RegExp('href="/aprendiz/css/' + c + '\\.css"').test(bancoTxt) || !swTxt.includes("R + 'css/" + c + ".css'"));
  ok(faltaCss3.length === 0 && /css\/d4\.css[\s\S]*css\/d5\.css[\s\S]*css\/d6\.css[\s\S]*css\/b3\.css/.test(htmlCasca) && +((swTxt.match(/var VERSAO = 'v(\d+)'/) || [])[1] || 0) >= 3, 'css/d5.css, d6.css e b3.css ligados na casca (depois de d4.css), no banco de prova e na casca do service worker, com a VERSAO v3 ou mais nova' + (faltaCss3.length ? ': faltam ' + faltaCss3.join(', ') : ''));

  // a casca da volta 3: o jl e a lista das sete na U34, Caderno › As lentes, os dois brinquedos
  const tBr = await le('aprendiz/modos/brincar.js');
  const casca3 = [];
  if (!/b\.id === 'jl'/.test(tUn) || !/jl-todas/.test(tUn)) casca3.push('unidade.js: o jl e a lista das sete na U34');
  if (!/'lentes'/.test(tCad) || !/\.jl'/.test(tCad) || !/x-'/.test(tCad)) casca3.push('caderno.js: As lentes (o jl e o "E você?")');
  if (!/id: 'lente', nome: 'Troque a lente'/.test(tBr) || !/id: 'advogado', nome: 'Advogado do outro lado'/.test(tBr)) casca3.push('brincar.js: Troque a lente e Advogado do outro lado');
  const tTr = await le('aprendiz/modos/trilha.js'), tBase = await le('aprendiz/base.js');
  if (!/fechoPorta/.test(tUn) || !/fechoFim/.test(tUn)) casca3.push('unidade.js: a aposta da U1 na porta da U34 e o botão de volta à mão na parede (trilha.json > fecho)');
  if (!/lentesDaVolta/.test(tTr) || !/function laco/.test(tTr)) casca3.push('trilha.js: as sete lentes e os quatro casos, e o laço da U34 para a U1');
  if (!/lentes: 'dados\/lentes\.json'/.test(tBase)) casca3.push("base.js: 'lentes' em NOMES_DADOS");
  if (!swTxt.includes("R + 'dados/lentes.json'")) casca3.push('sw.js: dados/lentes.json em DADOS_FIXOS');
  ok(casca3.length === 0, 'volta 3 na casca: o jl e as sete respostas na U34, Caderno › As lentes, os brinquedos Troque a lente e Advogado do outro lado, a volta à U1 e as lentes na Trilha, e dados/lentes.json pedido e guardado' + (casca3.length ? ': ' + casca3.join('; ') : ''));
  // dados/lentes.json: o que as unidades dizem, junto (a tabela caso × lente e os brinquedos leem daqui)
  const LJ = JSON.parse(await le('aprendiz/dados/lentes.json'));
  const probLJ = [];
  if (LJ.teorias.map(t => t.unidade).join() !== V3.join() || LJ.teorias.some(t => !t.pergunta || !(t.esconde || []).length || typeof t.ano !== 'number')) probLJ.push('as sete teorias na ordem, com pergunta, palavras a esconder e o ano da âncora');
  if (LJ.casos.map(c => c.id).join() !== 'terreiro,reforma,vaca,tanna') probLJ.push('os quatro casos');
  for (const c of LJ.casos) for (const u of V3) { const x = (LJ.tabela[c.id] || {})[u]; if (!x || !x.voz || !x.diz || !x.voz.texto || !x.diz.texto || !x.nao_ve || !['autor', 'herdeiro', 'aprendiz'].includes(x.origem)) probLJ.push('célula ' + c.id + ' × ' + u); }
  if (LJ.cartas.filter(k => k.teoria).length !== 7 || LJ.cartas.length !== US.reduce((t, u) => t + (u.lentes || []).length, 0)) probLJ.push('as cartas: as lentes de todas as unidades, sete delas marcadas com a teoria');
  if (LJ.posicoes.length !== US.reduce((t, u) => t + (u.debates || []).length, 0) || LJ.posicoes.some(x => x.posicoes.length !== 2)) probLJ.push('as posições: os debates de todas as unidades, dois lados cada');
  ok(probLJ.length === 0, 'dados/lentes.json: 7 teorias, 4 casos, ' + Object.values(LJ.tabela).reduce((t, x) => t + Object.keys(x).length, 0) + ' células (voz, leitura, origem, o que não vê), ' + LJ.cartas.length + ' cartas e ' + LJ.posicoes.length + ' debates' + (probLJ.length ? ': ' + probLJ.slice(0, 5).join('; ') : ''));
  // o teste de navegador e o servidor que imita a Vercel ficam no repositório (as capturas em docs/aprendiz/capturas/v3/)
  const pw = await le('scripts/aprendiz.pw.mjs').catch(() => ''), srvT = await le('scripts/aprendiz-srv.mjs').catch(() => '');
  ok(/from '\.\/aprendiz-srv\.mjs'/.test(pw) && /middleware\.js/.test(srvT) && /vercel\.json/.test(srvT) && /cleanUrls/.test(srvT), 'scripts/aprendiz.pw.mjs (Playwright) e scripts/aprendiz-srv.mjs (o servidor com o vercel.json e o middleware de verdade) estão no repositório');

  // --- fé ---
  const probFe = [];
  for (const u of US.filter(u => u.dominio === 'fe')) {
    const L = u.lentes || [], trad = L.find(l => l.id === 'tradicao'), outras = L.filter(l => l.id !== 'tradicao');
    const media = outras.reduce((s, l) => s + l.diz.length, 0) / Math.max(1, outras.length);
    if (L.length < 3 || L[0].id !== 'tradicao' || !L.every(l => (l.objecao || '').trim()) || !trad || trad.diz.length < 0.8 * media) probFe.push(u.id + ': lentes');
    const vozes = [...u.midias.videos, ...u.midias.livros].map(m => m.voz);
    if (!vozes.includes('de_dentro') || !vozes.includes('de_fora')) probFe.push(u.id + ': voz de dentro e de fora');
  }
  if ((UM.get('u09-umbanda')?.lentes || []).length !== 6) probFe.push('u09: as seis lentes');
  for (const id of ['u08-atlantico', 'u09-umbanda']) { const r = UM.get(id)?.revisao_externa; if (!(r && r.pendente === true && /terreiro/.test(r.texto || ''))) probFe.push(id + ': selo "ainda não lida por alguém de terreiro"'); }
  ok(probFe.length === 0, 'fé: lentes com a da tradição primeiro e do mesmo tamanho, objeção em todas, vozes de dentro e de fora, U9 com as seis, U8 e U9 com o selo de revisão pendente' + (probFe.length ? ': ' + probFe.join('; ') : ''));

  // --- mídias ---
  const M = DADOS.midias, probM = [];
  const ytOk = y => /^[A-Za-z0-9_-]{11}$/.test(y || '');
  for (const v of M.videos) {
    if (!ytOk(v.yt) || !v.titulo || !v.canal || !v.resumo || !v.por_que || !DATA.test(v.oembed_em || '') || !(v.de < v.ate)) probM.push(v.id + ': vídeo incompleto');
    const irmaos = M.videos.filter(x => x.id !== v.id && x.pedido_por.some(u => v.pedido_por.includes(u)));
    for (const r of v.reservas || []) if (r === v.yt || r === v.id || irmaos.some(x => x.yt === r || x.id === r)) probM.push(v.id + ': a reserva ' + r + ' é o próprio vídeo ou outro vídeo da mesma unidade');
  }
  for (const f of M.filmes) if (!(f.ano >= 1888) || !/^tt\d{7,8}$/.test(f.imdb || '') || !f.direcao) probM.push(f.id + ': filme sem ano, IMDb ou direção');
  for (const l of M.livros) if (!l.autor || !l.trecho || (l.lingua_original !== 'pt' && !(l.edicao && l.edicao.tradutor))) probM.push(l.id + ': livro sem autor, trecho ou tradutor');
  const webp = buf => { // largura e altura do cabeçalho do WebP (VP8, VP8L ou VP8X)
    if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
    const c = buf.toString('ascii', 12, 16);
    if (c === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
    if (c === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    if (c === 'VP8L') { const b = buf.readUInt32LE(21); return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1]; }
    return null;
  };
  for (const i of M.imagens) {
    if (!(i.alt || '').trim() || !i.autor || !/^https:\/\//.test(i.pagina || '') || !LICENCA_OK.test(i.licenca || '')) probM.push(i.id + ': imagem sem alt, autor, página ou licença livre');
    const g = await readFile(new URL('aprendiz/img/' + i.arquivo + '-1280.webp', raiz)).then(webp, () => null), p = await readFile(new URL('aprendiz/img/' + i.arquivo + '-640.webp', raiz)).then(webp, () => null);
    if (!g || g[0] !== i.largura || g[1] !== i.altura) probM.push(i.id + ': a ficha diz ' + i.largura + '×' + i.altura + ', o arquivo de 1280 tem ' + (g ? g.join('×') : 'nada'));
    if (!p || p[0] > 640) probM.push(i.id + ': o arquivo de 640 passa de 640 px');
  }
  const naoUsadas = [...M.filmes, ...M.livros, ...M.videos, ...M.imagens].filter(m => !m.pedido_por.length && !(m.pedido_por_verbete || []).length);
  ok(probM.length === 0, 'mídias: vídeo completo e sem reserva repetida, filme com ano e IMDb, livro com tradutor, imagem com licença livre e medidas iguais às do arquivo' + (probM.length ? '\n        ' + probM.slice(0, 6).join('\n        ') : ''));
  ok(naoUsadas.length === 0, 'toda mídia publicada é pedida por alguma unidade ou algum verbete' + (naoUsadas.length ? ': ' + naoUsadas.slice(0, 5).map(m => m.id).join(', ') : ''));
  info(M.filmes.length + ' filmes, ' + M.livros.length + ' livros, ' + M.videos.length + ' vídeos, ' + M.imagens.length + ' imagens');
  // onde assistir (scripts/aprendiz-filmes.mjs)
  let fo = null, SEM_CARTAZ = null;
  try {
    const mf = await import('./aprendiz-filmes.mjs'), geraFilmesOnde = mf.geraFilmesOnde;
    SEM_CARTAZ = mf.SEM_CARTAZ;
    const { texto } = await geraFilmesOnde(raiz);
    const disco = await le('aprendiz/dados/filmes-onde.json').catch(() => null);
    ok(disco === texto, 'aprendiz/dados/filmes-onde.json é igual ao que scripts/aprendiz-filmes.mjs gera');
    fo = JSON.parse(texto);
  } catch (e) { ok(false, 'scripts/aprendiz-filmes.mjs roda: ' + e.message); }
  if (fo) {
    const usados = new Set(M.filmes.filter(f => f.pedido_por.length).map(f => f.imdb));
    const ruins = Object.entries(fo.itens).filter(([k, it]) => !usados.has(k) || (it.cartaz && !/^\/telas\/cartazes\/[a-f0-9]{16}\.webp$/.test(it.cartaz)) || (it.link && !/^https:\/\/www\.themoviedb\.org\//.test(it.link)));
    const semArq = [];
    for (const it of Object.values(fo.itens)) if (it.cartaz && !(await existe(it.cartaz.slice(1)))) semArq.push(it.filme);
    ok(ruins.length === 0 && semArq.length === 0 && Object.keys(fo.itens).length === usados.size, 'filmes-onde: só os filmes das unidades, cartaz que existe no site, link só do TMDB (' + Object.values(fo.itens).filter(i => i.cartaz).length + ' com cartaz)');
    ok(!!SEM_CARTAZ && SEM_CARTAZ.has('f-u30-dez-canoas') && SEM_CARTAZ.has('f-v4-povos-aborigines-geracao-roubada') && !Object.values(fo.itens).some(i => SEM_CARTAZ.has(i.filme) && i.cartaz), 'filmes-onde: Dez Canoas e Geração Roubada nunca ganham o cartaz do Whatch (fotos de atores aborígines; o Aprendiz não mostra povos aborígenes)');
  }

  // --- texto, de novo sobre tudo o que vai para a página ---
  const probT = [];
  const varre = (o, onde, k = '') => {
    if (typeof o === 'string') { if (/[—–]/.test(o)) probT.push(onde + ' (' + k + '): travessão'); if (o.includes('<')) probT.push(onde + ' (' + k + '): "<"'); if (k !== 'ressalva' && k !== 'sobre' && /de mem[óo]ria|\bconferir\b/i.test(o)) probT.push(onde + ' (' + k + '): "de memória" ou "conferir"'); return; }
    if (Array.isArray(o)) return o.forEach(x => varre(x, onde, k));
    if (o && typeof o === 'object') for (const [kk, v] of Object.entries(o)) varre(v, onde, kk);
  };
  // o titulo_original de vídeo fica como o oEmbed devolveu (pode ter travessão); o "titulo" vem limpo
  varre(DADOS.conexoes, 'conexoes.json'); varre({ ...DADOS.midias, videos: DADOS.midias.videos.map(({ titulo_original, ...v }) => v) }, 'midias.json'); varre(DADOS.atlas.nos, 'atlas.json'); US.forEach(u => varre(u, 'u/' + u.id));
  ok(probT.length === 0, 'texto dos dados gerados: sem travessão, sem "<", "de memória" e "conferir" só na ressalva' + (probT.length ? ': ' + probT.slice(0, 4).join('; ') : ''));

  // --- código: a CSP da página só deixa sair para as fontes do Google e o youtube-nocookie ---
  const csp = ((textos['aprendiz.html'] || '').match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/) || [])[1] || '';
  const hostsCsp = [...csp.matchAll(/https:\/\/([a-z0-9.-]+)/g)].map(m => m[1]);
  ok(csp && /connect-src 'self'/.test(csp) && /script-src 'self'(;|$)/.test(csp) && /img-src 'self' data:/.test(csp) && hostsCsp.every(h => ['fonts.googleapis.com', 'fonts.gstatic.com', 'www.youtube-nocookie.com'].includes(h)), 'a CSP de aprendiz.html só abre para fora as fontes do Google e o youtube-nocookie.com (' + [...new Set(hostsCsp)].join(', ') + ')');

  // --- cores dos CSS das frentes (b, c, d): nenhuma cor nova; tinta legível sobre toda mistura opaca ---
  const cssF = {}; for (const p of codigo.filter(p => /^aprendiz\/css\/.+\.css$/.test(p))) cssF[p] = textos[p];
  const literais = Object.entries(cssF).flatMap(([p, t]) => [...t.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(([^)]*)\)|hsla?\(/g)].filter(m => !(m[1] && /^\s*(0,\s*0,\s*0|255,\s*255,\s*255),\s*[.\d]+\s*$/.test(m[1]))).map(m => p + ': ' + m[0]));
  ok(literais.length === 0, 'os CSS das frentes (b, c, d, d2, d3, d4 e, da volta 3, b3, d5 e d6) não criam cor nova (só tokens, misturas de tokens e sombras pretas ou brancas)' + (literais.length ? ': ' + literais.slice(0, 4).join('; ') : ''));
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lumR = c => { const v = c.map(x => x / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const conR = (a, b) => { const x = lumR(a), y = lumR(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  let piorMix = 99, ondeMix = '';
  for (const [p, t] of Object.entries(cssF)) for (const m of t.matchAll(/(?:fill|background(?:-color)?)\s*:\s*color-mix\(in srgb,\s*var\(--([a-z0-9-]+)\)\s*(\d+)%,\s*var\(--([a-z0-9-]+)\)\s*\)/g)) {
    for (const [tema, T] of [['claro', claro], ['escuro', escuro]]) for (const ac of (m[1] === 'acento' ? DOMS : [m[1]])) {
      const a = T[ac], b = T[m[3] === 'acento' ? DOMS[0] : m[3]]; if (!a || !b) continue;
      const q = +m[2] / 100, mix = rgb(a).map((x, i) => x * q + rgb(b)[i] * (1 - q));
      for (const tk of ['tinta']) { const c = conR(rgb(T[tk]), mix); if (c < piorMix) { piorMix = c; ondeMix = p + ' ' + m[0].slice(0, 60) + ' (' + tema + ', ' + ac + ')'; } }
    }
  }
  ok(piorMix >= 4.5, 'a tinta passa de 4,5 sobre toda mistura opaca de cor dos CSS das frentes, nos dois temas e com o acento de cada domínio (pior ' + piorMix.toFixed(2) + (piorMix < 4.5 ? ': ' + ondeMix : '') + ')');
}

// ---------- volta 4 na trilha (24/12/2026): as cosmovisões e as grandes histórias, da U35 (a porta) à U48 (as convergências) ----------
// A volta 4 é um caminho entre os verbetes, aberta com as 14 unidades e sem "previstas". Cada unidade dela tem 5 a 7
// sessões, só peças genéricas, blocos "verbete" que apontam para verbetes e seções que existem, o jogo "escreva" no fim e,
// se é de fé (pelos domínios), o selo de leitura externa e 3 lentes ou mais, a da tradição primeiro. A entrada de
// trilha.json é igual ao arquivo da unidade, e o atlas a mostra pronta. E nada no código, no CSS ou em trilha.json diz
// mais "três voltas" nem que a trilha termina na U34.
if (DADOS.atlas) {
  const prob4 = [];
  const V4T = F.trilha.voltas[3], U35 = 'u35-muitos-nomes', U48 = 'u48-convergencias';
  const IDS4 = (V4T && V4T.unidades) || [];
  if (F.trilha.voltas.length !== 4) prob4.push('trilha.json com quatro voltas (' + F.trilha.voltas.length + ')');
  if (!V4T || V4T.id !== 'v4' || V4T.n !== 4 || V4T.aberta !== true || V4T.titulo !== 'As cosmovisões e as grandes histórias' || !(V4T.pergunta || '').trim() || !(V4T.nota || '').trim()) prob4.push('a volta 4 aberta, "As cosmovisões e as grandes histórias", com pergunta e nota');
  if (IDS4.length !== 14 || IDS4[0] !== U35 || IDS4[IDS4.length - 1] !== U48 || new Set(IDS4).size !== IDS4.length) prob4.push('a volta 4 tem as 14 unidades, da U35 (a porta) à U48 (as convergências) (' + IDS4.length + ')');
  if (V4T && 'previstas' in V4T && !(Array.isArray(V4T.previstas) && V4T.previstas.length === 0)) prob4.push('a volta 4 sem "previstas" (as 14 estão no ar)');
  if (V4T && /vêm depois|vão chegar|previstas?/i.test(V4T.nota || '')) prob4.push('a nota da volta 4 ainda diz que há unidades por vir');
  if (V4T && !(/U35/.test(V4T.nota || '') && /U48/.test(V4T.nota || ''))) prob4.push('a nota da volta 4 diz qual é a porta (U35) e qual fecha a volta (U48)');
  if (!(DADOS.atlas.trilha.voltas[3] || {}).aberta || ((DADOS.atlas.trilha.voltas[3] || {}).previstas || []).length) prob4.push('no atlas, a volta 4 aberta e sem previstas');
  let nSess4 = 0;
  for (const [i, id] of IDS4.entries()) {
    const tr = (F.trilha.unidades || []).find(u => u.id === id);
    const u = await lerJ('aprendiz/dados/u/' + id + '.json').catch(() => null);
    const nome = 'U' + (tr ? tr.n : '?') + ' (' + id + ')';
    if (!tr || tr.n !== 35 + i || tr.volta !== 4) prob4.push(nome + ': em trilha.json com n ' + (35 + i) + ' e volta 4');
    if (!u) { prob4.push(nome + ': sem dados/u/' + id + '.json'); continue; }
    if (tr && (tr.titulo !== u.titulo || tr.curto !== u.curto || tr.pergunta !== u.pergunta || tr.dominio !== u.dominio || JSON.stringify(tr.dominios2) !== JSON.stringify(u.dominios2) || tr.ancora !== (u.ancora || {}).no)) prob4.push(nome + ': a entrada de trilha.json igual ao arquivo da unidade');
    const r = DADOS.atlas.unidades.find(x => x.id === id);
    if (!r || r.volta !== 4 || r.estado !== 'pronta') prob4.push(nome + ': pronta no atlas, na volta 4');
    const ss = u.sessoes || [], blocos = ss.flatMap(s => s.blocos || []);
    nSess4 += ss.length;
    if (ss.length < 5 || ss.length > 7) prob4.push(nome + ': 5 a 7 sessões (' + ss.length + ')');
    const fontes = new Set((u.fontes || []).map(f => f.id));
    const afs = u.afirmacoes || [];
    if (afs.length < 10 || afs.some(a => !fontes.has(a.fonte) || !['alta', 'media', 'baixa'].includes(a.certeza) || (a.certeza !== 'alta' && !(a.ressalva || '').trim()))) prob4.push(nome + ': 10 afirmações ou mais, cada uma com fonte da unidade e grau (ressalva fora do "alta")');
    const vbs = blocos.filter(b => b.t === 'verbete');
    if (vbs.length < 2) prob4.push(nome + ': dois blocos "verbete" ou mais (' + vbs.length + ')');
    for (const b of vbs) {
      const v = await lerJ('aprendiz/dados/v/' + b.no + '.json').catch(() => null);
      if (!v || !(v.secoes || []).some(s => s.id === b.secao)) prob4.push(nome + ': o bloco "verbete" ' + b.no + ' › ' + b.secao + ' aponta para verbete e seção que existem');
      if (!(u.nos || []).includes(b.no)) prob4.push(nome + ': ' + b.no + ' (de um bloco "verbete") na lista de nós');
    }
    if (JSON.stringify((r || {}).verbetes || []) !== JSON.stringify([...new Set(vbs.map(b => b.no))])) prob4.push('atlas.json: a ' + nome + ' lista os verbetes dos blocos (o "Guardar" leva estes)');
    const pecas = [...new Set(blocos.filter(b => b.t === 'peca').map(b => b.peca))];
    if (!pecas.length || pecas.some(pc => !(F.base.pecas_genericas || []).includes(pc))) prob4.push(nome + ': só peças genéricas (' + pecas.join(', ') + ')');
    const ult = (ss[ss.length - 1] || {}).blocos || [], fimB = ult[ult.length - 1] || {};
    if (!(fimB.t === 'jogo' && fimB.jogo === 'escreva' && (fimB.texto || '').trim())) prob4.push(nome + ': a última sessão termina no jogo "escreva"');
    const deFe = u.dominio === 'fe' || (u.dominios2 || []).includes('fe');
    if (deFe && !(u.revisao_externa && u.revisao_externa.pendente === true && /^Ainda não lida por /.test(u.revisao_externa.texto || ''))) prob4.push(nome + ' (de fé pelos domínios): o selo "Ainda não lida por…"');
    if (deFe && !((u.lentes || []).length >= 3 && u.lentes[0].id === 'tradicao')) prob4.push(nome + ' (de fé pelos domínios): 3 lentes ou mais, a da tradição primeiro');
  }
  // nada diz "três voltas" (código, CSS, casca, trilha.json); o fecho da U34 não diz mais que a trilha termina ali
  const arqs = [...(await arvore('aprendiz/modos/')), ...(await arvore('aprendiz/css/')), ...(await arvore('aprendiz/pecas/')), 'aprendiz/app.js', 'aprendiz/base.js', 'aprendiz/guarda.js', 'aprendiz/sw.js', 'aprendiz/aprendiz.css', 'aprendiz.html', 'aprendiz/fonte/trilha.json'].filter(p => /\.(js|css|html|json)$/.test(p));
  for (const a of arqs) { const x = await le(a).catch(() => ''); if (/tr[eê]s voltas|3 voltas|trilha termina/i.test(x)) prob4.push(a + ': ainda diz "três voltas" ou "a trilha termina"'); }
  if (/^A trilha termina/.test((F.trilha.voltas[2].fecho || {}).texto || '')) prob4.push('o fecho da U34 ainda diz que a trilha termina ali');
  ok(prob4.length === 0, 'volta 4 na trilha: aberta, com as 14 unidades (U35 a U48) e sem previstas; cada uma com 5 a 7 sessões, afirmações com fonte e grau, blocos "verbete" em verbetes e seções que existem, só peças genéricas, o "escreva" no fim e, se de fé, o selo e as lentes; nada diz "três voltas"' + (prob4.length ? '\n        ' + prob4.slice(0, 10).join('\n        ') + (prob4.length > 10 ? '\n        (e mais ' + (prob4.length - 10) + ')' : '') : ' (' + IDS4.length + ' unidades, ' + nSess4 + ' sessões)'));
}

// ---------- volta 4 e verbetes (expansão v4; aprendiz/CONTRATO.md, seção 13, e rascunho/aprendiz-v4/CONTRATO.md) ----------
// O conferidor dos grupos já roda dentro do gerador (categoria "verbetes"). Aqui a conferência é independente, sobre os dados
// gerados: base.json, um arquivo em dados/v por verbete, os campos leves do nó, a busca em dois arquivos, a Estante, as regras de
// conteúdo que dá para conferir por texto, os cartões que nunca mudam, as peças novas e o junta.
if (DADOS.atlas && DADOS.conexoes && DADOS.midias) {
  const B = F.base, NO = new Map(DADOS.atlas.nos.map(n => [n.id, n]));
  const normB = t => String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const normN = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const lerOuNada = async p => lerJ(p).catch(() => null);

  // base.json
  const probB = [];
  for (const tp of TIPOS_NO_NOVOS) if (!(B.tipos_no || {})[tp]) probB.push('tipos_no sem ' + tp);
  const art = (B.regioes || []).find(r => r.id === 'artico');
  if (!art || art.continente !== 'mundo' || art.nome !== 'Ártico') probB.push('a região artico (Ártico, continente mundo)');
  const BM = B.moldes || {};
  if (JSON.stringify(Object.keys(BM)) !== JSON.stringify(Object.keys(MOLDES))) probB.push('moldes: os 7, na ordem do conferidor');
  for (const [id, M] of Object.entries(MOLDES)) {
    const b = BM[id]; if (!b) continue;
    if (b.nome !== M.nome || !b.prateleira || JSON.stringify(b.tipos) !== JSON.stringify(M.tipos)) probB.push('molde ' + id + ': nome, prateleira e tipos');
    const sec = M.secoes.map(([sid, tit]) => ({ id: sid, titulo: tit, curto: M.miolo.includes(sid) ? 'miolo' : M.escolha.includes(sid) ? 'escolha' : null }));
    if (JSON.stringify(b.secoes) !== JSON.stringify(sec)) probB.push('molde ' + id + ': seções (id, título, curto) iguais às do conferidor');
  }
  if (JSON.stringify(B.moldes_hoje_no_miolo) !== JSON.stringify(['cosmovisao', 'deus'])) probB.push('moldes_hoje_no_miolo');
  for (const tp of Object.keys(B.tipos_no || {})) if (!BM[(B.molde_do_tipo || {})[tp]]) probB.push('molde_do_tipo sem ' + tp);
  for (const [tp, m] of Object.entries(B.molde_do_tipo || {})) if (BM[m] && BM[m].tipos.includes(tp) === false && !['periodo', 'lente'].includes(tp)) probB.push('molde_do_tipo: ' + tp + ' vai para ' + m + ', que não combina');
  if (JSON.stringify(B.blocos_verbete) !== JSON.stringify(BLOCOS_VERBETE)) probB.push('blocos_verbete igual ao conferidor');
  if (JSON.stringify(Object.keys(B.papeis_voz || {})) !== JSON.stringify(PAPEIS_VOZ)) probB.push('papeis_voz: de_dentro, ao_publico, de_fora');
  if (JSON.stringify(Object.keys(B.fe_hoje || {})) !== JSON.stringify(FE_HOJE)) probB.push('fe_hoje: viva, refeita, extinta');
  if (!PECAS_NOVAS.every(p => (B.pecas_genericas || []).includes(p))) probB.push('pecas_genericas com as 4 peças novas');
  if (!(B.tamanhos_verbete && B.tamanhos_verbete.completo && B.tamanhos_verbete.curto)) probB.push('tamanhos_verbete');
  if (!(B.bloco_unidade_verbete && B.bloco_unidade_verbete.t === 'verbete' && JSON.stringify(B.bloco_unidade_verbete.campos) === '["no","secao"]')) probB.push('bloco_unidade_verbete { t: verbete, campos: [no, secao] }');
  ok(probB.length === 0, 'v4, base.json: os 4 tipos de nó, a região artico, os 7 moldes iguais aos do conferidor, molde_do_tipo, blocos, papéis de voz, fe_hoje, as 4 peças novas e o bloco verbete' + (probB.length ? ': ' + probB.join('; ') : ''));

  // um arquivo por verbete, e o nó leve
  const VS = F.verbetes.map(x => x.d).filter(Boolean);
  const VD = new Map();
  for (const V of VS) VD.set(V.no, await lerOuNada('aprendiz/dados/v/' + V.no + '.json'));
  const probV = [];
  for (const V of VS) {
    const d = VD.get(V.no), n = NO.get(V.no);
    if (!d) { probV.push(V.no + ': sem dados/v/' + V.no + '.json'); continue; }
    if (d.v !== 1 || !/^[0-9a-f]{8}$/.test(d.versao || '') || d.no !== V.no || d.molde !== V.molde || d.tamanho !== V.tamanho || 'lote' in d || 'sobre' in d) probV.push(V.no + ': v, versao, no, molde e tamanho; sem lote e sobre');
    if (!n || n.verbete !== V.tamanho || n.molde !== V.molde || JSON.stringify(n.nomes) !== JSON.stringify(V.nomes || [])) probV.push(V.no + ': o nó do atlas leva verbete, molde e nomes');
    if (JSON.stringify(Object.keys(d)) !== JSON.stringify(['v', 'versao', 'no', 'molde', 'tamanho', 'fe_hoje', 'nomes', 'secoes', 'afirmacoes', 'cartoes', 'vozes', 'ver_e_ler', 'perguntas', 'revisao_externa', 'fontes', 'lentes', 'principios', 'debates', 'sem_imagem', 'midias', 'conexoes', 'fios', 'daqui'])) probV.push(V.no + ': campos na ordem do contrato (seção 13.3)');
  }
  const semV = DADOS.atlas.nos.filter(n => ('verbete' in n || 'molde' in n || 'nomes' in n) && !VS.some(V => V.no === n.id));
  ok(probV.length === 0 && semV.length === 0, 'v4: cada verbete tem dados/v/<id>.json no formato do contrato, e o nó leva só verbete, molde e nomes (' + VS.length + ' verbetes: ' + VS.filter(V => V.tamanho === 'completo').length + ' completos, ' + VS.filter(V => V.tamanho === 'curto').length + ' curtos)' + (probV.length || semV.length ? ': ' + [...probV, ...semV.map(n => n.id + ': campos de verbete sem verbete')].slice(0, 6).join('; ') : ''));

  // molde, seções, tamanhos, nomes, cartões
  const probM4 = [], cartoesVistos = new Map();
  for (const V of VS) {
    const d = VD.get(V.no); if (!d) continue;
    const M = BM[d.molde], q = d.no + ': ';
    if (!M) { probM4.push(q + 'molde desconhecido'); continue; }
    const ordemS = M.secoes.map(s => s.id), ids = d.secoes.map(s => s.id);
    if (ids.some((s, i) => ordemS.indexOf(s) < 0 || (i && ordemS.indexOf(s) <= ordemS.indexOf(ids[i - 1])))) probM4.push(q + 'seções do molde, na ordem, sem repetir');
    for (const s of d.secoes) { const m = M.secoes.find(x => x.id === s.id); if (m && s.titulo !== m.titulo) probM4.push(q + 'a seção ' + s.id + ' tem o título fixo "' + m.titulo + '"'); }
    const fe = (B.moldes_hoje_no_miolo || []).includes(d.molde) && ['viva', 'refeita'].includes(d.fe_hoje);
    if (d.tamanho === 'completo') { if (ids.length !== ordemS.length) probM4.push(q + 'completo tem todas as seções'); }
    else {
      const miolo = M.secoes.filter(s => s.curto === 'miolo' || (fe && s.id === 'hoje')).map(s => s.id);
      if (!miolo.every(s => ids.includes(s)) || !ids.every(s => miolo.includes(s) || M.secoes.find(x => x.id === s).curto === 'escolha') || ids.length < 3 || ids.length > 4) probM4.push(q + 'curto: o miolo (' + miolo.join(', ') + '), só a escolha, 3 ou 4 seções');
    }
    const TM = TAMANHOS[d.tamanho];
    if (!TM || d.afirmacoes.length < TM.afirmacoes[0] || d.afirmacoes.length > TM.afirmacoes[1]) probM4.push(q + d.tamanho + ' com ' + d.afirmacoes.length + ' afirmações');
    if (!TM || d.cartoes.length < TM.cartoes[0] || d.cartoes.length > TM.cartoes[1]) probM4.push(q + d.tamanho + ' com ' + d.cartoes.length + ' cartões');
    const vistosN = new Set([normN(NO.get(d.no)?.titulo), normN(NO.get(d.no)?.curto)]);
    for (const x of d.nomes) { const k = normN(x); if (!k || vistosN.has(k) || x.length > 60) probM4.push(q + 'o nome "' + x + '" repete o título, o curto ou outro nome'); vistosN.add(k); }
    if (d.nomes.length > 12) probM4.push(q + 'mais de 12 nomes');
    for (const k of d.cartoes) {
      if (!new RegExp('^v-' + d.no + '-c\\d+$').test(k.id)) probM4.push(q + 'cartão ' + k.id + ' fora do padrão v-<no>-c<n>');
      if (cartoesVistos.has(k.id)) probM4.push(q + 'cartão ' + k.id + ' repetido'); cartoesVistos.set(k.id, k);
    }
    const blocos = d.secoes.flatMap(s => s.blocos);
    const bids = blocos.filter(b => b.id).map(b => b.id);
    if (new Set(bids).size !== bids.length || blocos.some(b => b.t === 'texto' && !b.id)) probM4.push(q + 'blocos de texto com id único');
    if (blocos.some(b => !BLOCOS_VERBETE.includes(b.t))) probM4.push(q + 'bloco fora dos aceitos no verbete');
  }
  ok(probM4.length === 0, 'v4: seções do molde na ordem e com o título fixo, completo com todas, curto com o miolo, afirmações e cartões na faixa do tamanho, nomes sem repetir o título, cartões v-<no>-c<n>, blocos de texto com id' + (probM4.length ? '\n        ' + probM4.slice(0, 8).join('\n        ') : ''));

  // regras de conteúdo: a voz de dentro primeiro, o Profeta, as vozes dos dois lados, os selos
  const RE_PROF = /Maom[ée]|Mu[hḥ]amm?ad|Moh?amm?ed|Mi['ʿ’]?r[aā]j/;
  const probC4 = [];
  const afirmaEmOrdem = d => { const out = []; const anda = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(anda); for (const [k, v] of Object.entries(o)) { if (k === 'afirma') out.push(...[].concat(v)); else anda(v); } }; d.secoes.forEach(s => s.blocos.forEach(anda)); return out; };
  for (const V of VS) {
    const d = VD.get(V.no); if (!d) continue;
    const q = d.no + ': ', fe = ['cosmovisao', 'deus'].includes(d.molde);
    const tipo = id => (d.afirmacoes.find(a => a.id === id) || {}).tipo;
    if (fe && d.fe_hoje === 'viva') {
      const l = afirmaEmOrdem(d), iT = l.findIndex(id => tipo(id) === 'tradicao'), iL = l.findIndex(id => tipo(id) === 'leitura');
      if (iT < 0 || (iL >= 0 && iL < iT)) probC4.push(q + 'fé viva: uma afirmação tradicao antes da primeira leitura, na ordem de leitura');
    }
    if (fe && ['viva', 'refeita'].includes(d.fe_hoje) && !d.secoes.some(s => s.id === 'hoje')) probC4.push(q + 'fé ' + d.fe_hoje + ' com a seção hoje');
    if ((fe && d.fe_hoje === 'viva') || d.molde === 'povo') if (!(d.revisao_externa && d.revisao_externa.pendente === true && /^Ainda não lida por .+\.$/.test(d.revisao_externa.texto || ''))) probC4.push(q + 'o selo "Ainda não lida por …."');
    if (SEM_FIGURA.includes(d.no)) for (const i of d.midias.imagens) if (i.sem_figura !== true) probC4.push(q + 'a imagem ' + i.id + ' sem "sem_figura": true (nenhuma figura do Profeta)');
    const papeis = d.vozes.map(v => v.papel);
    if (papeis.some((p, i) => i && PAPEIS_VOZ.indexOf(p) < PAPEIS_VOZ.indexOf(papeis[i - 1]))) probC4.push(q + 'vozes na ordem de dentro, ao público, de fora');
    const dentro = papeis.includes('de_dentro'), fora = papeis.includes('de_fora');
    if (fe && ['viva', 'refeita'].includes(d.fe_hoje) && papeis.length && !(dentro && fora)) probC4.push(q + 'fé ' + d.fe_hoje + ': vozes vazias ou uma de dentro e uma de fora');
    if (dentro && !fora) probC4.push(q + 'voz de dentro sem uma de fora');
  }
  for (const i of DADOS.midias.imagens) if (RE_PROF.test([i.alt, i.legenda, i.pagina].join(' ')) && i.sem_figura !== true) probC4.push(i.id + ': imagem ligada ao Profeta sem "sem_figura": true');
  ok(probC4.length === 0, 'v4, conteúdo: fé viva com a voz de dentro antes da primeira leitura, a seção hoje em fé viva ou refeita, o selo em fé viva e em povo, nenhuma imagem do Profeta sem "sem_figura", vozes em ordem e de dentro só com uma de fora' + (probC4.length ? '\n        ' + probC4.slice(0, 8).join('\n        ') : ''));

  // mídias resolvidas, conexões (com as pendentes), fios e "Daqui para onde"
  const CID4 = new Map(DADOS.conexoes.conexoes.map(c => [c.id, c])), probD = [];
  const MPID = new Map([...DADOS.midias.filmes, ...DADOS.midias.livros, ...DADOS.midias.videos, ...DADOS.midias.imagens].map(m => [m.id, m]));
  for (const V of VS) {
    const d = VD.get(V.no); if (!d) continue;
    const q = d.no + ': ', n = NO.get(d.no);
    const tem = new Set(Object.values(d.midias).flat().map(m => m.id));
    for (const id of midiasDoVerbete(V)) { if (!tem.has(id)) probD.push(q + 'mídia ' + id + ' fora de "midias"'); if (!(MPID.get(id)?.pedido_por_verbete || []).includes(d.no)) probD.push(q + 'mídia ' + id + ' sem o verbete em pedido_por_verbete'); }
    for (const c of d.conexoes) {
      if (c.de !== d.no && c.para !== d.no) probD.push(q + c.id + ' não toca o ponto');
      if (c.outro !== (c.de === d.no ? c.para : c.de) || !c.outro_titulo) probD.push(q + c.id + ': outro e outro_titulo');
      if (c.pendente !== !NO.has(c.outro) || c.pendente === CID4.has(c.id)) probD.push(q + c.id + ': pendente só quando o outro ponto não está no atlas (e então fora de conexoes.json)');
    }
    const prontas = d.conexoes.filter(c => !c.pendente);
    if (JSON.stringify(d.daqui.documentadas) !== JSON.stringify(prontas.filter(c => c.base === 'documentada').map(c => c.id)) || JSON.stringify(d.daqui.leituras) !== JSON.stringify(prontas.filter(c => c.base === 'leitura').map(c => c.id))) probD.push(q + 'daqui: documentadas e leituras');
    const deFora = DADOS.conexoes.conexoes.filter(c => c.de === d.no || c.para === d.no).map(c => c.id).sort();
    if (JSON.stringify(prontas.map(c => c.id).sort()) !== JSON.stringify(deFora)) probD.push(q + 'as conexões prontas do ponto são as de conexoes.json');
    const fiosAqui = DADOS.conexoes.fios.filter(f => f.passos.some(p => p.no === d.no)).map(f => f.id).sort();
    if (JSON.stringify([...d.daqui.fios].sort()) !== JSON.stringify(fiosAqui) || d.fios.some(f => f.passo < 0 || f.passo >= f.total)) probD.push(q + 'fios que passam pelo ponto');
    const amt = d.daqui.ao_mesmo_tempo;
    if (!Array.isArray(amt) || amt.length > 2 || amt.some(id => !NO.has(id) || NO.get(id).continente === 'mundo' || NO.get(id).continente === n.continente || NO.get(id).estado !== 'aberto')) probD.push(q + 'ao_mesmo_tempo: até 2 pontos abertos de outro continente');
    if (JSON.stringify(d.daqui.unidades) !== JSON.stringify(n.unidades)) probD.push(q + 'daqui.unidades igual às unidades do nó');
  }
  ok(probD.length === 0, 'v4, dados/v: as mídias citadas resolvidas (e marcadas em midias.json), as conexões do ponto com as pendentes à parte, os fios e o "Daqui para onde"' + (probD.length ? '\n        ' + probD.slice(0, 8).join('\n        ') : ''));
  const probT4 = [];
  const varre4 = (o, onde, k = '') => {
    if (typeof o === 'string') { if (/[—–]/.test(o) && k !== 'titulo_original') probT4.push(onde + ' (' + k + '): travessão'); if (o.includes('<')) probT4.push(onde + ' (' + k + '): "<"'); if (k !== 'ressalva' && k !== 'sobre' && /de mem[óo]ria|\bconferir\b/i.test(o)) probT4.push(onde + ' (' + k + '): "de memória" ou "conferir"'); return; }
    if (Array.isArray(o)) return o.forEach(x => varre4(x, onde, k));
    if (o && typeof o === 'object') for (const [kk, v] of Object.entries(o)) varre4(v, onde, kk);
  };
  for (const [id, d] of VD) if (d) varre4({ ...d, midias: { ...d.midias, videos: d.midias.videos.map(({ titulo_original, ...v }) => v) } }, 'v/' + id);
  for (const n of DADOS.midias.videos) if (/[—–]/.test(n.titulo || '')) probT4.push(n.id + ': o "titulo" do vídeo vem limpo (só o titulo_original guarda o travessão)');
  ok(probT4.length === 0, 'v4, texto dos verbetes gerados: sem travessão (fora o titulo_original de vídeo), sem "<", "de memória" e "conferir" só na ressalva' + (probT4.length ? ': ' + probT4.slice(0, 4).join('; ') : ''));

  // a busca em dois arquivos
  const BU = await lerOuNada('aprendiz/dados/busca.json'), BT = await lerOuNada('aprendiz/dados/busca-texto.json'), probBu = [];
  if (!BU || !BT) probBu.push('faltam busca.json ou busca-texto.json');
  else {
    const itN = new Map(BU.itens.filter(i => i.k === 'no').map(i => [i.id, i]));
    if (itN.size !== NO.size) probBu.push('busca.json: um item por ponto (' + itN.size + ' de ' + NO.size + ')');
    for (const n of NO.values()) {
      const i = itN.get(n.id); if (!i) continue;
      if (i.tp !== n.tipo || i.t !== n.titulo) probBu.push(n.id + ': t e tp');
      if (n.verbete ? (i.m !== n.molde || i.vb !== n.verbete || JSON.stringify(i.o || []) !== JSON.stringify(n.nomes)) : ('m' in i || 'vb' in i || 'o' in i)) probBu.push(n.id + ': m, vb e o só no ponto com verbete, iguais ao atlas');
      const pal = new Set((i.n || '').split(' '));
      for (const x of [n.titulo, ...(n.nomes || [])]) for (const w of normB(x).split(' ').filter(Boolean)) if (!pal.has(w)) probBu.push(n.id + ': "' + w + '" (de ' + x + ') fora do texto da busca');
      if (/[^a-z0-9 ]/.test(i.n || '') || (i.n || '').split(' ').length !== pal.size) probBu.push(n.id + ': n normalizado e sem palavra repetida');
    }
    const ids = BT.itens.map(i => i.id);
    if (new Set(ids).size !== ids.length || ids.length !== NO.size || !ids.every(id => NO.has(id))) probBu.push('busca-texto.json: um item por ponto do atlas');
    for (const i of BT.itens) { const n = NO.get(i.id); if (n && !normB(n.resumo).split(' ').filter(Boolean).every(w => (' ' + i.n + ' ').includes(' ' + w + ' '))) probBu.push(i.id + ': o resumo fora de busca-texto'); }
    if (VS.length && !VS.every(V => itN.get(V.no)?.vb)) probBu.push('todo verbete aparece na busca com o tamanho');
  }
  ok(probBu.length === 0, 'v4, busca: busca.json com um item por ponto (tipo, e molde, tamanho e outros nomes nos que têm verbete; acha por qualquer nome), busca-texto.json com o resumo de cada ponto' + (probBu.length ? '\n        ' + probBu.slice(0, 6).join('\n        ') : '') + (BU && BT ? ' (' + (JSON.stringify(BU).length / 1024).toFixed(0) + ' KB e ' + (JSON.stringify(BT).length / 1024).toFixed(0) + ' KB)' : ''));

  // a ordem da busca, com o código da casca de verdade: as funções da busca e o ORDEM_K tirados de app.js, e o
  // U.norm de base.js (o mesmo carregado acima), sem navegador. (1) O nome curto vai no item como "c" quando é
  // diferente do título, nos pontos e nas unidades, e só nesse caso. (2) O nome curto de cada ponto com verbete o
  // traz em 1º, ou entre os 3 primeiros quando um ponto antes dele tem o mesmo nome (título, nome curto ou outro
  // nome). (3) O nome curto com duas letras trocadas na palavra mais longa (6 letras ou mais) traz o ponto entre os
  // 8 primeiros, como o teste de navegador confere pela amostra: sem a regra da letra errada, isso falha. (4) Abaixo.
  {
    const probOr = [];
    try {
      const src = await le('aprendiz/app.js');
      // uma função de uma linha (chaves fechadas na mesma linha) vai só com a sua linha; as outras, até o "  }" dela
      const corta = nome => {
        const i = src.indexOf('\n  function ' + nome + '(');
        if (i < 0) throw new Error('app.js sem a função ' + nome + ' (a checagem tira as funções da busca de app.js pelo nome)');
        const fimL = src.indexOf('\n', i + 1), linha = src.slice(i + 1, fimL);
        const ab = (linha.match(/\{/g) || []).length, fe = (linha.match(/\}/g) || []).length;
        if (ab && ab === fe) return linha + '\n';
        const j = src.indexOf('\n  }\n', i + 1);
        if (j < 0) throw new Error('app.js: sem o fim da função ' + nome);
        return src.slice(i + 1, j + 4);
      };
      const mk = /\n  var ORDEM_K = (\{[^}\n]*\});/.exec(src);
      if (!mk) throw new Error('app.js sem a linha "var ORDEM_K = {...};"');
      if (!A || !A.util || typeof A.util.norm !== 'function') throw new Error('base.js não carregou (sem U.norm)');
      const FN = ['umErro', 'casaPalavra', 'casaNoTexto', 'preparaItens', 'notaTexto', 'procura', 'limpaQ'];
      let api;
      try { api = new Function('U', 'var EXEMPLO=false;var BUSCA={itens:null,porId:{},texto:null};var ORDEM_K=' + mk[1] + ';' + FN.map(corta).join('\n') + ';return {procura:procura,preparaItens:preparaItens,BUSCA:BUSCA,limpaQ:limpaQ};')(A.util); }
      catch (e) { throw new Error('as funções da busca tiradas de app.js não rodam sozinhas (' + e.message + '): talvez dependam de algo novo fora de ' + FN.join(', ')); }
      api.BUSCA.itens = api.preparaItens(BU.itens);
      if (!api.procura(normB([...NO.values()][0].titulo)).length) throw new Error('a busca não achou nem o título do primeiro ponto: as funções tiradas de app.js chamam algo que não veio junto');
      const itN = new Map(BU.itens.filter(i => i.k === 'no').map(i => [i.id, i])), itU = new Map(BU.itens.filter(i => i.k === 'unidade').map(i => [i.id, i]));
      const temC = (o, it) => { const quer = !!o.curto && normB(o.curto) !== normB(o.titulo); return quer ? !!it && it.c === o.curto : !!it && !('c' in it); };
      for (const p of NO.values()) if (!temC(p, itN.get(p.id))) probOr.push(p.id + ': "c" no item da busca só quando o nome curto difere do título');
      for (const u of DADOS.atlas.unidades || []) if (!u.exemplo && !temC(u, itU.get(u.id))) probOr.push(u.id + ': "c" no item da unidade só quando o nome curto difere do título');
      const mesmo = (x, q) => x.k === 'no' && [x.it.t, x.it.c, ...(x.it.o || [])].some(t => t && normB(t) === normB(q));
      let em1 = 0, n = 0, nt = 0;
      for (const p of NO.values()) {
        if (!p.verbete || !p.curto) continue;
        n++;
        const r = api.procura(p.curto), pos = r.findIndex(x => x.k === 'no' && x.it.id === p.id);
        if (pos === 0) em1++;
        else if (pos < 0 || pos > 2) probOr.push(p.id + ': "' + p.curto + '" dá ' + (pos < 0 ? 'fora da lista' : pos + 1 + 'º'));
        else if (!r.slice(0, pos).some(x => mesmo(x, p.curto))) probOr.push(p.id + ': "' + p.curto + '" dá ' + (pos + 1) + 'º sem outro ponto com o mesmo nome antes');
        const pals = api.limpaQ(p.curto).split(' '), k = pals.reduce((m, x, i) => x.length > pals[m].length ? i : m, 0), w = pals[k];
        if (w.length >= 6 && w[2] !== w[3]) {
          nt++;
          const q = pals.map((x, i) => i === k ? w.slice(0, 2) + w[3] + w[2] + w.slice(4) : x).join(' ');
          const r2 = api.procura(q), p2 = r2.findIndex(x => x.k === 'no' && x.it.id === p.id);
          if (p2 < 0 || p2 > 7) probOr.push(p.id + ': "' + q + '" (duas letras trocadas) dá ' + (p2 < 0 ? 'fora da lista' : p2 + 1 + 'º'));
        }
      }
      // (4) nenhum resultado com uma letra errada fica acima de um que casa sem erro (uma palavra de cada 8 do
      // texto da busca, com 4 letras ou mais): a regra da letra errada só reordena os palpites entre si
      const pals4 = [...new Set(BU.itens.flatMap(i => (i.n || '').split(' ')).filter(w => w.length >= 4))].sort().filter((w, i) => i % 8 === 0);
      let nInv = 0;
      for (const w of pals4) { let comErro = false; for (const x of api.procura(w)) { if (x.erro) comErro = true; else if (comErro) { nInv++; if (nInv <= 3) probOr.push('"' + w + '": um resultado com letra errada acima de um sem erro'); break; } } }
      if (!probOr.length) console.log('      ' + em1 + ' de ' + n + ' em 1º pelo nome curto; ' + nt + ' com duas letras trocadas, todos entre os 8 primeiros; ' + pals4.length + ' palavras sem palpite acima de acerto');
    } catch (e) { probOr.push(String(e && e.message || e)); }
    ok(probOr.length === 0, 'v4, ordem da busca (o código de app.js e base.js): "c" com o nome curto nos pontos e unidades; o nome curto traz o ponto em 1º (ou entre os 3 primeiros, depois de outro ponto com o mesmo nome); com duas letras trocadas, entre os 8 primeiros; palpite nunca acima de acerto' + (probOr.length ? '\n        ' + probOr.slice(0, 8).join('\n        ') : ''));
  }

  // a Estante
  const ES = await lerOuNada('aprendiz/dados/estante.json'), probE = [];
  if (!ES) probE.push('falta estante.json');
  else {
    const abertos = DADOS.atlas.nos.filter(n => n.estado === 'aberto');
    if (ES.itens.length !== abertos.length || !abertos.every(n => ES.itens.some(i => i.id === n.id))) probE.push('um item por ponto aberto (' + ES.itens.length + ' de ' + abertos.length + ')');
    const oP = Object.keys(BM), oC = (B.continentes || []).map(c => c.id);
    for (let k = 0; k < ES.itens.length; k++) {
      const i = ES.itens[k], n = NO.get(i.id); if (!n) { probE.push(i.id + ': não está no atlas'); continue; }
      if (i.p !== (n.molde || B.molde_do_tipo[n.tipo]) || i.m !== (n.molde || null) || i.vb !== (n.verbete || null) || i.c !== n.continente || i.e !== n.era || i.r !== n.regiao || i.a !== n.inicio || i.tp !== n.tipo || i.u !== n.unidades.length) probE.push(i.id + ': prateleira, molde, tamanho, continente, era e início iguais ao atlas');
      const j = ES.itens[k - 1];
      if (j && (oP.indexOf(j.p) > oP.indexOf(i.p) || (j.p === i.p && (oC.indexOf(j.c) > oC.indexOf(i.c) || (j.c === i.c && (j.a > i.a || (j.a === i.a && j.id > i.id))))))) probE.push(i.id + ': fora da ordem (prateleira, continente, início, id)');
    }
    if (JSON.stringify(ES.prateleiras.map(p => p.id)) !== JSON.stringify(oP) || ES.prateleiras.some(p => p.n !== ES.itens.filter(i => i.p === p.id).length || p.completos + p.curtos + p.sem_verbete !== p.n || p.completos !== ES.itens.filter(i => i.p === p.id && i.vb === 'completo').length)) probE.push('prateleiras na ordem dos moldes, com as contas certas');
    if (ES.continentes.some(c => c.n !== ES.itens.filter(i => i.c === c.id).length) || ES.eras.some(e => e.n !== ES.itens.filter(i => i.e === e.id).length) || ES.continentes.reduce((s, c) => s + c.n, 0) !== ES.itens.length) probE.push('contas por continente e por era');
  }
  ok(probE.length === 0, 'v4, Estante: um item por ponto aberto, na prateleira do molde (ou do tipo, sem verbete), na ordem prateleira, continente, início; contas que batem' + (probE.length ? ': ' + probE.slice(0, 6).join('; ') : ''));

  // as peças: a que um verbete usa existe (ou é uma das 4 novas, que a casca esconde até chegar); as novas que já chegaram se registram
  const usadas = new Set(VS.flatMap(V => (V.secoes || []).flatMap(s => (s.blocos || []).filter(b => b.t === 'peca').map(b => b.peca))));
  const faltaP = [];
  for (const p of usadas) if (!(await existe('aprendiz/pecas/' + p + '.js'))) faltaP.push(p);
  const faltaNova = faltaP.filter(p => PECAS_NOVAS.includes(p)), faltaVelha = faltaP.filter(p => !PECAS_NOVAS.includes(p));
  ok(faltaVelha.length === 0 && (!estrito || faltaNova.length === 0), 'v4, peças: toda peça que um verbete usa tem arquivo em aprendiz/pecas/ (as 4 novas só podem faltar sem --estrito)' + (faltaP.length ? ': faltam ' + faltaP.join(', ') : ' (' + [...usadas].join(', ') + ')'));
  if (faltaNova.length && !estrito) info('aviso: verbete usa peça nova ainda sem arquivo: ' + faltaNova.join(', ') + ' (a casca esconde o quadro e mostra a descrição)');
  const novasArq = [];
  for (const p of PECAS_NOVAS) if (await existe('aprendiz/pecas/' + p + '.js')) novasArq.push(p);
  info('peças novas com arquivo: ' + (novasArq.join(', ') || 'nenhuma ainda'));

  // os cartões nunca mudam: o que já foi publicado (origin/main) continua com o mesmo tipo e a mesma frente
  try {
    const { execFileSync } = await import('node:child_process');
    const git = a => execFileSync('git', a, { cwd: new URL('.', raiz).pathname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    // publicado = o que está no main (o que vai ao ar); a prévia no ramo de trabalho ainda pode mudar. Sem origin/main, vale o HEAD.
    let REF = 'HEAD'; try { git(['rev-parse', '--verify', '-q', 'origin/main']); REF = 'origin/main'; } catch (e) { }
    const antes = git(['ls-tree', '--name-only', REF, 'aprendiz/dados/v/']).split('\n').filter(x => x.endsWith('.json'));
    const mudou = [];
    for (const arq of antes) {
      const velho = JSON.parse(git(['show', REF + ':' + arq]));
      const novo = VD.get(velho.no);
      for (const k of velho.cartoes || []) {
        const k2 = novo && novo.cartoes.find(x => x.id === k.id);
        if (k2 && (k2.tipo !== k.tipo || k2.frente !== k.frente || k2.conexao !== k.conexao || k2.no !== k.no || k2.principio !== k.principio)) mudou.push(k.id);
      }
    }
    ok(mudou.length === 0, 'v4: os cartões já publicados (' + REF + ') não mudaram de tipo nem de pergunta: mudou a pergunta, id novo (' + antes.length + ' verbete(s) em ' + REF + ')' + (mudou.length ? ': ' + mudou.slice(0, 6).join(', ') : ''));
  } catch (e) { info('cartões publicados: sem git aqui (' + e.message.split('\n')[0] + ')'); }

  // previstos.json e o junta (os lotes já juntados estão em dia com o rascunho)
  // Lote juntado = algum arquivo dele está na fonte (nos-abertos/<lote>.json, conexoes/ ou midias/v4-<lote>.json, um verbete
  // ou uma unidade com "lote": <lote>); esse tem de estar em dia com o rascunho. Lote que só está no rascunho (nenhum arquivo
  // dele na fonte) fica esperando a próxima publicação: só aparece aqui como informação.
  const PV = await lerOuNada('aprendiz/fonte/previstos.json');
  const LOTE_RE = /^g\d{2}[a-z]{0,3}(-[a-z0-9]+)*$/;
  const naFonte = new Set();
  for (const p of await arvore('aprendiz/fonte/nos-abertos/')) if (p.endsWith('.json')) naFonte.add(p.slice('aprendiz/fonte/nos-abertos/'.length, -5));
  for (const sub of ['conexoes', 'midias']) for (const p of await arvore('aprendiz/fonte/' + sub + '/')) { const n = p.slice(('aprendiz/fonte/' + sub + '/').length); if (/^v4-.+\.json$/.test(n)) naFonte.add(n.slice(3, -5)); }
  for (const sub of ['verbetes', 'u']) for (const p of await arvore('aprendiz/fonte/' + sub + '/')) if (p.endsWith('.json')) { const d = await lerOuNada(p); if (d && typeof d.lote === 'string') naFonte.add(d.lote); }
  const lotesFonte = [...naFonte].filter(l => LOTE_RE.test(l)).sort();
  const probJ = [];
  if (lotesFonte.length || VS.length) {
    if (!PV || PV.v !== 1 || !Array.isArray(PV.itens) || new Set(PV.itens.map(i => i.id)).size !== PV.itens.length) probJ.push('previstos.json com v 1 e ids únicos');
    else for (const V of VS) { const i = PV.itens.find(x => x.id === V.no); if (!i) probJ.push(V.no + ': fora de previstos.json'); }
    for (const l of lotesFonte) for (const sub of ['conexoes', 'midias']) {
      const arq = 'aprendiz/fonte/' + sub + '/v4-' + l + '.json';
      if (await existe(arq)) { const d = await lerOuNada(arq); if (!d || d.lote !== l) probJ.push(arq + ': lote ' + l); }
    }
  }
  if (await existe('rascunho/aprendiz-v4/lista.json')) {
    const R = new URL('.', raiz).pathname.replace(/\/$/, '');
    const { lotes: lotesRasc } = await planoJunta({ raiz: R });
    const esperando = lotesRasc.filter(l => !naFonte.has(l)), semRasc = lotesFonte.filter(l => !lotesRasc.includes(l));
    if (esperando.length) info('esperando a próxima publicação: ' + esperando.length + ' lote(s) do rascunho ainda não juntados, sem nenhum arquivo na fonte (' + esperando.join(', ') + ')');
    if (semRasc.length) info('lote(s) na fonte que não estão mais no rascunho (o junta não confere): ' + semRasc.join(', '));
    const conferidos = lotesFonte.filter(l => lotesRasc.includes(l));
    const { passos } = await planoJunta({ raiz: R, lotes: conferidos });
    const muda = await aplicaJunta(passos, { conferir: true });
    if (muda.length) probJ.push('o junta mudaria ' + muda.length + ' arquivo(s) dos lotes já juntados (' + muda.slice(0, 4).map(m => m.para.replace(R + '/', '')).join(', ') + (muda.length > 4 ? '…' : '') + '): rode node scripts/aprendiz-v4-junta.mjs --lote ' + conferidos.join(','));
  } else info('sem rascunho/aprendiz-v4: o junta não foi conferido');
  ok(probJ.length === 0, 'v4: previstos.json com os pontos da expansão, os arquivos v4 de cada lote juntado, e o junta em dia (' + lotesFonte.length + ' lote(s) na fonte: ' + (lotesFonte.join(', ') || 'nenhum') + ')' + (probJ.length ? ': ' + probJ.slice(0, 4).join('; ') : ''));
}

// ---------- revisao.js (datas fixas) e guarda.js (estado estragado, chaves perigosas) ----------
{
  const { createRequire } = await import('node:module');
  const req = createRequire(import.meta.url);
  let R = null, G = null;
  try { R = req(new URL('../aprendiz/revisao.js', import.meta.url).pathname); G = req(new URL('../aprendiz/guarda.js', import.meta.url).pathname); } catch (e) { info(e.message); }
  if (ok(R && G && typeof R.responde === 'function' && typeof G.cria === 'function', 'revisao.js e guarda.js carregam no Node (module.exports)')) {
    let c = R.novo('2026-12-06'), d = c.prox; const saltos = [R.diasEntre('2026-12-06', d)];
    for (let i = 0; i < 7; i++) { c = R.responde(c, 'lembrei', d); saltos.push(R.diasEntre(d, c.prox)); d = c.prox; }
    ok(saltos.join() === '1,3,7,21,60,180,365,365', 'revisão: degraus 1, 3, 7, 21, 60, 180, 365 e depois uma vez por ano (' + saltos.join() + ')');
    const q = R.responde({ d: 3, prox: '2027-01-01', erros: 0, ult: null }, 'quase', '2027-01-01');
    const e = R.responde({ d: 5, prox: '2027-01-01', erros: 2, ult: null }, 'esqueci', '2027-01-01');
    ok(q.d === 3 && q.prox === '2027-01-22' && e.d === 0 && e.prox === '2027-01-02' && e.erros === 3, 'revisão: Quase repete o degrau; Esqueci volta ao primeiro e conta o erro');
    ok(R.somaDias('2026-12-31', 1) === '2027-01-01' && R.somaDias('2028-02-28', 1) === '2028-02-29' && R.somaDias('2027-02-28', 1) === '2027-03-01' && R.somaDias('2028-02-29', 365) === '2029-02-28' && !R.dataOk('2027-02-29') && R.dataOk('2028-02-29') && !R.dataOk('2026-13-01'), 'revisão: virada de ano, 29 de fevereiro e datas inválidas');
    const cs = {}; for (let i = 0; i < 30; i++) cs['u0' + (i % 3) + '.k' + i] = { d: 0, prox: R.somaDias('2026-12-01', i % 7), erros: 0, ult: null };
    cs['u09.kx'] = { d: 0, prox: '2027-05-01', erros: 0, ult: null };
    const f = R.fila(cs, '2026-12-06', { dominioDe: k => k.slice(0, 3) });
    ok(f.fila.length === 20 && f.resto === f.total - 20 && f.fila.indexOf('u09.kx') < 0 && f.fila[0].slice(0, 3) !== f.fila[1].slice(0, 3), 'revisão: teto de 20 por dia, mais antigos primeiro intercalando domínios, o futuro fica fora');
    const s = R.novo('2026-12-06', R.planoDe([21, 365]));
    ok(s.prox === '2026-12-27' && R.responde(s, 'lembrei', s.prox).prox === '2027-12-06', 'revisão: "a sua resposta antiga" volta no dia 21 e no dia 365');
    const L = G.limpaEstado({ v: 9, ui: { tema: 'roxo', teto: 999, atlas: 'mapa' }, feitas: { constructor: { sessoes: ['s1'] }, 'u05-caverna': { sessoes: ['s1', 's1', '<b>'] }, x: 3 }, cartoes: { 'u05-caverna.k1': { d: 99, prox: '2026-02-30' }, 'u05-caverna.k2': { d: 3, prox: '2026-12-07' }, 'constructor.k1': { d: 0, prox: '2026-12-07' }, '__proto__.k1': { d: 0, prox: '2026-12-07' } }, casa: { 'f-x': 'lido', 'f-y': 'bla' }, sessoes: [['2026-12-06', 30], ['2026-12-06', 15], ['x', 3]] });
    ok(L.ui.atlas === 'mapa' && !('tema' in L.ui) && !('teto' in L.ui) && Object.keys(L.feitas).join() === 'u05-caverna' && L.feitas['u05-caverna'].sessoes.join() === 's1' && Object.keys(L.cartoes).join() === 'u05-caverna.k2' && L.casa['f-x'] === 'visto' && L.sessoes.length === 1 && L.sessoes[0][1] === 45 && !Object.prototype.hasOwnProperty.call(L.cartoes, '__proto__.k1'), 'guarda: limpaEstado tira preferência estranha, data inválida, "constructor" e "__proto__", soma os minutos do dia');
    const N = G.limpaNotas({ notas: [{ id: 'n1', u: 'u05-caverna', bloco: 's3.b1', texto: 'x'.repeat(9000) }, { id: 'n1', u: 'u05-caverna', bloco: 'b1', texto: 'dup' }, { id: 'n2', u: '../x', bloco: 'b1', texto: 'x' }], respostas: { 'u05-caverna.j1': { texto: 'ok' }, 'constructor.x': { texto: 'não' } } });
    ok(N.notas.length === 1 && N.notas[0].texto.length === 4000 && Object.keys(N.respostas).join() === 'u05-caverna.j1' && JSON.stringify(G.limpaEstado('lixo')).length > 10 && G.limpaNotas(null).notas.length === 0, 'guarda: notas cortadas em 4.000 letras, ids repetidos e chaves perigosas fora, lixo vira estado vazio');
    const mem = { aprendiz_v1: '{nao é json' };
    const g = G.cria({ getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } });
    g.aposta('u05-caverna.ap1', 'sombras'); g.nota({ u: 'u05-caverna', bloco: 's3-1', texto: 'nota' });
    const entram = g.entraCartoes('u05-caverna', [{ id: 'k1' }, { id: 'k5', plano: R.planoDe([21, 365]) }], '2026-12-06', R);
    const exp = JSON.parse(JSON.stringify(g.exporta()));
    g.apagaTudo(); const apagou = Object.keys(g.estado().cartoes).length === 0; const voltou = g.desfaz() && Object.keys(g.estado().cartoes).length === 2;
    g.nota({ u: 'u05-caverna', bloco: 's3-1', texto: 'outra' }); const r = g.importa(exp, 'juntar');
    ok(g.ok() && entram === 2 && exp.app === 'aprendiz' && apagou && voltou && r.ok && g.notas().length === 2 && g.aposta('u05-caverna.ap1').texto === 'sombras' && !G.analisa({ app: 'outro' }).ok, 'guarda: JSON estragado não derruba; cartões entram; exportar, apagar com Desfazer e importar juntando');
    // volta 3: o jl de cada unidade, o "E você?" e o x-volta da U34, o Advogado (texto e escolha) e o placar do Troque a lente
    const mem3 = {}, loja = m => ({ getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } });
    const g3 = G.cria(loja(mem3));
    const chaves3 = ['u28-marx.jl', 'u34-boyer.jl', 'u34-boyer.x-terreiro', 'u34-boyer.x-tanna', 'u34-boyer.x-volta', 'brincar.advogado.u28-marx.d1', 'brincar.advogado.terreiro.marx'];
    const gravou3 = chaves3.every(k => g3.resposta(k, 'texto de ' + k) === true && g3.resposta(k) === 'texto de ' + k);
    const esc3 = g3.escolha('brincar.advogado.u28-marx.d1', { lado: 'a', marcas: [true, false, true] }) === true && g3.escolha('brincar.advogado.u28-marx.d1').lado === 'a' && g3.escolha('brincar.advogado.u28-marx.d1').marcas.join() === 'true,false,true';
    const placar3 = g3.ui('troque', [7, 5]) === true && JSON.stringify(g3.ui('troque')) === '[7,5]' && g3.ui('troque', [1, 2, 3]) === false;
    const perigo3 = g3.resposta('constructor.jl', 'x') === false && g3.resposta('__proto__.jl', 'x') === false && g3.resposta('u34-boyer.x-terreiro.a.b.c', 'x') === false;
    const exp3 = JSON.parse(JSON.stringify(g3.exporta()));
    const g4 = G.cria(loja({})); const r4 = g4.importa(exp3, 'substituir');
    const levou3 = r4 && r4.ok && chaves3.every(k => g4.resposta(k) === 'texto de ' + k) && g4.escolha('brincar.advogado.u28-marx.d1')?.lado === 'a' && JSON.stringify(g4.ui('troque')) === '[7,5]';
    ok(gravou3 && esc3 && placar3 && perigo3 && levou3, 'guarda (volta 3): o jl, o "E você?" e o x-volta da U34, o Advogado (texto e lado) e o placar do Troque a lente gravam, recusam chave perigosa e vão no exportar e importar');
  }
}


// ---------- hospedagem (frente F2): middleware, vercel.json, service worker, manifesto, ícones e prévia ----------
{
  const { default: middleware, config } = await import('../middleware.js');
  const V = JSON.parse(await le('vercel.json'));
  const html = await le('aprendiz.html');
  const metaCsp = (html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/) || [])[1] || '';
  const dirs = p => Object.fromEntries(p.split(';').map(x => x.trim()).filter(Boolean).map(x => [x.split(/\s+/)[0], x.split(/\s+/).slice(1).sort().join(' ')]));
  const mesmaCsp = (cab, meta) => { const a = dirs(cab), b = dirs(meta); return a['frame-ancestors'] === "'none'" && Object.keys(b).length >= 10 && Object.keys(b).every(k => a[k] === b[k]) && Object.keys(a).every(k => k === 'frame-ancestors' || k in b); };
  ok(/<meta name="robots" content="noindex">/.test(html), 'aprendiz.html fora dos buscadores (<meta name="robots" content="noindex">)');

  // middleware: na raiz de aprendiz.madeinbr.app, busca /aprendiz com o cabeçalho interno e devolve com título, prévia e manifesto do app
  const fetch0 = globalThis.fetch, pedidos = [];
  globalThis.fetch = async (u, o) => { pedidos.push({ u: String(u), h: (o && o.headers) || {} }); return new Response(html, { status: 200, headers: { 'content-type': 'text/html' } }); };
  try {
    ok(JSON.stringify(config.matcher) === '["/"]', 'o middleware só roda na raiz');
    let r = await middleware(new Request('https://aprendiz.madeinbr.app/'));
    const h1 = await r.text();
    ok(pedidos.length === 1 && pedidos[0].u === 'https://aprendiz.madeinbr.app/aprendiz' && pedidos[0].h['x-aprendiz-interno'] === '1', 'na raiz de aprendiz.madeinbr.app, o middleware busca /aprendiz com o cabeçalho interno');
    ok(/<title>Aprendiz<\/title>/.test(h1) && /og:image" content="https:\/\/aprendiz\.madeinbr\.app\/aprendiz\/og\.jpg"/.test(h1) && /og:url" content="https:\/\/aprendiz\.madeinbr\.app\/"/.test(h1), 'título e prévia do link (og:image do próprio endereço)');
    ok(/<link rel="manifest" href="\/aprendiz\/manifest-app\.webmanifest">/.test(h1) && !/manifest\.webmanifest"/.test(h1.replace('manifest-app.webmanifest', '')), 'no endereço do app, o manifesto é o que começa em "/"');
    ok(r.headers.get('x-robots-tag') === 'noindex' && r.headers.get('x-content-type-options') === 'nosniff' && r.headers.get('x-frame-options') === 'DENY' && /must-revalidate/.test(r.headers.get('cache-control') || ''), 'cabeçalhos do middleware: noindex, nosniff, sem embutir, sempre conferido');
    ok(mesmaCsp(r.headers.get('content-security-policy') || '', metaCsp), 'a CSP do middleware é a do <meta> da casca, mais frame-ancestors');
    pedidos.length = 0; r = await middleware(new Request('https://aprendiz-git-ramo-conta.vercel.app/'));
    ok(pedidos.length === 1 && pedidos[0].u.endsWith('/aprendiz'), 'endereço de teste que começa com "aprendiz-" também abre o app');
    pedidos.length = 0; r = await middleware(new Request('https://aprendizagem.exemplo.com/'));
    ok(pedidos.length === 0 && r.headers.get('x-middleware-next') === '1', 'um endereço que só começa parecido não vira o app');
    pedidos.length = 0; r = await middleware(new Request('https://mochilao.madeinbr.app/'));
    ok(pedidos.length === 0 && r.headers.get('x-middleware-next') === '1', 'no endereço do mochilão o middleware não faz nada');
    pedidos.length = 0; r = await middleware(new Request('https://egito.madeinbr.app/')); const hE = await r.text();
    ok(pedidos[0].u === 'https://egito.madeinbr.app/egito' && !r.headers.get('content-security-policy') && !/manifest-app/.test(hE), 'o Egito continua igual (sem a CSP e o manifesto do Aprendiz)');
    globalThis.fetch = async () => { throw new Error('caiu'); };
    r = await middleware(new Request('https://aprendiz.madeinbr.app/'));
    ok(r.headers.get('x-middleware-rewrite') === 'https://aprendiz.madeinbr.app/aprendiz', 'se a busca falhar, reescreve para /aprendiz');
  } finally { globalThis.fetch = fetch0; }

  // vercel.json (conversão mínima das fontes, como nos testes do Egito e do Estudos)
  const re = src => new RegExp('^' + src.replace(/\/:[a-z]+\(/g, '/(') + '$');
  const casaHost = (regra, host) => (regra.has || []).every(h => h.type !== 'host' || new RegExp('^' + h.value + '$').test(host));
  const redir = (host, caminho, cab = {}) => { const x = V.redirects.find(q => casaHost(q, host) && (q.missing || []).every(m => m.type !== 'header' || !(m.key in cab)) && re(q.source).test(caminho)); return x ? x.destination : null; };
  const cabs = (host, caminho) => { const o = {}; V.headers.filter(q => casaHost(q, host) && re(q.source).test(caminho)).forEach(q => q.headers.forEach(h => { o[h.key.toLowerCase()] = h.value; })); return o; };
  const AP = 'aprendiz.madeinbr.app', AT = 'aprendiz-git-ramo-conta.vercel.app', M = 'mochilao.madeinbr.app';
  ok(['/aprendiz', '/aprendiz.html', '/telas', '/index.html', '/egito', '/estudos', '/inv', '/peru'].every(c => redir(AP, c) === '/') && redir(AT, '/aprendiz') === '/', 'no endereço do Aprendiz, as outras páginas do repositório voltam para a raiz');
  ok(redir(AP, '/aprendiz', { 'x-aprendiz-interno': '1' }) === null, 'a busca do middleware (com o cabeçalho interno) não é redirecionada');
  ok(['/aprendiz/dados/atlas.json', '/aprendiz/img/i-u01-capivara-640.webp', '/aprendiz/sw.js', '/aprendiz/pecas/teste.html', '/telas/cartazes/ef98f5a489a0940f.webp', '/telas/posteres.json'].every(c => redir(AP, c) === null), 'dados, fotos, o service worker, o banco de prova e os cartazes do Whatch não são redirecionados');
  ok(redir(M, '/aprendiz') === null && ['inv.madeinbr.app', 'whatch.madeinbr.app', 'estudos.madeinbr.app', 'egito.madeinbr.app'].every(h => redir(h, '/aprendiz') === '/'), 'no mochilão /aprendiz abre; nos outros apps volta para a raiz deles');
  let c = cabs(AP, '/');
  ok(c['x-robots-tag'] === 'noindex' && c['x-content-type-options'] === 'nosniff' && c['x-frame-options'] === 'DENY' && mesmaCsp(c['content-security-policy'] || '', metaCsp), 'no endereço do Aprendiz, toda resposta sai com noindex, nosniff e a CSP do <meta> (mais frame-ancestors)');
  c = cabs(M, '/aprendiz');
  ok(c['x-robots-tag'] === 'noindex' && mesmaCsp(c['content-security-policy'] || '', metaCsp) && /must-revalidate/.test(c['cache-control'] || ''), 'em mochilao.madeinbr.app/aprendiz: noindex, a mesma CSP e sempre conferida');
  ok(cabs(AP, '/aprendiz/sw.js')['service-worker-allowed'] === '/' && /must-revalidate/.test(cabs(AP, '/aprendiz/sw.js')['cache-control'] || ''), 'o service worker pode valer para a raiz do endereço (Service-Worker-Allowed: /) e não fica velho');
  ok(/must-revalidate/.test(cabs(M, '/aprendiz/dados/atlas.json')['cache-control'] || '') && /must-revalidate/.test(cabs(M, '/aprendiz/pecas/tocha.js')['cache-control'] || '') && /max-age=2592000/.test(cabs(M, '/aprendiz/img/i-u01-capivara-640.webp')['cache-control'] || '') && /max-age=86400/.test(cabs(M, '/aprendiz/og.jpg')['cache-control'] || ''), 'cache: dados e código sempre conferidos, fotos por 30 dias, ícones por um dia');
  ok(/application\/manifest\+json/.test(cabs(M, '/aprendiz/manifest.webmanifest')['content-type'] || '') && /application\/manifest\+json/.test(cabs(M, '/aprendiz/manifest-app.webmanifest')['content-type'] || ''), 'os dois manifestos saem como application/manifest+json');
  ok(cabs(AP, '/aprendiz/dados/u/u05-caverna.json')['x-robots-tag'] === 'noindex' && cabs(M, '/aprendiz/dados/atlas.json')['x-robots-tag'] === 'noindex', 'os arquivos do app também ficam fora dos buscadores');
  ok(!cabs(M, '/telas')['content-security-policy'] && !cabs(M, '/egito')['content-security-policy'] && !cabs('egito.madeinbr.app', '/')['content-security-policy'], 'nos outros apps, nada muda nos cabeçalhos');

  // manifestos, ícones e prévia
  const png = async p => { const b = await readFile(new URL(p, raiz)); return b.subarray(1, 4).toString('latin1') === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };
  const jpg = async p => { const b = await readFile(new URL(p, raiz)); if (b[0] !== 0xff || b[1] !== 0xd8) return null; for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xff) return null; const t = b[i + 1], n = b.readUInt16BE(i + 2); if (t >= 0xc0 && t <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; } return null; };
  const tam = { 'aprendiz/icone-180.png': 180, 'aprendiz/icone-192.png': 192, 'aprendiz/icone-512.png': 512, 'aprendiz/icone-mask-512.png': 512 };
  let icOk = await existe('aprendiz/icone.svg') && /<svg[^>]+viewBox/.test(await le('aprendiz/icone.svg'));
  for (const [p, t] of Object.entries(tam)) { const d = await png(p).catch(() => null); if (!d || d[0] !== t || d[1] !== t) icOk = false; }
  ok(icOk, 'ícones: icone.svg e PNG de 180, 192 e 512 (e o de máscara) nas medidas certas');
  const og = await jpg('aprendiz/og.jpg').catch(() => null);
  ok(og && og[0] === 1200 && og[1] === 630, 'imagem da prévia: og.jpg de 1200 por 630 (' + (og ? og.join(' x ') : 'não achei') + ')');
  const man = await lerJ('aprendiz/manifest.webmanifest').catch(() => null), manA = await lerJ('aprendiz/manifest-app.webmanifest').catch(() => null);
  let icMan = true; for (const m of [man, manA]) for (const i of (m && m.icons) || []) if (!(await existe(i.src.replace(/^\//, '')))) icMan = false;
  ok(man && manA && man.scope === '/aprendiz' && /^\/aprendiz(#|$)/.test(man.start_url) && manA.scope === '/' && /^\/(#|$)/.test(manA.start_url) && man.lang === 'pt-BR' && man.icons.some(i => i.purpose === 'maskable') && icMan && JSON.stringify(man.icons) === JSON.stringify(manA.icons), 'manifestos: /aprendiz em mochilao.madeinbr.app e / no endereço do app, com os mesmos ícones (todos existem)');
  ok(/<link rel="manifest" href="\/aprendiz\/manifest\.webmanifest">/.test(html) && /<link rel="apple-touch-icon" href="\/aprendiz\/icone-180\.png">/.test(html) && /og:image" content="https:\/\/[a-z.]+\/aprendiz\/og\.jpg"/.test(html), 'a casca liga o manifesto, o ícone da tela de início e a imagem da prévia');

  // service worker
  const sw = await le('aprendiz/sw.js'), app = await le('aprendiz/app.js');
  const lista = nome => { const m = sw.match(new RegExp('var ' + nome + " = \\[([^\\]]*)\\]")); return m ? [...m[1].matchAll(/'([a-z0-9-]+)'/g)].map(x => x[1]) : []; };
  const modosArqs = (await arvore('aprendiz/modos/')).filter(p => p.endsWith('.js')).map(p => p.slice(15, -3));
  const pecasArqs = (await arvore('aprendiz/pecas/')).filter(p => /^aprendiz\/pecas\/[a-z0-9-]+\.js$/.test(p)).map(p => p.slice(15, -3));
  ok(JSON.stringify(lista('MODOS').sort()) === JSON.stringify(modosArqs.sort()) && JSON.stringify(lista('PECAS').sort()) === JSON.stringify(pecasArqs.sort()), 'o service worker guarda todos os modos (' + modosArqs.length + ') e todas as peças (' + pecasArqs.length + ')');
  const fixos = [...sw.matchAll(/R \+ '([a-z0-9/._-]+)'/g)].map(m => 'aprendiz/' + m[1]).filter(p => !/\/$/.test(p) && /\.[a-z]+$/.test(p));
  const faltam = []; for (const p of fixos) if (!(await existe(p))) faltam.push(p);
  ok(fixos.length >= 15 && faltam.length === 0, 'todo arquivo fixo da casca do service worker existe (' + fixos.length + (faltam.length ? '; faltam ' + faltam.join(', ') : '') + ')');
  ok(/var VERSAO = 'v\d+'/.test(sw) && /aprendiz-casca-/.test(sw) && /'aprendiz-dados'/.test(sw) && /'aprendiz-img'/.test(sw) && !/status === 404/.test(sw) && /tipo === 'guardar'/.test(sw), 'service worker: VERSAO, três caches (casca, dados, imagens), "guardar" e 404 tratado como erro comum');
  // volta 4: o cache dos verbetes, o modo ponto, as 4 peças, os CSS novos, a Estante e a busca no texto; "Guardar" leva só os pontos abertos
  {
    const probSw = [];
    // v5 desde a volta 4 na trilha (24/12/2026): a U35, o bloco "verbete" na unidade e os verbetes dela no "Guardar";
    // v6 com as 14 unidades da volta 4 (o Sobre diz qual é a porta e qual fecha a volta); v7 com a etapa 3 (os outros curtos e os resumos);
    // v8 com a casca do iPhone (campos de 16 px, a busca como tela própria, a régua só onde filtra);
    // v9 com a ordem nova da busca (o nome curto conta como o título; com um erro, título e nomes antes do texto)
    if (!/var VERSAO = 'v9'/.test(sw)) probSw.push("VERSAO 'v9'");
    if (!/var VERBETES = 'aprendiz-verbetes'/.test(sw) || !/function ehVerbete\(p\) \{ return p\.indexOf\(R \+ 'dados\/v\/'\) === 0; \}/.test(sw)) probSw.push('cache aprendiz-verbetes para dados/v/');
    if (!/ehVerbete\(p\) \? VERBETES : DADOS/.test(sw)) probSw.push('o verbete vai para o cache próprio (rede primeiro, cópia sem rede)');
    if (!/caches\.delete\(VERBETES\)/.test(sw)) probSw.push('"esquece" apaga os verbetes também');
    if (!lista('MODOS').includes('ponto')) probSw.push('ponto em MODOS');
    for (const pc of ['cinco-cenas', 'quem-e-quem', 'uma-linha-por-povo', 'linha-do-episodio']) if (!lista('PECAS').includes(pc)) probSw.push(pc + ' em PECAS');
    const htmlC = await le('aprendiz.html'), banco = await le('aprendiz/pecas/teste.html');
    for (const c of ['c4', 'd7', 'b4']) {
      if (!sw.includes("R + 'css/" + c + ".css'")) probSw.push('css/' + c + '.css na casca do service worker');
      if (!new RegExp('href="/aprendiz/css/' + c + '\\.css"').test(htmlC)) probSw.push('css/' + c + '.css na casca');
    }
    if (!/css\/b3\.css[\s\S]*css\/c4\.css[\s\S]*css\/d7\.css[\s\S]*css\/b4\.css/.test(htmlC)) probSw.push('na casca, a ordem b3, c4, d7, b4');
    if (!/href="\/aprendiz\/css\/d7\.css"/.test(banco) || !/pecas\/teste\/banco5\.js/.test(banco)) probSw.push('d7.css e banco5.js no banco de prova');
    for (const d of ['estante', 'busca-texto']) if (!sw.includes("R + 'dados/" + d + ".json'")) probSw.push('dados/' + d + '.json em DADOS_FIXOS');
    if (!/pedido_por_verbete/.test(sw) || !/RE_VERBETE/.test(sw)) probSw.push('"guardar" leva só as fotos dos verbetes da lista');
    if (!/dados\/v\/' \+ id \+ '\.json/.test(app) || !/e os pontos que abri/.test(app)) probSw.push('a página manda os pontos abertos para guardar ("e os pontos que abri")');
    ok(probSw.length === 0, 'service worker v4: cache dos verbetes (rede primeiro, cópia sem rede), o modo ponto, as 4 peças, c4/d7/b4, a Estante e a busca no texto; "Guardar" leva só os pontos abertos e as fotos deles' + (probSw.length ? ': ' + probSw.join('; ') : ''));
  }
  ok(/register\('\/aprendiz\/sw\.js', \{ scope: ehApp\(\) \? '\/' : '\/aprendiz' \}\)/.test(app) && /tipo: 'guardar'/.test(app), 'a página registra /aprendiz/sw.js com escopo "/" no endereço do app e "/aprendiz" fora dele, e pede para guardar a trilha');
}
console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTUDO OK'); process.exit(falhas ? 1 : 0);
